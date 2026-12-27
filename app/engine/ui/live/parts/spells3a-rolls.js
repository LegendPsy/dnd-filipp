// БРОСКИ ТРЕТЬЕГО КРУГА, ПЕРВАЯ ПОЛОВИНА (заход 2, порция 3.13). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  огненная поступь, прошли мимо — кубик ударил, и мимо него по листу проносятся шаги: один за другим в лист вжигаются
//    следы когтистой лапы, из каждого бьёт язык огня и лижет кубики. Огонь опадает, следы светятся, остывают и сходят.
//  голод из пустоты, холод — где кубик ударил, лист рвётся, в дыре чернота и звёзды. Кубик выскакивает заиндевелый, а по краю
//    дыры лучами растут ледяные иглы. Дыра стягивается, иглы лопаются.
//  голод из пустоты, щупальца — та же дыра, но из неё вслед кубикам хлещут щупальца: каждое догоняет свой, обвивает,
//    стискивает, брызжет кислота, и щупальца втягиваются. Число открывается, когда поле уже чистое.
//  метеор — камень падает из-за края вместе с кубиком, обгоняет его и бьёт в лист ровно там, где тот упал: корка колется,
//    из неё выплёскивается огонь, лист трескается, глыбы катятся и гаснут.

import { inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { crack, limb } from '../../roll-fx/draw.js';
import { flame, hash, WILD } from './druid-draw.js';
import { road } from './spells2a-draw.js';
import { meteor } from './spells3a-beings.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2;

/** След когтистой лапы вдоль оси x, heat — сколько в нём жара. @param {CanvasRenderingContext2D} g @param {number} s @param {number} heat */
function paw(g, s, heat) {
  const one = (/** @type {number} */ z) => { g.beginPath(); g.ellipse(-s * .16, 0, s * .26 * z, s * .22 * z, 0, 0, TAU); g.fill(); for (const a of [-.72, 0, .72]) { const c = Math.cos(a), n = Math.sin(a), w = s * .1 * z; g.beginPath(); g.moveTo(c * s * .02 + n * w, n * s * .02 - c * w); g.quadraticCurveTo(c * s * .34 + n * w * 1.3, n * s * .34 - c * w * 1.3, c * s * (.5 + .12 * z), n * s * (.5 + .12 * z)); g.quadraticCurveTo(c * s * .34 - n * w * 1.3, n * s * .34 + c * w * 1.3, c * s * .02 - n * w, n * s * .02 + c * w); g.closePath(); g.fill(); } };
  g.fillStyle = 'rgba(38, 16, 12, .85)'; one(1.16); g.globalAlpha *= heat; g.fillStyle = '#d8461a'; one(1); g.fillStyle = '#ffb046'; one(.66); g.fillStyle = '#fff0b8'; one(.3 * heat);
}

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'spells3a-stride'(c) {
    const { S } = c; let ran = false; carry(c, { trail: .8, hit: .8 });
    c.on.push(() => {
      if (ran) return; ran = true;
      // след за следом через место, где лежат кубики; лапы ступают по обе стороны пути
      const m = mid(c.dice), side = c.from.x > m.x ? -1 : 1, STEP = 62, N = 7, END = 1240, walk = Array.from({ length: N }, (_, i) => { const u = i - (N - 1) / 2; return { x: m.x + side * u * 56, y: m.y + 14 + (i % 2 ? 24 : -20) - u * 5, at: i * STEP, r: Math.atan2(-5, side * 56) + (i % 2 ? .16 : -.16), lit: false, h: rnd(.85, 1.15) }; });
      S.run((t, dt) => {
        if (t >= END) return false; const g = S.lo, hi = S.hi;
        for (const p of walk) {
          const s = t - p.at; if (s < 0) continue; const push = 1 + .3 * (1 - out(part(s, 0, 90))), heat = (1 - part(s, 260, 760)), a = part(s, 0, 40) * (1 - inn(part(t, END - 420 + p.at * .4, END), 1.5));
          if (!p.lit) { p.lit = true; for (let i = 5; i--;) S.spark(p.x, p.y, rnd(-150, 150), rnd(-260, -40), 'fire', { life: rnd(.25, .6), fall: 260 }); }
          S.light(g, p.x, p.y, 52, .5 * heat * a, '255, 130, 40'); g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.r); g.scale(push, push); paw(g, 40, Math.max(.12, heat)); g.restore();
          const up = out(part(s, 0, 110), 1.7) * (1 - inn(part(s, 210, 470), 1.3)); if (up > .02) { hi.save(); hi.translate(p.x, p.y + 6); flame(hi, 13 * (.6 + .4 * up), 62 * up * p.h, t + p.at * 3, WILD, -side * .16); hi.restore(); if (Math.random() < 16 * dt) S.spark(p.x + rnd(-9, 9), p.y - 34 * up, rnd(-26, 26), rnd(-110, -40), 'fire', { life: rnd(.3, .6) }); }
        }
        return undefined;
      });
    });
  },

  'spells3a-void'(c) {
    const { S, m } = c, acid = m === 'acid'; let open = false; carry(c, { trail: .5, hit: .45 });
    c.on.push((f) => {
      if (open) return; open = true;
      const r = f.d.r, seed = rnd(0, 50), END = 840, SHUT = END - 210, NIP = 390, BACK = 480, N = 26, prey = [c.dice[0], c.dice[1] || c.dice[0]].slice(0, Math.min(2, c.dice.length)), stars = Array.from({ length: 16 }, () => ({ a: rnd(0, TAU), z: Math.sqrt(rnd(0, .8)), s: rnd(.6, 1.6), p: rnd(0, 6) })), rim = Array.from({ length: N }, (_, i) => 1 + (hash(i + seed) - .5) * .3 + .12 * Math.sin(i / N * TAU * 3 + seed)); let nip = false, fall = 0; const { x, y } = f;
      const R = Math.max(46, r * 2.3); S.hop(x, y, 1.1);
      S.run((t, dt) => {
        if (t >= END) return false; const g = S.lo, h = S.hi, q = out(part(t, 0, 200), 1.8) * (1 - inn(part(t, SHUT, END), 1.7)), at = (/** @type {number} */ i, /** @type {number} */ z) => /** @type {P} */ ([x + Math.cos(i / N * TAU) * R * q * rim[(i % N + N) % N] * z, y + Math.sin(i / N * TAU) * R * .86 * q * rim[(i % N + N) % N] * z]);
        if (q < .02) return undefined;
        const edge = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(...at(i, z)); g.closePath(); };
        S.light(g, x, y, R * 1.7 * q, .5, acid ? '110, 90, 190' : '120, 190, 255');
        // лист рваный по краю, за ним чернота; дно темнее к середине
        edge(1); const l = g.createRadialGradient(x, y, 0, x, y, R * q * 1.1 + .1); l.addColorStop(0, '#020208'); l.addColorStop(.7, '#0a0a24'); l.addColorStop(1, '#232659'); g.fillStyle = l; g.fill(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = acid ? 'rgba(128, 118, 200, .55)' : 'rgba(120, 190, 240, .6)'; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = '#eaf6ff'; g.stroke();
        for (const s of stars) { g.globalAlpha = (.5 + .5 * Math.sin(t / 190 + s.p)) * q; g.fillStyle = '#e6eeff'; g.beginPath(); g.arc(x + Math.cos(s.a) * R * s.z * q, y + Math.sin(s.a) * R * .86 * s.z * q, s.s, 0, TAU); g.fill(); } g.globalAlpha = 1;
        if (!acid) {
          // мороз: иглы растут от края наружу, каждая со своей задержкой
          const melt = 1 - inn(part(t, SHUT - 60, SHUT + 160), 1.4); for (let i = 0; i < N; i++) { const L = out(part(t, 90 + hash(i * 3 + seed) * 150, 330 + hash(i * 3 + seed) * 150), 1.7) * melt * R * mix(.34, .86, hash(i * 7 + seed)); if (L < 2) continue; const [a, b] = at(i, .97), [u, v] = at(i + .0, 1), d = Math.atan2(v - y, u - x) + (hash(i + seed * 2) - .5) * .5, w = 3.4 + 2.6 * hash(i * 5); g.beginPath(); g.moveTo(a - Math.sin(d) * w, b + Math.cos(d) * w); g.lineTo(a + Math.cos(d) * L, b + Math.sin(d) * L); g.lineTo(a + Math.sin(d) * w, b - Math.cos(d) * w); g.closePath(); g.fillStyle = i % 2 ? 'rgba(168, 220, 250, .9)' : 'rgba(224, 244, 255, .95)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(70, 120, 170, .7)'; g.stroke(); }
          if (t < SHUT && Math.random() < 26 * dt) { const a = rnd(0, TAU); S.puff('cold', x + Math.cos(a) * R * .5, y + Math.sin(a) * R * .4, Math.cos(a) * 60, Math.sin(a) * 50 - 14, 6, 22, rnd(.4, .7), { a: .5 }); }
          if (fall < 14 && t >= SHUT) { while (fall < 14) { fall++; const a = rnd(0, TAU), z = rnd(1, 1.4) * R; S.shard(x + Math.cos(a) * z, y + Math.sin(a) * z * .86, Math.cos(a) * rnd(20, 110), Math.sin(a) * rnd(20, 90), rnd(1.6, 3.8), ['#ffffff', '#9fd6f6', '#4b86b4'], { vz: rnd(90, 210), life: rnd(.3, .55) }); } }
          return undefined;
        }
        prey.forEach((d, j) => {
          const e = prey.length > 1 ? (d.x < prey[1 - j].x || (d.x === prey[1 - j].x && !j) ? -1 : 1) : 1, late = j * 45, grow = out(part(t, 70 + late, NIP - 40 + late), 1.3) * (1 - inn(part(t, BACK + late, BACK + 190 + late), 1.3)); if (grow < .04) return; const Z = d.r * mix(1.5, .98, out(part(t, NIP - 70, NIP + 50), 2)), wob = (/** @type {number} */ n) => Math.sin(t / 80 + n * 1.4 + j * 2) * 7 * (1 - part(t, NIP - 80, NIP));
          // из дыры дугой к своему кубику и петлёй вокруг него
          const X = x + e * R * .28, Y = y + R * .12, dx = d.x - X, dy = d.y - Y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * e, ny = dx / L * e, B = Math.min(46, L * .3), a0 = Math.atan2(-dy, -dx) + e * .5, loop = Array.from({ length: 6 }, (_, i) => /** @type {P} */ ([d.x + Math.cos(a0 - e * i * .95) * Z, d.y + Math.sin(a0 - e * i * .95) * Z]));
          const way = road([[X, Y], [X + dx * .3 - nx * B * .7 + wob(0), Y + dy * .3 - ny * B * .7], [X + dx * .64 - nx * B * .4 + wob(1), Y + dy * .64 - ny * B * .4], ...loop]), M = 44, n = Math.max(3, Math.round(M * grow)), pts = /** @type {P[]} */ (Array.from({ length: n }, (_, i) => way(i / M)));
          limb(h, pts, 18, ['#14122a', '#14122a']); limb(h, pts, 14, ['#8d8fb4', '#eceeff', '']); h.fillStyle = '#e3bcd2'; for (let i = 3; i < n - 3; i += 2) { h.beginPath(); h.arc(pts[i][0], pts[i][1], 2.6 * (1 - i / n) ** .6, 0, TAU); h.fill(); }
          const deep = h.createRadialGradient(X, Y, 0, X, Y, 24); deep.addColorStop(0, `rgba(5, 5, 18, ${Math.min(1, grow * 1.6)})`); deep.addColorStop(.45, `rgba(5, 5, 18, ${grow * .85})`); deep.addColorStop(1, 'rgba(5, 5, 18, 0)'); h.fillStyle = deep; h.beginPath(); h.arc(X, Y, 24, 0, TAU); h.fill();
        });
        if (!nip && t >= NIP) { nip = true; for (const d of prey) { S.hop(d.x, d.y, 1.1); for (let i = 14; i--;) { const a = rnd(0, TAU), v = rnd(70, 260); S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * v, Math.sin(a) * v - 60, 'acid', { life: rnd(.25, .5), fall: 420, r: rnd(1.4, 2.8) }); } for (let i = 3; i--;) S.puff('acid', d.x + rnd(-d.r, d.r), d.y + rnd(-d.r, d.r), rnd(-40, 40), rnd(-60, -10), 6, 18, rnd(.3, .5), { a: .5 }); } }
        return undefined;
      });
    });
  },

  'spells3a-meteor'(c) {
    const { S, from } = c, D = from.x > S.w / 2 ? -1 : 1, seed = rnd(0, 40); let hit = -1, X = 0, Y = 0, R = 26; carry(c, { trail: .5, hit: .9 });
    // куда упадёт кубик, туда и метит камень; подходит сверху сбоку, из-за края поля
    S.run((t, dt) => {
      if (hit >= 0) return false; const e = eta(c); if (!e) return t < 2600; X = e.x; Y = e.y; R = Math.max(26, mid(c.dice).r * 1.25); const FLY = 230; if (e.ms > FLY) return undefined;
      const q = inn(1 - e.ms / FLY, 1.25), far = Y + R * 4, x = X - D * far * .62 * (1 - q), y = Y - far * (1 - q), g = S.hi, a = Math.atan2(1, D * .62);
      S.light(S.lo, X, Y, 70 * q + 10, .5 * q, '255, 130, 40'); S.light(g, x, y, R * 2.6, .7, '255, 140, 50'); g.save(); g.translate(x, y); g.save(); g.rotate(a + Math.PI / 2); flame(g, R * 1.15, R * 4.6, t, WILD); g.restore(); meteor(g, R, t / 110, seed); g.restore();
      for (let i = Math.random() < 60 * dt ? 2 : 0; i--;) S.puff('fire', x + rnd(-R, R) * .6, y - R, -D * rnd(20, 60), rnd(-60, -10), 8, 24, rnd(.3, .55), { a: .7 });
      return undefined;
    });
    c.on.push((f) => {
      if (hit >= 0) return; hit = S.now; X = f.x; Y = f.y; S.hop(X, Y, 1.6); S.tray?.thud?.(.5); crack(S, X, Y, { n: 7, len: 62, ms: 900, w: 1.9, hot: '255, 130, 40' });
      for (let i = 26; i--;) { const a = rnd(0, TAU), v = rnd(90, 420); S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v * .9, 'fire', { life: rnd(.3, .7) }); }
      for (let i = 12; i--;) { const a = i / 12 * TAU + rnd(-.2, .2), v = rnd(90, 260); S.shard(X, Y, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(3.4, 8), ['#7a3a22', '#3d1a18', '#ff9a34'], { vz: rnd(130, 330), life: rnd(.55, .95) }); }
      for (let i = 14; i--;) { const a = rnd(0, TAU), v = rnd(60, 230); S.puff('fire', X + Math.cos(a) * 10, Y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .9, 14, 44, rnd(.3, .6), { a: .85 }); }
      for (let i = 6; i--;) S.puff('dust', X + rnd(-20, 20), Y + rnd(-10, 10), rnd(-90, 90), rnd(-60, 0), 10, 34, rnd(.6, 1), { a: .45 });
      const tongues = Array.from({ length: 6 }, (_, i) => ({ a: i / 6 * TAU + rnd(-.3, .3), h: rnd(34, 66), z: rnd(.6, 1) }));
      S.run((t) => { if (t >= 720) return false; const g = S.hi, up = out(part(t, 0, 100), 1.8) * (1 - inn(part(t, 170, 620), 1.3)); S.light(S.lo, X, Y, 120, .6 * (1 - part(t, 0, 640)), '255, 120, 36'); if (up > .02) for (const p of tongues) { g.save(); g.translate(X + Math.cos(p.a) * R * 1.3 * p.z, Y + Math.sin(p.a) * R * p.z + 8); flame(g, 11 * (.5 + .5 * up), p.h * up, t + p.a * 90, WILD, Math.cos(p.a) * .3); g.restore(); } return undefined; });
    });
  },
};

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = {
  'ashardalons-stride': ['spells3a-stride'], 'ashardalons-stride-trail': ['spells3a-stride'],
  'hunger-of-hadar': ['spells3a-void'], 'hunger-of-hadar-cold': ['spells3a-void'], 'hunger-of-hadar-acid': ['spells3a-void'],
  'melfs-minute-meteors': ['spells3a-meteor'], 'melfs-minute-meteors-more': ['spells3a-meteor'], 'melfs-minute-meteors-second': ['spells3a-meteor'],
};
