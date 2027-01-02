// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/local.js
export const KEY = {
    hero: (id) => 'app-hero:' + id,
    prev: (id) => 'app-hero-prev:' + id,
    list: 'app-heroes',
    grow: (id) => 'app-grow:' + id,
    use: (id) => 'app-use:' + id,
    fork: (id) => 'app-fork:' + id,
    gone: 'app-gone',
    mine: 'app-mine',
    goneHero: (id) => 'app-gone-hero:' + id,
};
export const MODE_KEY = {
    play: (id) => 'app-play:' + id,
    tab: (id) => 'app-mode:' + id,
};
function parse(s) {
    if (s == null)
        return null;
    try {
        const v = JSON.parse(s);
        return v && typeof v === 'object' && v.hero && typeof v.hero === 'object' ? v : null;
    }
    catch (_a) {
        return null;
    }
}
function pack(rec) {
    var _a, _b;
    const own = (_b = (_a = rec.hero) === null || _a === void 0 ? void 0 : _a.who) === null || _b === void 0 ? void 0 : _b.portrait;
    const pics = [];
    const past = rec.past.map((h) => {
        var _a;
        const p = (_a = h === null || h === void 0 ? void 0 : h.who) === null || _a === void 0 ? void 0 : _a.portrait;
        if (typeof p !== 'string' || !p)
            return h;
        let same = p === own ? 0 : pics.indexOf(p) + 1;
        if (!same && p !== own)
            same = pics.push(p);
        return { ...h, who: { ...h.who, portrait: { same } } };
    });
    return { ...rec, past, ...(pics.length ? { pics } : {}) };
}
function unpack(rec) {
    var _a;
    if (!Array.isArray(rec.past))
        return [];
    const pics = [(_a = rec.hero.who) === null || _a === void 0 ? void 0 : _a.portrait, ...(Array.isArray(rec.pics) ? rec.pics : [])];
    return rec.past.map((h) => {
        var _a, _b;
        const same = (_b = (_a = h === null || h === void 0 ? void 0 : h.who) === null || _a === void 0 ? void 0 : _a.portrait) === null || _b === void 0 ? void 0 : _b.same;
        if (same === undefined)
            return h;
        const { portrait, ...who } = h.who;
        return { ...h, who: typeof pics[same] === 'string' ? { ...who, portrait: pics[same] } : who };
    });
}
const slim = (rec) => {
    const { pics, ...r } = rec;
    return JSON.stringify({ ...r, past: [], ...(rec.nums ? { nums: [] } : {}) });
};
function trySet(kv, k, v) {
    try {
        kv.setItem(k, v);
        return true;
    }
    catch (_a) {
        return false;
    }
}
export function putRoom(kv, k, v, id = '') {
    var _a;
    if (trySet(kv, k, v))
        return true;
    const others = listLocal(kv).map((x) => x.id).filter((x) => x !== id).reverse();
    for (const x of others) {
        const rec = parse(safeGet(kv, KEY.hero(x)));
        if (((_a = rec === null || rec === void 0 ? void 0 : rec.past) === null || _a === void 0 ? void 0 : _a.length) && trySet(kv, KEY.hero(x), slim(rec)) && trySet(kv, k, v))
            return true;
    }
    for (const x of others) {
        if (safeGet(kv, KEY.prev(x)) == null || !parse(safeGet(kv, KEY.hero(x))))
            continue;
        kv.removeItem(KEY.prev(x));
        if (trySet(kv, k, v))
            return true;
    }
    for (const x of goneIds(kv)) {
        if (k === KEY.goneHero(x) || safeGet(kv, KEY.goneHero(x)) == null)
            continue;
        kv.removeItem(KEY.goneHero(x));
        if (trySet(kv, k, v))
            return true;
    }
    return false;
}
function goneIds(kv) {
    try {
        const v = JSON.parse(safeGet(kv, KEY.gone) || '[]');
        return Array.isArray(v) ? v.map((x) => x === null || x === void 0 ? void 0 : x.id).filter(Boolean).reverse() : [];
    }
    catch (_a) {
        return [];
    }
}
export function mineList(kv) {
    try {
        const v = JSON.parse(safeGet(kv, KEY.mine) || 'null');
        if (Array.isArray(v === null || v === void 0 ? void 0 : v.heroes))
            return { heroes: v.heroes, other: Array.isArray(v.other) ? v.other : [] };
    }
    catch (_a) { }
    return { heroes: [], other: [] };
}
export const isOwn = (kv, id, rec) => !!rec && !mineList(kv).other.includes(id) && (rec.own || rec.past.length > 0 || !rec.rev || safeGet(kv, MODE_KEY.play(id)) != null);
export const newerBox = (box) => (box ? { box: { ...box, led: [] }, ...(box.num ? { num: box.num, nums: ([]) } : {}) } : {});
export function readLocal(kv, id) {
    const main = parse(safeGet(kv, KEY.hero(id)));
    const rec = main || parse(safeGet(kv, KEY.prev(id)));
    if (!rec)
        return null;
    return {
        hero: rec.hero,
        past: unpack(rec),
        rev: Number.isInteger(rec.rev) ? rec.rev : 0,
        dirty: main ? !!rec.dirty : true,
        at: Number(rec.at) || 0,
        ...(rec.own ? { own: true } : {}),
        ...(rec.back ? { back: true } : {}),
        ...(Number.isInteger(rec.steps) ? { steps: rec.steps } : {}),
        ...(rec.box && Array.isArray(rec.box.wait) && Array.isArray(rec.box.led) ? { box: rec.box } : {}),
        ...(Number.isInteger(rec.num) ? { num: rec.num } : {}),
        ...(Array.isArray(rec.nums) ? { nums: rec.nums } : {}),
    };
}
export function markLocal(kv, id) {
    var _a, _b;
    const text = safeGet(kv, KEY.hero(id));
    return text == null ? null : (_b = (_a = /^\{"w":"([^"]*)"/.exec(text)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '';
}
export function readForks(kv, id) {
    try {
        const v = JSON.parse(safeGet(kv, KEY.fork(id)) || '[]');
        return Array.isArray(v) ? v.filter((x) => x === null || x === void 0 ? void 0 : x.hero) : [];
    }
    catch (_a) {
        return [];
    }
}
export function writeForks(kv, id, list) {
    if (list.length)
        return putRoom(kv, KEY.fork(id), JSON.stringify(list), id);
    try {
        kv.removeItem(KEY.fork(id));
    }
    catch (_a) { }
    return true;
}
function safeGet(kv, k) {
    try {
        return kv.getItem(k);
    }
    catch (_a) {
        return null;
    }
}
export function writeLocal(kv, id, rec) {
    const was = parse(safeGet(kv, KEY.hero(id)));
    if (was && !trySet(kv, KEY.prev(id), slim(was)))
        kv.removeItem(KEY.prev(id));
    const put = (text) => putRoom(kv, KEY.hero(id), text, id) && listTouch(kv, id, rec.hero, rec.at);
    if (put(JSON.stringify(pack(rec))))
        return { ok: true };
    if (was)
        kv.removeItem(KEY.prev(id));
    if (put(slim(rec)))
        return { ok: true, trimmed: true };
    if (!listLocal(kv).some((x) => x.id === id))
        kv.removeItem(KEY.hero(id));
    return { ok: false };
}
export function listLocal(kv) {
    try {
        const v = JSON.parse(safeGet(kv, KEY.list) || '[]');
        return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string') : [];
    }
    catch (_a) {
        return [];
    }
}
export function removeLocal(kv, id) {
    for (const k of [KEY.hero(id), KEY.prev(id), KEY.grow(id), KEY.use(id), KEY.fork(id)]) {
        try {
            kv.removeItem(k);
        }
        catch (_a) { }
    }
    try {
        kv.setItem(KEY.list, JSON.stringify(listLocal(kv).filter((x) => x.id !== id)));
    }
    catch (_b) { }
}
function listTouch(kv, id, hero, at) {
    var _a;
    const name = String(((_a = hero === null || hero === void 0 ? void 0 : hero.who) === null || _a === void 0 ? void 0 : _a.name) || '');
    const all = listLocal(kv), list = all.filter((x) => x.id !== id);
    list.unshift({ id, name, at });
    return putRoom(kv, KEY.list, JSON.stringify(list), id) || list.length === all.length;
}
