// ОКНО «ПАРТИЯ»: видно, что случилось с другом (Алексей 2026-12-26: «если у меня открыто это окно, то оно отображает эти
// эффекты»; рисунки одобрены в показе). Событий ядра здесь нет: друг играет на своём телефоне, а сюда приходит его новая карточка,
// и разницу с прежней находит очередь ui/party-mates.js. Она же пускает сцены по одной и только на открытой «Партии».
//
// СЦЕНАРИИ
//  ДРУГА РАНИЛИ. Кто бил, приложению неизвестно, поэтому видно только сам удар: он приходится в полоску там, где теперь
//     кончаются хиты. Стекло трескается, отбитый кусок раскалывается и падает с карточки, карточку отбрасывает, соседние вздрагивают.
//  ДРУГА ОТРАВИЛИ. Карточку качает, как в тошноте, со дна поднимается зелень с пузырями (как на своём листе, states.js), и на
//     карточку ложится слово «Отравленный».
//  ДРУГА ВЫЛЕЧИЛИ. Кто лечил, тоже неизвестно: тепло собирается к его портрету, портрет вбирает его и толкается, свет
//     разливается по нему и стекает в полоску хитов, полоска наливается, пока не дойдёт до новых хитов.
//  СОСТОЯНИЯ, наложены и прошли, — mates-cond.js.
//  Дальше по плану: нить концентрации и её обрыв (П3); сцена встаёт в SCENES под именем своего события.

import { stage, clamp, part, mix, inn, out, both, rnd, press, RAMP } from './kit.js';
import { shot } from './shot.js';
import { mateRow, pushed, land, knock, shake, glass, bar } from './mates-kit.js';
import { COND_SCENES } from './mates-cond.js';

export { mateRow };

/** Сцены по имени события. @type {Record<string, (app: HTMLElement, e: import('./mates-kit.js').MateEvent, o: import('./mates-kit.js').Turn) => void>} */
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

  heal(app, e, o) {
    const S = stage(app, { end: o.done }), g = S.g, a = e.a || [0, 0], b = e.b || [0, 0];
    const pic = mateRow(app, e.seat)?.querySelector('.party-pic');
    if (!pic) { S.end(); return; }
    const p = S.at(pic), R = Math.hypot(p.w, p.h) / 2, GATHER = 480, HIT = GATHER, SPREAD = HIT + 300, RUN = SPREAD + 720;
    const motes = Array.from({ length: 26 }, () => {
      const u = rnd(0, 6.28), d = rnd(28, 66);
      return { x: p.x + Math.cos(u) * d, y: p.y + Math.sin(u) * d, d: rnd(0, 190), r: rnd(.8, 2), k: rnd(-14, 14) };
    });
    S.move(pic, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .7 }, { transform: 'none' }], { duration: GATHER + 60, easing: 'ease-in-out' });
    let hit = false, shed = 0;
    /** @type {ReturnType<typeof bar>} */
    let h = null;
    S.run((t, dt) => {
      for (const m of motes) { // тепло стягивается к портрету
        const q = inn(part(t, m.d, GATHER - 30), 1.7);
        if (q <= 0 || q >= 1) continue;
        const s = Math.sin(q * Math.PI) * m.k;
        g.globalAlpha = Math.min(1, q * 5);
        g.fillStyle = '#ffd9c4';
        g.beginPath();
        g.arc(mix(m.x, p.x, q) + s, mix(m.y, p.y, q) - Math.abs(s) * .4, m.r, 0, 6.29);
        g.fill();
        g.globalAlpha = 1;
      }
      S.light(p.x, p.y, R * 1.7, .5 * inn(part(t, 80, HIT)) * (1 - part(t, HIT, HIT + 420)), '255, 190, 165');
      if (t >= HIT && !hit) {
        hit = true;
        pushed(S, o.turn);
        const now = mateRow(app, e.seat)?.querySelector('.party-pic');
        if (now) press(S, now, 1.1);
        h = bar(S, e.seat, a, b);
        if (h) { h.put(0); S.back(h.end); }
        for (let i = 0; i < 12; i++) {
          const u = rnd(0, 6.28), v = rnd(40, 130);
          S.crumb(p.x + Math.cos(u) * R * .7, p.y + Math.sin(u) * R * .7, Math.cos(u) * v, Math.sin(u) * v - 30, { ramp: RAMP.heal, fall: 420, r: rnd(.6, 1.5), life: rnd(.25, .45), len: .004 });
        }
      }
      if (!hit) return true;
      const q = out(part(t, HIT, SPREAD), 1.8), dry = both(part(t, SPREAD - 40, RUN - 180));
      if (dry < 1) { // свет разлился по портрету и стекает вниз, в полоску
        const top = mix(p.t, p.t + p.h, dry), l = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, R * 1.5 * q));
        l.addColorStop(0, 'rgba(255, 238, 224, .85)');
        l.addColorStop(.8, 'rgba(255, 178, 150, .72)');
        l.addColorStop(1, 'rgba(255, 178, 150, 0)');
        g.save();
        g.beginPath();
        g.arc(p.x, p.y, Math.min(p.w, p.h) / 2, 0, 6.29);
        g.clip();
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(p.l, p.t + p.h);
        g.lineTo(p.l, top + Math.sin(t / 60) * 2);
        g.quadraticCurveTo(p.x, top + Math.sin(t / 45 + 2) * 5, p.l + p.w, top + Math.sin(t / 60 + 1) * 2);
        g.lineTo(p.l + p.w, p.t + p.h);
        g.fill();
        g.restore();
      }
      if (h) {
        const r = out(part(t, SPREAD, RUN), 1.7), { p: line } = h, X = (/** @type {number} */ z) => line.l + line.w * z;
        h.put(r);
        const x = X(mix(h.x0, h.x1, r)), xs = X(h.x0), k = part(t, SPREAD - 60, SPREAD) * (1 - part(t, RUN - 60, RUN + 160));
        if (k > 0) { // по полоске бежит тёплый край, за ним остаются новые хиты
          const l = g.createLinearGradient(h.p.l, 0, x, 0);
          l.addColorStop(0, 'rgba(255, 240, 226, 0)');
          l.addColorStop(1, `rgba(255, 244, 234, ${.95 * k})`);
          g.fillStyle = l;
          g.beginPath();
          g.roundRect(h.p.l, h.p.t, Math.max(2, x - h.p.l), h.p.h, 4);
          g.fill();
          S.light(x, h.p.y, 26, .55 * k, '255, 205, 180');
          for (shed += dt * 40 * (1 - part(t, RUN - 200, RUN)); shed >= 1; shed--) S.crumb(rnd(xs, x), h.p.t, rnd(-10, 10), rnd(-60, -24), { ramp: RAMP.heal, fall: -50, r: rnd(.7, 1.7), life: rnd(.3, .6), len: 0 });
        }
      }
      return t < RUN + 180;
    });
  },

  ...COND_SCENES,
};
