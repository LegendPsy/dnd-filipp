// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/places.js
import { grantFits } from './actions.js';
export const SIDE_PLACES = ['side.acts', 'side.spells', 'side.items', 'side.later'];
export const TRAY_PLACES = ['tray.before', 'tray.more'];
export const RIGHT_PLACES = ['right.acts', 'right.spells', 'right.book', 'right.items', 'right.feats'];
export const SUM_PLACES = ['sum.action', 'sum.bonus', 'sum.reaction', 'sum.auto', 'sum.call'];
export const FIGHT_PLACES = ['fight.action', 'fight.bonus', 'fight.reaction', 'fight.class'];
const formOf = (hero, sheet) => { var _a; return (((_a = hero.state) === null || _a === void 0 ? void 0 : _a.form) && sheet.form && !sheet.form.missing ? sheet.form : null); };
export function fightSpell(rec) {
    var _a;
    if (rec.where && !rec.where.includes('fight'))
        return false;
    if ((_a = rec.where) === null || _a === void 0 ? void 0 : _a.includes('fight'))
        return true;
    return !!(rec.eff || rec.heal || rec.cond || rec.summon || rec.atk || rec.dmg || rec.area) || rec.time === 'bonus' || rec.time === 'reaction';
}
export function heldWeapon(hero, a) {
    var _a;
    if (a.kind !== 'weapon')
        return true;
    const it = (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === a.uid);
    return !!it && ['main', 'off', 'both'].includes(it.eq);
}
export function grantOk(only, a) {
    if (only === 'thrown')
        return a.kind === 'weapon' && ((a.range === 'ranged' && (a.props || []).includes('thrown')) || (!!a.throw && !a.throw.impro));
    return grantFits(only, a);
}
export function attackCost(hero, rules, a) {
    var _a, _b, _c;
    const used = (_b = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used;
    const g = used === null || used === void 0 ? void 0 : used.grant;
    if ((g === null || g === void 0 ? void 0 : g.n) > 0 && a.kind !== 'spell' && grantOk(g.only, a))
        return 'free';
    if (a.kind === 'act') {
        const again = used === null || used === void 0 ? void 0 : used.again;
        return (again === null || again === void 0 ? void 0 : again.with) === a.with && again.n > 0 ? 'free' : a.cost || 'action';
    }
    if (a.kind === 'weapon' && a.hand === 'off')
        return 'bonus';
    if (a.kind !== 'spell')
        return 'action';
    return ((_c = rules.spells.get(a.with)) === null || _c === void 0 ? void 0 : _c.time) || 'action';
}
export function fightAttacks(hero, sheet) {
    const form = formOf(hero, sheet);
    if (form)
        return (form.attacks);
    const all = (sheet.attacks || []).filter((a) => (a.kind !== 'weapon' || a.ready || a.away) && !(a.kind === 'act' && a.ok === false));
    const rank = (a) => (a.kind === 'weapon' ? (a.away ? 3 : heldWeapon(hero, a) ? 0 : 2) : a.kind === 'spell' || a.kind === 'act' ? 1 : 4);
    const sorted = all.map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || (x.a.lvl || 0) - (y.a.lvl || 0) || x.i - y.i).map((x) => x.a);
    const seen = new Set();
    return sorted.filter((a) => {
        if (a.kind !== 'weapon')
            return true;
        const k = `${a.away ? 'away:' : ''}${a.with}`;
        if (seen.has(k) && !(a.eq && !a.away))
            return false;
        seen.add(k);
        return true;
    });
}
const ammoAct = (rules, a) => { var _a, _b, _c, _d; return !!a.item && ((_d = (_b = (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = a.src) === null || _c === void 0 ? void 0 : _c.id)) === null || _d === void 0 ? void 0 : _d.cat) === 'ammo'; };
export function fightMore(sheet, rules) {
    var _a;
    const inAtk = new Set((sheet.attacks || []).filter((a) => a.kind === 'spell').map((a) => a.with));
    const out = [];
    const seen = new Set();
    for (const sp of sheet.spells || []) {
        if (seen.has(sp.id) || inAtk.has(sp.id))
            continue;
        const rec = rules.spells.get(sp.id);
        if (!rec || !fightSpell(rec))
            continue;
        seen.add(sp.id);
        out.push({ kind: 'spell', rec, sp, cost: rec.time });
    }
    out.sort((x, y) => x.rec.lvl - y.rec.lvl || x.rec.n.localeCompare(y.rec.n, 'ru'));
    for (const a of sheet.acts || []) {
        if (((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'option' || a.when || a.cost === 'auto' || !a.cost || seen.has(a.id))
            continue;
        if (a.row)
            continue;
        if (a.item && a.ok === false)
            continue;
        if (ammoAct(rules, a))
            continue;
        if (!['action', 'bonus', 'reaction', 'free'].includes(a.cost))
            continue;
        if (a.item && a.spell && !fightSpell(rules.spells.get(a.spell) || {}))
            continue;
        seen.add(a.id);
        out.push({ kind: 'act', act: a, cost: a.cost });
    }
    return out;
}
const USERS = new WeakMap();
export function poolUsers(sheet, rules) {
    var _a;
    const hit = USERS.get(sheet);
    if (hit)
        return hit;
    const users = new Map();
    for (const x of fightMore(sheet, rules)) {
        if (x.kind !== 'act' || x.act.item)
            continue;
        for (const p of x.act.pay || []) {
            if (!p.res || !((_a = sheet.res) === null || _a === void 0 ? void 0 : _a[p.res]))
                continue;
            const u = users.get(p.res) || [];
            if (!u.includes(x.act))
                u.push(x.act);
            users.set(p.res, u);
        }
    }
    USERS.set(sheet, users);
    return users;
}
export function poolOf(sheet, rules, a) {
    var _a;
    const users = poolUsers(sheet, rules);
    const shared = (a.pay || []).map((p) => p.res).find((id) => { var _a; return (((_a = users.get(id)) === null || _a === void 0 ? void 0 : _a.length) || 0) > 1; });
    if (shared)
        return (shared);
    if ((a.pay || []).some((p) => users.has(p.res)))
        return 'own';
    return a.res && ((_a = sheet.res) === null || _a === void 0 ? void 0 : _a[a.res]) ? 'own' : 'none';
}
function picked(hero, k, all, auto = all) {
    var _a, _b;
    const keys = (_b = (_a = hero.prefs) === null || _a === void 0 ? void 0 : _a.fight) === null || _b === void 0 ? void 0 : _b[k];
    if (!keys)
        return { items: auto, picked: false };
    const at = new Map(all.map((x) => [x.key, x]));
    return { items: (keys.map((key) => at.get(key)).filter((x) => !!x)), picked: true };
}
function offForm(hero, rules, act) {
    var _a, _b, _c, _d, _e;
    if ((_a = hero.state) === null || _a === void 0 ? void 0 : _a.form)
        return !!(act === null || act === void 0 ? void 0 : act.form);
    return String(((_e = (_d = (_c = (_b = rules.acts) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, act === null || act === void 0 ? void 0 : act.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.if) || '').split('&').some((t) => t.trim() === 'form');
}
export function fightPlaces(hero, sheet, rules) {
    const by = { action: [], bonus: [], reaction: [] };
    const put = (x) => {
        const k = x.cost === 'bonus' || x.cost === 'reaction' ? x.cost : 'action';
        by[k].push({ ...x, place: 'fight.' + k });
    };
    const atks = fightAttacks(hero, sheet);
    const armed = atks.some((a) => a.kind === 'weapon' && heldWeapon(hero, a));
    const other = armed || atks.some((a) => a.kind === 'spell');
    const fist = (a) => ((!armed && /d/.test(a.dmg || '')) || (!other && !atks.some((x) => x.kind === 'weapon')) ? 0 : 4);
    for (const a of atks) {
        const rank = a.kind === 'weapon' ? (heldWeapon(hero, a) ? 0 : 5) : a.kind === 'spell' || a.kind === 'act' ? 1 : fist(a);
        put({ key: `atk:${a.uid || a.with}`, kind: 'atk', cost: attackCost(hero, rules, a), rank, a });
    }
    const cls = [];
    for (const x of fightMore(sheet, rules)) {
        if (x.kind === 'act' && !x.act.item) {
            cls.push({ key: `act:${x.act.id}`, place: 'fight.class', kind: 'act', cost: x.act.cost, rank: 0, act: x.act, g: poolOf(sheet, rules, x.act) });
            continue;
        }
        if (x.kind === 'spell')
            put({ key: `spell:${x.rec.id}`, kind: 'spell', cost: x.cost, rank: 2, rec: x.rec, sp: x.sp });
        else
            put({ key: `act:${x.act.id}`, kind: 'act', cost: x.cost, rank: 3, act: x.act });
    }
    for (const k of Object.keys(by))
        by[k].sort((x, y) => x.rank - y.rank);
    const own = by.reaction.slice();
    by.reaction.push({ key: 'basic:opportunity', place: 'fight.reaction', kind: 'basic', id: 'opportunity', cost: 'reaction', rank: 9 });
    const mk = (k, auto = by[k]) => ({ id: 'fight.' + k, all: by[k], ...picked(hero, k, by[k], auto) });
    const action = mk('action'), bonus = mk('bonus'), reaction = mk('reaction', own.length ? own : by.reaction);
    const users = poolUsers(sheet, rules);
    const pools = [...users.keys()].filter((id) => { var _a; return (((_a = users.get(id)) === null || _a === void 0 ? void 0 : _a.length) || 0) > 1; });
    const order = ['own', 'none', ...pools];
    const rank = (x) => order.indexOf(x.g || 'none');
    const body = (x) => { var _a; return (((_a = x.act) === null || _a === void 0 ? void 0 : _a.form) ? 0 : 1); };
    const sorted = cls.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || body(a.x) - body(b.x) || a.i - b.i).map((y) => y.x);
    const auto = sorted.filter((x) => !offForm(hero, rules, x.act));
    return { action, bonus, reaction, cls: { id: 'fight.class', all: sorted, ...picked(hero, 'cls', cls, auto) }, pools };
}
export function callList(sheet, rules) {
    var _a, _b;
    const out = [];
    for (const sp of sheet.spells || []) {
        const rec = rules.spells.get(sp.id);
        if ((rec === null || rec === void 0 ? void 0 : rec.summon) && !out.some((y) => y.kind === 'spell' && y.rec.id === rec.id))
            out.push({ kind: 'spell', rec, sp, cost: rec.time });
    }
    for (const a of sheet.acts || []) {
        if ((_b = (_a = rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.summon)
            out.push({ kind: 'act', act: a, cost: a.cost });
    }
    return out.sort((p, q) => { var _a, _b, _c, _d; return ((_b = (_a = p.rec) === null || _a === void 0 ? void 0 : _a.lvl) !== null && _b !== void 0 ? _b : 0) - ((_d = (_c = q.rec) === null || _c === void 0 ? void 0 : _c.lvl) !== null && _d !== void 0 ? _d : 0); });
}
export function summonPlaces(sheet, rules) {
    const call = callList(sheet, rules).map((x) => (x.kind === 'spell'
        ? { key: `spell:${x.rec.id}`, place: 'sum.call', kind: 'spell', cost: x.cost, rank: 0, rec: x.rec, sp: x.sp }
        : { key: `act:${x.act.id}`, place: 'sum.call', kind: 'act', cost: x.cost, rank: 0, act: x.act }));
    return { call: { id: 'sum.call', all: call, items: call, picked: false } };
}
