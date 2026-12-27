// НЕБО НАД ДОЛИНОЙ: кто сейчас в зените, ветер, костёр, круги на воде и сон. Рисует paint.js, здесь решают, что происходит.
//
// ТЕПЛО. На листе плавная бесконечная анимация запрещена (docs/ПРАВИЛА-ЭФФЕКТОВ.md). На главной сделано так:
//   пока человек смотрит и не трогает, долина живёт 15 кадров в секунду; листает или тронул воду: сколько даёт экран;
//   REST мс без касаний: ветер стихает, костёр догорает до углей, вода встаёт, и кадры не рисуются совсем;
//   страница спрятана или закрыта окном (pause): не рисуется ничего;
//   устройство не успевает даже 15 кадров (нет видеокарты): долина замирает сразу, а листание остаётся.
//
// НЕГОТОВОГО НЕ ПОКАЗЫВАЕМ: пока картинка едет, холст невидим; появляется он сразу готовым (onReady).
import { CLASS_STARS } from './class-stars.js';
import { moonOf } from './moon.js';
import { paintOf } from './paint.js';
import { logo } from './logo-sign.js';

const PIC = 640, STEP = 1.15, SLOW = 1000 / 15, REST = 45000, WEAK = 10;
const clamp = (/** @type {number} */ v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (/** @type {number} */ v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const rnd = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);

/**
 * @param {HTMLElement} box куда положить долину
 * @param {{art: import('./paint.js').Art, logos: Record<string, string>, heroes: string[], at?: number, reduce?: boolean, onReady?: () => void}} o art — картинки долины; logos — созвездие каждого класса; heroes — классы героев по порядку; at — кто в зените; onReady — готовая долина на экране (или её не будет)
 */
export function skyOver(box, o) {
  const cv = document.createElement('canvas');
  cv.className = 'hm-land'; cv.setAttribute('aria-hidden', 'true');
  const L = paintOf(cv, o.art);
  if (!L) return null;
  box.prepend(cv);
  let heroes = o.heroes, at = o.at || 0, spin = at, W = 40, t = rnd(5, 60), last = 0, life = 1, gust = .3, touched = performance.now(), raf = 0, timer = 0, off = false, shown = false, nextStar = performance.now() + rnd(6000, 11000), shut = 0, slow = 0;
  const moon = moonOf();
  /** @type {{x: number, z: number, t: number, a: number}[]} */ let rings = [];
  /** @type {((b: Blob | null) => void) | null} */ let snap = null;
  /** @type {{x: number, y: number, vx: number, vy: number, t: number, ms: number, sink?: boolean} | null} */ let star = null;
  const stat = { frames: 0, ms: 0, built: 0, from: performance.now() };

  // ——— два места на небе: чётный герой и нечётный ———
  const slots = [0, 1].map((i) => { const c = document.createElement('canvas'); c.width = c.height = PIC; return { i: /** @type {0 | 1} */ (i), c, g: /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')), n: -1, cls: '', born: 0, act: 0, still: false, dim: 1, logo: /** @type {ReturnType<typeof logo>} */ (null), turn: 0, met: false, here: 0 }; });
  /** @typedef {typeof slots[0]} Slot */
  /** Поставить героя на своё место на небе. @param {number} n @param {boolean} [birth] знак рисуется на глазах */
  const place = (n, birth) => {
    const s = slots[((n % 2) + 2) % 2], m = heroes.length, cls = m ? heroes[((n % m) + m) % m] : ''; // небо крутится по кругу, как карточки
    if (s.n === n && s.cls === cls && !birth) return;
    s.n = n; s.cls = cls; s.still = false; s.dim = 1; s.act = 0;
    s.born = birth ? performance.now() : 0;
    s.turn = 0; s.met = false; s.here = 0;
    s.logo = o.logos[cls] && CLASS_STARS[cls] ? logo(cls, o.logos[cls], PIC, { rgb: CLASS_STARS[cls] }) : null;
    if (!s.logo) { s.g.clearRect(0, 0, PIC, PIC); L.sign(s.i, s.c); s.still = true; }
  };
  /** Перерисовать знак, если он сейчас двигается. @param {Slot} s @param {number} now @returns {boolean} движется ли */
  const paint = (s, now) => {
    if (!s.logo) return false;
    // здоровается один раз, когда до него долистали, и ещё раз, если коснуться
    if (s.logo.wait) return true;
    if (s.act && now - s.act >= s.logo.ms) { s.act = 0; s.turn++; s.still = false; }
    if (s.still && !s.act) return false;
    const b = s.born ? clamp((now - s.born - 250) / 1700) : 1;
    s.g.clearRect(0, 0, PIC, PIC); s.logo.draw(s.g, { line: b, u: s.act ? Math.max(0, now - s.act) : -1, n: s.turn }); L.sign(s.i, s.c);
    if (b >= 1) { s.born = 0; if (!s.act) s.still = true; }
    return b < 1 || !!s.act;
  };

  /** Долистал и остановился: поздороваться. Ушёл дальше: в следующий раз поздоровается снова. @param {Slot} s @param {number} near @param {boolean} fast @param {number} now */
  const greet = (s, near, fast, now) => {
    if (s.n !== near) { s.met = false; s.here = 0; if (s.act) { s.act = 0; s.still = false; } return; }
    if (s.met || o.reduce || shut) return;
    if (fast || s.born || s.logo?.wait || !shown) { s.here = 0; return; }
    s.here ||= now; if (now - s.here > 320) { s.met = true; s.act = now; s.still = false; }
  };

  const rgb = (/** @type {string} */ cls) => (CLASS_STARS[cls] ? CLASS_STARS[cls].split(',').map((v) => (Number(v) / 255) ** 1.6) : [0, 0, 0]);
  /** Где на экране созвездие и луна; справа на широком экране стоит меню. */
  const spot = () => { const w = innerWidth; return L.spot(w > innerHeight ? Math.min(460, w * .42) : 0); };
  let S = { KP: [0, .4, .5, 0], MOON: [0, .5, .03], DUSK: [0, 1, 0, 1] };

  const frame = (/** @type {number} */ now) => {
    raf = 0;
    if (off) return;
    if (L.dead) { cv.remove(); o.onReady?.(); return; }
    if (!L.ready() || L.wait) { raf = requestAnimationFrame(frame); return; }
    if (!shown && heroes.length) { const n = Math.round(spin); place(n); if (slots.some((s) => s.n === n && s.logo?.wait)) { raf = requestAnimationFrame(frame); return; } }
    if (shown && last && now - touched > 1500) slow = now - last > 170 ? slow + 1 : Math.max(0, slow - .25); // в покое между кадрами должно быть около 67 мс
    const dt = Math.min(.1, last ? (now - last) / 1000 : .016); last = now;
    const idle = now - touched, weak = slow >= WEAK, want = idle < REST && !weak ? 1 : 0;
    life = want ? Math.min(1, life + dt * .9) : Math.max(0, life - dt * (weak ? 1 : .16));
    const k = soft(life);
    t += dt * (.12 + .88 * k);
    // ветер: то стихнет, то навалится
    const push = .5 + .5 * Math.sin(t * .23) * Math.sin(t * .091 + 1.3) + .28 * Math.max(0, Math.sin(t * .41 + 2)) ** 3;
    gust += (push * k * .85 - gust) * Math.min(1, dt * 1.1); W += dt * (.25 + 2.2 * gust) * k;
    // небо идёт за пальцем, а доворачивает с весом
    const gap = at - spin; spin += Math.abs(gap) < .0006 ? gap : gap * Math.min(1, dt * 13);
    const near = Math.round(spin); for (const n of [near, spin > near ? near + 1 : near - 1]) if (heroes.length > 1 || n === near) place(n);
    const fast = Math.abs(gap) > .0006;
    let busy = false;
    for (const s of slots) { if (s.logo) greet(s, near, fast, now); busy = paint(s, now) || busy; s.dim = shut ? Math.max(0, 1 - (now - shut) / 380) : 1; }
    // падающая звезда, редко
    if (!star && !shut && now > nextStar && life > .9) { const d = Math.random() < .5 ? -1 : 1; star = { x: S.KP[0] - d * rnd(.1, .5), y: rnd(.6, .78), vx: d * rnd(.7, 1), vy: -rnd(.28, .5), t: now, ms: rnd(520, 800) }; nextStar = now + rnd(16000, 32000); }
    let STAR = [0, 0, 0], STARV = [1, 0];
    if (star) { const u = (now - star.t) / star.ms; if (u >= 1) { if (star.sink) ring(L.hor + (L.wide ? .30 : .36) * L.foc, 1.7, innerWidth / 2 + star.x * L.foc); star = null; } else { const v = star.sink ? u * u : u; STAR = [star.x + star.vx * star.ms / 1000 * v, star.y + star.vy * star.ms / 1000 * v, star.sink ? .6 + .7 * u : Math.sin(Math.PI * Math.sqrt(u))]; STARV = [star.vx, star.vy]; } }
    rings = rings.filter((r) => now - r.t < 4200);
    const RING = new Float32Array(16); rings.slice(-4).forEach((r, i) => { const a = (now - r.t) / 1000; RING.set([r.x, r.z, a * 2.3, r.a * Math.exp(-a * .95) * Math.min(1, a * 6)], i * 4); });
    const a = performance.now();
    L.draw({ t: t % 600, W, GUST: gust, WAKE: 1, FIRE: .16 + .84 * k, SPIN: spin * STEP, KA: slots.map((s) => s.n * STEP), KI: slots.map((s) => (s.logo ? s.dim : 0)), KC0: rgb(slots[0].cls), KC1: rgb(slots[1].cls), ...S,
      PHASE: moon, RING, STAR, STARV, LAND: 1, CLR: [S.KP[0], .75] });
    stat.ms += performance.now() - a; stat.frames++;
    if (snap) { const f = snap; snap = null; cv.toBlob(f, 'image/jpeg', .86); }
    if (!shown) { shown = true; stat.built ||= Math.max(1, Math.round(now - stat.from)); cv.classList.add('is-on'); o.onReady?.(); }
    if (o.reduce && !fast && !busy) return; // «Уменьшение движения»: стоит готовая картина
    if (!life && !fast && !busy && !rings.length) { last = 0; return; } // всё замерло: рисовать нечего
    if (fast || star || rings.length || idle < 500 || slots.some((s) => s.act)) raf = requestAnimationFrame(frame);
    else timer = window.setTimeout(() => { raf = requestAnimationFrame(frame); }, (busy ? 33 : SLOW) - 6);
  };
  const go = () => { clearTimeout(timer); if (!raf && !off) raf = requestAnimationFrame(frame); };
  const poke = () => { touched = performance.now(); if (!raf) go(); };
  /** Круги на воде от точки экрана. @param {number} y @param {number} a @param {number} x */
  function ring(y, a, x) { const p = L?.water(x, y); if (p && p[1] < 60) rings.push({ x: p[0], z: p[1], t: performance.now(), a: a * Math.min(2.4, .7 + p[1] * .05) }); }

  let drag = 0;
  const down = (/** @type {PointerEvent} */ e) => {
    poke();
    if (e.type === 'pointermove') { if (!e.buttons || performance.now() - drag < 170) return; } else {
      const s = slots.find((q) => q.n === Math.round(spin)), X = innerWidth / 2 + S.KP[0] * L.foc, Y = L.hor - S.KP[1] * L.foc;
      if (s?.logo && !s.act && !s.born && Math.hypot(e.clientX - X, e.clientY - Y) < S.KP[2] * L.foc * .5) { s.act = performance.now(); s.still = false; }
    }
    drag = performance.now(); ring(e.clientY, .9, e.clientX);
  };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', down);
  const size = () => { L.size(innerWidth, innerHeight, devicePixelRatio || 1); S = spot(); shown = false; cv.classList.remove('is-on'); poke(); };
  let late = 0; const resize = () => { clearTimeout(late); late = window.setTimeout(size, 180); };
  const seen = () => { off = document.hidden; last = 0; if (off) { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); } else poke(); };
  addEventListener('resize', resize); document.addEventListener('visibilitychange', seen);
  size();

  return {
    el: cv, stat, poke,
    /** Тронули меню над водой. @param {number} x @param {number} y */
    touch(x, y) { poke(); ring(y, .9, x); },
    /** Листают: какой герой сейчас в зените, можно дробно. @param {number} v */
    look(v) { if (v === at) return; at = v; poke(); },
    /** Пришли другие герои (вошли в аккаунт, создали): их звёзды сходятся в знак. @param {string[]} list @param {number} i @param {boolean} [birth] */
    heroes(list, i, birth) { heroes = list; at = spin = i; for (const s of slots) { s.n = -9; s.logo = null; s.cls = ''; } place(i, birth); if (birth) { const x = S.KP[0]; star = { x: x - .42, y: S.KP[1] + .34, vx: .42 / .5, vy: -.30 / .5, t: performance.now(), ms: 500 }; } poke(); },
    /** Героя открывают: его звезда падает в озеро. Ничего не ждёт: лист в это время уже грузится. */
    enter() { shut = performance.now(); star = { x: S.KP[0], y: S.KP[1], vx: .0001, vy: -(S.KP[1] + (L.wide ? .30 : .36)) / .46, t: shut, ms: 460, sink: true }; poke(); },
    back() { shut = 0; for (const s of slots) { s.still = false; s.met = true; } poke(); },
    /** Закрыли окном сверху. @param {boolean} v */
    pause(v) { off = v || document.hidden; last = 0; if (off) { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); } else poke(); },
    /** Готовый кадр картинкой, для снимка (still.js). @returns {Promise<Blob | null>} */
    shot() { return new Promise((ok) => { if (off || !shown) { ok(null); return; } snap = ok; go(); }); },
    get asleep() { return !life; },
    /** Уснуть сейчас, не дожидаясь (показ и проверки). */
    doze() { touched = performance.now() - REST; },
    end() { off = true; cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(late); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', seen); cv.remove(); },
  };
}
