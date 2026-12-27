// СЦЕНЫ «ЗАКЛИНАНИЯ 8 И 9 КРУГА»: что случается с другим, когда меняют или рвут саму вещь. Разрыв реальности и его таблица, слово «смерть», клинок-щель,
// превращения, заточение. Сценарии: в шапке spells89.js, рисунки: spells89-lens2.js.
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { guest } from '../guests.js';
import { kinOf } from '../star-kin.js';
import { born, dusk } from '../star-sign.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, near, on, rest, tone } from './spells3a-kit.js';
import { ready } from './redo2-rolls.js';
import { chips, crowd, hold, inside, once, ring, spray, TAU } from './spells6a-kit.js';
import { drain } from './spells78-kit.js';
import { ease, lying, solid, split } from './spells89-kit.js';
import { FUR, JEWEL, MATTER, RIP, WORLDS } from './spells89-lens2.js';
import { skin } from './spells89-self.js';
import { visit } from './trace.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */
/** @typedef {CanvasRenderingContext2D} G */

/** Четыре мира таблицы: их цвет и чем они дышат. */
const REALM = [{ rgb: '226, 120, 200', m: 'psy', c: 'psy' }, { rgb: '170, 140, 255', m: 'psy', c: 'mana' }, { rgb: '110, 236, 236', m: 'fog', c: 'ice' }, { rgb: '150, 200, 255', m: 'fog', c: 'ice' }];

/** @type {Scene} */
export const realityBreak = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, ms = 3600, p0 = solid(w, 150 * k), some = [p0, ...near(w, p0, 5).filter((_, i) => i % 2 === 0)].slice(0, 4), tw = some.map((p) => twin(w, p)), cut = some.map((p, i) => split(p, Math.max(3, Math.round(p.w / 46)), 2, i + 2)), CRACK = 260, OPEN = [620, 1180], TURN = [1500, 2100], SHUT = [2700, 3300], one = once();
  return { ms, begin() { ready(WORLDS); press(S, me.el, .6); tw.forEach((x) => x.take()); for (const p of cards(w)) if (!some.some((s) => s.el === p.el)) { const d = Math.hypot(p.x - p0.x, p.y - p0.y), T = OPEN[0] + d * .5; go(w, p, T, T + 520, (t) => { const z = ring(t - T, 150, 42); return { x: (p.x - p0.x) / d * 9 * k * z, r: 2.4 * z }; }, 30); } }, step(t, o) {
    const op = out(part(t, OPEN[0], OPEN[1]), 2.4) * (1 - inn(part(t, SHUT[0], SHUT[1]), 1.8)), turn = ease(t, TURN[0], TURN[1]), glow = hold(t, OPEN[0], OPEN[1], SHUT[0], SHUT[1] + 120);
    some.forEach((p, i) => { if (!tw[i].away) return; const other = tw[(i + 1 + (turn > .5 ? 1 : 0)) % some.length].pic || tw[i].pic, sh = Math.sin(t / 9 + i) * 1.6 * hold(t, 60, 200, OPEN[0], OPEN[0] + 80);
      if (op > .01) { const W = p.w + 30 * k * op, H = p.h + 30 * k * op; put(g, WORLDS, p.x - W / 2, p.y - H / 2, W, H, 1.1, { B: [W / 2, H / 2, p.w / 2, p.h / 2], W: [0, 1, 2, 3].map((n) => (n === i % 4 ? 1 : 0)), SPL: 0, t: t / 1000 + i * 2, AL: Math.min(1, op * 1.4), WIDE: 9 * k * op }); }
      F.light(lo, p.x, p.y, p.w * .85, .5 * glow, REALM[i % 4].rgb);
      const c = { x: p.x + sh, y: p.y }, swap = (/** @type {import('./spells89-kit.js').Shard} */ s) => s.b > .42 && op > .25, f = (/** @type {import('./spells89-kit.js').Shard} */ s) => { const e = op * (.65 + .7 * s.a), d = Math.hypot(s.x, s.y) || 1, fl = Math.sin(t / 420 + s.c * 9) * 2.2 * k * op; return [s.x / d * 17 * k * e + (s.b - .5) * 18 * k * e, s.y / d * 20 * k * e + fl + (s.c - .5) * 10 * k * e, (s.c - .5) * .7 * e + (s.a - .5) * 1.5 * Math.sin(turn * Math.PI) * op, 1 - .1 * e, 1, (s.a - .5) * 34 * op, (s.b - .5) * 16 * op]; };
      cut[i].draw(g, c, tw[i].pic, (s) => (swap(s) ? null : f(s)), undefined, .7 * op); if (op > .25) cut[i].draw(g, c, other, (s) => (swap(s) ? f(s) : null), undefined, .7 * op);
      const cr = part(t, CRACK + i * 60, OPEN[0]); if (op < .1) { const heal = 1 - part(t, SHUT[1], SHUT[1] + 160); cut[i].lines(g, c, t < OPEN[1] ? cr : 1, `rgba(${REALM[i % 4].rgb}, ${(.5 * heal).toFixed(2)})`, 3.4 * k); cut[i].lines(g, c, t < OPEN[1] ? cr : 1, `rgba(255, 255, 255, ${(.95 * heal).toFixed(2)})`, 1.1 * k); }
      if (op > .3 && often(.4)) F.puff(REALM[i % 4].m, p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, rnd(-20, 20), rnd(-50, -14), 5 * k, rnd(12, 20) * k, .7, { a: .35 });
      one('c' + i, t >= CRACK + i * 60, () => chips(F, p.x, p.y, 5, 150 * k, ['#ffffff', '#b9b0d8', ''], 2.4 * k)); one('o' + i, t >= OPEN[0], () => { spray(F, p.x, p.y, 0, Math.PI, 16, 320 * k, 'mana'); chips(F, p.x, p.y, 9, 300 * k, ['#efeaff', '#8f86b8', ''], 3.6 * k); }); one('e' + i, t >= SHUT[1] + 160, () => { tw[i].put(.7); spray(F, p.x, p.y, 0, Math.PI, 9, 140 * k, 'mana', { fall: 0 }); }); });
    one('shut', t >= SHUT[1], () => shove(S, p0, { push: 8, far: 180 * k, list: rest(w, ...some) })); drain(w, o, p0.x, p0.y, p0.w * .6, p0.h * .8, '#c79bff', 3);
  } };
});

/** @type {Way} */
export const realityRoll = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, END = 3300, tot = w.opts?.total ?? 7, n = tot <= 2 ? 0 : tot <= 5 ? 1 : tot <= 8 ? 2 : 3, R = REALM[n], one = once(), RUN = [260, 1240], TAKE = [1240, 1560], ACT = 1620, OFF = [2820, 3220], tw = twin(w, me), side = cards(w).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 6);
  /** @param {number} t @returns {Pose} */
  const pose = (t) => { const u = part(t, ACT, OFF[0]), z = hold(t, ACT, ACT + 160, OFF[0] - 200, OFF[0]); if (n === 0) return { x: Math.sin(t / 210) * 9 * k * z, r: Math.sin(t / 260) * 5 * z, sx: 1 + .04 * Math.sin(t / 170) * z, sy: 1 - .08 * Math.sin(t / 170) * z }; if (n === 1) return { x: Math.sin(t / 12) * 2.4 * k * z, y: Math.cos(t / 10) * 1.6 * k * z }; if (n === 2) { const a = Math.sin(part(u, 0, .5) * Math.PI); return { sx: 1 - .96 * a, sy: 1 - .96 * a, r: 300 * both(part(u, 0, .25)) * (u < .25 ? 1 : 0) }; } return { x: Math.sin(t / 9) * 1.4 * k * z, sx: 1 - .05 * z, sy: 1 - .06 * z }; };
  return { ms: END, begin() { ready(WORLDS); press(S, me.el, .5); go(w, me, ACT, OFF[0], pose, 110); side.forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, dx = (p.x - me.x) / d, dy = (p.y - me.y) / d, s = n === 2 ? -1 : 1; go(w, p, ACT, OFF[1], (t) => { const z = hold(t, ACT, ACT + 200, OFF[0] - 100, OFF[1]); return { x: s * dx * 12 * k * z, y: s * dy * 9 * k * z, r: (i % 2 ? 3 : -3) * z }; }, 40); if (n === 3) tone(w, p, ACT, OFF[1], 'brightness(1.1) saturate(.4) hue-rotate(-14deg)', .3, .7); }); }, step(t) {
    // четыре мира рядом; свет перебегает с одного на другой всё медленнее и встаёт на выпавшем
    const u = out(part(t, RUN[0], RUN[1]), 2), pos = u * (12 + n), cur = t < RUN[1] ? Math.floor(pos) % 4 : n, one_ = ease(t, TAKE[0], TAKE[1]), W = [0, 1, 2, 3].map((i) => mix(i === cur ? 1 : .25, i === n ? 1 : 0, one_)), al = hold(t, 40, RUN[0], OFF[0], OFF[1]), P = pose(t), hide = n === 2 && t > ACT && t < OFF[0] ? P : {};
    one('tw', n === 1 && t >= ACT, () => tw.take()); if (n === 1 && tw.away) { const z = hold(t, ACT, ACT + 220, OFF[0], OFF[1] - 60); put(g, WORLDS, me.x - me.w / 2 - 20 * k, me.y - me.h / 2 - 20 * k, me.w + 40 * k, me.h + 40 * k, 1.2, { B: [me.w / 2 + 20 * k, me.h / 2 + 20 * k, me.w / 2, me.h / 2], W, SPL: 1 - one_, t: t / 1000, AL: al, WIDE: 8 * k * z }); RIFTS.draw(g, me, tw.pic, k, z, P); one('p1', t >= OFF[1], () => tw.put(.5)); } else skin(g, me, hide, WORLDS, { W, SPL: 1 - one_, t: t / 1000 * (n === 2 && t > ACT ? 1.6 : 1), AL: al, WIDE: n === 3 ? 3 * k * one_ : 0 }, 12, 1.3);
    F.light(lo, me.x, me.y, me.w * .9, .55 * al, REALM[t < RUN[1] ? cur : n].rgb); for (let i = 1; i <= 12 + n; i++) one('s' + i, t < RUN[1] && pos >= i, () => press(S, me.el, .08)); one('take', t >= TAKE[0], () => { press(S, me.el, .5); spray(F, me.x + (n - 1.5) * me.w / 4, me.y, 0, Math.PI, 22, 260 * k, R.c); });
    if (t > ACT && t < OFF[0]) { if (n === 0 && often(.8)) F.puff('psy', me.x + rnd(-.6, .6) * me.w, me.y + rnd(-.5, .5) * me.h, rnd(-30, 30), rnd(-60, -20), 7 * k, rnd(18, 30) * k, .8, { a: .5 }); if (n === 1 && often(.5)) spray(F, me.x + rnd(-.5, .5) * me.w, me.y, rnd(0, TAU), .4, 4, 280 * k, 'mana', { fall: 0, life: .25 }); if (n === 2) for (let i = times(2); i--;) { const a = rnd(0, TAU), r = rnd(50, 120) * k; F.spark(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r * .6, -Math.cos(a) * r * 2.4 - Math.sin(a) * r * 2, -Math.sin(a) * r * 1.5 + Math.cos(a) * r * 1.2, 'ice', { life: .36, fall: 0, drag: 0 }); } if (n === 3) { if (often(.8)) F.puff('fog', me.x + rnd(-.6, .6) * me.w, me.t + me.h, rnd(-46, 46), rnd(6, 26), 7 * k, rnd(18, 32) * k, .9, { a: .4 }); if (often(.6)) F.spark(me.x + rnd(-.8, .8) * me.w, me.y + rnd(-1, 1) * me.h, rnd(-12, 12), rnd(6, 30), 'ice', { life: .8, fall: 10, len: .002, r: 1.2 }); } }
    one('pop', n === 2 && t >= mix(ACT, OFF[0], .5), () => { press(S, me.el, 1); spray(F, me.x, me.y, 0, Math.PI, 30, 360 * k, 'ice', { fall: 0 }); shove(S, me, { push: 9, far: 160 * k, list: rest(w) }); });
  } };
});
/** Плитку рвёт разломами на три куска. */
const RIFTS = { /** @param {G} g @param {Tile} p @param {HTMLCanvasElement | undefined} pic @param {number} k @param {number} z @param {Pose} P */ draw(g, p, pic, k, z, P) { if (!pic) return; const X = [-.5, -.17, .2, .5]; for (let i = 0; i < 3; i++) on(g, p, { x: (P.x || 0) + (i - 1) * 13 * k * z, y: (P.y || 0) + (i === 1 ? -7 : 5) * k * z, r: (i - 1) * 4 * z }, () => { const a = X[i] * p.w, b = X[i + 1] * p.w, H = p.h / 2; g.beginPath(); g.moveTo(a + (i ? 7 : 0), -H); g.lineTo(b + (i < 2 ? 7 : 0), -H); if (i < 2) { g.lineTo(b - 5, -H * .2); g.lineTo(b + 5, H * .2); g.lineTo(b - 7, H); } else g.lineTo(b, H); g.lineTo(a - (i ? 7 : 0), H); if (i) { g.lineTo(a + 5, H * .2); g.lineTo(a - 5, -H * .2); } g.closePath(); g.clip(); g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h); }); } };

/** @type {Way} */
export const killWord = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 3900, p = solid(w, 190 * k), solo = p.el === me.el, SAY = 620, HIT = 860, OUT = [900, 1500], FALL = [1560, 1800], RISE = [3020, 3420], one = once(), tw = twin(w, p), side = rest(w, p), d = Math.hypot(p.x - me.x, p.y - me.y) || 1, s = p.x > v.x ? -1 : 1;
  return { ms: END, begin() {
    if (!solo) tw.take(); for (const e of side) S.move(e, [{ filter: 'none' }, { filter: 'brightness(.55) saturate(.5)', offset: .16 }, { filter: 'brightness(.55) saturate(.5)', offset: .72 }, { filter: 'none' }], { duration: END });
    go(w, me, 60, SAY + 520, (t) => { const u = ease(t, 60, SAY - 40) * (1 - part(t, SAY - 40, SAY + 30)), b = Math.max(0, ring(t - SAY, 150, 46)); return { sx: 1 - .08 * u + .08 * b, sy: 1 - .16 * u + .14 * b }; }, 50);
    near(w, p, 6).forEach((q) => { if (q.el === me.el) return; const D = Math.hypot(q.x - p.x, q.y - p.y); go(w, q, FALL[1], FALL[1] + 420, (t) => ({ y: 8 * k * Math.exp(-D / (150 * k)) * -Math.sin(part(t, FALL[1], FALL[1] + 300) * Math.PI) }), 24); });
  }, step(t) {
    // жизнь стекает сверху вниз и уходит в лист: выше границы плитка уже серая
    const e = part(t, OUT[0], OUT[1]), back = ease(t, RISE[0] - 260, RISE[0] + 200), gone = e * (1 - back), f = inn(part(t, FALL[0], FALL[1]), 2.4), u = out(part(t, RISE[0], RISE[1]), 2), q = f * (1 - u), P = { ...lying(p, q, s * 5), x: s * 6 * k * q }; if (t > FALL[1] && t < FALL[1] + 300) P.y = (P.y || 0) - 5 * k * Math.sin(part(t, FALL[1], FALL[1] + 200) * Math.PI);
    if (tw.away) { tw.draw(g, P); if (gone > 0) on(g, p, P, () => { const y = -p.h / 2 + p.h * 1.1 * gone; g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); g.clip(); g.fillStyle = 'rgba(20, 19, 24, .74)'; g.fillRect(-p.w / 2, -p.h / 2, p.w, y + p.h / 2); if (gone < 1) { const l = g.createLinearGradient(0, y - 10, 0, y + 5); l.addColorStop(0, 'rgba(255, 236, 200, 0)'); l.addColorStop(.7, 'rgba(255, 226, 176, .85)'); l.addColorStop(1, 'rgba(255, 210, 150, 0)'); g.fillStyle = l; g.fillRect(-p.w / 2, y - 10, p.w, 15); } }); }
    if (e > 0 && e < 1 && !solo) { const y = p.t + p.h * e; for (let i = times(2.6); i--;) F.dot('s', p.x + rnd(-.48, .48) * p.w, y, rnd(-6, 6), rnd(50, 130) * k, { ramp: [[.4, '#fff1cf'], [1, '#c98f4a']], r: rnd(.8, 1.8) * k, life: rnd(.3, .6), fall: 220 }); }
    F.light(g, me.x, me.y, 46 * k, .8 * ease(t, 120, SAY) * (1 - part(t, SAY, SAY + 160)), '214, 206, 240'); F.light(lo, p.x, p.y, p.w * .7, .35 * hold(t, HIT, OUT[0] + 100, OUT[1] - 200, OUT[1]), '255, 220, 160');
    one('say', t >= SAY, () => { for (let i = 18; i--;) F.puff('fog', me.x, me.y, (p.x - me.x) / d * rnd(100, 620) * k + rnd(-26, 26), (p.y - me.y) / d * rnd(100, 620) * k + rnd(-26, 26), 7 * k, rnd(14, 26) * k, rnd(.3, .6), { a: .35 }); });
    one('fall', t >= FALL[1], () => { dust(w, p.x, p.t + p.h + 4, p.w * .75, 30); chips(F, p.x, p.t + p.h, 8, 160 * k, ['#8a8494', '#3f3a48', ''], 3 * k); }); one('up', t >= RISE[0], () => { spray(F, p.x, p.t + p.h, -Math.PI / 2, 1.2, 18, 170 * k, 'gold', { fall: 40 }); }); one('end', t >= RISE[1] + 60, () => tw.put(.5));
  } };
});

/** @type {Scene} */
export const disasterBlade = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3500, p = solid(w, 170 * k), tw = twin(w, p), L = clamp(v.w * .5, 150, 250 * k), B = L * .2, OPEN = [160, 760], CUT = [1180, 1860], JOIN = [2760, 3240], one = once(), s = p.x >= me.x ? 1 : -1, [hx, hy] = inside(w, p.x - s * L * .25, p.y - 78 * k, L, L * .6), A = [.5, -.62].map((a) => a * s);
  /** Середина щели и её наклон. @param {number} t @returns {[number, number, number]} */
  const at = (t) => { const base = s > 0 ? 0 : Math.PI, hang = [hx, hy + Math.sin(t / 280) * 4 * k, base - s * .3], th = (/** @type {number} */ i, /** @type {number} */ q) => { const a = A[i], X = Math.cos(a), Y = Math.sin(a) * 1; return [p.x + s * X * mix(-.85, .75, q) * L * .62, p.y + s * Y * mix(-.85, .75, q) * L * .62, base + a]; }; const q0 = part(t, CUT[0] - 330, CUT[0] - 40), q1 = inn(part(t, CUT[0] - 40, CUT[0] + 130), 1.4), r0 = both(part(t, CUT[1] - 420, CUT[1] - 40)), r1 = inn(part(t, CUT[1] - 40, CUT[1] + 130), 1.4), h = both(part(t, CUT[1] + 330, CUT[1] + 860)); const a = th(0, q1), b = th(1, r1), m = hang.map((c, i) => mix(c, a[i], both(q0))), n = m.map((c, i) => mix(c, b[i], r0)); return /** @type {[number, number, number]} */ (n.map((c, i) => mix(c, hang[i], h))); };
  /** Четыре куска: по какую сторону от обоих разрезов. */
  const part4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  return { ms, begin() { ready(RIP); press(S, me.el, .5); }, step(t, o) {
    const pw = out(part(t, OPEN[0], OPEN[1]), 1.6), [X, Y, a] = at(t), [px, py, z] = o > 0 ? w.pull(X, Y, o) : [X, Y, 0], hit = Math.exp(-Math.abs(t - CUT[0] - 60) / 90) + Math.exp(-Math.abs(t - CUT[1] - 60) / 90); F.light(lo, px, py, L * .6, .42 * pw * (1 - z), '216, 90, 200');
    if (tw.away) { const c1 = out(part(t, CUT[0] + 40, CUT[0] + 260), 2) * (1 - inn(part(t, JOIN[0], JOIN[1]), 1.6)), c2 = out(part(t, CUT[1] + 40, CUT[1] + 260), 2) * (1 - inn(part(t, JOIN[0], JOIN[1]), 1.6)), L0 = p.w + p.h, D = 9 * k, fl = Math.sin(t / 230) * 1.4 * k;
      // в разрезах видна та же пустота
      A.forEach((q, i) => { const c = i ? c2 : c1; if (c > .01) { g.save(); g.translate(p.x, p.y); g.rotate(q + (s < 0 ? Math.PI : 0)); g.beginPath(); g.rect(-p.w * .62, -p.h, p.w * 1.24, p.h * 2); g.clip(); put(g, RIP, -p.w * .66, -B * .34 * c - 4 * k, p.w * 1.32, B * .68 * c + 8 * k, 1.4, { t: t / 1000, PW: c, HIT: .2, DR: [i * 3, 1] }); g.restore(); } });
      for (const [u, n] of part4) { const x = -Math.sin(A[0]) * u * D * c1 - Math.sin(A[1]) * n * D * c2, y = Math.cos(A[0]) * u * D * c1 + Math.cos(A[1]) * n * D * c2 + fl * u * c1; on(g, p, { x, y, r: (u * n) * 3 * c2 }, () => { for (const [ang, sd] of [[A[0], u], [A[1], n]]) { g.beginPath(); g.save(); g.rotate(ang); g.rect(-L0, sd > 0 ? -.4 : -L0, L0 * 2, L0 + .4); g.restore(); g.clip(); } if (tw.pic) g.drawImage(tw.pic, -p.w / 2, -p.h / 2, p.w, p.h); }); } }
    if (pw > .02 && z < 1) { g.save(); g.translate(px, py); g.rotate(a); g.scale((1 - z), (1 - z) * (s < 0 ? -1 : 1)); put(g, RIP, -L / 2, -B / 2, L * mix(.25, 1, pw), B, 1.5, { t: t / 1000, PW: pw, HIT: Math.min(1, hit), DR: [X * .012, Y * .012] }); g.restore(); if (often(.9)) { const u = rnd(-.4, .45); F.spark(px + Math.cos(a) * L * u, py + Math.sin(a) * L * u, rnd(-60, 60), rnd(-60, 60), 'psy', { life: rnd(.2, .5), fall: 0 }); } }
    CUT.forEach((T, i) => { one('t' + i, t >= T, () => { if (i === 0) tw.take(); }); one('c' + i, t >= T + 60, () => { shove(S, p, { push: 9 + 3 * i, far: 190 * k, list: rest(w, p) }); for (const m of [0, Math.PI]) spray(F, p.x, p.y, A[i] + m, .3, 22, 460 * k, 'psy', { fall: 60, ramp: [[.35, '#ffffff'], [1, '#d84fb4']] }); chips(F, p.x, p.y, 8, 260 * k, ['#f4e8ff', '#8a5f98', ''], 3.4 * k); }); });
    one('join', t >= JOIN[1], () => { tw.put(.7); spray(F, p.x, p.y, 0, Math.PI, 14, 170 * k, 'psy', { fall: 0 }); });
  } };
});

/** Какая шкура у зверя: 0 тигр, 1 леопард, 2 волк, 3 медведь, 4 лиса, 5 зебра. @param {string} id */
const pelt = (id) => (/tiger/.test(id) ? 0 : /panther|leopard|lion|hyena|cat/.test(id) ? 1 : /wolf|rat|badger|elephant|rhino|ape|shark|weasel/.test(id) ? 2 : /fox|jackal|deer|elk/.test(id) ? 4 : /horse|zebra|mule|pony/.test(id) ? 5 : 3);
/** @type {Scene} */
export const massPolymorph = timed((w) => {
  const { S, F, hi: g, k, view: v, me } = w, V = visit(w), size = clamp(me.w * .8, 92 * k, 142 * k), all = /** @type {Tile[]} */ ([]); for (const p of crowd(w, 14, 520)) if (all.length < 5 && all.every((x) => Math.hypot(x.x - p.x, x.y - p.y) > size * .78)) all.push(p); if (!all.length) all.push(me);
  const pick = [w.opts?.creature ?? []].flat().filter((id) => kinOf(id)), ids = ['tiger', 'wolf', 'panther', 'jackal', 'brown-bear', 'riding-horse'].filter((id) => kinOf(id)), END = 4000, SHAKE = 3080;
  dusk(w, V, 0, END, .34); V.at(0, () => { ready(FUR); press(S, me.el, .7); });
  all.forEach((p, i) => { const id = String(pick[i % Math.max(1, pick.length)] || ids[i % ids.length]), T = 160 + i * 170, G0 = T + 420, OFF = SHAKE + i * 60, Q = guest(w, id, { at: (_, H) => ({ x: clamp(p.x, v.l + size * .5, v.l + v.w - size * .5), y: clamp(p.t - H * .28, v.t + H / 2 + 4, v.t + v.h - H / 2 - 4) }), to: { x: p.x + (i % 2 ? -1 : 1), y: p.y }, size, call: T + 1500, go: 1e6, n: i, side: 1, still: i > 1 });
    const P = (/** @type {number} */ t) => { const a = Math.sin(part(t, T, T + 420) * Math.PI), z = Math.sin(part(t, OFF, OFF + 420) * Math.PI), br = hold(t, T + 420, T + 800, OFF - 100, OFF) * Math.sin(t / 210 + i); return { x: Math.sin(t / 15) * 4.4 * k * z, y: -7 * k * a, r: Math.sin(t / 17) * 7 * z + 1 * br, sx: 1 + .05 * a, sy: 1 + .12 * a + .025 * br }; };
    V.push(p, T, OFF + 460 - T, (_, u) => { const o = P(T + u); return { ...o, sx: (o.sx ?? 1) - 1, sy: (o.sy ?? 1) - 1 }; });
    V.show(T, OFF + 460, (_, t) => { const al = 1 - part(t, OFF + 240, OFF + 440); skin(g, p, P(t), FUR, { KIND: pelt(id), FR: mix(-1.3, 1.6, ease(t, T, T + 640)), RUF: .25 + 1.6 * Math.sin(part(t, OFF - 60, OFF + 420) * Math.PI), t: t / 1000 + i, AL: al }, 9, 1.4); if (t > OFF && t < OFF + 360) for (let j = times(2.4); j--;) F.dot('s', p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, rnd(-190, 190) * k, rnd(-150, 20) * k, { ramp: [[1, ['#e2893a', '#d8a85a', '#a9abb4', '#7a5230', '#e08a48', '#d8d4cc'][pelt(id)]]], r: rnd(.6, 1.2) * k, life: rnd(.5, .9), fall: 130, drag: 2.6, len: .03 }); });
    born(/** @type {World} */ ({ ...w, me: p }), V, Q.Z, { T: G0, dt: 620, end: OFF + 200, pose: (t) => { const o = Q.pose(t), e = inn(part(t, OFF - 120, OFF + 180), 1.7); return { ...o, y: mix(o.y, p.y, e), z: (o.z ?? 1) * mix(1, .14, e), a: (o.a ?? 1) * (1 - part(e, .6, 1)) }; } }); Q.feel(V); });
  return V.play(END, '190, 236, 150');
});

/** @type {Scene} */
export const truePolymorph = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = solid(w, 150 * k), solo = p.el === me.el, one = once(), SW = [240, 980, 1720, 2460], D = 420, BREAK = 3260, ms = 3600, cut = split(p, 6, 2, 9), RGB = ['255, 190, 120', '226, 230, 255', '255, 216, 110', '170, 236, 255'];
  /** Каждое вещество ведёт себя по своему весу. @param {number} t @returns {Pose} */
  const pose = (t) => { const w0 = Math.exp(-Math.max(0, t - SW[0] - D) / 240) * Math.sin(Math.max(0, t - SW[0] - D) / 60), up = hold(t, SW[0] + D, SW[1] + 120, SW[1] + 260, SW[1] + D), st = t < SW[1] + D ? 0 : t < SW[2] + 200 ? 1 : 1 - part(t, SW[2] + 200, SW[2] + D), land = Math.max(0, ring(t - SW[1] - D, 130, 44)), au = hold(t, SW[2] + 200, SW[2] + D, SW[3], SW[3] + 200), cold = hold(t, SW[3] + 200, SW[3] + D, BREAK - 60, BREAK), pop = Math.sin(part(t, BREAK, BREAK + 300) * Math.PI); return { x: Math.sin(t / 8) * 1.1 * cold * k, y: (-26 * up + 10 * st + 6 * land + 4 * au - 8 * pop) * k, r: 3.4 * w0 + 2 * Math.sin(t / 150) * up + 1.6 * au * Math.sin(t / 30) * Math.exp(-Math.max(0, t - SW[2] - D) / 260), sx: 1 + .03 * pop, sy: 1 - .08 * land + .05 * pop }; };
  return { ms, begin() { ready(MATTER); press(S, me.el, .5); if (!solo) go(w, p, 100, ms, pose, 170); near(w, p, 8).forEach((q) => { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; go(w, q, SW[1] + D, SW[1] + D + 460, (t) => { const u = Math.sin(part(t, SW[1] + D + d * .3, SW[1] + D + d * .3 + 280) * Math.PI) * Math.exp(-d / (170 * k)); return { y: -13 * k * u, r: (q.x > p.x ? 3 : -3) * u }; }, 26); }); }, step(t, o) {
    const i = SW.reduce((a, T, j) => (t >= T ? j : a), -1), fr = i < 0 ? 0 : mix(-1.5, 1.5, both(part(t, SW[i], SW[i] + D))), P = pose(t); if (i >= 0 && t < BREAK) { skin(g, p, P, MATTER, { K0: i - 1, K1: i, FR: fr, t: t / 1000 }); F.light(lo, p.x, p.y, p.w * .8, .4, RGB[i]); if (fr > -1.2 && fr < 1.2) for (let j = times(2.6); j--;) F.spark(p.x + fr * p.w / 2, p.y + rnd(-.5, .5) * p.h, rnd(-50, 50), rnd(-110, 20) * k, ['wood', 'steel', 'gold', 'ice'][i] === 'wood' ? 'leaf' : ['', 'steel', 'gold', 'ice'][i], { life: rnd(.25, .5) }); }
    if (i === 3) { const c = part(t, BREAK - 420, BREAK); if (c > 0 && t < BREAK) cut.lines(g, p, c, 'rgba(255, 255, 255, .95)', 1.3 * k, P); }
    if (t < SW[0] + D) for (let j = times(1.6); j--;) { const l = rnd(.3, .45), a = rnd(-.5, .5) * p.w; F.dot('s', me.x, me.y, (p.x + a - me.x) / l, (p.y - me.y) / l, { ramp: [[.4, '#ffffff'], [1, '#9be0a0']], r: rnd(.8, 1.7) * k, life: l, fall: 0, drag: 0, len: .012 }); }
    one('land', t >= SW[1] + D, () => { dust(w, p.x, p.t + p.h + 10 * k, p.w * .7, 26); chips(F, p.x, p.t + p.h, 12, 260 * k, ['#bdbabd', '#66646a', ''], 4 * k); }); one('gold', t >= SW[2] + D, () => spray(F, p.x, p.y, -Math.PI / 2, 1.5, 16, 200 * k, 'gold'));
    one('break', t >= BREAK, () => { for (const s of cut.all) for (let j = 3; j--;) F.shard(p.x + s.x + rnd(-8, 8), p.y + s.y + rnd(-6, 6), s.x * rnd(2, 5) + rnd(-60, 60), s.y * rnd(3, 7) + rnd(-160, 20) * k, rnd(2.4, 7) * k, ['#eafaff', '#86c6e8', '#ffffff'], { vz: rnd(80, 260), life: rnd(.5, .9) }); shove(S, p, { push: 9, far: 170 * k, list: rest(w, p) }); }); drain(w, o, p.x, p.y, p.w * .5, p.h * .5, '#a9ecb8', 3);
  } };
});

/** @type {Way} */
export const imprisonment = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 4100, p = solid(w, 170 * k), tw = twin(w, p), CO = [.62, .34, .95], RGB = '176, 110, 255', GROW = [140, 1080], SQ = [1300, 1860], s0 = 15 * k / p.w, one = once(), BACK = 3420, solo = p.el === me.el, dir = me.x >= p.x ? 1 : -1;
  // бусина падает, подпрыгивает дважды и катится к хозяину
  const x1 = p.x + dir * 6, floor = Math.min(p.t + p.h + 26 * k, v.t + v.h - 14), HOP = [2160, 2440, 2620], ROLL = [2620, 3180], top = p.y - 34 * k;
  /** @param {number} t @returns {[number, number, number]} */
  const bead = (t) => { const q = both(part(t, SQ[0], SQ[1])), up = [p.x, mix(p.y, top, q)]; if (t < SQ[1] + 60) return [up[0], up[1], 0]; const f = part(t, SQ[1] + 60, HOP[0]); if (f < 1) return [mix(p.x, x1, f), mix(top, floor, inn(f, 2)), f * 1.4]; const a = part(t, HOP[0], HOP[1]), b = part(t, HOP[1], HOP[2]); if (b < 1) return [x1 + dir * (18 * a + 10 * b) * k, floor - (a < 1 ? 26 * k * Math.sin(a * Math.PI) : 10 * k * Math.sin(b * Math.PI)), 1.4 + a * 2 + b]; const r = both(part(t, ROLL[0], ROLL[1])), X = x1 + dir * 28 * k; return [mix(X, me.x, r), mix(floor, me.y, r) - Math.sin(r * Math.PI) * 12 * k, 4.4 + r * dir * 9]; };
  return { ms: END, begin() { ready(JEWEL); press(S, me.el, .5); tw.take(); go(w, me, ROLL[1] - 40, ROLL[1] + 460, (t) => { const b = Math.max(0, ring(t - ROLL[1], 120, 44)); return { y: 5 * k * b, sx: 1 + .03 * b, sy: 1 - .08 * b }; }, 30); }, step(t) {
    const up = part(t, GROW[0], GROW[1]), q = inn(part(t, SQ[0], SQ[1]), 1.5), [X, Y, a] = bead(t), sx = mix(1, s0, q), sy = mix(1, 15 * k / p.h * .9, q), hot = Math.max(0, ring(t - SQ[1], 160, 60)), in_ = part(t, ROLL[1] - 90, ROLL[1]);
    if (t < SQ[0]) { const j = Math.sin(t / 10) * 2.6 * k * hold(t, 300, 420, 760, 1080); if (tw.pic && tw.away && t < BACK) tw.draw(g, { x: j }); } else if (t < ROLL[1] && tw.pic) { g.save(); g.translate(X, Y); g.rotate(a); g.scale(sx, sy); g.drawImage(tw.pic, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    if (t < ROLL[1] && up > 0) { const W = p.w + 16, H = p.h + 16, big = sx * W > 40; g.save(); g.globalAlpha = 1 - in_; g.translate(X, Y); g.rotate(a); g.scale(sx * (big ? 1 : 1.15), sy * (big ? 1 : 1.15)); put(g, JEWEL, -W / 2, -H / 2, W, H, big ? 1.5 : .6, { B: [W / 2, H / 2, p.w / 2 + 6, p.h / 2 + 6], UP: up, ROT: t / 2600 + a * .2, HOT: hot, CO, AL: 1 }); g.restore(); F.light(lo, X, Y, mix(p.w * .8, 40 * k, q), .55 * up, RGB); if (q > .8) F.light(g, X, Y, 20 * k, .55, RGB); }
    if (up > 0 && up < 1) for (let i = times(1.6); i--;) { const m = Math.random() < .5 ? -1 : 1; F.spark(p.x + m * p.w * .54, p.y + rnd(-.6, .6) * p.h, rnd(-60, 60), rnd(-90, 30), 'psy', { life: rnd(.25, .5) }); }
    one('lock', t >= GROW[1], () => { spray(F, p.x, p.y, 0, Math.PI, 26, 280 * k, 'psy', { fall: 0 }); shove(S, p, { push: 7, far: 150 * k, list: rest(w, p) }); }); one('h0', t >= HOP[0], () => { spray(F, X, floor, -Math.PI / 2, 1.2, 14, 210 * k, 'psy'); dust(w, X, floor, 22 * k, 7); }); one('h1', t >= HOP[1], () => { spray(F, X, floor, -Math.PI / 2, 1.2, 7, 120 * k, 'psy'); dust(w, X, floor, 14 * k, 4); });
    one('in', t >= ROLL[1], () => { spray(F, me.x, me.y, 0, Math.PI, 18, 170 * k, 'psy', { fall: 0 }); });
    // плитка возвращается на своё место: лист нужен целым
    if (t > ROLL[1] && tw.away) { const b = out(part(t, BACK, END - 160), 2); if (b > 0) tw.draw(g, { sx: mix(.86, 1, b), sy: mix(.7, 1, b), y: 9 * k * (1 - b) }, b); } one('back', t >= END - 150, () => tw.put(solo ? 0 : .4));
  } };
});
