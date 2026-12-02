// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/markup.js
export const DAMAGE_TYPES = ['acid', 'blunt', 'cold', 'elec', 'fire', 'force', 'necro', 'pierce', 'poi', 'psy', 'rad', 'slash', 'snd', 'roll'];
const MARK = /\{([dhre])(?::([a-z]+))?\|([^{}]*)\}/g;
export function parseMarkup(src) {
    const out = [];
    let last = 0;
    for (const m of src.matchAll(MARK)) {
        if (m.index > last)
            out.push({ kind: 'text', text: src.slice(last, m.index) });
        const p = { kind: (m[1]), text: m[3] };
        if (m[2])
            p.type = m[2];
        out.push(p);
        last = m.index + m[0].length;
    }
    if (last < src.length)
        out.push({ kind: 'text', text: src.slice(last) });
    return out;
}
export function plain(src) {
    return parseMarkup(src).map((p) => p.text).join('');
}
