// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/useless.js
export function uselessOf(f, cands, sh) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2;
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
        else if (f.grp && ((_j = sh.feats) === null || _j === void 0 ? void 0 : _j.some((x) => x.kind === 'option' && x.id === c.id)))
            no.set(c.id, 'уже есть');
        else if (f.opts) {
            const mods = ((_k = f.opts.find((o) => o.id === c.id)) === null || _k === void 0 ? void 0 : _k.mods) || [];
            for (const m of mods) {
                const own = (k) => mods.some((x) => x.k === k);
                const sk = (_l = /^skill\.exp\.([a-z]+)$/.exec(m.k)) === null || _l === void 0 ? void 0 : _l[1];
                if (sk && ((_p = (_o = (_m = sh.skills) === null || _m === void 0 ? void 0 : _m[sk]) === null || _o === void 0 ? void 0 : _o.prof) !== null && _p !== void 0 ? _p : 0) < 1) {
                    if (!own(`skill.prof.${sk}`))
                        no.set(c.id, NEED_PROF);
                }
                else if (sk && sh.skills[sk].prof >= 2)
                    no.set(c.id, 'уже удвоен');
                const up = (_q = /^skill\.up\.([a-z]+)$/.exec(m.k)) === null || _q === void 0 ? void 0 : _q[1];
                if (up && ((_t = (_s = (_r = sh.skills) === null || _r === void 0 ? void 0 : _r[up]) === null || _s === void 0 ? void 0 : _s.prof) !== null && _t !== void 0 ? _t : 0) >= 2)
                    no.set(c.id, 'уже удвоен');
                const tl = (_u = /^tool\.exp\.([a-z-]+)$/.exec(m.k)) === null || _u === void 0 ? void 0 : _u[1];
                if (tl && !((_w = (_v = sh.prof) === null || _v === void 0 ? void 0 : _v.tools) === null || _w === void 0 ? void 0 : _w.includes(tl))) {
                    if (!own(`prof.tool.${tl}`))
                        no.set(c.id, NEED_PROF);
                }
                else if (tl && ((_y = (_x = sh.prof) === null || _x === void 0 ? void 0 : _x.toolsExp) === null || _y === void 0 ? void 0 : _y.includes(tl)))
                    no.set(c.id, 'уже удвоен');
                const pr = (_z = /^skill\.prof\.([a-z]+)$/.exec(m.k)) === null || _z === void 0 ? void 0 : _z[1];
                if (pr && mods.length === 1 && ((_2 = (_1 = (_0 = sh.skills) === null || _0 === void 0 ? void 0 : _0[pr]) === null || _1 === void 0 ? void 0 : _1.prof) !== null && _2 !== void 0 ? _2 : 0) >= 1)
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
