// ОБЛИК ЗВЕРЯ ЗНАКОМ: у каждого зверя свой знак, своё дело и свой способ раздвинуть лист. Общее для всех зверей: guests.js.
// Алексей 2026-12-27: «все, что относится к… менянием обликов всевозможных, делаем вот в таком стиле… для каждого смены облика… свою».
//
// СЦЕНАРИИ
//  ПРИНЯЛ. Лист героя гаснет. Край портрета распускается ниткой, нитка рисует зверя, загораются звёзды. Он делает своё: волк воет, гиена
//    хихикает, паук спускается на нити. Потом бросается по листу, и лист героя расходится там, где он прошёл, от краёв бежит его свет:
//    хищник рвёт четырьмя полосами, тяжёлый пробивает лист каждым шагом, птица раздвигает крыльями, змея и ящер — волной, паук — сетью, рыба
//    поднимает прилив. Под ним уже лист зверя. Последним движением знак входит в портрет: теперь это он.
//  СНЯЛ. Знак выходит из портрета и встаёт посреди листа. Линия трескается и осыпается у каждого по-своему: перьями, песком, каплями, осколками,
//    листвой. С ней от знака расходится и лист зверя, под ним герой, каким он был.
// Последний кадр равен листу, каким его рисует приложение.

import { both, clamp, inn, mix, out, part, press, rnd, seen, stage } from './kit.js';
import { place } from './shot.js';
import { field, world } from './holds/world.js';
import { visit, weigh } from './parts/trace.js';
import { timed } from './parts/circle1-draw.js';
import { born, shed } from './star-sign.js';
import { guest, sizeOf } from './guests.js';
import { kinOf } from './star-kin.js';

/** @typedef {[number, number]} P */
/** Щель в прежнем листе: ломаная, открылась в миг T; z — во сколько раз шире обычной. @typedef {{p: P[], T: number, z?: number}} Hole */
/** @typedef {ReturnType<typeof guest>} Guest */

/** Чем зверь раздвигает лист. @param {Guest} Q @param {import('./holds/world.js').World} w @param {number} go @param {number} ms @param {{x: number, y: number}[]} ground @returns {Hole[]} */
function holes(Q, w, go, ms, ground) {
  const { view: v, k } = w, N = 14, at = (/** @type {number} */ q) => { const o = Q.pose(go + q * ms); return /** @type {P} */ ([o.x, o.y]); }, when = (/** @type {number} */ q) => go + q * ms, H = Q.Z.H, cut = Q.G.cut;
  const way = (/** @type {number} */ d) => Array.from({ length: N }, (_, i) => { const a = at(i / N), b = at((i + 1) / N), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * d, ny = (b[0] - a[0]) / L * d; return { p: /** @type {P[]} */ ([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]]), T: when(i / N) }; });
  // четыре когтя одной лапы: через весь лист, чуть веером, к концам сходят на нет
  if (cut === 'claw') {
    const a = at(0), b = at(.99), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, R = v.h * .43, cx = v.x, cy = v.t + v.h * .52;
    return [0, 1, 2, 3].flatMap((j) => { const on = [.86, 1, .97, .78][j], pt = (/** @type {number} */ q) => { const u = (q * 2 - 1) * R * on, n = (j - 1.5) * v.w * .15 * (1 + q * .3) + Math.sin(q * Math.PI) * 26 * k; return /** @type {P} */ ([cx + dx * u - dy * n, cy + dy * u + dx * n]); }; return Array.from({ length: N }, (_, i) => ({ p: [pt(i / N), pt((i + 1) / N)], T: go + j * 26 + inn(i / N, .8) * ms * .62, z: .35 + 2.1 * Math.sin((i + .6) / (N + .4) * Math.PI) })); });
  }
  // тяжёлый шаг: лист треснул лучами от ноги
  if (cut === 'step') return ground.flatMap((p, i) => { const T = go + ms * (i + 1) / ground.length, R = 74 * k * Q.body.heavy, y = p.y + H * .3; return Array.from({ length: 7 }, (_, j) => { let a = j / 7 * Math.PI * 2 + rnd(-.25, .25), l = 0; /** @type {P[]} */ const r = [[p.x, y]]; const L = R * rnd(.55, 1.15); while (l < L) { const d = L * rnd(.24, .4); a += rnd(-.42, .42); l += d; const [X, Y] = r[r.length - 1]; r.push([X + Math.cos(a) * d, Y + Math.sin(a) * d * .8]); } return r.slice(1).map((q, n) => ({ p: /** @type {P[]} */ ([r[n], q]), T: T + n * 26, z: 1.5 - n * .35 })); }).flat(); });
  // след лапы: подушка и четыре пальца, носком туда, куда бежит
  if (cut === 'paw') return Array.from({ length: 8 }, (_, i) => { const [x0, y0] = at(i / 8), [x1, y1] = at((i + 1) / 8), s = i % 2 ? 1 : -1, a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), n = Math.sin(a), z = clamp(H / 150, .75, 1.25) * k, o = (/** @type {number} */ u, /** @type {number} */ v) => /** @type {P} */ ([x0 + (c * u - n * (v + s * 15)) * z, y0 + H * .2 + (n * u + c * (v + s * 15)) * z]), T = when(i / 8); return [{ p: [o(-4, -3.5), o(-4, 3.5)], T, z: 1.9 }, ...[-9, -3.2, 3.2, 9].map((v, j) => ({ p: [o(j % 3 ? 10 : 6, v), o(j % 3 ? 12 : 8, v * 1.05)], T, z: .85 }))]; }).flat();
  if (cut === 'wing') return [-1, 1].flatMap((s) => Array.from({ length: 8 }, (_, i) => { const a = (/** @type {number} */ q) => /** @type {P} */ ([Q.x + s * q * v.w * .56, Q.y + H * .2 - Math.sin(q * 2.2) * v.h * .3 + q * q * v.h * .3]); return { p: [a(i / 8), a((i + 1) / 8)], T: go + i * 34 }; }));
  if (cut === 'web') return Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2 + .2, R = Math.max(v.w, v.h) * .62; return [0, 1, 2].map((j) => ({ p: /** @type {P[]} */ ([[Q.x + Math.cos(a) * R * j / 3, Q.y + Math.sin(a) * R * j / 3], [Q.x + Math.cos(a) * R * (j + 1) / 3, Q.y + Math.sin(a) * R * (j + 1) / 3]]), T: go + j * 90 + i * 12 })); }).flat();
  // укус: две дуги зубов сомкнулись поперёк листа, рвётся от середины к краям
  if (cut === 'bite') return [-1, 1].flatMap((s) => { const n = 16, y = v.t + v.h * .52, pt = (/** @type {number} */ i) => { const q = i / n * 2 - 1, tooth = i % 2 ? 1 : 0; return /** @type {P} */ ([v.x + q * v.w * .54, y + s * (v.h * .2 * (1 - q * q) + (tooth ? -1 : 1) * 22 * k * (1.25 - q * q * .6))]); }; return Array.from({ length: n }, (_, i) => ({ p: [pt(i), pt(i + 1)], T: go + ms * .12 + Math.abs(i + .5 - n / 2) * 20 + (s > 0 ? 40 : 0), z: 1.5 - Math.abs(i + .5 - n / 2) / n })); });
  if (cut === 'tide') return Array.from({ length: 7 }, (_, j) => ({ p: Array.from({ length: 13 }, (_n, i) => /** @type {P} */ ([v.l + v.w * (i / 12), v.t + v.h * (1.02 - j / 6) + Math.sin(i * 1.05 + j * 1.7) * 16 * k])), T: go + j * ms * .1 }));
  return way(0);
}
/** Лист разошёлся: сперва след виден целиком, потом края разбегаются; у края полоса света. @param {CanvasRenderingContext2D} g @param {Hole[]} l @param {number} t @param {{far: number, rgb: string, k: number, from: number, ms: number, r?: number}} o */
function open(g, l, t, { far, rgb, k, from, ms, r: r0 = 3 }) {
  const all = far * inn(part(t, from, from + ms), 1.8), now = l.filter((h) => t > h.T).map((h) => ({ h, r: (h.z || 1) * r0 * k * out(part(t - h.T, 0, 60 + r0 * 6)) + all })); if (!now.length) return;
  const line = (/** @type {number} */ d) => { for (const { h, r } of now) { g.lineWidth = (r + d * k * part(r, 0, 3)) * 2; g.beginPath(); h.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
  g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'source-atop';
  for (const [d, a] of [[13, .16], [7, .34]]) { g.strokeStyle = `rgba(${rgb}, ${a})`; line(d); } g.strokeStyle = 'rgba(252, 254, 255, .95)'; line(1.7);
  g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; line(0); g.globalCompositeOperation = 'source-over';
}

/** Ширина следа, пока лист ещё держится: лапа и нога пробивают насквозь, коготь режет. @type {Record<string, number>} */
const BITE = { wing: 4, coil: 9, dart: 5 };
/** Чем осыпается. @type {Record<string, {n: number, up: number, blow: number, m?: string, plume?: number}>} */
const FALL = {
  ash: { n: 150, up: 130, blow: 70, m: 'smoke' }, sand: { n: 190, up: 10, blow: 60, m: 'dust' }, jitter: { n: 120, up: 150, blow: 260 }, scatter: { n: 140, up: 90, blow: 190 }, feather: { n: 70, up: 60, blow: 110, plume: 6 },
  drop: { n: 130, up: 30, blow: 60 }, shard: { n: 100, up: 120, blow: 330 }, leaf: { n: 110, up: 80, blow: 140 }, thread: { n: 90, up: 20, blow: 40 },
};
const CARDS = '.ft-card[data-tile]';
/** Лист и мир на нём: прежний лист снимком снизу, поверх знаки и частицы. @param {HTMLElement} app @param {any} s @param {() => void} off */
function unroll(app, s, off) {
  const S = stage(app, { end: off }), p = place(app, s), pane = /** @type {HTMLElement} */ (seen(app, '.sheet-pane') || app), pic = seen(app, '.ch-pic') || pane;
  const box = field(S, pane), view = p.w < S.w - 40 ? { ...p, x: p.l + p.w / 2, y: p.t + p.h / 2 } : box, w = world(S, { view, els: /** @type {HTMLElement[]} */ ([...pane.querySelectorAll(CARDS)]), from: pic, me: /** @type {HTMLElement} */ (pic), c: { x: view.x, y: view.y } });
  // прежний лист лежит под частицами
  S.layer.prepend(S.cv);
  return { S, p, w, pic };
}
/** Прежний лист: его трясёт, и он гаснет; под прорехой новый лист светлый. @param {ReturnType<typeof unroll>} o @param {any} s */
function sheet({ S, p }, s) { const { g } = S; return (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ dark) => { if (x || y) g.drawImage(s.canvas, p.l, p.t, p.w, p.h); g.drawImage(s.canvas, p.l + x, p.t + y, p.w, p.h); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(9, 8, 18, ${dark})`; g.fillRect(p.l - 9, p.t - 9, p.w + 18, p.h + 18); g.restore(); }; }
/** Толчки для снимка: те же, что получают плитки. @param {ReturnType<typeof visit>} V */
function shakes(V) {
  /** @type {{T: number, ms: number, pow: number}[]} */ const l = [], { jump, roar } = V;
  V.jump = (T, c, pow = 1) => { l.push({ T, ms: 0, pow }); jump(T, c, pow); }; V.roar = (T, ms, pow, c) => { l.push({ T, ms, pow: pow ?? 1 }); roar(T, ms, pow, c); };
  return (/** @type {number} */ t) => l.reduce((a, e) => { const u = t - e.T; if (u < 0) return a; if (e.ms) { const q = part(u, 0, e.ms), z = Math.sin(q * Math.PI); return { x: a.x + Math.sin(u / 8.5) * 2 * e.pow * z, y: a.y }; } return { x: a.x, y: a.y + 7 * e.pow * weigh(u) }; }, { x: 0, y: 0 });
}
/** @param {ReturnType<typeof unroll>} o @param {(w: any) => {play: import('./holds/world.js').Play, before: (t: number) => void}} make */
function run(o, make) {
  /** @type {(t: number) => void} */ let before = () => {};
  const play = timed((/** @type {any} */ w) => { const m = make(w); before = m.before; return m.play; })(o.w), { S, w } = o;
  S.run((t) => { before(t); return t < play.ms; });
  // знаки рисуются на своих холстах, внутри их кадра
  let on = false;
  w.F.run(() => {
    if (!S.live) return false;
    if (!on) { on = true; play.begin?.(); }
    if (S.now < play.ms) play.step(S.now, 0);
    return S.now < play.ms;
  });
}

/** Облик принят. @param {HTMLElement} app @param {any} s снимок листа героя @param {string} id @param {() => void} off */
export function comeAs(app, s, id, off) {
  const o = unroll(app, s, off), { pic } = o, old = sheet(o, s); off();
  run(o, (/** @type {import('./holds/world.js').World} */ w) => {
    const V = visit(w), shake = shakes(V), { S, F, me, view: v, k } = w, K = /** @type {import('./star-kin.js').Kin} */ (kinOf(id)), size = sizeOf(w, K.big, clamp(Math.min(v.w * .72, v.h * .46), 180, 420)), CALL = 1330, side = me.x < v.x ? 1 : -1;
    const at = (/** @type {number} */ _W, /** @type {number} */ H) => ({ x: v.x, y: clamp(v.t + v.h * .46, v.t + H / 2 + 16, v.t + v.h - H / 2 - 10) }), to = { x: clamp(v.x + side * v.w * .3, v.l + 60, v.l + v.w - 60), y: v.t + v.h * .8 };
    const G0 = guest(w, id, { at, to, size, call: CALL, go: 0, n: 0 }).G, GO = CALL + G0.call + (G0.back ? 190 : 60), RUN = clamp(G0.go, 640, 900), HOME = GO + RUN, END = HOME + 520;
    const Q = guest(w, id, { at, to, size, call: CALL, go: GO, ms: RUN, small: .74, side }), /** @type {{x: number, y: number}[]} */ ground = []; Q.feel(V, ground);
    const last = Q.pose(HOME - 1), z1 = Math.min(1, Math.max(me.w, me.h) * .8 / Math.max(Q.Z.W, Q.Z.H));
    /** @param {number} t @returns {import('./star-sign.js').Pose} */
    const pose = (t) => { if (t < HOME) return Q.pose(t); const q = part(t, HOME, END), e = inn(q, 1.6), R = Q.G.run(1, t - GO); return { ...R, open: 0, turn: (last.turn || 0) * (1 - both(part(q, 0, .4))), sx: 1, sy: 1, x: mix(last.x, me.x, e) + side * Math.sin(q * Math.PI) * v.w * .1, y: mix(last.y, me.y, e) - Math.sin(q * Math.PI) * 40 * k, z: mix(last.z ?? 1, z1, e), a: 1 }; };
    if ((Q.G.hit || 0) > .8) V.jump(HOME, { x: to.x, y: to.y }, (Q.G.hit || 1) * Q.body.heavy);
    born(w, V, Q.Z, { T: 40, dt: 960, end: END, pose, trail: [GO + 30, END] });
    const l = holes(Q, w, GO, RUN, ground), far = Math.hypot(v.w, v.h) * .5, rgb = Q.K.rgb, OPEN = Q.G.cut === 'tide' ? GO + 260 : HOME - 130;
    // знак вошёл в портрет
    V.at(END, () => { press(S, pic, 1); shed(w, Q.Z, pose(END - 1), { n: 60, blow: 240, up: 90 }); }); V.show(END - 40, END + 520, (_, t) => { F.light(w.hi, me.x, me.y, 90 * k, .55 * (1 - part(t, END, END + 520)), rgb); });
    V.show(GO, HOME, (_, t) => { const q = Q.pose(t); if (Math.random() < .8) F.spark(q.x + rnd(-.4, .4) * Q.Z.W, q.y + rnd(-.3, .4) * Q.Z.H, rnd(-60, 60), rnd(-60, 60), 'ice', { life: rnd(.3, .7), fall: 60, ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]] }); });
    return { play: V.play(END + 540), before(t) { if (t > OPEN + 640) return; const q = shake(t); old(q.x, q.y, .62 * part(t, 0, 260)); open(S.g, l, t, { far, rgb, k, from: OPEN, ms: 620, r: BITE[Q.G.cut || ''] || 3 }); } };
  });
}

/** Облик снят. @param {HTMLElement} app @param {any} s снимок листа зверя @param {string} id @param {() => void} off */
export function leaveAs(app, s, id, off) {
  const o = unroll(app, s, off), old = sheet(o, s); off();
  run(o, (/** @type {import('./holds/world.js').World} */ w) => {
    const V = visit(w), shake = shakes(V), { S, F, me, view: v, k } = w, K = /** @type {import('./star-kin.js').Kin} */ (kinOf(id)), size = sizeOf(w, K.big, clamp(Math.min(v.w * .72, v.h * .46), 180, 420)), side = me.x < v.x ? 1 : -1;
    const Q = guest(w, id, { at: (_W, H) => ({ x: v.x, y: clamp(v.t + v.h * .46, v.t + H / 2 + 16, v.t + v.h - H / 2 - 10) }), to: { x: v.x + side * 80, y: v.t + v.h }, size, call: 1e6, go: 2e6, side }), { Z } = Q, f = FALL[Q.G.fall || 'scatter'], CAME = 560, CRACK = 900, BURST = 1560, END = 2360, z1 = Math.min(1, Math.max(me.w, me.h) * .8 / Math.max(Z.W, Z.H)), rgb = Q.K.rgb;
    /** @param {number} t @returns {import('./star-sign.js').Pose} */
    const pose = (t) => { const q = both(part(t, 60, CAME)), c = part(t, CRACK, BURST), j = c * c * 2.4 * k; return { x: mix(me.x, Q.x, q) + side * Math.sin(q * Math.PI) * v.w * .08 + rnd(-j, j), y: mix(me.y, Q.y, q) + rnd(-j, j) + (f.up < 40 ? 6 * c * k : 0), z: mix(z1, 1, q) * (1 + .04 * Math.sin(part(t, CAME, CRACK) * Math.PI)), a: part(t, 60, 200), crack: c, link: 1 - part(c, .2, .8), fill: 1 - .6 * c, eyes: Math.sin(part(t, CAME, CRACK + 120) * Math.PI) }; };
    V.push(me, 40, 420, (q) => ({ sx: -.06 * Math.sin(q * Math.PI), sy: -.06 * Math.sin(q * Math.PI), b: .5 * Math.sin(q * Math.PI) }));
    V.show(60, BURST, (_, t) => { const q = pose(t); F.light(w.lo, q.x, q.y, Math.max(Z.W, Z.H) * .7 * (q.z ?? 1), .2 * (q.a ?? 1), rgb); if (t < CAME) for (const b of [120, 60]) if (t - b > 60) { const g = pose(t - b); Z.draw(w.hi, { ...g, a: (g.a ?? 1) * (.3 - b / 700), fill: 0, link: 0, sky: 0 }); } Z.draw(w.hi, q); if (t > CRACK && Math.random() < .7) for (const [x, y] of Z.crumbs(2, q)) F.spark(x, y, rnd(-30, 30), rnd(-20, 40), 'ice', { life: rnd(.3, .6), fall: f.up > 100 ? -40 : 300, ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]] }); });
    const still = pose(CRACK - 200), pts = Z.crumbs(14, { ...still, x: Q.x, y: Q.y, z: 1 });
    V.at(BURST, () => {
      const q = { ...still, x: Q.x, y: Q.y, z: 1 }; shed(w, Z, q, f);
      if (f.m) for (const [x, y] of Z.crumbs(22, q)) F.puff(f.m, x, y, rnd(-20, 20), f.up > 100 ? rnd(-110, -30) : rnd(20, 90), 4 * k, rnd(14, 28) * k, rnd(.6, 1), { a: .4 });
      // часть света возвращается в портрет: герой снова здесь
      for (const [x, y] of Z.crumbs(26, q)) F.dot('s', x, y, rnd(-60, 60), rnd(-80, 40), { ramp: [[.5, '#ffffff'], [1, `rgb(${rgb})`]], r: rnd(1, 2.2) * k, life: .75, fall: 0, drag: 3, to: { x: me.x, y: me.y, k: 13 } });
    });
    if (f.plume) V.plumes(BURST + 20, f.plume, { x: Q.x, t: Q.y }, rgb);
    V.at(BURST + 560, () => press(S, o.pic, .8));
    /** @type {Hole[]} */ const l = pts.map(([x, y], i) => ({ p: [[x, y], [x + 1, y]], T: BURST - 30 + i * 9 })), far = Math.hypot(v.w, v.h) * .62;
    return { play: V.play(END), before(t) { if (t > BURST + 700) return; const q = shake(t); old(q.x, q.y, .56 * part(t, 0, 260)); open(S.g, l, t, { far, rgb, k, from: BURST + 60, ms: 620, r: 5 }); } };
  });
}
