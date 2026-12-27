// ЗНАК ЗВЕРЯ ИЗ СВЕТЯЩЕЙСЯ ЛИНИИ, ПРОБА (ждёт слова Алексея, не вливать). Приём старого листа Арадии, 2026-12-27: «ты там рисовал
// животных как-то очень символично… какими-то узорами, схемами… прикольные».
//
// ЧЕМ ОН ДЕРЖИТСЯ
//  • Зверь — это знак, простой силуэт, а не портрет: одна линия, внутри почти прозрачно, лист сквозь него виден.
//  • Линия рисуется на глазах, где перо свернуло, там загорается звезда; потом звёзды внутри связываются в созвездие.
//  • Нарисованный, знак оживает по-своему: рычит, машет крыльями, встаёт на дыбы. Гнутся сами точки линии, поэтому швов нет.
//  • Линию даёт край плитки: он распускается, как нитка из вязанья, и нитка идёт рисовать.
import { both, clamp, mix, out, part, rnd } from './kit.js';
import { coat } from './holds/first.js';
import { often } from './parts/circle1-draw.js';
import { LINES } from './star-lines.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Как знак изогнут: open пасть 0…1, flap крылья −1…1 (вверх…вниз), nod голова в радианах. @typedef {{open?: number, flap?: number, nod?: number}} Bend */
/** Где и какой он сейчас: x, y — середина; z — во сколько раз крупнее; a — видимость; line, fill, link, sky — сколько нарисовано линии, заливки, созвездия, зажглось звёзд. @typedef {Bend & {x: number, y: number, z?: number, sx?: number, sy?: number, turn?: number, a?: number, line?: number, fill?: number, link?: number, sky?: number, eyes?: number}} Pose */
/** @typedef {{rgb: string, stars: P[], links: [number, number][], eyes?: P[], bend?: (x: number, y: number, b: Bend, line: number) => P}} Sign */

/** @param {number} a @param {number} b @param {number} x */
const ease = (a, b, x) => both(part(x, a, b));
/** Повернуть точку вокруг сустава. @param {number} x @param {number} y @param {number} cx @param {number} cy @param {number} a @returns {P} */
const spin = (x, y, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
/** Пасть закрыта (0) или раскрыта (1): низ морды сжимается к верхней губе. @param {number} top @param {number} low @param {number} half @param {number} shut */
const muzzle = (top, low, half, shut) => (/** @type {number} */ x, /** @type {number} */ y, /** @type {Bend} */ { open = 0 }) => /** @type {P} */ ([x + (x - 255) * .1 * open * ease(top, low, y) * (1 - ease(half * .7, half * 1.4, Math.abs(x - 255))), y > top ? y + (y - top) * mix(-shut, .16, open) * (1 - ease(half * .8, half * 1.6, Math.abs(x - 255))) : y]);

/** @type {Record<string, Sign>} */
export const SIGNS = {
  'bear-face': { rgb: '240, 222, 190', eyes: [[195, 206], [316, 206]], stars: [[62, 46], [152, 82], [250, 61], [360, 82], [446, 46], [195, 206], [316, 206], [255, 268], [55, 335], [455, 335], [160, 420], [350, 420], [255, 464]], links: [[0, 5], [4, 6], [5, 7], [6, 7], [0, 2], [2, 4], [5, 8], [6, 9], [8, 12], [9, 12]], bend: (x, y, b, line) => (line ? muzzle(306, 440, 110, .74) : muzzle(330, 450, 175, .1))(x, y, b) },
  'eagle-emblem': {
    rgb: '190, 222, 255', stars: [[34, 22], [18, 150], [48, 225], [182, 109], [330, 110], [482, 22], [494, 150], [464, 225], [248, 165], [325, 182], [256, 300], [150, 425], [364, 425], [190, 485], [340, 485]], links: [[0, 3], [1, 3], [2, 10], [5, 4], [6, 4], [7, 10], [3, 8], [4, 8], [8, 9], [8, 10], [10, 11], [10, 12], [10, 13], [10, 14]],
    bend: (x, y, { flap = 0 }) => { const s = x < 256 ? -1 : 1, w = ease(66, 170, Math.abs(x - 256)) * (1 - ease(330, 380, y)); return w ? spin(x, y, 256 + s * 74, 215, s * flap * .62 * w) : [x, y]; },
  },
  pegasus: {
    rgb: '255, 226, 160', eyes: [[409, 117]], stars: [[18, 74], [59, 204], [102, 296], [142, 385], [250, 462], [322, 300], [229, 175], [320, 78], [432, 50], [409, 117], [492, 220], [345, 165], [384, 320], [276, 464]], links: [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 6], [6, 7], [7, 9], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13]],
    bend: (x, y, { flap = 0, nod = 0 }, line) => { if (line === 1) return spin(x, y, 300, 350, -flap * .55 * (1 - ease(220, 335, x))); const w = 1 - ease(150, 330, y); return w ? spin(x, y, 330, 270, nod * w) : [x, y]; },
  },
  'tiger-head': { rgb: '172, 236, 150', eyes: [[177, 229], [335, 229]], stars: [[88, 27], [165, 62], [256, 142], [340, 62], [424, 27], [177, 229], [335, 229], [255, 350], [52, 130], [460, 130], [22, 365], [488, 365], [130, 446], [385, 446], [255, 470]], links: [[0, 2], [4, 2], [2, 5], [2, 6], [5, 7], [6, 7], [0, 8], [4, 9], [8, 10], [9, 11], [5, 12], [6, 13], [7, 14]], bend: muzzle(352, 470, 120, .2) },
  'wolf-head': {
    rgb: '200, 222, 248', eyes: [[297, 171]], stars: [[172, 40], [212, 128], [340, 147], [495, 137], [297, 171], [440, 288], [205, 335], [34, 157], [17, 272], [17, 381], [86, 474], [208, 481], [240, 349]], links: [[0, 4], [1, 4], [2, 4], [2, 3], [4, 6], [6, 5], [6, 7], [6, 8], [6, 9], [6, 10], [12, 11], [6, 12]],
    bend: (x, y, { open = 0 }) => { const low = ease(226, 246, y) * ease(250, 380, x), up = (1 - ease(200, 222, y)) * ease(250, 380, x); return low ? spin(x, y, 300, 262, mix(-.09, .2, open) * low) : up ? spin(x, y, 300, 200, -.14 * open * up) : [x, y]; },
  },
  'deer-head': { rgb: '255, 216, 150', eyes: [[218, 358], [327, 358]], stars: [[178, 27], [75, 45], [195, 215], [178, 243], [372, 27], [452, 45], [358, 215], [358, 243], [45, 238], [466, 239], [218, 358], [327, 358], [255, 486]], links: [[0, 2], [1, 3], [4, 6], [5, 7], [2, 10], [6, 11], [8, 10], [9, 11], [10, 12], [11, 12]] },
  owl: { rgb: '222, 200, 255', eyes: [[170, 142], [350, 142]], stars: [[70, 18], [140, 46], [255, 20], [370, 46], [444, 18], [170, 142], [350, 142], [258, 252], [70, 262], [443, 262], [255, 330], [160, 490], [360, 490]], links: [[0, 5], [4, 6], [5, 7], [6, 7], [2, 7], [5, 8], [6, 9], [7, 10], [8, 11], [9, 12], [10, 11], [10, 12]] },
  feline: { rgb: '160, 234, 220', eyes: [[452, 152]], stars: [[307, 66], [225, 104], [100, 66], [52, 140], [85, 215], [250, 178], [335, 183], [425, 80], [493, 172], [385, 272], [440, 446], [250, 446], [205, 446], [28, 446], [160, 302]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [6, 9], [9, 10], [9, 11], [4, 14], [14, 12], [4, 13]] },
};

/** @typedef {{lines: {p: P[], L: number[]}[], box: {x: number, y: number, w: number, h: number}, len: number}} Shape */
/** @type {Map<string, Shape>} */
const SHAPES = new Map();
/** Контуры точками через каждые 12: чтобы гнулись плавно. @param {string} id @returns {Shape} */
function shape(id) {
  const has = SHAPES.get(id); if (has) return has;
  let l = 1e9, t = 1e9, r = 0, b = 0, len = 0;
  const lines = LINES[id].split('|').map((s) => {
    const n = s.split(' ').map(Number), raw = /** @type {P[]} */ ([]), p = /** @type {P[]} */ ([]), L = [0];
    for (let i = 0; i < n.length; i += 2) raw.push([n[i], n[i + 1]]); raw.push(raw[0]);
    raw.forEach(([x, y], i) => { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); if (!i) { p.push([x, y]); return; } const [u, v] = raw[i - 1], d = Math.hypot(x - u, y - v), m = Math.max(1, Math.round(d / 12)); for (let j = 1; j <= m; j++) { p.push([mix(u, x, j / m), mix(v, y, j / m)]); L.push(L[L.length - 1] + d / m); } });
    len += L[L.length - 1]; return { p, L };
  });
  const out = { lines, box: { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }, len }; SHAPES.set(id, out); return out;
}

/** Звезда с четырьмя лучами. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a */
export function ray(g, x, y, r, a) { if (a <= 0 || r <= .2) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? r * .13 : i % 4 ? r * .62 : r, c = i * Math.PI / 4; g.lineTo(Math.sin(c) * R, -Math.cos(c) * R); } g.closePath(); g.fill(); g.restore(); }

/** Знак зверя: size — рост большей стороны в точках, f = −1 — смотрит влево. @param {string} id @param {number} size @param {{f?: number, rgb?: string, k?: number}} [o] */
export function sign(id, size, { f = 1, rgb, k = 1 } = {}) {
  const S = SIGNS[id], { lines, box } = shape(id), s = size / Math.max(box.w, box.h), C = rgb || S.rgb, still = (/** @type {number} */ x, /** @type {number} */ y) => /** @type {P} */ ([x, y]), warp = S.bend || still;
  /** Точка знака на листе. @param {P} p @param {Pose} o @param {number} [line] @returns {P} */
  const at = ([x, y], o, line = 0) => { const [u, v] = warp(x, y, o, line), a = (u - box.x) * s * f * (o.z ?? 1) * (o.sx ?? 1), b = (v - box.y) * s * (o.z ?? 1) * (o.sy ?? 1), c = Math.cos((o.turn || 0) * f), d = Math.sin((o.turn || 0) * f); return [o.x + a * c - b * d, o.y + a * d + b * c]; };
  /** Чей это контур: звёзды крыла едут вместе с крылом. @param {P} p */
  const own = ([x, y]) => { let best = 1e9, n = 1; lines.forEach((l, i) => { for (const q of l.p) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; n = i; } } }); return n; };
  const homes = S.stars.map(own), W = box.w * s, H = box.h * s;
  // звезда загорается, когда до неё дошло перо: какая доля линии к этому мигу нарисована
  const when = S.stars.map(([x, y], n) => { const { p, L } = lines[homes[n]]; let best = 1e9, q = 0; p.forEach((v, i) => { const d = Math.hypot(v[0] - x, v[1] - y); if (d < best) { best = d; q = L[i] / L[L.length - 1]; } }); return best > 26 ? .9 : homes[n] ? .3 + .7 * q : q; });
  return {
    id, W, H, rgb: C, at,
    /** Звёзды на листе. @param {Pose} o */
    stars: (o) => S.stars.map((p, i) => at(p, o, homes[i])),
    /** Место на линии, где сейчас перо самого длинного контура. @param {number} q @param {Pose} o */
    tip(q, o) { const { p, L } = lines[0], d = q * L[L.length - 1], i = Math.max(0, L.findIndex((v) => v >= d)); return at(p[i], o, 0); },
    /** Крошки вдоль всей линии. @param {number} n @param {Pose} o @returns {P[]} */
    crumbs(n, o) { const all = lines.flatMap((l, i) => l.p.map((p) => /** @type {[P, number]} */ ([p, i]))); return Array.from({ length: n }, (_, i) => { const [p, l] = all[Math.floor((i + rnd(0, 1)) * all.length / n) % all.length]; return at(p, o, l); }); },
    /** Нарисовать. @param {G} g @param {Pose} o */
    draw(g, o) {
      const a = o.a ?? 1, line = o.line ?? 1, fill = o.fill ?? 1, link = o.link ?? 1, sky = o.sky ?? 1, z = Math.min(1.25, o.z ?? 1); if (a <= 0) return;
      const pts = lines.map((l, i) => l.p.map((p) => at(p, o, i)));
      g.save(); g.globalAlpha *= a; g.lineJoin = g.lineCap = 'round';
      if (fill > 0) { const y0 = o.y - H / 2 * z, d = g.createLinearGradient(0, y0, 0, y0 + H * z); d.addColorStop(0, `rgba(${C}, ${.25 * fill})`); d.addColorStop(.5, `rgba(${C}, ${.13 * fill})`); d.addColorStop(1, `rgba(${C}, ${.04 * fill})`); g.beginPath(); for (const l of pts) { l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); } g.fillStyle = d; g.fill('evenodd'); }
      const path = () => { g.beginPath(); pts.forEach((l, i) => { const { L } = lines[i], q = line >= 1 ? 1 : clamp((line - (i ? .3 : 0)) / (i ? .7 : 1)), d = q * L[L.length - 1]; if (q <= 0) return; for (let j = 0; j < l.length; j++) { if (L[j] > d) { const u = (d - L[j - 1]) / (L[j] - L[j - 1]); g.lineTo(mix(l[j - 1][0], l[j][0], u), mix(l[j - 1][1], l[j][1], u)); break; } if (j) g.lineTo(l[j][0], l[j][1]); else g.moveTo(l[j][0], l[j][1]); } }); };
      const u = k * (.55 + .45 * z); coat(g, path, [[11 * u, `rgba(${C}, .1)`], [5.4 * u, `rgba(${C}, .26)`], [1.9 * u, 'rgba(250, 253, 255, .96)']]);
      const st = S.stars.map((p, i) => at(p, o, homes[i]));
      if (link > 0) { g.beginPath(); S.links.forEach(([p, q], i) => { const v = clamp(link * S.links.length - i); if (v <= 0) return; const [x, y] = st[p], [X, Y] = st[q]; g.moveTo(x, y); g.lineTo(mix(x, X, v), mix(y, Y, v)); }); g.strokeStyle = `rgba(${C}, .8)`; g.lineWidth = 1.2 * u; g.stroke(); }
      st.forEach(([x, y], i) => { const u0 = (sky * 1.12 - when[i]) / .12, v = clamp(u0 * 3), fresh = Math.sin(clamp(u0) * Math.PI); if (v <= 0) return; const R = (2.1 + (i % 3 ? 0 : .9)) * u; g.fillStyle = `rgba(${C}, .3)`; g.beginPath(); g.arc(x, y, R * 2.3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R * (.7 + .3 * v), 0, 7); g.fill(); ray(g, x, y, (i % 3 ? 7 : 11) * u + 13 * u * fresh, .55 + .45 * fresh); });
      if (o.eyes && S.eyes) for (const p of S.eyes) { const [x, y] = at(p, o, own(p)); ray(g, x, y, 30 * u * o.eyes, o.eyes); }
      g.restore();
    },
  };
}

/**
 * Знак рождается: лист чуть гаснет, край плитки распускается, нитка идёт рисовать зверя, на поворотах загораются звёзды, потом созвездие внутри.
 * @param {import('./holds/world.js').World} w @param {ReturnType<typeof import('./parts/trace.js').visit>} V @param {ReturnType<typeof sign>} Z
 * @param {{T: number, dt?: number, end: number, pose: (t: number) => Pose, trail?: [number, number]}} o pose — где он и что делает; trail — когда за ним тянется след
 */
export function born(w, V, Z, { T, dt = 900, end, pose, trail }) {
  const { F, lo, hi: g, me, k } = w, D = T + 180, DONE = D + dt;
  V.show(T, DONE, (_, t) => { const a = both(part(t, T, T + 120)), q = part(t, D, DONE - 80); V.on(me, t, () => { const l = me.w * 2 + me.h * 2; lo.globalAlpha = a * (1 - part(q, .85, 1)); lo.setLineDash([l * (1 - q), l]); lo.lineDashOffset = 0; coat(lo, () => { lo.beginPath(); lo.roundRect(-me.w / 2 - 1, -me.h / 2 - 1, me.w + 2, me.h + 2, 10); }, [[8, `rgba(${Z.rgb}, .2)`], [4, `rgba(${Z.rgb}, .5)`], [1.8, '#ffffff']]); lo.setLineDash([]); }, false, lo); });
  // нитка от плитки к перу
  V.show(D - 60, D + 260, (_, t) => { const q = part(t, D - 60, D + 60), e = part(t, D + 60, D + 260), [x, y] = Z.tip(0, pose(D)), X = me.x - me.w * .42, Y = me.t, cx = mix(X, x, .5) - 40 * k, cy = Math.min(Y, y) - 20 * k, at = (/** @type {number} */ u) => [mix(mix(X, cx, u), mix(cx, x, u), u), mix(mix(Y, cy, u), mix(cy, y, u), u)]; coat(g, () => { g.beginPath(); for (let i = 0; i <= 14; i++) { const [a, b] = at(mix(e, q, i / 14)); g.lineTo(a, b); } }, [[6, `rgba(${Z.rgb}, .24)`], [1.8, '#ffffff']]); });
  V.show(D, end, (_, t) => {
    const o = pose(t), q = part(t, D, DONE), line = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2;
    F.light(lo, o.x, o.y, Math.max(Z.W, Z.H) * .72 * (o.z ?? 1), .2 * part(t, D, DONE) * (o.a ?? 1), Z.rgb);
    if (trail && t > trail[0]) for (const b of [150, 100, 50]) if (t - b > trail[0]) { const p = pose(Math.min(t - b, trail[1])); Z.draw(g, { ...p, a: (p.a ?? 1) * (.34 - b / 600) * (1 - part(t, trail[1], end)), fill: 0, link: 0, sky: 0 }); }
    Z.draw(g, { line, sky: line, link: both(part(t, DONE - 60, DONE + 320)), fill: out(part(t, DONE - 120, DONE + 200)), ...o });
    if (t < DONE) { const [x, y] = Z.tip(line, o); ray(g, x, y, 15 * k, 1); F.light(g, x, y, 20 * k, .8, Z.rgb); if (often(.9)) F.spark(x, y, rnd(-60, 60), rnd(-60, 30), 'ice', { life: rnd(.25, .5), fall: 120, ramp: [[.4, '#ffffff'], [1, `rgb(${Z.rgb})`]] }); }
  });
  return DONE;
}
/** Лист гаснет, чтобы линию было видно, и загорается обратно. @param {import('./holds/world.js').World} w @param {ReturnType<typeof import('./parts/trace.js').visit>} V @param {number} T @param {number} end @param {number} [deep] */
export const dusk = (w, V, T, end, deep = .5) => V.show(T, end, (_, t) => { const { lo, view: v } = w; lo.globalAlpha = deep * both(part(t, T, T + 380)) * (1 - both(part(t, end - 420, end))); lo.fillStyle = '#0a0e16'; lo.fillRect(v.l, v.t, v.w, v.h); });
/** Линия осыпалась звёздной крошкой. @param {import('./holds/world.js').World} w @param {ReturnType<typeof sign>} Z @param {Pose} o @param {{n?: number, up?: number, blow?: number}} [q] */
export function shed({ F, k }, Z, o, { n = 110, up = 60, blow = 120 } = {}) { for (const [x, y] of Z.crumbs(n, o)) { const d = Math.hypot(x - o.x, y - o.y) || 1, s = rnd(.2, 1) * blow; F.dot('s', x, y, (x - o.x) / d * s, (y - o.y) / d * s - rnd(0, up), { ramp: [[.35, '#ffffff'], [1, `rgb(${Z.rgb})`]], r: rnd(.7, 1.9) * k, life: rnd(.45, 1), fall: 260, drag: 1.4 }); } }
