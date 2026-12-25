// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/runes.js
import { wornKind } from './wear.js';
const HELD = new Set(['weapon', 'armor', 'shield', 'tool', 'focus', 'ring', 'staff', 'wand', 'rod', 'wondrous']);
export const runesOf = (sheet) => (sheet.feats || []).filter((f) => f.kind === 'option' && f.ch === 'runes').map((f) => f.id);
export function runeThings(hero, rules) {
    var _a;
    const fit = (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => {
        if (it.eq !== undefined)
            return true;
        const rec = rules.items.get(it.id);
        return !!rec && (HELD.has(rec.cat) || wornKind(rec) !== 'bags' || String(rec.id).startsWith('signet-ring'));
    });
    return [...fit.filter((x) => x.eq !== undefined), ...fit.filter((x) => x.eq === undefined)];
}
export function runeMap(hero, rules, ids) {
    var _a;
    const uids = runeThings(hero, rules).map((x) => x.uid), said = ((_a = hero.state) === null || _a === void 0 ? void 0 : _a.runes) || {};
    const m = {};
    for (const id of ids)
        if (said[id] === '' || uids.includes(said[id]))
            m[id] = said[id];
    for (const id of ids)
        if (m[id] === undefined)
            m[id] = uids.find((u) => !Object.values(m).includes(u)) || '';
    return Object.fromEntries(ids.map((id) => [id, m[id]]));
}
export function runeSet(c, cmd) {
    const ids = runesOf(c.sheet());
    if (!ids.includes(cmd.id))
        c.no('none', 'Такой руны герой не знает');
    if (!runeThings(c.h, c.rules).some((x) => x.uid === cmd.uid))
        c.no('item', 'На этой вещи руну не вырезать: подойдёт то, что носят или держат в руке', { go: 'bag' });
    const m = runeMap(c.h, c.rules, ids), was = m[cmd.id];
    if (was === cmd.uid)
        c.no('same', 'Эта руна уже на этой вещи');
    const other = ids.find((id) => m[id] === cmd.uid);
    if (other)
        m[other] = was;
    m[cmd.id] = cmd.uid;
    c.st.runes = m;
    c.emit('rune.set', { id: cmd.id, uid: cmd.uid });
    c.dirty();
}
