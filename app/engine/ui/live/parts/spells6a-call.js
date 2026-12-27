// СЦЕНЫ «ЗАКЛИНАНИЯ 6 КРУГА, ПЕРВАЯ ПОЛОВИНА»: кто приходит на зов. Нежить не нарисована: видно, что она делает с листом (trace.js). Фея, зверь
// и исчадие приходят светящимся знаком (beast-calls.js). Пир героев.
// Сценарии: в шапке spells6a.js, рисунки: spells6a-lens.js.
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { sizeOf } from '../guests.js';
import { kinOf } from '../star-kin.js';
import { born, dusk, shed, sign } from '../star-sign.js';
import { called, herd } from './beast-calls.js';
import { often, timed, times } from './circle1-draw.js';
import { cards, dust, go, rest } from './spells3a-kit.js';
import { FIRE, SCORCH } from './redo2-lens.js';
import { seg } from './feats-kit.js';
import { ready } from './redo2-rolls.js';
import { visit } from './trace.js';
import { at, bake, chips, crowd, hash, hold, inside, lay, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { FOOD, LINEN, SHROOM, STRATA } from './spells6a-lens.js';

/** @typedef {import('../holds/world.js').World} World */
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

/** Призыв духа исчадия: лист под плиткой раскалился и треснул, снизу ударили дважды, и из жара нитка рисует того, кого позвали. @type {Scene} */
export const summonFiend = timed((w) => {
  const { S, F, lo, hi: g, k, me, view: v } = w, id = called(w, 'fiendish-spirit-demon')[0], A = Math.min(v.w * .8, 300 * k), BLOW = [260, 600], RISE = 600, HOT = '255, 120, 50', [cx, cy] = inside(w, me.x, me.y, 40, 40), guest = (/yugoloth/.test(id) ? yugoloth : /devil/.test(id) ? devil : demon)(w, id, RISE - 20), { V, GO } = guest;
  V.at(0, () => { ready(SCORCH, FIRE); press(S, me.el, .6); });
  BLOW.forEach((b, i) => { V.push(me, b, 420, (_, u) => ({ y: -(10 + 14 * i) * k * Math.sin(part(u, 0, 260) * Math.PI) + 4 * ring(u - 260, 90, 34) * (u > 260 ? 1 : 0), r: (i % 2 ? 3 : -3) * Math.sin(part(u, 0, 300) * Math.PI) })); V.wave(b, me, 7 + 7 * i, [me], 120); V.at(b, () => { spray(F, me.x, me.t + me.h, -Math.PI / 2, 1.3, 12 + 14 * i, (200 + 130 * i) * k, 'fire'); chips(F, me.x, me.t + me.h, 6 + 5 * i, 260 * k, ['#5b463c', '#2c211f', '#ff8a34'], 3.6 * k); }); });
  // трещины светятся, пока он здесь, и остывают, когда ушёл
  V.show(60, GO + 760, (_, t) => { const r = A * .5 * (.3 + .35 * part(t, BLOW[0], BLOW[0] + 160) + .35 * part(t, BLOW[1], BLOW[1] + 180)), heat = part(t, 60, 420) * mix(1, .72, both(part(t, RISE + 300, RISE + 900))) * (1 - both(part(t, GO, GO + 740))); if (heat <= .02) return; w.gaps(lo, () => put(lo, SCORCH, cx - A / 2, cy - A / 2, A, A, 1, { C: [A / 2, A / 2], RAD: r, HEAT: 1.2 * heat, S: 3, t: t / 1000 })); F.light(lo, cx, cy, A * .6, .4 * heat, HOT); if (often(.25 * heat)) F.spark(me.x + rnd(-.55, .55) * me.w, me.t + me.h * rnd(.2, 1), rnd(-20, 20), rnd(-120, -50) * k, 'fire', { fall: -20, life: rnd(.6, 1.1), drag: .7 }); });
  // из трещин рвётся огонь: коротко, дальше светит знак
  V.show(RISE - 40, RISE + 560, (_, t) => { const pw = hold(t, RISE - 40, RISE + 110, RISE + 220, RISE + 560), H1 = 88 * k, hw = Math.min(me.w * .42, 90 * k), W = hw * 2 + 70; put(g, FIRE, me.x - W / 2, me.t + me.h * .5 - H1 * 1.4, W, H1 * 1.4 + 20 * k, .9, { F: [W / 2, H1 * 1.4 + 6 * k, hw, H1], t: t / 1000 + 2, PW: .95 * pw, ICE: 0 }); });
  return V.play(guest.END, HOT);
});

/** Демон: клыкастый череп вцепился в плитку дважды, в ней остались горящие следы зубов. @param {World} w @param {string} id @param {number} from */
function demon(w, id, from) {
  const { F, lo, hi, k, me } = w, { V, L, END } = herd(w, [id], { from, dt: 860, ramp: 'fire', size: sizeOf(w, 1.15) * .88 }), { Q, go } = L[0], CALL = go - Q.G.call - 200, BITE = [CALL + 400, CALL + 900], X = [-.31, -.18, -.045, .068, .17, .31];
  BITE.forEach((b, i) => {
    V.push(me, b, 460, (_, u) => ({ y: (7 + 5 * i) * k * ring(u, 120, 42), sy: -(.09 + .06 * i) * ring(u, 120, 42), r: (i ? 2.4 : -1.6) * ring(u, 130, 46) }));
    V.at(b, () => { for (const x of X) { spray(F, Q.x + x * Q.Z.W, me.t + me.h * .3, -Math.PI / 2, 1.1, 4 + 3 * i, 230 * k, 'fire'); chips(F, Q.x + x * Q.Z.W, me.t + me.h * .3, 1 + i, 200 * k, ['#5b463c', '#ff8a34'], 3 * k); } });
  });
  // дырки от клыков: раскалены, стынут
  V.show(BITE[0], go + 900, (_, t) => V.on(me, t, () => { for (const [i, b] of BITE.entries()) { if (t < b) continue; const hot = Math.exp(-(t - b) / 520), a = 1 - both(part(t, go + 300, go + 900)); for (const [j, x] of X.entries()) { const px = Q.x + x * Q.Z.W * (1 + .08 * i) - me.x, py = -me.h * (.24 - .3 * i) + (j % 2 ? 4 : 0) * k; if (Math.abs(px) > me.w / 2 - 6 * k) continue; fang(hi, px, py, (3.4 + 1.2 * i) * k, (17 + 7 * i) * k * part(t, b, b + 60), a, hot); if (hot > .2) F.light(lo, me.x + px, me.y + py, 20 * k, .5 * hot, '255, 130, 70'); } } }));
  return { V, END: END + 260, GO: go };
}
/** След клыка: узкая прорезь, раскалена изнутри и стынет от краёв. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} h @param {number} a @param {number} hot */
function fang(g, x, y, r, h, a, hot) {
  if (h < 1 || a <= 0) return; g.save(); g.globalAlpha = a;
  for (const [z, c0, c1] of /** @type {[number, string, string][]} */ ([[2.4, `rgba(255, 90, 40, ${mix(.1, .34, hot)})`, 'rgba(255, 70, 30, 0)'], [1, `rgba(255, ${Math.round(mix(104, 200, hot))}, ${Math.round(mix(52, 110, hot))}, ${mix(.55, 1, hot)})`, `rgba(230, 60, 30, ${mix(.12, .5, hot)})`], [.42, `rgba(255, 246, 214, ${hot})`, 'rgba(255, 180, 90, 0)']])) {
    const R = r * z, d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, c0); d.addColorStop(1, c1); g.fillStyle = d; g.beginPath(); g.moveTo(x, y - R * .9); g.quadraticCurveTo(x + R * 1.3, y + h * .2, x, y + h + R * .6); g.quadraticCurveTo(x - R * 1.3, y + h * .2, x, y - R * .9); g.fill();
  }
  g.restore();
}

/** Дьявол: рогатая личина с бородой клином усмехнулась, откинулась и метнула пламя вниз по листу, плитка там вздрогнула и тлеет (других нет, значит в свою). @param {World} w @param {string} id @param {number} from */
function devil(w, id, from) {
  const { F, lo, hi, k, view: v } = w, { V, L, END } = herd(w, [id], { from, dt: 860, ramp: 'fire', size: sizeOf(w, 1.5) * .86 }), { Q, go } = L[0], CALL = go - Q.G.call - 40, OUT = CALL + 600, HIT = OUT + 300, one = once(), R = 120 * k;
  const p = V.all.filter((q) => q.y > Q.y + Q.Z.H * .55 && q.y < v.t + v.h - 20 * k).sort((a, b) => Math.abs(V.dist(a) - 260 * k) - Math.abs(V.dist(b) - 260 * k))[0] || w.me;
  const X0 = Q.x, Y0 = Q.y + Q.Z.H * .3, side = p.x < X0 ? -1 : 1, way = (/** @type {number} */ q) => ({ x: mix(X0, p.x, q) + side * Math.sin(q * Math.PI) * 26 * k, y: mix(Y0, p.y, q ** 1.25) });
  V.show(OUT - 170, OUT, (q) => { const o = Q.pose(OUT); F.light(hi, o.x, Y0, 46 * k * q, .9 * q, '255, 150, 60'); if (often(.9)) F.spark(o.x + rnd(-40, 40) * k, Y0 + rnd(-30, 40) * k, 0, 0, 'fire', { life: .2 }); });
  V.show(OUT, HIT, (_, t) => { const q = inn(part(t, OUT, HIT), 1.3), c = way(q), b = way(Math.max(0, q - .02)), a = Math.atan2(c.y - b.y, c.x - b.x) || Math.PI / 2; F.light(lo, c.x, c.y, 90 * k, .7, '255, 130, 50'); F.light(hi, c.x, c.y, 38 * k, 1, '255, 214, 140'); F.light(hi, c.x, c.y, 16 * k, 1, '255, 250, 226'); for (let i = 5; i--;) { const e = way(Math.max(0, q - rnd(0, .16))); F.puff('fire', e.x + rnd(-9, 9) * k, e.y + rnd(-9, 9) * k, -Math.cos(a) * rnd(20, 150) * k, -Math.sin(a) * rnd(20, 150) * k, rnd(8, 15) * k, rnd(16, 34) * k, rnd(.22, .45), { a: .7 }); } spray(F, c.x, c.y, a + Math.PI, .7, times(1.6), 260 * k, 'fire'); });
  // уходит росчерком: за ним стелется огонь
  V.show(go + 260, Q.end, (_, t) => { const b = Q.pose(t - 150), z = b.z ?? 1; for (let i = times(2.2); i--;) F.puff('fire', b.x + rnd(-.2, .2) * Q.Z.W * z, b.y + rnd(-.3, .1) * Q.Z.H * z, rnd(-20, 20) * k, -rnd(20, 70) * k, 8 * k, rnd(16, 34) * k * mix(.45, 1, z), rnd(.2, .4), { a: .5 }); });
  V.push(p, HIT, 620, (_, u) => ({ x: side * 9 * k * ring(u, 150, 46), y: 13 * k * ring(u, 140, 46), r: side * 3 * ring(u, 160, 50) })); V.wave(HIT, p, 15, [p], 150);
  V.show(HIT, go + 900, (_, t) => { one('hit', true, () => { spray(F, p.x, p.y, -Math.PI / 2, Math.PI, 40, 380 * k, 'fire'); smoke(F, 'fire', p.x, p.y, 0, Math.PI, 14, 210 * k, 26 * k, { a: .85 }); chips(F, p.x, p.y, 9, 260 * k, ['#5b463c', '#ff8a34'], 3.4 * k); }); const heat = part(t, HIT, HIT + 90) * (1 - both(part(t, HIT + 420, go + 900))); w.gaps(lo, () => put(lo, SCORCH, p.x - R, p.y - R, R * 2, R * 2, 1, { C: [R, R], RAD: R * .8 * out(part(t, HIT, HIT + 260)), HEAT: 1.2 * heat, S: 9, t: t / 1000 })); F.light(lo, p.x, p.y, R, .5 * heat, '255, 120, 50'); });
  return { V, END: Math.max(END + 260, go + 900), GO: go };
}

/** Юголот: личина пропала, а ухмылка ещё висит; щёлкнула и появилась на другой плитке, там удар когтями. @param {World} w @param {string} id @param {number} from */
function yugoloth(w, id, from) {
  const V = visit(w), { F, lo, hi, k, me, view: v } = w, K = /** @type {import('../star-kin.js').Kin} */ (kinOf(id)), size = sizeOf(w, K.big), o = { rgb: K.rgb, k: w.k * clamp(size / 260, .7, 1.1) }, Z = sign(K.sign, size, o), G = sign('trap-grin', size * .62, o), low = size * .2, one = once();
  const stand = (/** @type {Tile} */ p, /** @type {number} */ z) => ({ x: clamp(p.x, v.l + Z.W * z / 2 + 10, v.l + v.w - Z.W * z / 2 - 10), y: clamp(p.t - Z.H * z * .3, v.t + Z.H * z / 2 + 14, v.t + v.h - Z.H * z / 2 - 10), z });
  const seen = V.all.filter((p) => p.y > v.t + 60 * k && p.y < v.t + v.h - 20 * k), far = seen.filter((p) => V.dist(p) > 110 * k).sort((a, b) => V.dist(b) - V.dist(a)), one1 = far[0], two = far.filter((p) => one1 && V.dist(p, one1) > 110 * k)[0], stops = [one1, two].filter(Boolean);
  const T0 = from + 1150, OFF = T0 + 420, spots = [{ p: me, on: from + 180, off: OFF, ...stand(me, 1) }, ...stops.map((p, i) => ({ p, on: OFF + 250 + i * 700, off: OFF + 250 + i * 700 + 450, ...stand(p, .74) }))], END = spots[spots.length - 1].off;
  const calm = (/** @type {number} */ t, /** @type {typeof spots[0]} */ s) => ({ x: s.x, y: s.y + Math.sin(t / 240) * 1.6 * k, z: s.z });
  dusk(w, V, 0, END + 640, .5);
  born(w, V, Z, { T: from, dt: 860, end: OFF, pose: (t) => ({ ...calm(t, spots[0]), open: hold(t, T0, T0 + 240, OFF + 300, OFF + 400), eyes: hold(t, T0 - 100, T0 + 160, OFF - 60, OFF) }) });
  spots.forEach((s, i) => {
    const { on, off } = s;
    if (i) {
      V.show(on, off, (_, t) => { const q = part(t, on + 40, on + 170), c = calm(t, s); F.light(lo, c.x, c.y, Z.H * .6 * s.z, .25 * q, K.rgb); Z.draw(hi, { ...c, z: s.z * (1 + .16 * (1 - out(q))), a: q, open: hold(t, on, on + 90, on + 190, on + 240) * .9 + .5 * hold(t, on + 260, on + 360, off, off + 50), eyes: hold(t, on, on + 90, off - 80, off) }); });
      for (const m of [-1, 1]) V.step('claw', s.p, m * .3, 0, m * .12, on + 210, off - on + 260, { rgb: K.rgb, r: 1.1, deep: 1.3 }); V.wave(on + 210, s.p, 14, [s.p], 140); V.push(s.p, on + 210, 480, (_, u) => ({ y: 9 * k * ring(u, 130, 44), r: (i % 2 ? -3 : 3) * ring(u, 140, 46) }));
      V.at(on + 210, () => spray(F, s.p.x, s.p.y, -Math.PI / 2, 1.4, 18, 260 * k, 'psy'));
    }
    // личина осыпалась, ухмылка осталась, щёлкнула зубами и пропала
    V.at(off, () => shed(w, Z, { ...calm(off, s), open: .8 }, { n: 80, blow: 150, up: 40 }));
    V.show(off, off + 250, (_, t) => { const u = part(t, off + 150, off + 240), c = calm(t, s); G.draw(hi, { ...c, y: c.y + low * s.z, open: 1 - part(u, 0, .5), sy: 1 - .94 * inn(u, 1.6), a: 1 - part(u, .8, 1), link: 0, fill: 1.4 }); one('snap' + i, t > off + 215, () => { spray(F, c.x, c.y + low * s.z, 0, .25, 10, 260 * k, 'psy', { fall: 0 }); spray(F, c.x, c.y + low * s.z, Math.PI, .25, 10, 260 * k, 'psy', { fall: 0 }); }); });
  });
  // последний раз ухмыльнулся уже у «Призванных»
  const E = END + 250, c = V.goal?.p; if (c) V.show(E, E + 380, (_, t) => { const a = hold(t, E, E + 90, E + 250, E + 380); G.draw(hi, { x: c.x, y: c.t - 18 * k + 20 * k * inn(part(t, E + 220, E + 380)), z: .36, a, open: hold(t, E, E + 110, E + 200, E + 290), link: 0, sky: 0, fill: 1.4 }); }); V.enter(E + 330, 'psy');
  return { V, END: E + 640, GO: OFF };
}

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
