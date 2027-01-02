// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/prep.js
import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared } from '../format/hero.js';
import { mayTake, onList, tableOf } from '../format/allow.js';
import { derive } from '../core/derive.js';
const quiet = { add() { }, errs: [] };
export function prepPlan(hero, rulesIn) {
    var _a;
    const rules = tableOf(rulesIn, hero);
    const w = walkHero(hero, rules, (quiet));
    const sh = derive(hero, rules);
    const st = hero.state || {};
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
            : [...rules.spells.values()].filter((s) => onList(hero, s, cast.list, sc.adds));
        const from = (who) => pool
            .filter((s) => s.lvl >= 1 && s.lvl <= top && !always.has(s.id) && (isBook || mayTake(who, rules, s)))
            .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
            .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl, ritual: !!s.ritual }));
        const options = from(hero);
        const own = new Set(options.map((o) => o.id));
        const others = hero.camp && !isBook ? from({ ...hero, camp: undefined }).filter((o) => !own.has(o.id)) : [];
        const ids = new Set([...own, ...others.map((o) => o.id)]);
        out.push({
            cls: sc.cls, n: (cls === null || cls === void 0 ? void 0 : cls.n) || sc.cls, max: sc.prep.max, book: isBook,
            always: [...always].map((id) => rules.spells.get(id)).filter((s) => s && s.lvl <= top).map((s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
            have: (((_a = st.prep) === null || _a === void 0 ? void 0 : _a[sc.cls]) || []).filter((id) => ids.has(id)),
            options, outside: others,
        });
    }
    return out;
}
