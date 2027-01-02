// @ts-check
// Слова после «Попал» у существа, одни на облик героя и на призванного (числа — core/strike.js): спасбросок цели, состояние,
// что даёт разбег; кнопки «Попал с разбега 20 футов» и «Попал двумя руками».

import { CONDITIONS } from '../../format/dict.js';
import { softBtn } from '../kit.js';
import { el } from './parts.js';
import { AB_SAVE } from './fight.js';

const condN = (/** @type {string} */ id) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (id)] || id).toLowerCase();

/** Что даёт разбег: спасбросок цели, состояние, вторая атака. @param {any} o out.charge @param {boolean} [own] бьёт сам герой в облике */
export function chargeNote(o, own) {
  if (!o) return '';
  const cond = o.cond ? condN(/** @type {string[]} */ ([]).concat(o.cond)[0]) : '';
  const bonus = o.bonus ? (own ? 'Если цель сбита с ног, вы можете сразу ударить её ещё раз бонусным действием.' : 'Цель сбита с ног — он может сразу ударить её ещё раз бонусным действием.') : '';
  return [o.save ? `С разбега: цель делает спасбросок ${AB_SAVE[o.save]}, Сл ${o.dc}${cond ? `. Провал: на цели состояние «${cond}»` : ''}.` : '', bonus].filter(Boolean).join(' ');
}

/**
 * Что сказать мастеру о попадании. Слова книги уже называют спасбросок и состояние; Сл, которая считается от героя
 * (духи «Призыва»), в них не стоит — тогда она впереди. @param {any} r ответ ядра на урон @param {boolean} [own] @returns {string[]}
 */
export function strikeLines(r, own) {
  const s = r.out.strike;
  const out = [];
  if (s) {
    const note = String(s.note || '').replace(/^и /, '');
    const save = s.save && !note.includes(`Сл ${s.dc}`) ? `Цель делает спасбросок ${AB_SAVE[s.save]}, Сл ${s.dc}${s.half ? ', успех — половина' : ''}.` : '';
    const cond = !note && s.cond?.length ? `Цель: ${s.cond.map(condN).join(', ')}.` : '';
    out.push([save, note ? `${note[0].toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : cond].filter(Boolean).join(' '));
  }
  out.push(chargeNote(r.out.charge, own));
  return out.filter(Boolean);
}

/**
 * Каким было попадание — знает игрок: с разбега, двумя руками, по испуганной цели. Каждому своя кнопка.
 * @param {{charge?: number, hits?: Array<{id: string, n: string}>}} at @param {boolean} crit @param {(o: {charge?: true, how?: string}) => void} go
 * @returns {HTMLElement[]}
 */
export function strikeWays(at, crit, go) {
  const word = crit ? 'Урон крита' : 'Попал';
  return [
    ...(at.charge ? [softBtn(`${word} с разбега ${at.charge} футов`, () => go({ charge: true }))] : []),
    ...(at.hits || []).map((h) => {
      const b = softBtn(`${word} ${h.n}`, () => go({ how: h.id }));
      b.dataset.how = h.id;
      return b;
    }),
  ];
}

/** Те же слова строками карточки. @param {HTMLElement} flow @param {any} r @param {boolean} [own] */
export const strikeInto = (flow, r, own) => flow.append(...strikeLines(r, own).map((t) => el('p', 'ft-note', t)));
