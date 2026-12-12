// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/prep.js
import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { campaignOf, campAllows } from './campaign.js';
const quiet = { add() { }, errs: [] };
export function prepPlan(hero, rules) {
    var _a, _b, _c;
    const w = walkHero(hero, rules, (quiet));
    const sh = derive(hero, rules);
    const st = hero.state || {};
    const tce = ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b.tce) === true;
    const camp = campaignOf(rules, hero.camp);
    const out = [];
    for (const sc of sh.spellcasting || []) {
        if (!sc.prep)
            continue;
        const cast = castOf(rules, sc.cls, w.subs[sc.cls]);
        const cls = rules.classes.get(sc.cls);
        const k = w.levels[sc.cls];
        const top = maxSpellLvl(cast, cls, k);
        const always = new Set(alwaysPrepared(w, sc.cls));
        const isBook = cast.kind === 'book';
        const pool = isBook
            ? bookOf(w, sc.cls, st).map((id) => rules.spells.get(id)).filter(Boolean)
            : [...rules.spells.values()].filter((s) => { var _a, _b; return ((_a = s.lists) === null || _a === void 0 ? void 0 : _a.includes(cast.list)) || (tce && ((_b = s.listsOpt) === null || _b === void 0 ? void 0 : _b.includes(cast.list))); });
        const books = Array.isArray(hero.books) ? hero.books : null;
        const options = pool
            .filter((s) => s.lvl >= 1 && s.lvl <= top && !always.has(s.id) && (isBook || ((!books || !s.book || books.includes(s.book)) && campAllows(camp, s))))
            .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
            .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl, ritual: !!s.ritual }));
        const ids = new Set(options.map((o) => o.id));
        out.push({
            cls: sc.cls, n: (cls === null || cls === void 0 ? void 0 : cls.n) || sc.cls, max: sc.prep.max, book: isBook,
            always: [...always].map((id) => rules.spells.get(id)).filter((s) => s && s.lvl <= top).map((s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
            have: (((_c = st.prep) === null || _c === void 0 ? void 0 : _c[sc.cls]) || []).filter((id) => ids.has(id)),
            options,
        });
    }
    return out;
}
