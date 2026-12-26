// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/see.js
export const SEE = { fight: true, things: false, me: false };
export const seeOf = (hero) => (Object.fromEntries(Object.entries(SEE).map(([k, v]) => { var _a, _b, _c; return [k, (_c = (_b = (_a = hero === null || hero === void 0 ? void 0 : hero.prefs) === null || _a === void 0 ? void 0 : _a.see) === null || _b === void 0 ? void 0 : _b[k]) !== null && _c !== void 0 ? _c : v]; })));
export const itemKey = (it) => { var _a; return `item:${(_a = it.id) !== null && _a !== void 0 ? _a : 'n:' + String(it.name || '').toLowerCase()}`; };
export function thingOf(a, rules) {
    var _a, _b, _c, _d;
    if ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.item)
        return String(a.opts.item);
    if (a.src !== 'item')
        return '';
    const own = (_d = (_c = (_b = rules.acts) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, a.id)) === null || _d === void 0 ? void 0 : _d.owner;
    return (own === null || own === void 0 ? void 0 : own.kind) === 'item' ? own.id : 'item';
}
export const actKey = (a, rules) => {
    const thing = thingOf(a, rules);
    return thing ? `item:${thing}` : `act:${a.spell || a.id}`;
};
export const isHidden = (hero, key) => { var _a, _b; return !!((_b = (_a = hero === null || hero === void 0 ? void 0 : hero.prefs) === null || _a === void 0 ? void 0 : _a.hide) === null || _b === void 0 ? void 0 : _b.includes(key)); };
export function seeSet(j, ch) {
    const p = j.hero.prefs || {};
    const see = { ...p.see, ...ch.see };
    const hide = [...(p.hide || []).filter((k) => { var _a; return ((_a = ch.hide) === null || _a === void 0 ? void 0 : _a[k]) === undefined; }), ...Object.keys(ch.hide || {}).filter((k) => { var _a; return (_a = ch.hide) === null || _a === void 0 ? void 0 : _a[k]; })];
    const put = (hero) => {
        const { see: _s, hide: _h, ...rest } = hero.prefs || {};
        const prefs = { ...rest, ...(Object.keys(see).length ? { see } : {}), ...(hide.length ? { hide } : {}) };
        return { ...hero, prefs };
    };
    return { ...j, hero: put(j.hero), past: j.past.map(put) };
}
