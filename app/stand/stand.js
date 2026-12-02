// @ts-check
// Стенд живой панели: здесь Алексей трогает мир пальцем.
//
//   нажать       — удар в точку (сила с пульта)
//   провести     — толчок по направлению пальца (сила от скорости)
//   держать      — притяжение к пальцу; отпустил — всё пружинит назад
//
// Для проверок: ?clock=virtual — время двигает проверка (window.__stand.clock.advance),
// ?seed=7 — одинаковое «случайное» движение, ?still=1 — как при выключенной анимации.

import { createScene, realClock, virtualClock } from '../engine/body/index.js';

const q = new URLSearchParams(location.search);
const clock = q.get('clock') === 'virtual' ? virtualClock() : realClock();
const seed = q.has('seed') ? Number(q.get('seed')) : undefined;
const still = q.has('still') ? q.get('still') === '1' : undefined;

const root = /** @type {HTMLElement} */ (document.getElementById('scene'));
const scene = createScene(root, { clock, seed, still });
const world = scene.world;

// ── пульт ──
let power = 3;
const segs = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('.seg'));
function showPower() {
  for (const s of segs) s.setAttribute('aria-checked', String(Number(s.dataset.power) === power));
}
for (const s of segs) {
  s.addEventListener('click', () => {
    power = Number(s.dataset.power);
    showPower();
  });
}
showPower();

const btnQuake = /** @type {HTMLButtonElement} */ (document.getElementById('quake'));
const btnSlow = /** @type {HTMLButtonElement} */ (document.getElementById('slow'));
const btnVibro = /** @type {HTMLButtonElement} */ (document.getElementById('vibro'));
const status = /** @type {HTMLElement} */ (document.getElementById('status'));

btnQuake.addEventListener('click', () => scene.quake({ power }));
btnSlow.addEventListener('click', () => {
  const on = btnSlow.getAttribute('aria-pressed') !== 'true';
  btnSlow.setAttribute('aria-pressed', String(on));
  world.timeScale = on ? 0.25 : 1;
});
if (!('vibrate' in navigator)) btnVibro.hidden = true; // iPhone не умеет вибрировать из браузера
btnVibro.addEventListener('click', () => {
  scene.vibrate = !scene.vibrate;
  btnVibro.setAttribute('aria-pressed', String(scene.vibrate));
  if (scene.vibrate) navigator.vibrate?.(15);
});

// Строка состояния меняется только при пробуждении и засыпании мира:
// пока никто не трогает, на экране не меняется ни один пиксель.
world.on('wake', () => {
  status.textContent = 'Движется…';
});
world.on('sleep', (/** @type {import('../engine/body/world.js').FrameStats} */ s) => {
  const sec = (s.ms / 1000).toFixed(2).replace('.', ',');
  status.textContent = `Встало на место за ${sec} с · кадров ${s.frames}, долгих ${s.slow}`;
});

// ── палец ──
const HOLD_MS = 320; // столько держать, чтобы началось притяжение
const MOVE_PX = 12; // сдвиг больше этого — уже свайп, а не нажатие

/** @type {null | {id: number, x: number, y: number, t: number, lx: number, ly: number, lt: number, px: number, py: number, pt: number, moved: boolean, timer: number, field: null | {move: (x: number, y: number) => void, end: () => void}}} */
let touch = null;

root.addEventListener('pointerdown', (e) => {
  if (touch) return;
  root.setPointerCapture(e.pointerId);
  const p = scene.toLocal(e.clientX, e.clientY);
  const t = performance.now();
  touch = { id: e.pointerId, x: p.x, y: p.y, t, lx: p.x, ly: p.y, lt: t, px: p.x, py: p.y, pt: t, moved: false, timer: 0, field: null };
  const my = touch;
  touch.timer = window.setTimeout(() => {
    if (touch !== my || my.moved) return;
    my.field = scene.hold({ x: my.lx, y: my.ly, power });
  }, HOLD_MS);
});

root.addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id) return;
  const p = scene.toLocal(e.clientX, e.clientY);
  const t = performance.now();
  // две последние точки — для скорости свайпа
  touch.px = touch.lx;
  touch.py = touch.ly;
  touch.pt = touch.lt;
  touch.lx = p.x;
  touch.ly = p.y;
  touch.lt = t;
  if (touch.field) touch.field.move(p.x, p.y);
  else if (Math.hypot(p.x - touch.x, p.y - touch.y) > MOVE_PX) touch.moved = true;
});

/** @param {PointerEvent} e */
function finish(e) {
  if (!touch || e.pointerId !== touch.id) return;
  const t = touch;
  touch = null;
  clearTimeout(t.timer);
  if (t.field) {
    t.field.end();
    return;
  }
  if (e.type === 'pointercancel') return;
  if (t.moved) {
    // свайп: направление — весь путь пальца, сила — скорость в конце
    const dx = t.lx - t.x;
    const dy = t.ly - t.y;
    const dt = Math.max(8, t.lt - t.pt);
    const speed = Math.hypot(t.lx - t.px, t.ly - t.py) / dt; // px/мс
    const whole = Math.hypot(dx, dy) / Math.max(16, t.lt - t.t);
    const s = Math.max(speed, whole);
    scene.push({ x: t.x, y: t.y, dir: { x: dx, y: dy }, power: Math.min(5, Math.max(1, 0.8 + s * 2.4)) });
  } else {
    scene.hit({ x: t.x, y: t.y, power });
  }
}
root.addEventListener('pointerup', finish);
root.addEventListener('pointercancel', finish);
root.addEventListener('contextmenu', (e) => e.preventDefault());

// для проверок и разглядывания в консоли
Object.assign(window, { __stand: { scene, world, clock } });
document.documentElement.dataset.ready = '1';
