// ОКНО «ПАРТИЯ»: видно, что случилось с другом (Алексей 2026-12-26: «если у меня открыто это окно, то оно отображает эти
// эффекты»; рисунки одобрены в показе). Событий ядра здесь нет: друг играет на своём телефоне, а сюда приходит его новая карточка,
// и разницу с прежней находит очередь ui/party-mates.js. Она же пускает сцены по одной и только на открытой «Партии».
//
// СЦЕНАРИИ
//  ДРУГА РАНИЛИ. Кто бил, приложению неизвестно, поэтому видно только сам удар: он приходится в полоску там, где теперь
//     кончаются хиты. Стекло трескается, отбитый кусок раскалывается и падает с карточки, карточку отбрасывает, соседние вздрагивают.
//  ДРУГА ОТРАВИЛИ. Карточку качает, как в тошноте, со дна поднимается зелень с пузырями (как на своём листе, states.js), и на
//     карточку ложится слово «Отравленный».
//  Дальше по плану: вылечили (П2), нить концентрации и её обрыв (П3); сцена встаёт в SCENES под именем своего события.

import { stage, clamp, part, mix, inn, out, both, rnd, RAMP } from './kit.js';
import { shot } from './shot.js';

/** @typedef {ReturnType<typeof stage>} Stage */
/**
 * Событие: seat — чья карточка, a и b — хиты до и после [сейчас, всего, временные], n — имя наложенного.
 * @typedef {{kind: string, seat: string, a?: number[], b?: number[], n?: string}} MateEvent
 */
/** turn — показать карточку уже новой, done — сцена кончилась. @typedef {{turn: () => void, done: () => void}} Turn */

const ROWS = '.party-tab .party-m[data-seat]';
/** Карточка соратника. @param {HTMLElement} app @param {string} seat @returns {HTMLElement | null} */
export const mateRow = (app, seat) => app.querySelector(`.party-tab .party-m[data-seat="${seat}"]`);

/** Соседи раздвигаются, когда на карточку легла ещё одна строка. @param {Stage} S @param {() => void} f */
function pushed(S, f) {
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
function land(S, seat, name) {
  const tag = [...(mateRow(S.app, seat)?.querySelectorAll('.party-tag') || [])].find((x) => x.textContent?.startsWith(name));
  S.move(tag, [{ transform: 'translateY(-26px) scale(1.12)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.12)', opacity: 1, offset: .25, easing: 'cubic-bezier(.5, 0, .9, .5)' },
    { transform: 'none', offset: .62 }, { transform: 'scale(1.06, .86)', offset: .74 }, { transform: 'none' }], { duration: 420 });
}

/** Карточку отбросило. @param {Stage} S @param {Element} n @param {number} k сила */
const knock = (S, n, k) => S.move(n, [{ transform: 'none' }, { transform: `translate(${-9 * k}px, ${3 * k}px) rotate(${-.7 * k}deg)`, offset: .16 },
  { transform: `translate(${4 * k}px, ${-1.5 * k}px) rotate(${.25 * k}deg)`, offset: .46 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });

/** Соседние карточки вздрогнули: каждая от удара, на широком экране и вбок. @param {Stage} S @param {string} seat @param {{x: number, y: number}} c карточка, в которую ударило @param {number} k сила */
function shake(S, seat, c, k) {
  for (const n of /** @type {NodeListOf<HTMLElement>} */ (S.app.querySelectorAll(ROWS))) {
    if (n.dataset.seat === seat) continue;
    const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = k * Math.exp(-d / 150);
    S.move(n, [{ transform: 'none' }, { transform: `translate(${dx / d * f}px, ${dy / d * f}px)`, offset: .25 }, { transform: 'none' }], { duration: 280, delay: d / 6 });
  }
}

/** Цвет стекла полоски, слева и справа: осколки той же краски в любом облике. @param {Element} r @returns {number[][]} */
function glass(r) {
  const n = r.querySelector('.party-hp-f'), css = n ? getComputedStyle(n) : null;
  const all = [...`${css?.backgroundImage} ${css?.backgroundColor}`.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(',').map(Number)).filter((c) => (c[3] ?? 1) === 1); // блик и тень поверх — не краска
  return all.length ? [all[all.length > 1 ? all.length - 2 : 0], all[all.length - 1]] : [[212, 92, 80], [236, 146, 98]];
}

/** Полоска хитов на карточке: put(0) — было, put(1) — стало. @param {Stage} S @param {string} seat @param {number[]} a @param {number[]} b */
function bar(S, seat, a, b) {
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

/** Сцены по имени события. @type {Record<string, (app: HTMLElement, e: MateEvent, o: Turn) => void>} */
export const SCENES = {
  hurt(app, e, o) {
    const S = stage(app, { end: o.done }), g = S.g, a = e.a || [0, 0], b = e.b || [0, 0];
    o.turn();
    const h = bar(S, e.seat, a, b);
    if (!h) { S.end(); return; }
    h.put(0);
    S.back(h.end);
    const X = (/** @type {number} */ q) => h.p.l + h.p.w * q, x0 = X(h.x1), x1 = X(h.x0);
    const [c0, c1] = glass(h.r);
    const k = clamp((a[0] - b[0]) / Math.max(1, b[1])), force = .8 + Math.min(1, k * 2) * .6, HIT = 110;
    let hit = false;
    /** @type {{pts: number[][], x: number, y: number, vx: number, vy: number, a: number, w: number, c: string}[]} */
    const list = [];
    /** Отбитый кусок полоски раскололся: каждый осколок из двух треугольников. */
    const split = () => {
      const n = Math.max(3, Math.round((x1 - x0) / 15)), H = h.p.h + 3;
      for (let i = 0; i < n; i++) {
        const l = mix(x0, x1, i / n), r = mix(x0, x1, (i + 1) / n), c = (l + r) / 2, m = rnd(-3, 3), q = i / n;
        const col = `rgb(${[0, 1, 2].map((j) => Math.round(mix(c0[j], c1[j], q))).join(', ')})`;
        const top = [[l - c, -H / 2], [r - c, -H / 2], [r - c, m], [0, H / 2]], low = [[l - c, -H / 2 + 1], [0, H / 2], [l - c, H / 2]];
        for (const [up, pts] of /** @type {[number, number[][]][]} */ ([[1, top], [.7, low]])) {
          list.push({ pts, x: c, y: h.p.y, vx: rnd(-40, 60) + q * 110 * force, vy: rnd(-250, -110) * force * up, a: 0, w: rnd(-11, 11), c: col });
        }
      }
      for (let i = 0; i < 14 + 30 * k; i++) S.crumb(rnd(x0, x1), h.p.y, rnd(-90, 170) * force, rnd(-240, -20) * force, { ramp: RAMP.blood, r: rnd(.5, 1.5) });
    };
    S.run((t, dt) => {
      if (t < HIT) { // трещина бежит поперёк полоски
        const q = part(t, 30, HIT), top = h.p.t - 5, H = h.p.h + 10;
        g.strokeStyle = '#fff1e2';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x0 + 2, top);
        g.lineTo(x0 - 2, top + H * .45 * q);
        g.lineTo(x0 + 2, top + H * q);
        g.stroke();
      }
      if (t >= HIT && !hit) {
        hit = true;
        h.put(1);
        knock(S, h.r, force);
        shake(S, e.seat, S.at(h.r), 5 * force);
        split();
      }
      const fade = 1 - part(t, HIT + 520, HIT + 760);
      for (const c of list) {
        c.vy += 1350 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.w * dt;
        g.save();
        g.globalAlpha = fade;
        g.translate(c.x, c.y);
        g.rotate(c.a);
        g.beginPath();
        c.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = c.c;
        g.fill();
        g.strokeStyle = 'rgba(255, 226, 205, .7)';
        g.lineWidth = .8;
        g.stroke();
        g.restore();
      }
      return t < HIT + 780;
    });
  },

  sick(app, e, o) {
    const S = stage(app, { end: o.done }), g = S.g, r = mateRow(app, e.seat);
    if (!r) { S.end(); return; }
    const at = S.at(r), pic = shot(r), END = 1380, N = 26, foot = at.t + at.h;
    let show = () => {}, back = false;
    if (pic) S.when(40, () => { show = S.hide(r); });
    const bubbles = Array.from({ length: 24 }, () => ({ x: at.l + rnd(10, at.w - 10), r: rnd(1.8, 5.5), v: rnd(60, 130), d: rnd(60, 800) }));
    S.run((t) => {
      const sick = part(t, 40, 360) * (1 - both(part(t, 900, END - 60)));
      if (pic && t > 45 && t < END - 40) { // карточку качает: снимок полосками
        const k = pic.canvas.height / at.h, sh = at.h / N;
        for (let i = 0; i < N; i++) {
          const v = i / N, dx = (Math.sin(t / 150 - v * 2.6) * 8 + Math.sin(t / 88 - v * 4) * 2) * sick;
          g.drawImage(pic.canvas, 0, i * sh * k, pic.canvas.width, sh * k + 1, at.l + dx, at.t + i * sh, at.w, sh + 1);
        }
      } else if (t >= END - 40 && !back) {
        back = true;
        show();
        pushed(S, o.turn);
        land(S, e.seat, e.n || '');
      }
      const top = mix(foot, at.t + at.h * .12, out(part(t, 60, 700), 1.6) * (1 - inn(part(t, 960, END - 40), 1.6)));
      g.save();
      g.beginPath();
      g.roundRect(at.l, at.t, at.w, at.h, 14);
      g.clip();
      const c = g.createLinearGradient(0, top, 0, foot);
      c.addColorStop(0, `rgba(150, 214, 92, ${.3 * sick})`);
      c.addColorStop(1, `rgba(92, 164, 50, ${.58 * sick})`);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(at.l, foot);
      for (let i = 0; i <= 20; i++) g.lineTo(at.l + at.w * i / 20, top + Math.sin(t / 120 + i * .8) * 3.5 * sick);
      g.lineTo(at.l + at.w, foot);
      g.fill();
      for (const u of bubbles) {
        const s = (t - u.d) / 1000, y = foot - s * u.v, x = u.x + Math.sin(s * 7 + u.d) * 4;
        if (s < 0 || y < top + 3 || sick <= .02) continue;
        g.strokeStyle = `rgba(214, 250, 160, ${.8 * sick})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(x, y, u.r, 0, 6.29);
        g.stroke();
        g.fillStyle = `rgba(232, 255, 194, ${.6 * sick})`;
        g.beginPath();
        g.arc(x - u.r * .35, y - u.r * .35, u.r * .24, 0, 6.29);
        g.fill();
      }
      g.restore();
      return t < END + 380;
    });
  },
};
