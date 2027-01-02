// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/rested.js
const KIND = ({ 'rest-short': 'short', 'rest-long': 'long' });
export const restKinds = (raw) => { var _a; return ([]).concat((_a = raw === null || raw === void 0 ? void 0 : raw.when) !== null && _a !== void 0 ? _a : []).filter((w) => w in KIND).map((w) => KIND[w]); };
const gives = (raw) => !!(raw.heal || raw.thp || raw.hook === 'recover-slots' || raw.hook === 'regain');
export function restedFor(st, raw) {
    const kinds = restKinds(raw), rest = st.rest;
    return !st.turn && (rest ? kinds.includes(rest.k) : !gives(raw));
}
export function restedOk(c, raw, name, opts) {
    var _a, _b, _c, _d;
    const kinds = restKinds(raw);
    if (!kinds.length || ([]).concat(raw.when).some((w) => !(w in KIND)))
        return;
    const word = kinds.length > 1 ? 'короткого или продолжительного' : kinds[0] === 'long' ? 'продолжительного' : 'короткого';
    if (!restedFor(c.st, raw)) {
        c.no('rest', `«${name}» — в конце ${word} отдыха. ${c.st.turn ? 'Сначала закончите бой и отдохните' : 'Сначала отдохните'}`, { go: c.st.turn ? 'fight.end' : kinds[0] === 'long' ? 'rest.long' : 'rest.short' });
    }
    const mine = opts.self || ((_a = raw.tgt) === null || _a === void 0 ? void 0 : _a.self) === 'only';
    if (!mine || !(raw.heal || raw.thp))
        return;
    if (raw.restHd && !((_b = c.st.rest) === null || _b === void 0 ? void 0 : _b.hd))
        c.no('rest-hd', `«${name}» лечит того, кто за этот отдых потратил кость хитов. Вы не тратили; другим можно`);
    if ((_d = (_c = c.st.rest) === null || _c === void 0 ? void 0 : _c.done) === null || _d === void 0 ? void 0 : _d.includes(raw.id))
        c.no('rest-done', `«${name}»: за этот отдых вы своё уже получили`);
}
export function restedMark(c, raw, opts) {
    var _a;
    if (!c.st.rest || c.st.rest.k === 'no' || !(raw.heal || raw.thp) || !restKinds(raw).length || !(opts.self || ((_a = raw.tgt) === null || _a === void 0 ? void 0 : _a.self) === 'only'))
        return;
    c.st.rest = { ...c.st.rest, done: [...new Set([...(c.st.rest.done || []), raw.id])] };
    c.dirty();
}
export function restedGone(c) {
    c.st.rest = { k: 'no' };
}
