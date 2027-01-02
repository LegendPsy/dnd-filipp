// @ts-check
// Какой ячейкой платить, если игрок не сказал, и когда ячейки вернутся. У колдуна, который взял ещё один заклинательный
// класс, ячеек два вида: обычные (общая таблица классов) и ячейки магии договора. Считаются они порознь, а тратить можно
// любые на любое своё заклинание (PHB 2014, гл. 6, «Магия договора»; SRD 5.1 beyond-1st-level.md: «you can use the spell
// slots you gain from the Pact Magic feature to cast spells you know or have prepared from classes with the Spellcasting
// class feature», и наоборот). В наборе 2024 так же (SRD 5.2.1 character-creation.md).
// Одно место для самой команды cast (actions.js) и подсказок «что можно сейчас» (offers.js, allies.js): подсказка называет
// ровно то, что команда потратит.
import { castOf } from '../format/hero.js';
import { slotOwn } from './ritual.js';

/** Обычные ячейки героя не ниже круга min (какие бывают, даже если сейчас пусты). @param {any} sh @param {number} min @returns {any[]} */
const cells = (sh, min) => (sh.slots || []).filter((/** @type {any} */ x) => x && x.lvl >= min && (x.max > 0 || x.left > 0));

/** Свободные круги обычных ячеек не ниже min, младший первым. @param {any} sh @param {number} min @returns {number[]} */
export const freeCells = (sh, min) => cells(sh, min).filter((x) => x.left > 0).map((x) => x.lvl);

/** Ячейка договора есть и годится заклинанию этого круга. @param {any} sh @param {number} min */
const pactFits = (sh, min) => sh.pact?.n > 0 && sh.pact.left > 0 && sh.pact.lvl >= min;

/**
 * Какой из двух видов ячеек: заклинание колдуна — ячейкой договора (она вернётся уже после короткого отдыха), остальные —
 * обычной. Своих не осталось, а другие годятся — ими: ячейка не пропадает, и отказа «кончились» нет, пока есть чем платить.
 * @param {any} sh @param {any} rules @param {any} rec @param {any} [entry] запись заклинания: чьё оно @returns {'slot'|'pact'}
 */
export function slotKind(sh, rules, rec, entry) {
  if (!(sh.pact?.n > 0)) return 'slot';
  if (!cells(sh, 1).length) return 'pact';
  const pact = pactFits(sh, rec.lvl), cell = freeCells(sh, rec.lvl).length > 0;
  const own = !!entry?.cls && castOf(rules, entry.cls, sh.subs?.[entry.cls])?.slots === 'pact';
  return (own ? pact || !cell : pact && !cell) ? 'pact' : 'slot';
}

/**
 * Какой ячейкой заплатит это заклинание: для знака цены на его плитке и для выбора «чем платить» в карточке.
 * @param {any} sh @param {any} rules @param {any} rec @param {string} [cls] чьим накладывают, если заклинание знают два класса
 * @returns {'slot'|'pact'}
 */
export const cellKind = (sh, rules, rec, cls) => slotKind(sh, rules, rec, (sh.spells || []).find((/** @type {any} */ s) => s.id === rec.id && slotOwn(s) && (!cls || s.cls === cls)));

/**
 * Чем накладывается заклинание, когда способ не назван (cast без via): слово via.
 * @param {any} sh @param {any} rules @param {any} rec @param {any[]} mine записи этого заклинания в листе @param {number} [slot] круг назван
 * @returns {'free'|'ritual'|'pact'|'slot'|'res'}
 */
export function defaultWay(sh, rules, rec, mine, slot) {
  if (!rec.lvl) return 'free';
  if (slot === undefined && mine.every((s) => s.ritual === 'only')) return 'ritual';
  const lead = mine.find(slotOwn);
  // круг назван игроком — это обычная ячейка: у договора круг всегда свой
  const bySlot = slot !== undefined && cells(sh, 1).length ? 'slot' : slotKind(sh, rules, rec, lead);
  if (mine.some((s) => s.how !== 'innate')) return bySlot;
  // врождённое «и ячейками тоже»: сначала бесплатный раз, пока он есть, потом ячейка
  if (mine.some((s) => s.res && sh.res?.[s.res]?.left > 0)) return 'res';
  return lead ? bySlot : mine.some((s) => s.res) ? 'res' : 'free';
}

/**
 * Чем заплатит подсказка в одно касание (реакция, помощь себе и союзнику). slots — круги обычных ячеек, из которых
 * выбирают (в команде младший); нет поля — платит не ими: заговор, бесплатный раз, ячейка договора.
 * @param {any} sh @param {any} rules @param {any} rec @returns {{slots?: number[], lvl: number, cmd: {slot?: number, via?: string}}}
 *   lvl — каким кругом сработает
 */
export function payWith(sh, rules, rec) {
  if (!rec.lvl) return { lvl: 0, cmd: {} };
  const way = defaultWay(sh, rules, rec, (sh.spells || []).filter((/** @type {any} */ s) => s.id === rec.id));
  if (way !== 'slot') return { lvl: way === 'pact' ? sh.pact.lvl : rec.lvl, cmd: { via: way } };
  const slots = freeCells(sh, rec.lvl);
  return { slots, lvl: slots[0] ?? rec.lvl, cmd: slots.length ? { slot: slots[0] } : {} };
}

/**
 * Когда вернутся ячейки не ниже круга min: 'short' — и после короткого отдыха (есть только ячейки договора), 'long' —
 * после продолжительного, 'both' — у героя те и другие. @param {any} sh @param {number} min @param {boolean} [own] только обычные
 * @returns {'short'|'long'|'both'}
 */
export function slotsBack(sh, min, own) {
  const pact = !own && sh.pact?.n > 0 && sh.pact.lvl >= min;
  return !pact ? 'long' : cells(sh, min).length ? 'both' : 'short';
}

/** Те же слова для отказа ядра. */
export const BACK_WORDS = {
  short: 'Они вернутся после короткого отдыха',
  long: 'Они вернутся после продолжительного отдыха',
  both: 'Ячейки договора вернёт и короткий отдых, остальные только продолжительный',
};

/**
 * Какими костями хитов можно отдать n штук разом. У героя нескольких классов они разные (PHB 2014, гл. 6): всё одного размера
 * либо вперемешку, сначала большие или сначала маленькие.
 * @param {Record<string, {max: number, used: number}>} hd кости хитов листа @param {number} n
 * @returns {Map<number|string, Array<[number, number]>>} что послать в opts.hd (размер или «3d10+1d8») → [размер, сколько]; пусто — не хватает
 */
export function hdWays(hd, n) {
  const left = Object.entries(hd || {}).map(([d, v]) => ({ d: Number(d), left: v.max - v.used })).filter((x) => x.left > 0).sort((x, y) => y.d - x.d);
  /** @type {Map<number|string, Array<[number, number]>>} */
  const ways = new Map();
  if (left.reduce((s, x) => s + x.left, 0) < n) return ways;
  const mix = (/** @type {typeof left} */ list) => {
    let k = n;
    return list.map((x) => { const m = Math.min(k, x.left); k -= m; return /** @type {[number, number]} */ ([x.d, m]); }).filter((x) => x[1]).sort((x, y) => y[0] - x[0]);
  };
  /** @type {Array<Array<[number, number]>>} */
  const all = [...left.filter((x) => x.left >= n).map((x) => /** @type {Array<[number, number]>} */ ([[x.d, n]])), mix(left), mix([...left].reverse())];
  for (const w of all) ways.set(w.length > 1 ? w.map(([d, k]) => `${k}d${d}`).join('+') : w[0][0], w);
  return ways;
}

/**
 * Потрачена ли на заклинание ячейка: своя, договора или запас, который идёт за ячейку (Cost.as: ячейка метки дракона).
 * Бесплатный раз, ритуал, единицы вместо ячейки и кнопка вещи — нет. Чем платили, не сказано — ячейкой.
 * @param {string|undefined} via @param {any} [entry] запись заклинания у героя
 */
export const bySlot = (via, entry) => via === undefined || via === 'slot' || via === 'pact' || (via === 'alt' && !!entry?.payAlt?.some((/** @type {any} */ p) => p.as !== undefined));

/** Считает ли умение «вы наложили заклинание» свою силу по кругу его ячейки (а не платит своей). @param {any} raw */
export const byCastSlot = (raw) => /** @type {any[]} */ ([]).concat(raw.when ?? []).includes('cast') && !(raw.pay || []).some((/** @type {any} */ p) => p.slot !== undefined)
  && [raw.thp, raw.heal, raw.roll, ...(raw.eff?.mods || []).map((/** @type {any} */ m) => m.v)].some((f) => typeof f === 'string' && /\bslot\b/.test(f));
