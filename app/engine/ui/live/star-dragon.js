// ДРАКОН ИЗ ЗВЁЗДНЫХ ЛИНИЙ: готовый рисунок «Звёздный облик: Дракон», который движется сам. Одобрен Алексеем 2026-12-27:
// «с дрейком вышло отлично». Других зверей так не показываем: они узнаются по следу (parts/trace.js).
//
// Рисунок (app/art/beasts/drake.webp) натянут на сетку, у сетки есть кости: челюсть, голова, крыло. Кость поворачивается, и рисунок
// гнётся вместе с ней, без швов. Точки ниже в точках самой картинки, 500 на 300.
import { part, clamp, mix, rnd, inn, both } from './kit.js';
import { often, times } from './parts/circle1-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Кость: p — сустав, t — конец, r — толщина того, что гнётся вместе с ней; soft — какая доля длины уходит на сгиб. @typedef {{p: P, t: P, r: number, soft: number}} Bone */

/** Где плечо: за него дракона ставят. Где пасть. */
const FOOT = /** @type {P} */ ([330, 200]), MOUTH = /** @type {P} */ ([456, 104]), BOX = [16, 4, 488, 206];
/** @type {Record<'jaw' | 'head' | 'wing', Bone>} */
const BONES = { jaw: { p: [404, 86], t: [446, 140], r: 26, soft: .3 }, head: { p: [352, 84], t: [482, 78], r: 80, soft: .5 }, wing: { p: [246, 104], t: [40, 60], r: 110, soft: .9 } };
/** Свет дракона по виду урона. @type {Record<string, string>} */
export const STAR = { fire: '255, 150, 70', cold: '170, 220, 255', elec: '130, 170, 255', acid: '196, 240, 90', poi: '130, 214, 120', gold: '255, 214, 130', gem: '214, 160, 255' };

/** @type {HTMLImageElement | undefined} */
let img;
/** Рисунок. Едет заранее, пока лист ещё никто не трогает: первая сцена его уже не ждёт. */
export function wakeDragon() {
  if (!img && typeof Image === 'function') { img = new Image(); img.src = new URL('../../../art/beasts/drake.webp', /** @type {any} */ (globalThis).ART_FROM || import.meta.url).href; img.decode?.().catch(() => {}); }
  return img;
}
if (typeof Image === 'function' && typeof document === 'object') setTimeout(wakeDragon, 900);
/** @type {Map<string, HTMLCanvasElement>} */
const DYED = new Map();
/** Линии нужного цвета. @param {HTMLImageElement} i @param {string} rgb */
function dyed(i, rgb) {
  const has = DYED.get(rgb); if (has) return has;
  const c = document.createElement('canvas'), g = /** @type {G} */ (c.getContext('2d'));
  c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, c.width, c.height);
  DYED.set(rgb, c); return c;
}

const NX = 16, NY = 11, ease = (/** @type {number} */ q) => { const v = clamp(q); return v * v * (3 - 2 * v); };
/** Сетка рисунка: узлы, доля каждой кости в узле, непустые клетки; звёзды — точки, где на рисунке что-то есть. @type {{pts: P[], w: number[][], cells: number[][], stars: P[]} | null} */
let NET = null;
/** @param {HTMLImageElement} i */
function net(i) {
  if (NET) return NET;
  const [x0, y0, x1, y1] = BOX, pts = /** @type {P[]} */ ([]), cells = [], stars = /** @type {P[]} */ ([]);
  for (let j = 0; j <= NY; j++) for (let n = 0; n <= NX; n++) pts.push([x0 + (x1 - x0) * n / NX, y0 + (y1 - y0) * j / NY]);
  const c = document.createElement('canvas'); c.width = NX * 4; c.height = NY * 4; const g = /** @type {G} */ (c.getContext('2d')); g.drawImage(i, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height); const a = g.getImageData(0, 0, c.width, c.height).data;
  for (let j = 0; j < NY; j++) for (let n = 0; n < NX; n++) { let on = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = a[((j * 4 + y) * c.width + n * 4 + x) * 4 + 3]; if (v > 6) on++; if (v > 90) stars.push([x0 + (n + (x + .5) / 4) * (x1 - x0) / NX, y0 + (j + (y + .5) / 4) * (y1 - y0) / NY]); } if (on) { const q = j * (NX + 1) + n; cells.push([q, q + 1, q + NX + 2], [q, q + NX + 2, q + NX + 1]); } }
  const w = Object.values(BONES).map(({ p, t, r, soft }) => { const dx = t[0] - p[0], dy = t[1] - p[1], L = Math.hypot(dx, dy); return pts.map(([x, y]) => { const u = ((x - p[0]) * dx + (y - p[1]) * dy) / L, v = Math.abs((x - p[0]) * dy - (y - p[1]) * dx) / L; return ease(u / (L * soft)) * (1 - ease((v - r * .7) / (r * .6))); }); });
  return (NET = { pts, w, cells, stars });
}
/** @type {HTMLCanvasElement | undefined} */
let pad;
/**
 * Нарисовать. x, y — куда встанет плечо; s — во сколько раз крупнее картинки; f = −1 — смотрит влево; a — видимость.
 * jaw — пасть закрыта (0) или раскрыта (1), head и wing — повороты в радианах.
 * @param {G} g @param {number} x @param {number} y @param {number} s @param {{rgb?: string, f?: number, a?: number, turn?: number, jaw?: number, head?: number, wing?: number, cut?: boolean}} [o] cut — вырезан в металле, а не светится
 */
export function starDragon(g, x, y, s, { rgb = STAR.fire, f = 1, a = 1, turn = 0, jaw = 0, head = 0, wing = 0, cut = false } = {}) {
  const i = wakeDragon(); if (!i?.complete || !i.naturalWidth || a <= 0) return;
  const { pts, w, cells } = net(i), dpr = Math.min(2, devicePixelRatio || 1), K = dpr * s, M = 34, W = Math.ceil((500 + M * 2) * K), H = Math.ceil((300 + M * 2) * K), bones = Object.values(BONES), bend = [-.42 * (1 - jaw), head, wing];
  const to = pts.map(([X, Y], n) => { let u = X, v = Y; bones.forEach(({ p }, j) => { const z = bend[j] * w[j][n]; if (Math.abs(z) < .002) return; const c = Math.cos(z), d = Math.sin(z), dx = u - p[0], dy = v - p[1]; u = p[0] + dx * c - dy * d; v = p[1] + dx * d + dy * c; }); return [(u + M) * K, (v + M) * K]; });
  pad ||= document.createElement('canvas'); if (pad.width < W) pad.width = W; if (pad.height < H) pad.height = H;
  const c = /** @type {G} */ (pad.getContext('2d')); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pad.width, pad.height);
  for (const src of cut ? [dyed(i, rgb), dyed(i, rgb)] : [dyed(i, rgb), dyed(i, '255, 255, 255')]) {
    c.globalAlpha = src === DYED.get('255, 255, 255') ? .45 : 1;
    for (const [p, q, r] of cells) {
      const [x0, y0] = pts[p], [x1, y1] = pts[q], [x2, y2] = pts[r], [X0, Y0] = to[p], [X1, Y1] = to[q], [X2, Y2] = to[r], D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), mx = (X0 + X1 + X2) / 3, my = (Y0 + Y1 + Y2) / 3;
      const A = ((X1 - X0) * (y2 - y0) - (X2 - X0) * (y1 - y0)) / D, B = ((Y1 - Y0) * (y2 - y0) - (Y2 - Y0) * (y1 - y0)) / D, C = ((X2 - X0) * (x1 - x0) - (X1 - X0) * (x2 - x0)) / D, E = ((Y2 - Y0) * (x1 - x0) - (Y1 - Y0) * (x2 - x0)) / D;
      c.save(); c.beginPath(); for (const [X, Y] of [[X0, Y0], [X1, Y1], [X2, Y2]]) { const l = Math.hypot(X - mx, Y - my) || 1; c.lineTo(X + (X - mx) / l * .9, Y + (Y - my) / l * .9); } c.closePath(); c.clip(); c.setTransform(A, B, C, E, X0 - A * x0 - C * y0, Y0 - B * x0 - E * y0); c.drawImage(src, 0, 0); c.restore();
    }
  }
  g.save(); g.translate(x, y); g.rotate(turn * f); g.scale(f, 1); g.globalAlpha *= a; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = cut ? 0 : 12 * dpr;
  g.drawImage(pad, 0, 0, W, H, -(FOOT[0] + M) * s, -(FOOT[1] + M) * s, W / K * s, H / K * s); g.restore();
}
/** Точка рисунка на листе (без изгиба костей). @param {P} p @param {number} x @param {number} y @param {number} s @param {number} [f] @param {number} [turn] @returns {P} */
const spot = ([px, py], x, y, s, f = 1, turn = 0) => { const a = (px - FOOT[0]) * s, b = (py - FOOT[1]) * s, c = Math.cos(turn), d = Math.sin(turn); return [x + f * (a * c - b * d), y + a * d + b * c]; };
/** Где пасть. @param {number} x @param {number} y @param {number} s @param {number} [f] @param {number} [turn] */
export const maw = (x, y, s, f, turn) => spot(MOUTH, x, y, s, f, turn);
/** Звёзды, из которых он собран: n мест на листе, каждый раз одни и те же. @param {number} n @param {number} x @param {number} y @param {number} s @param {number} [f] @returns {P[]} */
export function starsOf(n, x, y, s, f = 1) {
  const i = wakeDragon(), l = i?.complete && i.naturalWidth ? net(i).stars : /** @type {P[]} */ ([MOUTH, FOOT]);
  return Array.from({ length: n }, (_, j) => spot(l[Math.floor(j * l.length / n) % l.length], x, y, s, f));
}

/**
 * Дышит вслед кубикам: поднялся у руки, раскрыл пасть, струя держится за горстью, пока та катится; захлопнул и ушёл.
 * @param {import('../roll-fx/forms.js').Cast} c @param {{m: string, rgb?: string, mid: (l: any[]) => {x: number, y: number}, rnd: (a: number, b: number) => number}} o
 */
export function dragonBreath(c, { m, rgb = STAR[m] || STAR.fire, mid, rnd }) {
  const { S, dice, from } = c, p0 = mid(dice), f = p0.x < from.x - 30 ? -1 : 1, z = clamp(S.w * .0015, .56, .78), bx = clamp(from.x - f * 96 * z, 150 * z, S.w - 150 * z), by = Math.min(from.y - 8, S.h - 24), hot = m === 'fire' || m === 'elec';
  let end = -1; c.on.push((h) => { end = S.now; S.hop(h.x, h.y, 1.2); S.tray?.thud?.(.7); });
  S.run((t, dt) => {
    if (end < 0 && t > 3400) return false;
    const u = end < 0 ? 0 : S.now - end, up = 1 - (1 - part(t, 0, 240)) ** 2, off = part(u, 330, 760) ** 1.6; if (off >= 1) return false;
    const jaw = ease(part(t, 90, 260)) * (1 - ease(part(u, 260, 400))), p = mid(dice), shake = jaw * Math.sin(t / 10), y = by + (1 - up) * 190 * z + off * 260 * z, at = maw(bx, y, z, f), dx = p.x - at[0], dy = p.y - at[1], D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    S.light(S.lo, bx + f * 60 * z, y - 90 * z, 210 * z, .3 * up * (1 - off), rgb);
    starDragon(S.hi, bx + shake, y, z, { rgb, f, a: up * (1 - part(off, .5, 1)), turn: clamp(-Math.atan2(-dy, Math.abs(dx)) * .3, -.4, .2), jaw: jaw + .07 * shake, head: -.12 * jaw + .02 * shake, wing: .16 * Math.sin(t / 130) });
    if (jaw > .3) {
      S.light(S.lo, at[0], at[1], 110, .5 * jaw, rgb);
      for (let i = Math.ceil(170 * dt * jaw); i--;) { const b = a + rnd(-1, 1) * rnd(0, .28), life = rnd(.24, .42), v = D / life * 1.35; S.puff(m, at[0], at[1], Math.cos(b) * v, Math.sin(b) * v, 7, rnd(22, 44) * clamp(D / 260, .6, 1.2), life, { add: hot, lo: i % 3 === 0, drag: 1.4 }); }
      for (let i = Math.ceil(60 * dt * jaw); i--;) { const b = a + rnd(-.2, .2), v = rnd(500, 1000); S.spark(at[0], at[1], Math.cos(b) * v, Math.sin(b) * v, m, { life: rnd(.2, .45), fall: 90 }); }
    }
    return undefined;
  });
}

/**
 * Дракон встаёт на листе: искры стихии вылетают из плитки, каждая находит своё место, как звезда в созвездии; между ними натягиваются
 * линии, он взмахнул крылом, выдохнул в первый раз и нырнул туда, где теперь живёт (во вкладку «Призванные» или в свой портрет).
 * @param {import('./holds/world.js').World} w @param {ReturnType<typeof import('./parts/trace.js').visit>} V
 * @param {{m?: string, rgb?: string, T?: number, breath?: boolean, home?: boolean}} [o] home — уходит обратно в плитку @returns {number} когда всё
 */
export function dragonRise(w, V, { m = 'fire', rgb = STAR[m] || STAR.gold, T = 0, breath = true, home = false } = {}) {
  const { F, lo, hi: g, me, view: v, k } = w, pic = me.h > me.w * .6, // зовут прямо из портрета: созвездие встаёт под ним и потом уходит в него
    s = clamp(v.w * .0015, .44, .8), f = me.x > v.x ? -1 : 1, W = 250 * s, H = 105 * s, cx = clamp(me.x, v.l + W, v.l + v.w - W), above = me.t - v.t > H * 2 + 10, cy = above ? me.t - H - 8 * k : Math.min(v.t + v.h - H, me.t + me.h + H + 14 * k);
  const x = cx + f * 80 * s, y = cy + 95 * s, FLY = T + 260, LINES = T + 1000, WING = T + 1400, BLOW = T + 1850, GO = T + (breath ? 2560 : 2200), END = GO + 560, hot = m === 'fire' || m === 'elec', to = home || pic || !V.goal ? { x: me.x, y: me.y } : { x: V.goal.p.x, y: V.goal.p.y };
  /** @type {{x: number, y: number, x0: number, y0: number, T: number, r: number, c: number}[]} */ let sky = [];
  V.push(me, T, 420, (q) => ({ sx: -.04 * Math.sin(q * Math.PI), sy: -.1 * Math.sin(q * Math.PI), b: .5 * Math.sin(q * Math.PI) }));
  V.at(T + 240, () => { sky = starsOf(64, x, y, s, f).map(([X, Y], i) => ({ x: X, y: Y, x0: me.x + rnd(-.42, .42) * me.w, y0: me.t + rnd(.1, .8) * me.h, T: FLY + (i * 37 % 64) * 7, r: rnd(1.1, 2.6) * k, c: rnd(0, 7) })); V.wave(T + 260, me, 7, [me]); });
  V.show(FLY, LINES + 700, (_, t) => { for (const p of sky) { const q = 1 - (1 - part(t, p.T, p.T + 420)) ** 2.4, a = Math.min(1, q * 5) * (1 - part(t, LINES + 250, LINES + 700)) * (.75 + .25 * Math.sin(t / 90 + p.c)); if (a <= 0) continue; const X = mix(p.x0, p.x, q), Y = mix(p.y0, p.y, q) - Math.sin(q * Math.PI) * 30 * k; g.globalAlpha = a; F.light(g, X, Y, p.r * 5, .5 * a, rgb); g.fillStyle = '#fff'; g.beginPath(); g.arc(X, Y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1; });
  V.show(LINES, END, (_, t) => {
    const born = both(part(t, LINES, LINES + 420)), go = inn(part(t, GO, END), 1.7), z = mix(s, s * .12, go), jaw = breath ? both(part(t, BLOW - 160, BLOW)) * (1 - both(part(t, BLOW + 430, BLOW + 600))) : 0, X = mix(x, to.x, go), Y = mix(y, to.y, go) - Math.sin(part(t, GO, END) * Math.PI) * 40 * k, sh = jaw * Math.sin(t / 11);
    F.light(lo, X - f * 60 * z, Y - 90 * z, 250 * z, .32 * born, rgb);
    starDragon(g, X + sh, Y, z, { rgb, f, a: born * (1 - part(go, .8, 1)), turn: .5 * go, jaw: jaw + .06 * sh, head: -.14 * jaw + .06 * Math.sin(t / 300), wing: .05 * Math.sin(t / 260) + .42 * Math.sin(part(t, WING, WING + 420) * Math.PI * 2) + .3 * Math.sin(part(t, GO - 60, GO + 300) * Math.PI) });
    if (jaw > .4) { const [a, b] = maw(X, Y, z, f, 0); F.light(g, a, b, 40 * k, .5 * jaw, rgb); for (let i = times(3); i--;) F.puff(m, a, b, f * rnd(150, 360), rnd(-130, -10), 4 * k, rnd(13, 25) * k, rnd(.32, .56), { add: hot, a: .9 }); if (often(1)) F.spark(a, b, f * rnd(200, 460), rnd(-160, 0), hot ? 'fire' : 'ice', { life: rnd(.25, .5), ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]] }); }
  });
  V.wave(WING + 120, { x: cx, y: cy }, 13, [], 150);
  if (breath) V.roar(BLOW, 480, .35, { x: cx, y: cy });
  if (home || pic || !V.goal) { V.push(me, END - 20, 360, (_, u) => ({ y: 7 * Math.exp(-u / 110) * Math.cos(u / 50) * k, b: .5 * Math.exp(-u / 110) })); V.at(END, () => V.burst(me.x, me.y, 20, 'gold', 220, { ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]] })); } else V.enter(END, 'gold');
  return END + 360;
}
