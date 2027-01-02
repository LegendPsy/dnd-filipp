// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/desks.js
import { isOwn, listLocal, readLocal } from '../../store/local.js';
import { isSample } from '../samples.js';
import { deskSay } from '../table.js';
const MAX = 3;
export const OWN = 'own';
const sorted = (v) => (v && typeof v === 'object' ? Object.entries(v).filter(([, x]) => x !== false).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sorted(x)]).filter(([, x]) => !Array.isArray(x) || x.length) : v);
export function desksOf(kv, rules) {
    var _a;
    const t = rules.table, base = t.base({});
    const key = (h) => { var _a, _b, _c; return JSON.stringify([t.base(h), sorted({ opt: (_a = h.house) === null || _a === void 0 ? void 0 : _a.opt, rules: (_b = h.house) === null || _b === void 0 ? void 0 : _b.rules, mix: (_c = h.house) === null || _c === void 0 ? void 0 : _c.mix })]); };
    const have = new Set([key({})]);
    const mine = [];
    for (const { id, name } of listLocal(kv)) {
        if (mine.length === MAX)
            break;
        const rec = isSample(id, kv) ? null : readLocal(kv, id), hero = rec === null || rec === void 0 ? void 0 : rec.hero;
        if (!hero || !isOwn(kv, id, rec) || have.has(key(hero)))
            continue;
        have.add(key(hero));
        const { opt, rules: own, mix } = hero.house || {};
        mine.push({ id: `hero:${id}`, n: `Как у героя «${((_a = hero.who) === null || _a === void 0 ? void 0 : _a.name) || name || 'Без имени'}»`, s: deskSay({ rules, hero }), edition: hero.edition, house: { ...(opt ? { opt } : {}), ...(own ? { rules: own } : {}), ...(mix ? { mix } : {}) } });
    }
    return [
        ...mine,
        { id: 'book', n: `Правила ${base} года`, s: 'Все книги, как написано. Поменять можно в любой день: «Настройки», «Правила стола».', house: {}, rec: !mine.length },
        { id: OWN, n: 'Свой набор', s: 'Отдельные правила другого года, книги по частям, домашние правила. Нажмите, чтобы собрать.' },
    ];
}
