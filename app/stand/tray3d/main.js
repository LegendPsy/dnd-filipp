// @ts-check
// Проба 3D-лотка: лоток, кубики и тени в одной камере; бросок кнопкой или пальцем.
// ?tilt=0|9 — наклон камеры; ?clock=manual — время ведёт запись (window.tray.advance).
import { createTray3d } from '../../engine/body/dice/box3d.js';
import { rollDie } from '../../engine/core/dice.js';

const q = new URLSearchParams(location.search);
const status = /** @type {HTMLElement} */ (document.getElementById('status'));
addEventListener('error', (e) => (status.textContent = 'Ошибка: ' + e.message));
addEventListener('unhandledrejection', (e) => (status.textContent = 'Ошибка: ' + (e.reason?.message ?? e.reason)));

let seed = Number(q.get('seed') ?? NaN);
const rand = Number.isFinite(seed) ? () => ((seed = (seed * 48271) % 2147483647) / 2147483647) : Math.random;
const tilt = Number(q.get('tilt') ?? 9);
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('tray'));
const img = '../../skins/diary/img/';
const tray = createTray3d(canvas, {
  tilt,
  rand,
  manual: q.get('clock') === 'manual',
  roll: (n) => (Number.isFinite(seed) ? 1 + Math.floor(rand() * n) : rollDie(n)),
  tex: { floor: img + 'tray-floor.webp', rim: img + 'tray-rim.webp', corner: img + 'tray-corner.webp' },
});
// @ts-ignore для записи и проверок
window.tray = tray;

for (const b of document.querySelectorAll('#throws button')) {
  b.addEventListener('click', () => {
    const sides = String(/** @type {HTMLElement} */ (b).dataset.d).split(',').map(Number);
    const dice = sides.map((n) => ({ sides: n, value: Number.isFinite(seed) ? 1 + Math.floor(rand() * n) : rollDie(n) }));
    tray.throw({ dice });
  });
}
const tb = [...document.querySelectorAll('#tilts button')];
for (const b of tb) {
  const t = Number(/** @type {HTMLElement} */ (b).dataset.t);
  b.classList.toggle('on', t === tilt);
  b.addEventListener('click', () => {
    tray.setTilt(t);
    for (const x of tb) x.classList.toggle('on', x === b);
  });
}
