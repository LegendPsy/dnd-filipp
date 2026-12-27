// ЧАСТЬ «ЗАКЛИНАНИЯ 5 КРУГА, ПЕРВАЯ ПОЛОВИНА»: что ПОЯВЛЯЕТСЯ, оживает и притворяется. Остальное: spells5a.js, spells5a-field.js.
//
// СЦЕНАРИИ
//  наблюдение (держим) — из нажатой поднялся хрустальный шар, туман в нём разошёлся, и там видна дальняя плитка, выпуклая, как в капле. У той над
//    плечом открылся дымчатый глаз. Она почувствовала взгляд, обернулась налево, направо, и в шаре она делает то же самое.
//  оживление вещей (держим) — из-за края посыпались обычные вещи, упали, лежат на боку. Искра коснулась каждой: вздрогнули, выросли ножки, встали,
//    построились, поклонились. Сколько их и какие, как выбрано: десять мелких, пять средних, два больших или один платяной шкаф.
//  усиление навыка (держим) — соседняя жонглирует тремя мячами и роняет. Нажатая тронула её; теперь мячей пять, и ни один не падает.
//  призыв духа дракона (держим) — брошен медальон с выгравированным драконом: стукнул, покачался, лёг. Линии гравировки налились светом, отстали от
//    металла, поднялись и стали живым драконом. Взмах, круг над листом.
//  фальшивый двойник (держим) — из нажатой вышел стеклянный контур и крадётся за спинами. А двойник на её месте раскланивается, и все смотрят на
//    него. Контур хлопнул соседнюю сзади: та подпрыгнула, обернулась, никого.
//  чувства двойника — глаза снялись с нажатой, перелетели на двойника-соседку, та моргает и озирается. Нажатая слепа: шарит, натыкается на соседей.
//    Глаза вернулись.
//  высшее восстановление — соседняя окаменела снизу доверху и потрескалась. Упал алмаз, раскололся в пыль, пыль стекла в трещины, и они засветились.
//    Каменная корка отваливается кусками, под ней живая плитка: потянулась.
//  пробуждение разума — на нажатой растёт куст. К нему подкатился агат и ушёл в листья. Куст открыл глаза, посмотрел налево, направо, вытащил корни
//    из земли, сделал первые шаги, сказал первое слово и ушёл гулять.
//  позвать растение — тот, кого разбудили (куст или дерево), выдирается из листа и топает по плиткам к «Призванным», они под ним приседают.
//  сотворение — нажатая тянет из воздуха тёмную тень на гончарный круг; та вертится и вытачивается: бочонок, мраморная ваза, золотой кубок, гранёный
//    самоцвет или адамантовая булава, что выбрали. Снизу вверх стала настоящей и упала со своим весом.

import { part, mix, inn, out, both, rnd, clamp, press, shove, RAMP } from '../kit.js';
import { shot } from '../shot.js';
import { tug } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { entered, faraway, tabOf } from './sorcerer-craft.js';
import { speech, rune } from './spells2c-draw.js';
import { LEAF, above, beats, cards, dust, fit, go, hump, roomy, twin } from './spells5a-kit.js';
import { CASE, TAU, agate, at, ball, dragonFly, hash, jewel, line, medallion, orb, poly, pop, run, shrub, thing, treant, turned, watcher } from './spells5a-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {[number, number]} P */
const DARK = '#17141f';

/** @type {Scene} */
export const scrying = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, R = clamp(v.w * .17, 56 * k, 78 * k), [X, y1] = fit(w, me.x, me.t + me.h * .3, R * 1.05, R * 2.3), Y = y1 - R * 1.2, RISE = [60, 420], CLEAR = [480, 800], FEEL = 900, TURN = [980, 1460], ms = 1620, all = cards(w).filter((p) => Math.hypot(p.x - X, p.y - Y) > R + p.w * .4), p = all.sort((a, b) => Math.abs(Math.hypot(a.x - me.x, a.y - me.y) - 300 * k) - Math.abs(Math.hypot(b.x - me.x, b.y - me.y) - 300 * k))[0] || faraway(w, 260), eye = 15 * k, up = p.t - v.t > eye * 2.4, ex = p.x + p.w * .5 * (p.x > v.x ? -.7 : .7), ey = up ? p.t - eye * .9 : p.t + p.h + eye * 1.1;
  /** @type {HTMLCanvasElement | undefined} */ let pic; const pose = (/** @type {number} */ t) => { const j = hump(t, FEEL, FEEL + 150), u = part(t, ...(/** @type {P} */ (TURN))), a = Math.sin(u * TAU) * Math.sin(u * Math.PI) ** .4; return { x: a * 13 * k, y: -8 * k * j, r: a * 8, sx: 1 - .16 * Math.abs(a), sy: 1 + .05 * j }; };
  const tick = beats([RISE[0], FEEL], (i) => { if (!i) dust(w, me.x, me.t + 4, me.w * .4, 8); else for (let j = 0; j < 7; j++) F.spark(p.x + rnd(-1, 1) * p.w * .5, p.t, rnd(-50, 50), rnd(-110, -40), 'mana', { life: .35 }); });
  return { ms, begin() { pic = shot(p.el)?.canvas; go(w, me, 0, 460, (t) => ({ y: 6 * hump(t, 0, 300), sy: 1 - .07 * hump(t, 0, 300), x: Math.sin(t / 16) * hump(t, 60, 400) })); if (p.el !== me.el) go(w, p, FEEL, TURN[1], pose, 60); }, step(t, o) {
    tick(t); const q = pop(part(t, ...(/** @type {P} */ (RISE)))), fog = 1 - .97 * both(part(t, ...(/** @type {P} */ (CLEAR)))) + part(o, -60, 60), [x, y, z] = w.pull(X, Y + (1 - q) * R * 1.4 + Math.sin(t / 240) * 2 * k, o), s = pose(t);
    // глаз над плечом: дымчатый, смотрит ей в затылок
    const open = pop(part(t, 640, 800)) * (1 - part(o, 0, 120)) * (1 - .9 * hump(t, 1240, 1330)); if (open > .03) { g.save(); g.globalAlpha = .86; at(g, ex + Math.sin(t / 200) * 2, ey, 0, 1, 1, () => watcher(g, eye, open, clamp((p.x + (s.x || 0) * 3 - ex) / 40, -1, 1), up ? .8 : -.8)); g.restore(); }
    if (q <= .02 || z >= 1) return; F.light(lo, x, y, R * 2.1, .4 * q * (1 - z), '130, 160, 255');
    at(g, x, y, 0, q * (1 - z * .94), q * (1 - z * .94), () => orb(g, R, Math.min(1, fog), t, () => { // в шаре: небо, лист и та плитка, выпуклая, посередине
      const l = g.createLinearGradient(0, -R, 0, R); l.addColorStop(0, '#26356e'); l.addColorStop(1, '#5b4a86'); g.fillStyle = l; g.fillRect(-R, -R, R * 2, R * 2); if (!pic) return; const W = R * 1.62, H = Math.min(W * p.h / p.w, R * 1.5), N = 26; g.fillStyle = 'rgba(255, 255, 255, .13)'; for (const [a, b] of [[-1.25, 0], [1.25, 0], [0, -1.35], [0, 1.35], [-1.25, -1.35], [1.25, 1.35], [1.25, -1.35], [-1.25, 1.35]]) { g.beginPath(); g.roundRect(a * W * .82 - W * .36 - s.x, b * H * .82 - H * .36, W * .72, H * .72, 8); g.fill(); }
      g.save(); g.translate(s.x * 1.4, s.y * 1.5); g.rotate(s.r * Math.PI / 180); g.scale(s.sx, s.sy); for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1, X1 = Math.sin(u * 1.25) / Math.sin(1.25) * W / 2, w1 = W / N * Math.cos(u * 1.05) * 1.35 + 1, h1 = H * (.78 + .32 * Math.cos(u * 1.45)); g.drawImage(/** @type {HTMLCanvasElement} */ (pic), i / N * /** @type {HTMLCanvasElement} */ (pic).width, 0, /** @type {HTMLCanvasElement} */ (pic).width / N, /** @type {HTMLCanvasElement} */ (pic).height, X1 - w1 / 2, -h1 / 2, w1, h1); } g.restore();
    }));
  } };
});

/** Какие вещи и сколько: по выбранному существу. @param {any} opts */
export const hoard = (opts) => { const l = [opts?.creature].flat().filter(Boolean).map(String), id = l[0] || 'animated-object-tiny', [n, s] = /huge/.test(id) ? [1, 132] : /large/.test(id) ? [2, 88] : /medium/.test(id) ? [5, 56] : /small/.test(id) ? [10, 46] : [10, 38]; return { n: clamp(l.length > 1 ? l.length : n, 1, 20), s, big: /huge/.test(id) }; };
/** @type {Scene} */
export const animateObjects = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, h = hoard(w.opts), s = Math.min(h.s * k, v.h * .24), gap = s * 1.16, per = Math.max(1, Math.min(h.n > 5 ? Math.ceil(h.n / 2) : h.n, Math.floor((v.w - 12) / gap))), rows = Math.ceil(h.n / per), [CX, base] = fit(w, me.x, clamp(me.t + me.h * .5, v.t + s * (1.3 + (rows - 1) * .9), v.t + v.h - 10), Math.min(v.w / 2 - 4, per * gap / 2), s * (1.25 + (rows - 1) * .9)), FALL = 400, WAKE = 800, UP = 200, BOW = [1330, 1520], ms = 1600;
  const all = Array.from({ length: h.n }, (_, i) => { const row = Math.floor(i / per), inRow = Math.min(per, h.n - row * per), x = CX + (i % per - (inRow - 1) / 2) * gap, y = base - (rows - 1 - row) * s * .95, start = above(w, x, y, 60 + s), T = 40 + 240 * hash(i * 3 + 1) * (h.n > 1 ? 1 : .2); return { i, x, y, start, land: T + FALL, wake: WAKE + 22 * i, k: h.big ? CASE : (i * 3 + 1) % CASE, side: hash(i * 7) > .5 ? 1 : -1 }; });
  const tick = beats(all.map((a) => a.land).sort((a, b) => a - b), (j) => { const a = all.slice().sort((m, n) => m.land - n.land)[j]; dust(w, a.x, a.y, s * .4, h.big ? 22 : 4); shove(S, { x: a.x, y: a.y }, { push: h.big ? 17 : h.s > 80 ? 11 : 4, far: h.big ? 260 : 90 }); });
  const lit = beats(all.map((a) => a.wake), (j) => { const a = all[j]; for (let i = 0; i < 9; i++) F.spark(a.x, a.y - s * .4, rnd(-110, 110), rnd(-150, 20), 'psy', { life: rnd(.2, .45) }); });
  return { ms, begin() { go(w, me, 0, 300, (t) => ({ r: -6 * hump(t, 0, 150) + 5 * hump(t, 140, 300) })); go(w, me, WAKE - 200, WAKE + 160, (t) => ({ sx: 1 + .06 * hump(t, WAKE - 200, WAKE + 160), sy: 1 + .06 * hump(t, WAKE - 200, WAKE + 160) })); }, step(t, o) {
    tick(t); lit(t); for (const a of all) {
      if (t < a.land - FALL) continue; const f = part(t, a.land - FALL, a.land), hop = Math.abs(Math.sin(part(t, a.land, a.land + 230) * Math.PI)) * s * .22, lie = a.side * (h.big ? 0 : 1.42), life = pop(part(t, a.wake + 60, a.wake + 60 + UP)), shiver = hump(t, a.wake - 20, a.wake + 130), bow = hump(t, ...(/** @type {P} */ (BOW))), step = (t - a.wake) / 62 + a.i, walk = part(t, a.wake + UP, a.wake + UP + 80) * (1 - part(t, BOW[0] - 60, BOW[0])), x0 = f < 1 ? mix(a.start[0], a.x, f) : a.x, y0 = f < 1 ? mix(a.start[1], a.y, inn(f, 1.6)) : a.y - hop - (Math.abs(Math.sin(step)) * walk * s * .1), [x, y, z] = w.pull(x0, y0, o - a.i * 9); if (z >= 1) continue;
      const run1 = part(o, 0, 80), r = f < 1 ? lie * f + (1 - f) * a.side * (6 - f * 6) : mix(lie, 0, life) + Math.sin(t / 11) * .13 * shiver + Math.sin(step) * .1 * walk + a.side * .36 * bow * (h.n > 1 ? 1 : .6);
      const low = Math.abs(Math.sin(Math.min(1.42, Math.abs(r)))) * s * .3; at(g, x, y - low * (1 - z), r * (1 - z), 1 - z * .92, (1 - z * .92) * (h.big && life < 1 && f >= 1 ? 1 - .04 * shiver : 1), () => thing(g, a.k, s, t, life, step * (run1 ? 1.8 : 1)));
      // искра бежит от нажатой к этой вещи
      const q = part(t, a.wake - 210, a.wake); if (q > 0 && q < 1) { const sx = mix(me.x, a.x, q), sy = mix(me.y, a.y - s * .4, q) - Math.sin(q * Math.PI) * 26 * k; g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, 2.6 * k, 0, TAU); g.fill(); if (often(.7)) F.spark(sx, sy, rnd(-30, 30), rnd(-30, 30), 'psy', { life: .28 }); }
    }
  } };
});

const BALLS = [['#ffe27a', '#e0483e'], ['#ffffff', '#3f8fe0'], ['#fff0a8', '#3fae62'], ['#ffd0ea', '#9a52d0'], ['#fff6d8', '#f08a2c']];
/** @type {Scene} */
export const skillEmpowerment = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = roomy(w, 84 * k, 140), top = p.t, H = clamp(top - v.t - 16 * k, 46 * k, 108 * k), A = Math.min(p.w * .36, 56 * k), r = 11.5 * k, DROP = 430, TOUCH = 700, FLOW = 800, ms = 1640, P1 = 380, P2 = 560, dx = Math.sign(p.x - me.x) || 1;
  /** Каскад: мяч летит с руки на руку. @param {number} u доля полного круга @param {number} h @returns {P} */
  const cascade = (u, h) => { const q = ((u % 1) + 1) % 1, half = q < .5, z = (q % .5) * 2, fly = Math.min(1, z / .8), s = half ? 1 : -1; if (z > .8) { const c = (z - .8) / .2; return [p.x + s * (A + Math.sin(c * Math.PI) * 6 * k), top - r + Math.sin(c * Math.PI) * 5 * k]; } return [p.x + s * mix(-A * .72, A, fly), top - r - h * 4 * fly * (1 - fly)]; };
  // уронила: каждый мяч летит, куда нёсся, бьётся о плитку и скачет с неё
  const lost = [0, 1, 2].map((i) => { const [x, y] = cascade(DROP / P1 / 2 + i / 3, H * .62); return { x, y, vx: (i - 1) * 110 * k + rnd(-14, 14), vy: -50 * k }; }), fall = (/** @type {typeof lost[0]} */ b, /** @type {number} */ t) => { let y = b.y, vy = b.vy; const G = 1500 * k; let T = t; for (let n = 0; n < 3; n++) { const hit = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, top - r - y))) / G; if (T < hit) break; T -= hit; y = top - r; vy = -(vy + G * hit) * .42; } return /** @type {P} */ ([b.x + b.vx * t, y + vy * T + G * T * T / 2]); };
  const tick = beats([DROP, TOUCH], (i) => { if (!i) { tug(S, p.el, 0, 6, 300, -4); return; } for (let j = 0; j < 30; j++) { const [x, y, nx, ny] = [p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, 0, -1]; F.spark(x, y, nx * 40 + rnd(-40, 40), ny * rnd(40, 170), 'gold', { life: rnd(.3, .6) }); } });
  return { ms, begin() { go(w, p, 0, DROP, (t) => ({ r: 3.4 * Math.sin(t / 48), y: 1.6 * Math.sin(t / 24) })); const L = Math.hypot(p.x - me.x, p.y - me.y) || 1, reach = Math.min(L * .24, 30 * k); go(w, me, TOUCH - 170, TOUCH + 210, (t) => { const z = both(part(t, TOUCH - 170, TOUCH)) * (1 - both(part(t, TOUCH + 40, TOUCH + 210))); return { x: (p.x - me.x) / L * reach * z, y: (p.y - me.y) / L * reach * z, r: dx * 5 * z }; }); S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.6) sepia(.35)', offset: .2 }, { filter: 'none' }], { delay: TOUCH, duration: 420 }); go(w, p, FLOW, ms + 80, (t) => ({ r: 1.8 * Math.sin((t - FLOW) / P2 * TAU), y: 1.4 * Math.sin((t - FLOW) / P2 * TAU * 2) }), 60); }, step(t, o) {
    tick(t); if (t < DROP) { const come = part(t, 0, 140); for (let i = 0; i < 3; i++) { const [x, y] = cascade(t / P1 / 2 + i / 3 + .015 * Math.sin(t / 31 + i), H * (.62 + .1 * Math.sin(t / 60 + i * 2))); at(g, x, y, 0, come, come, () => ball(g, r, BALLS[i], t / 70 + i)); } return; }
    if (t < TOUCH + 60) { const z = 1 - inn(part(t, TOUCH - 60, TOUCH + 60)); lost.forEach((b, i) => { const [x, y] = fall(b, (t - DROP) / 1000); if (z > 0) at(g, x, y, t / 80, z, z, () => ball(g, r, BALLS[i], 0)); }); }
    if (t < FLOW - 60) return; for (let i = 0; i < 5; i++) { const s = pop(part(t, FLOW - 60 + i * 55, FLOW + 90 + i * 55)), u = (t - FLOW) / P2 / 1.6 + i / 5, [x0, y0] = cascade(u, H), [x, y, z] = w.pull(x0, y0, o - i * 26); if (z >= 1 || s <= 0) continue; // за каждым ровный золотой след: ни один не дрогнет
      if (o < 0) { g.lineCap = 'round'; for (let j = 5; j > 0; j--) { const [a, b] = cascade(u - j * .012, H), [c, d] = cascade(u - (j - 1) * .012, H); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = `rgba(255, 214, 120, ${.5 * (1 - j / 6) * s})`; g.lineWidth = r * 1.3 * (1 - j / 7); g.stroke(); } } at(g, x, y, 0, s * (1 - z * .85), s * (1 - z * .85), () => ball(g, r, BALLS[i], t / 80 + i)); }
   
  } };
});

// чей дух: у цветных чешуя красная, у самоцветных лиловая и прозрачная, у металлических золотая
/** @type {Record<string, string[]>} */
const SPIRIT = { chromatic: ['#ffd9b8', '#ee5a3c', '#8f1f24', '#3a0a12'], gem: ['#ffffff', '#b59cff', '#5a3fc4', '#1d1250'], metallic: ['#fffbe0', '#f0c14a', '#a06a1c', '#3c2206'] };
/** @type {Scene} */
export const draconicSpirit = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k, f } = w, R = 33 * k, [X, y1] = fit(w, me.x, me.y + R, R * 1.4, R * 2.2), Y = y1 - R, LAND = 360, REST = 640, GLOW = [560, 860], LIFT = [860, 1180], FLY = 1180, ms = 1900, s0 = R * 1.36, SKIN = SPIRIT[w.opts?.pick?.['spirit-family']] || SPIRIT.gem, S1 = clamp(v.w * .36, 118 * k, 168 * k), [x0, y0] = above(w, X, Y);
  // круг над листом: из медальона вверх и по дуге обратно
  const rx = Math.min(v.w * .3, 200 * k * Math.min(1.6, f)), ry = Math.min(v.h * .22, 130 * k), sx = X < v.x ? 1 : -1, cx = clamp(X + sx * rx * .9, v.l + rx + S1 * .34, v.l + v.w - rx - S1 * .34), cy = clamp(Y - ry * .4, v.t + ry + 30 * k, v.t + v.h - ry - 30 * k), path = (/** @type {number} */ q) => { const a0 = Math.atan2((Y - cy) / ry, (X - cx) / rx), a = a0 + sx * q * TAU * .82, z = Math.min(1, q * 4), e = Math.hypot((X - cx) / rx, (Y - cy) / ry), m = mix(e, 1, both(z)); return /** @type {P} */ ([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]); };
  const tick = beats([LAND, LAND + 170, FLY], (i) => { if (i < 2) { shove(S, { x: X, y: Y }, { push: 9 - i * 5, far: 170 }); dust(w, X, Y + R * .5, R, 10 - i * 5); } else { shove(S, { x: X, y: Y }, { push: 10, far: 230 }); for (let j = 0; j < 26; j++) { const a = rnd(0, TAU); F.spark(X + Math.cos(a) * R, Y + Math.sin(a) * R, Math.cos(a) * rnd(60, 230), Math.sin(a) * rnd(60, 230), 'mana', { life: rnd(.3, .6) }); } } });
  return { ms, begin() { go(w, me, 0, 200, (t) => ({ y: 4 * hump(t, 0, 200) })); }, step(t, o) {
    tick(t); const fly = part(t, 20, LAND), wob = part(t, LAND + 170, REST), flat = t < LAND ? Math.cos(t / 48) : t < REST ? mix(.72, 1, out(wob)) * (1 - .1 * Math.sin(t / 26) * (1 - wob)) : 1, hop = Math.abs(Math.sin(part(t, LAND, LAND + 170) * Math.PI)) * 20 * k, glow = part(t, ...(/** @type {P} */ (GLOW))), lift = part(t, ...(/** @type {P} */ (LIFT)));
    const [mx, my, mz] = w.pull(X, Y, o - 60); if (t > 20 && mz < 1) at(g, t < LAND ? mix(x0, X, fly) : mx, t < LAND ? mix(y0, Y, inn(fly, 1.5)) : my - hop, t < REST ? Math.sin(t / 60) * .3 * (1 - wob) : 0, 1 - mz * .92, 1 - mz * .92, () => { medallion(g, R, flat); g.save(); g.scale(Math.max(.1, Math.abs(flat)), 1); g.translate(0, R * .1); g.globalAlpha = 1 - .72 * lift; dragonFly(g, s0, .1, 0, ['', '', '', glow > .02 ? `rgb(${Math.round(mix(76, 190, glow))}, ${Math.round(mix(42, 255, glow))}, ${Math.round(mix(16, 240, glow))})` : '#4c2a10'], 1); g.restore(); });
    F.light(lo, X, Y, R * 2.6, .6 * glow * (1 - part(t, FLY, FLY + 300)), '120, 240, 222');
    if (lift <= 0) return; const q = both(part(t, FLY, ms)) * .98, grown = part(t, LIFT[0] + 90, FLY + 160), live = part(t, LIFT[0] + 90, LIFT[1] + 40), [px, py] = q > 0 ? path(q) : [X, Y], [ax, ay] = path(q + .012), dir = q > 0 ? Math.atan2(ay - py, ax - px) + Math.PI / 2 : 0, turn = Math.min(1, q * 7), [x, y, z] = w.pull(px, py - (1 - part(q, 0, .2)) * 26 * k * out(lift), o); if (z >= 1) return; const sz = mix(s0, S1, both(grown)) * (1 - z * .92), flap = Math.sin(t / 78);
    const a = o > 0 ? Math.atan2(w.c.y - y, w.c.x - x) + Math.PI / 2 : dir; let d = (o > 0 ? mix(dir, dir + Math.atan2(Math.sin(a - dir), Math.cos(a - dir)), Math.min(1, z * 6)) : Math.atan2(Math.sin(dir), Math.cos(dir)) * turn);
    if (q > 0) w.gaps(lo, () => at(lo, x + 16 * k, y + 34 * k, d, 1, 1, () => { lo.globalAlpha = .3 * (1 - z); lo.fillStyle = '#05080c'; lo.beginPath(); lo.ellipse(0, 0, sz * .1, sz * .42, 0, 0, TAU); lo.ellipse(0, -sz * .04, sz * .5, sz * .13, 0, 0, TAU); lo.fill(); }));
    at(g, x, y, d, 1, 1, () => { if (live < 1) { g.save(); g.globalAlpha = 1 - live; dragonFly(g, sz, flap * .4, t / 160, ['', '', '', SKIN[0]], 1); g.restore(); } if (live > 0) { g.save(); g.globalAlpha = live * .96; dragonFly(g, sz, flap, t / 130, SKIN); g.restore(); } }); if (q > .05 && often(.8)) F.dot('s', x + rnd(-.3, .3) * sz, y + rnd(-.2, .2) * sz, rnd(-20, 20), rnd(-10, 40), { ramp: [[.4, '#e8fff8'], [1, '#2a9aa0']], r: rnd(.8, 2), life: .6, fall: 40 });
  } };
});

/**
 * Место у чужой плитки, где встать самому: не за краем экрана и не поверх неё.
 * @param {World} w @param {Tile} p @param {number} x @param {number} y @returns {P}
 */
function nook(w, p, x, y) {
  const { me, view: v, k } = w, X = clamp(x, v.l + me.w * .5, v.l + v.w - me.w * .5), over = Math.abs(X - p.x) < p.w * .45 && Math.abs(y - p.y) < p.h * .6;
  return [X, clamp(over ? p.y + (y >= p.y ? 1 : -1) * (p.h * .5 + me.h * .34 + 4 * k) : y, v.t + me.h * .5, v.t + v.h - me.h * .5)];
}

/** @type {Scene} */
export const mislead = timed((w) => {
  const { F, hi: g, me, k } = w, p = foe(w, 170), T = { out: [90, 330], walk: [330, 1130], tap: 1200 }, ms = 1660, far = Math.hypot(p.x - me.x, p.y - me.y) || 1, ux = (p.x - me.x) / far, uy = (p.y - me.y) / far, nx = -uy, ny = ux, side = (() => { const m = Math.min(90 * k, far * .5), c = [1, -1].map((s) => { const x = (me.x + p.x) / 2 + nx * m * s, y = (me.y + p.y) / 2 + ny * m * s, v = w.view; return Math.min(x - v.l, v.l + v.w - x, y - v.t, v.t + v.h - y); }); return c[0] >= c[1] ? 1 : -1; })(), bend = Math.min(80 * k, far * .45) * side, behind = nook(w, p, p.x + ux * (p.w * .32 + 14 * k), p.y + uy * (p.h * .5 + 16 * k));
  /** @type {HTMLCanvasElement | undefined} */ let pic; const path = (/** @type {number} */ q) => { const m = Math.sin(q * Math.PI); return /** @type {P} */ ([mix(me.x, behind[0], q) + nx * bend * m, mix(me.y, behind[1], q) + ny * bend * m]); };
  // крадётся перебежками: шаг, замерла, шаг
  const sneak = (/** @type {number} */ t) => { const u = part(t, ...(/** @type {P} */ (T.walk))) * 4, i = Math.min(3, Math.floor(u)); return (i + both(part(u - i, 0, .66))) / 4; };
  const tick = beats([T.tap], () => { go(w, p, T.tap, T.tap + 440, (t) => { const u = part(t, T.tap, T.tap + 440); return { x: -ux * 18 * k * hump(u, 0, .5), y: -16 * k * hump(u, 0, .45) - uy * 10 * k * hump(u, 0, .5), r: (u > .4 ? 1 : 0) * 9 * Math.sin((u - .4) * 14) * (1 - u) }; }, 40); for (let i = 0; i < 9; i++) F.spark(p.x + ux * p.w * .4, p.y + uy * p.h * .4, rnd(-120, 120), rnd(-140, 30), 'steel', { life: .3 }); });
  return { ms, begin() { pic = shot(me.el)?.canvas; const bows = [430, 780, 1240]; go(w, me, 60, ms, (t) => { const b = bows.reduce((a, x) => a + hump(t, x, x + 300), 0), s = Math.sin(t / 330) * (1 - b) * .6 * part(t, 300, 400) * (1 - part(t, ms - 200, ms)); return { y: 9 * k * b, r: 10 * hump(t, bows[0], bows[0] + 300) - 10 * hump(t, bows[1], bows[1] + 300) + 9 * hump(t, bows[2], bows[2] + 300) + s * 3, sy: 1 - .16 * b, sx: 1 + .02 * b }; }, 90);
    for (const n of cards(w)) { const d = Math.hypot(n.x - me.x, n.y - me.y), z = Math.exp(-d / (420 * k)), a = clamp((me.x - n.x) / 90, -1, 1); go(w, n, 380 + d * .2, n.el === p.el ? T.tap : ms, (t) => { const q = both(part(t, 380 + d * .2, 560 + d * .2)) * (n.el === p.el ? 1 : 1 - both(part(t, ms - 200, ms))); return { x: (me.x - n.x) / (d || 1) * 9 * z * q, y: (me.y - n.y) / (d || 1) * 9 * z * q, r: a * 4 * z * q }; }, 24); } }, step(t, o) {
    tick(t); if (t < T.out[0]) return; const [a1, b] = path(sneak(t)), a = clamp(a1, w.view.l + me.w * .48, w.view.l + w.view.w - me.w * .48), poke = hump(t, T.tap - 110, T.tap + 60), back = part(t, T.tap + 60, ms), x0 = a - ux * 13 * k * poke + nx * bend * .35 * back, y0 = b - uy * 13 * k * poke + ny * bend * .35 * back, [x, y, z] = w.pull(x0, y0, o); if (z >= 1) return; const on1 = out(part(t, ...(/** @type {P} */ (T.out)))), mv = Math.sin(t / 62) * (t < T.walk[1] ? 1 : .2), low = hump(part(t, ...(/** @type {P} */ (T.walk))) * 4 % 1, .6, 1);
    // стекло: видно только края, блик по кромке и чуть-чуть надписи
    at(g, x - ux * 6 * (1 - on1), y, mv * .035, (1 - z * .93) * .94, (1 - z * .93) * (.94 - .07 * low), () => { g.globalAlpha = on1; if (pic) { g.save(); g.globalAlpha = .17 * on1; g.drawImage(pic, -me.w / 2, -me.h / 2, me.w, me.h); g.restore(); } g.beginPath(); g.roundRect(-me.w / 2 + 1, -me.h / 2 + 1, me.w - 2, me.h - 2, 10); g.fillStyle = 'rgba(206, 226, 255, .1)'; g.fill(); g.strokeStyle = 'rgba(16, 24, 52, .6)'; g.lineWidth = 4.4; g.stroke(); const l = g.createLinearGradient(-me.w / 2, -me.h / 2, me.w / 2, me.h / 2); l.addColorStop(0, '#ffffff'); l.addColorStop(.45, 'rgba(178, 208, 255, .75)'); l.addColorStop(1, '#eaf3ff'); g.strokeStyle = l; g.lineWidth = 1.9; g.stroke(); });
    if (t < T.walk[1] && often(.12)) F.puff('dust', x, y + me.h * .46, rnd(-20, 20), -4, 3 * k, 8 * k, .3, { a: .45 });
  } };
});

/** @type {Way} */
export const misleadSenses = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 165), OFF = 130, ON = 520, LOOK = [560, 1360], BACK = 1420, HOME = 1800, END = 1990, e = Math.min(15 * k, me.h * .26), gap = e * 1.35, sides = cards(w).filter((n) => n.el !== p.el).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 2);
  const gaze = (/** @type {number} */ t) => { const u = part(t, ...(/** @type {P} */ (LOOK))); return /** @type {P} */ ([Math.sin(u * TAU * 1.5), .5 * Math.sin(u * TAU * 2 + 1)]); }, blink = (/** @type {number} */ t) => [ON + 60, ON + 170, 1040].reduce((a, b) => a * (1 - .95 * hump(t, b, b + 90)), 1);
  // слепая: тянется к одному соседу, бум, к другому, бум
  const grope = sides.map((n, i) => { const L = Math.hypot(n.x - me.x, n.y - me.y) || 1, free = Math.max(9 * k, Math.min(30 * k, Math.max(Math.abs(n.x - me.x) - (n.w + me.w) / 2, Math.abs(n.y - me.y) - (n.h + me.h) / 2) + 9 * k)); return { n, x: (n.x - me.x) / L * free, y: (n.y - me.y) / L * free, a: 640 + i * 360, b: 640 + i * 360 + 210 }; });
  const tick = beats(grope.map((q) => q.b), (i) => { const q = grope[i]; tug(S, q.n.el, q.x * .6, q.y * .6, 260, 3); });
  return { ms: END - 60, begin() { go(w, me, OFF, HOME, (t) => { let x = 0, y = 0, r = 0; for (const q of grope) { const z = both(part(t, q.a, q.b)) * (1 - both(part(t, q.b + 20, q.b + 150))); x += q.x * z; y += q.y * z; r += (q.x > 0 ? 1 : -1) * 5 * z; } return { x: x + 2 * Math.sin(t / 45) * hump(t, 560, 1400), y, r: r + 1.5 * Math.sin(t / 70) * hump(t, 560, 1400) }; }, 90); S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.4)', offset: .22 }, { filter: 'brightness(.5) saturate(.4)', offset: .85 }, { filter: 'none' }], { delay: OFF, duration: HOME - OFF }); go(w, p, ON, BACK, (t) => { const [a, b] = gaze(t); return { x: a * 5 * k, y: b * 3 * k - 5 * hump(t, ON, ON + 160), r: a * 5 }; }, 60); }, step(t) {
    tick(t); const fly = both(part(t, OFF + 90, ON)), back = both(part(t, BACK, HOME - 40)), q = fly - back, moving = q > 0 && q < 1, [a, b] = t > ON && t < BACK ? gaze(t) : [0, 0], open = pop(part(t, 0, OFF)) * (1 - part(t, HOME + 30, END)) * (t > ON ? blink(t) : 1); if (open <= .02) return;
    for (const m of [-1, 1]) { const lag = clamp(q + (moving ? m * .05 : 0)), x = mix(me.x, p.x + a * 5 * k, lag) + m * gap, y = mix(me.y - me.h * .06, p.y - p.h * .06 + b * 3 * k, lag) - Math.sin(lag * Math.PI) * 38 * k; at(g, x, y, moving ? Math.sin(t / 60 + m) * .15 : a * .08, 1, 1, () => watcher(g, e, open, moving ? Math.sign(p.x - me.x) * (back ? -1 : 1) : a, moving ? 0 : b, '#b58cff')); if (moving && often(.5)) F.spark(x, y, rnd(-20, 20), rnd(-10, 30), 'psy', { life: .3 }); }
    // на месте глаз у нажатой остались закрытые веки
    if (q > .06) { const z = Math.min(1, q * 4); g.save(); g.globalAlpha = z * (1 - part(t, HOME - 60, HOME)); g.strokeStyle = '#e8dcff'; g.lineWidth = 2.4 * k; g.lineCap = 'round'; let x = 0, y = 0; for (const c of grope) { const u = both(part(t, c.a, c.b)) * (1 - both(part(t, c.b + 20, c.b + 150))); x += c.x * u; y += c.y * u; } for (const m of [-1, 1]) { g.beginPath(); g.arc(me.x + x + m * gap, me.y - me.h * .16 + y, e * .75, .5, Math.PI - .5); g.stroke(); } g.restore(); }
   
  } };
});

/**
 * Расколоть прямоугольник: n зёрен вразброс, каждому куску всё, что к его зерну ближе. Середина в нуле.
 * @param {number} W @param {number} H @param {number} n @returns {P[][]}
 */
function shatter(W, H, n) {
  const seeds = Array.from({ length: n }, (_, i) => /** @type {P} */ ([(((i + .5) * .618 + .13 * hash(i)) % 1 - .5) * W, (hash(i * 5 + 2) - .5) * H]));
  return seeds.map(([x, y], i) => seeds.reduce((cell, [a, b], j) => {
    if (i === j) return cell; const nx = a - x, ny = b - y, mid = (nx * (a + x) + ny * (b + y)) / 2, side = cell.map(([u, v]) => nx * u + ny * v - mid);
    return cell.flatMap((q, m) => { const o = (m + 1) % cell.length, z = side[m] / (side[m] - side[o]), cut = side[m] * side[o] < 0 ? [/** @type {P} */ ([mix(q[0], cell[o][0], z), mix(q[1], cell[o][1], z)])] : []; return side[m] <= 0 ? [q, ...cut] : cut; });
  }, /** @type {P[]} */ ([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]))).filter((c) => c.length > 2);
}

/** @type {Way} */
export const greaterRestoration = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 135), T = twin(w, p), HARD = [40, 330], FALL = 580, DUSTED = [640, 960], CRUMBLE = 1010, END = 1960, [x0, y0] = above(w, p.x, p.t);
  /** @type {HTMLCanvasElement | undefined} */ let rock;
  // куски корки: трещины идут как у настоящего камня, без рядов и столбцов; у каждого куска свой час
  const bits = shatter(p.w, p.h, clamp(Math.round(p.w * p.h / (620 * k * k)), 7, 16)).map((pts, n) => { const c = /** @type {P} */ ([pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length]); return { pts, c, at: CRUMBLE + 330 * hash(n * 3 + 1) + 90 * (c[1] / p.h + .5), vx: (c[0] / p.w) * 210 * k + (hash(n) - .5) * 60, vy: -(60 + 90 * hash(n + 5)) * k, r: (hash(n * 9) - .5) * 9 }; });
  const tick = beats([FALL, CRUMBLE, 1500], (i) => { if (!i) { shove(S, p, { push: 5, far: 130, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) }); for (let j = 0; j < 90; j++) F.dot('s', p.x + rnd(-10, 10), p.t + 2, rnd(-150, 150) * p.w / 130, rnd(-190, -20), { ramp: RAMP.ice, r: rnd(.6, 1.7) * k, life: rnd(.3, .6), fall: 700 }); } else if (i === 1) { T.put(0); go(w, p, 1380, 1800, (t) => { const z = hump(t, 1380, 1620), y = hump(t, 1580, 1800); return { y: -9 * k * z, sx: 1 - .05 * z + .04 * y, sy: 1 + .13 * z - .05 * y, r: 2.5 * Math.sin(part(t, 1380, 1800) * TAU) }; }); } else dust(w, p.x, p.t + p.h, p.w * .5, 8); });
  return { ms: END - 60, begin() { if (T.take() && T.pic) { rock = document.createElement('canvas'); rock.width = T.pic.width; rock.height = T.pic.height; } go(w, me, 380, 640, (t) => ({ y: -7 * hump(t, 380, 520) + 5 * hump(t, 510, 640), sy: 1 - .08 * hump(t, 510, 640) })); }, step(t) {
    const pic = T.pic; if (!pic || !rock) return; if (t < 200) { // камень: тот же снимок, но серый и зернистый (значки на снимок ложатся мигом позже, поэтому первые кадры он обновляется)
      const c = /** @type {CanvasRenderingContext2D} */ (rock.getContext('2d')), W = rock.width, H = rock.height; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.drawImage(pic, 0, 0); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(150, 146, 142, .62)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 420; i++) { c.fillStyle = i % 2 ? 'rgba(60, 56, 54, .3)' : 'rgba(232, 228, 220, .3)'; const s = (1 + 3 * hash(i * 3)) * W / p.w; c.fillRect(hash(i) * W, hash(i * 1.7 + 2) * H, s, s * .7); } c.globalCompositeOperation = 'destination-in'; c.drawImage(pic, 0, 0); }
    tick(t); const up = both(part(t, ...(/** @type {P} */ (HARD)))), glow = part(t, ...(/** @type {P} */ (DUSTED))), stiff = 1 - up;
    if (t < CRUMBLE) { T.draw(g, { x: Math.sin(t / 15) * 2 * stiff * part(t, 40, 90) }); g.save(); g.beginPath(); g.rect(p.l - 4, p.t + p.h - p.h * up - 2, p.w + 8, p.h * up + 6); g.clip(); at(g, p.x, p.y, 0, 1, 1, () => g.drawImage(/** @type {HTMLCanvasElement} */ (rock), -p.w / 2, -p.h / 2, p.w, p.h)); g.restore(); }
    const seams = (/** @type {typeof bits[0]} */ b, /** @type {number} */ a) => { g.save(); g.globalAlpha = a; poly(g, b.pts, true); g.strokeStyle = 'rgba(34, 30, 30, .85)'; g.lineWidth = 1.7; g.stroke(); if (glow > 0) { g.globalAlpha = a * clamp(glow * 1.6 - (b.c[1] / p.h + .5) * .6); g.strokeStyle = '#ffd0ec'; g.lineWidth = 2.8 * k; g.globalCompositeOperation = 'lighter'; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1 * k; g.stroke(); } g.restore(); };
    for (const b of bits) { const T0 = b.at, u = Math.max(0, t - T0) / 1000; if (t < CRUMBLE) { on2(p, () => { g.beginPath(); g.roundRect(-p.w / 2 + 1.5, -p.h / 2 + 1.5, p.w - 3, p.h - 3, 8); g.clip(); seams(b, part(up, .4, 1)); }); continue; } if (u > .62) continue; const x = p.x + b.c[0] + b.vx * u, y = p.y + b.c[1] + b.vy * u + 900 * k * u * u; at(g, x, y, b.r * u, 1, 1, () => { g.globalAlpha = 1 - part(u, .38, .62); g.translate(-b.c[0], -b.c[1]); g.save(); poly(g, b.pts, true); g.clip(); g.drawImage(/** @type {HTMLCanvasElement} */ (rock), -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); seams(b, 1 - part(u, 0, .3)); }); if (u > 0 && u < .03) for (let i = times(1.2); i > 0; i--) F.spark(x, y, rnd(-90, 90), rnd(-120, 20), 'heal', { life: rnd(.3, .5) }); }
    if (t < FALL) { const u = inn(part(t, FALL - 330, FALL), 1.7); if (u > 0) at(g, mix(x0, p.x, u), mix(y0, p.t - 6 * k, u), t / 120, 1, 1, () => jewel(g, 13 * k, t / 70, ['#ffffff', '#d6f0ff', '#8fc0e6', '#2a4a70'])); }
    function on2(/** @type {Tile} */ q, /** @type {() => void} */ f) { g.save(); g.translate(q.x, q.y); f(); g.restore(); }
  } };
});

/** @type {Way} */
export const awaken = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, s = clamp(v.h * .13, 58 * k, 78 * k), dir = me.x < v.x ? 1 : -1, [X, Y] = fit(w, me.x - dir * me.w * .1, Math.min(me.t + 8 * k, v.t + v.h), s * .6, s * 1.45), GROW = [40, 330], ROLL = [180, 560], EYES = 680, LOOK = [800, 1130], OUT = [1150, 1400], WALK = 1440, SAY = [1560, 1950], GO = 1960, END = 2420, first = Math.min(46 * k, (dir > 0 ? v.l + v.w - X : X - v.l) - s * .7), off = (dir > 0 ? v.l + v.w - X : X - v.l) + s, x0 = dir > 0 ? v.l + v.w + 24 * k : v.l - 24 * k;
  const pos = (/** @type {number} */ t) => dir * (Math.max(0, first) * both(part(t, WALK, SAY[0] + 60)) + (off - Math.max(0, first)) * inn(part(t, GO, END - 40), 1.5)), ph = (/** @type {number} */ t) => (t - WALK) / 95 + (off / (170 * k)) * inn(part(t, GO, END - 40), 1.5) * 9;
  const tick = beats([GROW[0], ROLL[1], EYES, OUT[0] + 90, OUT[1] - 40], (i) => { if (!i || i > 2) for (let j = 0; j < 9; j++) F.shard(X + rnd(-.25, .25) * s, Y, rnd(-110, 110), rnd(-210, -50), rnd(2, 4.6) * k, ['#7a5a3a', '#a5825a', '#3a2a1c'], { life: rnd(.4, .7) }); if (i === 1) for (let j = 0; j < 24; j++) F.dot('s', X + rnd(-.2, .2) * s, Y - s * rnd(.2, .7), rnd(-70, 70), rnd(-130, -20), { ramp: [[.4, '#fff6d0'], [1, '#e08a50']], r: rnd(.8, 2), life: rnd(.4, .7), fall: -20 }); if (i === 2) press(S, me.el, .4); });
  return { ms: END - 60, begin() { go(w, me, OUT[0], OUT[1] + 80, (t) => ({ y: 3 * hump(t, OUT[0], OUT[0] + 120) + 4 * hump(t, OUT[1] - 60, OUT[1] + 80), x: Math.sin(t / 15) * hump(t, OUT[0], OUT[1]) })); }, step(t) {
    tick(t); const r = 12 * k, roll = part(t, ...(/** @type {P} */ (ROLL))), z = pop(part(t, ...(/** @type {P} */ (GROW)))), shake = hump(t, ROLL[1] - 20, ROLL[1] + 170), x = X + pos(t), step = ph(t), walking = t > WALK && (t < SAY[0] + 60 || t > GO), hop = walking ? Math.abs(Math.sin(step)) * 4 * k : 0, say = pop(part(t, SAY[0], SAY[0] + 110)) * (1 - inn(part(t, SAY[1] - 70, SAY[1] + 40)));
    if (z > .02) at(g, x, Y - hop, Math.sin(t / 14) * .07 * shake + (walking ? Math.sin(step) * .07 : 0) + dir * .1 * part(t, GO, GO + 160), z * (1 + .05 * shake), z * (1 - .04 * shake), () => shrub(g, s, pop(part(t, EYES, EYES + 120)) * (1 - .95 * hump(t, EYES + 40, EYES + 130)), t < LOOK[1] ? Math.sin(part(t, ...(/** @type {P} */ (LOOK))) * TAU) : dir, pop(part(t, ...(/** @type {P} */ (OUT)))), walking ? step : 0, say > .1 ? .5 + .5 * Math.sin(t / 42) : 0, t));
    if (roll > 0 && roll < 1) { const a = mix(x0, X + dir * s * .1, out(roll, 1.5)), y = Y - r * .8 - Math.abs(Math.sin(roll * 9)) * 9 * k * (1 - roll) - s * .3 * part(roll, .86, 1); at(g, a, y, 0, 1 - .4 * part(roll, .9, 1), 1 - .4 * part(roll, .9, 1), () => agate(g, r, -dir * out(roll, 1.5) * Math.abs(x0 - X) / r)); }
    if (say > .02) { const bw = 34 * k, bh = 21 * k, bx = clamp(x + dir * s * .3, v.l + bw + 6, v.l + v.w - bw - 6), by = Math.max(v.t + bh + 6, Y - s * 1.36 - bh * .4); at(g, bx, by, 0, say, say, () => { speech(g, bw, bh, 0, t, ['#ffffff', '#dcf4c8', '#1c3a22']); g.beginPath(); g.moveTo(-dir * bw * .5, bh * .8); g.lineTo(-dir * bw * .7, bh * 1.5); g.lineTo(-dir * bw * .15, bh * .92); g.closePath(); g.fillStyle = '#dcf4c8'; g.fill(); rune(g, 0, bh * .55, '#2f7a3a', '#dcf4c8'); }); }
  } };
});

/** @type {Way} */
export const awakenPlant = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, tree = /tree/.test(String([w.opts?.creature].flat()[0] || '')), s = tree ? clamp(v.h * .23, 104 * k, 142 * k) : clamp(v.h * .14, 62 * k, 82 * k), goal = tabOf(w), [X, Y] = fit(w, me.x, me.t + me.h * .4, s * .45, s * 1.12), UP = [40, 330], EYES = 390, OUT = [480, 760], GO = 800, LAND = 1960, END = 2080, to = goal ? /** @type {P} */ ([goal.p.x, goal.p.t + 8]) : /** @type {P} */ ([me.x < v.x ? v.l + v.w + s : v.l - s, Y]), D = Math.hypot(to[0] - X, to[1] - Y), n = clamp(Math.round(D / (s * (tree ? .62 : .8))), 3, 7), LEG = (LAND - GO) / n;
  const under = (/** @type {number} */ x, /** @type {number} */ y) => cards(w).concat(me).find((p) => x > p.l - 6 && x < p.l + p.w + 6 && y > p.t - 6 && y < p.t + p.h + 6), spot = (/** @type {number} */ i) => /** @type {P} */ ([mix(X, to[0], i / n), mix(Y, to[1], i / n)]);
  const tick = beats([UP[0], OUT[0] + 80, OUT[1] - 60, ...Array.from({ length: n }, (_, i) => GO + LEG * (i + 1))], (i) => { if (i < 3) { for (let j = 0; j < 14; j++) F.shard(X + rnd(-.2, .2) * s, Y, rnd(-150, 150), rnd(-260, -60), rnd(2, 6) * k, ['#7a5a3a', '#a5825a', '#3a2a1c'], { life: rnd(.4, .8) }); return; } if (i === n + 2) { entered(w, goal, 'leaf'); return; } const [x, y] = spot(i - 2), p = under(x, y); if (p) S.move(p.el, [{ transform: 'none' }, { transform: `translateY(${tree ? 9 : 5}px) rotate(${x > p.x ? 3 : -3}deg) scale(1.02, .93)`, offset: .25 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }); if (tree) shove(S, { x, y }, { push: 6, far: 160 }); dust(w, x, y, s * .16, tree ? 7 : 3); });
  return { ms: END - 60, begin() { go(w, me, UP[0], OUT[1] + 60, (t) => ({ x: Math.sin(t / 14) * 1.6 * hump(t, UP[0], UP[1]) + Math.sin(t / 13) * 1.8 * hump(t, OUT[0], OUT[1]), y: 5 * hump(t, OUT[1] - 90, OUT[1] + 60) })); }, step(t) {
    tick(t); if (t >= LAND) return; const u = Math.max(0, (t - GO) / LEG), i = Math.min(n - 1, Math.floor(u)), q = u - i, [ax, ay] = spot(i), [bx, by] = spot(i + 1), x = t < GO ? X : mix(ax, bx, both(q)), y = t < GO ? Y : mix(ay, by, both(q)) - Math.sin(q * Math.PI) * (tree ? 15 : 22) * k, z = pop(part(t, ...(/** @type {P} */ (UP)))) * (1 - .82 * inn(part(t, LAND - LEG * 1.15, LAND), 1.5)), tug1 = hump(t, ...(/** @type {P} */ (OUT))), legs = pop(part(t, ...(/** @type {P} */ (OUT)))), eyes = pop(part(t, EYES, EYES + 110)), step = u * Math.PI;
    if (t > GO) w.gaps(lo, () => { lo.fillStyle = 'rgba(8, 5, 12, .28)'; lo.beginPath(); lo.ellipse(x + 8, mix(ay, by, both(q)) + 4, s * .24 * z, s * .07 * z, 0, 0, TAU); lo.fill(); });
    at(g, x, y, Math.sin(t / 16) * .06 * tug1 + (t > GO ? (i % 2 ? .1 : -.1) * Math.sin(q * Math.PI) : 0), z, z * (1 + .06 * tug1), () => (tree ? treant(g, s, eyes, legs, step, t) : shrub(g, s, eyes, Math.sign(to[0] - X) || 1, legs, step, 0, t)));
    if (tree && t > GO && often(.35)) F.dot('s', x + rnd(-.3, .3) * s, y - s * rnd(.4, .95), rnd(-30, 30), rnd(0, 40), { ramp: LEAF, r: rnd(1.2, 2.4), life: .8, fall: 120, drag: 2 });
  } };
});

/** Тяжесть вещи: как бьёт о лист и сколько скачет. @type {Record<string, {push: number, hop: number, ramp: string}>} */
const HEFT = { plant: { push: 7, hop: 13, ramp: 'paper' }, stone: { push: 14, hop: 3, ramp: 'paper' }, metal: { push: 11, hop: 7, ramp: 'gold' }, gem: { push: 8, hop: 10, ramp: 'pink' }, adamant: { push: 22, hop: 0, ramp: 'steel' } };
/** @type {Way} */
export const creation = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, kind = HEFT[w.opts?.way] ? w.opts.way : 'metal', heft = HEFT[kind], s = clamp(v.h * .17, 78 * k, 108 * k), DRAW = [60, 420], SHAPE = [400, 1060], REAL = [1060, 1340], LIFT = [1380, 1500], HIT = 1630, GO = 2000, END = 2300;
  const spots = [[me.x + me.w * .5 + s * .5, me.t + me.h], [me.x - me.w * .5 - s * .5, me.t + me.h], [me.x, me.t + me.h + s * .95], [me.x, me.t - 14 * k]].map(([x, y]) => fit(w, x, y, s * .62, s * 1.12)), [X, Y] = spots.sort((a, b) => Math.abs(Math.hypot(a[0] - me.x, a[1] - s * .5 - me.y) - s * .95) - Math.abs(Math.hypot(b[0] - me.x, b[1] - s * .5 - me.y) - s * .95))[0], wheel = 15 * k, top = Y - wheel;
  const tick = beats([HIT, HIT + 150], (i) => { if (!i) { shove(S, { x: X, y: Y }, { push: heft.push, far: 210 }); dust(w, X, Y, s * .4, 10 + heft.push); for (let j = 0; j < 16; j++) F.spark(X + rnd(-.3, .3) * s, Y - 3, rnd(-190, 190), rnd(-170, -20), heft.ramp, { life: rnd(.25, .5) }); } else if (heft.hop > 5) dust(w, X, Y, s * .3, 5); });
  return { ms: END - 60, begin() { go(w, me, DRAW[0] - 40, SHAPE[1] + 80, (t) => ({ r: Math.sin((t - DRAW[0]) / 95) * 3 * hump(t, DRAW[0], SHAPE[1] + 80), y: 3 * hump(t, 20, 240) }), 60); }, step(t) {
    tick(t); const spin = t < SHAPE[0] ? t / 130 : SHAPE[0] / 130 + (t - SHAPE[0]) / 52, fade = 1 - part(t, HIT - 40, HIT), rise = pop(part(t, 20, 220)), made = both(part(t, ...(/** @type {P} */ (SHAPE)))), real = part(t, ...(/** @type {P} */ (REAL))), lump = out(part(t, DRAW[0] + 40, DRAW[1])), away = inn(part(t, GO, END - 40), 1.6);
    // гончарный круг из той же тени
    if (rise > .02 && fade > 0) { g.save(); g.globalAlpha = fade; const W = s * .56 * rise; g.beginPath(); g.moveTo(X - W * .22, top + 4); g.lineTo(X - W * .34, Y + 4); g.lineTo(X + W * .34, Y + 4); g.lineTo(X + W * .22, top + 4); g.closePath(); g.fillStyle = '#2a2046'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.8; g.stroke(); g.beginPath(); g.ellipse(X, top + 5 * k, W, W * .24, 0, 0, TAU); g.fillStyle = '#1b1430'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(X, top, W, W * .24, 0, 0, TAU); g.fillStyle = '#5a4a86'; g.fill(); g.stroke(); g.strokeStyle = 'rgba(206, 190, 255, .7)'; g.lineWidth = 1.6; for (const d of [.45, .75]) { g.beginPath(); g.ellipse(X, top, W * d, W * d * .24, 0, spin % TAU, spin % TAU + 2.2); g.stroke(); } g.restore(); }
    // тень тянется из-под нажатой лентой
    const q = part(t, ...(/** @type {P} */ (DRAW))), cut = part(t, DRAW[1] - 40, DRAW[1] + 150); if (q > 0 && cut < 1) { const pts = run(20, (u) => [mix(me.x, X, u) + Math.sin(u * 7 + t / 60) * 6 * k * Math.sin(u * Math.PI), mix(me.y + me.h * .3, top - 8 * k, u) - Math.sin(u * Math.PI) * 26 * k], cut, Math.max(cut + .01, q)); line(g, pts, [[13 * k, '#120c22'], [9.5 * k, '#4a3a72'], [3 * k, '#9a86d0']]); }
    if (lump > .02) { const lift = both(part(t, ...(/** @type {P} */ (LIFT)))), fall = inn(part(t, LIFT[1], HIT), 2), hop = hump(t, HIT, HIT + 170) * heft.hop * k, up = (lift * 26 * k) * (1 - fall), sq = hump(t, HIT, HIT + 110), y = t < HIT ? mix(top, Y, fall) - up : Y - hop, wob = heft.hop > 5 ? Math.sin((t - HIT) / 50) * .08 * (1 - part(t, HIT + 100, HIT + 420)) * (t > HIT ? 1 : 0) : 0; const x = mix(X, me.x, away), y2 = mix(y, me.y, away); at(g, x, y2, wob, lump * (1 + .05 * sq) * (1 - .97 * away), lump * (1 - .06 * sq) * (1 - .97 * away), () => turned(g, s, kind, made, real, t < LIFT[0] ? spin : spin * 0 + LIFT[0] / 52)); if (real > 0 && real < 1 && often(.9)) F.spark(X + rnd(-.4, .4) * s, top - s * real, rnd(-50, 50), rnd(-60, 10), heft.ramp, { life: .35 }); }
    if (t > SHAPE[0] && t < SHAPE[1] && often(.6)) F.dot('s', X + (Math.random() < .5 ? -1 : 1) * s * .4, top - rnd(.1, .8) * s, rnd(-170, 170), rnd(-60, 30), { ramp: [[.4, '#8a7ab8'], [1, '#2a2046']], r: rnd(.9, 2.2), life: .4, fall: 500 });
  } };
});
