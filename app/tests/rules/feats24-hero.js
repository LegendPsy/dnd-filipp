// @ts-check
// Герой с чертами 2024 года и короткие вопросы к его листу: общее для проверок черт по книгам (feats-24*.test.js).
import assert from 'node:assert/strict';
import { makeTables } from '../../rules/table.js';
import { R24 } from '../../rules/2024/index.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { says } from '../../engine/core/says.js';
import { castWays } from '../../engine/core/gather.js';
import { blankSorcerer } from './helpers.js';

export const T = makeTables();
/** Стол 2014 года, который взял все черты 2024. */
export const MIX = Object.fromEntries([...Object.keys(R24.feat).filter((id) => typeof R24.feat[id] === 'function').map((id) => [`feat:${id}`, '2024']), ...['phb24', 'efa', 'frhof', 'rhw', 'au'].map((b) => [`book:${b}`, 'yes'])]);

/**
 * Герой с чертами, подаренными на 1 уровне.
 * @param {string} feat
 * @param {{cls?: string, n?: number, ab?: string, picks?: Record<string, any>, lv1?: Record<string, any>, items?: any[], score?: any, more?: any[], base?: string, lv?: any[]}} [o]
 *   ab — что подняла черта; picks — ответы на её выборы; more — ещё черты [id, ab, picks]; items — [id, где, основа]; base — основа стола
 */
export function hero(feat, o = {}) {
  const { cls = 'fighter', n = 5 } = o;
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.edition = o.base ?? '2014';
  h.house = { ...h.house, ...(o.base ? {} : { mix: MIX }), opt: { ...h.house?.opt, feats: true } };
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.picks = {};
  h.build.base = { str: 16, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = o.lv ?? Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: i ? {} : o.lv1 || {} }));
  h.build.gain = [[feat, o.ab, o.picks], ...(o.more || [])].map(([id, ab, picks]) => ({ kind: 'feat', id, ...(ab ? { ab: { [ab]: 1 } } : {}), picks: picks || {} }));
  h.bag.items = (o.items || []).map(([id, eq, base], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}), ...(base ? { base } : {}) }));
  h.state.hp.cur = derive(h, T.of(h)).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
export function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, T.of(h), { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
/** Отказ на команду; прошла — undefined. @param {any} h @param {any} cmd @returns {any} */
export const no = (h, cmd) => apply(h, cmd, T.of(h), { src: () => 0 }).no;
export const sheet = (/** @type {any} */ h) => derive(h, T.of(h));
export const act = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).acts.find((/** @type {any} */ a) => a.id === id);
export const row = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).attacks.find((/** @type {any} */ a) => a.with === id);
export const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
/** Умения, предложенные к событию. @param {any} h @param {any} ev @returns {string[]} */
export const offered = (h, ev) => offers(h, ev, T.of(h)).list.filter((x) => x.can !== false).map((x) => x.id);
/** Что лист скажет в эту минуту. @param {any} h @param {string} when @param {any} [c] */
export const said = (h, when, c) => says(sheet(h), when, c).map((x) => x.v).join('; ');
export const advOf = (/** @type {any} */ h, /** @type {any} */ q) => rollInfo(sheet(h), q).adv;
