// Ошибки бросков, найденные полной сверкой с книгой 2014 (2026-12-24): что лист считал не так. Ожидания — из книг.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan, checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { fightMore } from '../../engine/core/places.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/**
 * @param {string} cls @param {number} n @param {string} sub
 * @param {{score?: any, picks?: Record<string, any>, items?: any[]}} [o]
 */
function hero(cls, n, sub, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  Object.assign(h.build, { race: 'dwarf', sub: 'hill', base: { str: 14, dex: 16, con: 14, int: 14, wis: 17, cha: 14, ...(o.score || {}) } });
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  h.build.lv[rules.classes.get(cls).sub.at - 1].sub = sub;
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (o.picks?.[d.id]) h.build.lv[i].picks[d.id] = o.picks[d.id]; });
  h.bag.items = (o.items || [['rapier', 'main']]).map(([id, eq], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}) }));
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. @param {any} h @param {any[]} cmds @param {number[]} [vals] что выпадет */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const left = (/** @type {any} */ h, /** @type {string} */ res) => derive(h, rules).res[res].left;
const offer = (/** @type {any} */ h, /** @type {any} */ ev, /** @type {string} */ id) => offers(h, ev, rules).list.find((x) => x.id === id);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

test('Бесплатный раз потрачен: ядро предлагает другую оплату, а не отказывает — у всех умений, где она есть', () => {
  let n = 0;
  for (const c of rules.subclasses.values()) for (const f of c.feats || []) for (const a of f.acts || []) {
    if (!a.payAlt || !a.use || a.if || a.when || a.payAlt.some((/** @type {any} */ p) => p.n === 'slot')) continue;
    const h = hero(c.cls, 20, c.id);
    const sh = derive(h, rules);
    if (!sh.acts.some((/** @type {any} */ x) => x.id === a.id)) continue;
    h.state.res = { [a.id]: sh.res[a.id].max };
    if (a.payAlt[0].res === 'soul-trinkets') h.state.res['soul-trinkets'] = -2;
    /** @type {any} */
    const opts = {};
    const cmd = { t: 'use', act: a.id, opts };
    let r = no(h, cmd);
    for (let i = 0; i < 8 && r?.code === 'need' && r.need.field !== 'alt'; i++) { opts[r.need.field] = r.need.from[0]; r = no(h, cmd); }
    assert.equal(r?.need?.field, 'alt', `${a.id}: ${r?.n}`);
    assert.match(r.need.words.true, /^Заплатить: /, a.id);
    n++;
  }
  assert.ok(n >= 12, `проверено ${n}`);
});

test('Телекинетическое передвижение второй раз: за кость псионики; костей нет — отказ', () => {
  const h = run(hero('fighter', 5, 'psi-warrior'), [{ t: 'use', act: 'telekinetic-movement' }]).hero;
  const was = left(h, 'psionic-energy');
  const h2 = run(h, [{ t: 'use', act: 'telekinetic-movement', opts: { alt: true } }]).hero;
  assert.equal(left(h2, 'psionic-energy'), was - 1);
  h2.state.res['psionic-energy'] = derive(h2, rules).res['psionic-energy'].max;
  assert.equal(no(h2, { t: 'use', act: 'telekinetic-movement' })?.code, 'used');
});

test('Раздирание разума (TCE): вместе со Скрытой атакой; второй раз — три кости, цена названа', () => {
  const h = hero('rogue', 17, 'soulknife');
  const hit = { t: 'attack', with: 'psychic-blade', mode: 'dmg' };
  assert.equal(no(h, { ...hit, add: [{ act: 'rend-mind' }] })?.code, 'need-with');
  const h2 = run(h, [...FIGHT, { ...hit, add: [{ act: 'rend-mind' }, { act: 'sneak-attack' }] }, { t: 'turn.end' }, { t: 'turn.start' }]).hero;
  const o = offer(h2, { t: 'my-hit', with: 'psychic-blade' }, 'rend-mind');
  assert.equal(o?.can, true);
  assert.match(String(o?.pay), /3/);
  assert.deepEqual(o?.cmd, { act: 'rend-mind', opts: { alt: true } });
  const was = left(h2, 'soulknife-energy');
  assert.equal(left(run(h2, [{ ...hit, add: [{ act: 'sneak-attack' }, o?.cmd] }]).hero, 'soulknife-energy'), was - 3);
});

test('Самонаводящиеся удары (TCE): кость тратится, только если стало попаданием', () => {
  const h = run(hero('rogue', 9, 'soulknife'), [{ t: 'attack', with: 'psychic-blade', mode: 'hit' }], [5]).hero;
  const roll = h.log.at(-1).id;
  const max = left(h, 'soulknife-energy');
  const r = run(h, [{ t: 'use', act: 'homing-strikes', opts: { roll } }], [6]);
  assert.equal(r.hero.log.find((/** @type {any} */ x) => x.id === roll).total, 5 + 3 + 4 + 6);
  assert.equal(left(r.hero, 'soulknife-energy'), max - 1);
  const miss = offers(r.hero, { t: 'miss', with: 'psychic-blade', roll }, rules).list.find((x) => x.kind === 'back');
  assert.equal(miss?.auto, true, '«Мимо» само зовёт ядро');
  assert.equal(left(run(r.hero, [{ t: 'attack', with: 'psychic-blade', mode: 'miss' }]).hero, 'soulknife-energy'), max, 'мимо — кость вернулась');
  assert.equal(left(run(r.hero, [{ t: 'attack', with: 'psychic-blade', mode: 'dmg' }]).hero, 'soulknife-energy'), max - 1, 'попал — потрачена');
});

test('Пси-усиленная сноровка (TCE): не вышло — кость возвращается', () => {
  const h = hero('rogue', 5, 'soulknife', { picks: { 'rogue-skills': ['stealth', 'acrobatics', 'insight', 'deception'] } });
  const max = left(h, 'soulknife-energy');
  const b = run(h, [{ t: 'roll.check', ab: 'dex', skill: 'stealth' }], [2]).hero;
  const roll = b.log.at(-1).id;
  const used = run(b, [{ t: 'use', act: 'psi-bolstered-knack', opts: { roll } }], [1]).hero;
  assert.equal(left(used, 'soulknife-energy'), max - 1);
  const back = offers(used, { t: 'fail-check', roll }, rules).list.find((x) => x.kind === 'back');
  const h2 = run(used, [back?.cmd]).hero;
  assert.equal(left(h2, 'soulknife-energy'), max);
  assert.equal(no(h2, { t: 'die.back', roll })?.code, 'none', 'второй раз не вернуть');
});

test('Могильные вопли (TCE): только со Скрытой атакой, другому существу; с 17 уровня — и цели удара', () => {
  const hit = (/** @type {string[]} */ ...add) => ({ t: 'attack', with: 'w0', mode: 'crit', add: add.map((act) => ({ act })) });
  const h = hero('rogue', 9, 'phantom');
  assert.equal(no(h, hit('wails-from-the-grave'))?.code, 'need-with');
  const r = run(h, [hit('wails-from-the-grave', 'sneak-attack')]);
  // рапира 2к8, Скрытая 10к6 (крит), все единицы, + 3 Ловкость; вопли 3к6 на крите не удваиваются и в сумму не идут
  assert.equal(r.out.sum.total, 2 + 10 + 3);
  assert.equal(r.out.apart.total, 3);
  const r17 = run(hero('rogue', 17, 'phantom'), [hit('sneak-attack', 'wails-from-the-grave')]);
  assert.equal(r17.out.sum.total, 2 + 18 + 3 + 5);
  assert.equal(r17.out.apart, undefined);
  assert.equal(r17.out.both.length, 1);
  // Скрытая атака в этот ход уже была: и вопли не к месту
  const f = run(h, [...FIGHT, { t: 'attack', with: 'w0', mode: 'hit' }, hit('sneak-attack')]).hero;
  assert.equal(offer(f, { t: 'my-hit', with: 'w0' }, 'wails-from-the-grave'), undefined);
});

test('Бросок сквозь ад (PHB): 10к10 — не урон удара: на крите не удваивается', () => {
  const r = run(hero('warlock', 14, 'fiend'), [{ t: 'attack', with: 'w0', mode: 'crit', add: [{ act: 'hurl-through-hell' }] }]);
  assert.equal(r.out.apart.total, 10);
  assert.equal(r.out.sum.total, 2 + 3);
});

test('Астральное тело (TCE): урон силовым полем, Сила — Мудростью, руки и лик одним бонусным действием', () => {
  const h = hero('monk', 6, 'way-of-the-astral-self', { items: [] });
  const r = run(h, [...FIGHT, { t: 'use', act: 'arms-of-the-astral-self' }]);
  const sh = derive(r.hero, rules);
  const fist = sh.attacks.find((/** @type {any} */ x) => x.with === 'unarmed');
  assert.equal([fist.t].flat()[0], 'force');
  assert.equal(rollInfo(sh, { kind: 'check', ab: 'str' }).mod, 4);
  assert.equal(rollInfo(sh, { kind: 'save', ab: 'str' }).mod, 4 + 3);
  assert.equal(rollInfo(derive(h, rules), { kind: 'check', ab: 'str' }).mod, 2);
  const both = run(r.hero, [{ t: 'use', act: 'visage-of-the-astral-self' }]).hero;
  assert.equal(left(both, 'ki'), 4);
  assert.equal(no(both, { t: 'use', act: 'patient-defense' })?.code, 'no-bonus', 'бонусное действие всё равно одно');
  const step = run(h, [...FIGHT, { t: 'use', act: 'patient-defense' }]).hero;
  assert.equal(no(step, { t: 'use', act: 'visage-of-the-astral-self' })?.code, 'no-bonus');
});

test('Избранная местность (PHB): вопрос под навыком, которым владеете; ответ «да» удваивает мастерство', () => {
  const h = hero('ranger', 5, 'hunter', { picks: { 'ranger-explorer-pick': ['natural-explorer'], 'ranger-skills': ['survival', 'nature', 'stealth'] } });
  const sh = derive(h, rules);
  const q = { kind: /** @type {const} */ ('skill'), skill: 'survival' };
  const hint = rollInfo(sh, q).hints.find((/** @type {any} */ x) => x.k === 'check.exp.wis');
  assert.ok(hint, 'вопрос есть');
  assert.equal(rollInfo(sh, { ...q, yes: hint.ask }).mod, rollInfo(sh, q).mod + 3);
  const med = { ...q, skill: 'medicine' };
  assert.ok(!rollInfo(sh, med).hints.some((/** @type {any} */ x) => x.k === 'check.exp.wis'), 'навыком не владеете — вопроса нет');
});

test('Дисциплины стихий: на «Бое», у заклинаний за ци спасбросок и Сл названы', () => {
  const h = hero('monk', 11, 'way-of-the-four-elements', { picks: { 'elemental-disciplines': ['flames-of-the-phoenix', 'water-whip'] } });
  h.build.lv.forEach((/** @type {any} */ e, /** @type {number} */ i) => { if (e.picks['elemental-disciplines']) e.picks['elemental-disciplines'] = i === 10 ? ['flames-of-the-phoenix'] : i === 2 ? ['water-whip'] : []; });
  const sh = derive(h, rules);
  const ids = fightMore(sh, rules, h).map((x) => (x.kind === 'act' ? x.act.id : ''));
  assert.ok(ids.includes('flames-of-the-phoenix') && ids.includes('water-whip'), ids.join());
  assert.deepEqual(sh.acts.find((/** @type {any} */ a) => a.id === 'flames-of-the-phoenix').save, { ab: 'dex', dc: 8 + 4 + 4, half: true });
  const sorc = derive(hero('sorcerer', 5, 'wild-magic', { picks: { metamagic: ['quickened', 'subtle'] } }), rules);
  assert.ok(!fightMore(sorc, rules).some((x) => x.kind === 'act' && x.act.id.startsWith('mm-')), 'метамагия — на самом заклинании');
});

test('Финт и Атака с выпадом (PHB): кость — к урону той атаки, на крите вдвое; мимо — пропала', () => {
  const pick = { maneuvers: ['feinting-attack', 'lunging-attack', 'riposte'] };
  const h = hero('fighter', 3, 'battle-master', { picks: pick });
  const hit = { t: 'attack', with: 'w0', mode: 'hit' };
  const f = run(h, [...FIGHT, { t: 'use', act: 'man-feinting-attack' }]).hero;
  assert.equal(rollInfo(derive(f, rules), { kind: 'attack', attack: derive(f, rules).attacks.find((/** @type {any} */ x) => x.uid === 'w0') }).adv, 1);
  const r = run(f, [hit, { t: 'attack', with: 'w0', mode: 'crit' }]);
  assert.equal(r.out.sum.total, 2 + 2 + 3, 'рапира 2к8 и кость превосходства 2к8, все единицы');
  assert.equal(left(r.hero, 'superiority-dice'), 3);
  assert.ok(!checkHero(run(f, [hit]).hero, rules).some((x) => String(x).startsWith('state')));
  const next = run(f, [hit, { t: 'attack', with: 'w0', mode: 'miss' }, { t: 'turn.end' }, { t: 'turn.start' }, hit, { t: 'attack', with: 'w0', mode: 'dmg' }]);
  assert.equal(next.out.sum.total, 1 + 3, 'после промаха кость не переходит на следующую атаку');
  // выпад заявлен, когда к20 уже брошен
  const l = run(h, [...FIGHT, hit], Array(9).fill(8)).hero;
  const o = offer(l, { t: 'attack', with: 'w0', roll: l.log.at(-1).id }, 'man-lunging-attack');
  const l2 = run(l, [o?.cmd, { t: 'attack', with: 'w0', mode: 'dmg' }]);
  assert.equal(l2.out.sum.total, 1 + 1 + 3);
});

test('Погребальный звон (XGE): по раненой цели к12; хиты цели известны — ядро решает само', () => {
  const h = hero('cleric', 5, 'life-domain', { picks: { 'cleric-cantrips': ['toll-the-dead'] } });
  const cast = (/** @type {any} */ opts) => ({ t: 'cast', spell: 'toll-the-dead', opts });
  assert.equal(no(h, cast({}))?.need?.field, 'hurt');
  const dice = (/** @type {any} */ r) => r.hero.log.at(-1).dice.map((/** @type {any} */ x) => x.d);
  assert.deepEqual(dice(run(h, [cast({ hurt: false })])), [8, 8]);
  assert.deepEqual(dice(run(h, [cast({ hurt: true })])), [12, 12]);
  const f = run(h, [{ t: 'foe.add', n: 'Огр', hp: 59 }]).hero;
  const foe = f.state.foes[0].id;
  assert.deepEqual(dice(run(f, [cast({ foes: [foe], saves: { [foe]: 'fail' } })])), [8, 8]);
  assert.deepEqual(dice(run(f, [{ t: 'foe.hurt', foe, n: 1 }, cast({ foes: [foe], saves: { [foe]: 'fail' } })])), [12, 12]);
});

test('Синаптический разряд на герое (XGE): −1к6 и к спасброску концентрации, но не к другим спасброскам', () => {
  const h = hero('wizard', 5, 'war-magic');
  h.state.act = [{ id: 'synaptic-static', src: 'spell', left: '1 min', opts: { self: true } }];
  const sh = derive(h, rules);
  assert.deepEqual(rollInfo(sh, { kind: 'conc' }).dice.map((/** @type {any} */ x) => x.f), ['-1d6']);
  assert.deepEqual(rollInfo(sh, { kind: 'save', ab: 'con' }).dice, []);
});
