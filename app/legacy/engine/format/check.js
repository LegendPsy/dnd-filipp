// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/check.js
import * as D from './dict.js';
import { altId } from './kin.js';
import { parse, varsOf, checkFormula, average, FormulaError } from './formula.js';
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VARNAME = /^[a-z][a-z0-9_]*$/;
const MONEY = /^\d+(?:\.\d+)? (cp|sp|ep|gp|pp)$/;
const DUR = /^(?:upto )?(\d+) (round|min|h|d)$/;
const LONG_TIME = /^(\d+) (min|h)$/;
const PLACE = /\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?/g;
export function eachFeature(b, fn) {
    var _a, _b, _c, _d;
    const deep = (f, owner) => {
        var _a;
        fn(f, owner);
        for (const c of f.choose || [])
            for (const o of ((_a = c.from) === null || _a === void 0 ? void 0 : _a.opts) || [])
                deep(o, owner);
    };
    for (const c of b.classes || [])
        for (const f of c.feats || [])
            deep(f, { kind: 'class', id: c.id, cls: c.id });
    for (const s of b.subclasses || [])
        for (const f of s.feats || [])
            deep(f, { kind: 'subclass', id: s.id, cls: s.cls });
    for (const r of b.races || []) {
        for (const f of r.feats || [])
            deep(f, { kind: 'race', id: r.id });
        for (const c of r.choose || [])
            for (const o of ((_a = c.from) === null || _a === void 0 ? void 0 : _a.opts) || [])
                deep(o, { kind: 'race', id: r.id });
        for (const s of r.subs || []) {
            for (const f of s.feats || [])
                deep(f, { kind: 'race', id: `${r.id}/${s.id}` });
            for (const c of s.choose || [])
                for (const o of ((_b = c.from) === null || _b === void 0 ? void 0 : _b.opts) || [])
                    deep(o, { kind: 'race', id: `${r.id}/${s.id}` });
        }
    }
    for (const g of b.backgrounds || []) {
        for (const f of g.feats || [])
            deep(f, { kind: 'bg', id: g.id });
        for (const c of g.choose || [])
            for (const o of ((_c = c.from) === null || _c === void 0 ? void 0 : _c.opts) || [])
                deep(o, { kind: 'bg', id: g.id });
    }
    for (const f of b.feats || [])
        deep(f, { kind: 'feat', id: f.id });
    for (const f of b.options || [])
        deep(f, { kind: 'option', id: f.id });
    for (const f of b.common || [])
        deep(f, { kind: 'common', id: f.id });
    for (const f of b.conditions || [])
        deep(f, { kind: 'condition', id: f.id });
    for (const i of b.items || [])
        deep(i, { kind: 'item', id: i.id });
    for (const c of b.creatures || []) {
        for (const f of c.traits || [])
            deep(f, { kind: 'creature', id: c.id });
        for (const ch of c.choose || [])
            for (const o of ((_d = ch.from) === null || _d === void 0 ? void 0 : _d.opts) || [])
                deep(o, { kind: 'creature', id: c.id });
    }
}
export function collectChoices(b) {
    const out = new Map();
    const dup = [];
    const add = (list, owner) => {
        var _a;
        for (const c of list || []) {
            if (!c || typeof c.id !== 'string')
                continue;
            if (out.has(c.id)) {
                if (((_a = out.get(c.id)) === null || _a === void 0 ? void 0 : _a.c) !== c)
                    dup.push(c.id);
            }
            else
                out.set(c.id, { c, owner });
        }
    };
    eachFeature(b, (f, owner) => add(f.choose, owner));
    for (const r of b.races || []) {
        add(r.choose, { kind: 'race', id: r.id });
        for (const s of r.subs || [])
            add(s.choose, { kind: 'race', id: `${r.id}/${s.id}` });
    }
    for (const g of b.backgrounds || [])
        add(g.choose, { kind: 'bg', id: g.id });
    for (const c of b.creatures || [])
        add(c.choose, { kind: 'creature', id: c.id });
    return { map: out, dup };
}
export function makeRules(b) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const byId = (list) => new Map((list || []).map((x) => [x.id, x]));
    const choices = collectChoices(b);
    for (const c of Object.values(D.DUP_CHOICES))
        choices.map.set(c.id, { c, owner: { kind: 'rule', id: c.id } });
    const features = new Map();
    const resources = new Map();
    const acts = new Map();
    const modes = new Map();
    const xvars = new Set();
    const groups = new Map();
    const tables = new Map();
    const spellN = new Map((b.spells || []).map((s) => [s.id, s.n]));
    const nameOf = (a, ownN) => { var _a, _b; return (_b = (_a = a.n) !== null && _a !== void 0 ? _a : (a.spell && spellN.get(a.spell))) !== null && _b !== void 0 ? _b : ownN; };
    const scanActs = (list, owner, ownN) => {
        var _a;
        for (const a of list || []) {
            if (!a || typeof a.id !== 'string')
                continue;
            const n = nameOf(a, ownN);
            if (!acts.has(a.id))
                acts.set(a.id, { a: a.n || !n ? a : { ...a, n }, owner });
            if (a.use && !resources.has(a.id))
                resources.set(a.id, { r: { id: a.id, n, max: a.use.n, on: a.use.on }, owner });
            scanActs((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts, owner, n);
        }
    };
    const scanMods = (mods) => {
        for (const m of mods || []) {
            const x = typeof (m === null || m === void 0 ? void 0 : m.k) === 'string' && /^x\.([a-z0-9_]+)(?:\.add)?$/.exec(m.k);
            if (x)
                xvars.add(x[1]);
        }
    };
    eachFeature(b, (f, owner) => {
        var _a;
        if (typeof f.id === 'string' && owner.kind !== 'creature' && !features.has(f.id))
            features.set(f.id, { f, owner });
        for (const r of f.res || [])
            if (r && !resources.has(r.id))
                resources.set(r.id, { r, owner });
        for (const g of f.spells || [])
            if ((g === null || g === void 0 ? void 0 : g.use) && !resources.has(g.id))
                resources.set(g.id, { r: { id: g.id, max: g.use.n, on: g.use.on }, owner });
        for (const m of f.modes || [])
            if (m && !modes.has(m.id))
                modes.set(m.id, { m, owner });
        scanActs(f.acts, owner, f.n);
        scanActs(rowsOf(f.table), owner, f.n);
        if (f.table && !tables.has(f.table.id))
            tables.set(f.table.id, { t: f.table, owner });
        scanMods(f.mods);
        for (const a of [...(f.acts || []), ...rowsOf(f.table)])
            scanMods((_a = a.eff) === null || _a === void 0 ? void 0 : _a.mods);
        for (const s of f.steps || [])
            scanMods(s);
    });
    for (const o of b.options || []) {
        if (!o.grp)
            continue;
        if (!groups.has(o.grp))
            groups.set(o.grp, []);
        (_a = groups.get(o.grp)) === null || _a === void 0 ? void 0 : _a.push(o.id);
    }
    for (const s of b.spells || []) {
        scanActs((_b = s.eff) === null || _b === void 0 ? void 0 : _b.acts, { kind: 'spell', id: s.id }, s.n);
        scanActs((_d = (_c = s.on) === null || _c === void 0 ? void 0 : _c.eff) === null || _d === void 0 ? void 0 : _d.acts, { kind: 'spell', id: s.id }, s.n);
        scanMods((_e = s.eff) === null || _e === void 0 ? void 0 : _e.mods);
        scanMods((_g = (_f = s.on) === null || _f === void 0 ? void 0 : _f.eff) === null || _g === void 0 ? void 0 : _g.mods);
    }
    for (const c of b.creatures || [])
        for (const list of [c.actions, c.bonus, c.reactions, (_h = c.legendary) === null || _h === void 0 ? void 0 : _h.acts])
            scanActs(list, { kind: 'creature', id: c.id }, c.n);
    for (const i of b.items || [])
        scanActs(i.acts, { kind: 'item', id: i.id }, i.n);
    return {
        edition: b.edition,
        bundle: b,
        classes: byId(b.classes),
        subclasses: byId(b.subclasses),
        races: byId(b.races),
        backgrounds: byId(b.backgrounds),
        feats: byId(b.feats),
        options: byId(b.options),
        common: byId(b.common),
        spells: byId(b.spells),
        items: byId(b.items),
        creatures: byId(b.creatures),
        conditions: byId(b.conditions),
        campaigns: byId(b.campaigns),
        play: b.play,
        forms: (_j = b.forms) !== null && _j !== void 0 ? _j : { kinds: {}, looks: [], skins: [], needs: {}, casts: [], handed: [] },
        choices: choices.map,
        choiceDup: choices.dup,
        features,
        resources,
        acts,
        modes,
        xvars,
        groups,
        tables,
        table: (undefined),
    };
}
class Report {
    constructor() {
        this.errs = [];
    }
    add(path, msg) {
        this.errs.push(`${path}: ${msg}`);
    }
    soft(_path, _msg) { }
}
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v) => Number.isInteger(v);
function shape(r, path, o, need, may) {
    if (!isObj(o)) {
        r.add(path, 'ждал запись { … }');
        return false;
    }
    for (const k of need)
        if (o[k] === undefined)
            r.add(path, `нет поля «${k}»`);
    for (const k of Object.keys(o))
        if (!need.includes(k) && !may.includes(k))
            r.add(path, `лишнее поле «${k}»`);
    return true;
}
function num(r, path, v, ctx, want = {}) {
    if (typeof v === 'number')
        return;
    if (typeof v !== 'string')
        return r.add(path, `ждал число или формулу, а тут ${JSON.stringify(v)}`);
    for (const s of ctx.expand(r, path, v)) {
        if (typeof s === 'number')
            continue;
        for (const e of checkFormula(s))
            r.add(path, e);
        try {
            const t = parse(s);
            for (const name of varsOf(t))
                ctx.useVar(r, path, name);
            if (want.dice === false && /\dd\d|\)d\d|^d\d/.test(s))
                r.add(path, `тут кубиков быть не должно: «${s}»`);
        }
        catch (e) {
            if (!(e instanceof FormulaError))
                throw e;
        }
    }
}
function formula(r, path, v, ctx) {
    if (typeof v !== 'string' && typeof v !== 'number')
        return r.add(path, 'ждал формулу');
    num(r, path, v, ctx);
}
function oneOf(r, path, v, list, what) {
    const ok = Array.isArray(list) ? list.includes(v) : Object.prototype.hasOwnProperty.call(list, v);
    if (!ok)
        r.add(path, `«${v}» — нет такого слова (${what})`);
}
function dur(r, path, v) {
    if (v === 'inst' || v === 'disp' || v === 'special' || v === 'next-turn-end' || v === 'turn-end')
        return;
    if (typeof v !== 'string' || !DUR.test(v))
        r.add(path, `длительность «${v}» не по форме ('1 min', '8 h', 'inst', 'disp')`);
}
function time(r, path, v) {
    if (D.TIMES.includes(v))
        return;
    if (typeof v !== 'string' || !LONG_TIME.test(v))
        r.add(path, `время «${v}» не по форме ('action', 'bonus', 'reaction', '1 min')`);
}
function recharge(r, path, v) {
    for (const x of Array.isArray(v) ? v : [v]) {
        if (!D.RECHARGE.includes(x) && !(x in D.TRIGGERS))
            r.add(path, `«${x}» — не знаю, когда это возвращается`);
    }
}
function trigger(r, path, v) {
    for (const x of Array.isArray(v) ? v : [v])
        if (!(x in D.TRIGGERS))
            r.add(path, `«${x}» — нет такого события (dict.TRIGGERS)`);
}
function range(r, path, v) {
    if (typeof v === 'number' && v >= 0)
        return;
    if (D.RANGES.includes(v))
        return;
    if (typeof v === 'string' && /^\d+ mi$/.test(v))
        return;
    r.add(path, `дальность «${v}» не по форме (футы числом, 'self', 'touch', '1 mi')`);
}
function area(r, path, v, ctx) {
    for (const a of ctx.expandAny(r, path, v)) {
        if (!shape(r, path, a, ['shape', 'size'], ['w', 'h']))
            continue;
        oneOf(r, path + '.shape', a.shape, D.AREAS, 'форма области');
        for (const k of ['size', 'w', 'h'])
            if (a[k] !== undefined && !(typeof a[k] === 'number' && a[k] > 0))
                r.add(`${path}.${k}`, 'ждал футы числом');
    }
}
let modPats = null;
const modRules = new Map();
export function modRule(k) {
    const hit = modRules.get(k);
    if (hit !== undefined)
        return hit;
    const rule = findModRule(k);
    if (modRules.size >= 20000)
        modRules.clear();
    modRules.set(k, rule);
    return rule;
}
function findModRule(k) {
    modPats !== null && modPats !== void 0 ? modPats : (modPats = D.MODS.map(([pat, op, n]) => ({
        parts: pat.split('.').map((p) => {
            const m = /^<([a-z]+)>$/.exec(p);
            return m ? { slot: m[1] } : p;
        }),
        op,
        n,
    })));
    const ks = k.split('.');
    for (const { parts, op, n } of modPats) {
        if (parts.length !== ks.length)
            continue;
        const slots = {};
        let ok = true;
        for (let i = 0; i < parts.length && ok; i++) {
            const p = parts[i];
            if (typeof p === 'string')
                ok = p === ks[i];
            else {
                const dom = D.MOD_SLOTS[p.slot];
                if (dom === undefined)
                    ok = false;
                else if (dom === null)
                    ok = /^[a-z0-9_]+(?:-[a-z0-9_]+)*$/.test(ks[i]);
                else
                    ok = dom.includes(ks[i]);
                slots[p.slot] = ks[i];
            }
        }
        if (ok)
            return Object.freeze({ op, n, slots: Object.freeze(slots) });
    }
    return null;
}
function cond(r, path, v, ctx, use = false) {
    var _a;
    if (typeof v !== 'string' || !v.trim())
        return r.add(path, 'условие должно быть строкой');
    for (const s of ctx.expand(r, path, v)) {
        for (const raw of String(s).split(' & ')) {
            const tok = raw.trim().replace(/^!/, '');
            const [key, val] = tok.split(':');
            const rule = D.IF[key];
            if (!rule) {
                r.add(path, `в условии «${tok}» неизвестное слово «${key}»`);
                continue;
            }
            if (rule.values === null) {
                if (key === 'spell' && val) {
                    for (const id of val.split('|'))
                        ctx.needSpell(r, path, id);
                    continue;
                }
                if (val !== undefined)
                    r.add(path, `«${key}» пишется без значения`);
                continue;
            }
            if (val === undefined || val === '') {
                r.add(path, `«${key}» нужно значение`);
                continue;
            }
            if (rule.values === 'any') {
                if ((key === 'vs' || key === 'target') && !val.split('|').every((x) => x in D.TAGS || x in D.CREATURE_TYPES)) {
                    r.add(path, `«${val}» нет в dict.TAGS`);
                }
                if (key === 'mode') {
                    const [mid, opt] = val.split('=');
                    const m = ctx.rules.modes.get(mid);
                    if (!m)
                        r.add(path, `режима «${mid}» нет`);
                    else if (!((_a = m.m.opts) === null || _a === void 0 ? void 0 : _a.some((o) => o.id === opt)))
                        r.add(path, `у режима «${mid}» нет варианта «${opt}»`);
                }
                if (key === 'cls' && !val.split('|').every((x) => x in D.CLASS_IDS))
                    r.add(path, `класса «${val}» нет`);
                if (key === 'sum')
                    for (const id of val.split('|'))
                        ctx.later(() => { var _a, _b, _c; if (!ctx.rules.creatures.get(id) && !((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.summon) && !((_c = ctx.rules.spells.get(id)) === null || _c === void 0 ? void 0 : _c.summon))
                            r.add(path, `призванного «${id}» нет`); });
                if (key === 'with')
                    for (const id of val.split('|'))
                        ctx.needWith(r, path, id, use);
                continue;
            }
            if (key === 'wield') {
                for (const x of val.split('|'))
                    if (!rule.values.includes(x))
                        ctx.needItem(r, path, x, 'weapon');
                continue;
            }
            for (const x of val.split('|'))
                if (!rule.values.includes(x))
                    r.add(path, `«${key}:${x}» — нет такого значения`);
        }
    }
}
function mod(r, path, m, ctx) {
    if (!shape(r, path, m, ['k'], ['v', 'if', 'at', 'once', 't']))
        return;
    const diceKey = typeof m.k === 'string' && m.k.startsWith('dmg.dice.');
    if (m.t !== undefined) {
        if (!diceKey)
            r.add(path + '.t', 'вид урона t — только у лишней кости урона dmg.dice.*');
        else
            for (const x of Array.isArray(m.t) ? m.t : [m.t])
                oneOf(r, path + '.t', x, D.DAMAGE, 'вид урона');
    }
    for (const k of ctx.expand(r, path + '.k', m.k)) {
        const rule = modRule(String(k));
        if (!rule) {
            r.add(path, `ключа изменения «${k}» нет в dict.MODS`);
            continue;
        }
        const { op, slots } = rule;
        if (op === 'flag') {
            if (m.v !== undefined && typeof m.v !== 'boolean')
                r.add(path, `«${k}» — флаг, величина не нужна`);
        }
        else if (op === 'text') {
            if (typeof m.v !== 'string' || !/[а-яё]/i.test(m.v))
                r.add(path, `«${k}»: ждал слова для игрока`);
        }
        else if (op === 'list') {
            if (typeof m.v !== 'string' || !(m.v in D.CLASS_IDS))
                r.add(path, `«${k}»: ждал id класса, чей список добавить`);
        }
        else if (String(k).startsWith('back.')) {
            if (m.v !== 'all' && m.v !== 'half')
                num(r, path + '.v', m.v, ctx);
        }
        else if (m.v === undefined) {
            r.add(path, `«${k}»: нет величины v`);
        }
        else {
            num(r, path + '.v', m.v, ctx);
        }
        if (slots.weapon && !['simple', 'martial', 'firearm'].includes(slots.weapon))
            ctx.needItem(r, path, slots.weapon, 'weapon');
        if (slots.tool)
            ctx.needItem(r, path, slots.tool, 'tool');
        if (slots.tag && !(slots.tag in D.TAGS))
            r.add(path, `слова «${slots.tag}» нет в dict.TAGS`);
        if (slots.choice)
            ctx.later(() => { if (!ctx.rules.choices.has(slots.choice))
                r.add(path, `выбора «${slots.choice}» нет`); });
        if (slots.res)
            ctx.later(() => { if (!ctx.rules.resources.has(slots.res))
                r.add(path, `ресурса «${slots.res}» нет`); });
        if (slots.var && !VARNAME.test(slots.var))
            r.add(path, `имя величины «${slots.var}»: только латиница, цифры, «_»`);
        if (slots.roll) {
            const [kind, sub] = slots.roll.split('-');
            if (!D.ROLLS.includes(kind))
                r.add(path, `броска «${slots.roll}» нет (dict.ROLLS)`);
            else if (sub && !(sub in D.ABILITY_NAMES) && !(sub in D.SKILLS) && !['melee', 'ranged'].includes(sub))
                r.add(path, `уточнения броска «${sub}» нет`);
        }
    }
    if (m.if !== undefined)
        cond(r, path + '.if', m.if, ctx, m.k === 'say.use');
    if (m.at !== undefined && !(isInt(m.at) && m.at >= 1 && m.at <= 20))
        r.add(path + '.at', 'уровень 1–20');
    if (m.once !== undefined)
        oneOf(r, path + '.once', m.once, ['cast', 'turn', 'attack', 'round'], 'не чаще раза за');
}
function mods(r, path, list, ctx) {
    if (!Array.isArray(list))
        return r.add(path, 'ждал список изменений');
    list.forEach((m, i) => mod(r, `${path}[${i}]`, m, ctx));
}
function cost(r, path, c, ctx) {
    if (!shape(r, path, c, [], ['res', 'slot', 'own', 'hp', 'hd', 'charges', 'item', 'gp', 'n', 'min', 'max', 'at', 'soft', 'step', 'also', 'keep', 'gain', 'lvl', 'as']))
        return;
    const kinds = ['res', 'slot', 'hp', 'hd', 'charges', 'item', 'gp'].filter((k) => c[k] !== undefined);
    if (kinds.length !== 1)
        r.add(path, 'цена: ровно одно из res, slot, hp, hd, charges, item, gp');
    if (c.gp !== undefined && !(isInt(c.gp) && c.gp > 0))
        r.add(path + '.gp', 'сколько золотых уходит из кошелька: целое от 1');
    if (c.res !== undefined) {
        const ids = Array.isArray(c.res) ? c.res : [c.res];
        if (!ids.length || ids.some((x) => typeof x !== 'string'))
            r.add(path + '.res', 'ресурс: id или список id');
        ctx.later(() => {
            const miss = ids.filter((id) => !ctx.rules.resources.has(id));
            if (miss.length === ids.length && c.as === undefined)
                r.add(path, `ресурса «${miss.join('», «')}» нет`);
        });
    }
    if (c.slot !== undefined && c.slot !== 'any' && !(isInt(c.slot) && c.slot >= 1 && c.slot <= 9))
        r.add(path, 'ячейка: круг 1–9 или any');
    if (c.item !== undefined && !(isInt(c.item) && c.item >= 1))
        r.add(path + '.item', 'сколько штук расходуется: целое от 1');
    if (c.n === 'all' && typeof c.res !== 'string')
        r.add(path + '.n', "'all' (всё, что осталось) — только у одного ресурса");
    for (const k of ['hp', 'charges', 'n'])
        if (c[k] !== undefined && c[k] !== 'n' && !(k === 'n' && c.n === 'all'))
            num(r, `${path}.${k}`, c[k], ctx);
    if (c.hd !== undefined && c.hd !== 'n' && !(isInt(c.hd) && c.hd > 0))
        r.add(path, "кости хитов числом или 'n': сколько решит игрок");
    if (c.lvl !== undefined && !(c.lvl === true && (c.hd === 'n' || c.n === 'n')))
        r.add(path + '.lvl', "только true и только при 'n': столько, каков круг заклинания");
    if (c.as !== undefined) {
        if (c.res === undefined)
            r.add(path + '.as', 'только у ресурса: круг, за который он идёт');
        num(r, path + '.as', c.as, ctx);
    }
    if (c.own !== undefined && !(c.own === true && c.slot !== undefined))
        r.add(path + '.own', 'только true и только у ячейки');
    if (c.soft !== undefined && !(c.soft === true && c.res !== undefined))
        r.add(path + '.soft', 'только true и только у ресурса');
    if (c.keep !== undefined && !(c.keep === true && typeof c.res === 'string'))
        r.add(path + '.keep', 'только true и только у ресурса');
    if (c.gain !== undefined && !(c.gain === true && c.charges !== undefined))
        r.add(path + '.gain', 'только true и только у зарядов');
    if (c.also !== undefined && (typeof c.res !== 'string' || typeof c.also !== 'string'))
        r.add(path + '.also', 'второй запас — id, только рядом с одним res');
    if (typeof c.also === 'string')
        ctx.later(() => { if (!ctx.rules.resources.has(c.also))
            r.add(path + '.also', `ресурса «${c.also}» нет`); });
    if (c.step !== undefined && !(isInt(c.step) && c.step > 1))
        r.add(path + '.step', 'по сколько тратится: целое больше 1');
    if (c.min !== undefined && !isInt(c.min))
        r.add(`${path}.min`, 'ждал целое');
    if (c.max !== undefined && !isInt(c.max))
        num(r, `${path}.max`, c.max, ctx);
    if (c.at !== undefined && !(isInt(c.at) && c.at >= 1 && c.at <= 20))
        r.add(path + '.at', 'уровень 1–20');
}
function alters(r, path, list, ctx) {
    if (!Array.isArray(list))
        return r.add(path, 'ждал список изменений заклинания');
    list.forEach((a, i) => {
        const p = `${path}[${i}]`;
        if (!shape(r, p, a, ['k'], ['v', 'if']))
            return;
        oneOf(r, p + '.k', a.k, D.ALTERS, 'изменение заклинания');
        if (a.if !== undefined)
            cond(r, p + '.if', a.if, ctx);
    });
}
function costs(r, path, list, ctx) {
    if (!Array.isArray(list) || !list.length)
        return r.add(path, 'ждал непустой список цен');
    list.forEach((c, i) => cost(r, `${path}[${i}]`, c, ctx));
}
function uses(r, path, u, ctx) {
    if (!shape(r, path, u, ['n', 'on'], ['cast', 'rests', 'hit', 'say', 'gain', 'name']))
        return;
    if (u.hit !== undefined && !(isInt(u.hit) && u.hit > 1 && Array.isArray(u.say) && u.say.length === 2 && u.say.every((x) => typeof x === 'string' && x)))
        r.add(path + '.hit', 'число от 2 и say: [слова, когда раз потрачен, слова, когда нет]');
    if (u.gain !== undefined && !(typeof u.gain === 'string' && u.gain && u.on === 'never'))
        r.add(path + '.gain', "слова, откуда берётся, и только при on: 'never'");
    if (u.name !== undefined && !(typeof u.name === 'string' && u.name))
        r.add(path + '.name', 'имя запаса словами');
    if (u.rests !== undefined && !(u.on === 'long' && /^\d*d\d+$/.test(u.rests)))
        r.add(path + '.rests', "кость вида '1d4' и только при on: 'long'");
    if (u.cast !== undefined)
        cond(r, path + '.cast', u.cast, ctx);
    num(r, path + '.n', u.n, ctx, { dice: false });
    recharge(r, path + '.on', u.on);
}
function effect(r, path, e, ctx) {
    var _a;
    if (!shape(r, path, e, [], ['id', 'dur', 'rolled', 'conc', 'end', 'endBy', 'mods', 'acts', 'cond', 'tags', 'temp', 'tail', 'grow', 'caster', 'rows', 'alter', 'turn', 'cap', 'foe', 'durUp', 'stay', 'once', 'spend', 'pick', 'pickAt', 'ask', 'them', 'foeAdv', 'hit', 'att', 'weapon', 'types', 'with', 'exh', 'from', 'condEnd', 'guests', 'over', 'quit', 'd20', 'many', 'keep', 'gives', 'on', 'suit', 'onZero', 'healFull', 'off', 'grip', 'tally', 'alone']))
        return;
    if (e.alone !== undefined && !(typeof e.alone === 'string' && e.alone))
        r.add(path + '.alone', 'имя семьи');
    if (e.tally !== undefined && e.tally !== true)
        r.add(path + '.tally', 'только true');
    if (e.weapon !== undefined && shape(r, path + '.weapon', e.weapon, [], ['not', 'only', 'other', 'prop', 'as', 'mine', 'make'])) {
        if (e.weapon.make !== undefined && shape(r, path + '.weapon.make', e.weapon.make, ['range'], ['also']))
            for (const id of ((_a = e.weapon.make.also) === null || _a === void 0 ? void 0 : _a.ids) || [])
                ctx.needItem(r, path + '.weapon.make.also', id);
        if (e.weapon.prop !== undefined)
            oneOf(r, path + '.weapon.prop', e.weapon.prop, D.WEAPON_PROPS, 'свойство оружия');
        if (e.weapon.as !== undefined)
            oneOf(r, path + '.weapon.as', e.weapon.as, (D.IF.item.values), 'слово item:');
        if (e.weapon.not !== undefined && !['magic', 'bonus', 'two-handed'].includes(e.weapon.not))
            r.add(path + '.weapon.not', "только 'magic', 'bonus' или 'two-handed'");
        if (e.weapon.mine !== undefined && e.weapon.mine !== 'monk.weapon')
            r.add(path + '.weapon.mine', "только 'monk.weapon' (оружие кэнсэя)");
        if (e.weapon.other !== undefined && e.weapon.other !== true)
            r.add(path + '.weapon.other', 'только true');
        for (const id of e.weapon.only || [])
            ctx.later(() => { var _a; if (!((_a = ctx.rules.items.get(id)) === null || _a === void 0 ? void 0 : _a.weapon))
                r.add(path + '.weapon.only', `оружия «${id}» нет`); });
    }
    if (e.types !== undefined)
        for (const t of e.types)
            oneOf(r, path + '.types', t, D.DAMAGE, 'вид урона');
    if (e.off !== undefined)
        oneOf(r, path + '.off', e.off, ['stay', 'idle'], 'что со снятой вещью');
    if (e.grip !== undefined && e.grip !== true)
        r.add(path + '.grip', 'только true');
    if (e.keep !== undefined && e.keep !== true)
        r.add(path + '.keep', 'только true');
    if (e.temp !== undefined && e.temp !== true)
        r.add(path + '.temp', 'только true');
    if (e.tail !== undefined)
        oneOf(r, path + '.tail', e.tail, D.GIFTS, 'дар из format/gifts.js');
    if (e.caster !== undefined && e.caster !== true)
        r.add(path + '.caster', 'только true');
    const growBy = e.grow === 'mul' ? 'hp.max.mul' : e.grow === true ? 'hp.max' : '';
    if (e.grow !== undefined && !(growBy && [...(e.mods || []), ...(e.pick || []).flatMap((w) => w.mods || [])].some((m) => m.k === growBy)))
        r.add(path + '.grow', "только true вместе с hp.max или 'mul' вместе с hp.max.mul");
    if (e.rows !== undefined && !['one', 'stock'].includes(e.rows))
        r.add(path + '.rows', "'one' или 'stock'");
    if (e.on !== undefined && shape(r, path + '.on', e.on, ['n'], ['cat', 'ids', 'prop', 'part', 'loose', 'free'])) {
        for (const k of e.on.cat || [])
            oneOf(r, path + '.on.cat', k, D.ITEM_CATS, 'вид вещи');
        for (const id of e.on.ids || [])
            ctx.needItem(r, path + '.on.ids', id);
        if (e.on.prop !== undefined)
            oneOf(r, path + '.on.prop', e.on.prop, D.WEAPON_PROPS, 'свойство оружия');
        if (e.on.part !== undefined)
            oneOf(r, path + '.on.part', e.on.part, D.ARMOR_PARTS, 'часть доспеха');
        if (e.on.free !== undefined && !(e.on.free === true && e.gives))
            r.add(path + '.on.free', 'только true и вместе с gives');
    }
    if (e.healFull !== undefined && !(e.healFull === true && (e.mods || []).some((m) => m.k === 'heal.mine.max')))
        r.add(path + '.healFull', 'только true и вместе с heal.mine.max');
    if (e.suit !== undefined && e.suit !== true)
        r.add(path + '.suit', 'только true');
    if (e.gives !== undefined)
        ctx.needItem(r, path + '.gives', e.gives);
    if (e.from !== undefined && e.from !== 'next-turn')
        r.add(path + '.from', "только 'next-turn'");
    if (e.many === 'foe') {
        if (!e.foe)
            r.add(path + '.many', "'foe' — только у эффекта на цели (foe)");
    }
    else if (e.many !== undefined && !((e.many === true || (isInt(e.many) && e.many > 1)) && e.pick))
        r.add(path + '.many', 'true или сколько вариантов держится разом, только вместе с pick');
    if (e.d20 !== undefined && !(isInt(e.d20) && e.d20 >= 1 && e.d20 <= 20 && (e.mods || []).some((m) => String(m.k).startsWith('fate.'))))
        r.add(path + '.d20', 'число 1–20 вместо к20, вместе с изменением fate.<бросок>');
    if (e.condEnd !== undefined)
        trigger(r, path + '.condEnd', e.condEnd);
    if (e.foeAdv !== undefined && e.foeAdv !== true)
        r.add(path + '.foeAdv', 'только true');
    if (e.hit !== undefined && e.hit !== true)
        r.add(path + '.hit', 'только true');
    if (e.once !== undefined && e.once !== true)
        r.add(path + '.once', 'только true');
    if (e.with !== undefined)
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(e.with)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) && !ctx.rules.spells.get(e.with))
            r.add(path + '.with', `эффекта «${e.with}» нет`); });
    if (e.exh !== undefined && !(isInt(e.exh) && e.exh > 0 && e.exh < 6))
        r.add(path + '.exh', 'целое 1–5');
    if (e.onZero !== undefined && e.onZero !== true)
        r.add(path + '.onZero', "только true, у умения с less: эффект ложится, когда урон стал 0");
    if (e.spend !== undefined && e.spend !== true)
        r.add(path + '.spend', 'только true');
    if (e.them !== undefined && e.them !== true)
        r.add(path + '.them', 'только true');
    if (e.pick !== undefined) {
        if (!Array.isArray(e.pick) || e.pick.length < 2)
            r.add(path + '.pick', 'ждал список из двух и больше вариантов');
        else {
            const seen = new Set();
            e.pick.forEach((w, i) => {
                const p = `${path}.pick[${i}]`;
                if (!shape(r, p, w, ['id', 'n'], ['mods', 'cond', 'note', 'turn', 'thp', 'off', 'to', 'dur', 'upto']))
                    return;
                for (const k of w.off || [])
                    oneOf(r, p + '.off', k, ['atk', 'dmg', 'save', 'cond'], 'поле заклинания');
                for (const k of w.to || [])
                    oneOf(r, p + '.to', k, D.CONDITIONS, 'состояние');
                if (w.dur !== undefined)
                    dur(r, p + '.dur', w.dur);
                if (w.upto !== undefined && !(isInt(w.upto) && w.upto > 0))
                    r.add(p + '.upto', 'сколько хитов самое большее');
                if (w.thp !== undefined)
                    num(r, p + '.thp', w.thp, ctx);
                if (w.turn !== undefined && shape(r, p + '.turn', w.turn, ['thp'], []))
                    num(r, p + '.turn.thp', w.turn.thp, ctx);
                for (const c of w.cond || [])
                    oneOf(r, p + '.cond', c, D.CONDITIONS, 'состояние');
                if (!ID.test(w.id))
                    r.add(p + '.id', `id «${w.id}» не по форме`);
                if (seen.has(w.id))
                    r.add(p + '.id', `вариант «${w.id}» повторяется`);
                seen.add(w.id);
                if (w.mods !== undefined)
                    mods(r, p + '.mods', w.mods, ctx);
            });
        }
    }
    if (e.pickAt !== undefined && !(isInt(e.pickAt) && e.pickAt <= 9 && e.pick))
        r.add(path + '.pickAt', 'с какого круга ячейки спрашивают вариант, вместе с pick');
    if (e.id !== undefined && !ID.test(e.id))
        r.add(path + '.id', `id «${e.id}» не по форме`);
    if (e.dur !== undefined)
        dur(r, path + '.dur', e.dur);
    if (e.rolled !== undefined) {
        if (!(typeof e.rolled === 'string' && /^\d+d\d+ (round|min|h|d)$/.test(e.rolled)))
            r.add(path + '.rolled', "бросок длительности: '1d4 h'");
        if (e.dur !== undefined)
            r.add(path, 'rolled и dur вместе нельзя');
    }
    if (e.conc !== undefined && typeof e.conc !== 'boolean')
        r.add(path + '.conc', 'да/нет');
    if (e.end !== undefined)
        trigger(r, path + '.end', e.end);
    if (e.endBy !== undefined)
        trigger(r, path + '.endBy', e.endBy);
    if (e.mods !== undefined)
        mods(r, path + '.mods', e.mods, ctx);
    if (e.acts !== undefined)
        actList(r, path + '.acts', e.acts, ctx);
    for (const c of e.cond || [])
        oneOf(r, path + '.cond', c, D.CONDITIONS, 'состояние');
    tags(r, path, e.tags);
    if (e.cap !== undefined && shape(r, path + '.cap', e.cap, ['tag', 'n'], ['part'])) {
        if (e.cap.part !== undefined)
            num(r, path + '.cap.part', e.cap.part, ctx, { dice: false });
        if (!(e.cap.tag in D.TAGS))
            r.add(path + '.cap.tag', `слова «${e.cap.tag}» нет в dict.TAGS`);
        if (!(e.tags || []).includes(e.cap.tag))
            r.add(path + '.cap.tag', 'слово предела должно быть и в tags самого эффекта');
        num(r, path + '.cap.n', e.cap.n, ctx, { dice: false });
    }
    if (e.guests !== undefined && shape(r, path + '.guests', e.guests, ['n', 'feat'], []) && !(isInt(e.guests.n) && ID.test(e.guests.feat)))
        r.add(path + '.guests', 'ждал {n, feat}');
    if (e.over !== undefined) {
        if (!Array.isArray(e.over) || !e.over.length)
            r.add(path + '.over', 'список умений');
        else
            ctx.later(() => { var _a, _b; for (const id of e.over)
                if (!((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) && !D.BASIC_ACTS.some((x) => x.id === id && x.eff))
                    r.add(path + '.over', `умения с эффектом «${id}» нет`); });
    }
    if (e.quit !== undefined && !['bonus', 'action'].includes(e.quit))
        r.add(path + '.quit', "ждал 'bonus' или 'action'");
    if (e.foe !== undefined && shape(r, path + '.foe', e.foe, [], ['move', 'at', 'end', 'vul'])) {
        if (e.foe.move !== undefined)
            oneOf(r, path + '.foe.move', e.foe.move, D.TIMES, 'цена хода');
        if (e.foe.at !== undefined && !(isInt(e.foe.at) && e.foe.move !== undefined))
            r.add(path + '.foe.at', 'уровень, вместе с move');
        if (e.foe.vul !== undefined && e.foe.vul !== true)
            r.add(path + '.foe.vul', 'только true');
        if (e.foe.end !== undefined && e.foe.end !== 'down')
            r.add(path + '.foe.end', "только 'down'");
    }
    if (e.stay !== undefined && e.stay !== true)
        r.add(path + '.stay', 'только true');
    if (e.stay && !(e.acts || []).some((a) => a.next))
        r.add(path + '.stay', 'stay — только у эффекта с действием next');
    if (e.durUp !== undefined) {
        if (typeof e.durUp !== 'object' || e.durUp === null)
            r.add(path + '.durUp', 'ждал {круг: длительность}');
        else
            for (const [k, v] of Object.entries(e.durUp)) {
                if (!(isInt(Number(k)) && Number(k) >= 2 && Number(k) <= 9))
                    r.add(path + '.durUp', 'круг 2–9');
                dur(r, `${path}.durUp.${k}`, v);
            }
    }
    if (e.alter !== undefined)
        alters(r, path + '.alter', e.alter, ctx);
    if (e.turn !== undefined && shape(r, path + '.turn', e.turn, [], ['heal', 'thp', 'hook'])) {
        if (e.turn.heal !== undefined)
            num(r, path + '.turn.heal', e.turn.heal, ctx);
        if (e.turn.thp !== undefined)
            num(r, path + '.turn.thp', e.turn.thp, ctx);
        if (e.turn.hook !== undefined)
            oneOf(r, path + '.turn.hook', e.turn.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
    }
}
export const rowsOf = (t) => ((t === null || t === void 0 ? void 0 : t.rows) || []).flatMap((x) => ((x === null || x === void 0 ? void 0 : x.sub) ? [x, ...rowsOf(x.sub)] : [x]));
function table(r, path, t, ctx) {
    var _a, _b;
    if (!shape(r, path, t, ['id', 'n', 'die', 'rows'], ['at', 'slot', 'auto']))
        return;
    if (!ID.test(t.id))
        r.add(path + '.id', `id «${t.id}» не по форме`);
    if (t.at !== undefined && !(isInt(t.at) && t.at >= 1 && t.at <= 20))
        r.add(path + '.at', 'на каком числе к20 волна: от 1 до 20');
    if (t.slot !== undefined && t.slot !== true)
        r.add(path + '.slot', 'только true: волна — от заклинания с потраченной ячейкой');
    if (t.auto !== undefined)
        ctx.later(() => { if (!ctx.rules.resources.has(t.auto))
            r.add(path + '.auto', `ресурса «${t.auto}» нет`); });
    rows(r, path, t, ctx);
    const all = rowsOf(t);
    for (const [i, x] of all.entries()) {
        if ((x === null || x === void 0 ? void 0 : x.every) === undefined)
            continue;
        const from = (_b = (_a = all.find((y) => y.id === x.every)) === null || _a === void 0 ? void 0 : _a.sub) === null || _b === void 0 ? void 0 : _b.rows;
        if (!from)
            r.add(`${path}: ${x.id || i}.every`, 'чьи исходы случаются разом: строка этой же таблицы со вторым броском');
        else if (!from.every((y) => y.eff && !y.spell && !y.dmg && !y.heal && !y.roll && !y.save && !y.hook))
            r.add(`${path}: ${x.id || i}.every`, 'разом случаются только исходы из одного эффекта (eff)');
    }
}
function rows(r, path, t, ctx) {
    if (!(isInt(t.die) && t.die > 1))
        r.add(path + '.die', 'грани кости: целое больше 1');
    if (!Array.isArray(t.rows) || !t.rows.length)
        return r.add(path + '.rows', 'ждал непустой список строк');
    let next = 1;
    t.rows.forEach((row, i) => {
        const p = `${path}.rows[${i}]`;
        if (!isObj(row))
            return r.add(p, 'ждал запись');
        const { lo, hi, sub, every, text, ...a } = row;
        if (!(isInt(lo) && isInt(hi) && lo <= hi))
            r.add(p, 'строке нужен диапазон lo ≤ hi');
        else {
            if (lo !== next)
                r.add(p, `строка начинается с ${lo}, а ждал ${next} (дыра или наложение)`);
            next = hi + 1;
        }
        if (a.cost !== 'auto')
            r.add(p + '.cost', "строка таблицы случается сама: cost 'auto'");
        if (text !== undefined && shape(r, p + '.text', text, ['f'], ['r'])) {
            if (typeof text.f !== 'string' || !text.f.trim())
                r.add(p + '.text.f', 'слова строкой');
            if (text.r !== undefined && typeof text.r !== 'function')
                r.add(p + '.text.r', 'итог — функция от выпавших чисел');
        }
        if (sub !== undefined && shape(r, p + '.sub', sub, ['die', 'rows'], [])) {
            if (['roll', 'dmg', 'heal', 'save', 'spell', 'eff', 'hook'].some((k) => a[k] !== undefined) || every !== undefined)
                r.add(p + '.sub', 'строка со вторым броском сама ничего не делает: всё у её исходов');
            rows(r, p + '.sub', sub, ctx);
        }
        act(r, p, a, ctx);
    });
    if (isInt(t.die) && next !== t.die + 1)
        r.add(path + '.rows', `строки кончаются на ${next - 1}, а кость до ${t.die}`);
}
function tags(r, path, t) {
    if (t === undefined)
        return;
    if (!Array.isArray(t))
        return r.add(path + '.tags', 'ждал список');
    for (const x of t)
        if (!(x in D.TAGS))
            r.add(path + '.tags', `слова «${x}» нет в dict.TAGS`);
}
export const SWAPS = ['level', 'learn', 'asi', 'asi-tce', 'long', 'act', 'never'];
const ATK_ROW_FIELDS = ['props', 'rng', 'follows', 'moreAtk', 'magic'];
const DO_FIELDS = ['range', 'area', 'tgt', 'atk', 'hit', 'reach', 'save', 'dmg', 'heal', 'thp', 'roll', 'cond', 'eff', 'summon', 'form', 'rep', 'spell', 'slot', 'alter', 'hook', 'cure', 'healAll'];
function doPart(r, path, o, ctx) {
    if (o.range !== undefined)
        range(r, path + '.range', o.range);
    if (o.area !== undefined)
        area(r, path + '.area', o.area, ctx);
    if (o.tgt !== undefined && shape(r, path + '.tgt', o.tgt, [], ['n', 'self', 'half', 'many', 'share', 'ask', 'kin'])) {
        if (o.tgt.kin !== undefined && (!['one', 'all'].includes(o.tgt.kin) || o.heal === undefined))
            r.add(path + '.tgt.kin', 'one или all, вместе с heal');
        for (const k of ['many', 'share'])
            if (o.tgt[k] !== undefined && o.tgt[k] !== true)
                r.add(`${path}.tgt.${k}`, 'только true');
        if (o.tgt.share && ((o.heal === undefined) === (o.thp === undefined) || o.tgt.self !== true))
            r.add(path + '.tgt.share', 'общий запас делят: вместе с heal или thp и self: true');
        if (o.tgt.ask !== undefined && !(typeof o.tgt.ask === 'string' && o.tgt.ask.endsWith('?')))
            r.add(path + '.tgt.ask', 'вопрос «на кого» словами');
        if (o.tgt.half !== undefined && o.tgt.half !== true)
            r.add(path + '.tgt.half', 'только true');
        if (o.tgt.n !== undefined)
            num(r, path + '.tgt.n', o.tgt.n, ctx);
        if (o.tgt.self !== undefined && ![true, false, 'only', 'also'].includes(o.tgt.self))
            r.add(path + '.tgt.self', 'true, false, only или also');
    }
    if (o.atk !== undefined)
        oneOf(r, path + '.atk', o.atk, D.ATTACKS, 'вид атаки');
    if (o.hit !== undefined)
        num(r, path + '.hit', o.hit, ctx, { dice: false });
    if (o.reach !== undefined && !(isInt(o.reach) && o.reach > 0))
        r.add(path + '.reach', 'футы');
    if (o.save !== undefined && shape(r, path + '.save', o.save, ['ab'], ['dc', 'half', 'full', 'fail'])) {
        for (const a of [].concat(o.save.ab).flatMap((x) => ctx.expand(r, path + '.save.ab', x)))
            oneOf(r, path + '.save.ab', a, D.ABILITY_NAMES, 'характеристика');
        if (o.save.dc !== undefined && o.save.dc !== 'spell')
            num(r, path + '.save.dc', o.save.dc, ctx, { dice: false });
        if (o.save.half !== undefined && typeof o.save.half !== 'boolean')
            r.add(path + '.save.half', 'да/нет');
        if (o.save.full !== undefined && o.save.full !== true)
            r.add(path + '.save.full', 'только true');
        if (o.save.half && o.save.full)
            r.add(path + '.save', 'half и full вместе нельзя');
        if (o.save.fail !== undefined && !(typeof o.save.fail === 'string' && o.save.fail))
            r.add(path + '.save.fail', 'что случится при провале, словами');
    }
    if (o.dmg !== undefined) {
        if (!Array.isArray(o.dmg) || !o.dmg.length)
            r.add(path + '.dmg', 'ждал список частей урона');
        else
            o.dmg.forEach((d, i) => {
                const p = `${path}.dmg[${i}]`;
                if (!shape(r, p, d, ['d', 't'], ['apart', 'half', 'crit', 'up', 'both', 'hurt', 'miss', 'more', 'leap']))
                    return;
                num(r, p + '.d', d.d, ctx);
                if (d.more !== undefined && shape(r, p + '.more', d.more, ['on', 'max'], [])) {
                    if (!isInt(d.more.on) || d.more.on < 1)
                        r.add(p + '.more.on', 'число на кости');
                    num(r, p + '.more.max', d.more.max, ctx);
                }
                if (d.leap !== undefined && shape(r, p + '.leap', d.leap, ['max'], []))
                    num(r, p + '.leap.max', d.leap.max, ctx);
                if (d.up !== undefined && d.up !== true)
                    r.add(p + '.up', 'только true: часть, которая появляется со старшей ячейки');
                if (d.crit !== undefined)
                    num(r, p + '.crit', d.crit, ctx);
                if (d.hurt !== undefined)
                    num(r, p + '.hurt', d.hurt, ctx);
                if (d.apart !== undefined && d.apart !== true && d.apart !== 'other')
                    r.add(p + '.apart', 'true или other');
                if (d.both !== undefined && !(isInt(d.both) && d.both > 1 && d.both <= 20 && d.apart === 'other'))
                    r.add(p + '.both', "уровень класса 2–20, только при apart 'other'");
                if (d.miss !== undefined && !(d.miss === true && o.atk))
                    r.add(p + '.miss', 'только true и только вместе с atk');
                if (d.half !== undefined && d.half !== true)
                    r.add(p + '.half', 'только true');
                if (d.t === 'roll') {
                    if (!o.hook)
                        r.add(p, 'вид урона «roll» решает hook, а его нет');
                    return;
                }
                if (d.t === 'none')
                    return;
                if (d.t === 'weapon')
                    return;
                for (const t of ctx.expandAny(r, p + '.t', d.t)) {
                    for (const x of Array.isArray(t) ? t : [t])
                        oneOf(r, p + '.t', x, D.DAMAGE, 'вид урона');
                }
            });
    }
    if (o.healAll !== undefined && !(o.healAll === true && o.heal !== undefined))
        r.add(path + '.healAll', 'только true, вместе с heal');
    for (const k of ['heal', 'thp', 'roll', 'rep', 'slot'])
        if (o[k] !== undefined)
            num(r, `${path}.${k}`, o[k], ctx);
    if (o.cond !== undefined) {
        if (!Array.isArray(o.cond))
            r.add(path + '.cond', 'ждал список состояний');
        else
            o.cond.forEach((c, i) => {
                const p = `${path}.cond[${i}]`;
                if (!shape(r, p, c, ['id'], ['dur', 'end']))
                    return;
                oneOf(r, p + '.id', c.id, D.CONDITIONS, 'состояние');
                if (c.dur !== undefined)
                    dur(r, p + '.dur', c.dur);
                if (c.end !== undefined)
                    trigger(r, p + '.end', c.end);
            });
    }
    if (o.eff !== undefined)
        effect(r, path + '.eff', o.eff, ctx);
    if (o.summon !== undefined && shape(r, path + '.summon', o.summon, [], ['creature', 'from', 'table', 'n', 'mul', 'thp', 'hp', 'max', 'tags', 'turn', 'order', 'kind', 'group', 'as', 'more', 'pb', 'hpMin', 'atks', 'roll', 'die', 'loose', 'like', 'by', 'renew', 'keep', 'ctrl', 'add', 'hitAdd', 'dmgT', 'out', 'awake', 'mortal', 'hold', 'frail', 'each', 'less'])) {
        if (o.summon.each !== undefined && o.summon.each !== true)
            r.add(path + '.summon.each', 'только true');
        if (o.summon.less !== undefined)
            ctx.needSpell(r, path + '.summon.less', o.summon.less);
        const s = o.summon;
        if (s.kind !== undefined)
            oneOf(r, path + '.summon.kind', s.kind, D.SUMMON_KINDS, 'вид призванного');
        if (s.group !== undefined && !(typeof s.group === 'string' && s.group))
            r.add(path + '.summon.group', 'слово: одновременно один из группы');
        for (const t of s.as || [])
            oneOf(r, path + '.summon.as', t, D.CREATURE_TYPES, 'вид существа');
        for (const [i, m] of (s.more || []).entries()) {
            if (!shape(r, `${path}.summon.more[${i}]`, m, ['has', 'creature'], []))
                continue;
            for (const c of [].concat(m.creature))
                ctx.needCreature(r, `${path}.summon.more[${i}]`, c);
        }
        if (s.pb !== undefined && s.pb !== true)
            r.add(path + '.summon.pb', 'только true');
        if (s.die !== undefined && !(s.die === true && Array.isArray(s.creature) && o.roll === `1d${s.creature.length}`))
            r.add(path + '.summon.die', 'только true; creature — список, roll — одна кость с числом граней по списку');
        if (s.hpMin !== undefined)
            num(r, path + '.summon.hpMin', s.hpMin, ctx, { dice: false });
        if (s.atks !== undefined)
            num(r, path + '.summon.atks', s.atks, ctx, { dice: false });
        if (s.turn !== undefined)
            oneOf(r, path + '.summon.turn', s.turn, D.SUMMON_TURNS, 'как ходит призванный');
        if (s.order !== undefined)
            oneOf(r, path + '.summon.order', s.order, D.SUMMON_ORDERS, 'приказ');
        for (const c of Array.isArray(s.creature) ? s.creature : s.creature ? [s.creature] : [])
            ctx.needCreature(r, path + '.summon', c);
        if (!s.creature && !s.from && !s.by)
            r.add(path + '.summon', 'нужно creature, from или by');
        (s.by || []).forEach((row, i) => {
            if (!shape(r, `${path}.summon.by[${i}]`, row, ['creature', 'n'], ['min', 'on']))
                return;
            if (row.on !== undefined)
                num(r, `${path}.summon.by[${i}].on`, row.on, ctx, { dice: false });
            for (const c of [].concat(row.creature))
                ctx.needCreature(r, `${path}.summon.by[${i}]`, c);
            num(r, `${path}.summon.by[${i}].n`, row.n, ctx, { dice: false });
            if (row.min !== undefined && !isInt(row.min))
                r.add(`${path}.summon.by[${i}].min`, 'круг ячейки');
        });
        if (s.renew !== undefined)
            num(r, path + '.summon.renew', s.renew, ctx, { dice: false });
        if (s.keep !== undefined && s.keep !== true)
            r.add(path + '.summon.keep', 'только true');
        if (s.hold !== undefined && s.hold !== true)
            r.add(path + '.summon.hold', 'только true');
        if (s.frail !== undefined && s.frail !== true)
            r.add(path + '.summon.frail', 'только true');
        if (s.awake !== undefined && s.awake !== true)
            r.add(path + '.summon.awake', 'только true');
        if (s.mortal !== undefined && s.mortal !== true)
            r.add(path + '.summon.mortal', 'только true');
        if (s.out !== undefined && !['bonus', 'action'].includes(s.out))
            r.add(path + '.summon.out', "ждал 'bonus' или 'action'");
        if (s.add !== undefined)
            num(r, path + '.summon.add', s.add, ctx, { dice: false });
        if (s.dmgT !== undefined)
            oneOf(r, path + '.summon.dmgT', s.dmgT, D.DAMAGE, 'вид урона');
        if (s.hitAdd !== undefined)
            num(r, path + '.summon.hitAdd', s.hitAdd, ctx, { dice: false });
        if (s.ctrl !== undefined) {
            const okDur = (d) => typeof d === 'string' && /^\d+ (round|min|h|d)$/.test(d);
            if (!(okDur(s.ctrl) || (isObj(s.ctrl) && Object.entries(s.ctrl).every(([k, d]) => isInt(Number(k)) && okDur(d)))))
                r.add(path + '.summon.ctrl', "срок власти: '24 h' или {круг: срок}");
        }
        if (s.from && shape(r, path + '.summon.from', s.from, ['type'], ['cr', 'size', 'sub', 'alt'])) {
            if (s.from.alt !== undefined && s.from.alt !== true)
                r.add(path + '.summon.from.alt', 'только true: из второй версии');
            for (const t of [].concat(s.from.type))
                oneOf(r, path + '.summon.from.type', t, D.CREATURE_TYPES, 'вид существа');
            if (s.from.size !== undefined)
                oneOf(r, path + '.summon.from.size', s.from.size, D.SIZES, 'размер');
            if (s.from.cr !== undefined)
                num(r, path + '.summon.from.cr', s.from.cr, ctx);
        }
        for (const t of s.table || [])
            if (!(typeof t.cr === 'number' && isInt(t.n)))
                r.add(path + '.summon.table', 'строка таблицы: {cr, n}');
        if (s.roll !== undefined) {
            num(r, path + '.summon.roll', s.roll, ctx);
            if (!s.from || !s.table)
                r.add(path + '.summon.roll', 'бросок призыва — вместе с from и table');
            for (const t of s.table || [])
                if (!(isInt(t.lo) && isInt(t.hi) && t.lo <= t.hi))
                    r.add(path + '.summon.table', 'строка таблицы с броском: {lo, hi, cr, n}');
        }
        if (s.loose !== undefined && shape(r, path + '.summon.loose', s.loose, [], ['start', 'save', 'conc', 'cmd', 'stay'])) {
            const l = s.loose;
            for (const k of ['start', 'conc', 'cmd'])
                if (l[k] !== undefined && l[k] !== true)
                    r.add(`${path}.summon.loose.${k}`, 'только true');
            if (l.save !== undefined)
                oneOf(r, path + '.summon.loose.save', l.save, D.ABILITIES, 'характеристика');
            if (l.stay !== undefined && !(l.stay === 'left' || /^\S+ (round|min|h)$/.test(l.stay)))
                r.add(path + '.summon.loose.stay', "срок: 'left' или «1d6 round», «3d6 min»");
        }
        if (s.n === 'roll') {
            if (o.roll === undefined)
                r.add(path + '.summon.n', "'roll' — вместе с roll умения");
        }
        else if (s.n !== undefined)
            num(r, path + '.summon.n', s.n, ctx);
        if (s.mul !== undefined)
            num(r, path + '.summon.mul', s.mul, ctx);
        if (s.thp !== undefined)
            num(r, path + '.summon.thp', s.thp, ctx);
        if (s.hp !== undefined)
            num(r, path + '.summon.hp', s.hp, ctx, { dice: false });
        if (s.like !== undefined)
            ctx.needSpell(r, path + '.summon.like', s.like);
        tags(r, path + '.summon', s.tags);
    }
    if (o.form !== undefined && shape(r, path + '.form', o.form, ['kind', 'from', 'cr'], ['fly', 'swim', 'hours', 'thp', 'body', 'leave', 'more'])) {
        if (o.form.thp !== undefined && ![true, 'own', 'out'].includes(o.form.thp))
            r.add(path + '.form.thp', 'true, own или out');
        if (o.form.body !== undefined && shape(r, path + '.form.body', o.form.body, [], ['self', 'mind', 'voice', 'cast'])) {
            for (const k of ['self', 'mind'])
                if (o.form.body[k] !== undefined && typeof o.form.body[k] !== 'boolean')
                    r.add(`${path}.form.body.${k}`, 'да или нет');
            if (o.form.body.voice !== undefined)
                oneOf(r, path + '.form.body.voice', o.form.body.voice, ['yes', 'no', 'creature'], 'речь облика');
            if (o.form.body.cast !== undefined)
                oneOf(r, path + '.form.body.cast', o.form.body.cast, ['yes', 'no'], 'заклинания облика');
        }
        if (o.form.leave !== undefined)
            oneOf(r, path + '.form.leave', o.form.leave, ['action', 'bonus'], 'цена хода');
        if (o.form.more !== undefined && !(isInt(o.form.more) && o.form.more > 0 && typeof o.form.thp === 'string'))
            r.add(path + '.form.more', 'число больше 0, вместе с thp own или out');
        oneOf(r, path + '.form.kind', o.form.kind, ['wild', 'poly', 'shape', 'shapes', 'mask'], 'вид облика');
        if (shape(r, path + '.form.from', o.form.from, [], ['type', 'types', 'only', 'not', 'notSize', 'alt'])) {
            if (o.form.from.alt !== undefined && o.form.from.alt !== true)
                r.add(path + '.form.from.alt', 'только true: из второй версии');
            if (o.form.from.types !== undefined && !(Array.isArray(o.form.from.types) && o.form.from.types.length > 1))
                r.add(path + '.form.from.types', 'список из двух и больше видов');
            for (const t of o.form.from.types || [])
                oneOf(r, path + '.form.from.types', t, D.CREATURE_TYPES, 'вид существа');
            if (o.form.from.type !== undefined)
                oneOf(r, path + '.form.from.type', o.form.from.type, D.CREATURE_TYPES, 'вид существа');
            for (const t of o.form.from.notSize || [])
                oneOf(r, path + '.form.from.notSize', t, D.SIZES, 'размер');
            for (const t of o.form.from.not || [])
                oneOf(r, path + '.form.from.not', t, D.CREATURE_TYPES, 'вид существа');
            for (const c of o.form.from.only || [])
                ctx.needCreature(r, path + '.form.from.only', c);
        }
        for (const k of ['cr', 'fly', 'swim', 'hours'])
            if (o.form[k] !== undefined)
                num(r, `${path}.form.${k}`, o.form[k], ctx);
    }
    if (o.spell !== undefined)
        ctx.needSpell(r, path + '.spell', o.spell);
    if (o.cure !== undefined) {
        if (!Array.isArray(o.cure) || !o.cure.length)
            r.add(path + '.cure', 'ждал список состояний');
        else
            for (const id of o.cure)
                if (id !== 'disease')
                    oneOf(r, path + '.cure', id, D.CONDITIONS, 'состояние');
    }
    if (o.alter !== undefined)
        alters(r, path + '.alter', o.alter, ctx);
    if (o.hook !== undefined)
        oneOf(r, path + '.hook', o.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
}
const ACT_FIELDS = ['id', 'rides', 'endSpell', 'healHalf', 'part', 'noCrit', 'kin', 'kins', 'reload', 'thpBy', 'pick', 'pickMax', 'hitOne', 'onHit', 'reform', 'okOnly', 'share', 'revive', 'held', 'n', 'bare', 'as', 'spot', 'cost', 'when', 'at', 'pay', 'payAlt', 'ifOk', 'needs', 'joins', 'joinsAt', 'ride', 'use', 'if', 'sameFoe', 'afterAny', 'afterAct', 'afterBy', 'renews', 'ends', 'combo', 'advReroll', 'recharge', 'multi', 'till', 'tags', 'fx', 'note', 'ab', 'dc', 'next', 'after', 'swap', 'scroll', 'store', 'grant', 'then', 'check', 'crit', 'healMin', 'exh', 'turnOnce', 'table', 'noConc', 'spellDur', 'formKind', 'way', 'nat', 'to', 'drainT', 'set', 'double', 'anyRoll', 'kinds', 'upTo', 'critAt', 'back', 'less', 'regain', 'swapPrep', 'slotBack', 'from', 'give', 'drain', 'first', 'redo', 'twice', 'instead', 'within', 'recolor', 'thpOwn', 'cureOne', 'hurts', 'reway', 'bearer', 'asHit', 'thpSwap', 'face', 'typeBy', 'unexh', ...DO_FIELDS, ...ATK_ROW_FIELDS, 'auto', 'restHd', 'takes', 'nock', 'rollAdv', 'usedOf', 'worn', 'sure', 'help', 'thpPlus', 'trial', 'fixed'];
export const GRANT_ONLY = ['unarmed', 'weapon', 'melee', 'melee-weapon', 'melee-held', 'ranged-weapon', 'thrown', 'monk', 'same', 'weapon-prof'];
function act(r, path, a, ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    if (!shape(r, path, a, ['id', 'cost'], ACT_FIELDS))
        return;
    if (a.held !== undefined && (!Array.isArray(a.held) || !a.held.length || !String(a.atk).endsWith('-weapon')))
        r.add(path + '.held', 'список оружия, только у умения-атаки оружием');
    for (const id of Array.isArray(a.held) ? a.held : [])
        ctx.needItem(r, path + '.held', id, 'weapon');
    if ((a.hook === 'regain') !== !!a.regain)
        r.add(path + '.regain', "только вместе с hook 'regain': какой запас возвращается");
    if (a.regain && (typeof a.regain.res !== 'string' || Object.keys(a.regain).some((k) => !['res', 'n'].includes(k))))
        r.add(path + '.regain', '{res, n}');
    if (a.noCrit !== undefined && !(a.noCrit === true && a.hook === 'relentless'))
        r.add(path + '.noCrit', "true, только у hook 'relentless'");
    if ((a.hook === 'kin') !== !!a.kins)
        r.add(path + '.kins', "только вместе с hook 'kin': какой бывает вещь");
    if (a.kins && (typeof a.kins.ask !== 'string' || typeof a.kins.n !== 'string' || !isObj(a.kins.from) || Object.keys(a.kins.from).length < 2))
        r.add(path + '.kins', '{n, ask, from: {вид: имя}}, видов не меньше двух');
    if (a.kin !== undefined && typeof a.kin !== 'string')
        r.add(path + '.kin', 'вид вещи, строкой');
    if ((a.hook === 'give') !== !!a.give)
        r.add(path + '.give', "только вместе с hook 'give': что вещь делает");
    if (a.give) {
        if (!Array.isArray(a.give.from) || !a.give.from.length || Object.keys(a.give).some((k) => !['from', 'n', 'ask', 'onto', 'same', 'by'].includes(k)) || ![undefined, true].includes(a.give.same) || ![undefined, true, 'two-handed'].includes(a.give.onto))
            r.add(path + '.give', "{from: [id вещей], n, ask, onto: true | 'two-handed'}");
        else if (a.give.n !== undefined && !(isInt(a.give.n) && a.give.n > 0) && !/^\d*d\d+$/.test(String(a.give.n)))
            r.add(path + '.give.n', "сколько штук: целое от 1 или кость вида '1d4'");
        else if (a.give.by !== undefined && !(isObj(a.give.by) && Object.values(a.give.by).every((l) => Array.isArray(l) && l.every((id) => a.give.from.includes(id))) && a.give.from.every((id) => Object.values(a.give.by).flat().includes(id))))
            r.add(path + '.give.by', '{инструмент: [вещи из from]}, каждая вещь названа');
        if (isObj(a.give.by))
            for (const t of Object.keys(a.give.by))
                ctx.needItem(r, path + '.give.by', t, 'tool');
        if (Array.isArray(a.give.from))
            for (const id of a.give.from)
                ctx.later(() => { if (!ctx.rules.items.get(id))
                    r.add(path + '.give.from', `вещи «${id}» нет`); });
    }
    if (a.pickMax !== undefined)
        num(r, path + '.pickMax', a.pickMax, ctx);
    if ((a.hook === 'pick-spell') !== !!a.pick)
        r.add(path + '.pick', "только вместе с hook 'pick-spell': какой выбор делает умение");
    if (a.pick)
        ctx.later(() => { var _a; if (((_a = ctx.rules.choices.get(a.pick)) === null || _a === void 0 ? void 0 : _a.c.swap) !== 'act')
            r.add(path + '.pick', `выбора «${a.pick}» со swap 'act' нет`); });
    if (a.nock !== undefined && a.nock !== true)
        r.add(path + '.nock', 'true: боеприпас ложится на тетиву, следующая атака своего не тратит');
    if ((a.hook === 'reload') !== !!a.reload)
        r.add(path + '.reload', "только вместе с hook 'reload': чем заряжают");
    if (a.reload && shape(r, path + '.reload', a.reload, ['from'], ['full'])) {
        ctx.needItem(r, path + '.reload.from', a.reload.from, 'ammo');
        if (a.reload.full !== undefined && a.reload.full !== true)
            r.add(path + '.reload.full', 'true: одна штука наполняет весь магазин');
    }
    if (a.from !== undefined && a.from !== 'next-turn')
        r.add(path + '.from', "только 'next-turn'");
    if (a.slotBack !== undefined && a.hook !== 'recover-slots')
        r.add(path + '.slotBack', "только вместе с hook 'recover-slots'");
    if (a.slotBack && shape(r, path + '.slotBack', a.slotBack, ['n', 'top'], [])) {
        if (!(isInt(a.slotBack.n) && a.slotBack.n > 0))
            r.add(path + '.slotBack.n', 'сколько ячеек: целое больше 0');
        num(r, path + '.slotBack.top', a.slotBack.top, ctx, { dice: false });
    }
    if ((a.hook === 'swap-prep') !== !!a.swapPrep)
        r.add(path + '.swapPrep', "только вместе с hook 'swap-prep'");
    if (a.swapPrep && (typeof a.swapPrep.cls !== 'string' || (a.swapPrep.school !== undefined && !(a.swapPrep.school in D.SCHOOLS))))
        r.add(path + '.swapPrep', '{cls, school}');
    if (a.rides !== undefined && !(typeof a.rides === 'string' && a.cost === 'auto' && a.eff))
        r.add(path + '.rides', 'id умения, вместе с которым эффект ложится сам; нужны cost: auto и eff');
    if (a.drain !== undefined && a.drain !== 'last' && a.drain !== 'last-half' && a.drain !== 'last-quarter' && !(['all', 'half'].includes(a.drain) && a.dmg && !a.save))
        r.add(path + '.drain', "'last', 'last-half', 'last-quarter' или 'all' и 'half' вместе с dmg и без спасброска");
    if (a.back !== undefined && !(a.hook === 'void-dmg' && ['half', 'all'].includes(a.back)))
        r.add(path + '.back', "только при hook 'void-dmg': 'half' или 'all'");
    if (a.less !== undefined && !(typeof a.less === 'string' && a.less && (a.less !== 'roll' || a.roll !== undefined) && a.when !== undefined))
        r.add(path + '.less', "'roll' (тогда нужен roll), 'all' или формула, и вместе с when");
    if (a.spot !== undefined && !Object.hasOwn(D.SPOTS, a.spot))
        r.add(path + '.spot', "'bar' (на «Бое» его открывает полоса), 'door' (плитка-дверь своего окна) или 'window' (только в своём окне)");
    if (a.part !== undefined && !(a.part === 'weapon' && String(a.atk).endsWith('-weapon')))
        r.add(path + '.part', "только 'weapon' у умения-атаки оружием: оружие модели доспеха");
    if (a.fixed !== undefined && !(a.fixed === true && a.dmg))
        r.add(path + '.fixed', 'только true, у умения с уроном');
    if (a.double !== undefined && !(a.double === true && a.save && a.cost === 'auto'))
        r.add(path + '.double', 'только true: само после попадания, со спасброском цели');
    if (a.turnOnce !== undefined && !(typeof a.turnOnce === 'string' && a.turnOnce))
        r.add(path + '.turnOnce', 'имя счёта «раз в ход»');
    if (a.unexh !== undefined && a.unexh !== 1)
        r.add(path + '.unexh', 'только 1: истощение на ступень меньше');
    if (a.exh !== undefined && !(isInt(a.exh) && a.exh > 0 && a.exh < 6))
        r.add(path + '.exh', 'целое 1–5');
    if (a.thpPlus !== undefined) {
        if (a.hook !== 'roll-temp')
            r.add(path + '.thpPlus', "только при hook 'roll-temp'");
        num(r, path + '.thpPlus', a.thpPlus, ctx);
    }
    if (a.endSpell !== undefined && a.endSpell !== true)
        r.add(`${path}.endSpell`, 'только true');
    if (a.healHalf !== undefined && !(a.healHalf === true && a.heal !== undefined))
        r.add(`${path}.healHalf`, 'только true, вместе с heal');
    if (a.healMin !== undefined && !(Number.isInteger(a.healMin) && a.heal !== undefined))
        r.add(`${path}.healMin`, 'целое, только вместе с heal');
    if (a.check !== undefined && shape(r, path + '.check', a.check, ['skill'], ['vs', 'adv', 'dc', 'act'])) {
        if (a.check.act !== undefined && !/^[a-z-]+$/.test(a.check.act))
            r.add(path + '.check.act', 'id общего действия');
        for (const k of ['skill', 'vs']) {
            if (a.check[k] === undefined)
                continue;
            const ids = [].concat(a.check[k]);
            if (!ids.length)
                r.add(`${path}.check.${k}`, 'хотя бы один навык');
            for (const id of ids)
                oneOf(r, `${path}.check.${k}`, id, [...Object.keys(D.SKILLS), ...D.ABILITIES, ...(k === 'skill' ? ['cast'] : [])], 'навык или характеристика');
        }
        if (a.check.adv !== undefined && a.check.adv !== true)
            r.add(path + '.check.adv', 'только true');
        if (a.check.dc !== undefined && !(isInt(a.check.dc) && a.check.dc > 0))
            r.add(path + '.check.dc', 'Сл: целое больше 0');
        if (a.check.dc !== undefined && a.check.vs !== undefined)
            r.add(path + '.check', 'либо Сл, либо проверка цели');
    }
    if (a.grant !== undefined && shape(r, path + '.grant', a.grant, ['n', 'only'], ['adv', 'dmg', 'plus', 'part', 'noMod'])) {
        if (!((isInt(a.grant.n) && a.grant.n > 0) || a.grant.n === 'n'))
            r.add(path + '.grant.n', 'сколько атак: целое больше 0 или n (решает игрок)');
        if (a.grant.noMod !== undefined && a.grant.noMod !== true)
            r.add(path + '.grant.noMod', 'только true: к урону этой атаки модификатор характеристики не прибавляют');
        if (String(a.grant.only).startsWith('with:'))
            for (const id of a.grant.only.slice(5).split('|'))
                ctx.needItem(r, path + '.grant.only', id, 'weapon');
        else
            oneOf(r, path + '.grant.only', a.grant.only, GRANT_ONLY, 'какими атаками');
        if (a.grant.plus !== undefined && (a.grant.plus !== true || !isInt(a.grant.n)))
            r.add(path + '.grant.plus', 'только true и с числом атак');
        if (a.grant.part !== undefined && a.grant.part !== true)
            r.add(path + '.grant.part', 'только true: этот удар — часть действия «Атака»');
        if (a.grant.adv !== undefined && a.grant.adv !== true)
            r.add(path + '.grant.adv', 'только true');
        if (a.grant.dmg !== undefined)
            doPart(r, path + '.grant', { dmg: a.grant.dmg }, ctx);
    }
    if (a.first !== undefined && !['free', 'only', 'cast'].includes(a.first))
        r.add(path + '.first', "'free', 'only' или 'cast'");
    if (a.takes !== undefined && shape(r, path + '.takes', a.takes, [], ['flat', 'ask', 't', 'half'])) {
        for (const k of ['flat', 'ask'])
            if (a.takes[k] !== undefined && a.takes[k] !== true)
                r.add(`${path}.takes.${k}`, 'только true');
        if (a.takes.t !== undefined)
            oneOf(r, path + '.takes.t', a.takes.t, D.DAMAGE, 'вид урона');
        if (a.takes.half !== undefined)
            num(r, path + '.takes.half', a.takes.half, ctx);
    }
    if (a.hurts !== undefined && shape(r, path + '.hurts', a.hurts, ['d', 't'], ['half', 'flat'])) {
        if (a.hurts.flat !== undefined && a.hurts.flat !== true)
            r.add(path + '.hurts.flat', 'только true: сопротивление и иммунитет не помогают');
        if (a.hurts.half !== undefined && a.hurts.half !== true)
            r.add(path + '.hurts.half', 'только true: спасбросок удался, урона вдвое меньше');
        num(r, path + '.hurts.d', a.hurts.d, ctx);
        oneOf(r, path + '.hurts.t', a.hurts.t, D.DAMAGE, 'вид урона');
    }
    if (a.reway !== undefined && a.reway !== true)
        r.add(path + '.reway', 'только true');
    if (a.reform !== undefined && a.reform !== true)
        r.add(path + '.reform', 'только true');
    if (a.revive !== undefined && !(typeof a.revive === 'string' && ((_a = a.eff) === null || _a === void 0 ? void 0 : _a.dur)))
        r.add(path + '.revive', 'id умения, чьего погибшего призванного возвращают: вместе с eff.dur, через сколько он встаёт');
    if (a.revive !== undefined)
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(a.revive)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.summon))
            r.add(path + '.revive', `умения призыва «${a.revive}» нет`); });
    if (a.share !== undefined && !(typeof a.share === 'string' && a.roll && ((_b = a.eff) === null || _b === void 0 ? void 0 : _b.mods)))
        r.add(path + '.share', 'id заклинания, чьему призванному отдают хиты: вместе с roll и eff.mods');
    if (a.okOnly !== undefined && !(a.okOnly === true && a.when === 'half-save' && a.cost === 'auto'))
        r.add(path + '.okOnly', "только true, при when 'half-save' и cost 'auto'");
    if (a.bearer !== undefined && a.bearer !== true && a.bearer !== 'also')
        r.add(path + '.bearer', "true или 'also'");
    if (a.redo !== undefined && shape(r, path + '.redo', a.redo, ['act'], ['pick'])) {
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(a.redo.act)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff))
            r.add(path + '.redo', `умения с эффектом «${a.redo.act}» нет`); });
        if (a.redo.pick !== undefined && a.redo.pick !== true)
            r.add(path + '.redo.pick', 'только true');
    }
    if (a.twice !== undefined) {
        if (!((_c = a.eff) === null || _c === void 0 ? void 0 : _c.rows))
            r.add(path + '.twice', 'только у умения с таблицей (eff.rows)');
        ctx.later(() => { if (!ctx.rules.features.get(a.twice))
            r.add(path + '.twice', `умения «${a.twice}» нет`); });
    }
    if (a.instead !== undefined && !(a.instead === 'attack' && ['action', 'bonus'].includes(a.cost)))
        r.add(path + '.instead', "только 'attack' при cost 'action' или 'bonus'");
    if (a.asHit !== undefined && !(a.asHit === true && a.dmg && /\bwith:/.test(String(a.if))))
        r.add(path + '.asHit', 'только true, вместе с dmg и условием with:');
    for (const k of ['auto', 'restHd'])
        if (a[k] !== undefined && !(a[k] === true && (a.heal !== undefined || a.thp !== undefined) && [].concat((_d = a.when) !== null && _d !== void 0 ? _d : []).some((w) => String(w).startsWith('rest-'))))
            r.add(`${path}.${k}`, 'только true, у хитов и вместе с when: rest-short или rest-long');
    if (a.thpSwap !== undefined && !(a.thpSwap === true && a.thp !== undefined))
        r.add(path + '.thpSwap', 'только true и вместе с thp');
    if (a.kinds !== undefined && !(Array.isArray(a.kinds) && a.kinds.length && a.kinds.every((k) => ['attack', 'check', 'skill', 'save', 'init'].includes(k) || k in D.SKILLS)))
        r.add(path + '.kinds', 'attack, check, skill, save, init или навыки');
    if (a.within !== undefined && shape(r, path + '.within', a.within, ['by'], ['at', 'take'])) {
        if (a.within.at !== undefined && !(isInt(a.within.at) && a.within.at >= 1 && a.within.at <= 20))
            r.add(path + '.within.at', 'уровень 1–20');
        if (a.within.take !== undefined)
            num(r, path + '.within.take', a.within.take, ctx);
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(a.within.by)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.grant))
            r.add(path + '.within.by', `умения с оплаченными ударами (grant) «${a.within.by}» нет`); });
    }
    if (a.cureOne !== undefined && !([true, 'all'].includes(a.cureOne) && a.cure))
        r.add(path + '.cureOne', "true или 'all' (истощение целиком) и вместе с cure");
    if (a.sameFoe !== undefined && !(['use', 'save', 'ever'].includes(a.sameFoe) && a.save))
        r.add(path + '.sameFoe', "'use', 'save' или 'ever' вместе с save");
    if (a.renews !== undefined && a.renews !== true)
        r.add(path + '.renews', 'только true, у действия эффекта');
    if (a.ends !== undefined)
        ctx.later(() => { var _a, _b, _c; for (const id of [].concat(a.ends))
            if (!((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) && !((_c = ctx.rules.spells.get(id)) === null || _c === void 0 ? void 0 : _c.eff))
                r.add(path + '.ends', `умения с эффектом «${id}» нет`); });
    if (a.face !== undefined && !(isInt(a.face) && a.face >= 2 && a.face <= 20 && ['crit', 'my-hit'].includes(a.when)))
        r.add(path + '.face', "что выпало на к20 атаки: 2–20, вместе с when 'crit' или 'my-hit'");
    if (a.typeBy !== undefined)
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(a.typeBy)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) || !(a.dmg || []).some((d) => Array.isArray(d.t)))
            r.add(path + '.typeBy', 'кнопка с эффектом, где выбран вид урона, а у самого умения виды списком'); });
    if (a.afterAct !== undefined && a.afterAct !== 'meta' && !(['attack', 'spell', 'cantrip', 'dash', 'ki'].includes(a.afterAct) && a.cost === 'bonus') && !(['attack', 'attack-unarmed'].includes(a.afterAct) && a.cost === 'free' && (a.grant || a.eff)) && !(a.afterAct === 'attack-magic' && ['free', 'bonus'].includes(a.cost)) && !(a.afterAct === 'help' && a.cost === 'free'))
        r.add(path + '.afterAct', "'attack', 'spell', 'cantrip', 'dash' или 'ki' у бонусного действия, 'attack' или 'attack-unarmed' у бесплатного с grant (ещё один удар в действии «Атака») или с eff, 'attack-magic' у бесплатного или бонусного, 'help' у бесплатного, 'meta' у любого");
    if (a.afterBy !== undefined && shape(r, path + '.afterBy', a.afterBy, ['if', 'n'], ['all'])) {
        if (a.afterAct !== 'attack')
            r.add(path + '.afterBy', "только вместе с afterAct 'attack'");
        for (const w of [].concat(a.afterBy.if))
            cond(r, path + '.afterBy.if', w, ctx);
        if (a.afterBy.all !== undefined && a.afterBy.all !== true)
            r.add(path + '.afterBy.all', 'только true');
    }
    if (a.afterAny !== undefined && !(isInt(a.afterAny) && a.afterAny >= 1 && a.afterAny <= 20 && a.afterAct === 'cantrip'))
        r.add(path + '.afterAny', "уровень 1–20 вместе с afterAct 'cantrip'");
    if (a.thpBy !== undefined) {
        if (typeof a.thpBy !== 'string')
            r.add(path + '.thpBy', 'умение, которое добавляет временные хиты');
        if (a.thp === undefined)
            r.add(path + '.thpBy', 'только вместе с thp');
    }
    if (a.thpOwn !== undefined && !(a.thpOwn === true && a.thp !== undefined))
        r.add(path + '.thpOwn', 'только true и вместе с thp');
    if (a.recolor !== undefined) {
        oneOf(r, path + '.recolor', a.recolor, D.DAMAGE, 'вид урона');
        if (a.when !== 'my-hit')
            r.add(path + '.recolor', "только при when 'my-hit'");
    }
    if (a.then !== undefined) {
        if (!(typeof a.then === 'string' && ID.test(a.then)))
            r.add(path + '.then', 'id умения-атаки');
        else
            ctx.later(() => { var _a; const t = (_a = ctx.rules.acts.get(a.then)) === null || _a === void 0 ? void 0 : _a.a; if (!(t === null || t === void 0 ? void 0 : t.atk))
                r.add(path + '.then', `умения-атаки «${a.then}» нет`); });
    }
    if (ATK_ROW_FIELDS.some((k) => a[k] !== undefined)) {
        if (!a.atk)
            r.add(path, 'props, rng, follows, moreAtk, magic — только у умения-атаки (atk)');
        for (const p of a.props || [])
            oneOf(r, path + '.props', p, D.WEAPON_PROPS, 'свойство оружия');
        if (a.props !== undefined && !Array.isArray(a.props))
            r.add(path + '.props', 'список свойств');
        if (a.rng !== undefined && !(Array.isArray(a.rng) && a.rng.length === 2 && isInt(a.rng[0]) && isInt(a.rng[1]) && a.rng[0] > 0 && a.rng[0] <= a.rng[1]))
            r.add(path + '.rng', '[нормальная, максимальная]');
        if (a.follows !== undefined && !(typeof a.follows === 'string' && ID.test(a.follows)))
            r.add(path + '.follows', 'id умения-атаки');
        if (a.moreAtk !== undefined && !(isInt(a.moreAtk) && a.moreAtk > 0))
            r.add(path + '.moreAtk', 'целое больше 0');
        if (a.magic !== undefined && a.magic !== true)
            r.add(path + '.magic', 'только true');
    }
    if (a.ab !== undefined && !a.spell && !a.store)
        r.add(path + '.ab', 'ab у действия — только вместе со spell или store');
    for (const x of a.ab === undefined ? [] : [a.ab].flat().flatMap((v) => ctx.expand(r, path + '.ab', v)))
        oneOf(r, path + '.ab', x, D.ABILITIES, 'характеристика');
    if (a.help !== undefined && a.help !== true)
        r.add(path + '.help', 'только true');
    if (a.to !== undefined && !(isInt(a.to) && a.to >= 1 && a.to <= 20 && ['roll-twenty', 'low-roll', 'reroll-fail'].includes(a.hook)))
        r.add(path + '.to', 'чем станет выпавшее на к20 вместе с roll-twenty или на костях урона вместе с low-roll');
    if (a.hook === 'low-roll' && a.to === undefined)
        r.add(path + '.to', 'с low-roll — число, ниже которого кость не бывает');
    if (a.drainT !== undefined)
        oneOf(r, path + '.drainT', a.drainT, D.DAMAGE, 'вид урона');
    if (a.nat !== undefined && !(isInt(a.nat) && a.nat >= 1 && a.nat <= 20))
        r.add(path + '.nat', 'что выпало на к20');
    if (a.way !== undefined && !ID.test(a.way))
        r.add(path + '.way', 'id варианта (eff.pick), с которым есть эта кнопка');
    if (a.formKind !== undefined && (!a.spell || !['wild', 'poly', 'shapes', 'shape', 'mask'].includes(a.formKind)))
        r.add(path + '.formKind', 'вид облика вместе со spell');
    if (a.noConc !== undefined && (a.noConc !== true || !a.spell))
        r.add(path + '.noConc', 'true, только вместе со spell');
    if (a.sure !== undefined && (a.sure !== true || !a.spell))
        r.add(path + '.sure', 'true, только вместе со spell');
    if (a.set !== undefined && shape(r, path + '.set', a.set, [], ['creature', 'way'])) {
        if (!a.spell)
            r.add(path + '.set', 'только вместе со spell');
        if (a.set.creature !== undefined)
            ctx.needCreature(r, path + '.set', a.set.creature);
        if (a.set.way !== undefined && !ID.test(a.set.way))
            r.add(path + '.set.way', 'id варианта заклинания');
    }
    if (a.spellDur !== undefined && (!a.spell || typeof a.spellDur !== 'string' || !a.spellDur))
        r.add(path + '.spellDur', 'длительность строкой, только вместе со spell');
    if (a.dc !== undefined && (!(a.spell || a.store) || !(isInt(a.dc) && a.dc >= 1)))
        r.add(path + '.dc', 'Сл числом — только вместе со spell или store');
    if (!ID.test(a.id))
        r.add(path + '.id', `id «${a.id}» не по форме`);
    time(r, path + '.cost', a.cost);
    if (a.cost === 'reaction' && a.when === undefined)
        r.add(path, 'у реакции должно быть when: на что она');
    if (a.when !== undefined)
        trigger(r, path + '.when', a.when);
    if (a.till !== undefined && !(isInt(a.till) && a.till >= 1 && a.till < 20 && a.till >= ((_e = a.at) !== null && _e !== void 0 ? _e : 1)))
        r.add(path + '.till', 'последний уровень умения: 1–19, не раньше at');
    if (a.at !== undefined && !(isInt(a.at) && a.at >= 1 && a.at <= 20))
        r.add(path + '.at', 'уровень 1–20');
    if (a.as !== undefined && (!ID.test(String(a.as)) || a.as === a.id))
        r.add(path + '.as', 'id умения, которое делает то же самое за другую цену хода');
    if (a.pay !== undefined)
        costs(r, path + '.pay', a.pay, ctx);
    if (a.payAlt !== undefined)
        costs(r, path + '.payAlt', a.payAlt, ctx);
    if (a.use !== undefined)
        uses(r, path + '.use', a.use, ctx);
    if (((_f = a.use) === null || _f === void 0 ? void 0 : _f.hit) !== undefined && a.roll === undefined)
        r.add(path + '.use.hit', 'нужен бросок roll');
    const ahead = a.use && ((_g = a.eff) === null || _g === void 0 ? void 0 : _g.dur) === 'inst' && !a.hook;
    if (a.ifOk !== undefined && !(a.ifOk === true && ((a.hook === 'add-to-roll' && a.pay) || (a.hook === 'reroll-fail' && a.use) || ahead)))
        r.add(path + '.ifOk', "только true, при hook 'add-to-roll' с pay, 'reroll-fail' с use или у эффекта «до следующего броска» с use");
    if (a.trial !== undefined && shape(r, path + '.trial', a.trial, ['ab', 'dc'], ['end'])) {
        if (!D.ABILITIES.includes(a.trial.ab))
            r.add(path + '.trial.ab', 'характеристика спасброска');
        num(r, path + '.trial.dc', a.trial.dc, ctx);
        if (a.trial.end !== undefined && a.trial.end !== true)
            r.add(path + '.trial.end', 'только true: успех заканчивает эффект, который дал эту кнопку');
        if (a.save)
            r.add(path + '.trial', 'спасбросок либо свой (trial), либо чужой (save)');
    }
    if (a.ride !== undefined && !(a.ride === true && a.dmg && a.eff))
        r.add(path + '.ride', 'только true, вместе с dmg и eff');
    if (a.needs !== undefined) {
        if (a.when !== 'my-hit')
            r.add(path + '.needs', "только при when 'my-hit'");
        ctx.later(() => { if (!ctx.rules.acts.get(a.needs))
            r.add(path + '.needs', `умения «${a.needs}» нет`); });
    }
    if (a.joinsAt !== undefined && !(a.joins && Number.isInteger(a.joinsAt)))
        r.add(path + '.joinsAt', 'уровень класса, только вместе с joins');
    if (a.joins !== undefined) {
        if (!Array.isArray(a.joins) || !a.joins.length || !['action', 'bonus'].includes(a.cost))
            r.add(path + '.joins', "список умений, только при cost 'action' или 'bonus'");
        else
            ctx.later(() => { for (const id of a.joins)
                if (!ctx.rules.acts.get(id))
                    r.add(path + '.joins', `умения «${id}» нет`); });
    }
    if (a.if !== undefined)
        cond(r, path + '.if', a.if, ctx);
    if (a.combo !== undefined && typeof a.combo !== 'boolean')
        r.add(path + '.combo', 'да/нет');
    if (a.recharge !== undefined && !(isInt(a.recharge) && a.recharge >= 2 && a.recharge <= 6))
        r.add(path + '.recharge', 'перезарядка: 2–6');
    if (a.rollAdv !== undefined && !(a.rollAdv === true && /^1d20\b/.test(String(a.roll))))
        r.add(path + '.rollAdv', 'только true и только у броска к20');
    if (a.usedOf !== undefined && !(typeof a.usedOf === 'string' && /\bused\b/.test(String(a.roll))))
        r.add(path + '.usedOf', 'id умения с use; в roll есть used');
    if (a.worn !== undefined && !([true, 'spent'].includes(a.worn) && a.spell))
        r.add(path + '.worn', "true или 'spent', только у заклинания вещи");
    if (a.table !== undefined) {
        const top = a.roll === '1d(die)' && a.pay ? ['', '12'] : /^1d(\d+)$/.exec(String((_h = a.roll) !== null && _h !== void 0 ? _h : ''));
        if (!top)
            r.add(path + '.table', 'таблица — только вместе с roll одной костью (1d100, 1d12…)');
        else if (!Array.isArray(a.table) || !a.table.length)
            r.add(path + '.table', 'ждал строки [от, до, что]');
        else {
            let next = 1;
            for (const [i, row] of a.table.entries()) {
                if (!Array.isArray(row) || row.length < 3 || row.length > 4 || !isInt(row[0]) || !isInt(row[1]) || typeof row[2] !== 'string' || !row[2] || (row.length === 4 && typeof row[3] !== 'string')) {
                    r.add(`${path}.table[${i}]`, 'строка [от, до, что] или [от, до, что, действие]');
                    return;
                }
                if (row[3])
                    ctx.later(() => { if (!ctx.rules.acts.get(row[3]))
                        r.add(`${path}.table[${i}]`, `действия «${row[3]}» нет`); });
                if (row[0] !== next || row[1] < row[0])
                    r.add(`${path}.table[${i}]`, `ждал строку от ${next}`);
                next = row[1] + 1;
            }
            if (next !== Number(top[1]) + 1)
                r.add(path + '.table', `таблица должна кончаться на ${top[1]}`);
        }
    }
    if (((_j = a.eff) === null || _j === void 0 ? void 0 : _j.rows) && !(a.table || []).every((x) => (a.eff.acts || []).some((y) => y.id === x[3])))
        r.add(path + '.eff.rows', 'у каждой строки table — действие из eff.acts');
    if (a.multi !== undefined) {
        for (const m of a.multi)
            if (shape(r, path + '.multi', m, ['a', 'n'], []))
                num(r, path + '.multi.n', m.n, ctx);
    }
    if (a.critAt !== undefined && !(isInt(a.critAt) && a.critAt > 1 && a.critAt < 20 && a.atk))
        r.add(path + '.critAt', 'крит с этого числа на к20: у атаки');
    for (const k of ['next', 'after', 'swap', 'crit'])
        if (a[k] !== undefined && a[k] !== true)
            r.add(`${path}.${k}`, 'только true');
    if (a.next && (!['auto', 'free'].includes(a.cost) || !['my-hit', 'miss'].includes(a.when)))
        r.add(path + '.next', "заряд next — cost 'auto' (сам) или 'free' (решает игрок) и when 'my-hit' или 'miss'");
    if (a.next && a.after)
        r.add(path, 'next и after вместе нельзя');
    if (a.store !== undefined) {
        const st = a.store;
        const lv = (v) => v === undefined || (isInt(v) && v >= 0 && v <= 9);
        if (!st || typeof st !== 'object' || !lv(st.max) || !lv(st.min) || !lv(st.lvl))
            r.add(path + '.store', 'заклинание в вещи: {max?, min?, lvl?} — круги 0–9');
        for (const k of ['check', 'keep', 'time', 'again', 'bySlot', 'long', 'act'])
            if ((st === null || st === void 0 ? void 0 : st[k]) !== undefined && st[k] !== true)
                r.add(`${path}.store.${k}`, 'только true');
        if ((st === null || st === void 0 ? void 0 : st.cls) !== undefined && !(Array.isArray(st.cls) && st.cls.length && st.cls.every((x) => typeof x === 'string')))
            r.add(path + '.store.cls', 'классы, из чьих списков заклинание');
        if ((st === null || st === void 0 ? void 0 : st.bySlot) && !(a.pay || []).some((p) => p.slot !== undefined))
            r.add(path + '.store.bySlot', 'накладывают ячейкой: нужен pay со slot');
        for (const k of Object.keys(st || {}))
            if (!['max', 'min', 'lvl', 'check', 'keep', 'time', 'cls', 'again', 'bySlot', 'long', 'act'].includes(k))
                r.add(path + '.store', `лишнее поле ${k}`);
    }
    if (a.scroll !== undefined) {
        if (!(isInt(a.scroll) && a.scroll >= 0 && a.scroll <= 9))
            r.add(path + '.scroll', 'круг свитка 0–9');
        if (!(a.pay || []).some((p) => p.item !== undefined))
            r.add(path + '.scroll', 'свиток платит штукой вещи: pay [{item: 1}]');
    }
    if (a.swap && !a.next)
        r.add(path + '.swap', 'swap — только у заряда next');
    if (a.upTo !== undefined && shape(r, path + '.upTo', a.upTo, ['n', 'ask'], ['of'])) {
        if (a.upTo.of !== undefined && !(Array.isArray(a.upTo.of) && a.upTo.of.length > 1 && a.upTo.of.every((x) => isInt(x) && x > 0) && Math.max(...a.upTo.of) === a.upTo.n))
            r.add(path + '.upTo.of', 'числа списком, наибольшее равно n');
        num(r, path + '.upTo.n', a.upTo.n, ctx);
        if (a.upTo.n === 0 || typeof a.upTo.ask !== 'string' || (a.roll !== 'n' && !/\bn\b/.test(String((_r = (_p = (_l = (_k = a.thp) !== null && _k !== void 0 ? _k : a.heal) !== null && _l !== void 0 ? _l : (_o = (_m = a.dmg) === null || _m === void 0 ? void 0 : _m[0]) === null || _o === void 0 ? void 0 : _o.d) !== null && _p !== void 0 ? _p : (_q = a.hurts) === null || _q === void 0 ? void 0 : _q.d) !== null && _r !== void 0 ? _r : ''))))
            r.add(path + '.upTo', "n — сколько можно назвать, ask — вопрос, и roll: 'n' или thp, heal, dmg, hurts от n");
    }
    tags(r, path, a.tags);
    doPart(r, path, a, ctx);
}
function actList(r, path, list, ctx) {
    if (!Array.isArray(list))
        return r.add(path, 'ждал список');
    list.forEach((a, i) => act(r, `${path}[${i}]`, a, ctx));
}
function grant(r, path, g, ctx) {
    if (!shape(r, path, g, ['id', 'how'], ['at', 'cls', 'ab', 'slot', 'use', 'payAlt', 'swap', 'if', 'alter', 'pact', 'ritual', 'slots', 'self', 'time', 'range', 'cr', 'ends', 'way', 'say', 'have']))
        return;
    if (g.way !== undefined)
        ctx.later(() => { var _a, _b, _c; if (!((_c = (_b = (_a = ctx.rules.spells.get(g.id)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.pick) === null || _c === void 0 ? void 0 : _c.some((x) => x.id === g.way)))
            r.add(path + '.way', `варианта «${g.way}» у заклинания нет`); });
    if (g.say !== undefined && (typeof g.say !== 'string' || !/[а-яё]/i.test(g.say) || g.say.endsWith('.')))
        r.add(path + '.say', 'слова по-русски, без точки в конце');
    if (g.cr !== undefined && !(typeof g.cr === 'number' && g.cr >= 0))
        r.add(path + '.cr', 'показатель опасности числом');
    if (g.ends !== undefined)
        ctx.later(() => { var _a, _b; if (!((_b = (_a = ctx.rules.acts.get(g.ends)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff))
            r.add(path + '.ends', `умения с эффектом «${g.ends}» нет`); });
    ctx.needSpell(r, path + '.id', g.id);
    if (g.time !== undefined)
        oneOf(r, path + '.time', g.time, D.TIMES, 'время');
    if (g.range !== undefined && !(isInt(g.range) && g.range > 0))
        r.add(path + '.range', 'футы числом');
    oneOf(r, path + '.how', g.how, ['known', 'prepared', 'innate', 'list', 'book'], 'как получено');
    if (g.at !== undefined && !(isInt(g.at) && g.at >= 1 && g.at <= 20))
        r.add(path + '.at', 'уровень 1–20');
    if (g.cls === 'own') {
        if (g.how !== 'prepared' || (g.if !== undefined && !/^own:[a-z0-9|-]+$/.test(g.if)))
            r.add(path + '.cls', "'own' — только у how 'prepared', а условие только own:…");
    }
    else if (g.cls !== undefined)
        oneOf(r, path + '.cls', g.cls, D.CLASS_IDS, 'класс');
    if (g.have !== undefined && !(g.have === 'slot' && g.cls === 'own'))
        r.add(path + '.have', "только 'slot' и вместе с cls 'own'");
    if (g.ab !== undefined)
        for (const a of ctx.expand(r, path + '.ab', g.ab))
            oneOf(r, path + '.ab', a, D.ABILITY_NAMES, 'характеристика');
    if (g.how === 'innate' && g.ab === undefined && g.cls === undefined)
        r.add(path, 'врождённому заклинанию нужна характеристика ab');
    if (g.slot !== undefined && !(isInt(g.slot) && g.slot >= 1 && g.slot <= 9))
        r.add(path + '.slot', 'круг 1–9');
    if (g.use !== undefined)
        uses(r, path + '.use', g.use, ctx);
    if (g.payAlt !== undefined)
        costs(r, path + '.payAlt', g.payAlt, ctx);
    if (g.ritual !== undefined && g.ritual !== true && g.ritual !== 'only')
        r.add(path + '.ritual', "true или 'only'");
    if (g.pact !== undefined && (g.pact !== true || g.use === undefined))
        r.add(path + '.pact', 'только true и вместе с use');
    if (g.slots !== undefined && (g.slots !== true || g.use === undefined))
        r.add(path + '.slots', 'только true и вместе с use');
    if (g.if !== undefined)
        cond(r, path + '.if', g.if, ctx);
    if (g.alter !== undefined)
        alters(r, path + '.alter', g.alter, ctx);
    if (g.swap !== undefined && g.how !== 'known' && g.how !== 'prepared')
        r.add(path + '.swap', 'заменять можно только известное или подготовленное заклинание');
    if (g.swap !== undefined && shape(r, path + '.swap', g.swap, [], ['schools', 'lists', 'with'])) {
        if (g.swap.with !== undefined)
            ctx.later(() => { if (!ctx.rules.choices.has(g.swap.with))
                r.add(path + '.swap.with', `выбора «${g.swap.with}» нет`); });
        for (const s of g.swap.schools || [])
            oneOf(r, path + '.swap.schools', s, D.SCHOOLS, 'школа');
        for (const s of g.swap.lists || [])
            oneOf(r, path + '.swap.lists', s, D.CLASS_IDS, 'список класса');
    }
}
function choice(r, path, c, ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    if ((c === null || c === void 0 ? void 0 : c.multi) !== undefined && !(isInt(c.multi) && c.multi >= 0 && isInt(c.count) && c.multi < c.count))
        r.add(path + '.multi', 'целое от 0, меньше count');
    if (!shape(r, path, c, ['id', 'from'], ['n', 'multi', 'count', 'total', 'each', 'swap', 'swapWith', 'swapFrom', 'opt', 'ab', 'abOr', 'use', 'how', 'slots', 'ritual', 'late', 'time', 'have', 'up', 'payAlt', 'alter']))
        return;
    if (c.time !== undefined) {
        oneOf(r, path + '.time', c.time, D.TIMES, 'время');
        if (((_a = c.from) === null || _a === void 0 ? void 0 : _a.spells) === undefined)
            r.add(path, 'time — только у выбора заклинаний');
    }
    if (c.late !== undefined && c.late !== true)
        r.add(path + '.late', 'только true');
    if (c.have !== undefined && !/^(skill|save|tool|lang|spell)\.[a-z-]+$/.test(c.have))
        r.add(path + '.have', "ждал 'skill.…', 'save.…', 'tool.…', 'lang.…' или 'spell.…'");
    if (c.n !== undefined && typeof c.n !== 'string')
        r.add(path + '.n', 'имя строкой');
    if (!ID.test(c.id))
        r.add(path + '.id', `id «${c.id}» не по форме`);
    if (c.count !== undefined) {
        if (isObj(c.count)) {
            for (const [lv, n] of Object.entries(c.count)) {
                if (!(isInt(Number(lv)) && Number(lv) >= 1 && Number(lv) <= 20) || !(isInt(n) && n > 0))
                    r.add(path + '.count', `«${lv}: ${n}» — уровень 1–20 и число больше 0`);
            }
        }
        else if (!(isInt(c.count) && c.count > 0))
            r.add(path + '.count', 'число больше 0 или {уровень: число}');
    }
    if (c.total !== undefined)
        formula(r, path + '.total', c.total, ctx);
    if ([c.count, c.total, c.each].filter((x) => x !== undefined).length > 1)
        r.add(path, 'count, total и each вместе нельзя');
    if (c.each !== undefined && c.each !== true)
        r.add(path + '.each', 'только true');
    if (c.swap !== undefined)
        for (const w of Array.isArray(c.swap) ? c.swap : [c.swap])
            oneOf(r, path + '.swap', w, SWAPS, 'когда можно заменить');
    if (c.swapWith !== undefined) {
        if (c.swap === undefined)
            r.add(path + '.swapWith', 'только вместе со swap');
        ctx.later(() => { if (!ctx.rules.choices.has(c.swapWith))
            r.add(path + '.swapWith', `выбора «${c.swapWith}» нет`); });
    }
    if (c.swapFrom !== undefined && !(c.swap !== undefined && isObj(c.swapFrom.spells) && ((_b = c.from) === null || _b === void 0 ? void 0 : _b.spells)))
        r.add(path + '.swapFrom', '{spells: …}, только вместе со swap у выбора заклинаний');
    if (c.opt !== undefined)
        oneOf(r, path + '.opt', c.opt, D.OPTIONAL, 'необязательное правило');
    if (c.ab !== undefined && !(c.abOr !== undefined && !ctx.rules.choices.has(String(c.ab).slice(1).split('.')[0])))
        for (const a of ctx.expand(r, path + '.ab', c.ab))
            oneOf(r, path + '.ab', a, D.ABILITY_NAMES, 'характеристика');
    if (c.abOr !== undefined) {
        oneOf(r, path + '.abOr', c.abOr, D.ABILITY_NAMES, 'характеристика');
        if (!String(c.ab).startsWith('$'))
            r.add(path + '.abOr', 'только вместе с ab-подстановкой');
    }
    if ((c.ab !== undefined && ((_c = c.from) === null || _c === void 0 ? void 0 : _c.grp) === undefined || c.use !== undefined) && ((_d = c.from) === null || _d === void 0 ? void 0 : _d.spells) === undefined)
        r.add(path, 'ab и use — только у выбора заклинаний');
    if (c.use !== undefined)
        uses(r, path + '.use', c.use, ctx);
    if (c.payAlt !== undefined) {
        costs(r, path + '.payAlt', c.payAlt, ctx);
        if (((_e = c.from) === null || _e === void 0 ? void 0 : _e.spells) === undefined)
            r.add(path, 'payAlt — только у выбора заклинаний');
    }
    if (c.alter !== undefined) {
        alters(r, path + '.alter', c.alter, ctx);
        if (((_f = c.from) === null || _f === void 0 ? void 0 : _f.spells) === undefined)
            r.add(path, 'alter — только у выбора заклинаний');
    }
    if (c.ritual !== undefined && !((c.ritual === 'only' || (c.ritual === true && c.how === 'prepared')) && ((_h = (_g = c.from) === null || _g === void 0 ? void 0 : _g.spells) === null || _h === void 0 ? void 0 : _h.ritual)))
        r.add(path + '.ritual', "'only' или true (вместе с how 'prepared') и только у выбора ритуалов");
    if (c.how !== undefined) {
        oneOf(r, path + '.how', c.how, ['book', 'prepared', 'innate'], 'что станет с выбранными заклинаниями');
        if (((_j = c.from) === null || _j === void 0 ? void 0 : _j.spells) === undefined)
            r.add(path, 'how — только у выбора заклинаний');
        if (c.how === 'book' && c.use !== undefined)
            r.add(path, 'в книгу записывают без use');
    }
    const f = c.from;
    if (!shape(r, path + '.from', f, [], ['opts', 'grp', 'only', 'onlyNot', 'skills', 'langs', 'tools', 'spells', 'asi', 'feats', 'dmg', 'creatures', 'set']))
        return;
    const kinds = ['opts', 'grp', 'skills', 'langs', 'tools', 'spells', 'asi', 'feats', 'dmg', 'creatures'].filter((k) => f[k] !== undefined);
    if (kinds.length !== 1)
        r.add(path + '.from', 'откуда выбирать: ровно одно поле');
    const p = path + '.from';
    if (f.set !== undefined) {
        if (((_k = f.feats) === null || _k === void 0 ? void 0 : _k.length) !== 1 || !isObj(f.set))
            r.add(p + '.set', 'только у выбора из одной черты: {id выбора: id варианта}');
        else
            ctx.later(() => {
                var _a, _b;
                for (const [id, o] of Object.entries(f.set)) {
                    const c1 = (((_a = ctx.rules.feats.get(f.feats[0])) === null || _a === void 0 ? void 0 : _a.choose) || []).find((x) => x.id === id);
                    if (!((_b = c1 === null || c1 === void 0 ? void 0 : c1.from.opts) === null || _b === void 0 ? void 0 : _b.some((x) => x.id === o)))
                        r.add(p + '.set', `у черты «${f.feats[0]}» нет выбора «${id}» с вариантом «${o}»`);
                }
            });
    }
    if (f.opts !== undefined) {
        if (!Array.isArray(f.opts) || f.opts.length < 2)
            r.add(p + '.opts', 'вариантов должно быть хотя бы два');
        else {
            const ids = new Set();
            f.opts.forEach((o, i) => {
                if (ids.has(o.id))
                    r.add(`${p}.opts[${i}]`, `вариант «${o.id}» повторяется`);
                ids.add(o.id);
                feature(r, `${p}.opts[${i}]`, o, ctx, { option: true });
            });
        }
    }
    if (f.grp !== undefined)
        ctx.later(() => {
            const g = ctx.rules.groups.get(f.grp);
            if (!(g === null || g === void 0 ? void 0 : g.length))
                r.add(p + '.grp', `группы вариантов «${f.grp}» нет в rules.options`);
            if (f.onlyNot !== undefined && !(f.only && f.onlyNot in D.CLASS_IDS))
                r.add(p + '.onlyNot', 'класс, которому список only не мешает');
            for (const o of f.only || [])
                if (!(g === null || g === void 0 ? void 0 : g.includes(o)))
                    r.add(p + '.only', `варианта «${o}» нет в группе «${f.grp}»`);
        });
    if (f.skills !== undefined && f.skills !== 'any')
        for (const s of f.skills)
            oneOf(r, p + '.skills', s, D.SKILLS, 'навык');
    if (f.langs !== undefined && f.langs !== 'any')
        for (const s of f.langs)
            oneOf(r, p + '.langs', s, D.LANGS, 'язык');
    if (f.tools !== undefined && !['any', 'artisan', 'gaming', 'music'].includes(f.tools))
        for (const t of f.tools)
            ctx.needItem(r, p + '.tools', t, 'tool');
    if (f.spells !== undefined && shape(r, p + '.spells', f.spells, [], ['lists', 'own', 'ids', 'also', 'lvl', 'school', 'ritual', 'atk', 'book', 'time'])) {
        if (f.spells.own !== undefined && !(f.spells.own === true && f.spells.lists))
            r.add(p + '.spells.own', 'только true, вместе с lists');
        if (f.spells.book !== undefined && f.spells.book !== true)
            r.add(p + '.spells.book', 'только true');
        if (f.spells.lists === undefined && f.spells.ids === undefined)
            r.add(p + '.spells', 'откуда заклинания: lists или ids');
        for (const l of f.spells.lists || [])
            oneOf(r, p + '.spells.lists', l, D.CLASS_IDS, 'список класса');
        for (const id of f.spells.ids || [])
            ctx.needSpell(r, p + '.spells.ids', id);
        for (const id of f.spells.also || [])
            ctx.needSpell(r, p + '.spells.also', id);
        if (f.spells.ritual !== undefined && f.spells.ritual !== true)
            r.add(p + '.spells.ritual', 'только true');
        if (f.spells.time !== undefined)
            oneOf(r, p + '.spells.time', f.spells.time, D.TIMES, 'время накладывания');
        if (f.spells.atk !== undefined && f.spells.atk !== true)
            r.add(p + '.spells.atk', 'только true');
        const lv = f.spells.lvl;
        if (lv !== undefined && lv !== 'slot' && lv !== 'slot+0' && !(Array.isArray(lv) && lv.every((x) => isInt(x) && x >= 0 && x <= 9)))
            r.add(p + '.spells.lvl', "круги списком [0], 'slot' или 'slot+0'");
        for (const s of f.spells.school || [])
            oneOf(r, p + '.spells.school', s, D.SCHOOLS, 'школа');
    }
    if (f.asi !== undefined && f.asi !== true)
        r.add(p + '.asi', 'только true');
    if (f.feats !== undefined) {
        if (f.feats !== 'any' && !(Array.isArray(f.feats) && f.feats.length))
            r.add(p + '.feats', "'any' или список черт");
        else if (Array.isArray(f.feats))
            ctx.later(() => {
                for (const id of f.feats)
                    if (!ctx.rules.feats.has(id))
                        r.add(p + '.feats', `черты «${id}» нет`);
            });
        if (((_l = c.count) !== null && _l !== void 0 ? _l : 1) !== 1 || c.total !== undefined || c.each !== undefined)
            r.add(path, 'черту выбирают по одной: count 1');
    }
    if (f.dmg !== undefined)
        for (const l of ctx.expandAny(r, p + '.dmg', f.dmg))
            for (const d of Array.isArray(l) ? l : [l])
                oneOf(r, p + '.dmg', d, D.DAMAGE, 'вид урона');
    if (f.creatures !== undefined && shape(r, p + '.creatures', f.creatures, ['type'], ['cr', 'alt'])) {
        oneOf(r, p + '.creatures.type', f.creatures.type, D.CREATURE_TYPES, 'вид существа');
        if (f.creatures.cr !== undefined)
            num(r, p + '.creatures.cr', f.creatures.cr, ctx);
    }
}
function prereq(r, path, p, ctx) {
    if (!shape(r, path, p, [], ['score', 'any', 'cast', 'race', 'sub', 'size', 'prof', 'lvl', 'has', 'bg', 'cls', 'spell', 'or', 'not']))
        return;
    if (p.not !== undefined)
        prereq(r, path + '.not', p.not, ctx);
    const scores = (s, at) => {
        if (!isObj(s))
            return r.add(at, 'ждал {характеристика: значение}');
        for (const [k, v] of Object.entries(s)) {
            oneOf(r, at, k, D.ABILITY_NAMES, 'характеристика');
            if (!(isInt(v) && v >= 1 && v <= 30))
                r.add(at, 'значение 1–30');
        }
    };
    if (p.score !== undefined)
        scores(p.score, path + '.score');
    for (const s of p.any || [])
        scores(s, path + '.any');
    if (p.cast !== undefined && p.cast !== true && p.cast !== 'class')
        r.add(path + '.cast', "true или 'class'");
    if (p.lvl !== undefined && !(isInt(p.lvl) && p.lvl >= 1 && p.lvl <= 20))
        r.add(path + '.lvl', 'уровень персонажа 1–20');
    for (const s of p.size || [])
        oneOf(r, path + '.size', s, D.SIZES, 'размер');
    for (const c of p.cls || [])
        oneOf(r, path + '.cls', c, D.CLASS_IDS, 'класс');
    for (const k of ['race', 'sub', 'has', 'bg', 'spell']) {
        if (p[k] !== undefined && !(Array.isArray(p[k]) && p[k].length && p[k].every((x) => typeof x === 'string' && ID.test(x))))
            r.add(`${path}.${k}`, 'ждал список id');
    }
    if (ctx)
        ctx.later(() => {
            for (const id of p.race || [])
                if (!ctx.rules.races.has(id))
                    r.add(path + '.race', `расы «${id}» нет`);
            for (const id of p.bg || [])
                if (!ctx.rules.backgrounds.has(id))
                    r.add(path + '.bg', `предыстории «${id}» нет`);
            for (const id of p.has || [])
                if (!ctx.rules.feats.has(id) && !ctx.rules.features.has(id))
                    r.add(path + '.has', `умения или черты «${id}» нет`);
            for (const id of p.spell || [])
                if (!ctx.rules.spells.has(id))
                    r.add(path + '.spell', `заклинания «${id}» нет`);
            for (const id of p.sub || []) {
                if (![...ctx.rules.races.values()].some((x) => (x.subs || []).some((s) => s.id === id)))
                    r.add(path + '.sub', `разновидности расы «${id}» нет`);
            }
        });
    if (p.or !== undefined) {
        if (!Array.isArray(p.or) || p.or.length < 2)
            r.add(path + '.or', 'хотя бы два варианта');
        else
            p.or.forEach((x, i) => prereq(r, `${path}.or[${i}]`, x, ctx));
    }
}
const BASE = ['id', 'n', 'en', 'book', 'page', 'srd', 'opt', 'tags', 'fx', 'note', 'archive', 'year', 'off', 'text'];
export const YEAR = /^\d{4}$/;
function words(r, path, t) {
    if (t === undefined || typeof t === 'function')
        return;
    if (shape(r, path + '.text', t, ['s'], ['f', 'about', 'g', 'up', 'hit', 'fail', 'ok']))
        for (const [k, v] of Object.entries(t))
            if (typeof v !== 'string' || !v.trim())
                r.add(`${path}.text.${k}`, 'слова строкой');
}
function base(r, path, o, want = {}) {
    if (typeof o.id !== 'string' || !ID.test(o.id))
        r.add(path, `id «${o.id}» не по форме (латиница через дефис)`);
    if (typeof o.n !== 'string' || !o.n.trim())
        r.add(path, 'нет имени n');
    if (o.en !== undefined && (typeof o.en !== 'string' || !o.en))
        r.add(path + '.en', 'имя по-английски строкой');
    if (want.book && o.book === undefined)
        r.add(path, 'нет книги book');
    if (o.book !== undefined)
        oneOf(r, path + '.book', o.book, D.BOOKS, 'книга');
    if (o.page !== undefined && !(isInt(o.page) && o.page > 0))
        r.add(path + '.page', 'страница числом');
    if (o.srd !== undefined && typeof o.srd !== 'boolean')
        r.add(path + '.srd', 'да/нет');
    if (o.archive !== undefined && (typeof o.archive !== 'string' || !o.archive.trim()))
        r.add(path + '.archive', 'причина, почему в архиве, словами');
    if (o.opt !== undefined)
        oneOf(r, path + '.opt', o.opt, D.OPTIONAL, 'необязательное правило');
    if (o.year !== undefined && !YEAR.test(o.year))
        r.add(path + '.year', 'год издания четырьмя цифрами');
    if (o.off !== undefined)
        oneOf(r, path + '.off', o.off, { new: 1, all: 1 }, 'решение стола');
    words(r, path, o.text);
    tags(r, path, o.tags);
    if (o.fx !== undefined && !ID.test(o.fx))
        r.add(path + '.fx', 'id эффекта');
}
const FEATURE_FIELDS = [...BASE, 'lvl', 'grp', 'wide', 'pre', 'mods', 'res', 'acts', 'spells', 'choose', 'modes', 'asi', 'steps', 'say', 'implies', 'hook', 'again', 'table', 'where', 'sole', 'rest', 'copies', 'lifts', 'cat', 'solo', 'brings'];
function feature(r, path, f, ctx, want = {}) {
    var _a, _b;
    if (!shape(r, path, f, ['id', 'n'], want.option ? [...FEATURE_FIELDS, 'data'] : FEATURE_FIELDS))
        return;
    base(r, path, f, { book: want.book });
    if (f.lvl !== undefined && !(isInt(f.lvl) && f.lvl >= 1 && f.lvl <= 20))
        r.add(path + '.lvl', 'уровень 1–20');
    if (f.grp !== undefined && !ID.test(f.grp))
        r.add(path + '.grp', 'группа латиницей');
    if (f.wide !== undefined && !(f.wide === true && f.grp))
        r.add(path + '.wide', 'только true, у варианта группы');
    if (f.sole !== undefined && !ID.test(f.sole))
        r.add(path + '.sole', 'общее имя умения латиницей');
    if (f.pre !== undefined)
        prereq(r, path + '.pre', f.pre, ctx);
    if (f.mods !== undefined)
        mods(r, path + '.mods', f.mods, ctx);
    if (f.res !== undefined) {
        f.res.forEach((x, i) => {
            const p = `${path}.res[${i}]`;
            if (!shape(r, p, x, ['id', 'n', 'max', 'on'], ['die', 'share', 'roll', 'gain']))
                return;
            if (x.gain !== undefined && x.gain !== true)
                r.add(p + '.gain', 'только true');
            if (x.share !== undefined && x.share !== true)
                r.add(p + '.share', 'только true');
            if (!ID.test(x.id))
                r.add(p + '.id', 'id не по форме');
            num(r, p + '.max', x.max, ctx, { dice: false });
            recharge(r, p + '.on', x.on);
            if (x.die !== undefined)
                num(r, p + '.die', x.die, ctx, { dice: false });
            if (x.roll !== undefined)
                num(r, p + '.roll', x.roll, ctx, { dice: true });
        });
    }
    if (f.acts !== undefined)
        actList(r, path + '.acts', f.acts, ctx);
    if (f.table !== undefined)
        table(r, path + '.table', f.table, ctx);
    if (f.spells !== undefined)
        f.spells.forEach((g, i) => grant(r, `${path}.spells[${i}]`, g, ctx));
    if (f.choose !== undefined)
        f.choose.forEach((c, i) => choice(r, `${path}.choose[${i}]`, c, ctx));
    if (f.modes !== undefined) {
        f.modes.forEach((m, i) => {
            const p = `${path}.modes[${i}]`;
            if (!shape(r, p, m, ['id', 'n', 'opts', 'set'], ['change']))
                return;
            if (!Array.isArray(m.opts) || m.opts.length < 2)
                r.add(p + '.opts', 'хотя бы два варианта');
            recharge(r, p + '.set', m.set);
            if (m.change !== undefined)
                act(r, p + '.change', m.change, ctx);
        });
    }
    if (f.solo !== undefined && !ID.test(f.solo))
        r.add(path + '.solo', 'общее имя черт латиницей');
    if (f.cat !== undefined)
        oneOf(r, path + '.cat', f.cat, D.FEAT_CATS, 'вид черты');
    if (f.asi !== undefined && shape(r, path + '.asi', f.asi, ['from', 'n'], ['flex', 'max', 'like'])) {
        if (f.asi.max !== undefined && f.asi.max !== 30)
            r.add(path + '.asi.max', 'только 30: эпический дар');
        for (const a of f.asi.from)
            oneOf(r, path + '.asi.from', a, D.ABILITY_NAMES, 'характеристика');
        if (f.asi.like !== undefined) {
            if (!isObj(f.asi.like) || !Object.keys(f.asi.like).length)
                r.add(path + '.asi.like', "ждал {id черты: 'con' или '$выбор.ab'}");
            else
                ctx.later(() => {
                    for (const [id, v] of Object.entries(f.asi.like)) {
                        if (!ctx.rules.feats.has(id))
                            r.add(path + '.asi.like', `черты «${id}» нет`);
                        for (const a of ctx.expand(r, path + '.asi.like', v))
                            if (!f.asi.from.includes(a))
                                r.add(path + '.asi.like', `«${a}» нет в from`);
                    }
                });
        }
    }
    if (f.steps !== undefined)
        f.steps.forEach((s, i) => mods(r, `${path}.steps[${i}]`, s, ctx));
    if (f.say !== undefined && shape(r, path + '.say', f.say, ['steps', 'rest'], [])) {
        if (!Array.isArray(f.say.steps) || f.say.steps.length !== ((_a = f.steps) === null || _a === void 0 ? void 0 : _a.length) || [...f.say.steps, f.say.rest].some((x) => typeof x !== 'string' || !x.trim()))
            r.add(path + '.say', 'слова на каждую ступень steps и строка rest');
    }
    for (const c of f.implies || [])
        oneOf(r, path + '.implies', c, D.CONDITIONS, 'состояние');
    if (f.hook !== undefined)
        oneOf(r, path + '.hook', f.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
    if (f.again !== undefined && f.again !== true)
        r.add(path + '.again', 'только true');
    if (f.brings !== undefined) {
        if (!Array.isArray(f.brings) || !f.brings.length)
            r.add(path + '.brings', 'ждал непустой список вариантов');
        else
            ctx.later(() => { for (const id of f.brings)
                if (!ctx.rules.options.has(id))
                    r.add(path + '.brings', `варианта «${id}» нет`); });
    }
    if (((_b = f.rest) === null || _b === void 0 ? void 0 : _b.all) !== undefined && f.rest.all !== true)
        r.add(path + '.rest.all', 'только true: сменить можно всё выбранное');
    if (f.rest !== undefined && shape(r, path + '.rest', f.rest, ['swap'], ['all']))
        ctx.later(() => { if (!ctx.rules.choices.has(f.rest.swap))
            r.add(path + '.rest.swap', `выбора «${f.rest.swap}» нет`); });
    if (f.lifts !== undefined) {
        if (!Array.isArray(f.lifts) || !f.lifts.length)
            r.add(path + '.lifts', 'ждал непустой список id');
        else
            ctx.later(() => { for (const id of f.lifts)
                if (!ctx.rules.features.has(id) && !ctx.rules.acts.has(id))
                    r.add(path + '.lifts', `умения «${id}» нет`); });
    }
    if (f.copies !== undefined && shape(r, path + '.copies', f.copies, ['key', 'lists', 'by'], ['ab'])) {
        oneOf(r, path + '.copies.by', f.copies.by, ['cls', 'lvl'], 'чей уровень');
        if (f.copies.lists !== 'any' && !(Array.isArray(f.copies.lists) && f.copies.lists.length))
            r.add(path + '.copies.lists', "'any' или список классов");
        if (f.copies.ab !== undefined)
            oneOf(r, path + '.copies.ab', f.copies.ab, D.ABILITY_NAMES, 'характеристика');
    }
    for (const w of f.where || [])
        oneOf(r, path + '.where', w, ['fight', 'talk', 'road'], 'где показывать');
    if (want.option && f.data !== undefined && !isObj(f.data))
        r.add(path + '.data', 'ждал запись');
}
class Ctx {
    constructor(rules) {
        this.rules = rules;
        this.cls = null;
        this.jobs = [];
    }
    later(fn) {
        this.jobs.push(fn);
    }
    expand(r, path, v) {
        var _a;
        if (typeof v !== 'string' || !v.includes('$'))
            return [v];
        let out = [v];
        for (const m of v.matchAll(PLACE)) {
            const [whole, cid, field] = m;
            const ch = this.rules.choices.get(cid);
            const feat = ch ? null : this.rules.feats.get(cid);
            if (!ch && !((feat === null || feat === void 0 ? void 0 : feat.asi) && !field)) {
                r.add(path, `в «${v}» выбора «${cid}» нет`);
                return [];
            }
            const from = ch ? ch.c.from || {} : {};
            const vals = [];
            if (feat) {
                if (feat.asi.n !== 1) {
                    r.add(path, `«${cid}» поднимает ${feat.asi.n} характеристики — подставить одну нельзя`);
                    return [];
                }
                vals.push(...feat.asi.from);
            }
            else if (from.opts) {
                const miss = [];
                for (const o of from.opts) {
                    const val = field ? (_a = o.data) === null || _a === void 0 ? void 0 : _a[field] : o.id;
                    if (val === undefined)
                        miss.push(o.id);
                    else
                        vals.push(val);
                }
                if (miss.length)
                    r.add(path, `у вариантов ${miss.join(', ')} выбора «${cid}» нет поля data.${field}`);
            }
            else if (Array.isArray(from.skills) && !field) {
                vals.push(...from.skills);
            }
            else if (from.dmg !== undefined && !field) {
                const lists = typeof from.dmg === 'string' ? this.expand(r, path, from.dmg) : [from.dmg];
                for (const l of lists)
                    for (const d of Array.isArray(l) ? l : [l])
                        if (!vals.includes(d))
                            vals.push(d);
            }
            else if (from.spells && !field) {
                const one = [...this.rules.spells.values()].find((x) => (from.spells.lvl || [x.lvl]).includes(x.lvl));
                if (one)
                    vals.push(one.id);
                else
                    return [];
            }
            else {
                r.add(path, `«${cid}» — подставлять можно только выбор с вариантами opts, навык, заклинание или вид урона`);
                return [];
            }
            const next = [];
            for (const s of out)
                for (const val of vals) {
                    if (s === whole)
                        next.push(val);
                    else if (typeof val === 'string' || typeof val === 'number')
                        next.push(String(s).replace(whole, String(val)));
                    else
                        r.add(path, `«${whole}» внутри строки, а в данных не строка`);
                }
            out = next;
        }
        return out;
    }
    expandAny(r, path, v) {
        return typeof v === 'string' && v.startsWith('$') ? this.expand(r, path, v) : [v];
    }
    useVar(r, path, name) {
        var _a;
        const col = /^col\.([a-z0-9_]+)$/.exec(name);
        if (col) {
            if (!this.cls)
                r.add(path, `«${name}» — колонка таблицы класса, а формула не в классе`);
            else if (!((_a = this.cls.cols) === null || _a === void 0 ? void 0 : _a[col[1]]))
                r.add(path, `у класса «${this.cls.id}» нет колонки «${col[1]}»`);
        }
        if (name === 'clvl' && !this.cls)
            r.add(path, '«clvl» — уровень класса, а формула не в классе');
        const lc = /^lvl\.([a-z0-9_]+)$/.exec(name);
        if (lc && !(lc[1] in D.CLASS_IDS))
            r.add(path, `класса «${lc[1]}» нет`);
        const x = /^x\.([a-z0-9_]+)$/.exec(name);
        if (x)
            this.later(() => { if (!this.rules.xvars.has(x[1]))
                r.add(path, `величину «x.${x[1]}» никто не задаёт (нужно изменение x.${x[1]})`); });
    }
    needSpell(r, path, id) {
        this.later(() => { if (!this.rules.spells.has(id))
            r.add(path, `заклинания «${id}» нет`); });
    }
    needCreature(r, path, id) {
        this.later(() => { if (!this.rules.creatures.has(id))
            r.add(path, `существа «${id}» нет`); });
    }
    needItem(r, path, id, cat) {
        this.later(() => {
            const it = this.rules.items.get(id);
            if (!it)
                r.add(path, `вещи «${id}» нет`);
            else if (cat && it.cat !== cat && it.was !== cat)
                r.add(path, `«${id}» — не ${cat}, а ${it.cat}`);
        });
    }
    needWith(r, path, id, use = false) {
        this.later(() => {
            var _a, _b;
            if (this.rules.items.get(id) || ((_a = this.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.atk))
                return;
            const a = (_b = this.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a;
            if (!a)
                r.add(path, `вещи «${id}» нет`);
            else if (!use && !a.atk && !a.dmg)
                r.add(path, `«${id}» — умение без атаки и без урона, им не бьют`);
        });
    }
    needClass(r, path, id) {
        this.later(() => { if (!this.rules.classes.has(id))
            r.add(path, `класса «${id}» нет`); });
    }
}
function equipList(r, path, list, ctx) {
    if (!Array.isArray(list))
        return r.add(path, 'ждал список');
    const one = (e, p) => {
        if (Array.isArray(e))
            return e.forEach((x, i) => one(x, `${p}[${i}]`));
        if (!isObj(e))
            return r.add(p, 'ждал {id}, {name}, {or} или {any}');
        if (e.or !== undefined) {
            if (!shape(r, p, e, ['or'], []))
                return;
            e.or.forEach((x, i) => one(x, `${p}.or[${i}]`));
        }
        else if (e.name !== undefined) {
            if (shape(r, p, e, ['name'], ['n']) && (typeof e.name !== 'string' || !e.name))
                r.add(p, 'вещь без записи в правилах: имя строкой');
        }
        else if (e.any !== undefined) {
            if (!shape(r, p, e, ['any'], ['n']))
                return;
            oneOf(r, p + '.any', e.any, ['simple', 'martial', 'simple-melee', 'martial-melee', 'arcane-focus', 'druid-focus', 'holy-symbol', 'gaming', 'artisan', 'music', 'con-tool'], 'любое из');
        }
        else if (shape(r, p, e, ['id'], ['n'])) {
            ctx.needItem(r, p, e.id);
            if (e.n !== undefined && !(isInt(e.n) && e.n > 0))
                r.add(p + '.n', 'сколько штук');
        }
    };
    list.forEach((e, i) => one(e, `${path}[${i}]`));
}
function classRec(r, c, ctx) {
    const path = `class ${c.id}`;
    if (!shape(r, path, c, ['id', 'n', 'book', 'hd', 'saves', 'prof', 'skills', 'levels', 'feats', 'sub'], [...BASE, 'multi', 'equip', 'gold', 'cast', 'cols']))
        return;
    base(r, path, c, { book: true });
    if (!(c.id in D.CLASS_IDS))
        r.add(path, `класса «${c.id}» нет в dict.CLASS_IDS`);
    if (![6, 8, 10, 12].includes(c.hd))
        r.add(path + '.hd', 'кость хитов 6, 8, 10 или 12');
    if (!Array.isArray(c.saves) || c.saves.length !== 2)
        r.add(path + '.saves', 'два спасброска');
    else
        for (const s of c.saves)
            oneOf(r, path + '.saves', s, D.ABILITY_NAMES, 'характеристика');
    if (shape(r, path + '.prof', c.prof, ['armor', 'weapons', 'tools'], [])) {
        for (const a of c.prof.armor)
            oneOf(r, path + '.prof.armor', a, ['light', 'medium', 'heavy', 'shield'], 'доспехи');
        for (const w of c.prof.weapons)
            if (!['simple', 'martial'].includes(w))
                ctx.needItem(r, path + '.prof.weapons', w, 'weapon');
        for (const t of c.prof.tools)
            ctx.needItem(r, path + '.prof.tools', t, 'tool');
    }
    if (shape(r, path + '.skills', c.skills, ['n', 'from'], [])) {
        if (c.skills.from !== 'any')
            for (const s of c.skills.from)
                oneOf(r, path + '.skills', s, D.SKILLS, 'навык');
    }
    if (c.multi !== undefined && shape(r, path + '.multi', c.multi, ['need'], ['prof', 'skills']))
        prereq(r, path + '.multi.need', c.multi.need);
    if (c.equip !== undefined)
        equipList(r, path + '.equip', c.equip, ctx);
    if (c.gold !== undefined)
        formula(r, path + '.gold', c.gold, ctx);
    if (c.cast !== undefined)
        castRec(r, path + '.cast', c.cast);
    if (c.cols !== undefined) {
        for (const [k, v] of Object.entries(c.cols)) {
            if (!VARNAME.test(k))
                r.add(path + '.cols', `имя колонки «${k}»: латиница, «_»`);
            if (!Array.isArray(v) || v.length !== 20 || !v.every((x) => typeof x === 'number'))
                r.add(`${path}.cols.${k}`, '20 чисел, по уровням 1–20');
        }
    }
    if (shape(r, path + '.sub', c.sub, ['n', 'at'], []) && !(isInt(c.sub.at) && c.sub.at >= 1 && c.sub.at <= 3))
        r.add(path + '.sub.at', 'подкласс берут на 1–3 уровне');
    ctx.cls = c;
    const own = new Set();
    (c.feats || []).forEach((f, i) => {
        if (own.has(f.id))
            r.add(`${path}.feats[${i}]`, `умение «${f.id}» повторяется`);
        own.add(f.id);
        feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx);
    });
    levels(r, path, c.levels, own, ctx);
    const used = new Set(Object.values(c.levels || {}).flat());
    for (const f of c.feats || [])
        if (!used.has(f.id))
            r.add(path, `умение «${f.id}» не стоит ни на одном уровне`);
    ctx.cls = null;
}
function castRec(r, path, c) {
    if (!shape(r, path, c, ['ab', 'kind', 'slots', 'list'], ['from', 'focus', 'ritual', 'prep']))
        return;
    oneOf(r, path + '.ab', c.ab, D.ABILITY_NAMES, 'характеристика');
    oneOf(r, path + '.kind', c.kind, D.CAST_KINDS, 'вид заклинательства');
    oneOf(r, path + '.slots', c.slots, D.CASTER, 'заклинатель');
    oneOf(r, path + '.list', c.list, D.CLASS_IDS, 'список');
    if (c.from !== undefined && !(isInt(c.from) && c.from >= 1 && c.from <= 20))
        r.add(path + '.from', 'уровень 1–20');
    if (c.focus !== undefined)
        oneOf(r, path + '.focus', c.focus, ['arcane', 'druid', 'holy', 'music', 'tools'], 'фокусировка');
    if (c.ritual !== undefined)
        oneOf(r, path + '.ritual', c.ritual, ['prepared', 'book', 'known', false], 'ритуалы');
    if ((c.kind === 'prepared' || c.kind === 'book') && c.prep === undefined)
        r.add(path, 'готовящему классу нужна формула prep');
    if (c.prep !== undefined && typeof c.prep !== 'string' && typeof c.prep !== 'number')
        r.add(path + '.prep', 'формула');
}
function levels(r, path, lv, own, ctx) {
    if (!isObj(lv))
        return r.add(path + '.levels', 'ждал {уровень: [умения]}');
    for (const [k, list] of Object.entries(lv)) {
        if (!(isInt(Number(k)) && Number(k) >= 1 && Number(k) <= 20))
            r.add(path + '.levels', `уровень «${k}» не 1–20`);
        if (!Array.isArray(list)) {
            r.add(`${path}.levels.${k}`, 'ждал список id умений');
            continue;
        }
        for (const id of list)
            if (!own.has(id) && !ctx.rules.common.has(id))
                r.add(`${path}.levels.${k}`, `умения «${id}» нет ни в классе, ни в общих`);
    }
}
function subclassRec(r, s, ctx) {
    const path = `subclass ${s.id}`;
    if (!shape(r, path, s, ['id', 'n', 'book', 'cls', 'levels', 'feats'], [...BASE, 'cast']))
        return;
    base(r, path, s, { book: true });
    const cls = ctx.rules.classes.get(s.cls);
    if (!cls)
        return r.add(path, `класса «${s.cls}» нет`);
    if (s.cast !== undefined) {
        castRec(r, path + '.cast', s.cast);
        if (cls.cast)
            r.add(path + '.cast', 'класс уже заклинатель: заклинательство подкласса только у незаклинающих классов');
    }
    ctx.cls = cls;
    const own = new Set();
    (s.feats || []).forEach((f, i) => {
        if (own.has(f.id))
            r.add(`${path}.feats[${i}]`, `умение «${f.id}» повторяется`);
        own.add(f.id);
        feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx);
    });
    levels(r, path, s.levels, own, ctx);
    const first = Math.min(...Object.keys(s.levels || {}).map(Number));
    if (first !== cls.sub.at)
        r.add(path, `первое умение подкласса на ${first} уровне, а подкласс берут на ${cls.sub.at}`);
    ctx.cls = null;
}
function raceRec(r, x, ctx) {
    const path = `race ${x.id}`;
    if (!shape(r, path, x, ['id', 'n', 'book', 'size', 'speed'], [...BASE, 'type', 'asi', 'langs', 'feats', 'choose', 'subs', 'kin']))
        return;
    base(r, path, x, { book: true });
    for (const k of x.kin || [])
        if (k === x.id || !ctx.rules.races.has(k))
            r.add(path + '.kin', `расы «${k}» нет`);
    const body = (o, p) => {
        if (o.size !== undefined)
            oneOf(r, p + '.size', o.size, D.SIZES, 'размер');
        if (o.type !== undefined)
            oneOf(r, p + '.type', o.type, D.CREATURE_TYPES, 'вид существа');
        if (o.speed !== undefined)
            for (const [k, v] of Object.entries(o.speed)) {
                oneOf(r, p + '.speed', k, D.MOD_SLOTS.move || [], 'вид скорости');
                if (!(isInt(v) && v >= 0))
                    r.add(p + '.speed', 'футы');
            }
        if (o.asi !== undefined)
            for (const [k, v] of Object.entries(o.asi)) {
                oneOf(r, p + '.asi', k, D.ABILITY_NAMES, 'характеристика');
                if (!(isInt(v) && v !== 0 && v >= -2 && v <= 2))
                    r.add(p + '.asi', 'прибавка 1 или 2 (уменьшение −1 или −2)');
            }
        for (const l of o.langs || [])
            oneOf(r, p + '.langs', l, D.LANGS, 'язык');
        (o.feats || []).forEach((f, i) => feature(r, `${p}.feats[${i}] ${f.id}`, f, ctx));
        (o.choose || []).forEach((c, i) => choice(r, `${p}.choose[${i}]`, c, ctx));
    };
    body(x, path);
    (x.subs || []).forEach((s, i) => {
        const p = `${path}.subs[${i}] ${s.id}`;
        if (!shape(r, p, s, ['id', 'n'], [...BASE, 'asi', 'speed', 'langs', 'langsNot', 'feats', 'choose']))
            return;
        for (const l of s.langsNot || [])
            if (!(x.langs || []).includes(l))
                r.add(p + '.langsNot', `языка «${l}» у расы и так нет`);
        base(r, p, s);
        body(s, p);
    });
}
function backgroundRec(r, x, ctx) {
    const path = `background ${x.id}`;
    if (!shape(r, path, x, ['id', 'n', 'book', 'skills', 'feats'], [...BASE, 'tools', 'langs', 'choose', 'equip', 'gold', 'alt', 'kit']))
        return;
    base(r, path, x, { book: true });
    for (const s of x.skills)
        oneOf(r, path + '.skills', s, D.SKILLS, 'навык');
    for (const t of x.tools || [])
        ctx.needItem(r, path + '.tools', t, 'tool');
    for (const l of x.langs || [])
        oneOf(r, path + '.langs', l, D.LANGS, 'язык');
    (x.choose || []).forEach((c, i) => choice(r, `${path}.choose[${i}]`, c, ctx));
    if (x.kit !== undefined && (x.kit !== 'any' || x.equip || x.gold))
        r.add(path + '.kit', "только 'any' и без своих вещей и денег");
    if (x.equip !== undefined)
        equipList(r, path + '.equip', x.equip, ctx);
    if (x.gold !== undefined && !MONEY.test(x.gold))
        r.add(path + '.gold', "деньги строкой: '15 gp'");
    (x.feats || []).forEach((f, i) => feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx));
    (x.alt || []).forEach((f, i) => feature(r, `${path}.alt[${i}] ${f.id}`, f, ctx));
}
const SPELL_FIELDS = [...BASE, 'lvl', 'school', 'ritual', 'time', 'when', 'if', 'comp', 'mat', 'royal', 'dur', 'conc', 'lists', 'listsOpt', 'listsWas', 'where', 'zone', 'zoneAt', 'on', 'grant', 'twin', 'saveLater', 'later', 'less', 'durUp', 'freeAt', 'critAt', 'rangeUp', 'hurts', 'drain', 'one', 'cureOne', 'advReroll', 'to', ...DO_FIELDS];
const ON_GO = ['heal', 'cure', 'revive'];
function onMeRec(r, path, o, ctx) {
    var _a;
    if ((o === null || o === void 0 ? void 0 : o.skip) === true) {
        shape(r, path, o, ['skip'], []);
        return;
    }
    if (!shape(r, path, o, ['note'], ['eff', 'cond', 'mods', 'wake', 'go', 'keep', 'whom', 'mine', 'unconc']))
        return;
    if (o.unconc !== undefined && !(o.unconc === true && o.eff))
        r.add(path + '.unconc', 'только true и вместе с eff');
    if (o.wake !== undefined && !(o.wake === true && (o.cond || o.eff)))
        r.add(path + '.wake', 'только true и вместе с cond или eff');
    if (o.mods !== undefined && !o.cond)
        r.add(path + '.mods', 'только рядом с cond: у эффекта свои eff.mods');
    if (o.mods !== undefined)
        mods(r, path + '.mods', o.mods, ctx);
    if (o.mine !== undefined && !(o.mine === true && ((_a = o.eff) === null || _a === void 0 ? void 0 : _a.pick)))
        r.add(path + '.mine', 'только true и вместе с eff.pick');
    if (!(typeof o.note === 'string' && o.note.length > 5))
        r.add(path + '.note', 'что это делает с вами, словами');
    if ([o.eff, o.cond, o.go, o.keep].filter((x) => x !== undefined).length > 1)
        r.add(path, 'eff, cond, go и keep вместе нельзя');
    if (o.go !== undefined && !ON_GO.includes(o.go))
        r.add(path + '.go', `go: ${ON_GO.join(', ')}`);
    if (o.keep !== undefined && o.keep !== true)
        r.add(path + '.keep', 'только true');
    if (o.eff !== undefined)
        effect(r, path + '.eff', o.eff, ctx);
    if (o.cond !== undefined) {
        if (!Array.isArray(o.cond) || !o.cond.length)
            r.add(path + '.cond', 'ждал список состояний');
        else
            o.cond.forEach((c, i) => {
                if (!shape(r, `${path}.cond[${i}]`, c, ['id'], ['dur']))
                    return;
                oneOf(r, `${path}.cond[${i}].id`, c.id, D.CONDITIONS, 'состояние');
                if (c.dur !== undefined)
                    dur(r, `${path}.cond[${i}].dur`, c.dur);
            });
    }
}
function spellRec(r, s, ctx) {
    var _a, _b;
    const path = `spell ${s.id}`;
    if (!shape(r, path, s, ['id', 'n', 'book', 'lvl', 'school', 'time', 'comp', 'dur', 'lists'], SPELL_FIELDS))
        return;
    base(r, path, s, { book: true });
    if (!(isInt(s.lvl) && s.lvl >= 0 && s.lvl <= 9))
        r.add(path + '.lvl', 'круг 0–9');
    oneOf(r, path + '.school', s.school, D.SCHOOLS, 'школа');
    if (s.ritual !== undefined && s.ritual !== true)
        r.add(path + '.ritual', 'только true');
    if (s.saveLater !== undefined && (s.saveLater !== true || s.save))
        r.add(path + '.saveLater', 'только true и без save');
    if (s.later !== undefined && shape(r, path + '.later', s.later, [], ['save', 'dmg', 'atk', 'heal'])) {
        const L = s.later;
        if (L.save !== undefined && !(L.save && [].concat(L.save.ab).every((a) => D.ABILITIES.includes(a))))
            r.add(path + '.later.save', 'save: { ab } — характеристика или список');
        if (L.dmg !== undefined && !(Array.isArray(L.dmg) && L.dmg.every((d) => d && typeof d.d === 'string' && [].concat(d.t).every((t) => t in D.DAMAGE))))
            r.add(path + '.later.dmg', 'dmg: [{ d, t }]');
        if (L.heal !== undefined && typeof L.heal !== 'string')
            r.add(path + '.later.heal', 'формула лечения');
        if (L.atk !== undefined && !['melee-spell', 'ranged-spell'].includes(L.atk))
            r.add(path + '.later.atk', "'melee-spell' или 'ranged-spell'");
    }
    if (s.less !== undefined && !(s.less === 'roll' && s.roll !== undefined && s.time === 'reaction' && [].concat((_a = s.when) !== null && _a !== void 0 ? _a : []).includes(('damage'))))
        r.add(path + '.less', "только 'roll', вместе с roll, time: 'reaction' и when: 'damage'");
    if (s.zone !== undefined && s.zone !== true && s.zone !== 'cast')
        r.add(path + '.zone', "true или 'cast'");
    if (s.zone !== undefined && (!s.dmg || s.dur === 'inst'))
        r.add(path + '.zone', 'область с уроном — у заклинания с уроном и длительностью');
    if (s.zoneAt !== undefined && !(s.zoneAt === 'end' && s.zone))
        r.add(path + '.zoneAt', "только 'end' и вместе с zone");
    time(r, path + '.time', s.time);
    if (s.time === 'reaction' && !s.when)
        r.add(path, 'реакции нужно when');
    if (s.when !== undefined)
        trigger(r, path + '.when', s.when);
    if (s.if !== undefined) {
        if (![].concat((_b = s.when) !== null && _b !== void 0 ? _b : []).includes(('my-hit')))
            r.add(path + '.if', "только вместе с when: 'my-hit'");
        cond(r, path + '.if', s.if, ctx);
    }
    if (typeof s.comp !== 'string' || !/^V?S?M?$/.test(s.comp) || !s.comp)
        r.add(path + '.comp', "компоненты: 'V', 'VS', 'VSM', 'SM' …");
    if (s.royal !== undefined)
        num(r, path + '.royal', s.royal, ctx);
    if (s.mat !== undefined) {
        if (!String(s.comp).includes('M'))
            r.add(path + '.mat', 'материал без компонента M');
        if (shape(r, path + '.mat', s.mat, [], ['gp', 'eat', 'what', 'by'])) {
            if (s.mat.gp !== undefined && !(typeof s.mat.gp === 'number' && s.mat.gp > 0))
                r.add(path + '.mat.gp', 'цена в зм');
            if (s.mat.eat !== undefined && s.mat.eat !== true)
                r.add(path + '.mat.eat', 'только true');
            if (s.mat.by !== undefined && !(s.mat.gp && typeof s.mat.by === 'string' && s.mat.by))
                r.add(path + '.mat.by', "какая вещь правил подходит: 'focus:holy', 'weapon' (любое оружие) или id вещи; вместе с gp");
            if (s.mat.eat && !s.mat.gp)
                r.add(path + '.mat', 'расходуется только платный компонент');
            if (s.mat.what !== undefined && !(typeof s.mat.what === 'string' && s.mat.what))
                r.add(path + '.mat.what', 'что это за компонент, словами');
        }
    }
    dur(r, path + '.dur', s.dur);
    if (s.durUp !== undefined)
        for (const [k, v] of Object.entries(s.durUp)) {
            if (!(isInt(Number(k)) && Number(k) > s.lvl && Number(k) <= 9))
                r.add(path + '.durUp', 'круг ячейки выше круга заклинания');
            dur(r, `${path}.durUp.${k}`, v);
        }
    if (s.rangeUp !== undefined && !(s.lvl === 0 && typeof s.range === 'number' && Array.isArray(s.rangeUp) && s.rangeUp.length === 3 && s.rangeUp.every(isInt)))
        r.add(path + '.rangeUp', 'дальность заговора с 5, 11 и 17 уровня героя: три числа, а range тоже числом');
    if (s.freeAt !== undefined && !(s.conc && isInt(s.freeAt) && s.freeAt > s.lvl && s.freeAt <= 9))
        r.add(path + '.freeAt', 'круг ячейки, у заклинания с концентрацией');
    if (s.advReroll !== undefined && !(s.advReroll === true && s.hook === 'reroll-fail'))
        r.add(path + '.advReroll', "только true, при hook 'reroll-fail'");
    if (s.to !== undefined && !(isInt(s.to) && s.to >= 1 && s.to <= 20 && s.hook === 'roll-twenty'))
        r.add(path + '.to', "чем станет выпавшее на к20, при hook 'roll-twenty'");
    if (s.one !== undefined && s.one !== true)
        r.add(path + '.one', 'только true: новое накладывание кончает прежнее');
    if (s.drain !== undefined && !(['all', 'half'].includes(s.drain) && s.dmg && s.atk))
        r.add(path + '.drain', "'all' или 'half', у заклинания с атакой и уроном");
    if (s.hurts !== undefined && shape(r, path + '.hurts', s.hurts, ['d', 't'], ['give'])) {
        num(r, path + '.hurts.d', s.hurts.d, ctx);
        oneOf(r, path + '.hurts.t', s.hurts.t, D.DAMAGE, 'вид урона');
    }
    if (s.conc !== undefined && s.conc !== true)
        r.add(path + '.conc', 'только true');
    if (s.conc && (s.dur === 'inst' || /^upto /.test(s.dur)))
        r.add(path, 'концентрация с мгновенной длительностью');
    if (!Array.isArray(s.lists))
        r.add(path + '.lists', 'ждал список классов');
    else
        for (const l of s.lists)
            oneOf(r, path + '.lists', l, D.CLASS_IDS, 'класс');
    for (const l of s.listsOpt || [])
        oneOf(r, path + '.listsOpt', l, D.CLASS_IDS, 'класс');
    for (const l of s.listsWas || [])
        oneOf(r, path + '.listsWas', l, D.CLASS_IDS, 'класс');
    for (const w of s.where || [])
        oneOf(r, path + '.where', w, ['fight', 'talk', 'road'], 'где показывать');
    doPart(r, path, s, ctx);
    if (s.on !== undefined)
        onMeRec(r, path + '.on', s.on, ctx);
    if (s.cureOne !== undefined && (s.cureOne !== true || !s.cure))
        r.add(path + '.cureOne', 'только true и вместе с cure');
    if (s.twin !== undefined && typeof s.twin !== 'boolean')
        r.add(path + '.twin', 'только true или false');
    if (s.grant !== undefined && shape(r, path + '.grant', s.grant, ['n', 'only'], [])) {
        if (!(isInt(s.grant.n) && s.grant.n > 0))
            r.add(path + '.grant.n', 'сколько атак: целое больше 0');
        oneOf(r, path + '.grant.only', s.grant.only, GRANT_ONLY, 'какими атаками');
    }
}
const ITEM_FIELDS = [...BASE, 'cat', 'cost', 'lb', 'qty', 'weapon', 'armor', 'kind', 'focus', 'contains', 'magic', 'charges', 'when', 'near', 'mods', 'acts', 'spells', 'base', 'sell', 'curse', 'sp', 'holds', 'box', 'inForm', 'ab', 'was'];
function itemRec(r, x, ctx) {
    var _a, _b;
    const path = `item ${x.id}`;
    if (!shape(r, path, x, ['id', 'n', 'book', 'cat'], ITEM_FIELDS))
        return;
    base(r, path, x, { book: true });
    oneOf(r, path + '.cat', x.cat, D.ITEM_CATS, 'категория вещи');
    if (x.cost !== undefined && !MONEY.test(x.cost))
        r.add(path + '.cost', "цена строкой: '2 gp', '5 sp'");
    if (x.lb !== undefined && !(typeof x.lb === 'number' && x.lb >= 0))
        r.add(path + '.lb', 'вес в фунтах');
    if (x.qty !== undefined && !(isInt(x.qty) && x.qty > 1))
        r.add(path + '.qty', 'сколько штук в связке');
    if (x.cat === 'weapon' && !x.weapon && !x.base)
        r.add(path, 'у оружия нет weapon');
    if (x.box !== undefined && shape(r, path + '.box', x.box, [], ['lb', 'n', 'cat', 'vol', 'fixed'])) {
        const b = x.box;
        if (b.lb !== undefined && !(typeof b.lb === 'number' && b.lb > 0))
            r.add(path + '.box.lb', 'сколько фунтов влезает');
        if (b.n !== undefined && !(isInt(b.n) && b.n > 0))
            r.add(path + '.box.n', 'сколько штук влезает');
        for (const c of b.cat || [])
            oneOf(r, path + '.box.cat', c, D.ITEM_CATS, 'категория вещи');
        if (b.lb === undefined && b.n === undefined && !b.vol)
            r.add(path + '.box', 'вместимость: lb, n или vol');
    }
    if (x.weapon !== undefined && shape(r, path + '.weapon', x.weapon, ['cat', 'range', 'd', 't', 'props'], ['rng', 'vers', 'ammo', 'mastery', 'like', 'mount'])) {
        const w = x.weapon;
        if (w.mount !== undefined && !(w.mount === true && ((_a = w.props) === null || _a === void 0 ? void 0 : _a.includes('two-handed'))))
            r.add(path + '.weapon.mount', 'только true, у двуручного оружия');
        if (w.mastery !== undefined)
            oneOf(r, path + '.weapon.mastery', w.mastery, D.MASTERY, 'свойство мастерства');
        if (w.like !== undefined)
            ctx.needItem(r, path + '.weapon.like', w.like, 'weapon');
        oneOf(r, path + '.weapon.cat', w.cat, ['simple', 'martial'], 'простое или воинское');
        oneOf(r, path + '.weapon.range', w.range, ['melee', 'ranged'], 'рукопашное или дальнобойное');
        num(r, path + '.weapon.d', w.d, ctx);
        oneOf(r, path + '.weapon.t', w.t, D.DAMAGE, 'вид урона');
        for (const p of w.props)
            oneOf(r, path + '.weapon.props', p, D.WEAPON_PROPS, 'свойство оружия');
        const needRng = w.props.includes('thrown') || w.props.includes('ammunition');
        if (needRng !== (w.rng !== undefined))
            r.add(path + '.weapon.rng', needRng ? 'метательному и стрелковому нужна дистанция [норм, макс]' : 'дистанция без «метательное»/«боеприпас»');
        if (w.rng !== undefined && !(Array.isArray(w.rng) && w.rng.length === 2 && w.rng[0] <= w.rng[1]))
            r.add(path + '.weapon.rng', '[нормальная, максимальная]');
        if (w.props.includes('versatile') !== (w.vers !== undefined))
            r.add(path + '.weapon.vers', 'универсальному нужна кость vers, остальным не нужна');
        if (w.vers !== undefined)
            num(r, path + '.weapon.vers', w.vers, ctx);
        if (w.ammo !== undefined)
            ctx.needItem(r, path + '.weapon.ammo', w.ammo, 'ammo');
    }
    if ((x.cat === 'armor' || x.cat === 'shield') && !x.armor && !x.base)
        r.add(path, 'у доспеха нет armor');
    if (x.armor !== undefined && shape(r, path + '.armor', x.armor, ['cat', 'ac'], ['dex', 'str', 'stealth', 'metal'])) {
        const a = x.armor;
        oneOf(r, path + '.armor.cat', a.cat, ['light', 'medium', 'heavy', 'shield'], 'вид доспеха');
        if (!(isInt(a.ac) && a.ac > 0))
            r.add(path + '.armor.ac', 'КД числом');
        if (a.dex !== undefined && a.dex !== true && !(isInt(a.dex) && a.dex > 0))
            r.add(path + '.armor.dex', 'true или предел');
        if (a.cat === 'light' && a.dex !== true)
            r.add(path + '.armor.dex', 'лёгкий доспех: вся Ловкость (true)');
        if (a.cat === 'medium' && a.dex !== 2)
            r.add(path + '.armor.dex', 'средний доспех: Ловкость не больше 2');
        if ((a.cat === 'heavy' || a.cat === 'shield') && a.dex !== undefined)
            r.add(path + '.armor.dex', 'тяжёлому и щиту Ловкость не прибавляется');
        if (a.str !== undefined && !(isInt(a.str) && a.str > 0))
            r.add(path + '.armor.str', 'требование Силы');
        if (a.stealth !== undefined && a.stealth !== 'dis')
            r.add(path + '.armor.stealth', "только 'dis'");
        if (a.metal !== undefined && typeof a.metal !== 'boolean')
            r.add(path + '.armor.metal', 'да/нет');
    }
    if (x.kind !== undefined)
        oneOf(r, path + '.kind', x.kind, ['artisan', 'gaming', 'music', 'kit', 'vehicle', 'thieves', 'con'], 'вид инструмента');
    if (x.ab !== undefined) {
        if (x.cat !== 'tool')
            r.add(path + '.ab', 'характеристика проверки — только у инструмента');
        oneOf(r, path + '.ab', x.ab, D.ABILITIES, 'характеристика');
    }
    if (x.was !== undefined)
        oneOf(r, path + '.was', x.was, D.ITEM_CATS, 'категория вещи');
    if (x.focus !== undefined)
        oneOf(r, path + '.focus', x.focus, ['arcane', 'druid', 'holy', 'music', 'pouch'], 'фокусировка');
    for (const c of x.contains || [])
        if (shape(r, path + '.contains', c, ['id'], ['n']))
            ctx.needItem(r, path + '.contains', c.id);
    if (x.sp !== undefined) {
        if (x.cat !== 'scroll')
            r.add(path + '.sp', 'записанное заклинание бывает только у свитка');
        ctx.needSpell(r, path + '.sp', x.sp);
    }
    if (x.inForm !== undefined && x.inForm !== true)
        r.add(path + '.inForm', 'true: вещь действует и в чужом облике');
    if (x.holds !== undefined) {
        if (!Array.isArray(x.holds) || !x.holds.length)
            r.add(path + '.holds', 'список заклинаний в книге');
        else
            for (const id of x.holds)
                ctx.needSpell(r, path + '.holds', id);
    }
    if (x.magic !== undefined && shape(r, path + '.magic', x.magic, ['rarity'], ['attune', 'charges', 'by', 'free', 'risk'])) {
        if (x.magic.risk !== undefined && !(x.magic.attune && typeof x.magic.risk === 'string' && x.magic.risk))
            r.add(path + '.magic.risk', 'чем опасна настройка — словами, у вещи с настройкой');
        oneOf(r, path + '.magic.rarity', x.magic.rarity, D.RARITY, 'редкость');
        const BY = ['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int', 'align', 'size'];
        if (x.magic.by !== undefined && shape(r, path + '.magic.by', x.magic.by, [], BY)) {
            const by = x.magic.by;
            if (!x.magic.attune)
                r.add(path + '.magic.by', 'by только у вещи с настройкой');
            for (const c of by.cls || [])
                ctx.needClass(r, path + '.magic.by.cls', c);
            if (by.caster !== undefined && by.caster !== true)
                r.add(path + '.magic.by.caster', 'true: любой заклинатель');
            const ids = (k, ok, n) => {
                if (by[k] === undefined)
                    return;
                if (!Array.isArray(by[k]) || !by[k].length) {
                    r.add(`${path}.magic.by.${k}`, 'список');
                    return;
                }
                for (const v of by[k])
                    oneOf(r, `${path}.magic.by.${k}`, v, ok, n);
            };
            ctx.later(() => {
                const races = [...ctx.rules.races.values()].flatMap((x) => [x.id, ...(x.subs || []).map((s) => `${x.id}-${s.id}`)]);
                ids('race', races, 'раса или раса-разновидность');
                ids('bg', [...ctx.rules.backgrounds.keys()], 'предыстория');
            });
            ids('type', Object.keys(D.CREATURE_TYPES), 'вид существа');
            ids('skill', Object.keys(D.SKILLS), 'навык');
            ids('lang', Object.keys(D.LANGS), 'язык');
            ids('align', Object.keys(D.ALIGNMENTS).filter((a) => a !== 'none' && a !== 'any'), 'мировоззрение');
            ids('size', ['tiny', 'small', 'medium', 'large'], 'размер');
            if (by.int !== undefined && !(isInt(by.int) && by.int >= 1))
                r.add(path + '.magic.by.int', 'Интеллект не ниже: целое');
            if (!['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int', 'align', 'size'].some((k) => by[k] !== undefined))
                r.add(path + '.magic.by', 'нужно хотя бы одно условие');
        }
        if (x.magic.free !== undefined && !(x.magic.attune && Array.isArray(x.magic.free) && x.magic.free.length && x.magic.free.every((k) => [...(x.mods || []).map((m) => m.k), ...(x.acts || []).map((a) => a.id)].includes(k))))
            r.add(path + '.magic.free', 'ключи изменений и id кнопок этой вещи, у вещи с настройкой');
        if (x.magic.charges !== undefined && shape(r, path + '.magic.charges', x.magic.charges, ['max'], ['back', 'on', 'last', 'start', 'ever', 'full'])) {
            if (x.magic.charges.ever !== undefined && !(isInt(x.magic.charges.ever) && x.magic.charges.ever > 0))
                r.add(path + '.magic.charges.ever', 'сколько вещь примет за всё время: целое больше 0');
            if (x.magic.charges.full !== undefined && typeof x.magic.charges.full !== 'string')
                r.add(path + '.magic.charges.full', 'что бывает, когда заряды в полную вещь не входят, словами');
            num(r, path + '.magic.charges.max', x.magic.charges.max, ctx);
            if (x.magic.charges.start !== undefined && !(isInt(x.magic.charges.start) && x.magic.charges.start >= 0))
                r.add(path + '.magic.charges.start', 'сколько зарядов у новой вещи: целое от 0');
            if (x.magic.charges.back !== undefined)
                num(r, path + '.magic.charges.back', x.magic.charges.back, ctx);
            if (x.magic.charges.on !== undefined)
                recharge(r, path + '.magic.charges.on', x.magic.charges.on);
            const last = x.magic.charges.last;
            if (last !== undefined && !Array.isArray(last))
                r.add(path + '.magic.charges.last', 'ждал список исходов броска');
            for (const [i, o] of (Array.isArray(last) ? last : []).entries()) {
                const p = `${path}.magic.charges.last[${i}]`;
                if (!shape(r, p, o, ['on'], ['gone', 'into', 'base', 'gain']))
                    continue;
                if (!(Array.isArray(o.on) && o.on.length === 2 && o.on.every((v) => isInt(v) && v >= 1 && v <= 20) && o.on[0] <= o.on[1]))
                    r.add(p + '.on', '[от, до] на к20');
                const kinds = ['gone', 'into', 'gain'].filter((k) => o[k] !== undefined);
                if (kinds.length !== 1)
                    r.add(p, 'ровно одно из gone, into, gain');
                if (o.gone !== undefined && o.gone !== true)
                    r.add(p + '.gone', 'только true');
                if (o.into !== undefined)
                    ctx.needItem(r, p + '.into', o.into);
                if (o.base !== undefined) {
                    if (o.into === undefined)
                        r.add(p + '.base', 'base — только вместе с into');
                    else
                        ctx.needItem(r, p + '.base', o.base);
                }
                if (o.gain !== undefined)
                    num(r, p + '.gain', o.gain, ctx);
            }
        }
    }
    if (x.charges !== undefined && shape(r, path + '.charges', x.charges, ['max'], [])) {
        if (x.magic !== undefined)
            r.add(path + '.charges', 'у волшебной вещи заряды пишутся в magic.charges');
        num(r, path + '.charges.max', x.charges.max, ctx);
    }
    if (x.when !== undefined)
        oneOf(r, path + '.when', x.when, ['worn', 'held', 'attuned', 'carried'], 'когда работает');
    if (x.near !== undefined && !(x.when === 'held' && Array.isArray(x.near) && x.near.length && x.near.every((k) => [...(x.mods || []).map((m) => m.k), ...(x.acts || []).map((a) => a.id)].includes(k))))
        r.add(path + '.near', "ключи изменений или id кнопок этой вещи, при when: 'held'");
    if (x.mods !== undefined) {
        mods(r, path + '.mods', x.mods, ctx);
        if (x.when === undefined)
            r.add(path, 'у вещи с изменениями нужно when: когда работает');
    }
    if (x.acts !== undefined)
        actList(r, path + '.acts', x.acts, ctx);
    (x.spells || []).forEach((g, i) => grant(r, `${path}.spells[${i}]`, g, ctx));
    if (x.base !== undefined && shape(r, path + '.base', x.base, ['cat'], ['of', 'prof'])) {
        for (const id of x.base.prof || [])
            ctx.needItem(r, path + '.base.prof', id);
        oneOf(r, path + '.base.cat', x.base.cat, ['weapon', 'armor', 'shield', 'ammo', 'focus'], 'основа');
        if (x.base.of !== undefined && !(Array.isArray(x.base.of) && x.base.of.length))
            r.add(path + '.base.of', 'список основ');
        for (const id of x.base.of || [])
            ctx.needItem(r, path + '.base.of', id);
    }
    if (x.sell !== undefined && x.sell !== 'full')
        r.add(path + '.sell', "только 'full': продаётся за полную цену");
    if (x.sell !== undefined && !D.SELL_FULL.includes(x.cat))
        r.add(path + '.sell', 'за полную цену продаются только камни, искусство и товары');
    if (x.curse !== undefined && x.curse !== true && shape(r, path + '.curse', x.curse, ['note'], ['on', 'lock', 'end', 'seen', 'mods', 'worn', 'note'])) {
        const cu = x.curse;
        if (cu.on !== undefined)
            oneOf(r, path + '.curse.on', cu.on, D.CURSE_ON, 'когда срабатывает');
        for (const l of cu.lock || [])
            oneOf(r, path + '.curse.lock', l, D.CURSE_LOCK, 'что запрещает');
        if (cu.end !== undefined)
            oneOf(r, path + '.curse.end', cu.end, D.CURSE_END, 'чем снимается');
        if (cu.seen !== undefined && cu.seen !== 'identify')
            r.add(path + '.curse.seen', "только 'identify'");
        if (cu.worn !== undefined && cu.worn !== true)
            r.add(path + '.curse.worn', 'true: только пока надета');
        if (cu.mods !== undefined)
            mods(r, path + '.curse.mods', cu.mods, ctx);
        if (typeof cu.note !== 'string' || !cu.note)
            r.add(path + '.curse.note', 'что делает проклятие, словами');
        if (cu.on === 'carry' && ((_b = cu.lock) === null || _b === void 0 ? void 0 : _b.includes('wear')))
            r.add(path + '.curse.lock', 'вещь «при себе» не надевают');
    }
}
const CREATURE_FIELDS = [...BASE, 'size', 'type', 'sub', 'align', 'ac', 'acNote', 'hp', 'hpAvg', 'hd', 'speed', 'ab', 'saves', 'skills', 'res', 'imm', 'vuln', 'cimm', 'senses', 'langs', 'cr', 'xp', 'pb', 'traits', 'actions', 'bonus', 'reactions', 'legendary', 'pool', 'choose', 'noHarm', 'made', 'share', 'mount', 'noCheck', 'alt'];
function creatureProp(r, path, p, x, ctx) {
    if (!isObj(p) || Object.keys(p).length !== 1) {
        r.add(path, 'одно свойство: {nm} | {magicRes} | {magicAtk} | {fort} | {charge} | {burst} | {frenzy} | {heat} | {absorb} | {noHeal} | {hardy} | {every}');
        return;
    }
    const [k, v] = Object.entries(p)[0];
    if (!(k in D.CREATURE_PROPS)) {
        r.add(path, `свойства «${k}» нет`);
        return;
    }
    const dmgs = (q, list) => {
        if (!Array.isArray(list) || !list.length) {
            r.add(q, 'список частей урона {d, t}');
            return;
        }
        list.forEach((d, i) => { if (shape(r, `${q}[${i}]`, d, ['d', 't'], [])) {
            num(r, `${q}[${i}].d`, d.d, ctx);
            for (const t of ctx.expand(r, `${q}[${i}].t`, d.t))
                oneOf(r, `${q}[${i}].t`, t, D.DAMAGE, 'вид урона');
        } });
    };
    const save = (q, sv) => {
        if (!shape(r, q, sv, ['ab', 'dc'], ['half']))
            return;
        oneOf(r, q + '.ab', sv.ab, D.ABILITIES, 'характеристика');
        if (!(isInt(sv.dc) || sv.dc === 'spell'))
            r.add(q + '.dc', "Сл числом или 'spell'");
        if (sv.half !== undefined && sv.half !== true)
            r.add(q + '.half', 'только true');
    };
    const acts = new Set(['actions', 'bonus', 'reactions'].flatMap((g) => (x[g] || []).map((a) => a.id)));
    if (['magicRes', 'magicAtk', 'fort', 'frenzy', 'noHeal'].includes(k)) {
        if (v !== true)
            r.add(path + '.' + k, 'только true');
        return;
    }
    if (k === 'absorb') {
        if (!shape(r, path + '.absorb', v, ['t'], ['half']))
            return;
        oneOf(r, path + '.absorb.t', v.t, D.DAMAGE, 'вид урона');
        if (v.half !== undefined && v.half !== true)
            r.add(path + '.absorb.half', 'только true');
        return;
    }
    if (k === 'every') {
        num(r, path + '.every', v, ctx, { dice: false });
        return;
    }
    if (k === 'hardy') {
        if (!(isInt(v) && v > 0))
            r.add(path + '.hardy', 'предел урона числом');
        return;
    }
    if (k === 'nm') {
        if (!shape(r, path + '.nm', v, [], ['imm', 't', 'but']))
            return;
        if (v.imm !== undefined && v.imm !== true)
            r.add(path + '.nm.imm', 'только true (иначе сопротивление)');
        for (const t of v.t || [])
            oneOf(r, path + '.nm.t', t, D.DAMAGE, 'вид урона');
        if (v.but !== undefined)
            oneOf(r, path + '.nm.but', v.but, { silver: 1, adamantine: 1 }, 'чем всё же пробивается');
        return;
    }
    if (k === 'charge') {
        if (!shape(r, path + '.charge', v, [], ['feet', 'a', 'dmg', 'save', 'cond', 'bonus']))
            return;
        if (v.feet !== undefined && !(isInt(v.feet) && v.feet > 0))
            r.add(path + '.charge.feet', 'футы');
        for (const a of v.a || [])
            if (!acts.has(a))
                r.add(path + '.charge.a', `атаки «${a}» у существа нет`);
        if (v.bonus !== undefined && !acts.has(v.bonus))
            r.add(path + '.charge.bonus', `атаки «${v.bonus}» у существа нет`);
        if (v.dmg !== undefined)
            dmgs(path + '.charge.dmg', v.dmg);
        if (v.save !== undefined)
            save(path + '.charge.save', v.save);
        for (const c of v.cond || [])
            oneOf(r, path + '.charge.cond', c, D.CONDITIONS, 'состояние');
        return;
    }
    if (k === 'burst') {
        if (!shape(r, path + '.burst', v, [], ['save', 'dmg', 'cond', 'near']))
            return;
        if (v.save !== undefined)
            save(path + '.burst.save', v.save);
        if (v.dmg !== undefined)
            dmgs(path + '.burst.dmg', v.dmg);
        for (const c of v.cond || [])
            oneOf(r, path + '.burst.cond', c, D.CONDITIONS, 'состояние');
        if (v.near !== undefined && !(isInt(v.near) && v.near > 0))
            r.add(path + '.burst.near', 'футы');
        return;
    }
    if (k === 'heat') {
        if (shape(r, path + '.heat', v, ['d', 't'], [])) {
            num(r, path + '.heat.d', v.d, ctx);
            oneOf(r, path + '.heat.t', v.t, D.DAMAGE, 'вид урона');
        }
    }
}
function creatureRec(r, x, ctx) {
    var _a, _b, _c, _d;
    const path = `creature ${x.id}`;
    if (!shape(r, path, x, ['id', 'n', 'book', 'size', 'type', 'align', 'ac', 'hp', 'speed', 'ab', 'senses', 'cr'], CREATURE_FIELDS))
        return;
    base(r, path, x, { book: true });
    oneOf(r, path + '.size', x.size, D.SIZES, 'размер');
    oneOf(r, path + '.type', x.type, D.CREATURE_TYPES, 'вид существа');
    oneOf(r, path + '.align', x.align, D.ALIGNMENTS, 'мировоззрение');
    num(r, path + '.ac', x.ac, ctx, { dice: false });
    num(r, path + '.hp', x.hp, ctx);
    if (x.hd !== undefined)
        num(r, path + '.hd', x.hd, ctx);
    if (x.hpAvg !== undefined) {
        try {
            if (average(x.hp, {}) !== x.hpAvg)
                r.add(path + '.hp', `среднее «${x.hp}» = ${average(x.hp, {})}, а в книге ${x.hpAvg}`);
        }
        catch (_e) {
            r.add(path + '.hpAvg', 'среднее нельзя посчитать без призывателя: hpAvg не нужно');
        }
    }
    for (const [k, v] of Object.entries(x.speed || {})) {
        if (k === 'hover') {
            if (v !== true)
                r.add(path + '.speed.hover', 'только true');
            continue;
        }
        oneOf(r, path + '.speed', k, D.MOD_SLOTS.move || [], 'вид скорости');
        if (x.cr === null && typeof v === 'string')
            num(r, path + '.speed', v, ctx, { dice: false });
        else if (!(isInt(v) && v >= 0))
            r.add(path + '.speed', 'футы');
    }
    if (!isObj(x.ab) || D.ABILITIES.some((a) => !(isInt(x.ab[a]) && x.ab[a] >= 1 && x.ab[a] <= 30)))
        r.add(path + '.ab', 'шесть значений 1–30');
    const bonus = (p, v) => {
        if (x.cr === null && typeof v === 'string')
            num(r, p, v, ctx, { dice: false });
        else if (!isInt(v))
            r.add(p, 'бонус числом');
    };
    for (const [k, v] of Object.entries(x.saves || {})) {
        oneOf(r, path + '.saves', k, D.ABILITY_NAMES, 'характеристика');
        bonus(path + '.saves', v);
    }
    for (const [k, v] of Object.entries(x.skills || {})) {
        oneOf(r, path + '.skills', k, D.SKILLS, 'навык');
        bonus(path + '.skills', v);
    }
    for (const k of ['res', 'imm', 'vuln']) {
        if (x[k] === undefined)
            continue;
        for (const v of ctx.expandAny(r, `${path}.${k}`, x[k]))
            for (const d of v)
                oneOf(r, `${path}.${k}`, d, D.DAMAGE, 'вид урона');
    }
    for (const c of x.cimm || [])
        oneOf(r, path + '.cimm', c, D.CONDITIONS, 'состояние');
    if (isObj(x.senses)) {
        for (const [k, v] of Object.entries(x.senses)) {
            if (k !== 'pp')
                oneOf(r, path + '.senses', k, D.MOD_SLOTS.sense || [], 'чувство');
            if (k === 'pp' && x.cr === null && typeof v === 'string')
                num(r, path + '.senses.pp', v, ctx, { dice: false });
            else if (!(isInt(v) && v >= 0))
                r.add(path + '.senses', 'число');
        }
        if (x.senses.pp === undefined)
            r.add(path + '.senses', 'нет пассивного Восприятия pp');
        else if (isObj(x.ab) && typeof x.senses.pp === 'number' && typeof ((_b = (_a = x.skills) === null || _a === void 0 ? void 0 : _a.perception) !== null && _b !== void 0 ? _b : 0) === 'number') {
            const want = 10 + ((_d = (_c = x.skills) === null || _c === void 0 ? void 0 : _c.perception) !== null && _d !== void 0 ? _d : Math.floor((x.ab.wis - 10) / 2));
            if (x.senses.pp !== want)
                r.add(path + '.senses.pp', `пассивное Восприятие ${x.senses.pp}, а по навыку выходит ${want}`);
        }
    }
    for (const l of x.langs || [])
        oneOf(r, path + '.langs', l, D.LANGS, 'язык');
    if (x.cr === null) {
        if (x.xp !== undefined)
            r.add(path + '.xp', 'у призванного духа без показателя опасности опыта нет');
    }
    else if (!(String(x.cr) in D.CR_XP))
        r.add(path + '.cr', `показателя опасности ${x.cr} нет`);
    else if (x.xp !== undefined && D.CR_XP[String(x.cr)] !== x.xp && !(x.cr === 0 && x.xp === 0))
        r.add(path + '.xp', `опыт за ПО ${x.cr} — ${D.CR_XP[String(x.cr)]}, а не ${x.xp}`);
    if (x.pb !== undefined)
        num(r, path + '.pb', x.pb, ctx, { dice: false });
    if (x.alt !== undefined && x.alt !== true) {
        ctx.needCreature(r, path + '.alt', x.alt);
        if (x.id !== altId(x.alt))
            r.add(path + '.alt', `вторую версию зовут «${altId(x.alt)}»`);
    }
    if (x.noHarm !== undefined && x.noHarm !== true)
        r.add(path + '.noHarm', 'только true');
    if (x.made !== undefined && x.made !== true)
        r.add(path + '.made', 'только true');
    if (x.mount !== undefined && x.mount !== true)
        r.add(path + '.mount', 'только true: возит хозяина верхом');
    if (x.noCheck !== undefined && x.noCheck !== true)
        r.add(path + '.noCheck', 'только true: проверок не делает');
    if (x.share !== undefined && shape(r, path + '.share', x.share, ['res'], [])) {
        for (const v of ctx.expandAny(r, `${path}.share.res`, x.share.res))
            for (const d of Array.isArray(v) ? v : [v])
                oneOf(r, `${path}.share.res`, d, D.DAMAGE, 'вид урона');
    }
    for (const k of ['actions', 'bonus', 'reactions']) {
        for (const a of x[k] || [])
            if (a.bare !== undefined && a.bare !== true)
                r.add(`${path}.${k}.${a.id}.bare`, 'только true: урон без прибавок призванного');
    }
    (x.traits || []).forEach((f, i) => {
        const { prop, ...rest } = f;
        feature(r, `${path}.traits[${i}]`, rest, ctx);
        if (prop !== undefined)
            creatureProp(r, `${path}.traits[${i}].prop`, prop, x, ctx);
    });
    const actIds = new Set();
    for (const k of ['actions', 'bonus', 'reactions']) {
        if (x[k] === undefined)
            continue;
        actList(r, `${path}.${k}`, x[k], ctx);
        for (const a of x[k])
            actIds.add(a.id);
    }
    for (const a of x.actions || [])
        for (const m of a.multi || [])
            if (!actIds.has(m.a))
                r.add(`${path}.actions.${a.id}`, `мультиатака: действия «${m.a}» нет`);
    for (const a of ['actions', 'bonus', 'reactions'].flatMap((k) => x[k] || [])) {
        if (a.onHit === undefined)
            continue;
        const p = `${path}.${a.id}.onHit`;
        if (!a.atk || !Array.isArray(a.onHit) || !a.onHit.length) {
            r.add(p, 'список [{id, n, dmg}] у атаки');
            continue;
        }
        for (const h of a.onHit) {
            if (!shape(r, p, h, ['id', 'n', 'dmg'], ['add', 'adv', 'half']))
                continue;
            for (const k of ['add', 'adv', 'half'])
                if (h[k] !== undefined && h[k] !== true)
                    r.add(`${p}.${k}`, 'только true');
            if (!Array.isArray(h.dmg) || !h.dmg.length) {
                r.add(p + '.dmg', 'список частей урона {d, t}');
                continue;
            }
            for (const d of h.dmg)
                if (shape(r, p + '.dmg', d, ['d', 't'], [])) {
                    num(r, p + '.dmg.d', d.d, ctx);
                    oneOf(r, p + '.dmg.t', d.t, D.DAMAGE, 'вид урона');
                }
        }
    }
    const poolRec = (p, v, acts) => {
        if (!(isInt(v.n) && v.n > 0))
            r.add(p + '.n', 'сколько всего: целое от 1');
        for (const [id, k] of Object.entries(v.pay || {})) {
            if (!acts.some((a) => a.id === id))
                r.add(p + '.pay', `действия «${id}» здесь нет`);
            if (!(isInt(k) && k > 0 && k <= v.n))
                r.add(p + '.pay', 'цена целым от 1 и не больше n');
        }
    };
    if (x.legendary !== undefined && shape(r, path + '.legendary', x.legendary, ['n', 'acts'], ['pay'])) {
        actList(r, path + '.legendary.acts', x.legendary.acts, ctx);
        poolRec(path + '.legendary', x.legendary, x.legendary.acts || []);
    }
    if (x.pool !== undefined && shape(r, path + '.pool', x.pool, ['n', 'pay'], []))
        poolRec(path + '.pool', x.pool, x.actions || []);
    (x.choose || []).forEach((c, i) => choice(r, `${path}.choose[${i}]`, c, ctx));
}
export const PLAY_SHAPE = {
    exhaustion: { max: 'int', death: 'int', longRest: 'int' },
    longRest: { hd: ['half', 'all'], hdMin: 'int' },
    surprise: ['skip-turn', 'init-dis'],
    grapple: { how: ['contest', 'save'], escape: ['contest', 'dc'], skills: 'skills', opp: 'bool' },
    offhand: { melee: 'bool', light: 'bool', mainLight: 'bool', dmgMod: 'bool', swap: 'bool' },
    insp: ['adv', 'reroll'],
    spellsPerTurn: ['bonus-cantrip', 'one-slot'],
    ritual: ['class', 'prepared'],
    concMax: 'int',
    heavy: ['small-dis', 'score-13'],
    shieldNoProf: ['as-armor', 'no-ac'],
    toolSkill: ['none', 'adv'],
    profTwice: ['other', 'none'],
};
function playRec(r, p) {
    const val = (path, v, want) => {
        if (Array.isArray(want)) {
            if (!want.includes(v))
                r.add(path, `ждал одно из: ${want.join(', ')}`);
        }
        else if (want === 'int') {
            if (!isInt(v) || v < 0)
                r.add(path, 'ждал целое число от 0');
        }
        else if (want === 'bool') {
            if (typeof v !== 'boolean')
                r.add(path, 'ждал true или false');
        }
        else if (want === 'skills') {
            if (!Array.isArray(v) || !v.length || v.some((s) => !(s in D.SKILLS)))
                r.add(path, 'ждал список навыков');
        }
        else if (shape(r, path, v, Object.keys(want), [])) {
            for (const k of Object.keys(want))
                val(`${path}.${k}`, v[k], want[k]);
        }
    };
    val('play', p, PLAY_SHAPE);
}
export const FORM_SHAPE = {
    self: 'bool', mind: 'bool', gear: ['ask', 'melt'], gearOn: 'bool', hold: 'bool', hands: ['no', 'creature'],
    voice: ['yes', 'no', 'creature'], cast: ['yes', 'no', 'flag'],
};
const FORM_NEEDS = ['voice', 'gear', 'hands', 'body'];
const FORM_PASSIVE = [...FORM_NEEDS, 'cast', 'self'];
function formsRec(r, f, rules) {
    if (!shape(r, 'forms', f, ['kinds', 'looks', 'skins', 'needs', 'casts', 'handed'], ['passive', 'one']))
        return;
    for (const [id, k] of Object.entries(f.kinds)) {
        if (!shape(r, `forms.kinds.${id}`, k, Object.keys(FORM_SHAPE), ['list']))
            continue;
        for (const [w, want] of Object.entries(FORM_SHAPE)) {
            const v = (k)[w];
            if (want === 'bool' ? typeof v !== 'boolean' : !want.includes(v))
                r.add(`forms.kinds.${id}.${w}`, `«${v}» ядро не понимает`);
        }
    }
    for (const w of ['looks', 'skins', 'casts', 'handed'])
        if (!Array.isArray(f[w]) || new Set(f[w]).size !== f[w].length)
            r.add(`forms.${w}`, 'ждал список id без повторов');
    for (const g of f.one || [])
        for (const id of g)
            if (!f.looks.includes(id))
                r.add('forms.one', `«${id}» нет среди looks`);
    for (const w of Object.keys(f.needs))
        if (!FORM_NEEDS.includes(w))
            r.add(`forms.needs.${w}`, 'ядро такого не понимает');
    for (const w of Object.keys(f.passive || {}))
        if (!FORM_PASSIVE.includes(w))
            r.add(`forms.passive.${w}`, 'ядро такого не понимает');
    const own = (at, form) => {
        if (form && !f.kinds[form.kind])
            r.add(at, `облик вида «${form.kind}» не описан в forms.kinds`);
    };
    for (const s of rules.spells.values())
        own(`spell ${s.id}.form`, s.form);
    for (const [id, x] of rules.acts)
        own(`act ${id}.form`, x.a.form);
}
export function checkRules(bundle) {
    const r = new Report();
    const rules = makeRules(bundle);
    const ctx = new Ctx(rules);
    if (!YEAR.test(bundle.edition))
        r.add('rules', 'edition — год основы');
    playRec(r, bundle.play);
    formsRec(r, bundle.forms, rules);
    for (const id of rules.choiceDup)
        r.add('rules', `выбор «${id}» объявлен дважды (id выбора уникален во всех правилах)`);
    for (const kind of ['classes', 'subclasses', 'races', 'backgrounds', 'feats', 'options', 'common', 'spells', 'items', 'creatures', 'conditions']) {
        const seen = new Set();
        for (const x of (bundle)[kind] || []) {
            if (seen.has(x.id))
                r.add(kind, `«${x.id}» повторяется`);
            seen.add(x.id);
        }
    }
    const resSeen = new Map();
    eachFeature(bundle, (f, owner) => {
        for (const x of f.res || []) {
            const prev = resSeen.get(x.id);
            if (prev && !(x.share && prev.share))
                r.add(`${owner.kind} ${owner.id}`, `ресурс «${x.id}» уже есть у ${prev.at}`);
            resSeen.set(x.id, { at: `${owner.kind} ${owner.id}`, share: !!x.share });
        }
    });
    for (const c of bundle.classes || [])
        classRec(r, c, ctx);
    for (const s of bundle.subclasses || [])
        subclassRec(r, s, ctx);
    for (const x of bundle.races || [])
        raceRec(r, x, ctx);
    for (const x of bundle.backgrounds || [])
        backgroundRec(r, x, ctx);
    for (const f of bundle.feats || [])
        feature(r, `feat ${f.id}`, f, ctx, { book: true });
    for (const f of bundle.options || []) {
        feature(r, `option ${f.id}`, f, ctx, { book: true });
        if (!f.grp)
            r.add(`option ${f.id}`, 'у варианта нет группы grp');
    }
    for (const f of bundle.common || [])
        feature(r, `common ${f.id}`, f, ctx, { book: true });
    for (const f of bundle.conditions || []) {
        feature(r, `condition ${f.id}`, f, ctx, { book: true });
        if (!(f.id in D.CONDITIONS))
            r.add(`condition ${f.id}`, 'нет в dict.CONDITIONS');
    }
    for (const { rolls, twins, mine, text, ...a } of (bundle).basic || []) {
        const p = `basic ${a.id}`;
        act(r, p, a, ctx);
        if (rolls && shape(r, p + '.rolls', rolls, ['skills'], ['dc', 'eff', 'vs'])) {
            for (const s of rolls.skills)
                if (!(s in D.SKILLS))
                    r.add(p + '.rolls', `навыка «${s}» нет`);
            if (rolls.eff && !(a.eff && isInt(rolls.dc)))
                r.add(p + '.rolls', 'eff: true — нужен сам эффект eff и сложность dc');
        }
        for (const x of (rolls === null || rolls === void 0 ? void 0 : rolls.vs) || [])
            oneOf(r, p + '.rolls.vs', x, Object.keys(D.TAGS), 'против чего бросок');
        for (const id of twins || [])
            if (!rules.acts.has(id))
                r.add(p + '.twins', `умения «${id}» нет`);
        if (mine !== undefined && mine !== 'prof')
            r.add(p + '.mine', "только 'prof'");
    }
    for (const s of bundle.spells || [])
        spellRec(r, s, ctx);
    for (const x of bundle.items || [])
        itemRec(r, x, ctx);
    for (const x of bundle.creatures || [])
        creatureRec(r, x, ctx);
    for (const job of ctx.jobs)
        job();
    return r.errs;
}
export function checkModList(rules, path, list) {
    const r = new Report();
    const ctx = new Ctx(rules);
    mods(r, path, list, ctx);
    for (const job of ctx.jobs)
        job();
    return r.errs;
}
export { Report, isObj, isInt, shape };
