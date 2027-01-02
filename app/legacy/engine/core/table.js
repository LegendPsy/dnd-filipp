// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/table.js
import { walkHero } from '../format/hero.js';
import { tableOf } from '../format/allow.js';
import { Report } from '../format/check.js';
import { fitLevel } from './level-fit.js';
function wrong(hero, rules) {
    const r = new Report();
    walkHero(hero, rules, r);
    return r.errs;
}
function askWords(rules, err) {
    var _a, _b, _c;
    const m = /^build\.(?:lv\[(\d+)\]\.)?picks\.([\w-]+): (.*)/.exec(err);
    if (!m)
        return null;
    const at = m[1] ? `${Number(m[1]) + 1} уровень` : 'создание героя', plus = /^черта «?([\w-]+)»?: (?:ещё нужно выбрать )?\+1 к/.exec(m[3]);
    if (plus)
        return `«${((_a = rules.feats.get(plus[1])) === null || _a === void 0 ? void 0 : _a.n) || plus[1]}»: какая характеристика вырастет (${at})`;
    const c = rules.choices.get(m[2]), f = c && [...rules.features.values()].find((x) => { var _a; return (_a = x.f.choose) === null || _a === void 0 ? void 0 : _a.includes(c.c); });
    if (!/^не выбрано/.test(m[3]) && (!c || ((_b = c.c.from) === null || _b === void 0 ? void 0 : _b.feats) || ((_c = c.c.from) === null || _c === void 0 ? void 0 : _c.asi)))
        return null;
    return `«${(f === null || f === void 0 ? void 0 : f.f.n) || (c === null || c === void 0 ? void 0 : c.c.n) || m[2]}» (${at})`;
}
export function withPicks(hero, picks = {}) {
    const b = hero.build;
    return { ...hero, build: { ...b, ...(picks[0] ? { picks: { ...b.picks, ...picks[0] } } : {}), lv: b.lv.map((e, i) => (picks[i + 1] ? { ...e, picks: { ...e.picks, ...picks[i + 1] } } : e)) } };
}
function usedWords(rules, errs) {
    const ids = errs.flatMap((e) => [...e.matchAll(/«([a-z0-9-]+)»/g)].map((m) => m[1]));
    const maps = [rules.options, rules.feats, rules.spells, rules.features, rules.subclasses, rules.classes, rules.races, rules.backgrounds];
    const names = [...new Set(ids.map((id) => { var _a, _b; const x = (_a = maps.find((m) => m.has(id))) === null || _a === void 0 ? void 0 : _a.get(id); return (x === null || x === void 0 ? void 0 : x.n) || ((_b = x === null || x === void 0 ? void 0 : x.f) === null || _b === void 0 ? void 0 : _b.n); }).filter(Boolean))];
    return names.length ? `Герой уже пользуется этим: ${names.slice(0, 3).join(', ')}` : 'Герой уже пользуется тем, что это решение меняет';
}
export function tableSet(c, cmd) {
    const T = c.rules.table;
    if (!T)
        c.no('bad', 'Правила стола здесь не настраивают');
    const list = cmd.list || [{ k: cmd.k, v: cmd.v }];
    for (const x of list) {
        if (typeof (x === null || x === void 0 ? void 0 : x.k) !== 'string' || (x.k !== '*' && !['no', c.h.edition].some((v) => T.can(x.k, v))))
            c.no('bad', 'Такой вещи в правилах нет');
        if (x.k !== '*' && x.v !== undefined && !T.can(x.k, x.v))
            c.no('bad', 'Для этой вещи так решить нельзя');
    }
    const was = c.h, house = T.set(was, { list });
    if (['mix', 'opt', 'rules'].every((p) => { var _a, _b, _c; return JSON.stringify((_a = house === null || house === void 0 ? void 0 : house[p]) !== null && _a !== void 0 ? _a : null) === JSON.stringify((_c = (_b = was.house) === null || _b === void 0 ? void 0 : _b[p]) !== null && _c !== void 0 ? _c : null); }))
        c.no('same', 'У вашего стола уже так');
    const { house: _h, ...rest } = was;
    if (Object.keys(cmd.picks || {}).some((lvl) => Number(lvl) !== 0 && !was.build.lv[Number(lvl) - 1]))
        c.no('bad', 'Такого уровня у героя нет');
    const next = withPicks({ ...rest, ...(house ? { house } : {}) }, cmd.picks);
    const rules = tableOf(c.rules, next), before = new Set(wrong(was, c.rules));
    const errs = wrong(next, rules).filter((e) => !before.has(e));
    if (errs.length) {
        const asks = [...new Set(errs.map((e) => askWords(rules, e)).filter(Boolean))];
        c.no(asks.length ? 'ask' : 'in-use', asks.length ? `Вместе с этим правилом нужно выбрать: ${asks.join(', ')}`
            : `${usedWords(c.rules, errs)}. Отмените в «Пути героя» уровень, где это взято, и решите снова`, { go: 'grow', ...(asks.length ? { need: { field: 'table', n: 'Выберите вместе с правилом' } } : {}) });
    }
    const whole = c.st.hp.cur > 0 && c.st.hp.cur === c.sheet().hp.max;
    c.h = next;
    c.rules = rules;
    c._subst = null;
    c.dirty();
    fitLevel(c);
    const max = c.sheet().hp.max;
    if (c.st.hp.cur > max || (whole && c.st.hp.cur !== max)) {
        c.st.hp = { ...c.st.hp, cur: max };
        c.dirty();
    }
    c.emit('house', { k: `table.${list.length === 1 ? list[0].k : 'list'}`, on: list.some((x) => x.v !== undefined && x.v !== 'no') });
}
