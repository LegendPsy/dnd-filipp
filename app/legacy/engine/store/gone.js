// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/gone.js
import { KEY, MODE_KEY, readLocal, removeLocal, writeLocal, isOwn } from './local.js';
export const GONE_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;
const now = (env) => (env.now ? env.now() : Date.now());
function read(kv, k) {
    try {
        return JSON.parse(kv.getItem(k) || 'null');
    }
    catch (_a) {
        return null;
    }
}
function write(kv, k, v) {
    try {
        if (v == null)
            kv.removeItem(k);
        else
            kv.setItem(k, JSON.stringify(v));
        return true;
    }
    catch (_a) {
        return false;
    }
}
const all = (kv) => {
    const v = read(kv, KEY.gone);
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string') : [];
};
function patch(kv, id, more) {
    write(kv, KEY.gone, all(kv).flatMap((x) => (x.id !== id ? [x] : more ? [{ ...x, ...more }] : [])));
    if (!more)
        write(kv, KEY.goneHero(id), null);
}
const listed = (kv, id) => all(kv).find((x) => x.id === id);
const back = (kv, id) => !!readLocal(kv, id);
export const isGone = (kv, id) => { var _a; return !!((_a = listed(kv, id)) === null || _a === void 0 ? void 0 : _a.own) && !back(kv, id); };
export const daysLeft = (x, t) => Math.ceil((x.at + GONE_DAYS * DAY - t) / DAY);
export function listGone(env) {
    const { kv } = env, t = now(env), out = [];
    for (const x of all(kv)) {
        if (back(kv, x.id))
            patch(kv, x.id, null);
        else if (x.own && !x.rev && !read(kv, KEY.goneHero(x.id)))
            patch(kv, x.id, null);
        else if (daysLeft(x, t) <= 0 && (x.sent || !x.own))
            patch(kv, x.id, null);
        else if (daysLeft(x, t) > 0)
            out.push(x);
    }
    return out;
}
export const goesFromServer = (kv, id) => isOwn(kv, id, readLocal(kv, id));
export function dropHero(id, env, o = {}) {
    var _a;
    const { kv } = env;
    const rec = readLocal(kv, id);
    if (rec) {
        const own = goesFromServer(kv, id);
        const x = { id, name: String(((_a = rec.hero.who) === null || _a === void 0 ? void 0 : _a.name) || ''), at: now(env), own, sent: false, rev: rec.rev, ...o };
        const list = [x, ...all(kv).filter((y) => y.id !== id)];
        const { past, nums, ...copy } = rec;
        try {
            kv.removeItem(KEY.prev(id));
        }
        catch (_b) { }
        const keep = () => (!own || write(kv, KEY.goneHero(id), { ...copy, past: [] })) && write(kv, KEY.gone, list);
        const kept = keep();
        removeLocal(kv, id);
        if (!kept)
            keep();
    }
    else
        removeLocal(kv, id);
    write(kv, MODE_KEY.play(id), null);
    if (env.tab)
        write(env.tab, MODE_KEY.tab(id), null);
}
export function tookAway({ kv }, id, o) {
    var _a;
    const rec = readLocal(kv, id), { keep, ...x } = o;
    if (!rec && listed(kv, id))
        return false;
    if (rec) {
        const { past, nums, ...copy } = rec;
        if (keep && !write(kv, KEY.goneHero(id), { ...copy, past: [] }))
            return false;
        removeLocal(kv, id);
        write(kv, MODE_KEY.play(id), null);
    }
    const name = String(((_a = rec === null || rec === void 0 ? void 0 : rec.hero.who) === null || _a === void 0 ? void 0 : _a.name) || o.name || '');
    return write(kv, KEY.gone, [{ ...x, id, name, own: true, sent: true }, ...all(kv).filter((y) => y.id !== id)].sort((a, b) => b.at - a.at));
}
export function dropHere(id, env, o = {}) {
    var _a, _b;
    const rec = readLocal(env.kv, id);
    tookAway(env, id, { at: now(env), rev: (rec === null || rec === void 0 ? void 0 : rec.rev) || 0, keep: !!rec && (rec.dirty || !!((_b = (_a = rec.box) === null || _a === void 0 ? void 0 : _a.wait) === null || _b === void 0 ? void 0 : _b.length)), ...o });
    if (env.tab)
        write(env.tab, MODE_KEY.tab(id), null);
}
export const unGone = (kv, id) => patch(kv, id, null);
export function dropAccount(kv) {
    for (const x of all(kv))
        if (x.own && x.sent && !x.test)
            patch(kv, x.id, null);
}
let sending = null;
export function sendGone(env) {
    sending !== null && sending !== void 0 ? sending : (sending = send(env).finally(() => { sending = null; }));
    return sending;
}
async function send({ kv, cloud }) {
    var _a, _b;
    if (!(cloud === null || cloud === void 0 ? void 0 : cloud.remove))
        return;
    for (const { id } of all(kv).filter((x) => x.own && !x.sent)) {
        if (back(kv, id))
            continue;
        const rec = read(kv, KEY.goneHero(id));
        let whole = !!rec && !((_b = (_a = rec.box) === null || _a === void 0 ? void 0 : _a.wait) === null || _b === void 0 ? void 0 : _b.length);
        if ((rec === null || rec === void 0 ? void 0 : rec.hero) && (rec.dirty || !rec.rev)) {
            const r = await cloud.save(id, rec.hero, rec.rev || 0);
            if (!r.ok && !r.firm)
                return;
            if (!listed(kv, id))
                continue;
            if (r.ok) {
                write(kv, KEY.goneHero(id), { ...rec, rev: r.rev, dirty: false });
                patch(kv, id, { rev: r.rev });
            }
            else
                whole = false;
        }
        const r = await cloud.remove(id);
        if (!r.ok && !r.firm)
            return;
        if (!listed(kv, id))
            continue;
        patch(kv, id, { sent: true });
        if (whole)
            write(kv, KEY.goneHero(id), null);
    }
}
export async function backHero(id, env) {
    var _a, _b;
    const { kv, cloud } = env, x = listed(kv, id);
    const put = (rec) => {
        if (!writeLocal(kv, id, { ...rec, past: [], at: now(env), ...((x === null || x === void 0 ? void 0 : x.own) ? { own: true } : {}) }).ok)
            return ({ ok: false, why: 'room' });
        patch(kv, id, null);
        return ({ ok: true });
    };
    const rec = read(kv, KEY.goneHero(id));
    if (rec === null || rec === void 0 ? void 0 : rec.hero) {
        const r = put({ ...rec, dirty: true, ...((x === null || x === void 0 ? void 0 : x.rev) ? { back: true } : {}), ...(rec.num ? { nums: [] } : {}) });
        if (r.ok && (x === null || x === void 0 ? void 0 : x.rev))
            void ((_a = cloud === null || cloud === void 0 ? void 0 : cloud.back) === null || _a === void 0 ? void 0 : _a.call(cloud, id));
        return r;
    }
    const r = (x === null || x === void 0 ? void 0 : x.own) ? await ((_b = cloud === null || cloud === void 0 ? void 0 : cloud.back) === null || _b === void 0 ? void 0 : _b.call(cloud, id)) : await (cloud === null || cloud === void 0 ? void 0 : cloud.load(id));
    if (!r)
        return { ok: false, why: 'net' };
    if (!r.ok)
        return { ok: false, why: r.status === 404 ? 'old' : 'net' };
    if (!r.found)
        return { ok: false, why: 'gone' };
    return put({ hero: r.hero, rev: r.rev, dirty: false });
}
