// ИЗБРАННЫЕ ВРАГИ И ЗЕМЛИ СЛЕДОПЫТА: что о них знает экран (показ одобрен Алексеем 2026-12-24): кого и где выбрал игрок,
// знаки местности, вопрос под броском его словами, одна особенность вместо двух. Окно и кнопка — tabs/foes.js, сами
// преимущество и двойное мастерство считает ядро (условия target:favored-enemy, terrain:favored).
import { listWords } from './words.js';
import { LANGS } from '../format/dict.js';
import { markSvg } from './sign-art.js';

/** Местность: где вы, словами. @type {Record<string, string>} */
const LAND = {
  arctic: 'в тундре',
  coast: 'на побережье',
  desert: 'в пустыне',
  forest: 'в лесу',
  grassland: 'на лугах',
  mountain: 'в горах',
  swamp: 'на болоте',
  underdark: 'в Подземье',
};
/** Где вы: «в лесу». @param {string} k */
export const landIn = (k) => LAND[k];
export const landGlyph = (/** @type {string} */ k) => markSvg(`land-${k}`, 'ln');

const ENEMY = 'favored-enemy-', TERRAIN = 'favored-terrain-';
/** Со строчной, кроме имён собственных. @param {string} s */
export const low = (s) => (s === 'Подземье' ? s : s[0].toLowerCase() + s.slice(1));

/** @typedef {{id: string, k: string, n: string, lang?: string}} Fav k — вид существа или местности */
/**
 * Кого и где выбрал игрок. Две расы гуманоидов называются по именам, если они выбраны.
 * @param {any} sheet @param {any} [hero] нужен для языков врагов (язык берут на том же уровне, что и врага)
 * @returns {{e: Fav[], t: Fav[]} | null}
 */
export function foesOf(sheet, hero) {
  const f = sheet.feats || [], by = (/** @type {string} */ ch) => f.filter((/** @type {any} */ x) => x.ch === ch);
  const e = by('favored-enemy-type'), t = by('favored-terrain');
  if (!e.length && !t.length) return null;
  const langs = /** @type {string[]} */ ((hero?.build?.lv || []).flatMap((/** @type {any} */ x) => x.picks?.['favored-enemy-lang'] || []));
  const two = by('favored-enemy-humanoid').map((/** @type {any} */ x, /** @type {number} */ i) => (i ? low(x.n) : x.n));
  return {
    e: e.map((/** @type {any} */ x, /** @type {number} */ i) => {
      const k = x.id.slice(ENEMY.length), n = k === 'humanoids' && two.length ? listWords(two) : x.n;
      return { id: x.id, k: k === 'humanoids' ? 'humanoid' : k, n, lang: /** @type {Record<string, string>} */ (LANGS)[langs[i]] || '' };
    }),
    t: t.map((/** @type {any} */ x) => ({ id: x.id, k: x.id.slice(TERRAIN.length), n: x.n })),
  };
}

/** Как зовётся кнопка и окно: у следопыта бывает только одно из двух (второе заменено умением из «Котла Таши»). @param {{e: Fav[], t: Fav[]}} x */
export const foesName = (x) => (!x.t.length ? 'Избранные враги' : !x.e.length ? 'Избранные земли' : 'Враги и земли');

/** Вопрос под броском словами игрока, с именами его врагов и земель; не про них — пусто. @param {any} sheet @param {string[]} words условия */
export function askWords(sheet, words) {
  const x = words.length === 1 ? foesOf(sheet) : null;
  if (!x) return '';
  const or = (/** @type {Fav[]} */ l) => listWords(l.map((y) => low(y.n)), 'или');
  if (words[0].includes('target:favored-enemy') && x.e.length) return `Это про вашего врага: ${or(x.e)}?`;
  if (words[0].includes('terrain:favored') && x.t.length) return `Связано с вашей местностью: ${or(x.t)}?`;
  return '';
}

const E_FEAT = 'ranger-favored-enemy', T_FEAT = 'ranger-explorer';
/** Особенность, у которой теперь своё окно. @param {any} sheet @param {any} f */
export function isFoeFeat(sheet, f) {
  const x = f.id === E_FEAT || f.id === T_FEAT ? foesOf(sheet) : null;
  return !!x && !!(f.id === E_FEAT ? x.e : x.t).length;
}
/** Особенности правой шторки: одни «Враги и земли» вместо двух. @param {any} sheet @param {any[]} feats */
export function foeFeats(sheet, feats) {
  const own = feats.filter((f) => isFoeFeat(sheet, f)), x = own.length ? foesOf(sheet) : null;
  if (!x) return feats;
  return feats.filter((f) => !own.includes(f) || f === own[0]).map((f) => (f === own[0] ? { ...f, n: foesName(x) } : f));
}
