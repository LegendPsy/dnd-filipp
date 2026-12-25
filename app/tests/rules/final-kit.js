// Общее для проверок последней сверки (final-*.test.js): герой любого класса и уровня, команды подряд, отказ — ошибка.
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

export const rules = makeRules(rules2014());
export const D = (/** @type {any} */ h) => /** @type {any} */ (derive(h, rules));

/**
 * Герой класса cls уровня n: характеристики 14, picks раздаются по уровням по порядку, вещи [id, куда надето].
 * @param {string} cls @param {number} n @param {string|null} [sub] @param {{picks?: Record<string, string[]>, items?: any[], score?: any}} [o]
 */
export function hero(cls, n, sub = null, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  if (sub) h.build.lv[/** @type {any} */ (rules.classes.get(cls)).sub.at - 1].sub = sub;
  const left = structuredClone(o.picks || {});
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => {
    for (const d of q) if (left[d.id]?.length) h.build.lv[i].picks[d.id] = left[d.id].splice(0, d.n);
  });
  h.bag.items = (o.items || []).map(([id, eq], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}) }));
  h.state.hp.cur = D(h).hp.max;
  return h;
}
/** Команды подряд, отказ — ошибка. vals — что выпадет на костях. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
export function run(h, cmds, vals = []) {
  let i = 0;
  let cur = h;
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(cur, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || ''}: ${r.no?.n}`);
    cur = r.hero;
  }
  return cur;
}
export const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
export const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
export const row = (/** @type {any} */ h, /** @type {string} */ uid) => D(h).attacks.find((/** @type {any} */ a) => a.uid === uid && a.kind === 'weapon');
/** Умение на листе. @param {any} h @param {string} id */
export const act = (h, id) => D(h).acts.find((/** @type {any} */ a) => a.id === id);
/** Отказ команды словами; нет отказа — ошибка. @param {any} h @param {any} cmd @returns {any} */
export function refuse(h, cmd) {
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 }));
  assert.ok(r.no, `ждали отказ: ${cmd.t} ${cmd.act || ''}`);
  return r.no;
}
/** Что предложат после попадания. @param {any} h @param {string} w чем @param {any} [more] @returns {string[]} */
export const onHit = (h, w, more = {}) => offers(h, /** @type {any} */ ({ t: 'my-hit', with: w, ...more }), rules).list.map((/** @type {any} */ x) => x.id);
