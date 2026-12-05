// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/place.js
import { CH } from './kinds.js';
export function placeOf(b) {
    const chain = [];
    for (let q = (b); q; q = q.parent)
        chain.unshift(q);
    let M = [1, 0, 0, 1, 0, 0];
    for (const q of chain) {
        const cx = q.rect.x + q.rect.w / 2;
        const cy = q.rect.y + q.rect.h / 2;
        const a = (q.p[CH.R] * Math.PI) / 180;
        const s = 1 + q.p[CH.S];
        const c = Math.cos(a) * s;
        const n = Math.sin(a) * s;
        const L = [c, n, -n, c, cx + q.p[CH.X] - (c * cx - n * cy), cy + q.p[CH.Y] - (n * cx + c * cy)];
        M = mul(M, L);
    }
    return M;
}
export function mul(A, B) {
    return [
        A[0] * B[0] + A[2] * B[1],
        A[1] * B[0] + A[3] * B[1],
        A[0] * B[2] + A[2] * B[3],
        A[1] * B[2] + A[3] * B[3],
        A[0] * B[4] + A[2] * B[5] + A[4],
        A[1] * B[4] + A[3] * B[5] + A[5],
    ];
}
