// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/places.js
import { grantOk } from './actions.js';
export { grantOk };
import { bodyBasic, wornAct } from './forms.js';
import { quickOff } from './when.js';
import { fightSpell, itemCast, turnCost } from './ready.js';
import { DRAKE, isDrake } from './drake.js';
import { STORED } from './artificer.js';
export { fightSpell, turnCost };
export const SIDE_PLACES = ['side.acts', 'side.spells', 'side.items', 'side.later'];
export const TRAY_PLACES = ['tray.before', 'tray.more'];
export const RIGHT_PLACES = ['right.acts', 'right.spells', 'right.items', 'right.feats'];
export const SUM_PLACES = ['sum.action', 'sum.basic', 'sum.bonus', 'sum.reaction', 'sum.auto', 'sum.trait', 'sum.call'];
export const FIGHT_PLACES = ['fight.action', 'fight.bonus', 'fight.reaction', 'fight.elements', 'fight.class'];
export const PSI_POOLS = ['psionic-energy', 'soulknife-energy'];
export const PSI_BACK = ['psi-replenish', 'psionic-recover'];
export const BAR_POOLS = [...PSI_POOLS, 'soul-trinkets'];
export const ASTRAL = ['arms-of-the-astral-self', 'visage-of-the-astral-self', 'awakened-astral-self'];
const IN_BAR = [...PSI_BACK, ...ASTRAL, 'soul-trinket-question'];
export const ECHO_ACTS = ['echo-swap', 'unleash-incarnation', 'echo-avatar'];
const WARD_ACTS = ['arcane-ward', 'projected-ward'];
export const DRAKE_ACTS = ['drakes-breath', 'reflexive-resistance'];
const shut = (sheet, rules, id) => {
    var _a, _b;
    return (sheet.acts || []).some((v) => v.id === id && v.ok === false)
        && [...String(((_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.if) || '').matchAll(/(?:^|& *)act:([\w-]+)/g)].some((m) => { var _a, _b; return (_b = (_a = rules.acts.get(m[1])) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.spot; });
};
const stored = (sheet, id) => (sheet.spells || []).some((x) => x.id === id && x.by === STORED);
const spellCost = (sheet, rec) => turnCost(rec, (sheet.spells || []).filter((s) => s.id === rec.id)) || (stored(sheet, rec.id) ? 'action' : '');
const elsewhere = (sheet, rules, id) => {
    var _a, _b;
    return ['bar', 'window'].includes((_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.spot) || shut(sheet, rules, id) || IN_BAR.includes(id) || ECHO_ACTS.includes(id) || WARD_ACTS.includes(id)
        || ([DRAKE, ...DRAKE_ACTS].includes(id) && (sheet.sum || []).some(isDrake));
};
const door = (rules, id) => { var _a, _b; return ((_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.spot) === 'door'; };
const ELEMENT_SEATS = 4;
export const ELEMENT_ANY = 'elemental-attunement';
export const isElement = (rules, a) => { var _a, _b, _c, _d; return (a === null || a === void 0 ? void 0 : a.id) === ELEMENT_ANY || (((_a = a === null || a === void 0 ? void 0 : a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'option' && !a.when && ((_d = (_c = (_b = rules.options) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, a.src.id)) === null || _d === void 0 ? void 0 : _d.grp) === 'elemental-discipline'); };
const formOf = (hero, sheet) => { var _a; return (((_a = hero.state) === null || _a === void 0 ? void 0 : _a.form) && sheet.form && !sheet.form.missing ? sheet.form : null); };
export function heldWeapon(hero, a) {
    var _a;
    if (a.kind !== 'weapon')
        return true;
    const it = (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === a.uid);
    return !!it && ['main', 'off', 'both'].includes(it.eq);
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
        return (used === null || used === void 0 ? void 0 : used.twf) && quickOff(used, a) ? 'free' : 'bonus';
    if (a.kind === 'creature')
        return a.cost || 'action';
    if (a.kind !== 'spell')
        return 'action';
    return a.cost || ((_c = rules.spells.get(a.with)) === null || _c === void 0 ? void 0 : _c.time) || 'action';
}
export function atkLeft(hero, a) {
    var _a;
    const t = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.turn, u = t === null || t === void 0 ? void 0 : t.used;
    return !!(t === null || t === void 0 ? void 0 : t.me) && a.kind !== 'spell' && (u === null || u === void 0 ? void 0 : u.atk) > 0 && (!u.per || u.per === a.uid) && !(a.one && (u.one || []).includes(a.uid));
}
export function fightAttacks(hero, sheet) {
    const form = formOf(hero, sheet);
    const all = (sheet.attacks || []).filter((a) => (a.kind !== 'weapon' || a.ready || a.away) && !(a.kind === 'act' && a.ok === false));
    if (form)
        all.unshift(...form.attacks);
    const rank = (a) => (a.kind === 'creature' ? -1 : a.kind === 'weapon' ? (a.away ? 3 : heldWeapon(hero, a) ? 0 : 2) : a.kind === 'spell' || a.kind === 'act' ? 1 : 4);
    const sorted = all.map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || (x.a.lvl || 0) - (y.a.lvl || 0) || x.i - y.i).map((x) => x.a);
    const seen = new Set();
    const best = new Map();
    const strong = (a) => (a.dc || a.hit || 0) + (a.cls ? 0.5 : 0);
    for (const a of sorted)
        if (a.kind === 'spell' && (!best.has(a.with) || strong(a) > strong(best.get(a.with))))
            best.set(a.with, a);
    return sorted.filter((a) => {
        if (a.kind === 'spell')
            return best.get(a.with) === a;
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
export function fightMore(sheet, rules, hero = {}) {
    var _a;
    const inAtk = new Set((sheet.attacks || []).filter((a) => a.kind === 'spell').map((a) => a.with));
    const out = [];
    const seen = new Set();
    for (const sp of sheet.spells || []) {
        if (seen.has(sp.id) || inAtk.has(sp.id))
            continue;
        const rec = rules.spells.get(sp.id);
        if (!rec)
            continue;
        const cost = spellCost(sheet, rec);
        if (!cost)
            continue;
        seen.add(sp.id);
        out.push({ kind: 'spell', rec, sp, cost, ...(fightSpell({ ...rec, time: cost }) || stored(sheet, rec.id) ? {} : { calm: true }) });
    }
    out.sort((x, y) => x.rec.lvl - y.rec.lvl || x.rec.n.localeCompare(y.rec.n, 'ru'));
    for (const a of actsOnce(hero, sheet, rules)) {
        if (a.id.startsWith('mm-') || (a.when && ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) !== 'creature' && !door(rules, a.id)) || a.cost === 'auto' || !a.cost || seen.has(a.id))
            continue;
        if (a.row)
            continue;
        if (wornAct(sheet, a.id))
            continue;
        if (a.item && a.ok === false)
            continue;
        if (a.stow)
            continue;
        if (ammoAct(rules, a))
            continue;
        if (!['action', 'bonus', 'reaction', 'free'].includes(a.cost))
            continue;
        seen.add(a.id);
        out.push({ kind: 'act', act: a, cost: a.cost, ...(itemCast(a) && !fightSpell(rules.spells.get(a.spell) || {}) ? { calm: true } : {}) });
    }
    return out;
}
const isCls = (a) => { var _a; return !a.item && ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) !== 'creature'; };
export function actsOnce(hero, sheet, rules) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const acts = (sheet.acts || []);
    const hide = new Set();
    for (const a of acts) {
        const ways = actWays(sheet, rules, a);
        if (ways.length < 2)
            continue;
        const t = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.turn;
        const face = ((t === null || t === void 0 ? void 0 : t.me) && ways.find((x) => { var _a; return !((_a = t.used) === null || _a === void 0 ? void 0 : _a[x.cost]); })) || ways[0];
        for (const x of ways)
            if (x !== face)
                hide.add(x);
    }
    const byMode = new Map();
    for (const a of acts) {
        const m = /(?:^|& *)mode:([\w-]+)=([\w-]+)/.exec(String(((_e = (_d = (_c = (_b = rules.acts) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, a.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.if) || ''));
        if (!m || !a.n)
            continue;
        const key = `${(_f = a.src) === null || _f === void 0 ? void 0 : _f.id}|${a.n}|${m[1]}`;
        byMode.set(key, [...(byMode.get(key) || []), { a, on: ((_h = (_g = hero.state) === null || _g === void 0 ? void 0 : _g.modes) === null || _h === void 0 ? void 0 : _h[m[1]]) === m[2] }]);
    }
    for (const l of byMode.values()) {
        const face = l.find((x) => x.on) || l[0];
        for (const x of l)
            if (x !== face)
                hide.add(x.a);
    }
    const one = new Map();
    for (const id of Object.keys(ONE_TILE)) {
        const g = actGroup(sheet, rules, id);
        if (!g)
            continue;
        const pick = g.ways.filter((x) => !x.when && !hide.has(x));
        const face = pick.find((x) => x.cost === 'action') || pick[0];
        if (!face)
            continue;
        for (const x of g.ways)
            if (x !== face)
                hide.add(x);
        one.set(face, { ...face, one: g });
    }
    if (!hide.size && !one.size)
        return acts;
    return acts.filter((a) => !hide.has(a)).map((a) => one.get(a) || a);
}
const ONE_TILE = { 'lay-on-hands': 'Наложение рук', 'channel-divinity': 'Божественный канал' };
export function actGroup(sheet, rules, x) {
    var _a;
    const id = typeof x === 'string' ? x : x.item ? undefined : (x.pay || []).map((p) => p.res).find((r) => typeof r === 'string' && ONE_TILE[r]);
    if (!id || !((_a = sheet.res) === null || _a === void 0 ? void 0 : _a[id]))
        return null;
    const ways = (sheet.acts || []).filter((a) => !a.item && a.cost !== 'auto' && (a.pay || []).some((p) => p.res === id));
    return ways.length > 1 ? { id, n: ONE_TILE[id], ways } : null;
}
export function actWays(sheet, rules, act) {
    const as = (a) => { var _a, _b, _c, _d; return (_d = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.as; };
    const base = as(act) || act.id;
    const acts = (sheet.acts || []);
    const fast = acts.filter((a) => as(a) === base);
    const own = fast.length ? acts.find((a) => a.id === base) : null;
    return own ? [...fast, own] : [act];
}
const USERS = new WeakMap();
export function poolUsers(sheet, rules) {
    var _a;
    const hit = USERS.get(sheet);
    if (hit)
        return hit;
    const users = new Map();
    for (const x of fightMore(sheet, rules)) {
        if (x.kind !== 'act' || !isCls(x.act))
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
export const fightPrefs = (hero, look) => { var _a, _b, _c; return (look ? (_b = (_a = hero.prefs) === null || _a === void 0 ? void 0 : _a.forms) === null || _b === void 0 ? void 0 : _b[look.key] : (_c = hero.prefs) === null || _c === void 0 ? void 0 : _c.fight) || {}; };
export function fightNew(mine, was, now, max) {
    const names = (x) => [x.key, ...(x.also || [])];
    return Object.fromEntries(Object.entries(mine).map(([k, list]) => {
        const f = (k);
        if (!list.length || !now[f])
            return [k, list];
        const had = new Set([...was[f].all.flatMap(names), ...list]);
        return [k, [...list, ...now[f].items.filter((x) => x.kind !== 'basic' && !names(x).some((n) => had.has(n))).map((x) => x.key)].slice(0, Math.max(max, list.length))];
    }));
}
function picked(keys, all, auto = all) {
    if (!keys)
        return { items: auto, picked: false };
    const at = new Map(all.flatMap((x) => [x.key, ...(x.also || [])].map((key) => ([key, x]))));
    return { items: ([...new Set(keys.map((key) => at.get(key)).filter((x) => !!x))]), picked: true };
}
const asks = (rules, id, word) => {
    var _a, _b;
    const [k, v] = word.split(':');
    return String(((_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.if) || '').split('&').some((t) => {
        const [tk, tv] = t.trim().split(':');
        return tk === k && (v === undefined || (tv || '').split('|').includes(v));
    });
};
export function fightPlaces(hero, sheet, rules) {
    const look = sheet.look || null;
    const beast = !!look && !look.own;
    const ofLook = (act) => { var _a; return !!act && (beast ? ((_a = act.src) === null || _a === void 0 ? void 0 : _a.kind) === 'creature' || asks(rules, act.id, 'form') : !!look && (act.from === look.id || asks(rules, act.id, `act:${look.key}`))); };
    const by = { action: [], bonus: [], reaction: [] };
    const put = (x) => {
        const k = x.cost === 'bonus' || x.cost === 'reaction' ? x.cost : 'action';
        by[k].push({ ...x, place: 'fight.' + k });
    };
    const atks = fightAttacks(hero, sheet);
    const armed = atks.some((a) => a.kind === 'creature' || (a.kind === 'weapon' && heldWeapon(hero, a)));
    const other = armed || atks.some((a) => a.kind === 'spell');
    const fist = (a) => (a.nat || (!armed && /d/.test(a.dmg || '')) || (!other && !atks.some((x) => x.kind === 'weapon')) ? 0 : 4);
    const byId = new Map((sheet.acts || []).map((x) => [x.id, x]));
    for (const a of atks) {
        if (a.kind === 'act' && elsewhere(sheet, rules, a.act))
            continue;
        if (a.kind === 'spell' && rules.spells.get(a.with) && !spellCost(sheet, rules.spells.get(a.with)))
            continue;
        const rank = a.kind === 'creature' || (a.kind === 'act' && ofLook(byId.get(a.act))) ? -1 : a.kind === 'weapon' ? (heldWeapon(hero, a) ? 0 : 5) : a.kind === 'spell' && stored(sheet, a.with) ? 0.5 : a.kind === 'spell' || a.kind === 'act' ? 1 : fist(a);
        put({ key: `atk:${a.uid || a.with}`, kind: 'atk', cost: attackCost(hero, rules, a), rank, a });
    }
    const cls = [];
    const more = fightMore(sheet, rules, hero);
    const known = more.filter((x) => x.kind === 'act' && isElement(rules, x.act)).map((x) => (x).act);
    const at = (a) => { var _a, _b, _c, _d; return ((_d = (_b = (_a = rules.options) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = a.src) === null || _c === void 0 ? void 0 : _c.id)) === null || _d === void 0 ? void 0 : _d.lvl) || 0; };
    const learned = known.filter((a) => a.id !== ELEMENT_ANY).sort((a, b) => at(a) - at(b));
    const seats = [...learned, ...(learned.length < ELEMENT_SEATS ? known.filter((a) => a.id === ELEMENT_ANY) : [])];
    const elements = seats.map((a, i) => ({ key: `act:${a.id}`, place: 'fight.elements', kind: 'act', cost: a.cost, rank: i, act: a, g: poolOf(sheet, rules, a) }));
    for (const x of more) {
        if (x.kind === 'act' && (elsewhere(sheet, rules, x.act.id) || seats.includes(x.act)))
            continue;
        if (x.kind === 'act' && isCls(x.act)) {
            const g = x.act.one;
            if (g) {
                cls.push({ key: `act:${g.id}`, also: g.ways.map((a) => `act:${a.id}`), place: 'fight.class', kind: 'act', cost: x.act.cost, rank: 0, act: x.act, g: 'own' });
                continue;
            }
            const ways = actWays(sheet, rules, x.act);
            cls.push({ key: `act:${(ways[ways.length - 1]).id}`, ...(ways.length > 1 ? { also: ways.map((a) => `act:${a.id}`) } : {}), place: 'fight.class', kind: 'act', cost: x.act.cost, rank: ofLook(x.act) ? -1 : 0, act: x.act, g: poolOf(sheet, rules, x.act) });
            continue;
        }
        if (x.kind === 'spell')
            put({ key: `spell:${x.rec.id}`, kind: 'spell', cost: x.cost, rank: stored(sheet, x.rec.id) ? 0.5 : 2, rec: x.rec, sp: x.sp, ...(x.calm ? { calm: true } : {}) });
        else
            put({ key: `act:${x.act.id}`, kind: 'act', cost: x.cost, rank: ofLook(x.act) ? -0.5 : 3, act: x.act, ...(x.calm ? { calm: true } : {}) });
    }
    for (const k of Object.keys(by))
        by[k].sort((x, y) => x.rank - y.rank);
    const own = by.reaction.slice();
    if (!bodyBasic(sheet.body, 'opportunity', rules))
        by.reaction.push({ key: 'basic:opportunity', place: 'fight.reaction', kind: 'basic', id: 'opportunity', cost: 'reaction', rank: 9 });
    const users = poolUsers(sheet, rules);
    const pools = [...users.keys()].filter((id) => { var _a; return (((_a = users.get(id)) === null || _a === void 0 ? void 0 : _a.length) || 0) > 1; });
    const ki = elements.length ? pools.filter((id) => String(id) === 'ki') : [];
    const order = [...ki, 'own', 'none', ...pools.filter((id) => !ki.includes(id))];
    const drawn = (x) => { var _a, _b, _c, _d; return !!((_d = (_c = (_b = rules.acts.get((_a = x.act) === null || _a === void 0 ? void 0 : _a.from)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff) === null || _d === void 0 ? void 0 : _d.rows); };
    const rank = (x) => (door(rules, x.act.id) ? -1 : drawn(x) ? 0.5 : order.indexOf(x.g || 'none'));
    const body = (x) => { var _a; return (((_a = x.act) === null || _a === void 0 ? void 0 : _a.form) ? 0 : 1); };
    const auto = cls.map((x, i) => ({ x, i })).sort((a, b) => a.x.rank - b.x.rank || rank(a.x) - rank(b.x) || body(a.x) - body(b.x) || a.i - b.i).map((y) => y.x);
    const can = beast ? auto : auto.filter((x) => !asks(rules, x.act.id, 'form'));
    const keen = (l) => { const k = l.filter((x) => !x.calm); return k.length ? k : l; };
    const f = {
        action: { all: by.action, auto: keen(by.action) }, bonus: { all: by.bonus, auto: keen(by.bonus) },
        reaction: { all: by.reaction, auto: keen(own.length && !beast ? own : by.reaction) }, cls: { all: auto, auto: can },
    };
    const base = fightPrefs(hero);
    const mine = fightPrefs(hero, look);
    const mk = (k) => {
        const { all, auto: own1 } = f[k];
        const id = k === 'cls' ? 'fight.class' : 'fight.' + k;
        if (mine[k])
            return { id, all, ...picked(mine[k], all), mine: true };
        if (!look || beast)
            return { id, all, ...picked(undefined, all, own1) };
        const was = picked(base[k], all, own1);
        const first = own1.filter((x) => x.rank < 0 && !was.items.includes(x));
        return { id, all, items: [...first, ...was.items], picked: was.picked };
    };
    return { action: mk('action'), bonus: mk('bonus'), reaction: mk('reaction'), cls: mk('cls'),
        elements: { id: 'fight.elements', all: elements, items: elements, picked: false }, pools };
}
export function callList(sheet, rules) {
    var _a, _b, _c, _d;
    const out = [];
    for (const sp of sheet.spells || []) {
        const rec = rules.spells.get(sp.id);
        if ((rec === null || rec === void 0 ? void 0 : rec.summon) && !out.some((y) => y.kind === 'spell' && y.rec.id === rec.id))
            out.push({ kind: 'spell', rec, sp, cost: (_b = (_a = (sheet.spells || []).find((s) => s.id === rec.id && s.time)) === null || _a === void 0 ? void 0 : _a.time) !== null && _b !== void 0 ? _b : rec.time });
    }
    for (const a of sheet.acts || []) {
        if ((_d = (_c = rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.summon)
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
