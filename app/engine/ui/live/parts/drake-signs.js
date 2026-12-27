// ДРЕЙК СЛЕДОПЫТА ЗНАКОМ. Алексей 2026-12-27: «сделай его как-то как мы придумали для друида, но в стиле дрейка следопыта».
//
// У друида знак рисует нитка света. Дрейк — сгусток своей стихии, поэтому его рисует сама стихия, и у каждой свой дракон и свой нрав:
//  огонь — рогатая голова в шипах: линия горит, как фитиль, по хребту ходят язычки пламени;
//  холод — рогатый дракон: линия промерзает, и на ней иглами растёт иней;
//  молния — крылатый: линия выстреливает рывками, между изгибами перескакивают разряды;
//  кислота — дракон с бараньим рогом и длинным языком: с линии срываются тяжёлые капли и шипят внизу;
//  яд — змей на длинной шее: линия проступает из зелёного дыма, и дым с неё не сходит.
//
// ПРИЗЫВ. Край портрета берётся стихией, она бежит и рисует дракона. Глаза вспыхнули, он встряхнулся; набрал воздух (воздух со всех сторон тянет
//   в пасть), голова ушла назад; выдохнул прямо из глотки и повёл струю, отдача толкает его прочь. Нырнул в свой портрет, портрет вздрогнул.
// ДЫХАНИЕ (окно броска). Дрейк высунулся из-за края листа, где кубики лягут. Голова следит за горстью и дышит на неё, пока та не ляжет; захлопнул пасть и ушёл за край.

import { both, clamp, inn, mix, part, rnd } from '../kit.js';
import { STAR, gust } from '../star-dragon.js';
import { born, dusk, sign } from '../star-sign.js';
import { often, timed, times } from './circle1-draw.js';
import { hold, hump, visit, weigh } from './trace.js';

/** @typedef {ReturnType<typeof sign>} Sign */
/** @typedef {import('../star-sign.js').Pose} Pose */
/** @typedef {[number, number]} P */
/** sign — какой дракон; maw — глотка и куда смотрит пасть (в точках силуэта); big — рост. @typedef {{sign: string, maw: [P, P], big: number}} Drake */

/** @type {Record<string, Drake>} */
export const DRAKES = {
  fire: { sign: 'spiked-dragon-head', maw: [[335, 312], [470, 350]], big: 1 },
  cold: { sign: 'dragon-head', maw: [[385, 335], [470, 405]], big: 1 },
  elec: { sign: 'wyvern', maw: [[306, 166], [380, 180]], big: 1.28 },
  acid: { sign: 'drakkar-dragon', maw: [[325, 232], [450, 290]], big: 1.04 },
  poi: { sign: 'sea-serpent', maw: [[335, 178], [460, 236]], big: 1.06 },
};
/** Где глотка и куда она дует: едет вместе с пастью, как бы голова ни повернулась. @param {Sign} Z @param {Drake} D @param {Pose} o */
const mawOf = (Z, D, o) => { const [x, y] = Z.at(D.maw[0], o), [X, Y] = Z.at(D.maw[1], o); return { x, y, a: Math.atan2(Y - y, X - x) }; };

/** Стихия живёт на линии знака. @param {any} F чем сыпать: puff, spark @param {CanvasRenderingContext2D} g @param {Sign} Z @param {string} m @param {number} k */
function matter(F, g, Z, m, k) {
  const pins = Z.pins(m === 'cold' ? 62 : 44), seed = pins.map(() => rnd(0, 1)), rgb = Z.rgb; let last = -1; /** @type {P[][]} */ let bolts = [];
  /** @param {number} t @param {Pose} o @param {number} line сколько линии уже есть @param {number} a видимость */
  return (t, o, line, a) => {
    if (a <= 0) return; const z = o.z ?? 1, on = pins.filter((p) => p.q < line), any = () => on[Math.floor(rnd(0, on.length))]; if (!on.length) return;
    if (m === 'fire') for (let i = times(2.6 * a); i--;) { const p = any().at(o), hot = rnd(.7, 1.2); F.puff('fire', p.x, p.y, rnd(-12, 12), rnd(-95, -40) * z, 3 * k * z, rnd(9, 18) * k * z * hot, rnd(.28, .5), { add: true, a: .75 }); if (often(.12)) F.spark(p.x, p.y, rnd(-40, 40), rnd(-130, -40), 'fire', { life: rnd(.3, .7), fall: -40 }); }
    if (m === 'poi') for (let i = times(1.3 * a); i--;) { const p = any().at(o); F.puff('poi', p.x, p.y, rnd(-16, 16), rnd(-30, -4), 6 * k * z, rnd(18, 34) * k * z, rnd(.7, 1.2), { a: .42, lo: often(.6) }); }
    if (m === 'cold') {
      g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.strokeStyle = 'rgba(226, 244, 255, .92)';
      pins.forEach((p, i) => { const q = both(part(line - p.q, 0, .14)); if (q <= 0) return; const c = p.at(o), L = (6 + 13 * seed[i]) * k * z * q; for (const [d, l] of [[0, 1], [-.62, .55], [.62, .55]]) { const u = c.a + d + (seed[i] - .5) * .5; g.lineWidth = (l === 1 ? 1.5 : 1) * k * z; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(u) * L * l, c.y + Math.sin(u) * L * l); g.stroke(); } });
      g.restore(); if (often(.45 * a)) { const p = any().at(o); F.puff('cold', p.x, p.y, rnd(-10, 10), rnd(8, 34), 4 * k, rnd(12, 24) * k * z, rnd(.6, 1), { a: .3 }); }
    }
    if (m === 'elec') {
      const beat = Math.floor(t / 75); if (beat !== last) { last = beat; bolts = Array.from({ length: beat % 3 ? 2 : 4 }, () => { const A = any().at(o), l = on.map((p) => p.at(o)).filter((p) => { const d = Math.hypot(p.x - A.x, p.y - A.y); return d > 24 * k && d < 95 * k; }), B = l[Math.floor(rnd(0, l.length))] || A, D = Math.hypot(B.x - A.x, B.y - A.y); return Array.from({ length: 7 }, (_, j) => /** @type {P} */ ([mix(A.x, B.x, j / 6) + (j % 6 ? rnd(-.12, .12) * D : 0), mix(A.y, B.y, j / 6) + (j % 6 ? rnd(-.12, .12) * D : 0)])); }); }
      const f = 1 - (t / 75 - beat) * .7; g.save(); g.globalAlpha *= a * f; g.lineJoin = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[5, `rgba(${rgb}, .3)`], [1.5, '#ffffff']])) { g.lineWidth = w * k; g.strokeStyle = c; for (const b of bolts) { g.beginPath(); b.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } } g.restore();
    }
    if (m === 'acid') pins.forEach((p, i) => {
      if (p.q > line || seed[i] > .55) return; const c = p.at(o), u = (t / (760 + 500 * seed[i]) + seed[i] * 9) % 1, hang = part(u, 0, .55), f = part(u, .55, 1), y = c.y + 5 * k * hang + 130 * k * f * f, r = (1.6 + 2.6 * seed[i]) * k * hang * (1 - .5 * part(f, .8, 1)); if (r < .4) return;
      g.save(); g.globalAlpha *= a * (1 - part(f, .86, 1)); g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(c.x, y - r * (2.2 + 3 * f)); g.quadraticCurveTo(c.x + r * 1.1, y - r * .3, c.x + r, y + r * .3); g.arc(c.x, y + r * .3, r, 0, Math.PI); g.quadraticCurveTo(c.x - r * 1.1, y - r * .3, c.x, y - r * (2.2 + 3 * f)); g.fill(); g.fillStyle = 'rgba(255, 255, 255, .8)'; g.beginPath(); g.arc(c.x - r * .3, y, r * .28, 0, 7); g.fill(); g.restore();
      if (f > .9 && often(.35)) F.puff('acid', c.x, y, rnd(-12, 12), rnd(-40, -14), 3 * k, rnd(8, 15) * k, rnd(.3, .5), { a: .5 });
    });
  };
}

/** Призвать дрейка. @param {(o: any) => string} kindOf @returns {import('../ways.js').Way} */
export const drakeCall = (kindOf) => timed((w) => {
  const V = visit(w), m = kindOf(w.opts), D = DRAKES[m] || DRAKES.fire, { F, hi: g, me, view: v, k } = w, f = me.x > v.x ? -1 : 1, size = clamp(Math.min(v.w * .5, v.h * .42), 150, 330) * D.big, Z = sign(D.sign, size, { f, rgb: STAR[m] || STAR.fire, k });
  // встаёт рядом с портретом, выдоху оставлено место перед пастью
  const pic = me.h > me.w * .6, above = me.t - v.t > Z.H + 20, x = clamp(me.x + f * Z.W * .12, v.l + Z.W / 2 + 10, v.l + v.w - Z.W / 2 - 10), y = above ? me.t - Z.H / 2 - 8 : clamp(me.t + me.h + Z.H / 2 + 10 * k, v.t + Z.H / 2 + 10, v.t + v.h - Z.H / 2 - 8), to = pic || !V.goal ? { x: me.x, y: me.y } : V.goal.p;
  const T = 60, dt = 1060, DONE = T + 180 + dt, WAKE = DONE + 60, GULP = WAKE + 560, BLOW = GULP + 460, SHUT = BLOW + 640, GO = SHUT + 220, END = GO + 560, z1 = size / 340;
  const puffed = (/** @type {number} */ t) => both(part(t, GULP, BLOW - 80)) * (1 - both(part(t, BLOW - 60, BLOW + 90))), jawAt = (/** @type {number} */ t) => hold(t, BLOW - 90, BLOW + 60, SHUT, SHUT + 170);
  /** @param {number} t @returns {Pose} */
  const pose = (t) => {
    const up = hump(t, WAKE, WAKE + 520), gulp = puffed(t), jaw = jawAt(t), go = inn(part(t, GO, END), 1.7), sweep = both(part(t, BLOW, SHUT + 60)), sh = jaw * Math.sin(t / 11), roll = Math.sin(part(t, WAKE, WAKE + 520) * Math.PI * 3) * .13 * up;
    const nod = roll - .26 * gulp + jaw * mix(-.32, .16, sweep) + .035 * Math.sin(t / 310) * (1 - jaw), turn = -.05 * gulp + .5 * go, o = { x: mix(x, to.x, go), y: mix(y, to.y, go) - Math.sin(part(t, GO, END) * Math.PI) * 34 * k, z: mix(1, .14, go) * (1 + .05 * gulp), nod, turn, open: Math.max(jaw + .06 * sh, .3 * up), flap: .5 * Math.sin(part(t, WAKE, WAKE + 520) * Math.PI * 4) + .7 * Math.sin(part(t, GO - 120, END) * Math.PI) + .12 * Math.sin(t / 240), a: 1 - part(go, .84, 1), eyes: Math.max(hump(t, WAKE - 60, WAKE + 460), .7 * jaw) };
    const c = mawOf(Z, D, o).a, kick = 8 * k * jaw; return { ...o, x: o.x - Math.cos(c) * kick + sh, y: o.y - Math.sin(c) * kick };
  };
  const lineAt = (/** @type {number} */ t) => { const q = part(t, T + 180, DONE), l = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2; return m === 'elec' && l < 1 ? Math.floor(l * 9) / 9 : l; }, live = matter(F, g, Z, m, k);
  dusk(w, V, 0, END, .42); born(w, V, Z, { T, dt, end: END, pose: (t) => (t < DONE && m === 'elec' ? { ...pose(t), line: lineAt(t), sky: lineAt(t) } : pose(t)), trail: [GO + 40, END] });
  V.push(me, 0, 460, (q) => ({ sx: -.03 * Math.sin(q * Math.PI), sy: -.05 * Math.sin(q * Math.PI), b: .4 * Math.sin(q * Math.PI) }));
  V.show(T + 180, END, (_, t) => {
    const o = pose(t), gulp = puffed(t), jaw = jawAt(t), c = mawOf(Z, D, o); live(t, o, lineAt(t), (o.a ?? 1) * (t > GO ? .6 : 1));
    if (gulp > .15) for (let i = times(2.4 * gulp); i--;) { const b = c.a + rnd(-.8, .8), r = rnd(50, 130) * k, l = rnd(.16, .3); F.spark(c.x + Math.cos(b) * r, c.y + Math.sin(b) * r, -Math.cos(b) * r / l, -Math.sin(b) * r / l, 'gold', { life: l, ramp: [[.4, '#ffffff'], [1, `rgb(${Z.rgb})`]] }); }
    if (jaw > .3) { gust(F, g, m, Z.rgb, { x: c.x, y: c.y, a: c.a, q: jaw, z: z1, far: 175 * k, n: times(3.4 * jaw), rnd, big: .75 * k }); if (m === 'elec') fork(g, c, 150 * k, jaw, Z.rgb, k); }
  });
  V.wave(DONE - 40, { x, y }, 8, [], 140); V.roar(BLOW, SHUT - BLOW, .4, { x, y });
  if (pic || !V.goal) { V.push(me, END - 20, 420, (_, u) => ({ y: 9 * weigh(u) * k, r: f * 2 * weigh(u), b: .6 * Math.exp(-u / 120) })); V.at(END, () => { V.burst(me.x, me.y, 24, 'gold', 240, { ramp: [[.4, '#ffffff'], [1, `rgb(${Z.rgb})`]] }); for (let i = 12; i--;) F.puff(m, me.x + rnd(-.4, .4) * me.w, me.y + rnd(-.3, .4) * me.h, rnd(-50, 50), rnd(-80, -10), 5 * k, rnd(14, 26) * k, rnd(.3, .6), { add: m === 'fire' || m === 'elec', a: .7 }); }); } else V.enter(END, 'gold');
  return V.play(END + 380);
});

/** Молния бьёт из глотки ветками. @param {CanvasRenderingContext2D} g @param {{x: number, y: number, a: number}} c @param {number} L @param {number} q @param {string} rgb @param {number} k */
function fork(g, c, L, q, rgb, k) {
  g.save(); g.globalAlpha *= q; g.lineJoin = 'round';
  for (let b = 3; b--;) { const a = c.a + rnd(-.16, .16), l = L * rnd(.7, 1.1), p = Array.from({ length: 10 }, (_, i) => { const d = i / 9 * l, s = i ? rnd(-1, 1) * (4 + d * .07) : 0; return [c.x + Math.cos(a) * d - Math.sin(a) * s, c.y + Math.sin(a) * d + Math.cos(a) * s]; }); for (const [w, s] of /** @type {[number, string][]} */ ([[6, `rgba(${rgb}, .28)`], [1.7, '#ffffff']])) { g.lineWidth = w * k; g.strokeStyle = s; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } }
  g.restore();
}

/**
 * Дыхание дрейка по кубикам.
 * @param {import('../../roll-fx/forms.js').Cast} c @param {{m: string, mid: (l: any[]) => {x: number, y: number}}} o
 */
export function drakeBreath(c, { m, mid }) {
  const { S, dice, from } = c, D = DRAKES[m] || DRAKES.fire, rgb = STAR[m] || STAR.fire, f = from.x > S.w / 2 ? 1 : -1, size = clamp(S.w * .5, 170, 300) * D.big, k = clamp(size / 210, .9, 1.4), Z = sign(D.sign, size, { f, rgb, k: 1 }), live = matter(S, S.hi, Z, m, k * .9), side = f > 0 ? -1 : 1;
  // высунулся из-за края чуть ниже места, куда лягут кубики
  const X = f > 0 ? Z.W * .3 : S.w - Z.W * .3, Y = clamp(S.h * .36, Z.H * .5 + 10, S.h - Z.H * .5 - 10); let end = -1, R = .3;
  c.on.push((h) => { end = S.now; S.hop(h.x, h.y, 1.2); S.tray?.thud?.(.7); });
  S.run((t, dt) => {
    if (end < 0 && t > 3600) return false;
    const u = end < 0 ? 0 : S.now - end, come = 1 - (1 - part(t, 0, 300)) ** 2.4, off = inn(part(u, 520, 980), 1.7); if (off >= 1) return false;
    const jaw = both(part(t, 150, 300)) * (1 - both(part(u, 380, 540))), p = mid(dice), sh = jaw * Math.sin(t / 10);
    /** @type {Pose} */ const o = { x: X + side * (1 - come + off) * Z.W * 1.1, y: Y + (1 - come) * 30 + sh, open: jaw + .05 * sh, nod: R * .55, turn: R * .45, flap: .3 * Math.sin(t / 120), eyes: .8 * jaw }, q = mawOf(Z, D, o), want = Math.atan2(p.y - q.y, (p.x - q.x) * f), is = Math.atan2(Math.sin(q.a), Math.cos(q.a) * f);
    R = clamp(R + (want - is) * (1 - Math.exp(-dt * 13)), -1.35, 1); const kick = 7 * jaw; o.x -= Math.cos(q.a) * kick; o.y -= Math.sin(q.a) * kick; const far = Math.max(Math.hypot(p.x - q.x, p.y - q.y) * 1.1, 130);
    S.light(S.lo, o.x, o.y, size * .8, .3 * come * (1 - off), rgb);
    Z.draw(S.hi, { ...o, fill: 1.5 }); live(t, o, 1, come * (1 - off));
    if (jaw > .3) { gust(S, S.hi, m, rgb, { x: q.x, y: q.y, a: q.a, q: jaw, z: size / 330, far, n: Math.ceil(170 * dt * jaw), rnd, big: clamp(far / 260, .6, 1.2) }); if (m === 'elec') fork(S.hi, q, far * .9, jaw, rgb, 1); }
    return undefined;
  });
}
