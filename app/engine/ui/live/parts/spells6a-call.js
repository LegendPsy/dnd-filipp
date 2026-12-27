// СЦЕНЫ «ЗАКЛИНАНИЯ 6 КРУГА, ПЕРВАЯ ПОЛОВИНА»: кто приходит на зов. Нежить и исчадие не нарисованы: видно, что они делают с листом (trace.js). Фея и зверь
// приходят светящимся знаком (beast-calls.js). Пир героев.
// Сценарии: в шапке spells6a.js, рисунки: spells6a-lens.js.
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { called, herd } from './beast-calls.js';
import { often, timed, times } from './circle1-draw.js';
import { cards, dust, go, rest } from './spells3a-kit.js';
import { FIRE, SCORCH } from './redo2-lens.js';
import { seg } from './feats-kit.js';
import { ready } from './redo2-rolls.js';
import { visit } from './trace.js';
import { cuff } from './guests2.js';
import { at, bake, chips, crowd, hash, hold, inside, lay, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { FOOD, LINEN, SHROOM, STRATA } from './spells6a-lens.js';

/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
const EARTH = ['#6e4d30', '#38261a', '#a5825a'];
/** Каков мертвец на ходу: шаг мс, тяжесть, чем дышит. @type {Record<string, {dt: number, deep: number, m: string, rgb: string}>} */
const DEAD = { ghoul: { dt: 170, deep: .55, m: 'fog', rgb: '170, 226, 190' }, ghast: { dt: 170, deep: .7, m: 'poi', rgb: '178, 220, 120' }, wight: { dt: 250, deep: 1, m: 'fog', rgb: '150, 200, 255' }, mummy: { dt: 330, deep: 1.25, m: 'dust', rgb: '236, 208, 140' } };

/** @type {Way} */
export const createUndead = timed((w) => {
  const { S, F, lo, k, view: v, me } = w, V = visit(w), id = [w.opts?.creature].flat()[0] || 'ghoul', kin = DEAD[id] || DEAD.ghoul, side = crowd(w, 2, 260), graves = [me, ...side], one = once();
  // земля вспучивается, трижды бьют изнутри, пласт встал дыбом; из-под него выходят и уходят ко вкладке «Призванные»
  const T = graves.map((_, i) => 420 + i * 300), H = 24 * k, OUT = 760, lift = (/** @type {number} */ i, /** @type {number} */ t) => { const u = t - T[i], z = [0, 230, 460].reduce((s, d, j) => s + (u > d ? (.18 + .2 * j) * Math.exp(-(u - d) / 150) * Math.cos((u - d) / 70) : 0), 0), up = both(part(u, OUT - 120, OUT)) * (1 - inn(part(u, OUT + 520, OUT + 980), 1.6)); return H * (z * .8 + up); };
  let last = 0; graves.forEach((p, i) => { V.push(p, T[i], OUT + 1000, (_, u) => ({ y: -lift(i, T[i] + u), r: (i % 2 ? -1 : 1) * 8 * both(part(u, OUT - 120, OUT)) * (1 - inn(part(u, OUT + 520, OUT + 980), 1.6)) + Math.sin(u / 13) * .9 * (1 - part(u, 500, 800)) })); last = Math.max(last, V.leave('boot', T[i] + OUT + 260, { from: p, dt: kin.dt, deep: kin.deep, n: 3, rgb: kin.rgb, r: .9, m: kin.m, ramp: 'mana' })); for (const d of [0, 230, 460, OUT]) V.wave(T[i] + d, { x: p.x, y: p.t + p.h }, d === OUT ? 9 : 3 + d / 90, [p], 90); });
  V.at(0, () => { press(S, me.el, .6); ready(STRATA); });
  graves.forEach((p, i) => { for (const d of [0, 230, 460, OUT]) V.at(T[i] + d, () => { chips(F, p.x + rnd(-.3, .3) * p.w, p.t + p.h, d === OUT ? 16 : 6, (d === OUT ? 280 : 150) * k, EARTH, 3.6 * k); smoke(F, 'dust', p.x, p.t + p.h, -Math.PI / 2, 1.5, d === OUT ? 12 : 4, 150 * k, 20 * k); }); V.show(T[i], T[i] + OUT + 1000, (_, t) => { const h = lift(i, t); if (h > 2) { const x = p.x - p.w / 2; put(lo, STRATA, x, p.t + p.h - h - 4, p.w, h + 14, 1.1, { K: 0, S: i * 3 + 7, H: h + 11 }); } if (t > T[i] + OUT && often(.7)) F.puff(kin.m, p.x + rnd(-.4, .4) * p.w, p.t + p.h - h * .5, rnd(-50, 50), rnd(-50, -10), 7 * k, rnd(16, 28) * k, rnd(.6, 1), { a: .5 }); }); });
  // холодный туман стелется понизу
  V.show(0, last, (q) => { for (let i = times(.9 * w.f * Math.sin(q * Math.PI)); i--;) F.puff('fog', v.l + rnd(0, v.w), me.y + rnd(-.2, 1.4) * 90 * k, rnd(-60, 60), rnd(-8, 8), 10 * k, rnd(26, 44) * k, rnd(.8, 1.3), { a: .22, lo: true }); }); void one;
  const P = V.play(Math.max(last, 2900)); return P;
});

/** @type {Scene} */
export const summonFiend = timed((w) => {
  const { S, F, lo, hi: g, k, me, view: v } = w, V = visit(w), id = [w.opts?.creature].flat()[0] || 'fiendish-spirit-demon', kin = /devil/.test(id) ? 'devil' : /yugo/.test(id) ? 'yugoloth' : 'demon', A = Math.min(v.w * .8, 300 * k), BLOW = [420, 760, 1120], RISE = 1120, one = once(), RGB = '255, 120, 50', [cx, cy] = inside(w, me.x, me.y, 40, 40);
  // лист под плиткой раскаляется и трескается, трижды бьют снизу, на третий раз он вышел: огонь столбом, и на плитке горят следы
  V.at(0, () => { ready(SCORCH, FIRE); press(S, me.el, .6); });
  BLOW.forEach((b, i) => { V.push(me, b, 420, (_, u) => ({ y: -(9 + 11 * i) * k * Math.sin(part(u, 0, 260) * Math.PI) + 4 * ring(u - 260, 90, 34) * (u > 260 ? 1 : 0), r: (i % 2 ? 3 : -3) * Math.sin(part(u, 0, 300) * Math.PI) })); V.wave(b, me, 5 + 6 * i, [me], 120); V.at(b, () => { spray(F, me.x, me.t + me.h, -Math.PI / 2, 1.3, 12 + 14 * i, (200 + 130 * i) * k, 'fire'); chips(F, me.x, me.t + me.h, 6 + 5 * i, 260 * k, ['#5b463c', '#2c211f', '#ff8a34'], 3.6 * k); }); });
  V.show(60, 2900, (_, t) => { const r = A * .5 * (.25 + .3 * part(t, BLOW[0], BLOW[0] + 160) + .25 * part(t, BLOW[1], BLOW[1] + 160) + .2 * part(t, RISE, RISE + 200)), heat = part(t, 60, 420) * (1 - both(part(t, 1900, 2860))); if (heat > .02) w.gaps(lo, () => put(lo, SCORCH, cx - A / 2, cy - A / 2, A, A, 1, { C: [A / 2, A / 2], RAD: r, HEAT: 1.2 * heat, S: 3, t: t / 1000 })); F.light(lo, cx, cy, A * .6, .5 * heat, RGB); });
  V.show(RISE - 40, RISE + 760, (_, t) => { const pw = hold(t, RISE - 40, RISE + 120, RISE + 380, RISE + 760), H1 = 120 * k, hw = Math.min(me.w * .44, 100 * k), W = hw * 2 + 70; put(g, FIRE, me.x - W / 2, me.t + me.h * .5 - H1 * 1.4, W, H1 * 1.4 + 20 * k, 1.1, { F: [W / 2, H1 * 1.4 + 6 * k, hw, H1], t: t / 1000 + 2, PW: 1.1 * pw, ICE: 0 }); });
  const o = { rgb: RGB, m: 'fire', ramp: 'fire' }; let last = 0;
  if (kin === 'demon') { // демон: удар обеими лапами, рёв, и пошёл напролом
    V.slam('claw', RISE + 420, { rgb: RGB, ramp: 'fire', stay: 900 }); V.roar(RISE + 760, 620, 1.2); V.shout(RISE + 760, 420, me.x, me.t, 'fire'); last = V.leave('claw', RISE + 1460, { ...o, dt: 190, deep: 1.2, n: 3 });
  } else if (kin === 'devil') { // дьявол: вышел ровно, договор — четыре раскалённых звена защёлкнулись вокруг плитки, и он ушёл печатая шаг
    V.stand(RISE + 380, RISE + 1300, 1); for (const m of [-1, 1]) V.step('split', me, m * .3, 0, 0, RISE + 380, 900, { rgb: RGB, r: 1.1 });
    V.show(RISE + 560, RISE + 1500, (_, t) => { [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].forEach(([X, Y], i) => { const T = RISE + 560 + i * 130, q = inn(part(t, T, T + 130), 1.6) * (1 - part(t, RISE + 1360, RISE + 1500)); if (q <= 0) return; const x = me.x + X * me.w, y = me.y + Y * me.h; F.light(g, x, y, 30 * k, .7 * q, RGB); cuff(g, x, y, 13 * k, q, '#ff9a4a'); one(i, t >= T + 130, () => { spray(F, x, y, 0, Math.PI, 14, 220 * k, 'fire'); press(S, me.el, 0); }); }); }); last = V.leave('split', RISE + 1500, { ...o, dt: 250, deep: 1, n: 4 });
  } else { // юголот: шагнул и пропал, стоит уже на другой плитке, пропал снова
    const way = V.away(3), hops = [me, ...way]; hops.forEach((p, i) => { const T = RISE + 420 + i * 420; for (const m of [-1, 1]) V.step('claw', p, m * .32, 0, m * .1, T, 260, { rgb: '206, 150, 255', m: 'force' }); V.at(T + 300, () => { smoke(F, 'force', p.x, p.y, 0, Math.PI, 14, 170 * k, 28 * k, { a: .8 }); spray(F, p.x, p.y, 0, Math.PI, 12, 260 * k, 'psy', { fall: 0 }); }); last = T + 380; }); V.enter(last, 'psy'); last += 260;
  }
  return V.play(Math.max(last, 2800), RGB);
});

/** Призыв феи: круг грибов вырос вокруг плитки, замкнулся, и в нём нитка света рисует того, кого позвали. Ушёл, и грибы рассыпались спорами. @type {Scene} */
export const conjureFey = timed((w) => {
  const { S, F, lo, hi, k, me, view: v } = w, N = 13, SHUT = 700, one = once();
  const { V, L, END } = herd(w, called(w, 'dryad').slice(0, 1), { from: SHUT - 60, dt: 900, ramp: 'pink' }), GO = L[0].go;
  // гость стоит посреди круга; у плитки с краю листа круг шире, чтобы и плитка осталась внутри
  const wide = (/** @type {number} */ d) => Math.min(me.w * .5 + 20 * k + d, v.w * .47), rx = wide(Math.abs(L[0].Q.x - me.x) * .8), ry = me.h * .5 + 24 * k, cx = clamp(L[0].Q.x, v.l + rx + 16 * k, v.l + v.w - rx - 16 * k), cy = me.y + 4 * k;
  // грибы встают один за другим от нижнего края в обе стороны и сходятся наверху
  const ring1 = Array.from({ length: N }, (_, i) => { const u = i / N, a = Math.PI / 2 + u * TAU, far = Math.min(u, 1 - u) * 2; return { i, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, h: (19 + 11 * hash(i + 3)) * k, T: 40 + far * 420, off: GO + 60 + far * 340, K: [0, 2, 1, 2, 0][i % 5], S: 1 + i % 3, front: Math.sin(a) > -.1 }; }).sort((a, b) => a.y - b.y);
  /** @type {(HTMLCanvasElement | null)[]} */ let pics = [];
  V.at(0, () => { pics = ring1.map((m) => bake('shroom', SHROOM, 72, 72, { K: m.K, S: m.S })); press(S, me.el, .5); });
  V.push(me, SHUT - 80, 520, (_, u) => ({ y: 5 * k * ring(u, 110, 40), sy: -.07 * ring(u, 110, 40), b: .35 * Math.exp(-u / 200) }));
  V.show(40, GO + 760, (_, t) => {
    const glow = both(part(t, SHUT - 160, SHUT)) * (1 - both(part(t, GO, GO + 500))) * (.82 + .18 * Math.sin(t / 300)); F.light(lo, cx, cy, rx * 1.25, .5 * glow, '255, 176, 236');
    // свет обежал круг и замкнулся
    if (t > 420) { const q = both(part(t, 420, SHUT)); lo.save(); lo.globalAlpha = .85 * Math.max(glow, .7 * q * (1 - part(t, GO, GO + 300))); lo.lineCap = 'round'; for (const [W, c] of /** @type {[number, string][]} */ ([[9, 'rgba(236, 130, 220, .28)'], [2.2, 'rgba(255, 226, 250, .95)']])) { lo.lineWidth = W * k; lo.strokeStyle = c; lo.beginPath(); lo.ellipse(cx, cy, rx, ry, 0, Math.PI / 2 - Math.PI * q, Math.PI / 2 + Math.PI * q); lo.stroke(); } lo.restore(); }
    for (const [j, m] of ring1.entries()) {
      const u = t - m.T; if (u < 0 || t > m.off + 90) continue; const q = both(part(u, 0, 150)), z = q + .28 * ring(u - 150, 90, 38) * (u > 150 ? 1 : 0), gone = part(t, m.off, m.off + 90), sway = .05 * Math.sin(t / 260 + m.i) + .1 * ring(t - SHUT, 160, 50) * (t > SHUT ? 1 : 0), g = m.front ? hi : lo;
      at(g, m.x, m.y + 4 * k, sway, 1 + .5 * gone + .12 * (1 - z), Math.max(.02, z * (1 + .5 * gone)), () => { g.translate(0, -m.h * .9); lay(g, pics[j], m.h * 2, m.h * 2, 1 - gone); });
      one('up' + m.i, true, () => { chips(F, m.x, m.y, 4, 110 * k, EARTH, 2.6 * k); smoke(F, 'dust', m.x, m.y, -Math.PI / 2, 1.4, 2, 70 * k, 12 * k, { a: .45 }); });
      one('off' + m.i, t >= m.off, () => { spray(F, m.x, m.y - m.h, -Math.PI / 2, 1.5, 8, 170 * k, 'pink', { fall: 30, life: rnd(.4, .7) }); smoke(F, 'fey', m.x, m.y - m.h, -Math.PI / 2, 1.2, 2, 80 * k, 15 * k, { a: .4 }); });
      if (t > SHUT && t < m.off && often(.035)) F.spark(m.x + rnd(-.3, .3) * m.h, m.y - m.h * 1.3, rnd(-12, 12), rnd(-60, -24) * k, m.i % 2 ? 'pink' : 'heal', { fall: -14, life: rnd(.6, 1.1), drag: .6 });
    }
    one('shut', t >= SHUT, () => { spray(F, cx, cy, 0, Math.PI, 34, 330 * k, 'pink', { fall: 60 }); smoke(F, 'fey', cx, cy, 0, Math.PI, 8, 150 * k, 28 * k, { a: .5 }); shove(S, { x: cx, y: cy }, { push: 5, far: 170 * k, list: rest(w) }); });
  });
  return V.play(Math.max(END + 300, GO + 760));
});

/** @type {Way} */
export const heroesFeast = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 3900, TW = Math.min(v.w * .96, 380 * k), s = TW / 380, TH = 176 * s, [cx, cy] = inside(w, me.x, me.y + 6 * k, TW, TH + 60 * s), FALL = [100, 560], EAT = [2300, 2900], PULL1 = [3140, 3560], one = once(), top = cy - TH / 2;
  // что на столе: вид, место на скатерти (доли), ширина; дальние блюда ложатся первыми
  const all = [[6, -.4, -.3, 56], [4, -.16, -.32, 58], [6, .4, -.3, 56], [2, .17, -.3, 74], [5, .02, -.02, 62], [1, -.31, .08, 92], [0, .29, .1, 98], [3, .06, .2, 42], [3, -.08, .24, 40], [4, .45, .16, 54]].map(([K, x, y, W], i) => ({ K, i, x: cx + x * TW * .92, y: top + TH * (.46 + y * .9), W: W * s, H: W * s * [.8, .8, .8, 1.1, 1.25, 1.1, 1.2][K], T: 640 + i * 105 }));
  /** @type {(HTMLCanvasElement | null)[]} */ let pics = []; const near1 = [me, ...cards(w)].filter((p) => Math.abs(p.x - cx) < TW * .8 && Math.abs(p.y - cy) < 210 * k);
  return { ms: END, begin() { ready(LINEN, FIRE); pics = all.map((d) => bake('food', FOOD, 100, 100 * d.H / d.W, { K: d.K, TILT: d.K === 4 || d.K === 6 ? .3 : .6 })); press(S, me.el, .5);
    // наелись: тепло разошлось по плиткам, каждая расправила плечи
    for (const p of near1) { const T = EAT[1] + 480 + Math.hypot(p.x - me.x, p.y - me.y) * .6; if (T < END - 40) go(w, p, T, Math.min(END, T + 460), (t) => { const u = Math.sin(part(t, T, Math.min(END, T + 460)) * Math.PI); return { y: -4 * k * u, sx: 1 + .03 * u, sy: 1 + .07 * u }; }, 22); } }, step(t) {
    const f = both(seg(t, FALL)), off = inn(seg(t, PULL1), 1.8), land = ring(t - FALL[1], 90, 36) * (t > FALL[1] ? 1 : 0), Y = top - (1 - f) * 40 * k - off * (TH + 160 * k);
    if (f <= 0 || off >= 1) return; g.globalAlpha = Math.min(1, f * 3) * (1 - part(off, .7, 1)); g.save(); g.beginPath(); g.rect(v.l, v.t, v.w, v.h); g.clip(); put(g, LINEN, cx - TW / 2, Y, TW, TH * (1 - .04 * land), 1.1, { T0: .3 + .7 * f, t: 0 }); g.globalAlpha = 1;
    F.light(lo, cx, cy, TW * .7, .3 * f * (1 - off), '255, 204, 120');
    for (const d of all) {
      const u = part(t, d.T - 210, d.T); if (u <= 0) continue; const E = EAT[0] + d.i * 55, bites = d.K === 4 || d.K === 6 ? 0 : both(part(t, E, E + 260)), b = ring(t - d.T, 90, 36) * (t > d.T ? 1 : 0), stay = d.K === 4 || d.K === 6 ? 1 - inn(part(t, PULL1[0] - 260, PULL1[0]), 1.5) : 1 - bites, y = d.y - (1 - inn(u, 1.8)) * 120 * k, pic = pics[d.i]; if (stay <= .02) continue;
      // тень на скатерти держит предмет на столе
      const l = g.createRadialGradient(d.x + 5 * s, d.y + d.H * .3, 1, d.x + 5 * s, d.y + d.H * .3, d.W * .52); l.addColorStop(0, `rgba(60, 40, 30, ${.42 * u * stay})`); l.addColorStop(1, 'rgba(60, 40, 30, 0)'); g.save(); g.translate(0, (d.y + d.H * .3) * .66); g.scale(1, .34); g.fillStyle = l; g.fillRect(d.x - d.W, d.y + d.H * .3 - d.W, d.W * 2, d.W * 2); g.restore();
      at(g, d.x, y + d.H * .36, 0, (1 + .07 * b) * mix(.6, 1, stay), (1 - .1 * b) * mix(.6, 1, stay), () => { g.translate(0, -d.H * .36); lay(g, pic, d.W, d.H, Math.min(1, u * 3) * Math.min(1, stay * 2)); });
      if (d.K === 6 && t > d.T + 160) { const h = 26 * s * part(t, d.T + 160, d.T + 360) * stay, fy = y - d.H * .27; F.light(g, d.x, fy - h * .4, 46 * s, .55 * stay, '255, 190, 90'); if (h > 3) put(g, FIRE, d.x - h, fy - h * 1.5, h * 2, h * 1.8, 1.6, { F: [h, h * 1.55, h * .34, h], t: t / 1400 + d.i, PW: 1, ICE: 0 }); }
      if ((d.K === 1 || d.K === 0) && t > d.T && t < E && often(.13)) F.puff('fog', d.x + rnd(-.2, .2) * d.W, d.y - d.H * .2, rnd(-10, 10), rnd(-56, -26) * k, 5 * k, rnd(14, 24) * k, rnd(.7, 1.1), { a: .3, drag: .8 });
      one('d' + d.i, t >= d.T, () => { F.puff('dust', d.x, d.y + d.H * .3, -40, 0, 4, 12 * k, .3, { a: .4 }); }); one('e' + d.i, t >= E + 60 && d.K !== 4 && d.K !== 6, () => { chips(F, d.x, d.y, 9, 170 * k, [['#e9b868', '#8a4f1e', ''], ['#e0a050', '#8f2438', ''], ['#ffe08a', '#c99a3c', ''], ['#e2563a', '#fff0c8', ''], ['', '', ''], ['#7a3c8a', '#3c1648', '']][d.K], 3 * k); });
    }
    g.restore(); one('land', t >= FALL[1], () => { shove(S, { x: cx, y: cy }, { push: 6, far: 150 * k, list: rest(w) }); }); one('pull', t >= PULL1[0], () => { spray(F, cx, cy, -Math.PI / 2, 1, 34, 340 * k, 'gold', { fall: -20 }); dust(w, cx, top + TH, TW * .3, 10); }); void clamp; void out; void TAU;
  } };
});
