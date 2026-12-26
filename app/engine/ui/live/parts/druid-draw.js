// Звери, духи, ветви и грибы друида: их рисуют и сцены на листе (druid.js), и броски (druid-rolls.js).
// Духи тотемов просвечивают (они дух, а не зверь), живое растёт из своего места, а не приезжает готовым.
import { clamp, inn, mix } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { beingGlyph, beingSign } from '../../being-signs.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export const TAU = Math.PI * 2, DARK = '#17141f';
/** Залить и обвести последний контур. @param {G} g @param {string | CanvasGradient} fill @param {number} [lw] @param {string} [line] */
export const ink = (g, fill, lw = 1.4, line = DARK) => { g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
/** Ломаная по точкам. @param {G} g @param {number[][]} pts @param {boolean} [shut] */
export const poly = (g, pts, shut = false) => { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); if (shut) g.closePath(); };
/** Рисовать в своих осях. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} sx @param {number} sy @param {() => void} f */
export const at = (g, x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); f(); g.restore(); };
/** Случайное, но всегда одно и то же число от 0 до 1. @param {number} i */
export const hash = (i) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5; return v - Math.floor(v); };
/** Растущее вылезает чуть больше себя и оседает. @param {number} q */
export const pop = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - (1 - q) ** 3 * Math.cos(q * 5));

// ── ЗВЕРИ ──

/** Силуэт любого существа по его знаку; цвета сверху вниз. @param {string} id @param {string} [type] */
export function creature(id, type = 'beast') {
  const d = [...beingGlyph(id, type).matchAll(/ d="([^"]+)"/g)].map((m) => new Path2D(m[1]));
  /** @param {G} g @param {number} x @param {number} y @param {number} s рост @param {string[]} c @param {number} [a] @param {number} [sx] @param {number} [sy] @param {string} [line] */
  return (g, x, y, s, c, a = 0, sx = 1, sy = 1, line = 'rgba(14, 26, 20, .8)') => {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s / 512 * sx, s / 512 * sy); g.translate(-256, -256); g.lineJoin = 'round';
    g.strokeStyle = line; g.lineWidth = 34; for (const p of d) g.stroke(p);
    const l = g.createLinearGradient(120, 0, 392, 512); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); g.fillStyle = l; for (const p of d) g.fill(p); g.restore();
  };
}
const HEADS = ['wolf-head', 'bear-head', 'saber-toothed-cat-head', 'horse-head', 'stag-head', 'paw-print'];
/** Зверь целиком: у кого знак — одна голова, тому тело, хвост и бегущие лапы. Стоит на y, смотрит в сторону dir. @param {string} id */
export function beast(id) {
  const sign = beingSign(id, 'beast'), whole = !HEADS.includes(sign), draw = creature(sign === 'paw-print' ? 'wolf' : id, 'beast');
  /** @param {G} g @param {number} x @param {number} y @param {number} s рост @param {string[]} c свет, шкура, тень @param {number} dir @param {number} ph шаг в радианах @param {number} run 0 стоит, 1 скачет @param {number} [a] */
  return (g, x, y, s, c, dir, ph, run, a = 0) => {
    const line = 'rgba(38, 20, 10, .85)'; if (whole) { draw(g, x, y - s * .45, s * .9, c, a, dir, 1, line); return; }
    at(g, x, y, a, dir, 1, () => {
      const leg = (/** @type {number} */ X, /** @type {number} */ p, /** @type {string[]} */ skin) => { const q = Math.sin(ph + p) * run, up = Math.max(0, Math.cos(ph + p)) * run * .16; limb(g, [[X, -s * .5], [X + s * (.03 + q * .16), -s * (.3 + up * .4)], [X + s * (q * .26 - .03), -s * (.13 + up)], [X + s * (q * .34 + .05), -s * up]], s * .2, skin); }, sway = Math.sin(ph * .5) * .5 + run * .6;
      leg(-s * .34, .6, [c[2], c[2], line]); leg(s * .16, 3.2, [c[2], c[2], line]);
      limb(g, [[-s * .42, -s * .56], [-s * .6, -s * (.5 + sway * .1)], [-s * .78, -s * (.42 + sway * .26)], [-s * .92, -s * (.4 + sway * .2)]], s * .19, [c[1], c[0], line]);
      const l = g.createLinearGradient(0, -s * .8, 0, -s * .28); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v));
      shag(g, [[-.5, -.56], [-.36, -.68], [-.14, -.69], [.06, -.74], [.24, -.82], [.36, -.7], [.3, -.48], [.12, -.35], [-.1, -.38], [-.3, -.42], [-.46, -.44]].map(([u, v]) => /** @type {P} */ ([u * s, v * s])), s * .035, 0); ink(g, l, 1.4, line);
      leg(-s * .3, 0, [c[1], c[0], line]); leg(s * .2, 2.6, [c[1], c[0], line]);
      draw(g, s * .42, -s * .84, s * .54, c, -run * .05, 1, 1, line);
    });
  };
}
/** След лапы: подушечка и четыре пальца, вверх по оси. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a @param {string} c */
export function print(g, x, y, r, a, c) {
  at(g, x, y, a, r, r, () => {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, -.18); g.bezierCurveTo(.5, -.2, .72, .5, .38, .62); g.quadraticCurveTo(0, .5, -.38, .62); g.bezierCurveTo(-.72, .5, -.5, -.2, 0, -.18); g.fill();
    for (const [X, Y, b] of [[-.66, -.12, -.4], [-.26, -.6, -.12], [.26, -.6, .12], [.66, -.12, .4]]) { g.beginPath(); g.ellipse(X, Y, .19, .28, b, 0, TAU); g.fill(); }
  });
}

/** Шерсть по контуру: пучки наружу. pts по кругу, n пучков между точками. @param {G} g @param {P[]} pts @param {number} L @param {number} t */
export function shag(g, pts, L, t) {
  g.beginPath();
  pts.forEach(([x, y], i) => {
    const [u, v] = pts[(i + 1) % pts.length], dx = u - x, dy = v - y, l = Math.hypot(dx, dy) || 1, h = L * (.6 + .7 * hash(i)) * (1 + .12 * Math.sin(t / 130 + i));
    if (!i) g.moveTo(x, y);
    g.quadraticCurveTo(x + dx * .3 + dy / l * h * .7, y + dy * .3 - dx / l * h * .7, x + dx * .62 + dy / l * h, y + dy * .62 - dx / l * h); g.quadraticCurveTo(x + dx * .9 + dy / l * h * .2, y + dy * .9 - dx / l * h * .2, u, v);
  });
  g.closePath();
}
const AMBER = { hi: '#ffe9b8', mid: '#e2a04c', low: '#9a5a26', edge: '#3a1d10' };
/** Точки эллипса. @param {number} x @param {number} y @param {number} a @param {number} b @param {number} n @returns {P[]} */
const ring = (x, y, a, b, n) => Array.from({ length: n }, (_, i) => /** @type {P} */ ([x + Math.sin(i / n * TAU) * a, y - Math.cos(i / n * TAU) * b]));
/** Дух медведя по пояс, снизу его держит плитка (y = 0). s — рост; roar — рык 0…1; lean — наклон головы. @param {G} g @param {number} s @param {number} roar @param {number} lean @param {number} t */
export function bear(g, s, roar, lean, t) {
  const l = g.createLinearGradient(0, -s, 0, 0); l.addColorStop(0, AMBER.hi); l.addColorStop(.42, AMBER.mid); l.addColorStop(1, AMBER.low);
  shag(g, [...ring(0, -s * .2, s * .74, s * .5, 26)], s * .09, t); ink(g, l, 2, AMBER.edge);
  // грудь темнее, шерсть рядами
  g.strokeStyle = 'rgba(58, 29, 16, .38)'; g.lineWidth = s * .022; g.lineCap = 'round';
  for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j % 2) * .5) * s * .13, y = -s * (.42 - j * .13) + Math.abs(i) * s * .02; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .012, y + s * .05, x - s * .012, y + s * .085); g.stroke(); }
  at(g, 0, -s * .5, lean, 1, 1, () => {
    const r = s * .34;
    for (const m of [-1, 1]) { shag(g, ring(m * r * .84, -r * .72, r * .34, r * .34, 10), r * .1, t); ink(g, AMBER.mid, 1.8, AMBER.edge); g.beginPath(); g.arc(m * r * .84, -r * .7, r * .18, 0, TAU); g.fillStyle = AMBER.low; g.fill(); }
    shag(g, ring(0, 0, r * 1.06, r * .98, 22), r * .12, t); ink(g, l, 1.9, AMBER.edge);
    // пасть раскрывается вниз
    const jaw = r * (.5 + .62 * roar);
    if (roar > .04) {
      g.beginPath(); g.moveTo(-r * .42, r * .3); g.quadraticCurveTo(-r * .46, jaw + r * .2, 0, jaw + r * .28); g.quadraticCurveTo(r * .46, jaw + r * .2, r * .42, r * .3); g.closePath(); ink(g, '#5d1c1c', 1.6, AMBER.edge);
      g.beginPath(); g.ellipse(0, jaw + r * .02, r * .24, r * .2 * roar, 0, 0, TAU); g.fillStyle = '#e07a6a'; g.fill();
      g.fillStyle = '#fffbee'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * r * .36, r * .34); g.lineTo(m * r * .2, r * .34); g.lineTo(m * r * .27, r * (.4 + .34 * roar)); g.fill(); g.beginPath(); g.moveTo(m * r * .3, jaw + r * .16); g.lineTo(m * r * .17, jaw + r * .22); g.lineTo(m * r * .22, jaw - r * .16 * roar); g.fill(); }
    }
    g.beginPath(); g.ellipse(0, r * .2, r * .52, r * .36, 0, 0, TAU); ink(g, '#f7d9a0', 1.6, AMBER.edge);
    g.beginPath(); g.moveTo(-r * .2, -r * .06); g.quadraticCurveTo(0, -r * .14, r * .2, -r * .06); g.quadraticCurveTo(r * .16, r * .16, 0, r * .18); g.quadraticCurveTo(-r * .16, r * .16, -r * .2, -r * .06); g.closePath(); ink(g, AMBER.edge, 0);
    if (roar < .5) { g.strokeStyle = AMBER.edge; g.lineWidth = r * .06; g.beginPath(); g.moveTo(0, r * .18); g.lineTo(0, r * .34); g.moveTo(-r * .22, r * .36); g.quadraticCurveTo(0, r * .46, r * .22, r * .36); g.stroke(); }
    for (const m of [-1, 1]) { g.save(); g.translate(m * r * .44, -r * .26); g.beginPath(); g.ellipse(0, 0, r * .13, r * .15, 0, 0, TAU); ink(g, '#fff7d6', 1.4, AMBER.edge); g.beginPath(); g.arc(0, 0, r * .06, 0, TAU); g.fillStyle = AMBER.edge; g.fill(); g.beginPath(); g.moveTo(-m * r * .22, -r * .04 + r * .1 * roar); g.lineTo(m * r * .2, -r * .24); g.lineWidth = r * .11; g.strokeStyle = AMBER.edge; g.stroke(); g.restore(); }
  });
}
/** Медвежья лапа сверху: запястье в нуле, когти вниз. @param {G} g @param {number} r @param {number} L предплечье @param {number} t */
export function bearPaw(g, r, L, t) {
  const l = g.createLinearGradient(0, -L, 0, r); l.addColorStop(0, 'rgba(154, 90, 38, .9)'); l.addColorStop(1, AMBER.mid);
  /** @type {P[]} */ const arm = [[-r * .5, -L], [r * .5, -L]], n = Math.max(2, Math.round(L / (r * .42))); for (let i = 1; i < n; i++) arm.push([r * mix(.6, .78, i / n), -L * (1 - i / n)]); arm.push([r * .84, 0], [r * .7, r * .62], [0, r * .9], [-r * .7, r * .62], [-r * .84, 0]); for (let i = n - 1; i > 0; i--) arm.push([-r * mix(.6, .78, i / n), -L * (1 - i / n)]);
  shag(g, arm, r * .2, t); ink(g, l, 1.8, AMBER.edge);
  for (let i = -2; i <= 2; i++) { const x = i * r * .34, y = r * (.86 - Math.abs(i) * .09); g.beginPath(); g.moveTo(x - r * .12, y - r * .1); g.quadraticCurveTo(x - r * .1, y + r * .34, x, y + r * .5); g.quadraticCurveTo(x + r * .12, y + r * .3, x + r * .12, y - r * .1); g.closePath(); ink(g, '#fff4d6', 1.2, AMBER.edge); g.beginPath(); g.ellipse(x, y - r * .16, r * .2, r * .24, 0, 0, TAU); ink(g, AMBER.mid, 1, 'rgba(58, 29, 16, .5)'); }
}

const HAWK = { hi: '#f3fbff', mid: '#bfe0ee', low: '#6f9fc0', bar: 'rgba(38, 74, 104, .6)', edge: '#1f3c56' };
/** Крыло ястреба от плеча (нуль) вправо: open 0 — сложено вдоль тела назад, 1 — распахнуто; flap — кончик выше или ниже. @param {G} g @param {number} s размах одного крыла @param {number} open @param {number} flap @param {typeof HAWK} [c] цвета */
export function hawkWing(g, s, open, flap, c = HAWK) {
  const fold = 1 - open, N = 9, W = (/** @type {number} */ q) => /** @type {P} */ ([s * q * mix(1, .3, fold), s * (-.2 * Math.sin(q * Math.PI * .8) * open - flap * .3 * q * q + fold * q * .16)]);
  /** @type {P[]} */ const tips = []; for (let i = 0; i <= N; i++) { const q = i / N, [x, y] = W(1 - q * .94), a = mix(.12, 1.45, q ** .8) * open + fold * 1.42, L = s * mix(.5, .4, q) * mix(1, 1.5, fold); tips.push([x + Math.cos(a) * L * (1 - q * .4), y + Math.sin(a) * L]); }
  g.lineJoin = 'round';
  // маховые по одному: каждое перо видно, на пере поперечные полосы
  for (let i = N; i >= 0; i--) {
    const q = i / N, [x, y] = W(1 - q * .94), [u, v] = tips[i], dx = u - x, dy = v - y, L = Math.hypot(dx, dy) || 1, b = s * .062;
    g.beginPath(); g.moveTo(x - dy / L * b, y + dx / L * b); g.quadraticCurveTo(u - dy / L * b * 1.5 - dx * .2, v + dx / L * b * 1.5 - dy * .2, u, v); g.quadraticCurveTo(u + dy / L * b - dx * .16, v - dx / L * b - dy * .16, x + dy / L * b, y - dx / L * b); g.closePath(); ink(g, i % 2 ? c.mid : c.hi, 1.1, c.edge);
    g.strokeStyle = c.bar; g.lineWidth = s * .02; for (const z of [.55, .74, .9]) { g.beginPath(); g.moveTo(x + dx * z - dy / L * b * .8, y + dy * z + dx / L * b * .8); g.lineTo(x + dx * z + dy / L * b * .7, y + dy * z - dx / L * b * .7); g.stroke(); }
  }
  // кроющие и плечо
  const top = Array.from({ length: 11 }, (_, i) => W(i / 10)), low = top.map(([x, y], i) => /** @type {P} */ ([x + s * .02, y + s * (.2 - .15 * i / 10) + (i % 2) * s * .02]));
  poly(g, [...top, ...low.reverse()], true); ink(g, c.low, 1.3, c.edge);
  g.strokeStyle = c.hi; g.lineWidth = s * .03; g.lineCap = 'round'; poly(g, top.map(([x, y]) => [x, y + s * .035])); g.stroke();
}
/** Ястреб на лету, вид сверху-сзади: летит вверх по своей оси. open — крылья, bank — крен. @param {G} g @param {number} s размах одного крыла @param {number} open @param {number} flap @param {number} bank @param {typeof HAWK} [c] цвета */
export function hawkFly(g, s, open, flap, bank, c = HAWK) {
  g.beginPath(); g.moveTo(-s * .07, s * .3); for (let i = -2; i <= 2; i++) g.lineTo(i * s * mix(.045, .1, open), s * (.78 - Math.abs(i) * .03)); g.lineTo(s * .07, s * .3); g.closePath(); ink(g, c.mid, 1.2, c.edge);
  g.strokeStyle = c.bar; g.lineWidth = s * .035; for (const y of [.5, .62]) { g.beginPath(); g.moveTo(-s * .1, s * y); g.lineTo(s * .1, s * y); g.stroke(); }
  for (const m of [-1, 1]) { g.save(); g.scale(m * clamp(1 - m * bank * .45, .25, 1.2), 1); g.translate(s * .08, -s * .08); hawkWing(g, s, open, flap + m * bank * .8, c); g.restore(); }
  g.beginPath(); g.ellipse(0, s * .08, s * .135, s * .34, 0, 0, TAU); ink(g, c.low, 1.4, c.edge);
  g.beginPath(); g.ellipse(0, -s * .28, s * .105, s * .13, 0, 0, TAU); ink(g, c.hi, 1.3, c.edge);
  g.beginPath(); g.moveTo(-s * .045, -s * .38); g.quadraticCurveTo(0, -s * .5, s * .012, -s * .46); g.lineTo(s * .045, -s * .38); g.closePath(); ink(g, '#f0b94a', 1, c.edge);
}
/** Ястреб сидит на нуле лицом к нам: wing 0 сложены, 1 распахнуты; turn — куда смотрит (−1…1); lit — горят глаза. @param {G} g @param {number} s @param {number} wing @param {number} turn @param {number} lit */
export function hawkSit(g, s, wing, turn, lit) {
  for (const m of [-1, 1]) { g.save(); g.scale(m, 1); g.translate(s * .2, -s * .92); hawkWing(g, s * mix(.62, 1.15, wing), Math.max(.02, wing), .75 * wing); g.restore(); }
  g.beginPath(); g.moveTo(-s * .16, -s * .3); g.lineTo(-s * .13, s * .2); g.lineTo(s * .13, s * .2); g.lineTo(s * .16, -s * .3); g.closePath(); ink(g, HAWK.mid, 1.2, HAWK.edge);
  g.beginPath(); g.moveTo(0, -s * 1.06); g.bezierCurveTo(s * .42, -s, s * .36, -s * .3, 0, -s * .04); g.bezierCurveTo(-s * .36, -s * .3, -s * .42, -s, 0, -s * 1.06); g.closePath(); ink(g, HAWK.hi, 1.6, HAWK.edge);
  g.strokeStyle = HAWK.bar; g.lineCap = 'round'; g.lineWidth = s * .032; for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) { const x = (i + (j % 2) * .5 - .25) * s * .11, y = -s * (.8 - j * .13); if (Math.abs(x) > s * (.28 - Math.abs(j - 1.5) * .035)) continue; g.beginPath(); g.arc(x, y, s * .035, .1, Math.PI - .1); g.stroke(); }
  for (const m of [-1, 1]) { g.strokeStyle = HAWK.edge; g.lineWidth = s * .13; g.beginPath(); g.moveTo(m * s * .14, -s * .08); g.lineTo(m * s * .15, s * .03); g.stroke(); g.strokeStyle = '#f0b94a'; g.lineWidth = s * .08; g.stroke(); }
  at(g, turn * s * .05, -s * 1.12, turn * .12, 1, 1, () => {
    g.beginPath(); g.ellipse(0, 0, s * .25, s * .235, 0, 0, TAU); ink(g, HAWK.low, 1.5, HAWK.edge); const X = turn * s * .1;
    g.beginPath(); g.ellipse(X, s * .05, s * .18, s * .17, 0, 0, TAU); g.fillStyle = HAWK.hi; g.fill();
    for (const m of [-1, 1]) { const x = X + m * s * .1, z = 1 - .35 * Math.max(0, m * turn); if (lit > 0) { const l = g.createRadialGradient(x, -s * .01, 0, x, -s * .01, s * .2); l.addColorStop(0, `rgba(255, 224, 120, ${.9 * lit})`); l.addColorStop(1, 'rgba(255, 200, 80, 0)'); g.fillStyle = l; g.fillRect(x - s * .2, -s * .21, s * .4, s * .4); } g.beginPath(); g.ellipse(x, -s * .01, s * .062 * z, s * .062, 0, 0, TAU); ink(g, '#ffd75e', 1.1, HAWK.edge); g.beginPath(); g.arc(x + turn * s * .015, -s * .01, s * .026, 0, TAU); g.fillStyle = DARK; g.fill(); g.strokeStyle = HAWK.edge; g.lineWidth = s * .045; g.beginPath(); g.moveTo(x - m * s * .07, -s * .045); g.lineTo(x + m * s * .08, -s * .095); g.stroke(); }
    g.beginPath(); g.moveTo(X * 1.3 - s * .05, s * .03); g.quadraticCurveTo(X * 1.7, -s * .01, X * 1.3 + s * .05, s * .03); g.quadraticCurveTo(X * 1.7 + s * .035, s * .14, X * 1.9, s * .19); g.quadraticCurveTo(X * 1.3 - s * .055, s * .14, X * 1.3 - s * .05, s * .03); g.closePath(); ink(g, '#f0b94a', 1.2, HAWK.edge);
  });
}

/** Дух единорога: шея и голова в профиль, смотрит вправо, шея уходит вниз из нуля. s — рост; nod — кивок; t качает гриву. @param {G} g @param {number} s @param {number} nod @param {number} t @param {number} shake встряхнул гривой 0…1 @returns {P} где остриё рога, в своих осях */
export function unicorn(g, s, nod, t, shake) {
  const edge = '#54507e', l = g.createLinearGradient(0, -s, 0, 0); l.addColorStop(0, '#ffffff'); l.addColorStop(.5, '#e6ecff'); l.addColorStop(1, 'rgba(190, 200, 246, .75)');
  const hx = s * .1, hy = -s * .72, tip = /** @type {P} */ ([hx + Math.cos(nod) * s * .28 + Math.sin(nod) * s * .6, hy + Math.sin(nod) * s * .28 - Math.cos(nod) * s * .6]);
  const lock = (/** @type {number} */ i, /** @type {number} */ n, /** @type {boolean} */ far) => { // пряди гривы: корень на шее, конец летит следом
    const q = i / n, x = mix(hx - s * .1, -s * .3, q), y = mix(hy - s * .1, -s * .04, q), w = Math.sin(t / 150 - q * 3) * .14 + shake * Math.sin(t / 42 - q * 4) * .4, L = s * mix(.34, .4, q);
    limb(g, /** @type {P[]} */ (Array.from({ length: 9 }, (_, j) => { const z = j / 8, a = Math.PI * (.86 - .16 * q) + w * z * 2 - z * .55; return [x + Math.cos(a) * L * z, y + Math.sin(a) * L * z * .8 + z * z * s * .06]; })), s * .13, [['#c9b6ff', '#a9e2ff', '#ffd0ea'][i % 3], '#ffffff', far ? '' : edge]);
  };
  // шея
  g.beginPath(); g.moveTo(-s * .4, s * .04); g.bezierCurveTo(-s * .34, -s * .4, -s * .2, -s * .74, hx - s * .06, hy - s * .12); g.lineTo(hx + s * .16, hy + s * .1); g.bezierCurveTo(s * .12, -s * .42, s * .2, -s * .2, s * .36, s * .04); g.closePath(); ink(g, l, 1.8, edge);
  at(g, hx, hy, nod, 1, 1, () => {
    // рог с витком
    at(g, s * .1, -s * .1, .32, 1, 1, () => { g.beginPath(); g.moveTo(-s * .045, 0); g.lineTo(s * .0, -s * .54); g.lineTo(s * .045, 0); g.closePath(); ink(g, '#fff1c4', 1.5, '#8a6a34'); g.strokeStyle = 'rgba(176, 130, 60, .8)'; g.lineWidth = s * .014; for (let i = 0; i < 7; i++) { const q = i / 7, b = s * .045 * (1 - q); g.beginPath(); g.moveTo(-b, -s * .54 * q); g.lineTo(b * .9, -s * .54 * (q + .07)); g.stroke(); } });
    for (const e of [.02, -.07]) { g.beginPath(); g.moveTo(s * (e - .05), -s * .1); g.quadraticCurveTo(s * (e - .07), -s * .26, s * (e + .02), -s * .33); g.quadraticCurveTo(s * (e + .08), -s * .2, s * (e + .06), -s * .09); g.closePath(); ink(g, e > 0 ? '#e9defa' : '#ffffff', 1.4, edge); }
    // голова: лоб, храп, губы, скула
    g.beginPath(); g.moveTo(-s * .1, -s * .1); g.quadraticCurveTo(s * .08, -s * .2, s * .22, -s * .06); g.quadraticCurveTo(s * .36, s * .06, s * .46, s * .16); g.quadraticCurveTo(s * .52, s * .24, s * .44, s * .29); g.quadraticCurveTo(s * .34, s * .33, s * .24, s * .25); g.quadraticCurveTo(s * .12, s * .3, -s * .02, s * .24); g.quadraticCurveTo(-s * .16, s * .1, -s * .1, -s * .1); g.closePath(); const face = g.createLinearGradient(0, -s * .2, s * .1, s * .34); face.addColorStop(0, '#ffffff'); face.addColorStop(1, '#d9e0ff'); ink(g, face, 1.8, edge);
    g.beginPath(); g.ellipse(s * .14, s * .0, s * .034, s * .042, .3, 0, TAU); g.fillStyle = '#3a3468'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .15, -s * .015, s * .013, 0, TAU); g.fill();
    g.strokeStyle = edge; g.lineWidth = s * .016; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * .08, -s * .06); g.quadraticCurveTo(s * .15, -s * .09, s * .2, -s * .035); g.stroke(); g.beginPath(); g.ellipse(s * .44, s * .2, s * .014, s * .02, .5, 0, TAU); g.fillStyle = edge; g.fill(); g.beginPath(); g.moveTo(s * .44, s * .27); g.quadraticCurveTo(s * .38, s * .25, s * .33, s * .26); g.stroke();
    g.beginPath(); g.arc(s * .02, s * .1, s * .13, -.2, 1.6); g.strokeStyle = 'rgba(84, 80, 126, .4)'; g.stroke();
  });
  for (let i = 5; i >= 0; i--) lock(i, 5, false);
  return tip;
}

// ── ОГОНЬ ──

/** Язык пламени от основания в нуле вверх: слои от края к сердцу. @param {G} g @param {number} w полуширина @param {number} h @param {number} t @param {string[]} c @param {number} [lean] */
export function flame(g, w, h, t, c, lean = 0) {
  c.forEach((col, i) => {
    const z = 1 - i * .27, W = w * z, H = h * (1 - i * .24), s = (/** @type {number} */ q) => Math.sin(t / 62 - q * 4.4 + i) * w * .24 * q + lean * h * q * q;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-W * 1.25, -H * .04, -W * 1.2 + s(.4), -H * .42, -W * .34 + s(.7), -H * .66); g.quadraticCurveTo(-W * .16 + s(.9), -H * .84, s(1), -H); g.quadraticCurveTo(W * .5 + s(.85), -H * .7, W * .62 + s(.6), -H * .5); g.bezierCurveTo(W * 1.24 + s(.3), -H * .26, W * 1.1, -H * .02, 0, 0); g.closePath(); g.fillStyle = col; g.fill();
  });
}
export const WILD = ['#c2401a', '#f58a2c', '#ffd15c', '#fff6cf'];
/** Дух дикого огня: тело из пламени, рога-ветки с угольками на концах, глаза. Стоит на нуле. @param {G} g @param {number} s рост @param {number} t @param {number} lean @param {number} grow рога выросли 0…1 @param {string[]} [c] */
export function wildfire(g, s, t, lean, grow, c = WILD) {
  const hx = Math.sin(t / 150) * s * .02 + lean * s * .4, hy = -s * .62;
  if (grow > 0) for (const m of [-1, 1]) { // ветки
    const P = (/** @type {number} */ q) => /** @type {P} */ ([hx + m * s * (.1 + .26 * q + .06 * Math.sin(q * 3)), hy - s * (.06 + .36 * q * grow)]), run = (/** @type {number} */ a, /** @type {number} */ b, /** @type {(q: number) => P} */ f) => /** @type {P[]} */ (Array.from({ length: 7 }, (_, i) => f(mix(a, b, i / 6))));
    limb(g, run(0, grow, P), s * .075, ['#5a3322', '#c98a4e', DARK]);
    for (const [u, L, a] of [[.35, .17, -.5], [.62, .15, -2.4], [.82, .12, -.7]]) { if (grow < u) continue; const [x, y] = P(u), z = pop((grow - u) / (1 - u)); const b = m > 0 ? a : Math.PI - a; limb(g, run(0, z, (q) => [x + Math.cos(b) * L * s * q, y + Math.sin(b) * L * s * q]), s * .045, ['#5a3322', '#c98a4e', DARK]); g.beginPath(); g.arc(x + Math.cos(b) * L * s * z, y + Math.sin(b) * L * s * z, s * .026 * z, 0, TAU); g.fillStyle = '#ffd15c'; g.fill(); }
  }
  g.save(); g.lineJoin = 'round'; flame(g, s * .34, s * .98, t, [DARK], lean * .5); g.restore();
  at(g, 0, -s * .01, 0, .93, .95, () => flame(g, s * .34, s * .98, t, c, lean * .5));
  for (const m of [-1, 1]) { g.beginPath(); g.ellipse(hx * .6 + m * s * .085, -s * .34, s * .034, s * .055, m * .25, 0, TAU); g.fillStyle = '#5a1f10'; g.fill(); }
}

// ── РАСТЕНИЯ ──

/** Лист: черешок в нуле, растёт вправо. @param {G} g @param {number} r @param {string} c @param {string} [vein] */
export function leaf(g, r, c, vein = 'rgba(20, 50, 24, .5)') {
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .3, -r * .5, r * .8, -r * .36, r * 1.1, 0); g.bezierCurveTo(r * .8, r * .36, r * .3, r * .5, 0, 0); g.closePath(); ink(g, c, .9, 'rgba(18, 34, 20, .75)');
  g.beginPath(); g.moveTo(r * .1, 0); g.lineTo(r * .95, 0); g.strokeStyle = vein; g.lineWidth = .8; g.stroke();
}
const GREEN = ['#5fa04a', '#7fbf5a', '#3f7f46', '#9ccf6a'];
/** Ветвь растёт по дороге f(0…1): кора, веточки, листья раскрываются следом. @param {G} g @param {(q: number) => P} f @param {number} grow @param {number} w толщина @param {number} r лист @param {number} n листьев @param {number} t @param {string[]} [c] @param {number} [sag] листья сникли 0…1 */
export function bough(g, f, grow, w, r, n, t, c = GREEN, sag = 0) {
  if (grow <= .02) return;
  const N = 22; limb(g, Array.from({ length: N + 1 }, (_, i) => f(i / N * grow)), w, ['#6b4a30', '#a98158', DARK]);
  for (let i = 0; i < n; i++) {
    const q = (i + .6) / n, z = pop(clamp((grow - q) / .16)) * (1 - .5 * sag); if (z <= .02 || q > grow) continue;
    const [x, y] = f(q), [u, v] = f(Math.min(1, q + .02)), a = Math.atan2(v - y, u - x), m = i % 2 ? 1 : -1, b = a + m * mix(.95, .5, hash(i)) + Math.sin(t / 210 + i) * .09 + sag * m * .5;
    at(g, x, y, b, z, z, () => leaf(g, r * mix(.75, 1.15, hash(i + 9)), c[i % c.length]));
    if (i % 3 === 0) at(g, x, y, a - m * .8, z, z, () => leaf(g, r * .72, c[(i + 1) % c.length]));
  }
}
/** Росток из двух листков. @param {G} g @param {number} x @param {number} y @param {number} h @param {number} q @param {string} [c] */
export function sprout(g, x, y, h, q, c = '#8fd45e') {
  const z = pop(q); if (z <= .02) return;
  g.strokeStyle = '#4e8f3a'; g.lineWidth = Math.max(1.4, h * .13); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * .1, y - h * .5 * z, x, y - h * .8 * z); g.stroke();
  for (const m of [-1, 1]) at(g, x, y - h * .8 * z, m > 0 ? -.5 : Math.PI + .5, z, z, () => leaf(g, h * .52, c));
}
/** Луговой цветок: kind 0 ромашка, 1 василёк, 2 мак, 3 колокольчик. open 0…1. @param {G} g @param {number} r @param {number} kind @param {number} open */
export function meadow(g, r, kind, open) {
  const z = pop(open); if (z <= .03) return;
  if (kind === 3) { g.beginPath(); g.moveTo(-r * .5 * z, r * .1); g.bezierCurveTo(-r * .6 * z, -r * .9, r * .6 * z, -r * .9, r * .5 * z, r * .1); for (let i = 0; i < 3; i++) { const x = r * z * (.5 - (i + .5) / 3); g.lineTo(x, r * .36 * z); g.lineTo(r * z * (.5 - (i + 1) / 3), r * .1); } g.closePath(); ink(g, '#9c8df0', 1, '#3b2f73'); return; }
  const [n, L, b, col, line, core] = /** @type {[number, number, number, string, string, string]} */ ([[11, 1, .17, '#fffdf2', '#7d7658', '#ffc93c'], [8, .95, .24, '#5f8bf2', '#233a80', '#2f3f8a'], [4, .95, .56, '#ee5a45', '#7a1f1c', '#2b2130']][kind]);
  for (let i = 0; i < n; i++) at(g, 0, 0, i / n * TAU, 1, z, () => { g.beginPath(); if (kind === 1) { g.moveTo(0, 0); g.lineTo(-r * b, -r * L * .8); g.lineTo(-r * b * .4, -r * L * .72); g.lineTo(0, -r * L); g.lineTo(r * b * .4, -r * L * .72); g.lineTo(r * b, -r * L * .8); g.closePath(); } else g.ellipse(0, -r * L * .56, r * b, r * L * .46, 0, 0, TAU); ink(g, col, .9, line); });
  g.beginPath(); g.arc(0, 0, r * .28, 0, TAU); ink(g, core, .8, line);
}

// ── ГРИБЫ ──

/** Гриб на ножке, основание в нуле. grow 0…1, sag — сник. @param {G} g @param {number} h @param {number} grow @param {number} lean @param {string[]} c шляпка, свет, ножка @param {number} [sag] */
export function shroom(g, h, grow, lean, c, sag = 0) {
  const z = pop(grow); if (z <= .03) return;
  const H = h * z * (1 - .6 * sag), x = lean * h * z + sag * h * .3, r = h * .46 * Math.max(.3, inn(clamp(grow * 1.1), 1.4)) * (1 - .2 * sag);
  limb(g, [[0, 0], [x * .3, -H * .35], [x * .7, -H * .7], [x, -H * .98]], h * .24, [c[2], '#ffffff', DARK]); g.beginPath(); g.moveTo(-h * .08, 0); g.lineTo(x - h * .055, -H * .9); g.lineTo(x + h * .055, -H * .9); g.lineTo(h * .08, 0); g.closePath(); ink(g, c[2], 1.1);
  at(g, x, -H * .92, lean * .9 + sag * .7, 1, 1, () => {
    g.beginPath(); g.ellipse(0, 0, r * .92, r * .22, 0, 0, TAU); ink(g, '#8f7a86', 1.1); g.beginPath(); g.moveTo(-r, r * .06); g.bezierCurveTo(-r * .95, -r * .9, r * .95, -r * .9, r, r * .06); g.quadraticCurveTo(0, r * .3, -r, r * .06); g.closePath(); ink(g, c[0], 1.4);
    g.fillStyle = c[1]; for (const [X, Y, b] of [[-.45, -.32, .13], [.1, -.5, .16], [.52, -.22, .11]]) { g.beginPath(); g.ellipse(X * r, Y * r, b * r * 1.2, b * r * .85, X * .5, 0, TAU); g.fill(); }
  });
}
/** Полка трутовика: растёт из стенки вправо. @param {G} g @param {number} r @param {number} grow @param {string[]} c */
export function shelf(g, r, grow, c) {
  const z = pop(grow); if (z <= .03) return; const L = r * 1.15 * z, b = r * .85 * z;
  g.beginPath(); g.moveTo(0, -b * .55); g.bezierCurveTo(L * .7, -b * .75, L * 1.15, -b * .1, L, b * .2); g.quadraticCurveTo(L * .5, b * .55, 0, b * .5); g.closePath(); ink(g, c[0], 1.4);
  g.lineWidth = Math.max(1, r * .1); g.lineCap = 'round'; [c[1], c[2]].forEach((v, i) => { const q = .82 - i * .3; g.strokeStyle = v; g.beginPath(); g.moveTo(r * .06, -b * .5 * q); g.bezierCurveTo(L * .7 * q, -b * .72 * q, L * 1.1 * q, -b * .1, L * q, b * .16); g.stroke(); });
}
/** Дождевик: круглый гриб, полный спор. squash — сплющен. @param {G} g @param {number} r @param {number} a @param {number} squash */
export function puffball(g, r, a, squash) {
  g.save(); g.scale(1 + squash * .3, 1 - squash * .35); g.rotate(a); const l = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); l.addColorStop(0, '#fbf6e4'); l.addColorStop(.65, '#d9ceb4'); l.addColorStop(1, '#9c8f86');
  g.beginPath(); for (let i = 0; i <= 18; i++) { const b = i / 18 * TAU; g.lineTo(Math.cos(b) * r * (1 + .05 * Math.sin(b * 5)), Math.sin(b) * r * (.94 + .04 * Math.cos(b * 3))); } g.closePath(); ink(g, l, 1.6);
  g.fillStyle = 'rgba(120, 104, 100, .55)'; for (let i = 0; i < 9; i++) { const b = i * 2.4, d = r * .82 * Math.sqrt(hash(i)); g.beginPath(); g.arc(Math.cos(b) * d, Math.sin(b) * d, r * .07, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, -r * .72, r * .16, r * .09, 0, 0, TAU); g.fillStyle = '#5c4b52'; g.fill(); g.restore();
}
/** Нить грибницы с боковыми отростками: растёт по дороге f до доли q. @param {G} g @param {(q: number) => P} f @param {number} q @param {number} w @param {number} seed @param {number} [a] */
export function thread(g, f, q, w, seed, a = 1) {
  if (q <= .01) return; const N = 20, pts = Array.from({ length: N + 1 }, (_, i) => f(i / N * q)); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = a;
  const twigs = [.1, .2, .31, .43, .54, .66, .78, .9].flatMap((u, i) => { const z = clamp((q - u) / .2); if (!z) return []; const [x, y] = f(u), [X, Y] = f(u + .02), m = (i + seed) % 2 ? 1 : -1, b = Math.atan2(Y - y, X - x) + m * mix(.5, 1.1, hash(seed + i)), L = w * mix(5, 13, hash(seed * 3 + i)) * z, P = (/** @type {number} */ k) => [x + Math.cos(b + m * k * .7) * L * k, y + Math.sin(b + m * k * .7) * L * k], e = P(.55), c = b - m * .5; return [[[x, y], P(.3), P(.6), P(1)], [e, [e[0] + Math.cos(c) * L * .3, e[1] + Math.sin(c) * L * .3], [e[0] + Math.cos(c + m * .4) * L * .5, e[1] + Math.sin(c + m * .4) * L * .5]]]; });
  for (const [lw, col] of /** @type {[number, string][]} */ ([[w + 1.4, 'rgba(48, 58, 54, .5)'], [w, '#c3cfbd'], [w * .35, '#f2f7ec']])) { g.strokeStyle = col; g.lineWidth = lw; poly(g, pts); g.stroke(); g.lineWidth = lw * .55; g.beginPath(); for (const p of twigs) p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const [x, y] = pts[N]; g.fillStyle = '#f6fff0'; g.beginPath(); g.arc(x, y, w * .9, 0, TAU); g.fill(); g.globalAlpha = 1;
}
/** Зомби, поднятый грибом: сутулый, вместо макушки шляпка, руки болтаются. Стоит на нуле. @param {G} g @param {number} s @param {number} step шаг в радианах @param {number} lean */
export function myco(g, s, step, lean) {
  const a = Math.sin(step) * .4, skin = ['#93a888', '#cfdcbc', DARK];
  for (const m of [-1, 1]) limb(g, [[m * s * .08, -s * .42], [m * s * .12 + a * m * s * .1, -s * .2], [m * s * .12 + a * m * s * .3, 0]], s * .2, skin);
  at(g, 0, -s * .4, lean, 1, 1, () => {
    g.beginPath(); g.moveTo(-s * .18, s * .06); g.quadraticCurveTo(-s * .26, -s * .3, -s * .1, -s * .36); g.lineTo(s * .14, -s * .34); g.quadraticCurveTo(s * .26, -s * .2, s * .17, s * .06); g.lineTo(s * .06, s * .0); g.lineTo(0, s * .07); g.lineTo(-s * .08, 0); g.closePath(); ink(g, '#6d6a58', 1.5);
    for (const m of [-1, 1]) limb(g, [[m * s * .18, -s * .28], [m * s * .3 + a * s * .1, -s * .1], [m * s * .26 + a * s * .22, s * .1]], s * .14, skin);
    g.beginPath(); g.ellipse(s * .03, -s * .46, s * .15, s * .16, 0, 0, TAU); ink(g, skin[0], 1.5); g.fillStyle = '#e6ffc0'; for (const x of [-.02, .1]) { g.beginPath(); g.arc(x * s, -s * .45, s * .026, 0, TAU); g.fill(); }
    at(g, s * .03, -s * .5, -.1, 1, 1, () => { g.beginPath(); g.moveTo(-s * .27, 0); g.bezierCurveTo(-s * .24, -s * .27, s * .24, -s * .27, s * .27, 0); g.quadraticCurveTo(0, s * .08, -s * .27, 0); g.closePath(); ink(g, '#c9a06a', 1.5); g.fillStyle = '#f4e3b8'; for (const [x, y] of [[-.12, -.1], [.04, -.15], [.15, -.07]]) { g.beginPath(); g.arc(x * s, y * s, s * .03, 0, TAU); g.fill(); } });
  });
}
/** Пчелиный бальзам: густая капля, хвост вверх. @param {G} g @param {number} r */
export function honey(g, r) {
  g.beginPath(); g.moveTo(0, -r * 2.1); g.bezierCurveTo(r * .2, -r, r, -r * .5, r, r * .1); g.arc(0, r * .1, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .5, -r * .2, -r, 0, -r * 2.1); g.closePath(); const l = g.createLinearGradient(-r, 0, r, 0); l.addColorStop(0, '#ffd877'); l.addColorStop(1, '#d98a1e'); ink(g, l, 1.1, '#7a4310');
  g.fillStyle = 'rgba(255, 252, 230, .85)'; g.beginPath(); g.ellipse(-r * .38, -r * .1, r * .2, r * .34, .4, 0, TAU); g.fill();
}
