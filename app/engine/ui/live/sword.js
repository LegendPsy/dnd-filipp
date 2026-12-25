// МЕЧ эффектов боя: та же рука, что у звезды и луны (insp-star.js): грани, свет слева сверху, тёмная кромка.
// Рисуется на холсте. Меч длиной L остриём вверх, начало координат — на клинке, в точке, где мечи скрещены.

/** Доля длины от острия до точки скрещивания. */
export const CROSS = .46;
const P = (/** @type {string} */ d) => new Path2D(d);
// всё в долях длины ×100: острие в (0,-46), навершие в (0,54)
const BLADE = P('M0 -46L4.2 -38L3.7 24L-3.7 24L-4.2 -38Z');
const LEFT = P('M0 -46L-4.2 -38L-3.7 24L0 24Z');
const FULL = P('M-.7 -31L.7 -31L.9 20L-.9 20Z');
const GUARD = P('M-14.5 22.4C-15.6 24.8 -14.8 27.6 -12.4 28.2C-8 27 -4 28.8 0 28.8C4 28.8 8 27 12.4 28.2C14.8 27.6 15.6 24.8 14.5 22.4C10 24.6 5 23.4 0 23.4C-5 23.4 -10 24.6 -14.5 22.4Z');
const GRIP = P('M-2.3 28L2.3 28L2 46L-2 46Z');
const POM = P('M0 45L4 49.2L0 54L-4 49.2Z');

/**
 * @param {CanvasRenderingContext2D} g @param {number} x @param {number} y точка скрещивания @param {number} a наклон, градусы @param {number} L длина, точек
 * @param {number} [hot] 0–1: накал после удара
 */
export function sword(g, x, y, a, L, hot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a * Math.PI / 180);
  g.scale(L / 100, L / 100);
  g.lineJoin = 'round';
  // тёмная кромка держит меч на пёстром листе
  g.strokeStyle = 'rgba(18, 13, 21, .62)';
  g.lineWidth = Math.max(1.6, 260 / L);
  for (const p of [BLADE, GUARD, GRIP, POM]) g.stroke(p);
  const s = g.createLinearGradient(-4, -40, 4, 24);
  s.addColorStop(0, '#fffdf2');
  s.addColorStop(.5, '#e9dfc8');
  s.addColorStop(1, '#b7a98c');
  g.fillStyle = s;
  g.fill(BLADE);
  g.fillStyle = 'rgba(255, 253, 244, .62)';
  g.fill(LEFT);
  g.fillStyle = 'rgba(96, 82, 66, .5)';
  g.fill(FULL);
  if (hot > .01) { g.globalAlpha = hot; g.fillStyle = '#fff1c4'; g.fill(BLADE); g.globalAlpha = 1; }
  const o = g.createLinearGradient(-12, 20, 10, 32);
  o.addColorStop(0, '#fff0c6');
  o.addColorStop(.5, '#f0cd8a');
  o.addColorStop(1, '#a8722f');
  g.fillStyle = '#5a3a2c';
  g.fill(GRIP);
  g.strokeStyle = '#c99c58';
  g.lineWidth = .8;
  for (let i = 31; i < 45; i += 3.4) { g.beginPath(); g.moveTo(-2.2, i); g.lineTo(2.2, i + 1.8); g.stroke(); }
  g.fillStyle = o;
  g.fill(GUARD);
  g.fill(POM);
  g.restore();
}
