// Умения, которые меняют само заклинание и выбираются до него (тред «Броски в умениях», часть 2, 2026-12-14):
// метамагия чародея (cast meta) и «при накладывании» с изменением (opts.with): Перегрузка волшебника школы Воплощения.
// Перегрузка по «Книге игрока» 2014: урон заклинания волшебника 1–5 круга по максимуму; первый раз до долгого отдыха
// бесплатно, во второй — некротический урон себе 2к12 за круг, в каждый следующий на 1к12 за круг больше,
// сопротивление и иммунитет не уменьшают. Кубики подставлены: на каждой кости выпадает k + 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} sub @param {string} cls @param {number} L */
function at(sub, cls, L) {
  /** @type {any} */
  let h = null;
  walk(sub, bundle, (l, x) => { if (l === L) h = structuredClone(x); }, cls);
  return h;
}
/** Волшебник Воплощения 14: в книге и подготовлены Волшебная стрела (урон) и Доспехи мага (без урона). */
function evoker() {
  const h = at('school-of-evocation', 'wizard', 14);
  const book = h.build.lv.find((/** @type {any} */ l) => l.picks['wizard-spellbook']).picks;
  book['wizard-spellbook'] = ['magic-missile', 'mage-armor', ...book['wizard-spellbook'].slice(2)];
  h.state.prep = { wizard: ['magic-missile', 'mage-armor'] };
  return h;
}
/** @param {any} h @param {any} cmd @param {number} [k] */
function run(h, cmd, k = 0) {
  const r = apply(h, cmd, rules, { src: () => k });
  assert.equal(r.no ?? null, null, `${cmd.t} ${cmd.spell || cmd.act || ''}: ${r.no?.n}`);
  return r;
}
const logOf = (/** @type {any} */ r, /** @type {string} */ id) => r.hero.log.find((/** @type {any} */ e) => e.id === id);

test('Перегрузка: урон по максимуму, первый раз бесплатно, второй — 2к12 за круг себе, третий — 3к12', () => {
  let h = evoker();
  const sp = 'magic-missile';
  const hp0 = derive(h, rules).hp.max;
  const r1 = run(h, { t: 'cast', spell: sp, slot: 1, opts: { with: ['overchannel'] } });
  assert.equal(r1.out.cast.max, true, 'урон по максимуму');
  assert.equal(r1.out.selfHurt, undefined, 'первый раз бесплатно');
  assert.equal(r1.hero.state.hp.cur ?? hp0, hp0);
  // второй раз: 2к12 за 1 круг, на костях по 5 — 10 урона себе
  const r2 = run(r1.hero, { t: 'cast', spell: sp, slot: 1, opts: { with: ['overchannel'] } }, 4);
  assert.equal(r2.out.selfHurt.n, 10);
  assert.equal(r2.hero.state.hp.cur, hp0 - 10);
  // третий раз ячейкой 2 круга: 3к12 × 2 = 6 костей по 5 — 30
  const r3 = run(r2.hero, { t: 'cast', spell: sp, slot: 2, opts: { with: ['overchannel'] } }, 4);
  assert.equal(logOf(r3, r3.out.selfHurt.roll).total, 30);
  // долгий отдых — снова бесплатно
  h = run(r3.hero, { t: 'rest.long' }).hero;
  assert.equal(run(h, { t: 'cast', spell: sp, slot: 1, opts: { with: ['overchannel'] } }).out.selfHurt, undefined);
});

test('Перегрузка не к заклинанию 6 круга и не к заклинанию без урона', () => {
  const h = evoker();
  const r = apply(h, { t: 'cast', spell: 'mage-armor', slot: 1, opts: { with: ['overchannel'] } }, rules, { src: () => 0 });
  assert.equal(r.no?.code, 'with-if');
});

test('метамагия: Далёкое заклинание тратит 1 единицу и меняет дальность; Аккуратное без спасброска — не подходит', () => {
  const h = at('draconic-bloodline', 'sorcerer', 5);
  const r = run(h, { t: 'cast', spell: 'tst-0-1', meta: ['distant'] });
  assert.equal(r.hero.state.res['sorcery-points'], 1);
  assert.deepEqual(r.out.cast.alter, [{ k: 'range', v: 2 }]);
  const no = apply(h, { t: 'cast', spell: 'tst-0-1', meta: ['careful'] }, rules, { src: () => 0 }).no;
  assert.equal(no?.code, 'meta-if');
});
