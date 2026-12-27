// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/feats-kit.js
import { clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { BLADE, CHUNK, CLOUD, rgb3 } from './feats-lens.js';
import { TONES } from './items-tone.js';
export const TAU = Math.PI * 2;
export const fine = () => Math.min(2, devicePixelRatio || 1);
export const at = (g, x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); f(); g.restore(); };
export const ring = (u, tau = 130, per = 46) => (u < 0 ? 0 : Math.exp(-u / tau) * Math.cos(u / per));
export const hold = (t, a, b, c, d) => { const u = part(t, a, b), v = part(t, c, d); return u * u * (3 - 2 * u) * (1 - v * v * (3 - 2 * v)); };
export const seg = (t, ab) => part(t, ab[0], ab[1]);
export const once = () => { const was = new Set(); return (k, ok, f) => { if (ok && !was.has(k)) {
    was.add(k);
    f();
} }; };
const COAT = {
    acid: [0, TONES.acid.deep, TONES.acid.mid, TONES.acid.lite], cold: [1, TONES.cold.deep, TONES.cold.mid, TONES.cold.lite], fire: [2, '#8a1f06', '#f0701e', '#ffe9a8'],
    elec: [3, TONES.elec.deep, TONES.elec.mid, TONES.elec.lite], poi: [0, '#16290c', '#4f7d26', '#d9f0a0'], steel: [3, '#000000', '#000000', '#000000'],
};
export function blade(g, L, kind, coat, t, a = 1, fat = .19) {
    if (a <= .01)
        return;
    const [K, d, m, l] = COAT[kind] || COAT.steel, H = L * fat;
    g.save();
    g.globalAlpha *= a;
    put(g, BLADE, 0, -H / 2, L, H, fine(), { t: t / 1000, COAT: kind === 'steel' ? -1 : coat, KIND: K, CD: rgb3(d), CM: rgb3(m), CL: rgb3(l) });
    g.restore();
}
export const chunk = (g, x, y, r, K, turn, S = 3, t = 0) => put(g, CHUNK, x - r, y - r, r * 2, r * 2, fine(), { S, A: turn, K, t: t / 1000 });
export function rolling(g, c, x, y, r, K, turn, S, t) {
    const q = fine(), D = Math.ceil(r * 2 * q);
    if (!c.pic) {
        c.pic = document.createElement('canvas');
        c.pic.width = c.pic.height = D;
        c.g = c.pic.getContext('2d');
        c.n = Math.floor(S * 7) % 4;
    }
    if (c.a === undefined || c.n++ % 4 === 0) {
        c.g.setTransform(1, 0, 0, 1, 0, 0);
        c.g.clearRect(0, 0, D, D);
        c.g.setTransform(q, 0, 0, q, 0, 0);
        if (!chunk(c.g, r, r, r, K, turn, S, t))
            return;
        c.a = turn[2];
    }
    g.save();
    g.translate(x, y);
    g.rotate(c.a - turn[2]);
    g.drawImage(c.pic, -r, -r, r * 2, r * 2);
    g.restore();
}
export const SKY = { white: [[.42, .48, .64], [.97, .98, 1]], storm: [[.09, .12, .2], [.55, .63, .77]] };
export function cloud(g, x, y, w, h, t, { sky = SKY.white, RAD = 1, HOLE = 0, SPIN = 0, S = 2, AL = 1, HIT = [0, 0, 1], q = .6 } = {}) {
    if (AL <= .01 || w < 6 || h < 6)
        return false;
    return put(g, CLOUD, x - w / 2, y - h / 2, w, h, q, { t: t / 1000, RAD, HOLE, SPIN, S, AL, DK: sky[0], LT: sky[1], HIT, ZZ: [w * .5, h * .5] });
}
export function dart(g, L, b, hid) {
    const end = -hid, l = g.createLinearGradient(0, -b, 0, b);
    l.addColorStop(0, '#f3dcae');
    l.addColorStop(.45, '#b98a52');
    l.addColorStop(1, '#5a3a20');
    g.fillStyle = l;
    g.fillRect(-L, -b * .5, L + Math.min(end, -b * 3), b);
    if (hid < b * 5) {
        const m = g.createLinearGradient(0, -b * 1.6, 0, b * 1.6);
        m.addColorStop(0, '#ffffff');
        m.addColorStop(.49, '#c6d0de');
        m.addColorStop(.51, '#76839a');
        m.addColorStop(1, '#4a566c');
        g.fillStyle = m;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-b * 5, -b * 1.5);
        g.lineTo(-b * 4, 0);
        g.lineTo(-b * 5, b * 1.5);
        g.closePath();
        g.save();
        if (hid > 0) {
            g.clip();
            g.beginPath();
            g.rect(-L, -b * 3, L - hid, b * 6);
        }
        g.fill();
        g.restore();
    }
    for (const e of [-1, 1]) {
        const f = g.createLinearGradient(0, 0, 0, e * b * 3);
        f.addColorStop(0, '#fff6e2');
        f.addColorStop(1, e < 0 ? '#d9b98a' : '#a57c4e');
        g.fillStyle = f;
        g.beginPath();
        g.moveTo(-L + b * 11, e * b * .5);
        g.quadraticCurveTo(-L + b * 8, e * b * 2.7, -L + b * 5.4, e * b * 2.9);
        g.lineTo(-L + b * 5.6, e * b * 1.7);
        g.lineTo(-L + b * 4.4, e * b * 3);
        g.lineTo(-L + b * 1.4, e * b * 3.1);
        g.lineTo(-L + b * 1.8, e * b * 1.8);
        g.lineTo(-L + b * .4, e * b * 3);
        g.lineTo(-L - b * 1.4, e * b * 2.8);
        g.lineTo(-L, e * b * .5);
        g.closePath();
        g.fill();
    }
}
export const spray = (F, x, y, a, wide, n, v, c, o) => { for (let i = Math.round(n); i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.2, 1) * v;
    F.spark(x, y, Math.cos(b) * k, Math.sin(b) * k, c, { life: rnd(.25, .6), ...o });
} };
export const smoke = (F, m, x, y, a, wide, n, v, r, o) => { for (let i = Math.round(n); i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.25, 1) * v;
    F.puff(m, x, y, Math.cos(b) * k, Math.sin(b) * k, r * .35, r * rnd(.7, 1.2), rnd(.4, .8), { a: .8, ...o });
} };
export const drops = (F, x, y, n, v, c, o) => { for (let i = Math.round(n); i--;) {
    const a = rnd(-Math.PI, 0), s = rnd(.25, 1) * v;
    F.dot('d', x, y, Math.cos(a) * s, Math.sin(a) * s, { c, r: rnd(1.4, 3.4), life: rnd(.4, .8), fall: 620, ...o });
} };
export const fit = ({ view: v }, x, y, W, H) => [W > v.w - 8 ? v.l + v.w / 2 : clamp(x, v.l + W / 2 + 4, v.l + v.w - W / 2 - 4), H > v.h - 8 ? v.t + v.h / 2 : clamp(y, v.t + H / 2 + 4, v.t + v.h - H / 2 - 4)];
