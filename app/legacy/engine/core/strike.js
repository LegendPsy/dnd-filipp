// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/strike.js
export const lateOf = (a) => { var _a; return (((_a = a.save) === null || _a === void 0 ? void 0 : _a.half) ? 'half' : 'none'); };
export function chargeOf(x, id) {
    var _a;
    for (const t of x.traits || []) {
        const ch = (_a = t.prop) === null || _a === void 0 ? void 0 : _a.charge;
        if (ch && (!ch.a || ch.a.includes(id)))
            return ch;
    }
    return null;
}
export const chargeSay = (ch, dc) => {
    var _a;
    return ({
        feet: (_a = ch.feet) !== null && _a !== void 0 ? _a : 20, ...(ch.save ? { save: ch.save.ab, dc: dc(ch.save.dc) } : {}), ...(ch.cond ? { cond: ch.cond } : {}), ...(ch.bonus ? { bonus: ch.bonus } : {}),
    });
};
const HOW_ONLY = /^(дальность|или метание|можно метать|двумя |только |врождённая магия, (раз|сколько угодно раз)[^;]*$|ячейка|удар магический|по одной видимой)/;
export function strikeSay(a, dc) {
    const note = a.note && (a.save || a.cond || !a.dmg || !HOW_ONLY.test(a.note)) ? a.note : undefined;
    if (!a.save && !a.cond && !note)
        return null;
    return { ...(a.save ? { save: a.save.ab, dc: dc(a.save.dc), ...(a.save.half ? { half: true } : {}) } : {}), ...(a.cond ? { cond: a.cond.map((x) => x.id) } : {}), ...(note ? { note } : {}) };
}
export function nowAct(a, hp) {
    var _a;
    const h = (a.onHit || []).find((y) => y.half);
    if (!h)
        return a;
    const rest = a.onHit.filter((y) => y !== h);
    const out = { ...a, ...(hp && ((_a = hp.cur) !== null && _a !== void 0 ? _a : hp.max) * 2 <= hp.max ? { dmg: strikeParts(a, h.id) } : {}) };
    if (rest.length)
        out.onHit = rest;
    else
        delete out.onHit;
    return out;
}
export function strikeParts(a, how) {
    const own = a.dmg || [];
    const h = how && (a.onHit || []).find((y) => y.id === how);
    return !h ? own : h.add ? [...own, ...h.dmg] : [...h.dmg, ...own.slice(1)];
}
