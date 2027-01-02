// ЛЮБИМЫЕ ОБЛИКИ (показ одобрен Алексеем 2026-12-25): звезда на плитке зверя. Нажал звезду — зверь любимый, он стоит первым
// в окне «Облики» и в окне превращения; нажал имя — открылся или отметился сам зверь. Звезда — своя кнопка рядом с плиткой:
// кнопка в кнопке не нажимается с клавиатуры и не читается с экрана. Помнит ядро (loved.set, prefs.loved).
import { btn } from './tabs/parts.js';
import { lineIcon } from './icons.js';
import { kinId } from '../format/kin.js';

/** Заголовок группы любимых. */
export const LOVED = 'Любимые';
/** @param {any} ctx @returns {{has: (id: string) => boolean}} */
export const lovedOf = (ctx) => { const l = new Set((ctx.hero.prefs?.loved || []).map(kinId)); return { has: (id) => l.has(kinId(id)) }; };
/** Отметить или снять. @param {any} ctx @param {string} id @returns {boolean} любимый ли теперь */
export function love(ctx, id) {
  const on = !lovedOf(ctx).has(id);
  return ctx.play({ t: 'loved.set', id, on }).no ? !on : on;
}

/** Звезда: пустая или золотая. @param {boolean} on */
export function lovePic(on) {
  const s = lineIcon('love', 'love-i');
  s.classList.toggle('is-on', on);
  return s;
}

/**
 * Плитка зверя со звездой.
 * @param {any} ctx @param {HTMLElement} tile @param {any} c существо @param {(cell: HTMLElement) => void} [then] после нажатия звезды
 */
export function withStar(ctx, tile, c, then) {
  const cell = document.createElement('span');
  cell.className = 'love-w';
  cell.dataset.being = c.id;
  const b = btn('love-b', () => { show(love(ctx, c.id)); then?.(cell); });
  const show = (/** @type {boolean} */ on) => { b.replaceChildren(lovePic(on)); b.setAttribute('aria-pressed', String(on)); };
  b.setAttribute('aria-label', `${c.n}: любимый облик`);
  show(lovedOf(ctx).has(c.id));
  cell.append(tile, b);
  return cell;
}
