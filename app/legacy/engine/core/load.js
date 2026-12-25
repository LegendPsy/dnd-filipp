// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/load.js
const recOf = (rules, it) => (it.id !== undefined ? rules.items.get(it.id) : undefined);
function recWeight(rules, rec) {
    var _a;
    if (!rec)
        return 0;
    if (rec.cat === 'pack')
        return (rec.contains || []).reduce((s, x) => { var _a, _b, _c; return s + ((_b = (_a = rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.lb) !== null && _b !== void 0 ? _b : 0) * ((_c = x.n) !== null && _c !== void 0 ? _c : 1); }, 0);
    return (_a = rec.lb) !== null && _a !== void 0 ? _a : 0;
}
export const isMount = (rules, it) => { var _a; return ((_a = recOf(rules, it)) === null || _a === void 0 ? void 0 : _a.cat) === 'mount'; };
export function ownWeight(rules, it) {
    var _a, _b;
    const rec = recOf(rules, it);
    if (!rec || rec.cat === 'mount')
        return 0;
    return (recWeight(rules, rec) / ((_a = rec.qty) !== null && _a !== void 0 ? _a : 1)) * ((_b = it.n) !== null && _b !== void 0 ? _b : 1);
}
export const boxOf = (rules, it) => { var _a; return (_a = recOf(rules, it)) === null || _a === void 0 ? void 0 : _a.box; };
export function boxContents(rules, items, uid) {
    var _a;
    let lb = 0;
    let n = 0;
    const uids = [];
    for (const it of items) {
        if (it.in !== uid || it.uid === uid)
            continue;
        uids.push(it.uid);
        lb += ownWeight(rules, it);
        n += (_a = it.n) !== null && _a !== void 0 ? _a : 1;
        if (boxOf(rules, it) && !boxOf(rules, it).fixed)
            lb += boxContents(rules, items, it.uid).lb;
    }
    return { lb, n, uids };
}
export function isInside(items, it, box) {
    const seen = new Set();
    let cur = it;
    while ((cur === null || cur === void 0 ? void 0 : cur.in) !== undefined && !seen.has(cur.uid)) {
        if (cur.in === box)
            return true;
        seen.add(cur.uid);
        cur = items.find((x) => x.uid === cur.in);
    }
    return false;
}
function inFixed(rules, items, it) {
    var _a;
    const seen = new Set();
    let cur = it;
    while ((cur === null || cur === void 0 ? void 0 : cur.in) !== undefined && !seen.has(cur.uid)) {
        seen.add(cur.uid);
        const box = items.find((x) => x.uid === cur.in);
        if (!box)
            return false;
        if ((_a = boxOf(rules, box)) === null || _a === void 0 ? void 0 : _a.fixed)
            return true;
        cur = box;
    }
    return false;
}
export function loadOf(hero, rules) {
    var _a, _b;
    const items = ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    let lbItems = 0;
    for (const it of items)
        if (!inFixed(rules, items, it))
            lbItems += ownWeight(rules, it);
    const coinsN = Object.values(((_b = hero.bag) === null || _b === void 0 ? void 0 : _b.money) || {}).reduce((s, v) => s + (Number(v) || 0), 0);
    const coins = coinsN / 50;
    const boxes = {};
    for (const it of items) {
        const b = boxOf(rules, it);
        if (!b)
            continue;
        const inside = boxContents(rules, items, it.uid);
        boxes[it.uid] = {
            lb: inside.lb, n: inside.n,
            ...(b.lb !== undefined ? { cap: b.lb } : {}), ...(b.n !== undefined ? { capN: b.n } : {}),
            over: (b.lb !== undefined && inside.lb > b.lb + 1e-9) || (b.n !== undefined && inside.n > b.n),
        };
    }
    return { lb: lbItems + coins, items: lbItems, coins, boxes };
}
export const RIFT = ['bag-of-holding', 'hewards-handy-haversack', 'portable-hole', 'hewards-hireling-armor', 'living-loot-satchel'];
