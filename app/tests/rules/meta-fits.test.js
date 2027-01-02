// Метамагия: к каким заклинаниям какой вариант можно применить. Проверка идёт по КАЖДОМУ заклинанию набора.
// Повод (Алексей, 2026-12-19): «Удвоенное заклинание» предлагалось к Палящему лучу. Такого быть не должно ни у одного
// варианта. «Удвоенное» проверяет tests/rules/twin.test.js; здесь — остальные девять.
//
// Условия книги («Книга игрока» 2014, чародей, Метамагия; «Котёл Таши»):
//   Аккуратное, Непреодолимое — заклинание вынуждает существ делать спасбросок;
//   Далёкое — дальность 5 футов и больше (удваивается) или касание (становится 30 футов);
//   Усиленное — заклинание бросает кости урона;
//   Продлённое — длительность 1 минута и больше (удваивается, не дольше 24 часов);
//   Ускоренное — время накладывания 1 действие;
//   Неуловимое — без условий (в ядре: есть словесный или соматический компонент, иначе убирать нечего);
//   Ищущее — ПОСЛЕ промаха броском атаки заклинанием: к20 заново, 2 единицы чародейства;
//   Преображённое — урон кислотой, холодом, огнём, электричеством, ядом или звуком.
// Свойства заклинаний (время, дальность, длительность, спасбросок) сверены с официальным текстом в
// tests/rules/srd-spells.test.js. Разошлось — сначала книга, потом данные.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { derive } from '../../engine/core/derive.js';
import { durSecs } from '../../engine/core/ctx.js';
import { allSpellsSorcerer, tryCast } from './meta-helpers.js';

const { bundle, rules, hero } = allSpellsSorcerer();
/** @type {any[]} */
const SPELLS = bundle.spells;
const spell = (/** @type {string} */ id) => SPELLS.find((s) => s.id === id);
const SIX = ['acid', 'cold', 'fire', 'elec', 'poi', 'snd'];
const dmgTypes = (/** @type {any} */ s) => [].concat(s.dmg || []).flatMap((/** @type {any} */ d) => [].concat(d.t || [], d.from || []));

/** Правило книги своими словами, по сырым полям заклинания. @type {Record<string, (s: any) => boolean>} */
const BOOK = {
  careful: (s) => !!(s.save || s.saveLater || s.later?.save),
  heightened: (s) => !!(s.save || s.saveLater || s.later?.save),
  distant: (s) => s.range === 'touch' || (typeof s.range === 'number' && s.range >= 5) || /^\d+ mi$/.test(String(s.range)),
  empowered: (s) => !!s.dmg,
  extended: (s) => { const secs = durSecs(s.dur === 'special' && s.eff?.many ? s.eff.dur : s.dur); return typeof secs === 'number' && secs >= 60 && secs < 86400; },
  quickened: (s) => s.time === 'action',
  subtle: (s) => /[VS]/.test(s.comp),
  seeking: () => false,
};
/** Отказ «этот вариант сюда не подходит». Прочие отказы (нет компонента, нет оружия) — про другое: вариант предложен. */
const NOT_FIT = new Set(['meta-if']);

/** Предлагает ли ядро вариант к заклинанию. @param {string} id @param {string} meta @param {number} [slot] */
function fits(id, meta, slot) {
  const s = spell(id);
  const sl = slot ?? (s.lvl || undefined);
  // вариант самого заклинания («держать пламя» или «бросить сразу»): годится, если метамагия подходит хотя бы к одному
  const ways = (s.eff?.pick || []).filter((/** @type {any} */ w) => w.off || w.dur === 'inst').length ? s.eff.pick.map((/** @type {any} */ w) => w.id) : [undefined];
  return ways.some((/** @type {any} */ way) => {
    const r = tryCast(rules, hero, { t: 'cast', spell: id, ...(sl ? { slot: sl } : {}), ...(way ? { opts: { way } } : {}), meta: [meta] });
    return !NOT_FIT.has(r.no || '');
  });
}

test('у героя проверки все варианты метамагии и все заклинания', () => {
  const sh = derive(hero, rules);
  for (const m of [...Object.keys(BOOK), 'twinned', 'transmuted']) assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === `mm-${m}`), m);
  assert.ok(SPELLS.length >= 500, `заклинаний ${SPELLS.length}`);
});

for (const meta of Object.keys(BOOK)) {
  test(`${meta}: ответ ядра совпал с правилом книги на каждом заклинании`, () => {
    /** @type {string[]} */
    const bad = [];
    let yes = 0;
    for (const s of SPELLS) {
      const want = BOOK[meta](s);
      const got = fits(s.id, meta);
      if (want) yes++;
      if (want !== got) bad.push(`${s.id} (${s.n}): по книге ${want ? 'можно' : 'нельзя'}, ядро ${got ? 'предлагает' : 'не предлагает'}`);
    }
    assert.deepEqual(bad, []);
    if (meta !== 'seeking') assert.ok(yes > 50, `${meta}: подходит всего ${yes} — правило проверки сломано?`);
  });
}

test('Преображённое: только шесть видов урона', () => {
  /** @type {string[]} */
  const bad = [];
  for (const s of SPELLS) {
    const got = fits(s.id, 'transmuted');
    const types = dmgTypes(s);
    if (got && !types.some((/** @type {string} */ t) => SIX.includes(t) || t === 'pick')) bad.push(`${s.id}: предложено, а урон ${types.join(', ') || 'нет'}`);
    if (!got && types.length && types.every((/** @type {string} */ t) => SIX.includes(t))) bad.push(`${s.id}: не предложено, а урон ${types.join(', ')}`);
  }
  assert.deepEqual(bad, []);
});

// Примеры из книги поимённо: их ответ не зависит от того, как записаны поля.
/** @type {Array<[string, string, boolean, string]>} */
const NAMED = [
  ['fireball', 'careful', true, 'спасбросок Ловкости'],
  ['fireball', 'heightened', true, 'спасбросок Ловкости'],
  ['fireball', 'extended', false, 'мгновенное'],
  ['fireball', 'empowered', true, 'кости урона'],
  ['fire-bolt', 'careful', false, 'бросок атаки, спасброска нет'],
  ['fire-bolt', 'heightened', false, 'бросок атаки, спасброска нет'],
  ['fire-bolt', 'distant', true, '120 футов'],
  ['fire-bolt', 'quickened', true, '1 действие'],
  ['magic-missile', 'careful', false, 'спасброска нет'],
  ['magic-missile', 'empowered', true, 'кости урона'],
  ['chill-touch', 'extended', false, '1 раунд'],
  ['shield', 'extended', false, '1 раунд'],
  ['shield', 'quickened', false, 'реакция'],
  ['counterspell', 'quickened', false, 'реакция'],
  ['misty-step', 'quickened', false, 'уже бонусное действие'],
  ['healing-word', 'quickened', false, 'уже бонусное действие'],
  ['identify', 'quickened', false, 'накладывается 1 минуту'],
  ['mage-armor', 'extended', true, '8 часов'],
  ['mage-armor', 'distant', true, 'касание становится 30 футов'],
  ['mage-armor', 'careful', false, 'спасброска нет'],
  ['mage-armor', 'empowered', false, 'урона нет'],
  ['hold-person', 'heightened', true, 'спасбросок Мудрости'],
  ['hold-person', 'extended', true, '1 минута'],
  ['haste', 'extended', true, '1 минута'],
  ['haste', 'heightened', false, 'спасброска нет'],
  ['mind-blank', 'extended', false, 'уже 24 часа'],
  ['scrying', 'distant', false, 'дальность «на себя»'],
  ['sending', 'distant', false, 'дальность не ограничена'],
  ['mirror-image', 'distant', false, 'дальность «на себя»'],
  ['ray-of-enfeeblement', 'heightened', true, 'спасбросок Телосложения в конце каждого хода цели'],
  ['power-word-stun', 'heightened', true, 'спасбросок Телосложения в конце каждого хода цели'],
  ['cure-wounds', 'empowered', false, 'лечение, не урон'],
  ['scorching-ray', 'seeking', false, 'при накладывании не выбирают'],
];
test('примеры из книги поимённо', () => {
  for (const [id, meta, want, why] of NAMED) {
    assert.ok(spell(id), `нет заклинания ${id}`);
    assert.equal(fits(id, meta), want, `${id} + ${meta}: ${want ? 'можно' : 'нельзя'} (${why})`);
  }
});

// ——— Ищущее заклинание: после промаха ———

const dice = (/** @type {number[]} */ vals) => { let i = 0; return () => (vals[i++] ?? 10) - 1; };
const points = (/** @type {any} */ h) => derive(h, rules).res['sorcery-points'].left;

test('Ищущее заклинание: после промаха атакой заклинания к20 бросается заново за 2 единицы', () => {
  const cast = apply(hero, { t: 'cast', spell: 'fire-bolt' }, rules);
  assert.equal(cast.no, undefined);
  const atk = apply(cast.hero, { t: 'attack', with: 'fire-bolt' }, rules, { src: dice([3]) });
  assert.equal(atk.no, undefined);
  const roll = atk.out.attack.roll;
  const o = offers(atk.hero, { t: 'miss', with: 'fire-bolt', roll }, rules).list.find((/** @type {any} */ x) => x.id === 'mm-seeking');
  assert.ok(o?.can, 'после промаха предложено');
  const before = points(atk.hero);
  const re = apply(atk.hero, { t: 'reroll', roll, via: 'mm-seeking' }, rules, { src: dice([17]) });
  assert.equal(re.no, undefined, JSON.stringify(re.no));
  const e = re.hero.log.find((/** @type {any} */ x) => x.id === roll);
  assert.equal(e.dice.at(-1).v ?? e.dice[0].v, 17, 'берётся новый бросок');
  assert.equal(points(re.hero), before - 2);
});

test('Ищущее заклинание: не при накладывании, не кнопкой без броска, не к атаке оружием', () => {
  assert.equal(apply(hero, { t: 'cast', spell: 'fire-bolt', meta: ['seeking'] }, rules).no?.code, 'meta-if');
  const before = points(hero);
  const direct = apply(hero, { t: 'use', act: 'mm-seeking' }, rules);
  assert.equal(direct.no?.code, 'after-roll');
  assert.equal(points(direct.hero ?? hero), before, 'единицы не потрачены');
  // бросок атаки не заклинанием: тот же бросок, записанный как атака оружием
  const cast = apply(hero, { t: 'cast', spell: 'fire-bolt' }, rules);
  const atk = apply(cast.hero, { t: 'attack', with: 'fire-bolt' }, rules, { src: dice([3]) });
  const h = structuredClone(atk.hero);
  h.log.find((/** @type {any} */ x) => x.id === atk.out.attack.roll).of = 'dagger';
  assert.equal(apply(h, { t: 'reroll', roll: atk.out.attack.roll, via: 'mm-seeking' }, rules).no?.code, 'not-this');
});

// ——— то же правило у вещей и умений, которые меняют заклинание при накладывании ———

test('Кристаллы разума и Построение заклинаний несут условие книги, а не только слова в заметке', () => {
  const item = (/** @type {string} */ id) => bundle.items.find((/** @type {any} */ x) => x.id === id);
  /** @type {Record<string, string>} */
  const want = {
    'mind-crystal-careful': 'has:save & time:action', 'mind-crystal-heightened': 'has:save & time:action', 'mind-crystal-empowered': 'has:dmg & time:action',
    'mind-crystal-extended': 'has:dur & time:action', 'mind-crystal-quickened': 'time:action', 'mind-crystal-subtle': 'has:vs & time:action',
  };
  for (const [id, cond] of Object.entries(want)) {
    const alters = JSON.stringify(item(id));
    assert.ok(alters.includes(`"if":"${cond}"`), `${id}: условие «${cond}»`);
  }
  const sculpt = rules.acts.get('sculpt-spells')?.a;
  assert.equal(sculpt?.if, 'school:evocation & has:save', 'Построение заклинаний: только воплощение со спасброском');
});

test('умения «при накладывании»: условие книги записано словами ядра', () => {
  /** @type {Record<string, string>} */
  const want = {
    'arcane-abeyance': 'lvl:1 & !lvl:5', // ячейка 4 круга и ниже
    'voice-of-authority': 'lvl:1', 'embodiment-of-the-law': 'school:enchantment & lvl:1 & time:action',
    'manifest-mind-cast': 'cls:wizard & act:manifest-mind',
  };
  for (const [id, cond] of Object.entries(want)) assert.equal(rules.acts.get(id)?.a?.if, cond, id);
});
