// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/whole.js
export function bare(it) {
    const { uid, n, eq, att, in: box, rdy, ...rest } = structuredClone(it);
    return rest;
}
export const faceOf = (it) => JSON.stringify(bare(it), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== false && x !== 0 && x !== '').sort(([a], [b]) => (a < b ? -1 : 1))) : v));
function mark(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        a = Math.imul(a ^ c, 2654435761);
        b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
export function stockOf(it, made, plain) {
    const face = faceOf(it);
    return face === faceOf(made) ? { k: plain } : { k: `it:${mark(face)}`, it: bare(it) };
}
export function lossOf(it, made) {
    if (faceOf(it) === faceOf(made))
        return '';
    const { note: _, ...a } = it, { note: __, ...b } = made;
    return faceOf(a) === faceOf(b) ? 'note' : 'all';
}
