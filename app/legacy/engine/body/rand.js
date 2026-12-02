// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/rand.js
export function seeded(seed) {
    let a = seed >>> 0;
    return function next() {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export function freshSeed() {
    const c = globalThis.crypto;
    if (c && c.getRandomValues)
        return c.getRandomValues(new Uint32Array(1))[0];
    return (Date.now() ^ 0x9e3779b9) >>> 0;
}
