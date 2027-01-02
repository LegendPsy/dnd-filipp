// Общее для проверок учебной тревоги, участок «ядро» (tests/core/alarm-core-*.test.js): команды подряд, отказ, запись журнала.
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { rules, hero, D } from '../rules/final-kit.js';

export { rules, hero, D };

/** Команды подряд, отказ это ошибка. vals: что выпадет на костях по порядку, дальше десятки. @param {any} h @param {any[]} cmds @param {number[]} [vals] @returns {any} последний ответ ядра */
export function go(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: (/** @type {number | undefined} */ n) => Math.min(n ?? 20, vals[i++] ?? 10) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
/** Отказ ядра; нет отказа, значит ошибка. @param {any} h @param {any} cmd @param {string} [code] @returns {any} */
export function no(h, cmd, code) {
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 }));
  assert.ok(r.no, `ждали отказ: ${JSON.stringify(cmd)}`);
  if (code) assert.equal(r.no.code, code, r.no.n);
  return r.no;
}
/** Последняя запись журнала, подходящая под условие. @param {any} h @param {(e: any) => boolean} f @returns {any} */
export const last = (h, f = () => true) => [...(h.log || [])].reverse().find(f);
/** Действует ли эффект. @param {any} h @param {string} id */
export const on = (h, id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
/** Лежит ли состояние. @param {any} h @param {string} id */
export const sick = (h, id) => (h.state.cond || []).some((/** @type {any} */ a) => a.id === id);
/** Бой и свой ход. */
export const TURN = [{ t: 'fight.start' }, { t: 'turn.start' }];
