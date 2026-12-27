// ПРЕДМЕТЫ ВЕЩЕЙ ПО РОДАМ: склянка, бомба, бусина вещества. Летят на листе (items-a.js) и в окне броска (items-rolls.js).
import { at, ink, poly, TAU, wash } from './spells5a-draw.js';

/** @typedef {import('./items-tone.js').Tone} Tone */
/** @typedef {CanvasRenderingContext2D} G */
/** Склянка: середина в нуле, горлышко вверх. @param {G} g @param {number} s @param {Tone} T @param {number} slosh */
export function vial(g, s, T, slosh) {
  const body = () => { g.beginPath(); g.moveTo(-s * .2, -s * .92); g.lineTo(-s * .2, -s * .42); g.bezierCurveTo(-s * .95, -s * .1, -s * .8, s * .86, 0, s * .86); g.bezierCurveTo(s * .8, s * .86, s * .95, -s * .1, s * .2, -s * .42); g.lineTo(s * .2, -s * .92); g.closePath(); };
  body(); g.fillStyle = 'rgba(214, 232, 246, .32)'; g.fill(); g.save(); g.clip(); g.beginPath(); g.moveTo(-s, slosh * s * .3); g.quadraticCurveTo(0, -slosh * s * .2 - s * .08, s, -slosh * s * .3); g.lineTo(s, s); g.lineTo(-s, s); g.closePath(); g.fillStyle = wash(g, -s, 0, s, s, [T.lite, T.mid, T.deep]); g.fill(); g.restore();
  body(); g.strokeStyle = '#17141f'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = s * .1; g.lineCap = 'round'; g.beginPath(); g.arc(0, s * .24, s * .46, 2.7, 3.7); g.stroke(); g.beginPath(); g.roundRect(-s * .26, -s * 1.16, s * .52, s * .3, 3); ink(g, '#a9773d', 1.6);
}
/** Круглая бомба, фитиль вверх, горит. @param {G} g @param {number} s @param {Tone} T */
export function bombshell(g, s, T) {
  g.strokeStyle = '#d9c39a'; g.lineWidth = s * .16; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -s * .8); g.quadraticCurveTo(s * .1, -s * 1.3, s * .5, -s * 1.35); g.stroke(); g.beginPath(); g.roundRect(-s * .26, -s * 1.02, s * .52, s * .3, 2); ink(g, '#8d8494', 1.4);
  const l = g.createRadialGradient(-s * .3, -s * .35, s * .1, 0, 0, s * .9); l.addColorStop(0, '#9a93a8'); l.addColorStop(.5, '#4a4458'); l.addColorStop(1, '#221e2c'); g.beginPath(); g.arc(0, 0, s * .84, 0, TAU); ink(g, /** @type {any} */ (l), 1.8); g.strokeStyle = T.mid; g.lineWidth = s * .14; g.beginPath(); g.arc(0, 0, s * .82, .4, 2.7); g.stroke();
}
/** Глянцевая бусина вещества. @param {G} g @param {number} x @param {number} y @param {number} r @param {Tone} T */
export function bead(g, x, y, r, T) {
  if (r < .4) return; const l = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); l.addColorStop(0, T.lite); l.addColorStop(.45, T.mid); l.addColorStop(1, T.deep);
  g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, /** @type {any} */ (l), Math.min(1.6, r * .2), T.deep);
}
