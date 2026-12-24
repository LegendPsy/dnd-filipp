// Ведомость последней сверки: что делать с записью книги, которой нет в приложении. Это только первое решение,
// его меняют руками (node tools/ledger.js miss …), и повторное сравнение ручное решение не трогает.

/** @typedef {import('./books.js').BookRow} BookRow */

/** Книга, вещи которой в приложении нарочно не названы: в ведомости её не упоминаем. */
const secret = (/** @type {string} */ src) => src.toLowerCase() === ['c', 'o', 's'].join('');

/** @param {BookRow} b */
const type = (b) => (typeof b.raw.type === 'object' ? b.raw.type?.type : b.raw.type);
/** @param {any} cr */
const crOf = (cr) => { const v = String(cr?.cr ?? cr ?? ''); return v.includes('/') ? 1 / Number(v.split('/')[1]) : Number(v); };

/** @param {BookRow} b @returns {{st: 'add'|'no'|'ask', why?: string}|null} null — в ведомость не пишем */
export const fateOf = (b) => {
  if (secret(b.src) || b.also.some(secret) || b.kind === 'variantrule' || b.kind === 'condition') return null;
  if (/^PS[A-Z]$/.test(b.src)) return b.kind === 'creature' ? null : { st: 'no', why: 'мир карточной игры, не миры D&D' };
  switch (b.kind) {
    case 'creature': {
      // облики и призыв: звери любые, феи и элементали до опасности 9
      const t = type(b), cr = crOf(b.raw.cr);
      if (b.raw.isNamedCreature || b.raw.isNpc || typeof t !== 'string' || !['beast', 'fey', 'elemental'].includes(t) || !(cr <= 9)) return null;
      if (/swarm/i.test(b.name)) return { st: 'no', why: 'рой: обликом и призывом не взять' };
      return t === 'beast' ? { st: 'add', why: 'зверь для обликов и призыва' } : { st: 'ask', why: 'подходит под призыв фей и элементалей' };
    }
    case 'itemGroup': return { st: 'no', why: 'общая страница, сами вещи внесены по одной' };
    case 'item':
      if (/^(SHP|AIR|SPC)/.test(String(b.raw.type))) return { st: 'no', why: 'корабль ведёт мастер' };
      if (/trinket$/i.test(b.name)) return { st: 'ask', why: 'таблица безделушек' };
      return { st: 'add' };
    case 'race':
      if (b.src === 'DMG') return { st: 'no', why: 'раса для персонажей мастера' };
      return { st: 'add', ...(b.src === 'MPMM' ? { why: 'издание 2022 года, отдельным вариантом расы' } : {}) };
    case 'subrace': return { st: 'add', ...(b.src === 'MPMM' ? { why: 'издание 2022 года, отдельным вариантом расы' } : {}) };
    case 'class': return { st: 'ask', why: 'напарник: простой класс для спутника' };
    case 'classFeature':
      if (/Sidekick/.test(b.cls || '')) return null;
      return { st: 'ask', why: 'проверить, учтено ли внутри другого умения' };
    case 'subclassFeature': return { st: 'ask', why: 'проверить, учтено ли внутри другого умения' };
    default: return { st: 'add' };
  }
};
fateOf.secret = secret;
