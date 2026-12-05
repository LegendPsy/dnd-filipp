// Слова и числа на экране: знак прибавки, склонения. Без сокращений (завет: слова целиком).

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

/** Римская цифра круга заклинания (1–9). @param {number} n */
export function roman(n) {
  return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n] || String(n);
}

/** «1 min», «upto 1 h», «10 min» → «1 минута», «до 1 часа», «10 минут». @param {string} t */
function span(t) {
  const up = t.startsWith('upto ');
  const m = /^(\d+) (min|h|round)$/.exec(up ? t.slice(5) : t);
  if (!m) return t;
  const n = Number(m[1]);
  const word = m[2] === 'min'
    ? (up ? plural(n, 'минуты', 'минут', 'минут') : plural(n, 'минута', 'минуты', 'минут'))
    : m[2] === 'h'
      ? (up ? plural(n, 'часа', 'часов', 'часов') : plural(n, 'час', 'часа', 'часов'))
      : (up ? plural(n, 'раунда', 'раундов', 'раундов') : plural(n, 'раунд', 'раунда', 'раундов'));
  return `${up ? 'до ' : ''}${n} ${word}`;
}

/**
 * Основа заклинания словами, без сокращений: время, дальность, длительность, компоненты.
 * @param {any} rec запись заклинания (rules/2014/spells)
 * @returns {{time: string, range: string, dur: string, comp: string}}
 */
export function spellFacts(rec) {
  const time = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' }[/** @type {string} */ (rec.time)] || span(String(rec.time));
  const r = rec.range;
  const range = typeof r === 'number' ? `${r} ${plural(r, 'фут', 'фута', 'футов')}`
    : { self: 'на себя', touch: 'касание', unlimited: 'без ограничений', '1 mi': '1 миля' }[/** @type {string} */ (r)] || String(r);
  const dur = { inst: 'мгновенно', special: 'по-разному' }[/** @type {string} */ (rec.dur)] || span(String(rec.dur));
  const comp = [...String(rec.comp || '')].map((c) => ({ V: 'голос', S: 'жесты', M: 'материал' })[/** @type {'V'|'S'|'M'} */ (c)]).filter(Boolean).join(', ');
  return { time, range, dur, comp };
}
