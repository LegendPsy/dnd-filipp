// Слова и числа на экране: знак прибавки, склонения. Без сокращений (завет: слова целиком).
import { costNow } from '../format/retime.js';
import { SIZES, CREATURE_TYPES } from '../format/dict.js';

/** «+2», «−1», «+0» (настоящий минус, а не дефис). @param {number} n */
export function signed(n) {
  return (n < 0 ? '−' : '+') + Math.abs(n);
}

/**
 * Склонение по числу: plural(5, 'фут', 'фута', 'футов') → «футов».
 * @param {number} n @param {string} one @param {string} few @param {string} many
 */
export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

/** Родительный падеж характеристик: «Проверка Силы». @type {Record<string,string>} */
export const ABILITY_OF = {
  str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы',
};

/** Минуты словами: «10 минут», «1 час 10 минут». @param {number} mins */
export function minsWords(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return [h ? `${h} ${plural(h, 'час', 'часа', 'часов')}` : '', m ? `${m} ${plural(m, 'минута', 'минуты', 'минут')}` : ''].filter(Boolean).join(' ');
}

/** Римская цифра круга заклинания (1–9). @param {number} n */
export function roman(n) {
  return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n] || String(n);
}

/** Сроки-слова ядра (не числом) — по-русски. Экран никогда не показывает внутреннее слово. */
export const SPAN_WORDS = /** @type {Record<string, string>} */ ({
  roll: 'до следующего броска',
  'next-turn-end': 'до конца следующего хода',
  'turn-end': 'до конца хода',
  disp: 'пока не рассеют',
  special: 'по-разному',
  inst: 'мгновенно',
});

/**
 * Сколько ещё действует, для плитки, коротко: в бою до минуты раундами, дальше минутами и часами.
 * @param {string | undefined} left остаток из ядра (act.left) @param {boolean} fight идёт бой
 */
export function leftSay(left, fight) {
  const m = /^(?:upto )?(\d+) (round|min|h|d)$/.exec(left || '');
  if (!m) return { 'next-turn-end': 'ещё ход', 'turn-end': 'до конца хода', roll: 'ждёт броска' }[/** @type {'roll'} */ (left)] || 'действует';
  if (m[0] === '1 round') return 'до вашего хода';
  if (fight && m[0] === '1 min') return 'ещё 10 раундов';
  // точность не нужна: после первого же раунда боя «8 часов» не превращаются в «479 минут»
  let n = Number(m[1]), k = m[2];
  if (k === 'round' && n > 10) { n = Math.ceil(n / 10); k = 'min'; }
  if (k === 'min' && n > 90) { n = Math.round(n / 60); k = 'h'; }
  return `ещё ${span(`${n} ${k}`)}`;
}

/** «1 min», «upto 1 h», «10 min» → «1 минута», «до 1 часа», «10 минут». @param {string} t */
export function span(t) {
  t = String(t ?? '');
  if (SPAN_WORDS[t]) return SPAN_WORDS[t];
  const up = t.startsWith('upto ');
  const m = /^(\d+) (min|h|d|round)$/.exec(up ? t.slice(5) : t);
  if (!m) return t;
  const n = Number(m[1]);
  const word = m[2] === 'min'
    ? (up ? plural(n, 'минуты', 'минут', 'минут') : plural(n, 'минута', 'минуты', 'минут'))
    : m[2] === 'h'
      ? (up ? plural(n, 'часа', 'часов', 'часов') : plural(n, 'час', 'часа', 'часов'))
      : m[2] === 'd'
        ? (up ? plural(n, 'дня', 'дней', 'дней') : plural(n, 'день', 'дня', 'дней'))
      : (up ? plural(n, 'раунда', 'раундов', 'раундов') : plural(n, 'раунд', 'раунда', 'раундов'));
  return `${up ? 'до ' : ''}${n} ${word}`;
}

/** Размеры женского и среднего рода: «Маленькая фея», «Большое растение». @type {Record<string, Record<string, string>>} */
const SIZES_BY = {
  f: { tiny: 'Крошечная', small: 'Маленькая', medium: 'Средняя', large: 'Большая', huge: 'Огромная', gargantuan: 'Громадная' },
  n: { tiny: 'Крошечное', small: 'Маленькое', medium: 'Среднее', large: 'Большое', huge: 'Огромное', gargantuan: 'Громадное' },
};
/** Виды существ не мужского рода. @type {Record<string, 'f'|'n'>} */
const KIND_SEX = { aberration: 'f', fey: 'f', ooze: 'f', undead: 'f', fiend: 'n', plant: 'n' };

/**
 * Размер и вид существа в согласии: «Большой зверь», «Маленькая фея» (ОЩ-105: было «Маленький фея»).
 * @param {string|undefined} size @param {string|undefined} type вид из словаря @param {string} [it] своё слово среднего рода вместо вида («создание заклинания»)
 */
export function kindWords(size, type, it) {
  const of = SIZES_BY[it ? 'n' : KIND_SEX[type || '']] || SIZES;
  return [/** @type {Record<string, string>} */ (of)[size || ''], it || (/** @type {Record<string, string>} */ (CREATURE_TYPES)[type || ''] || '').toLowerCase()].filter(Boolean).join(' ');
}

/** Время накладывания у этого героя: умение может его менять (Круг смертности). @param {any} sheet @param {any} rec */
export const spellTime = (sheet, rec) => costNow(sheet, sheet?.spells?.find((/** @type {any} */ s) => s.id === rec.id && s.time)?.time ?? rec.time);

/**
 * Основа заклинания словами, без сокращений: время, дальность, длительность, компоненты.
 * @param {any} rec запись заклинания (rules/2014/spells) @param {number} [far] дальность с умением героя (Таинственное копьё)
 * @param {any} [sheet] лист героя: своё время и дальность заклинания (Круг смертности: «Уход за умирающим» бонусным действием)
 * @returns {{time: string, range: string, dur: string, comp: string}}
 */
export function spellFacts(rec, far, sheet) {
  const own = sheet?.spells?.find((/** @type {any} */ s) => s.id === rec.id && (s.time || s.range));
  const time = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' }[/** @type {string} */ (costNow(sheet, own?.time ?? rec.time))] || span(String(rec.time));
  const r = far ?? own?.range ?? rec.range;
  const range = typeof r === 'number' ? `${r} ${plural(r, 'фут', 'фута', 'футов')}`
    : { self: 'на себя', touch: 'касание', unlimited: 'без ограничений', '1 mi': '1 миля', sight: 'пока видите', special: 'по-разному' }[/** @type {string} */ (r)] || String(r);
  const dur = { inst: 'мгновенно', special: 'по-разному' }[/** @type {string} */ (rec.dur)] || span(String(rec.dur));
  // компонент, который умение отменило навсегда (Подкрепление фей: «Призыв духа феи» без материала)
  const free = (sheet?.spells?.find((/** @type {any} */ s) => s.id === rec.id)?.alter || []).filter((/** @type {any} */ a) => a.k === 'comp' && !a.if).map((/** @type {any} */ a) => a.v).join('');
  // и то, чего умение не просит у заклинаний такой школы: материал с ценой или расходуемый остаётся (Тонкое очарование)
  const bare = sheet?.changes?.get('cast.nocomp', { spell: true, spellId: rec.id, school: rec.school, lvl: rec.lvl, slotted: rec.lvl > 0 }, sheet.hpOk).length ? (rec.mat?.gp || rec.mat?.eat ? 'VS' : 'VSM') : '';
  const comp = [...String(rec.comp || '')].filter((c) => !free.includes(c) && !bare.includes(c)).map((c) => ({ V: 'голос', S: 'жесты', M: 'материал' })[/** @type {'V'|'S'|'M'} */ (c)]).filter(Boolean).concat(rec.royal === undefined ? [] : rec.royal === 'slot' ? 'сбор 1 зм за круг ячейки' : `сбор ${rec.royal} зм`).join(', ');
  return { time, range, dur, comp };
}

/** Монеты словами: «15 золотых», «1 серебряная». @type {Record<string, [string, string, string]>} */
export const COIN_WORDS = {
  pp: ['платиновая', 'платиновые', 'платиновых'],
  gp: ['золотая', 'золотые', 'золотых'],
  ep: ['электрумовая', 'электрумовые', 'электрумовых'],
  sp: ['серебряная', 'серебряные', 'серебряных'],
  cp: ['медная', 'медные', 'медных'],
};

/** «15 золотых», «2 серебряные». @param {number} n @param {string} coin */
export function coins(n, coin) {
  const [one, few, many] = COIN_WORDS[coin];
  return `${num(n)} ${plural(n, one, few, many)}`;
}

/** Деньги после «за», «на», «обменяли»: «за 1 золотую», а не «за 1 золотая» (ВП-44). @param {string} s слова о деньгах */
export const coinsFor = (s) => s.replace(/(платинов|золот|электрумов|серебрян|медн)ая(?![а-яё])/g, '$1ую');

/** Цена из правил ('5 gp', '2 sp') словами: «5 золотых». @param {string} cost */
export function costWords(cost) {
  const m = /^([\d.]+) (cp|sp|ep|gp|pp)$/.exec(String(cost || ''));
  return m ? coins(Number(m[1]), m[2]) : '';
}

/** Чем существо двигается. @type {Record<string, string>} */
export const MOVE_WORDS = { fly: 'летает', swim: 'плавает', walk: 'ходит', climb: 'лазает', burrow: 'копает' };

/** Число по-русски: десятичная запятая, тонкий пробел в тысячах. @param {number} n */
export function num(n) {
  const r = Math.round(n * 100) / 100;
  return r.toLocaleString('ru-RU', { maximumFractionDigits: 2 }).replace(/ /g, ' ');
}

/** Вес: «1,5 фунта», «10 фунтов». @param {number} lb */
export function pounds(lb) {
  const r = Math.round(lb * 100) / 100;
  const word = Number.isInteger(r) ? plural(r, 'фунт', 'фунта', 'фунтов') : 'фунта';
  return `${num(r)} ${word}`;
}

/** Список словами: «руки, лик и торс»; w — «или» вместо «и». @param {string[]} l @param {string} [w] */
export const listWords = (l, w = 'и') => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ${w} ${l[l.length - 1]}` : l[0] || '');
