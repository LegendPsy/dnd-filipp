// «Меня ранили»: реакции, которые уменьшают урон на число, вычитают его сами (Алексей 2026-12-24, после сверки
// реакций и боя). Числа посчитаны руками по английским книгам 2014 (PHB, XGE, TCE, SCAG, VGM, ERLW, DMG), порядок — PHB гл. 9:
// сначала вычет, потом сопротивление.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkCommand, checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    assert.deepEqual(checkCommand(cmd), []);
    r = apply(r.hero, cmd, rules, { src: () => { assert.ok(i < vals.length, 'лишний бросок'); return vals[i++] - 1; } });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), []);
  }
  assert.equal(i, vals.length, 'брошено столько, сколько ждали');
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const hit = (/** @type {number} */ n, /** @type {string} */ by, more = {}) => ({ t: 'hp.damage', n, dodge: true, by, ...more });
const mod = (/** @type {any} */ h, /** @type {string} */ ab) => derive(h, rules).mod[ab];
const FOE_TURN = [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }];

/** Мастер боевых искусств 3 уровня с Парированием. */
function master() {
  const h = at('fighter', 'battle-master', 3);
  h.build.lv[2].picks.maneuvers = ['parry', 'disarming-attack', 'distracting-strike'];
  assert.ok(derive(h, rules).acts.some((/** @type {any} */ a) => a.id === 'man-parry'));
  return h;
}

test('все «урон меньше на число» записаны полем less: ни одна реакция не осталась только словами', () => {
  const words = /урон[^.;]{0,60}меньше на|уменьш[^.;]{0,20}урон|урон уменьшается/i;
  // урон другого существа: число называют мастеру, хитов героя оно не касается
  const other = new Set(['interception', 'spirit-shield']);
  for (const [id, g] of rules.acts) {
    const a = g.a;
    if (!a.when || !words.test(a.note || '') || other.has(id)) continue;
    assert.ok(a.less !== undefined, `${id}: ${a.note}`);
  }
});

test('Парирование: 12 урона, кость 5 + Ловкость; кость и реакция потрачены', () => {
  const h = run(master(), FOE_TURN).hero;
  const hp = h.state.hp.cur;
  const d = 5 + mod(h, 'dex');
  const r = run(h, [hit(12, 'man-parry')], [5]);
  assert.equal(r.out.taken, 12 - d);
  assert.equal(r.hero.state.hp.cur, hp - 12 + d);
  assert.deepEqual(r.out.less, [{ act: 'man-parry', v: d, cut: d, from: 12 }]);
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'hp.hit').less, d);
  assert.equal(derive(r.hero, rules).res['superiority-dice'].left, 3);
  assert.equal(r.hero.state.turn.used.reaction, 1);
  assert.ok(no(r.hero, hit(5, 'man-parry')), 'вторая реакция за раунд');
});

test('Парирование больше урона: урон 0, хиты не растут, концентрации бросать нечего', () => {
  const h = master();
  const r = run(h, [hit(3, 'man-parry')], [8]);
  assert.equal(r.out.taken, 0);
  assert.equal(r.hero.state.hp.cur, h.state.hp.cur);
});

test('Парирование отдельной кнопкой: отказ с дорогой в «Меня ранили», кость цела; костей нет — отказ, урон не записан', () => {
  const h = master();
  assert.deepEqual([no(h, { t: 'use', act: 'man-parry' })?.code, no(h, { t: 'use', act: 'man-parry' })?.go], ['in-damage', 'hp.damage']);
  h.state.res = { 'superiority-dice': 4 };
  assert.equal(no(h, hit(5, 'man-parry'))?.code, 'no-res');
  assert.equal(offers(h, { t: 'hit' }, rules).list.find((x) => x.id === 'man-parry')?.can, false);
});

test('сначала вычет, потом сопротивление: 21 огнём без 6 = 15, пополам 7 (наоборот было бы 4)', () => {
  const m = master();
  const h = run(m, [{ t: 'eff.add', spell: 'protection-from-energy', way: 'fire' }]).hero;
  const v = 6 - mod(h, 'dex');
  assert.equal(run(h, [hit(21, 'man-parry', { type: 'fire' })], [v]).out.taken, 7);
});

test('Отражение снарядов монаха 5 уровня: 1к10 + Ловкость + 5', () => {
  const h = at('monk', 'way-of-the-open-hand', 5);
  const d = 6 + mod(h, 'dex') + 5;
  assert.equal(run(h, [hit(20, 'deflect-missiles', { type: 'pierce' })], [6]).out.taken, 20 - d);
});

test('Медленное падение монаха 5 уровня: 28 от падения − 25 = 3', () => {
  const h = at('monk', 'way-of-the-open-hand', 5);
  assert.equal(run(h, [hit(28, 'slow-fall', { type: 'blunt' })]).out.taken, 3);
  assert.equal(offers(h, { t: 'fall' }, rules).list.find((x) => x.id === 'slow-fall')?.can, true);
});

test('Защитное поле: кость + Интеллект, не меньше 1; союзнику — отдельной кнопкой, как раньше', () => {
  const h = at('fighter', 'psi-warrior', 3);
  const d = Math.max(1, 4 + mod(h, 'int'));
  assert.equal(run(h, [hit(10, 'protective-field')], [4]).out.taken, 10 - d);
  assert.equal(run(h, [{ t: 'use', act: 'protective-field' }], [4]).out.use.rolls.length, 1);
});

test('Песнь защиты: спрашивает ячейку, снимает 5 × круг и тратит её', () => {
  let h = at('wizard', 'bladesinging', 10);
  h = run(h, [{ t: 'use', act: 'bladesong' }]).hero;
  assert.equal(no(h, hit(30, 'song-of-defense'))?.need?.field, 'slot');
  const was = derive(h, rules).slots.find((/** @type {any} */ s) => s.lvl === 3).left;
  const r = run(h, [hit(30, 'song-of-defense', { opts: { slot: 3 } })]);
  assert.equal(r.out.taken, 15);
  assert.equal(derive(r.hero, rules).slots.find((/** @type {any} */ s) => s.lvl === 3).left, was - 1);
});

test('Острое словцо: кость барда вычитается из урона, вдохновение потрачено', () => {
  const h = at('bard', 'lore', 3);
  const left = derive(h, rules).res['bardic-inspiration'].left;
  const r = run(h, [hit(9, 'cutting-words')], [4]);
  assert.equal(r.out.taken, 5);
  assert.equal(derive(r.hero, rules).res['bardic-inspiration'].left, left - 1);
});

test('Бастион закона: сколько костей, спрашивается под своим именем, урон не путается', () => {
  let h = at('sorcerer', 'clockwork-soul', 6);
  h = run(h, [{ t: 'use', act: 'bastion-of-law', opts: { n: 3, self: true } }]).hero;
  const need = no(h, hit(15, 'bastion-of-law-ward'))?.need;
  assert.deepEqual([need?.field, need?.from], ['dice', [1, 2, 3]]);
  const r = run(h, [hit(15, 'bastion-of-law-ward', { opts: { dice: 2 } })], [4, 7]);
  assert.equal(r.out.taken, 4);
  assert.equal(r.hero.state.act.find((/** @type {any} */ a) => a.id === 'bastion-of-law').opts.n, 1);
});

test('Единство со словом: урона нет, 3к6 брошены для книги', () => {
  const h = at('wizard', 'order-of-scribes', 14);
  // книга: только пока разум книги вызван
  const r = run(h, [{ t: 'use', act: 'manifest-mind' }, hit(40, 'one-with-the-word')], [2, 3, 4]);
  assert.equal(r.out.taken, 0);
  assert.equal(derive(r.hero, rules).res['one-with-the-word'].left, 0);
});
