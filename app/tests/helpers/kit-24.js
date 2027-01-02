// Общее для проверок правил 2024 года в игре: герой на столе с основой 2024, которому дали нужные заклинания, команды подряд
// с подставленными кубиками; отказ — ошибка, и каждый подставленный кубик обязан быть брошен.
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { makeTables } from '../../rules/table.js';
import { hero } from '../rules/final-kit.js';

export const T = makeTables();
/** Всё, что внесено из книг 2024 года. */
export const R24 = T.of({ edition: '2024' });
/** Прежний стол: правила 2014 года. */
export const R14 = T.of({});

/** Запись заклинания. @param {string} id @param {any} [rules] @returns {any} */
export const spell = (id, rules = R24) => rules.spells.get(id);

/**
 * Герой класса cls уровня n за столом 2024, который знает эти заклинания. Характеристики по 14, заклинательная 16.
 * @param {string} cls @param {number} n @param {string[]} ids @param {{items?: any[], score?: any, picks?: any, sub?: string, edition?: string, mix?: any}} [o] @returns {any}
 */
export function caster(cls, n, ids, o = {}) {
  const h = /** @type {any} */ (hero(cls, n, o.sub ?? null, { items: o.items, picks: o.picks, score: { [CAST[cls] || 'cha']: 16, ...(o.score || {}) } }));
  h.edition = o.edition || '2024';
  if (o.mix) h.house = { ...h.house, mix: o.mix };
  h.build.gain = ids.map((id) => ({ kind: 'spell', id, cls }));
  h.state.hp.cur = derive(h, R14).hp.max;
  return h;
}
const CAST = /** @type {Record<string, string>} */ ({ artificer: 'int', bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int' });

/** Кубики по порядку. @param {number[]} vals */
const seq = (vals) => { let i = 0; const f = () => { assert.ok(i < vals.length, `кубиков не хватило: брошено ${i}`); return vals[i++] - 1; }; f.left = () => vals.length - i; return f; };

/** Команды подряд: отказов нет, кубики брошены все, события и герой верны. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
export function play(h, cmds, vals = []) {
  const src = seq(vals);
  let hero = h, out = /** @type {any} */ ({});
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(hero, cmd, R14, { src }));
    assert.ok(!r.no, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
    hero = r.hero; out = r.out;
  }
  // выборы уровней у этого героя не заполнены нарочно: смотрим только то, что меняли команды
  assert.deepEqual(checkHero(hero, T.of(hero)).filter((x) => /^(state|log|bag)/.test(x)), []);
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero, out, sheet: /** @type {any} */ (derive(hero, R14)), last: (k = 0) => hero.log?.[hero.log.length - 1 - k] };
}
/** Отказ словами; нет отказа — ошибка. @param {any} h @param {any} cmd @returns {any} */
export function no(h, cmd) {
  const r = /** @type {any} */ (apply(h, cmd, R14, { src: () => 0 }));
  assert.ok(r.no, `ждал отказ: ${JSON.stringify(cmd)}`);
  return r.no;
}
export const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
export const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/** Накладывание. @param {string} id @param {any} [opts] @param {number} [slot] @param {any} [more] */
export const cast = (id, opts = undefined, slot = undefined, more = {}) => ({ t: 'cast', spell: id, ...(slot ? { slot } : {}), ...(opts ? { opts } : {}), ...more });
/** Бросок атаки и урон попавшей. @param {string} w чем @param {any} [more] */
export const hit = (w, more = {}) => ({ t: 'attack', with: w, mode: 'hit', ...more });
export const dmg = (/** @type {string} */ w, /** @type {any} */ more = {}) => ({ t: 'attack', with: w, mode: 'dmg', ...more });
/** Что действует на герое. @param {any} h @param {string} id */
export const on = (h, id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
/** Строка атаки на листе. @param {any} h @param {string} w id заклинания или uid оружия */
export const row = (h, w) => /** @type {any} */ (derive(h, R14)).attacks.find((/** @type {any} */ a) => a.with === w || a.uid === w);
