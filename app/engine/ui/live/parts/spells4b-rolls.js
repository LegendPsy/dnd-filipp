// БРОСКИ ЧЕТВЁРТОГО КРУГА, ПОЛОВИНА ВТОРАЯ (заход 2, порция 4.3). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  водоворот — там, где упал кубик, закручивается воронка: витки пены сходятся к нему и утягивают его под воду, потом вода опадает.
//  тень Мойла — вокруг кубика встают языки тьмы с лиловой кромкой и смыкаются над ним, как пальцы.
//  огненный щит кусается — под кубиком лежит щит с горящим ободом; удар, обод вспыхивает по кругу и отвечает пламенем навстречу тому,
//    кто бил. У холодного щита это ледяные шипы.
//  воображаемый убийца — тень кубика вытягивается в когтистую руку, и она сжимается вокруг него.
//  оглушающая кара — от удара кубик звенит: его контуры разъезжаются в стороны, дрожат и сходятся.
//  Чёрные щупальца играют прежний рисунок (grip): Алексей его одобрил.
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry } from '../../roll-fx/forms.js';
import { at, flame, hash, ink, pop } from './druid-draw.js';
import { bulwark, CHILL, GLOOM, murkFlame, run, talons, WARM } from './spells4b-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
const TAU = Math.PI * 2;
/** Кубик ударил впервые: играть один раз. @param {Cast} c @param {(f: any) => void} f */
const first = (c, f) => { let was = false; c.on.push((h) => { if (was) return; was = true; f(h); }); };

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'spells4b-whirl'(c) {
    const { S } = c, END = 1250; carry(c, { trail: .3, hit: .4 });
    first(c, (f) => { const R = 118, X = f.x, Y = f.y; for (let i = 26; i--;) { const a = rnd(0, TAU); S.spark(X, Y, Math.cos(a) * rnd(60, 320), Math.sin(a) * rnd(40, 220), 'water', { life: rnd(.3, .6), r: rnd(1, 2.4) }); }
      S.run((t) => { if (t >= END) return false; const q = pop(part(t, 0, 260)), z = 1 - inn(part(t, 860, END), 1.4), rr = R * q * (1 - .35 * (1 - z)), sp = -t / 150 - (t / 700) ** 2, g = S.lo; if (z <= 0 || q <= 0) return undefined;
        // вода лежит под кубиком и ниже середины, витки сходятся к нему
        g.save(); g.globalAlpha = z; g.translate(mix(X, f.d.x, .8), mix(Y, f.d.y, .8)); g.scale(1, .74); g.beginPath(); for (let i = 0; i <= 44; i++) { const b = i / 44 * TAU, r = rr * (1 + .04 * Math.sin(b * 5 - t / 90)); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); const l = g.createRadialGradient(0, 0, rr * .1, 0, 0, rr); l.addColorStop(0, 'rgba(24, 96, 160, .85)'); l.addColorStop(.5, 'rgba(52, 150, 206, .7)'); l.addColorStop(1, 'rgba(168, 236, 250, .35)'); g.fillStyle = l; g.fill();
        for (let i = 0; i < 6; i++) { const pts = run(20, (u) => { const r = rr * (.98 - .8 * u ** .8), b = i / 6 * TAU + sp - u * 4; return /** @type {[number, number]} */ ([Math.cos(b) * r, Math.sin(b) * r]); }); for (let j = 1; j < 21; j++) { g.strokeStyle = i % 2 ? 'rgba(196, 242, 255, .8)' : 'rgba(244, 254, 255, .95)'; g.lineWidth = (i % 2 ? 4 : 7) * (1 - j / 22) * Math.min(1, j / 4) + .5; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[j - 1]); g.lineTo(...pts[j]); g.stroke(); } } g.restore();
        if (t < 860 && Math.random() < .6) { const b = rnd(0, TAU); S.spark(f.d.x + Math.cos(b) * rr, f.d.y + Math.sin(b) * rr * .74, Math.sin(b) * 220, -Math.cos(b) * 160, 'water', { life: .4, fall: 0, r: rnd(.8, 2) }); }
        return undefined; }); });
  },

  'spells4b-moil'(c) {
    const { S } = c, END = 1150, N = 11; carry(c, { trail: .6, hit: .4 });
    first(c, (f) => { for (let i = 16; i--;) S.spark(f.x, f.y, rnd(-220, 220), rnd(-200, 80), 'psy', { life: rnd(.3, .5) });
      S.run((t) => { if (t >= END) return false; const { x, y, r } = f.d, z = 1 - inn(part(t, 820, END), 1.5), close = part(t, 260, 620); if (z <= 0) return undefined; S.light(S.lo, x, y, r * 4, .4 * z * part(t, 0, 160), '150, 96, 240');
        const all = Array.from({ length: N }, (_, i) => ({ i, a: i / N * TAU + .3 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a)); for (const { i, a } of all) { const up = pop(part(t, i * 18, 240 + i * 18)) * z, X = x + Math.cos(a) * r * 1.36, Y = y + Math.sin(a) * r * 1.02 + r * .4, h = r * (1.7 + .8 * hash(i)) * up; if (h < 2) continue; const g = Math.sin(a) < -.1 ? S.lo : S.hi; at(g, X, Y, -Math.cos(a) * mix(-.42, .5, close), 1, 1, () => murkFlame(g, r * .36, h * (Math.sin(a) > 0 ? .62 : 1), t + i * 80, Math.sin(t / 90 + i) * .3)); }
        return undefined; }); });
  },

  'spells4b-shield'(c) {
    const { S, m, from } = c, cold = m === 'cold', C = cold ? CHILL : WARM, END = 1150, rgb = cold ? '120, 196, 255' : '255, 150, 60'; carry(c, { trail: .5, hit: .5 });
    first(c, (f) => { const R = 62, X = f.x, Y = f.y, a = Math.atan2(from.y - Y, from.x - X); let bit = false;
      S.run((t) => { if (t >= END) return false; const g = S.lo, q = pop(part(t, 0, 200)), z = 1 - inn(part(t, 860, END), 1.5); if (z <= 0) return undefined; S.light(g, X, Y, R * 2.2, .5 * q * z, rgb);
        g.save(); g.globalAlpha = z; at(g, X, Y + R * .1, 0, q, q * .82, () => { at(g, 0, R * 1.02, 0, 1, 1, () => { g.globalAlpha = z * .85; bulwark(g, R * 2); }); }); g.restore();
        // обод разгорается от места удара в обе стороны, потом бросается на того, кто ударил
        const lash = Math.sin(part(t, 300, 760) * Math.PI); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU, d = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) / Math.PI, up = pop(part(t, 60 + d * 180, 220 + d * 180)) * z, h = R * (.42 + .22 * hash(i) + 1.25 * lash * Math.max(0, 1 - d * 2.6)) * up; if (h < 2) continue; const back = Math.sin(b) < 0, G = back ? S.lo : S.hi; at(G, X + Math.cos(b) * R * .84, Y + Math.sin(b) * R * .78, mix(clamp(Math.cos(b), -1, 1) * .7, Math.atan2(Math.cos(a), -Math.sin(a)), lash * Math.max(0, 1 - d * 2.6)), 1, 1, () => { flame(G, R * .15, h, t + i * 70, C, Math.sin(t / 80 + i) * .3); if (cold && i % 2) { G.beginPath(); G.moveTo(-R * .07, 0); G.lineTo(0, -h * 1.05); G.lineTo(R * .07, 0); G.closePath(); ink(G, 'rgba(240, 251, 255, .92)', 1, '#4f8fc4'); } }); }
        if (!bit && t > 420) { bit = true; for (let i = 24; i--;) { const b = a + rnd(-.5, .5); if (cold && i % 2) S.shard(X + Math.cos(b) * R, Y + Math.sin(b) * R, Math.cos(b) * rnd(120, 420), Math.sin(b) * rnd(120, 420), rnd(3, 6), ['#ffffff', '#b4e6ff', '#5c9ed4']); else S.spark(X + Math.cos(b) * R, Y + Math.sin(b) * R, Math.cos(b) * rnd(120, 480), Math.sin(b) * rnd(120, 480), cold ? 'ice' : 'fire', { life: rnd(.3, .6) }); } }
        return undefined; }); });
  },

  'spells4b-dread'(c) {
    const { S } = c, END = 1200; carry(c, { trail: .4, hit: .3 });
    first(c, (f) => { let grip = false; const own = { x: f.d.x, y: f.d.y }; S.run((t) => { if (t >= END) return false; if (t < 700) { own.x = f.d.x; own.y = f.d.y; } // сжал и отпустил: дальше рука уходит вниз сама, а кубик едет к остальным
      const { x, y } = own, r = f.d.r, up = out(part(t, 0, 300), 1.8), hold = inn(part(t, 330, 470), 2) * (1 - out(part(t, 690, 860), 2)), z = 1 - inn(part(t, 860, END), 1.5), g = S.lo; if (z <= 0) return undefined;
      // рука растёт из-под кубика: ладонь под ним, когти смыкаются сверху
      S.light(g, x, y, r * 3.4, .34 * z * up, '255, 90, 190'); const s = r * 1.5, Y = y + r * 1.5 + (1 - up * z) * r * 4;
      g.save(); g.globalAlpha = Math.min(1, z * 1.4); at(g, x, Y, .06 * Math.sin(t / 70), 1, 1, () => { talons(g, s * up || .01, hold, 1, [GLOOM[1], GLOOM[0], GLOOM[2], '#e6d2ff'], 1 + t / 90); }); g.restore();
      if (hold > .02) { g.save(); S.hi.save(); S.hi.globalAlpha = Math.min(1, z * 1.4); for (let i = 0; i < 4; i++) { const b = -Math.PI / 2 + (i - 1.5) * .62, bx = x + Math.cos(b) * r * 1.5, by = y + Math.sin(b) * r * 1.42, L = r * .95 * hold; at(S.hi, bx, by, b + Math.PI, 1, 1, () => { S.hi.beginPath(); S.hi.moveTo(-r * .2, -r * .2); S.hi.quadraticCurveTo(L * .7, -r * .22, L, r * .06); S.hi.quadraticCurveTo(L * .5, r * .16, -r * .2, r * .2); S.hi.closePath(); ink(S.hi, '#e6d2ff', 1.5, '#120c1e'); }); } S.hi.restore(); g.restore(); }
      if (!grip && t > 460) { grip = true; S.hop(x, y, 1); for (let i = 24; i--;) { const a = rnd(0, TAU); S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * rnd(60, 300), Math.sin(a) * rnd(60, 300), 'psy', { life: rnd(.3, .6) }); } }
      return undefined; }); });
  },

  'spells4b-hum'(c) {
    const { S } = c, END = 1250, INK = ['255, 90, 190', '150, 110, 255', '255, 190, 236', '110, 150, 255']; carry(c, { trail: .5, hit: .6 });
    first(c, (f) => { for (let i = 24; i--;) { const a = rnd(0, TAU); S.spark(f.x, f.y, Math.cos(a) * rnd(60, 380), Math.sin(a) * rnd(60, 380), i % 2 ? 'psy' : 'steel', { life: rnd(.3, .55) }); }
      S.run((t) => { if (t >= END) return false; const z = 1 - inn(part(t, 700, END), 1.3), hum = 1 - .7 * part(t, 0, END), g = S.hi; for (const d of c.dice) { if (d.at === undefined) continue; const { x, y, r } = d; if (d === f.d) S.light(S.lo, x, y, r * 4, .4 * z, '255, 110, 200');
          for (const [i, col] of INK.entries()) { const s = i % 2 ? 1 : -1, off = Math.sin(t / 34 + i * .8) * r * (.5 + .34 * i) * hum, rot = Math.sin(t / 41 + i) * .2 * hum, a = z * (.85 - .16 * i); at(g, x + s * off, y + Math.cos(t / 47 + i * 2) * r * .14 * hum, rot, 1, 1, () => { g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(Math.cos(j / 6 * TAU + .52) * r * 1.03, Math.sin(j / 6 * TAU + .52) * r * 1.03); g.closePath(); g.fillStyle = `rgba(${col}, ${.12 * a})`; g.fill(); g.strokeStyle = `rgba(${col}, ${a})`; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); }); } }
        const { x, y } = f.d; for (let i = 0; i < 4; i++) { const w = part(t, i * 150, i * 150 + 560); if (w <= 0 || w >= 1) continue; const R = f.d.r * (1.2 + 4.4 * out(w, 1.5)); S.lo.save(); S.lo.globalAlpha = (1 - w) ** 1.3; S.lo.strokeStyle = i % 2 ? '#ff8ad6' : '#b9a0ff'; S.lo.lineWidth = 3.4 * (1 - w) + .8; S.lo.beginPath(); for (let j = 0; j <= 60; j++) { const b = j / 60 * TAU, m = R + Math.sin(b * 12 + t / 22) * 5 * (1 - w); S.lo.lineTo(x + Math.cos(b) * m, y + Math.sin(b) * m); } S.lo.closePath(); S.lo.stroke(); S.lo.restore(); }
        return undefined; }); });
  },
};
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = {
  'control-water-whirl': ['spells4b-whirl', { m: 'water' }], 'shadow-of-moil-burn': ['spells4b-moil'], 'fire-shield-burn': ['spells4b-shield'], 'phantasmal-killer-end': ['spells4b-dread'], 'staggering-smite-hit': ['spells4b-hum'],
};
