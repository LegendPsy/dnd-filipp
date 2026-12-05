// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/kit.js
export const TAU = Math.PI * 2;
export const LIGHT_MIN = 150;
export const MAX_SPOTS = 16;
export const SEG_W = 256;
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ease = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const smooth = (t) => {
    t = clamp01(t);
    return t * t * (3 - 2 * t);
};
export const back = (t) => {
    t = clamp01(t);
    const s = 1.7;
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
export const mix = (a, b, t) => {
    t = clamp01(t);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
export function noise1(x) {
    const i = Math.floor(x);
    const f = x - i;
    const h = (n) => {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
    };
    const u = f * f * (3 - 2 * f);
    return h(i) * (1 - u) + h(i + 1) * u;
}
