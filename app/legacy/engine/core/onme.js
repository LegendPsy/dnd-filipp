// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/onme.js
export function onMeEff(sp) {
    var _a, _b, _c;
    const on = sp === null || sp === void 0 ? void 0 : sp.on;
    if (on === null || on === void 0 ? void 0 : on.eff)
        return { dur: (_b = (_a = sp.eff) === null || _a === void 0 ? void 0 : _a.dur) !== null && _b !== void 0 ? _b : sp.dur, ...(sp.conc ? { conc: true } : {}), ...on.eff };
    if ((sp === null || sp === void 0 ? void 0 : sp.eff) && !sp.eff.foe && !(on === null || on === void 0 ? void 0 : on.keep)) {
        const acts = (_c = sp.eff.acts) === null || _c === void 0 ? void 0 : _c.filter((a) => a.bearer);
        return acts && acts.length < sp.eff.acts.length ? { ...sp.eff, acts } : sp.eff;
    }
    return { dur: sp === null || sp === void 0 ? void 0 : sp.dur, ...((sp === null || sp === void 0 ? void 0 : sp.conc) ? { conc: true } : {}) };
}
export function otherRec(sp) {
    return sp ? { ...sp, eff: onMeEff(sp) } : undefined;
}
export function ownEff(sp) {
    var _a;
    return (sp === null || sp === void 0 ? void 0 : sp.eff) || (((_a = sp === null || sp === void 0 ? void 0 : sp.on) === null || _a === void 0 ? void 0 : _a.eff) && !sp.save ? onMeEff(sp) : undefined);
}
export function mineRec(sp, a) {
    var _a, _b;
    return sp && !sp.eff && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) === true && (ownEff(sp) || ((_b = sp.on) === null || _b === void 0 ? void 0 : _b.keep)) ? otherRec(sp) : sp;
}
export function onMeOk(sp) {
    var _a;
    if (!sp || ((_a = sp.on) === null || _a === void 0 ? void 0 : _a.skip))
        return false;
    if (sp.on)
        return true;
    if (sp.range === 'self')
        return false;
    return !!((sp.eff && !sp.eff.foe) || sp.form);
}
export function onMeSpells(rules) {
    return [...rules.spells.values()].filter(onMeOk);
}
export function onMeNote(sp) {
    var _a;
    return ((_a = sp === null || sp === void 0 ? void 0 : sp.on) === null || _a === void 0 ? void 0 : _a.note) || (sp === null || sp === void 0 ? void 0 : sp.note) || '';
}
export function onSelf(rec, a) {
    var _a, _b, _c, _d, _e, _f;
    if (((_a = a === null || a === void 0 ? void 0 : a.opts) === null || _a === void 0 ? void 0 : _a.self) === true)
        return true;
    if (((_b = a === null || a === void 0 ? void 0 : a.opts) === null || _b === void 0 ? void 0 : _b.self) === false)
        return false;
    if (!rec)
        return false;
    if (((_c = rec.eff) === null || _c === void 0 ? void 0 : _c.foe) || ((_d = rec.eff) === null || _d === void 0 ? void 0 : _d.caster))
        return true;
    if ((_e = rec.eff) === null || _e === void 0 ? void 0 : _e.them)
        return false;
    if (rec.range === 'self' || ((_f = rec.tgt) === null || _f === void 0 ? void 0 : _f.self) === 'only')
        return true;
    return !(rec.tgt || rec.area || rec.save || rec.atk);
}
