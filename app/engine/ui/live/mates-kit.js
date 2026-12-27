// Общее у сцен окна «Партия» (mates.js — хиты и яд, mates-cond.js — состояния): карточка соратника, её полоска хитов, соседи.

import { stage, clamp, mix } from './kit.js';

/** @typedef {ReturnType<typeof stage>} Stage */
/**
 * Событие: seat — чья карточка, a и b — хиты до и после [сейчас, всего, временные], n — имя наложенного.
 * @typedef {{kind: string, seat: string, a?: number[], b?: number[], n?: string}} MateEvent
 */
/** turn — показать карточку уже новой, done — сцена кончилась. @typedef {{turn: () => void, done: () => void}} Turn */

export const ROWS = '.party-tab .party-m[data-seat]';
/** Карточка соратника. @param {HTMLElement} app @param {string} seat @returns {HTMLElement | null} */
export const mateRow = (app, seat) => app.querySelector(`.party-tab .party-m[data-seat="${seat}"]`);

/** Соседи раздвигаются, когда на карточку легла ещё одна строка. @param {Stage} S @param {() => void} f */
export function pushed(S, f) {
  const list = () => /** @type {HTMLElement[]} */ ([...S.app.querySelectorAll(`${ROWS}, .party-tab .party-see, .party-tab .party-sec`)]);
  const key = (/** @type {HTMLElement} */ n) => n.dataset.seat || n;
  const was = new Map(list().map((n) => [key(n), n.getBoundingClientRect().top]));
  f();
  /** @type {HTMLElement[]} */
  const moved = [];
  for (const n of list()) {
    const t0 = was.get(key(n));
    if (t0 === undefined || moved.some((m) => m.contains(n))) continue;
    const d = t0 - n.getBoundingClientRect().top;
    if (Math.abs(d) < 1) continue;
    moved.push(n);
    S.move(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, 1.35, .5, 1)' });
  }
}

/** Имя того, что действует, ложится на карточку. @param {Stage} S @param {string} seat @param {string} name */
export function land(S, seat, name) {
  const tag = [...(mateRow(S.app, seat)?.querySelectorAll('.party-tag') || [])].find((x) => x.textContent?.startsWith(name));
  S.move(tag, [{ transform: 'translateY(-26px) scale(1.12)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.12)', opacity: 1, offset: .25, easing: 'cubic-bezier(.5, 0, .9, .5)' },
    { transform: 'none', offset: .62 }, { transform: 'scale(1.06, .86)', offset: .74 }, { transform: 'none' }], { duration: 420 });
}

/** Карточку отбросило. @param {Stage} S @param {Element} n @param {number} k сила */
export const knock = (S, n, k) => S.move(n, [{ transform: 'none' }, { transform: `translate(${-9 * k}px, ${3 * k}px) rotate(${-.7 * k}deg)`, offset: .16 },
  { transform: `translate(${4 * k}px, ${-1.5 * k}px) rotate(${.25 * k}deg)`, offset: .46 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });

/** Соседние карточки вздрогнули: каждая от удара, на широком экране и вбок. @param {Stage} S @param {string} seat @param {{x: number, y: number}} c карточка, в которую ударило @param {number} k сила */
export function shake(S, seat, c, k) {
  for (const n of /** @type {NodeListOf<HTMLElement>} */ (S.app.querySelectorAll(ROWS))) {
    if (n.dataset.seat === seat) continue;
    const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = k * Math.exp(-d / 150);
    S.move(n, [{ transform: 'none' }, { transform: `translate(${dx / d * f}px, ${dy / d * f}px)`, offset: .25 }, { transform: 'none' }], { duration: 280, delay: d / 6 });
  }
}

/** Цвет стекла полоски, слева и справа: осколки той же краски в любом облике. @param {Element} r @returns {number[][]} */
export function glass(r) {
  const n = r.querySelector('.party-hp-f'), css = n ? getComputedStyle(n) : null;
  const all = [...`${css?.backgroundImage} ${css?.backgroundColor}`.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(',').map(Number)).filter((c) => (c[3] ?? 1) === 1); // блик и тень поверх — не краска
  return all.length ? [all[all.length > 1 ? all.length - 2 : 0], all[all.length - 1]] : [[212, 92, 80], [236, 146, 98]];
}

/** Полоска хитов на карточке: put(0) — было, put(1) — стало. @param {Stage} S @param {string} seat @param {number[]} a @param {number[]} b */
export function bar(S, seat, a, b) {
  const r = mateRow(S.app, seat), box = r?.querySelector('.party-hp'), f = /** @type {HTMLElement | null | undefined} */ (r?.querySelector('.party-hp-f')), n = r?.querySelector('.party-hp-v b');
  if (!r || !box || !f || !n) return null;
  f.style.transition = 'none';
  const pct = (/** @type {number[]} */ v) => 100 * clamp(v[0] / Math.max(1, v[1]));
  const put = (/** @type {number} */ q) => {
    f.style.width = `${mix(pct(a), pct(b), q)}%`;
    n.textContent = `${Math.round(mix(a[0], b[0], q))}`;
  };
  return { r, put, p: S.at(box), x0: pct(a) / 100, x1: pct(b) / 100, end: () => { put(1); f.style.transition = ''; } };
}
