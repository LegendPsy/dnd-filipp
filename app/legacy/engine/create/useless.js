// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/useless.js
export function uselessOf(f, cands, sh) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
    const no = new Map();
    for (const c of cands) {
        if (f.skills && ((_c = (_b = (_a = sh.skills) === null || _a === void 0 ? void 0 : _a[c.id]) === null || _b === void 0 ? void 0 : _b.prof) !== null && _c !== void 0 ? _c : 0) >= 1)
            no.set(c.id, 'уже владеете');
        else if (f.langs && ((_d = sh.langs) === null || _d === void 0 ? void 0 : _d.includes(c.id)))
            no.set(c.id, 'уже знаете');
        else if (f.tools && ((_f = (_e = sh.prof) === null || _e === void 0 ? void 0 : _e.tools) === null || _f === void 0 ? void 0 : _f.includes(c.id)))
            no.set(c.id, 'уже владеете');
        else if (f.dmg && ((_h = (_g = sh.defense) === null || _g === void 0 ? void 0 : _g.res) === null || _h === void 0 ? void 0 : _h.includes(c.id)))
            no.set(c.id, 'уже есть');
        else if (f.opts) {
            const mods = ((_j = f.opts.find((o) => o.id === c.id)) === null || _j === void 0 ? void 0 : _j.mods) || [];
            for (const m of mods) {
                const own = (k) => mods.some((x) => x.k === k);
                const sk = (_k = /^skill\.exp\.([a-z]+)$/.exec(m.k)) === null || _k === void 0 ? void 0 : _k[1];
                if (sk && ((_o = (_m = (_l = sh.skills) === null || _l === void 0 ? void 0 : _l[sk]) === null || _m === void 0 ? void 0 : _m.prof) !== null && _o !== void 0 ? _o : 0) < 1) {
                    if (!own(`skill.prof.${sk}`))
                        no.set(c.id, NEED_PROF);
                }
                else if (sk && sh.skills[sk].prof >= 2)
                    no.set(c.id, 'уже удвоен');
                const tl = (_p = /^tool\.exp\.([a-z-]+)$/.exec(m.k)) === null || _p === void 0 ? void 0 : _p[1];
                if (tl && !((_r = (_q = sh.prof) === null || _q === void 0 ? void 0 : _q.tools) === null || _r === void 0 ? void 0 : _r.includes(tl))) {
                    if (!own(`prof.tool.${tl}`))
                        no.set(c.id, NEED_PROF);
                }
                else if (tl && ((_t = (_s = sh.prof) === null || _s === void 0 ? void 0 : _s.toolsExp) === null || _t === void 0 ? void 0 : _t.includes(tl)))
                    no.set(c.id, 'уже удвоен');
                const pr = (_u = /^skill\.prof\.([a-z]+)$/.exec(m.k)) === null || _u === void 0 ? void 0 : _u[1];
                if (pr && mods.length === 1 && ((_x = (_w = (_v = sh.skills) === null || _v === void 0 ? void 0 : _v[pr]) === null || _w === void 0 ? void 0 : _w.prof) !== null && _x !== void 0 ? _x : 0) >= 1)
                    no.set(c.id, 'уже владеете');
            }
        }
    }
    return no;
}
export const NEED_PROF = 'сначала нужно владение';
export const wantsProf = (f) => {
    var _a;
    return !!((_a = f === null || f === void 0 ? void 0 : f.opts) === null || _a === void 0 ? void 0 : _a.some((o) => (o.mods || []).some((m) => {
        const x = /^(skill|tool)\.exp\.(.+)$/.exec(m.k);
        return !!x && !o.mods.some((y) => y.k === (x[1] === 'skill' ? `skill.prof.${x[2]}` : `prof.tool.${x[2]}`));
    })));
};
