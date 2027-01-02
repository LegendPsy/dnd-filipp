// ТЕЛО: хиты. Полоса хитов — стекло с жаром внутри, сердце — сосуд, где этот жар плещется.
//
// СЦЕНАРИИ
//  1. РАНИЛИ. Удар приходится в полосу там, где теперь кончаются хиты: стекло трескается, отбитый кусок раскалывается и падает
//     с листа, крутясь. Чем больше урон, тем больше кусок и тем сильнее вздрагивает шапка. В сердце убыло, и то, что
//     осталось, плещется.
//  2. ВЫЛЕЧИЛИ. Сердце набирает тепло одним глубоким ударом, оно вливается в полосу и бежит по ней до нового края, со дна
//     поднимаются пузырьки.
//  3. ВРЕМЕННЫЕ ХИТЫ. Поверх полосы нарастает ледяная корка: это не свои хиты, они сверху. Корка схватилась и стянулась в
//     число «+N».
//  4. УПАЛ (0 хитов). Полоса разбивается вся. Свет уходит с листа к сердцу: остаётся круг вокруг него, он сжимается, два
//     слабых удара — и погас. На лист тяжело ложится плашка «без сознания».
//  5. ПРИШЁЛ В СЕБЯ. Сердце ударило, и от него по листу снова расходится свет.

import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, seen, hpLook, hpHold } from './kit.js';
import { PART_GUARDS } from './parts/index.js';
import { holdsLife } from './panel.js';
import { shot, cover, place } from './shot.js';
import { fallChips, wound, woundType } from './wounds.js';
import { hpIn } from '../../core/forms.js';

/** @typedef {import('./live.js').Effect} Effect */
/** @typedef {import('./live.js').Shot} Shot */
/** @typedef {import('./kit.js').Stage} Stage */
/** Хиты того тела, что сейчас на листе. @param {Shot} s */
export const hpOf = (s) => hpIn(s.hero.state) || { cur: 0, temp: 0 };
const same = (/** @type {Shot} */ a, /** @type {Shot} */ b) => (a.hero.state?.form?.id || '') === (b.hero.state?.form?.id || '');
const paneOf = (/** @type {HTMLElement} */ app) => /** @type {HTMLElement} */ (app.querySelector('.sheet-pane'));

/** Цвет полосы хитов в её доле f: краски облика. @returns {(f: number) => string} */
function hpTone() {
  const cs = getComputedStyle(document.querySelector('.skin-on') || document.documentElement), [lo, hi] = ['--fx-hp-lo', '--fx-hp-hi'].map((n) => cs.getPropertyValue(n).split(',').map(Number));
  return (f) => `rgb(${lo.map((v, k) => Math.round(mix(v, hi[k], f)))})`;
}
/** Куски отбитой полосы. @typedef {{pts: [number, number][], x: number, y: number, vx: number, vy: number, a: number, w: number, c: string}} Chip */
/**
 * Расколоть полосу от x0 до x1. @param {{l: number, t: number, w: number, h: number}} b @param {number} x0 @param {number} x1 @param {number} force
 * @returns {Chip[]}
 */
function chips(b, x0, x1, force) {
  const tone = hpTone();
  /** @type {Chip[]} */
  const list = [], n = Math.max(2, Math.min(11, Math.round((x1 - x0) / 17))), top = b.t + 2, h = b.h - 4;
  let l = [x0, x0 + rnd(-3, 3)];
  for (let i = 1; i <= n; i++) {
    const at = mix(x0, x1, i / n), r = i === n ? [x1, x1] : [at + rnd(-8, 8), at + rnd(-8, 8)];
    const cx = (l[0] + l[1] + r[0] + r[1]) / 4, cy = top + h / 2, f = (cx - b.l) / b.w;
    const c = tone(f), m = rnd(-.3, .3) * h, A = [l[0] - cx, -h / 2], B = [r[0] - cx, -h / 2], C = [r[1] - cx, h / 2], D = [l[1] - cx, h / 2];
    // каждый кусок раскалывается наискось на два осколка разной величины
    for (const [up, pts] of /** @type {[boolean, any][]} */ ([[true, [A, B, [B[0] * .8, m]]], [false, [A, [B[0] * .8, m], C, D]]])) list.push({ pts, x: cx, y: cy, vx: rnd(-60, 60) + (i / n) * 90 * force, vy: rnd(-230, -80) * force * (up ? 1.2 : 1), a: 0, w: rnd(-9, 9), c });
    l = r;
  }
  return list;
}
/** Место заливки в полосе. @param {Stage} S @param {NonNullable<ReturnType<typeof hpHold>>} h */
const barAt = (S, h) => {
  const b = S.at(h.bar), f = S.at(h.fill);
  return { ...b, l: f.l, w: b.l + b.w - f.l };
};
/** Плеск: сколько ещё качается уровень. @param {number} s мс после удара @param {number} k */
const slosh = (s, k) => Math.exp(-s / 190) * Math.sin(s / 42) * k;

/** Реакция, что погасила часть урона и у которой есть своя сцена (parts/, GUARDS). @param {any[]} cmds */
const guardOf = (cmds) => cmds.findLast((c) => c.t === 'hp.damage' && c.dodge && PART_GUARDS[c.by])?.by || '';
/**
 * Реакция встаёт у полосы хитов раньше раны: рана начинается позже на ms и бьёт уже в неё. Часы у раны свои, она о защите не знает.
 * @param {Stage} S @param {import('./parts/index.js').Guard | undefined} make @param {NonNullable<ReturnType<typeof hpHold>>} h @param {string} [type] чем ранят
 */
function shield(S, make, h, type) {
  const G = make?.(S, { body: S.at(h.b), bar: S.at(h.bar), el: h.b, type }), late = G?.ms || 0; let hit = 70;
  return { ...S, get now() { return S.now - late; }, get live() { return S.live; }, at0: (/** @type {number} */ ms) => { hit = ms; }, when: (/** @type {number} */ ms, /** @type {() => void} */ f) => S.when(ms + late, f),
    run: (/** @type {(t: number, dt: number) => boolean | void} */ step) => S.run((t, dt) => { const more = t >= late ? step(t - late, dt) !== false : true; if (G && t < late + hit + G.end) { G.step(S.g, t, late + hit); return true; } return more; }) };
}
/** @type {Effect} */
export const hurt = {
  id: 'body.hurt',
  // реакция съела урон целиком («Песнь защиты»): раны нет, а защиту всё равно видно (k = 0)
  when: ({ a, b, cmds }) => { const x = hpOf(a).cur, y = hpOf(b).cur, by = guardOf(cmds), all = !!by && y === x && hpOf(a).temp === hpOf(b).temp; return same(a, b) && (y < x || all) && y > 0 ? { k: (x - y) / Math.max(1, b.sheet.hp?.max || x), type: woundType(cmds), by } : null; },
  pre: ({ app }) => hpLook(app),
  post: ({ app }, { k, type, by }, was) => {
    const h = hpHold(app, was);
    if (!h) return null;
    h.put(0);
    return { drop: () => h.put(1), go: () => {
      const S = shield(stage(app, { end: () => h.put(1) }), PART_GUARDS[by], h, type); if (!k) { h.put(1); S.run(() => false); return; }
      const g = S.g, b = barAt(S, h), force = .7 + Math.min(1, k * 2.2) * .6;
      const whole = S.at(h.fill).w / Math.max(.01, h.a.fill / 100), end = b.l + b.w - 6;
      const x0 = Math.min(end - 8, b.l + whole * h.z.fill / 100), x1 = Math.max(x0 + 9, Math.min(end, b.l + whole * h.a.fill / 100));
      if (type) {
        // чем ударило, известно: рана своя у каждого вида урона (wounds.js)
        const bits = (/** @type {any} */ { up = 1, size = 1, whole = false } = {}) => (whole
          ? [{ pts: [[-(x1 - x0) / 2, -b.h / 2 + 1], [(x1 - x0) / 2, -b.h / 2 + 1], [(x1 - x0) / 2 - 3, 0], [(x1 - x0) / 2, b.h / 2 - 1], [-(x1 - x0) / 2, b.h / 2 - 1], [-(x1 - x0) / 2 + 4, 1]], x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, c: '' }]
          : chips(b, x0, x1, force).flatMap((c) => (size < .8 ? [-1, 1] : [0]).map((s) => ({ ...c, pts: c.pts.map(([x, y]) => [x * size, y * size]), x: c.x + s * 4, vx: c.vx + s * rnd(20, 90), vy: c.vy * up * (s ? rnd(.6, 1.2) : 1) }))));
        const W = wound(S, type, { b, fill: S.at(h.fill), x0, x1, force, k, body: h.b, seal: h.seal, tone: hpTone(), chips: bits });
        let on = false;
        S.at0(W.hit);
        S.run((t, dt) => {
          if (t >= W.hit && !on) { on = true; if (!W.slow) h.put(1); W.strike(); }
          if (on) {
            const s = t - W.hit;
            if (W.slow) h.put(both(part(s, 0, W.slow))); // жизнь вытягивают: хиты убывают, пока тянут
            else h.seal?.style.setProperty('--hp-fill', `${Math.max(0, mix(h.a.fill, h.z.fill + slosh(s, 9 * force), out(part(s, 0, 150)))).toFixed(1)}%`);
          }
          W.step(t, dt);
          return t < W.ms || W.fx.busy;
        });
        return;
      }
      const CRACK = 70;
      /** @type {Chip[]} */
      let list = [];
      let hit = false;
      const line = Array.from({ length: 6 }, (_, i) => [x0 + (i && i < 5 ? rnd(-4, 4) : 0), b.t + b.h * i / 5]);
      S.run((t, dt) => {
        if (t < CRACK + 50) {
          // трещина там, куда пришёлся удар
          g.strokeStyle = '#fff1e2'; g.lineWidth = 2.2; g.beginPath();
          line.slice(0, 1 + Math.ceil(part(t, 0, CRACK) * 5)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        }
        if (t >= CRACK && !hit) {
          hit = true;
          h.put(1);
          list = chips(b, x0, x1, force);
          S.move(h.b, [{ transform: 'none' }, { transform: `translate(${-7 * force}px, ${3 * force}px)`, offset: .18 }, { transform: `translate(${3 * force}px, ${-1.5 * force}px)`, offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
          S.move(h.seal, [{ transform: 'scale(1)' }, { transform: `scale(${1 - .15 * force})`, offset: .2 }, { transform: `scale(${1 + .06 * force})`, offset: .55 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
          shove(S, { x: x0, y: b.t }, { push: 9 * force, far: 130, ms: 280, skip: (n) => n === h.b });
          for (let i = 0; i < 10 + 26 * k; i++) S.crumb(rnd(x0, x1), b.t + rnd(0, b.h), rnd(-120, 170) * force, rnd(-230, 10) * force, { ramp: RAMP.blood, r: rnd(.5, 1.5) });
        }
        if (hit) {
          const s = t - CRACK, f = h.z.fill + slosh(s, 9 * force);
          h.seal?.style.setProperty('--hp-fill', `${Math.max(0, mix(h.a.fill, f, out(part(s, 0, 150)))).toFixed(1)}%`);
          fallChips(g, list, dt, 1 - part(s, 480, 700));
        }
        return t < CRACK + 720;
      });
    } };
  },
};

/** @type {Effect} */
export const heal = {
  id: 'body.heal',
  when: ({ a, b }) => { const x = hpOf(a).cur, y = hpOf(b).cur; return same(a, b) && y > x && x > 0 ? { k: (y - x) / Math.max(1, b.sheet.hp?.max || y) } : null; },
  pre: ({ app }) => hpLook(app),
  post: ({ app }, _d, was) => {
    const h = hpHold(app, was);
    if (!h) return null;
    h.put(0);
    return { drop: () => h.put(1), go: () => {
      const S = stage(app, { end: () => h.put(1) }), g = S.g, b = barAt(S, h), s0 = S.at(h.seal);
      const whole = S.at(h.fill).w / Math.max(.01, h.a.fill / 100), X = (/** @type {number} */ f) => Math.min(b.l + b.w - 4, b.l + whole * f / 100);
      const BEAT = 260, RUN = 760;
      S.move(h.seal, [{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: .12 }, { transform: 'scale(1.2)', offset: .36 }, { transform: 'scale(.97)', offset: .62 }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' });
      let shed = 0;
      S.run((t, dt) => {
        const q = both(part(t, 90, BEAT + 120)), r = out(part(t, BEAT, RUN), 1.8), fl = mix(h.a.fill, h.z.fill, q) + slosh(Math.max(0, t - BEAT), t > BEAT ? 5 : 0);
        h.put(r);
        h.seal?.style.setProperty('--hp-fill', `${Math.min(100, fl).toFixed(1)}%`);
        S.light(s0.x, s0.y, 92, .5 * Math.sin(part(t, 60, 620) * Math.PI), '255, 196, 176');
        if (t > BEAT - 40 && t < RUN + 120) {
          // тепло бежит по полосе до нового края: впереди светлая волна
          const x = X(mix(h.a.fill, h.z.fill, r)), a = 1 - part(t, RUN - 60, RUN + 120), x0 = X(h.a.fill);
          const l = g.createLinearGradient(Math.min(x0, x - 60), 0, x, 0);
          l.addColorStop(0, 'rgba(255, 236, 220, 0)');
          l.addColorStop(1, `rgba(255, 240, 226, ${.75 * a})`);
          g.fillStyle = l;
          g.beginPath();
          g.moveTo(Math.min(x0, x - 60), b.t + 3); g.lineTo(x, b.t + 3); g.quadraticCurveTo(x + 6 * a, b.t + b.h / 2 + Math.sin(t / 30) * 2, x, b.t + b.h - 3); g.lineTo(Math.min(x0, x - 60), b.t + b.h - 3);
          g.fill();
          for (shed += dt * 46; shed >= 1; shed--) S.crumb(rnd(x0, x), b.t + b.h * .4, rnd(-14, 14), rnd(-70, -30), { ramp: RAMP.heal, fall: -60, r: rnd(.7, 1.9), life: rnd(.35, .75), len: 0 });
        }
        return t < RUN + 160;
      });
    } };
  },
};

/** @type {Effect} */
export const temp = {
  id: 'body.temp',
  when: ({ a, b, cmds, rules }) => same(a, b) && (hpOf(b).temp || 0) > (hpOf(a).temp || 0) && !cmds.some((c) => holdsLife(c, rules)),
  post: ({ app }) => {
    const b0 = seen(app, '.vit-hp'), num = /** @type {HTMLElement | null} */ (b0?.querySelector('.tile-v small') || null), bar = b0?.querySelector('.hp-bar');
    if (!b0 || !num || !bar) return null;
    const full = num.textContent || '', bare = full.replace(/\s*\+\d+$/, '');
    num.textContent = bare;
    const drop = () => { num.textContent = full; };
    return { drop, go: () => {
      const S = stage(app, { end: drop }), g = S.g, b = S.at(bar);
      num.textContent = full;
      const range = document.createRange(), txt = num.firstChild;
      let to = { x: S.at(num).l + S.at(num).w, y: S.at(num).y, w: 18 };
      if (txt?.nodeType === 3) { range.setStart(txt, bare.length); range.setEnd(txt, full.length); const r = range.getBoundingClientRect(), o = app.getBoundingClientRect(); to = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width }; }
      num.textContent = bare;
      const GROW = 420, SET = 560, IN = 820, N = 14;
      const tops = Array.from({ length: N + 1 }, () => rnd(2, 7)), bots = Array.from({ length: N + 1 }, () => rnd(1, 9));
      let set = false, done = false;
      S.run((t) => {
        if (t < IN) {
          const q = part(t, 0, GROW), sq = inn(part(t, SET, IN), 1.9);
          const L = mix(b.l - 2, to.x - to.w / 2, sq), R = mix(b.l + b.w * .84, to.x + to.w / 2, sq), T = mix(b.t - 1, to.y - 7, sq), B = mix(b.t + b.h + 1, to.y + 7, sq), rough = 1 - sq;
          // корка нарастает иглами слева направо и схватывается
          g.beginPath();
          const pt = (/** @type {number} */ i) => { const f = i / N, g1 = out(part(q, f * .72, f * .72 + .28)); return { x: mix(L, R, f), k: g1 }; };
          for (let i = 0; i <= N; i++) { const p = pt(i); if (i && !p.k) break; if (i) g.lineTo(p.x, mix((T + B) / 2, T - tops[i] * rough * (i % 2 ? 1 : .3), p.k)); else g.moveTo(p.x, T); }
          for (let i = N; i >= 0; i--) { const p = pt(i); if (p.k) g.lineTo(p.x, mix((T + B) / 2, B + bots[i] * rough * (i % 2 ? .4 : 1), p.k)); }
          g.closePath();
          const c = g.createLinearGradient(0, T, 0, B);
          c.addColorStop(0, 'rgba(236, 248, 255, .85)'); c.addColorStop(.5, 'rgba(160, 206, 242, .55)'); c.addColorStop(1, 'rgba(104, 158, 214, .8)');
          g.fillStyle = c; g.fill();
          g.strokeStyle = 'rgba(240, 250, 255, .9)'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.stroke();
        }
        if (t >= GROW + 60 && !set) { set = true; press(S, b0, .3); for (let i = 0; i < 16; i++) S.crumb(rnd(b.l, b.l + b.w * .84), b.t + rnd(0, b.h), rnd(-70, 70), rnd(-140, 0), { ramp: RAMP.ice, r: rnd(.4, 1.1), life: rnd(.25, .5) }); }
        if (t >= IN && !done) { done = true; num.textContent = full; S.move(num, [{ transform: 'scale(1)', color: '#eaf6ff' }, { transform: 'scale(1.18)', color: '#eaf6ff', offset: .3 }, { transform: 'scale(1)', color: '#bfe0fb', offset: .7 }, {}], { duration: 520, easing: 'ease-out' }); for (let i = 0; i < 10; i++) S.crumb(to.x, to.y, rnd(-90, 90), rnd(-120, 20), { ramp: RAMP.ice, r: rnd(.4, 1), life: rnd(.2, .4) }); }
        return t < IN + 520;
      });
    } };
  },
};

/** Круг света вокруг сердца: внутри картинка, снаружи ничего. @param {Stage} S @param {HTMLCanvasElement} cv @param {{l: number, t: number, w: number, h: number}} p @param {{x: number, y: number}} c @param {number} r @param {boolean} inside */
function iris(S, cv, p, c, r, inside) {
  const g = S.g;
  g.drawImage(cv, p.l, p.t, p.w, p.h);
  const soft = 26 + r * .28, m = g.createRadialGradient(c.x, c.y, Math.max(0, r - soft), c.x, c.y, Math.max(1, r));
  m.addColorStop(0, 'rgba(0, 0, 0, 1)');
  m.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.globalCompositeOperation = inside ? 'destination-in' : 'destination-out';
  g.fillStyle = m;
  g.fillRect(0, 0, S.w, S.h);
  g.globalCompositeOperation = 'source-over';
}

/** @type {Effect} */
export const zero = {
  id: 'body.zero',
  when: ({ a, b }) => same(a, b) && hpOf(a).cur > 0 && hpOf(b).cur <= 0,
  pre: ({ app }) => { const o = app.getBoundingClientRect(), r = seen(app, '.hp-bar')?.getBoundingClientRect(); return { s: shot(paneOf(app)), hp: hpLook(app), bar: r ? { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height } : null }; },
  post: ({ app }, _d, { s, hp, bar: b }) => {
    if (!s) return null;
    const off = cover(app, s);
    return { drop: off, go: () => {
      const S = stage(app, { end: off }), g = S.g, p = place(app, s), seal = seen(app, '.hp-seal');
      off();
      const c = seal ? S.at(seal) : { x: S.w - 60, y: 40 }, slab = seen(app, '.ft-down'), lay = S.hide(slab);
      const HIT = 70, FROM = 240, GONE = 1150, R = Math.hypot(S.w, S.h);
      /** @type {Chip[]} */
      let list = [];
      let hit = false, out0 = false;
      S.run((t, dt) => {
        const q = part(t, FROM, GONE);
        // два слабых удара: круг на миг подаётся обратно
        const beat = Math.sin(part(q, .42, .58) * Math.PI) * 26 + Math.sin(part(q, .7, .84) * Math.PI) * 15;
        const r = mix(R * 1.5, 0, out(q, 2.3)) + beat;
        if (t < GONE) {
          const kick = hit ? Math.exp(-(t - HIT) / 70) * Math.sin((t - HIT) / 13) * 9 : 0;
          g.save(); g.translate(kick, kick * .4); iris(S, s.canvas, p, c, r, true); g.restore();
          if (b && hit) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#1a1620'; g.fillRect(b.l + 2, b.t + 2, Math.max(0, c.x - b.l - 24), b.h); g.globalCompositeOperation = 'source-over'; }
          S.light(c.x, c.y, 60 + beat * 1.6, .32 * part(q, .3, .6) * (1 - part(q, .86, 1)), '255, 150, 132');
        }
        if (t >= HIT && !hit) {
          hit = true;
          if (b && hp) list = chips(b, b.l + 3, Math.max(b.l + 26, b.l + b.w * hp.fill / 100), 1.25);
          for (let i = 0; i < 34; i++) S.crumb(b ? rnd(b.l, b.l + b.w * .5) : c.x, b ? b.t + 8 : c.y, rnd(-190, 190), rnd(-280, 20), { ramp: RAMP.blood, r: rnd(.6, 1.7) });
        }
        if (hit) fallChips(g, list, dt, 1 - part(t, 760, 980));
        if (t >= GONE && !out0) {
          out0 = true;
          S.move(seal, [{ transform: 'scale(1.06)' }, { transform: 'scale(.94)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
          lay();
          if (slab) { S.move(slab, [{ transform: 'translateY(-26px) scale(1.04)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: .34, easing: 'ease-out' }, { transform: 'translateY(-3px)', offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.6, 0, 1, .6)' }); S.when(GONE + 140, () => shove(S, S.at(slab), { push: 9, far: 190, ms: 320, skip: (n) => n === slab })); }
        }
        return t < GONE + 480;
      });
    } };
  },
};

/** @type {Effect} */
export const rise = {
  id: 'body.rise',
  when: ({ a, b }) => same(a, b) && hpOf(a).cur <= 0 && hpOf(b).cur > 0,
  pre: ({ app }) => shot(paneOf(app)),
  post: ({ app }, _d, s) => {
    if (!s) return null;
    const off = cover(app, s);
    return { drop: off, go: () => {
      const S = stage(app, { end: off }), p = place(app, s), seal = seen(app, '.hp-seal'), c = seal ? S.at(seal) : { x: S.w - 60, y: 40 };
      const h = hpHold(app, { cur: 0, fill: 0 });
      off();
      h?.put(0);
      S.back(() => h?.put(1));
      const B1 = 160, B2 = 560, OPEN = 1180, R = Math.hypot(S.w, S.h);
      let n = 0;
      S.run((t) => {
        // первый удар зажёг само сердце, второй разнёс свет по листу
        const r = mix(0, 86, out(part(t, B1, B1 + 200))) - 14 * Math.sin(part(t, B1 + 200, B2) * Math.PI) + (R * 1.32 - 86) * mix(part(t, B2, OPEN), out(part(t, B2, OPEN)), .6);
        if (t < OPEN) iris(S, s.canvas, p, c, Math.max(0, r), false);
        h?.put(both(part(t, B1, B2 + 200)));
        S.light(c.x, c.y, 100 + r * .25, .5 * (Math.sin(part(t, B1, B1 + 320) * Math.PI) + Math.sin(part(t, B2, B2 + 420) * Math.PI)), '255, 200, 178');
        for (const at of [B1, B2]) if (t >= at && n === (at === B1 ? 0 : 1)) {
          n++;
          S.move(seal, [{ transform: 'scale(1)' }, { transform: `scale(${1.16 + .12 * n})`, offset: .25 }, { transform: 'scale(.96)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
          if (n === 2) shove(S, c, { push: 10, far: 420, ms: 380, speed: 2, skip: (x) => x.classList.contains('vit-hp') });
          for (let i = 0; i < 12 * n; i++) { const a = rnd(0, 6.28), v = rnd(60, 250); S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.heal, fall: 160, r: rnd(.6, 1.6) }); }
        }
        return t < OPEN + 200;
      });
    } };
  },
};
