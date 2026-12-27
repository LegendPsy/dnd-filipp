// ЗАПЛАТИЛ, ЗНАЧИТ ОБЕЩАННОЕ СЛУЧИЛОСЬ (Алексей 2026-12-27: «проверила все, что они обещают»).
// «Лечение ран» на себя тратило ячейку, а хиты героя не росли; «Непреодолимое заклинание» брало единицы и молчало.
// Ответ ядра «успех» этого не ловит, поэтому здесь смотрят, что стало с героем:
//   1) у каждого изменения заклинания (dict.ALTERS) есть тот, кто его читает: ядро или слова мастеру (engine/ui/tell.js);
//   2) всё, что лечит, даёт временные хиты или снимает недуг, спрашивает «на кого» либо прямо говорит, что себе нельзя;
//   3) умение нажато, цена уплачена — обещанное записью видно в ответе или в герое.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRules } from '../../engine/format/check.js';
import { ALTERS } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { helps, mayBeSelf } from '../../engine/core/actions.js';
import { SAID, CORE_READS, tellOf } from '../../engine/ui/tell.js';
import { rules2014 } from '../../rules/2014/index.js';
import { allSpellsSorcerer } from './meta-helpers.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
/** @typedef {any} Any */
/** @param {Any} v */
const J = (v) => JSON.stringify(v);

/**
 * Дело с ответами на вопросы: свои ответы (say) раньше первого варианта.
 * @param {Any} h @param {Any} cmd @param {Any} R @param {Record<string, Any>} [say]
 * @returns {Any}
 */
function press(h, cmd, R, say = {}) {
  const c = { ...cmd, opts: { ...(cmd.opts || {}) } };
  /** @type {string[]} */
  const asked = [];
  for (let i = 0; i < 10; i++) {
    let k = 0;
    const r = apply(h, c, R, { src: () => [3, 7, 1, 5][k++ % 4] });
    const need = r.no?.need;
    if (!need) return { r, c, asked };
    asked.push(need.field);
    const v = say[need.field] ?? (need.from?.length ? need.from[0]?.id ?? need.from[0] : need.field === 'n' ? 1 : undefined);
    if (v === undefined || (need.field !== 'slot' && J(c.opts[need.field]) === J(v))) return { r, c, asked };
    if (need.field === 'slot' && cmd.t === 'cast') c.slot = v;
    c.opts[need.field] = v;
  }
  return { r: { no: { n: 'вопросы не кончаются' } }, c, asked };
}

/** Раненый герой с недугами: есть что лечить и что снимать. @param {Any} h0 @param {Any} R @param {string[]} [cure] */
function wound(h0, R, cure = []) {
  let h = structuredClone(h0);
  h.state.hp.cur = Math.max(1, Math.floor(derive(h, R).hp.max / 2) - 3);
  for (const id of cure) {
    const c = id === 'disease' ? { t: 'ill.on', n: 'Проба' } : { t: 'cond.on', id };
    const r = apply(h, c, R, { src: () => 9 });
    if (!r.no) h = r.hero;
  }
  return h;
}
/** Что из списка сейчас на герое. @param {Any} h @param {string[]} cure */
const illOf = (h, cure) => cure.filter((id) => (id === 'disease' ? (h.state.ill || []).length > 0 : id === 'exhaustion' ? h.state.exh > 0 : (h.state.cond || []).some((/** @type {Any} */ x) => x.id === id)));

test('у каждого изменения заклинания есть тот, кто его читает', () => {
  const said = Object.keys(SAID);
  assert.deepEqual(Object.keys(ALTERS).filter((k) => !said.includes(k) && !CORE_READS.includes(k)), [], 'новое изменение: слова в engine/ui/tell.js или счёт в ядре');
  assert.deepEqual([...said, ...CORE_READS].filter((k) => !(k in ALTERS)), [], 'слова об изменении, которого нет');
  // «читает ядро» не на слово: ключ должен стоять в коде ядра
  const core = ['actions', 'offers', 'after'].map((f) => readFileSync(new URL(`../../engine/core/${f}.js`, import.meta.url), 'utf8')).join('\n');
  // (слово, которого нет ни у одной записи правил, ждать читателя может)
  const used = J(bundle);
  assert.deepEqual(CORE_READS.filter((k) => used.includes(`"k":"${k}"`) && !core.includes(`'${k}'`)), []);
});

test('метамагия и «две цели» говорят мастеру, что изменилось', () => {
  const K = allSpellsSorcerer();
  const ctx = (/** @type {Any} */ hero) => ({ hero, rules: K.rules, sheet: derive(hero, K.rules) });
  /** @param {string} spell @param {number} slot @param {string} meta @param {Any} [say] */
  const words = (spell, slot, meta, say) => {
    const { r, c } = press(K.hero, { t: 'cast', spell, slot, meta: [meta] }, K.rules, say);
    assert.equal(r.no, undefined, `${spell}: ${r.no?.n}`);
    return tellOf(ctx(r.hero), r, c);
  };
  const dis = words('fireball', 3, 'heightened');
  assert.match(dis.lines.join(' '), /одна цель на ваш выбор бросает первый спасбросок с помехой/);
  assert.equal(dis.hold, true, 'окно не уходит, пока слова не прочитаны');
  assert.match(words('fireball', 3, 'careful').lines.join(' '), /до \d существ на ваш выбор сами проходят спасбросок/);
  assert.match(words('fireball', 3, 'distant').lines.join(' '), /Дальность 300 футов вместо 150/);
  assert.match(words('cure-wounds', 1, 'distant', { self: false }).lines.join(' '), /30 футов вместо касания/);
  assert.match(words('charm-person', 1, 'twinned').lines.join(' '), /Целей две/);
  assert.match(words('haste', 3, 'extended', { self: true }).lines.join(' '), /Длится вдвое дольше: 2 минуты/);
  assert.match(words('fireball', 3, 'quickened').lines.join(' '), /бонусным действием/);
  assert.match(words('fireball', 3, 'subtle').lines.join(' '), /Без слов и жестов/);
});

/** Нет вопроса «на кого», и это верно. @type {Record<string, string>} */
const NO_ASK = {
  'call-the-hunt': 'временные хиты всегда берёт сам герой (thpOwn)', 'barb-surge-1': 'временные хиты всегда берёт сам герой (thpOwn)',
  'surge-39': 'волна дикой магии: срабатывает само, на чародее', 'surge-83': 'волна дикой магии: срабатывает само, на чародее',
  'strength-before-death': 'лишний ход самого самурая', 'guarded-mind': 'только свой разум',
  'olisuba-leaf-v1': 'чай пьёт сам герой', 'elixir-of-health-use': 'пьёт сам герой', 'potion-of-vitality-use': 'пьёт сам герой',
  'war-horn-of-valor-a1': 'испуг проходит у трубящего', 'war-horn-of-valor-a2': 'испуг проходит у трубящего',
};

test('лечит, даёт временные хиты или снимает недуг — спрашивает «на кого» или прямо сказано, кому', () => {
  const lost = [];
  for (const [id, { a, owner }] of /** @type {Iterable<[string, Any]>} */ (rules.acts)) {
    if (owner.kind === 'creature' || !helps(a)) continue;
    if (a.tgt?.self === undefined && !NO_ASK[id]) lost.push(`${owner.kind}/${owner.id} · ${id} «${a.n}»`);
  }
  assert.deepEqual(lost, [], 'в tgt нужно self: true (можно и себе), false (только другим), only или also');
  // Умиротворение спрашивает, только когда на герое есть что снять (проверка ниже)
  const spells = [...rules.spells.values()].filter((s) => helps(s) && s.range !== 'self' && s.tgt?.self !== false && !mayBeSelf(s, true) && s.id !== 'calm-emotions').map((s) => s.id);
  assert.deepEqual(spells, []);
  assert.deepEqual(Object.keys(NO_ASK).filter((id) => !helps(rules.acts.get(id)?.a) || rules.acts.get(id)?.a.tgt?.self !== undefined), [], 'лишнее исключение');
});

/** @param {string} n @param {Any} a обещания записи @param {Any} was @param {Any} now @param {string[]} [cure] */
function kept(n, a, was, now, cure = []) {
  const out = [];
  if (a.heal !== undefined && !(now.state.hp.cur > was.state.hp.cur)) out.push(`${n}: хиты не выросли`);
  if (a.thp !== undefined && !(now.state.hp.temp > (was.state.hp.temp || 0))) out.push(`${n}: временных хитов нет`);
  if (cure.length && illOf(now, cure).length >= cure.length) out.push(`${n}: недуг остался (${cure.join(', ')})`);
  return out;
}

test('каждое заклинание лечения на себя лечит самого героя, а на другого его не трогает', () => {
  const K = allSpellsSorcerer();
  /** @type {string[]} */
  const bad = [];
  for (const s of K.bundle.spells) {
    if (!helps(s) || s.tgt?.self === false) continue;
    // паралич и окаменение не дают колдовать, снимает их другой
    const cure = (s.cure || []).filter((/** @type {string} */ x) => !['paralyzed', 'petrified', 'stunned'].includes(x)).slice(0, 1);
    const h = wound(K.hero, K.rules, cure), on = illOf(h, cure);
    const cmd = { t: 'cast', spell: s.id, ...(s.lvl ? { slot: s.lvl } : {}) };
    const me = press(h, cmd, K.rules, { self: true });
    if (me.r.no) { bad.push(`${s.id}: ${me.r.no.n}`); continue; }
    if (s.range !== 'self' && !me.asked.includes('self')) bad.push(`${s.id}: не спросило, на кого`);
    bad.push(...kept(s.id, s, h, me.r.hero, on));
    if (s.range === 'self') continue;
    const other = press(h, cmd, K.rules, { self: false });
    if (other.r.no || other.r.hero.state.hp.cur !== h.state.hp.cur) bad.push(`${s.id}: на другого, а хиты героя изменились`);
  }
  assert.deepEqual(bad, []);
});

test('каждое умение лечения на себя лечит самого героя, а на другого его не трогает', () => {
  // все записи отдаёт один герой: условия, цена и время сняты, остаётся само обещание и вопрос «кому»
  const own = rules2014();
  /** @type {Any[]} */
  const acts = [];
  for (const [id, { a, owner }] of /** @type {Iterable<[string, Any]>} */ (rules.acts)) {
    if (owner.kind === 'creature' || !helps(a) || a.cost === 'auto' || a.endSpell) continue; // endSpell: своя проверка ниже
    acts.push({ id: `t-${id}`, n: a.n, cost: 'free', ...(a.tgt ? { tgt: { ...a.tgt, ...(a.tgt.n !== undefined ? { n: 6 } : {}) } } : {}),
      ...(a.heal !== undefined ? { heal: '7' } : {}), ...(a.thp !== undefined ? { thp: '7' } : {}), ...(a.cure ? { cure: a.cure } : {}),
      ...(a.cureOne ? { cureOne: true } : {}), ...(a.thpOwn ? { thpOwn: true } : {}), ...(a.healHalf ? { healHalf: true } : {}), note: 'проба' });
  }
  assert.ok(acts.length > 60, `записей ${acts.length}`);
  own.classes.find((/** @type {Any} */ c) => c.id === 'sorcerer').feats.find((/** @type {Any} */ x) => x.id === 'metamagic').acts = acts;
  const R = makeRules(own);
  /** @type {Any} */
  let hero;
  walk('wild-magic', own, (/** @type {number} */ l, /** @type {Any} */ h) => { if (l === 20) hero = structuredClone(h); });
  /** @type {string[]} */
  const bad = [];
  for (const a of acts) {
    const cure = (a.cure || []).filter((/** @type {string} */ x) => !['unconscious', 'paralyzed', 'petrified', 'stunned'].includes(x)).slice(0, 1);
    const h = wound(hero, R, cure), on = illOf(h, cure);
    const cmd = { t: 'use', act: a.id };
    const who = a.tgt?.self;
    if (who !== false) {
      const me = press(h, cmd, R, { self: true });
      if (me.r.no) bad.push(`${a.id}: ${me.r.no.n}`); else bad.push(...kept(a.id, a, h, me.r.hero, on));
      if (who === true && !me.asked.includes('self')) bad.push(`${a.id}: не спросило, кому`);
    }
    if (who === true || who === false) {
      const o = press(h, cmd, R, { self: false });
      if (o.r.no || o.r.hero.state.hp.cur !== h.state.hp.cur || (o.r.hero.state.hp.temp || 0) !== (h.state.hp.temp || 0)) bad.push(`${a.id}: другому, а досталось герою ${o.r.no?.n || ''}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('«Лунный огонь», Жнец: сказано про вторую цель, а у атаки по ней свой бросок', () => {
  /** @param {string} sub @param {string} cls */
  const at = (sub, cls) => { /** @type {Any} */ let h; walk(sub, bundle, (/** @type {number} */ l, /** @type {Any} */ x) => { if (l === 20) h = structuredClone(x); }, cls); return h; };
  const ctx = (/** @type {Any} */ hero) => ({ hero, rules, sheet: derive(hero, rules) });
  const moon = press(at('lunar-sorcery', 'sorcerer'), { t: 'cast', spell: 'sacred-flame' }, rules);
  assert.equal(moon.r.no, undefined, moon.r.no?.n);
  assert.match(tellOf(ctx(moon.r.hero), moon.r, moon.c).lines.join(' '), /Лунный огонь: можно взять и вторую цель не дальше 5 футов от первой/);
  // у заклинания с броском атаки (Луч болезни): две цели — два броска
  const reaper = at('death-domain', 'cleric');
  const spell = derive(reaper, rules).spells.map((/** @type {Any} */ x) => rules.spells.get(x.id)).find((/** @type {Any} */ x) => x?.lvl >= 1 && x.lvl <= 5 && x.school === 'necromancy' && x.atk && x.range !== 'self');
  assert.ok(spell, 'у домена смерти есть некромантия с атакой');
  const one = press(reaper, { t: 'cast', spell: spell.id, slot: spell.lvl }, rules), two = press(reaper, { t: 'cast', spell: spell.id, slot: spell.lvl, opts: { two: true } }, rules);
  const hits = (/** @type {Any} */ x) => x.r.hero.log.filter((/** @type {Any} */ e) => e.kind === 'attack').length;
  assert.deepEqual([hits(one), hits(two)], [1, 2]);
  assert.match(tellOf(ctx(one.r.hero), one.r, one.c).lines.join(' '), /можно взять и вторую цель/);
});

test('общий запас делят: себе сколько названо, остаток остаётся другим', () => {
  const K = allSpellsSorcerer();
  const h = wound(K.hero, K.rules);
  const { r, c, asked } = press(h, { t: 'cast', spell: 'mass-heal', slot: 9 }, K.rules, { self: true, mine: 10 });
  assert.deepEqual(asked, ['self', 'mine']);
  assert.equal(r.hero.state.hp.cur, h.state.hp.cur + 10);
  assert.deepEqual([r.out.share.mine, r.out.share.left], [10, 690]);
  const t = tellOf({ hero: r.hero, rules: K.rules, sheet: derive(r.hero, K.rules) }, r, c);
  assert.match(t.lines.join(' '), /Вам 10 хитов\. Осталось раздать другим: 690 хитов/);
  assert.equal(t.hold, true);
});

test('Умиротворение спрашивает о себе, только когда на герое испуг или очарование', () => {
  const K = allSpellsSorcerer();
  const cmd = { t: 'cast', spell: 'calm-emotions', slot: 2 };
  assert.ok(!press(K.hero, cmd, K.rules).asked.includes('self'));
  const h = wound(K.hero, K.rules, ['frightened']);
  const me = press(h, cmd, K.rules, { self: true });
  assert.ok(me.asked.includes('self'));
  assert.deepEqual(illOf(me.r.hero, ['frightened']), []);
});

test('запас потрачен — отказ сразу, а не после вопроса «на кого»', () => {
  const K = allSpellsSorcerer();
  const h = wound(K.hero, K.rules);
  h.state.slots = { used: { 1: 4 } };
  const r = apply(h, { t: 'cast', spell: 'cure-wounds', slot: 1 }, K.rules, { src: () => 3 });
  assert.ok(r.no && r.no.code !== 'need', r.no?.n);
});

test('умение нажато: обещанное записью видно в ответе или в герое, иначе есть слова для мастера', () => {
  /** @type {string[]} */
  const bad = [];
  let n = 0;
  for (const s of bundle.subclasses) {
    /** @type {Any} */
    let h;
    walk(s.id, bundle, (/** @type {number} */ l, /** @type {Any} */ x) => { if (l === 20) h = structuredClone(x); }, s.cls);
    h = wound(h, rules);
    for (const c of [{ t: 'fight.start' }, { t: 'turn.start' }]) { const r = apply(h, c, rules, { src: () => 9 }); if (!r.no) h = r.hero; }
    for (const v of derive(h, rules).acts) {
      const a = /** @type {Any} */ (rules.acts.get(v.id))?.a;
      if (!a || a.cost === 'auto' || a.alter || v.ok === false) continue;
      const { r } = press(h, { t: 'use', act: v.id }, rules, { self: true });
      if (r.no) continue; // не к месту: чужое событие, нет оружия или запаса
      n++;
      const rolls = r.out.use?.rolls || [], own = a.tgt?.self !== false;
      const tag = `${s.id} · ${v.id} «${a.n}»`;
      if ((a.heal !== undefined || a.thp !== undefined) && !rolls.length) bad.push(`${tag}: лечение не брошено`);
      if (own && a.thp !== undefined && !(r.hero.state.hp.temp > (h.state.hp.temp || 0))) bad.push(`${tag}: временных хитов нет`);
      if (own && a.heal !== undefined && a.tgt?.self !== undefined && r.hero.state.hp.cur <= h.state.hp.cur && !h.state.form) bad.push(`${tag}: хиты не выросли`);
      if (a.eff && !a.eff.foe && !a.eff.them && J(r.hero.state.act) === J(h.state.act) && !r.hero.state.form && !a.eff.revive) bad.push(`${tag}: эффект не лёг`);
      if (a.summon && J(r.hero.state.sum) === J(h.state.sum) && !r.out.uids) bad.push(`${tag}: никто не пришёл`);
      if (a.roll !== undefined && !rolls.length) bad.push(`${tag}: кость не брошена`);
      const did = ['heal', 'thp', 'cure', 'eff', 'summon', 'roll', 'dmg', 'grant', 'save', 'form', 'spell', 'check', 'cond', 'table', 'hook'].some((k) => a[k] !== undefined);
      if (!did && !a.note && !rules.features.get(a.id)?.f?.note) bad.push(`${tag}: ни дела, ни слов`);
    }
  }
  assert.ok(n > 400, `нажато ${n}`);
  assert.deepEqual([...new Set(bad)], []);
});

/** Герой подкласса на уровне. @param {string} sub @param {string} cls @param {number} lvl @returns {Any} */
function heroAt(sub, cls, lvl) {
  /** @type {Any} */
  let h;
  walk(sub, bundle, (/** @type {number} */ l, /** @type {Any} */ x) => { if (l === lvl) h = structuredClone(x); }, cls);
  return h;
}
/** Слова мастеру после дела. @param {Any} hero @param {Any} cmd */
const said = (hero, cmd) => {
  const { r, c } = press(hero, cmd, rules);
  assert.equal(r.no, undefined, r.no?.n);
  return { r, words: tellOf({ hero: r.hero, rules, sheet: derive(r.hero, rules) }, r, c) };
};

test('урон с умением в придачу: Громовой удар и Неотвратимое разрушение сказаны, у другого урона молчат', () => {
  const storm = heroAt('tempest-domain', 'cleric', 6);
  assert.match(said(storm, { t: 'use', act: 'wrath-of-the-storm', opts: { type: 'elec' } }).words.lines.join(' '), /Громовой удар: .*оттолкнуть на 10 футов/);
  assert.doesNotMatch(said(storm, { t: 'use', act: 'wrath-of-the-storm', opts: { type: 'snd' } }).words.lines.join(' '), /Громовой удар/);
  const death = heroAt('death-domain', 'cleric', 6);
  const spell = derive(death, rules).spells.map((/** @type {Any} */ x) => rules.spells.get(x.id)).find((/** @type {Any} */ x) => x?.lvl >= 1 && x.lvl <= 3 && x.atk && x.dmg?.[0]?.t === 'necro');
  assert.ok(spell, 'у домена смерти есть некротический удар');
  const cast = press(death, { t: 'cast', spell: spell.id, slot: spell.lvl }, rules);
  const hit = said(cast.r.hero, { t: 'attack', with: spell.id, slot: spell.lvl, mode: 'dmg' });
  assert.match(hit.words.lines.join(' '), /Неотвратимое разрушение: сопротивление этот урон не уменьшает \(некротическая энергия\)/);
});

test('Гравитационный колодец назван после заклинания на существо, а не на себя', () => {
  const h = heroAt('graviturgy-magic', 'wizard', 6);
  h.build.lv[0].picks['wizard-spellbook'] = ['magic-missile', 'burning-hands', 'mage-armor', 'shield', 'sleep', 'false-life'];
  h.state.prep = { wizard: ['burning-hands', 'false-life'] };
  assert.match(said(h, { t: 'cast', spell: 'burning-hands', slot: 1 }).words.lines.join(' '), /Гравитационный колодец: .*на 5 футов/);
  assert.doesNotMatch(said(h, { t: 'cast', spell: 'false-life', slot: 1 }).words.lines.join(' '), /Гравитационный колодец/);
});

test('число без кубиков сказано, и окно его ждёт: «Отражающий покров»', () => {
  const h = press(heroAt('war-magic', 'wizard', 14), { t: 'use', act: 'arcane-deflection' }, rules).r.hero;
  assert.deepEqual(said(h, { t: 'use', act: 'deflecting-shroud' }).words, { lines: ['Назовите урон мастеру: 7 (силовое поле).'], hold: true });
});

test('Круг Пастыря лечит и призванных: одного — кого именно, всех — если они в ауре', () => {
  let h = heroAt('circle-of-the-shepherd', 'druid', 10);
  for (const c of [{ t: 'summon.add', via: 'conjure-animals', creature: 'wolf' }, { t: 'summon.add', via: 'conjure-animals', creature: 'wolf' }, { t: 'use', act: 'spirit-totem-unicorn' }]) h = press(h, c, rules).r.hero;
  for (const s of h.state.sum) s.hp.cur = 2;
  h.state.hp.cur = 10;
  const ask = apply(h, { t: 'use', act: 'guardian-spirit' }, rules);
  assert.deepEqual(Object.values(ask.no?.need?.words || {}), ['Волк 1: 2 из 15', 'Волк 2: 2 из 15']);
  const one = said(h, { t: 'use', act: 'guardian-spirit', opts: { kin: ask.no?.need?.from[1] } });
  assert.deepEqual([one.r.hero.state.sum.map((/** @type {Any} */ s) => s.hp.cur), one.words.lines], [[2, 7], ['Волк 2: +5 хитов.']]);
  const all = said(h, { t: 'use', act: 'spirit-totem-unicorn-heal', opts: { self: true, kin: true } });
  assert.deepEqual([all.r.hero.state.hp.cur, ...all.r.hero.state.sum.map((/** @type {Any} */ s) => s.hp.cur)], [20, 12, 12]);
  const no = said(h, { t: 'use', act: 'spirit-totem-unicorn-heal', opts: { self: true, kin: false } });
  assert.deepEqual(no.r.hero.state.sum.map((/** @type {Any} */ s) => s.hp.cur), [2, 2]);
});

test('Очищающее касание снимает заклинание и с самого героя: какое — на выбор, у другого — слова мастеру', () => {
  let h = heroAt('oath-of-the-crown', 'paladin', 14);
  // на герое пусто: спрашивать «на кого» не о чем
  assert.match(said(h, { t: 'use', act: 'cleansing-touch' }).words.lines.join(' '), /заканчивается одно заклинание, какое — выбираете вы/);
  for (const c of [{ t: 'eff.add', spell: 'faerie-fire' }, { t: 'cond.on', id: 'blinded', by: 'Слепота' }]) h = /** @type {Any} */ (apply(h, c, rules)).hero;
  assert.equal(apply(h, { t: 'use', act: 'cleansing-touch' }, rules).no?.n, 'С кого снять заклинание?');
  const ask = apply(h, { t: 'use', act: 'cleansing-touch', opts: { self: true } }, rules).no?.need;
  assert.equal(ask?.from.length, 2);
  const fire = said(h, { t: 'use', act: 'cleansing-touch', opts: { self: true, what: ask?.from[0] } });
  assert.deepEqual([fire.r.hero.state.act.length, fire.r.hero.state.cond.length], [0, 1]);
  const hold = said(h, { t: 'use', act: 'cleansing-touch', opts: { self: true, what: ask?.from[1] } });
  assert.deepEqual([hold.r.hero.state.act.length, hold.r.hero.state.cond.length], [1, 0]);
  const far = said(h, { t: 'use', act: 'cleansing-touch', opts: { self: false } });
  assert.deepEqual([far.r.hero.state.act.length, far.r.hero.state.cond.length], [1, 1]);
});

test('пушка-защитник у своего героя даёт временные хиты ему и пушке', () => {
  const h = press(heroAt('artillerist', 'artificer', 5), { t: 'use', act: 'eldritch-cannon', opts: { pick: { 'cannon-kind': 'cannon-protector' } } }, rules).r.hero;
  assert.equal(apply(h, { t: 'use', act: 'cannon-protector' }, rules).no?.n, 'Кому временные хиты?');
  const now = said(h, { t: 'use', act: 'cannon-protector', opts: { self: true } }).r.hero.state;
  assert.ok(now.hp.temp > 0 && now.sum[0].hp.temp > 0, JSON.stringify([now.hp, now.sum[0].hp]));
});

test('урон числом без кубиков всегда назван словами', () => {
  const sheet = derive(heroAt('champion', 'fighter', 5), rules), quiet = [];
  let n = 0;
  for (const [id, { a, owner }] of /** @type {Iterable<[string, Any]>} */ (rules.acts)) {
    if (owner.kind === 'creature' || !a.dmg?.length || a.dmg.some((/** @type {Any} */ d) => /\dd|die/.test(String(d.d)))) continue;
    n++;
    const e = { id: 7, dice: [], total: 5, kind: 'dmg', tags: [a.dmg[0].t].flat() };
    const words = tellOf({ hero: { state: {}, log: [e] }, rules, sheet }, /** @type {Any} */ ({ out: { use: { act: id, rolls: [7] } } }), { t: 'use', act: id });
    if (!words.lines.some((x) => x.includes('5'))) quiet.push(id);
  }
  assert.ok(n > 5, `таких дел ${n}`);
  assert.deepEqual(quiet, []);
});
