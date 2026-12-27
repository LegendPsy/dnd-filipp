// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/raise.js
import { apply } from '../core/apply.js';
import { prepPlan } from './prep.js';
const bare = (hero) => {
    const { portrait: _pic, ...who } = hero.who || {};
    return { ...hero, who };
};
function mark(hero, change) {
    const prefs = Object.fromEntries(Object.entries({ ...hero.prefs, ...change }).filter(([, v]) => v !== undefined));
    const { prefs: _was, ...rest } = hero;
    return Object.keys(prefs).length ? { ...rest, prefs } : rest;
}
export const pack = (base, hero) => ({ key: JSON.stringify(bare(base)), hero: bare(hero) });
export function raised(base, was, rules, aim) {
    var _a, _b, _c, _d, _e, _f;
    const lv = ((_b = (_a = was === null || was === void 0 ? void 0 : was.hero) === null || _a === void 0 ? void 0 : _a.build) === null || _b === void 0 ? void 0 : _b.lv) || [];
    if (!was || ((_c = lv[0]) === null || _c === void 0 ? void 0 : _c.cls) !== base.build.lv[0].cls)
        return base;
    if (lv.length < aim && was.key === JSON.stringify(bare(base))) {
        return ((_d = base.who) === null || _d === void 0 ? void 0 : _d.portrait) === undefined ? was.hero : { ...was.hero, who: { ...was.hero.who, portrait: base.who.portrait } };
    }
    const all = [
        ...lv.slice(1).map((entry, i) => ({ lvl: i + 2, entry })),
        ...(((_e = was.hero.prefs) === null || _e === void 0 ? void 0 : _e.back) || []).filter((x) => x.entry && x.lvl > lv.length).map((x) => ({ lvl: x.lvl, entry: x.entry })),
    ];
    let hero = base;
    for (const { entry } of all.slice(0, Math.max(0, Math.min(aim - 1, lv.length) - 1))) {
        const r = apply(hero, { t: 'level.up', entry }, rules);
        if (r.no)
            break;
        hero = r.hero;
    }
    const kept = hero.build.lv.length;
    const rest = all.filter((x) => x.lvl > kept);
    const grow = (_f = was.hero.prefs) === null || _f === void 0 ? void 0 : _f.grow;
    return mark(hero, { back: rest.length ? rest : undefined, grow: (grow === null || grow === void 0 ? void 0 : grow.lvl) === kept + 1 ? grow : undefined });
}
export const needsPrep = (hero, rules) => prepPlan(hero, rules).some((p) => p.have.length < Math.min(p.max, p.options.length));
export function done(hero, rules) {
    const h = mark(hero, { back: undefined, grow: undefined });
    return prepPlan(h, rules).length ? { ...h, state: { ...h.state, prepOpen: true } } : h;
}
