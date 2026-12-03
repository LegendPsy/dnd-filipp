// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/land/kit.js
import { LIGHT_MIN } from '../kit.js';
const G = 900;
export const LIFT = 0.75;
export function bit(rnd, at, a, sp, up, more = {}) {
    return { x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.62, z: 2 + 4 * rnd(), vz: up, drag: 3.2, bounce: 0.28, d: 0, ...more };
}
export function fly(b, t) {
    const s = Math.max(0, t - b.d) / 1000;
    const f = (1 - Math.exp(-b.drag * s)) / b.drag;
    const x = b.x + b.vx * f;
    const y = b.y + b.vy * f;
    const tl = (b.vz + Math.sqrt(b.vz * b.vz + 2 * G * b.z)) / G;
    let z;
    if (s < tl)
        z = b.z + b.vz * s - (G * s * s) / 2;
    else {
        const v2 = (G * tl - b.vz) * b.bounce;
        const q = s - tl;
        z = Math.max(0, v2 * q - (G * q * q) / 2);
    }
    return { x, y, z, sx: x, sy: y - z * LIFT, down: (s - tl) * 1000 };
}
export function rgba(c, a) {
    if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN)
        throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
    return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}
export function fade(k, hold = 0.25) {
    if (k <= hold)
        return 1;
    const u = Math.min(1, (k - hold) / (1 - hold));
    return Math.pow(1 - u, 1.6);
}
export function dieNow(d, tilt) {
    const gx = d.x + d.offX;
    const gy = d.y + d.offY;
    return { gx, gy, sy: gy - Math.max(0, d.z - d.zRest) * tilt };
}
export function shed(dn, R, s, more = {}) {
    const ox = Math.cos(s.a) * R * s.q;
    const oy = Math.sin(s.a) * R * s.q * 0.9;
    const gy = dn.gy + R * 0.35;
    const sy = dn.sy + oy;
    return { x: dn.gx + ox, y: gy, vx: Math.cos(s.dirA) * s.sp + ox * 2.2, vy: Math.sin(s.dirA) * s.sp * 0.6, z: Math.max(1, (gy - sy) / LIFT), vz: s.up, drag: 2.6, bounce: 0.35, d: s.d, ...more };
}
