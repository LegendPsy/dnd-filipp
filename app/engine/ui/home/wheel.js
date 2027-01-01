// КРУГ КАРТОЧЕК: листаешь в любую сторону, конца нет, за последним героем снова первый.
// Место v это число без границ (2.4 = между третьей и четвёртой карточкой), герой на месте k это k по кругу.
// На экране живут пять карточек; сменяется только та, что ушла за край, поэтому под пальцем кнопка не меняется.
// Ход физический: карточка идёт за пальцем, отпустил: летит с той же скоростью и садится пружиной.
const KEEP = 5, STIFF = 14;
const mod = (/** @type {number} */ k, /** @type {number} */ n) => ((k % n) + n) % n;

/**
 * @param {HTMLElement} strip
 * @param {{card: (i: number) => HTMLElement, reduce?: boolean, onMove: (v: number) => void, onTurn: (i: number) => void}} o
 */
export function wheel(strip, o) {
  let n = 0, v = 0, near = 0, goal = 0, speed = 0, raf = 0, last = 0, held = false, rest = 0;
  /** @type {{el: HTMLElement, k: number}[]} */ let pool = [];
  const step = () => (pool[0]?.el.offsetWidth || 1) + 10;

  /** Расставить карточки вокруг v. */
  const lay = () => {
    if (!n) return;
    const c = Math.round(v), w = step(), half = (pool.length - 1) / 2;
    for (let k = c - half; k <= c + half; k++) {
      const s = pool[mod(k, pool.length)];
      if (s.k !== k) { s.k = k; s.el.replaceChildren(o.card(mod(k, n))); }
      const far = k !== c;
      s.el.classList.toggle('is-far', far); s.el.setAttribute('aria-hidden', String(far));
      /** @type {HTMLElement} */ (s.el.firstElementChild).tabIndex = far ? -1 : 0;
      s.el.style.transform = `translate3d(${((k - v) * w).toFixed(2)}px,0,0)`;
    }
    if (c !== near) { near = c; o.onTurn(mod(c, n)); }
  };
  const put = (/** @type {number} */ x) => { v = x; lay(); o.onMove(v); };
  const run = (/** @type {number} */ now) => {
    raf = 0; if (held || !n) return;
    const dt = Math.min(.032, last ? (now - last) / 1000 : .016); last = now;
    for (let i = 0; i < 2; i++) { speed += (STIFF * STIFF * (goal - v) - 2 * STIFF * speed) * dt / 2; v += speed * dt / 2; }
    if (Math.abs(goal - v) < .0008 && Math.abs(speed) < .01) { speed = 0; put(goal); return; }
    put(v); raf = requestAnimationFrame(run);
  };
  const to = (/** @type {number} */ k) => { if (n < 2) return; goal = k; last = 0; if (o.reduce) { speed = 0; put(k); } else if (!raf) raf = requestAnimationFrame(run); };
  /** Отпустили: куда долетит. */
  const drop = () => { held = false; speed = Math.max(-14, Math.min(14, speed)); to(Math.round(v + Math.max(-4, Math.min(4, speed * .16)))); };

  /** Листать, ведя пальцем по el. @param {HTMLElement} el @param {() => number} wide сколько точек в одной карточке @param {(e: PointerEvent) => boolean} [ok] */
  const grab = (el, wide, ok) => {
    if (el !== strip) el.addEventListener('wheel', notch, { passive: false });
    let id = -1, x0 = 0, v0 = 0, px = 0, pt = 0, moved = false;
    el.addEventListener('pointerdown', (e) => { if (n < 2 || id >= 0 || e.button || (ok && !ok(e))) return; id = e.pointerId; x0 = px = e.clientX; pt = e.timeStamp; moved = false; });
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    offs.push(() => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
    function move(/** @type {PointerEvent} */ e) {
      if (e.pointerId !== id) return;
      if (!moved) { if (Math.abs(e.clientX - x0) < 8) return; moved = held = true; cancelAnimationFrame(raf); raf = 0; speed = 0; x0 = px = e.clientX; v0 = v; pt = e.timeStamp; return; }
      const dt = Math.max(1, e.timeStamp - pt) / 1000, s = -(e.clientX - px) / wide() / dt, m = Math.min(1, dt * 30);
      speed += (s - speed) * m; px = e.clientX; pt = e.timeStamp;
      put(v0 - (e.clientX - x0) / wide());
    }
    function up(/** @type {PointerEvent} */ e) {
      if (e.pointerId !== id) return;
      id = -1; if (!moved) return;
      if (e.timeStamp - pt > 90) speed = 0; // остановил палец и отпустил: лететь нечему
      hush = performance.now(); drop();
    }
  };
  let hush = -1e4; /** @type {(() => void)[]} */ const offs = [];
  grab(strip, step);
  // после листания палец отпускают над карточкой: это не нажатие; нажал на соседнюю: она приезжает
  strip.addEventListener('click', (e) => {
    if (performance.now() - hush < 350) { e.preventDefault(); e.stopPropagation(); return; }
    const s = pool.find((p) => p.el.contains(/** @type {Node} */ (e.target))); if (s && s.k !== near) to(s.k);
  }, true);
  /** Обычное колесо мыши: щелчок колеса — следующий герой. */
  let sum = 0, turnAt = 0;
  const notch = (/** @type {WheelEvent} */ e) => {
    if (n < 2 || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (e.timeStamp - turnAt > 400) sum = 0;
    sum += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(sum) < 40 || e.timeStamp - turnAt < 160) return;
    turnAt = e.timeStamp; to(Math.round(goal) + Math.sign(sum)); sum = 0;
  };
  strip.addEventListener('wheel', notch, { passive: false });
  strip.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0; if (!d || n < 2) return;
    e.preventDefault(); held = true; cancelAnimationFrame(raf); raf = 0; speed = 0; put(v + d / step()); clearTimeout(rest); rest = window.setTimeout(drop, 110);
  }, { passive: false });
  strip.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || n < 2) return;
    e.preventDefault(); const k = Math.round(goal) + d; to(k);
    const s = pool[mod(k, pool.length)]; if (s.k === k) /** @type {HTMLElement} */ (s.el.firstElementChild).focus({ preventScroll: true });
  });
  const wide = new ResizeObserver(() => lay()); wide.observe(strip);

  return {
    grab,
    /** Приехать к герою i кратчайшей дорогой. @param {number} i */
    go(i) { const k = Math.round(goal); let d = mod(i - k, n); if (d > n / 2) d -= n; if (d) to(k + d); },
    /** Сколько карточек и какая сейчас. @param {number} count @param {number} i */
    fill(count, i) {
      cancelAnimationFrame(raf); raf = 0; held = false; speed = 0; n = count; v = goal = near = i;
      pool = Array.from({ length: n > 1 ? KEEP : n }, () => { const el = document.createElement('div'); el.className = 'hm-slot'; return { el, k: NaN }; });
      strip.replaceChildren(...pool.map((s) => s.el)); lay();
    },
    end() { cancelAnimationFrame(raf); clearTimeout(rest); wide.disconnect(); offs.forEach((f) => f()); },
  };
}
