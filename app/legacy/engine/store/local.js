// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/local.js
export const KEY = {
    hero: (id) => 'app-hero:' + id,
    prev: (id) => 'app-hero-prev:' + id,
    list: 'app-heroes',
    grow: (id) => 'app-grow:' + id,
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
export function readLocal(kv, id) {
    const main = parse(safeGet(kv, KEY.hero(id)));
    const rec = main || parse(safeGet(kv, KEY.prev(id)));
    if (!rec)
        return null;
    return {
        hero: rec.hero,
        past: Array.isArray(rec.past) ? rec.past : [],
        rev: Number.isInteger(rec.rev) ? rec.rev : 0,
        dirty: main ? !!rec.dirty : true,
        at: Number(rec.at) || 0,
        ...(Number.isInteger(rec.steps) ? { steps: rec.steps } : {}),
        ...(rec.box && Array.isArray(rec.box.wait) && Array.isArray(rec.box.led) ? { box: rec.box } : {}),
        ...(Number.isInteger(rec.num) ? { num: rec.num } : {}),
        ...(Array.isArray(rec.nums) ? { nums: rec.nums } : {}),
    };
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
    const old = safeGet(kv, KEY.hero(id));
    if (old && parse(old)) {
        try {
            kv.setItem(KEY.prev(id), old);
        }
        catch (_a) {
            try {
                kv.removeItem(KEY.prev(id));
            }
            catch (_b) { }
        }
    }
    try {
        kv.setItem(KEY.hero(id), JSON.stringify(rec));
        listTouch(kv, id, rec.hero, rec.at);
        return { ok: true };
    }
    catch (_c) {
        try {
            kv.removeItem(KEY.prev(id));
            kv.setItem(KEY.hero(id), JSON.stringify({ ...rec, past: [], ...(rec.nums ? { nums: [] } : {}) }));
            listTouch(kv, id, rec.hero, rec.at);
            return { ok: true, trimmed: true };
        }
        catch (_d) {
            return { ok: false };
        }
    }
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
    for (const k of [KEY.hero(id), KEY.prev(id), KEY.grow(id)]) {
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
    const list = listLocal(kv).filter((x) => x.id !== id);
    list.unshift({ id, name, at });
    try {
        kv.setItem(KEY.list, JSON.stringify(list));
    }
    catch (_b) { }
}
