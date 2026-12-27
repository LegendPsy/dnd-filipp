// Общие ходы сцен части «Заклинания 5 круга, половина вторая»: где встать существу, как его втягивает в знак, чем залить щели листа.
import { clamp, part } from '../kit.js';
import { cards } from './spells3b-kit.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./spells3b-kit.js').Pose} Pose */
/** @typedef {CanvasRenderingContext2D} G */

/** Доля пути по отрезку времени [начало, конец]. @param {number} t @param {number[]} s */
export const span = (t, [a, b]) => part(t, a, b);
/** Рисунок с нулём в x, y; когда его ловят (o больше нуля), он летит в знак и сжимается. @param {World} w @param {G} g @param {number} x @param {number} y @param {number} o @param {(q: number) => void} f */
export function suck(w, g, x, y, o, f) {
  const [X, Y, q] = w.pull(x, y, o); if (q >= 1) return;
  g.save(); g.translate(X, Y); if (q) g.scale(1 - .86 * q, 1 - .86 * q); f(q); g.restore();
}
/** Где стоит большое существо ростом до want: ноги на плитке, голова не выше поля. side — сколько ему нужно вбок. @param {World} w @param {number} want @param {number} side доля роста */
export function seat(w, want, side) {
  const { me, view: v } = w, h = Math.min(want, v.h * .5, v.w / (side * 2 + .1)), y = Math.min(v.t + v.h - 6, Math.max(me.t + Math.min(14, me.h * .2), v.t + h + 10));
  return { h, y, x: clamp(me.x, v.l + h * side + 4, v.l + v.w - h * side - 4) };
}
/** Чья поза на листе: контур плитки там, где она сейчас. @param {G} g @param {Tile} p @param {Pose} q */
function trace(g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }) {
  g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 10); g.restore(); g.fill();
}
/**
 * Залить лист под плитками: они ходят, и заливка обтекает каждую. Рисовать первым: всё, что под плитками, стирается. Над верхней строкой листа
 * стоит имя героя: его не топим, половина букв читалась бы как ошибка.
 * @param {World} w @param {(p: Tile) => Pose} pose @param {(g: G) => void} f
 */
export function flood(w, pose, f) {
  const { lo, view: v, list } = w; lo.save(); lo.beginPath(); lo.rect(v.l, v.t, v.w, v.h); lo.clip(); f(lo); lo.globalCompositeOperation = 'destination-out'; lo.globalAlpha = 1; lo.fillStyle = '#000'; for (const p of list) { trace(lo, p, pose(p)); if (p.t < v.t + 40 && p.w > 90) { lo.beginPath(); lo.roundRect(p.l, v.t - 12, p.w, p.t - v.t + 30, 10); lo.fill(); } } lo.restore();
}
/** Ночь на листе. @param {World} w @param {number} a @param {string} [rgb] */
export const gloom = (w, a, rgb = '8, 9, 24') => { if (a <= .003) return; w.lo.fillStyle = `rgba(${rgb}, ${a})`; w.lo.fillRect(w.view.l, w.view.t, w.view.w, w.view.h); };
/** Соседи, что стоят дальше от точки первыми не идут: ближние n. @param {World} w @param {{x: number, y: number}} c @param {number} n */
export const close = (w, c, n) => cards(w).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, n);
/** Самая дальняя точка поля от c. @param {World} w @param {{x: number, y: number}} c */
export const reach = ({ view: v }, c) => Math.hypot(Math.max(c.x - v.l, v.l + v.w - c.x), Math.max(c.y - v.t, v.t + v.h - c.y));
