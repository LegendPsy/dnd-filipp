// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/lead.js
const WAY = [
    [/tides-of-chaos/, 'chaos'], [/steady-aim|true-strike|vow-of-enmity|guided|ambush-master|precise|zephyr|fighting-spirit/, 'aim'],
    [/reckless|rage/, 'heavy'], [/shadow-step|invis/, 'dark'], [/portent/, 'fate'],
];
const namesOf = (x) => { var _a, _b, _c; return [x.key, ...(x.pre || []).flatMap((p) => [p.act, p.spell, p.id]), ...(((_a = x.patch) === null || _a === void 0 ? void 0 : _a.add) || []).map((a) => a.act), (_b = x.src) === null || _b === void 0 ? void 0 : _b.id, (_c = x.osrc) === null || _c === void 0 ? void 0 : _c.id].filter(Boolean).flatMap((k) => String(k).split(':')); };
const from = (names, of) => names.some((k) => k === of || k.startsWith(`${of}-`));
const chosen = (spec) => { var _a; return [...(((_a = spec === null || spec === void 0 ? void 0 : spec.cmd) === null || _a === void 0 ? void 0 : _a.add) || []).map((a) => [String(a.act)]), ...((spec === null || spec === void 0 ? void 0 : spec.on) || []).filter((x) => !String(x.key).startsWith('end:')).map(namesOf)]; };
export function leadD20(e, spec, active) {
    const plus = (e.plus || []).filter((p) => p.d).map((p) => String(p.of || ''));
    const look = (names) => {
        var _a;
        const of = plus.find((p) => p && from(names, p));
        if (of)
            return { of };
        const way = (_a = WAY.find(([re]) => names.some((k) => re.test(k)))) === null || _a === void 0 ? void 0 : _a[1];
        return way ? { way } : null;
    };
    for (const names of chosen(spec)) {
        const l = look(names);
        if (l)
            return l;
    }
    if (e.fate)
        return { way: 'fate' };
    if (plus.length)
        return { of: plus[0] };
    for (const id of active) {
        const l = look([id]);
        if (l)
            return l;
    }
    return {};
}
export const leadGift = (spec, has) => { var _a; return ((_a = chosen(spec)[0]) === null || _a === void 0 ? void 0 : _a.find(has)) || ''; };
export function leadDmg(rolls, spec, once = () => false) {
    var _a, _b, _c;
    const dmg = rolls.filter((e) => e.kind === 'dmg'), own = (_a = dmg[0]) === null || _a === void 0 ? void 0 : _a.of, more = [...new Set(dmg.map((e) => e.of).filter((of) => of !== own))];
    if (more.length < 2)
        return () => true;
    const first = (_c = (_b = chosen(spec).map((names) => more.find((of) => names.includes(of))).find(Boolean)) !== null && _b !== void 0 ? _b : more.find(once)) !== null && _c !== void 0 ? _c : more[0];
    return (e) => e.kind !== 'dmg' || e.of === own || e.of === first;
}
export const leadMeta = (spec, has) => {
    var _a, _b, _c;
    const cast = [...(((_a = spec === null || spec === void 0 ? void 0 : spec.cmd) === null || _a === void 0 ? void 0 : _a.meta) || []), ...(((_c = (_b = spec === null || spec === void 0 ? void 0 : spec.cmd) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.with) || [])].find(has);
    if (cast)
        return cast;
    const first = chosen(spec)[0] || [];
    return /^(meta|with)$/.test(first[0]) && has(first[1]) ? first[1] : '';
};
