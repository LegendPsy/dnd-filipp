// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/equip.js
import { evaluate } from '../format/formula.js';
import { rollDice, cryptoSource } from '../core/dice.js';
import { isUse } from '../core/ready.js';
import { enough, offered } from '../format/allow.js';
export const CON_TOOLS = [
    'Десять запечатанных бутылочек с цветной жидкостью',
    'Набор утяжелённых костей',
    'Колода краплёных карт',
    'Перстень с печатью выдуманного герцога',
];
export function fitsAny(any, it) {
    const w = it.weapon;
    switch (any) {
        case 'simple': return it.cat === 'weapon' && (w === null || w === void 0 ? void 0 : w.cat) === 'simple';
        case 'martial': return it.cat === 'weapon' && (w === null || w === void 0 ? void 0 : w.cat) === 'martial' && !w.props.includes('firearm');
        case 'simple-melee': return it.cat === 'weapon' && (w === null || w === void 0 ? void 0 : w.cat) === 'simple' && (w === null || w === void 0 ? void 0 : w.range) === 'melee';
        case 'martial-melee': return it.cat === 'weapon' && (w === null || w === void 0 ? void 0 : w.cat) === 'martial' && (w === null || w === void 0 ? void 0 : w.range) === 'melee';
        case 'arcane-focus': return it.cat === 'focus' && it.focus === 'arcane';
        case 'druid-focus': return it.cat === 'focus' && it.focus === 'druid';
        case 'holy-symbol': return it.cat === 'focus' && it.focus === 'holy';
        case 'gaming':
        case 'artisan':
        case 'music': return it.cat === 'tool' && it.kind === any;
        default: return false;
    }
}
export function anyOptions(any, rules) {
    if (any === 'con-tool')
        return CON_TOOLS.map((n) => ({ id: `name:${n}`, n }));
    return enough((even) => offered(rules.items, even).filter((it) => !it.magic && fitsAny(any, it)).map((it) => ({ id: it.id, n: it.n })));
}
export function anyName(any) {
    return ({
        simple: 'любое простое оружие', martial: 'любое воинское оружие', 'simple-melee': 'любое простое оружие ближнего боя',
        'martial-melee': 'любое воинское оружие ближнего боя', 'arcane-focus': 'любая магическая фокусировка',
        'druid-focus': 'любая друидическая фокусировка', 'holy-symbol': 'любой священный символ', gaming: 'любой игровой набор',
        artisan: 'любые инструменты ремесленника', music: 'любой музыкальный инструмент', 'con-tool': 'инструменты мошенника на выбор',
    })[any] || any;
}
export function equipName(e, rules) {
    var _a;
    const n = e.n && e.n > 1 ? ` ×${e.n}` : '';
    if (e.id)
        return (((_a = rules.items.get(e.id)) === null || _a === void 0 ? void 0 : _a.n) || e.id) + n;
    if (e.name)
        return e.name + n;
    if (e.any)
        return anyName(e.any) + n;
    return '?';
}
export function gearQuestions(src, list, pick, rules) {
    const out = [];
    const flat = (list || []).flatMap((e) => (Array.isArray(e) ? e : [e]));
    flat.forEach((e, i) => {
        const qid = `gear:${src}:${i}`;
        if (e.any)
            out.push({ id: qid, kind: 'any', any: e.any, options: anyOptions(e.any, rules) });
        if (!e.or)
            return;
        out.push({
            id: qid, kind: 'or',
            options: e.or.map((alt, j) => ({ id: String(j), n: alt.map((x) => equipName(x, rules)).join(' + '), items: alt })),
        });
        const j = pick[qid];
        const alt = j !== undefined ? e.or[Number(j)] : null;
        (alt || []).forEach((x, k) => {
            if (x.any)
                out.push({ id: `${qid}.${j}.${k}`, kind: 'any', any: x.any, options: anyOptions(x.any, rules) });
        });
    });
    return out;
}
export function gearItems(src, list, pick) {
    const out = [];
    const add = (x, qid) => {
        var _a;
        const n = (_a = x.n) !== null && _a !== void 0 ? _a : 1;
        if (x.id)
            out.push({ id: x.id, n });
        else if (x.name)
            out.push({ name: x.name, n });
        else if (x.any) {
            const v = pick[qid];
            if (typeof v !== 'string')
                return;
            if (v.startsWith('name:'))
                out.push({ name: v.slice(5), n });
            else
                out.push({ id: v, n });
        }
    };
    const flat = (list || []).flatMap((e) => (Array.isArray(e) ? e : [e]));
    flat.forEach((e, i) => {
        const qid = `gear:${src}:${i}`;
        if (!e.or)
            return add(e, qid);
        const j = pick[qid];
        if (j === undefined)
            return;
        (e.or[Number(j)] || []).forEach((x, k) => add(x, `${qid}.${j}.${k}`));
    });
    return out;
}
export function parseMoney(s) {
    const out = {};
    const m = /^(\d+)\s*(cp|sp|ep|gp|pp)$/.exec(String(s || '').trim());
    if (m)
        out[m[2]] = Number(m[1]);
    return out;
}
export function rollGold(f, src = cryptoSource) {
    const dice = [];
    const gp = evaluate(f, {}, (n, sides) => {
        const d = rollDice(n, sides, src);
        dice.push(...d);
        return d.reduce((s, v) => s + v, 0);
    });
    return { dice, gp };
}
const avgDice = (d) => {
    const m = /^(\d+)d(\d+)/.exec(d || '');
    return m ? (+m[1] * (+m[2] + 1)) / 2 : 0;
};
export function handsFor(items, rules, cls, prof = cls === null || cls === void 0 ? void 0 : cls.prof) {
    var _a, _b;
    const profs = (prof === null || prof === void 0 ? void 0 : prof.weapons) || [];
    const shield = items.some((x) => x.eq === 'shield');
    const recOf = (it) => (it.id ? rules.items.get(it.id) : null);
    const can = (w) => profs.includes(w.weapon.cat) || profs.includes(w.id);
    const weapons = items.map((it) => ({ it, rec: recOf(it) })).filter((x) => { var _a; return ((_a = x.rec) === null || _a === void 0 ? void 0 : _a.cat) === 'weapon' && x.rec.weapon && x.it.eq === undefined; });
    const score = (x) => (can(x.rec) ? 1000 : 0) + (x.rec.weapon.range === 'melee' ? 100 : 0) + avgDice(x.rec.weapon.d);
    const two = (x) => (x.rec.weapon.props || []).includes('two-handed') && !(shield && x.rec.weapon.mount);
    const pool = weapons.filter((x) => !(shield && two(x))).sort((a, b) => score(b) - score(a));
    const main = pool[0];
    if (!main)
        return items;
    const take = (it, slot) => {
        var _a;
        if (((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1) {
            const rest = { ...structuredClone(it), uid: `g${items.length + 1}` };
            rest.n = it.n - 1;
            if (rest.n === 1)
                delete rest.n;
            delete it.n;
            items.splice(items.indexOf(it) + 1, 0, rest);
        }
        it.eq = slot;
    };
    take(main.it, two(main) ? 'both' : 'main');
    const light = (x) => (x.rec.weapon.props || []).includes('light') && x.rec.weapon.range === 'melee';
    const castsNow = !!(cls === null || cls === void 0 ? void 0 : cls.cast) && ((_a = cls.cast.from) !== null && _a !== void 0 ? _a : 1) <= 1;
    if (!shield && !castsNow && !two(main) && light(main) && can(main.rec)) {
        const off = items.map((it) => ({ it, rec: recOf(it) }))
            .filter((x) => { var _a; return x.it.eq === undefined && ((_a = x.rec) === null || _a === void 0 ? void 0 : _a.cat) === 'weapon' && x.rec.weapon && light(x) && can(x.rec); })
            .sort((a, b) => avgDice(b.rec.weapon.d) - avgDice(a.rec.weapon.d))[0];
        if (off)
            take(off.it, 'off');
    }
    for (const x of items)
        if (x.eq === undefined && (((_b = recOf(x)) === null || _b === void 0 ? void 0 : _b.cat) === 'weapon' || isUse(rules, x)))
            x.rdy = true;
    return items;
}
