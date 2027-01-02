// «Мастер разрешил»: решения мастера об одном герое, которых нет в книге (Алексей 2026-12-27). Запись build.gm.
//
// Одно решение — одна строка {k, id, v, at, from?}: что (k и id), как решил (v) и с какого уровня героя (at).
//   • владения и языки: v 1 — разрешил, 2 — компетентность (только навыку), 0 — забрал;
//   • ab (характеристика) и num (хиты, КД, инициатива, скорость): v — сколько прибавил, со знаком;
//   • spell (заклинание): v 1 — дал сверх правил класса, 0 — забрал;
//   • cls (второй класс): v 1 — разрешил взять его, хотя характеристик меньше, чем просит книга, 0 — передумал.
// Уровень нужен проходу героя (hero.js): до него всё идёт так, как было сыграно. Поэтому сегодняшнее разрешение не
// переписывает прежних уровней, а забранное не отнимает того, что герой успел выбрать.
// Строк про одно и то же может быть несколько: разрешил на 3, передумал на 7. Действует последняя.
// from — у кого забрано (cls:rogue, feat:resilient, pick:bard-skills): то же самое, полученное позже законно, остаётся.
//
// Здесь — сама запись. Что из неё выходит на листе и команды gm.set, gm.reset — core/gm.js.

import * as D from './dict.js';

/** @typedef {{k: string, id: string, v: number, at: number, from?: string[]}} GmRow */

/** Длиннее имя своего инструмента не бывает: иначе оно не поместится на плитке. */
export const OWN_N_MAX = 40;
/** Больше этого мастер к характеристике не прибавит и не убавит: сама она всё равно от 1 до 30. */
const AB_MAX = 29;

/** @type {Record<string, (id: string, rules: any) => boolean>} */
const KNOWN = {
  skill: (id) => Object.hasOwn(D.SKILLS, id),
  save: (id) => Object.hasOwn(D.ABILITY_NAMES, id),
  armor: (id) => D.GM_ARMOR.includes(id),
  weapon: (id, rules) => D.GM_WEAPONS.includes(id) || rules.items.get(id)?.cat === 'weapon',
  // инструмента нет в книгах (колёсная лира): вместо id его имя, своими словами
  tool: (id, rules) => (rules.items.has(id) ? rules.items.get(id).cat === 'tool' : id === id.trim() && id.length > 0 && id.length <= OWN_N_MAX && !/[\r\n]/.test(id)),
  lang: (id) => Object.hasOwn(D.LANGS, id),
  ab: (id) => Object.hasOwn(D.ABILITY_NAMES, id),
  num: (id) => Object.hasOwn(D.GM_NUMS, id),
  spell: (id, rules) => rules.spells.has(id),
  cls: (id, rules) => rules.classes.has(id),
};

/** Решение про число (сколько прибавлено), а не про владение. @param {string} k */
export const gmIsNum = (k) => k === 'ab' || k === 'num';

/** О чём решение, одной строкой: 'save.wis', 'armor.light' (так же пишут требования черт и выборы have). @param {{k: string, id: string}} g */
export const gmKey = (g) => `${g.k}.${g.id}`;

/** Есть ли то, о чём решают. @param {string} k @param {string} id @param {any} rules */
export const gmKnown = (k, id, rules) => Object.hasOwn(KNOWN, k) && typeof id === 'string' && KNOWN[k](id, rules);

/** Что не так со строкой; пусто — годится. @param {any} g @param {any} rules @returns {string} */
export function gmBad(g, rules) {
  if (g === null || typeof g !== 'object' || Array.isArray(g)) return 'ждал запись {k, id, v, at}';
  for (const f of Object.keys(g)) if (!['k', 'id', 'v', 'at', 'from'].includes(f)) return `лишнее поле «${f}»`;
  if (!gmKnown(g.k, g.id, rules)) return `мастер решил о том, чего нет: «${g.k} ${g.id}»`;
  if (!Number.isInteger(g.at) || g.at < 1 || g.at > 20) return 'at — уровень героя 1–20';
  if (!Number.isInteger(g.v)) return 'v — целое число';
  if (gmIsNum(g.k)) {
    const max = g.k === 'ab' ? AB_MAX : D.GM_NUMS[g.id].max;
    if (Math.abs(g.v) > max) return `прибавка не больше ${max}`;
  } else if (g.v < 0 || g.v > (g.k === 'skill' ? 2 : 1)) return 'v — 0 забрал, 1 разрешил, 2 компетентность в навыке';
  if (g.from !== undefined && !(Array.isArray(g.from) && g.from.length && g.from.every((/** @type {any} */ x) => typeof x === 'string' && x) && !gmIsNum(g.k) && g.v < 2)) return 'from — у кого забрано, список';
  return '';
}

/**
 * Не считать ли это владение: мастер забрал его у этого источника.
 * @param {GmRow | undefined} g действующее решение @param {string} src источник @param {boolean} [exp] речь о компетентности: её забирают и оставляя владение
 */
export const gmTook = (g, src, exp = false) => !!g?.from && (exp || g.v === 0) && g.from.includes(src);

/**
 * Решения, которые действуют сейчас: о каждом — последнее.
 * @param {any} rows build.gm @returns {Map<string, GmRow>}
 */
export function gmNow(rows) {
  /** @type {Map<string, GmRow>} */
  const now = new Map();
  for (const g of Array.isArray(rows) ? rows : []) if (g && typeof g === 'object') now.set(gmKey(g), g);
  return now;
}
