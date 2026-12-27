// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/mine.js
import { KEY, MODE_KEY, isOwn, listLocal, mineList, newerBox, readLocal, removeLocal, writeLocal } from './local.js';
import { dropAccount, isGone, listGone, sendGone, tookAway, unGone } from './gone.js';
import { leave, me, forget } from './account.js';
export function notHere(kv) {
    const here = new Set(listLocal(kv).map((x) => x.id));
    return mineList(kv).heroes.filter((x) => !here.has(x.id) && !isGone(kv, x.id));
}
let running = null;
export function syncMine(env) {
    running !== null && running !== void 0 ? running : (running = sync(env).finally(() => { running = null; }));
    return running;
}
const owes = (rec) => { var _a, _b; return !!rec && (rec.dirty || !rec.rev || !!((_b = (_a = rec.box) === null || _a === void 0 ? void 0 : _a.wait) === null || _b === void 0 ? void 0 : _b.length)); };
async function sync(env) {
    var _a;
    const { kv, cloud } = env, guest = (_a = env.guest) !== null && _a !== void 0 ? _a : (() => false);
    if (!me(kv) || !cloud.mine)
        return { ok: false, why: 'sign' };
    const mine = () => listLocal(kv).map((x) => x.id).filter((id) => !guest(id));
    let changed = false;
    await sendGone(env);
    for (const id of mine())
        if (isOwn(kv, id, readLocal(kv, id)))
            await push(env, id);
    const ids = mine(), sent = new Set(listGone(env).filter((x) => x.own && x.sent).map((x) => x.id));
    const r = await cloud.mine(ids.filter((id) => isOwn(kv, id, readLocal(kv, id))), ids);
    if (!r.ok) {
        if (r.own === 'left')
            clear(env);
        return { ok: false, why: r.own === 'left' ? 'left' : r.own ? 'sign' : r.status ? 'server' : 'net' };
    }
    const by = new Map(r.heroes.map((h) => [h.id, h]));
    for (const id of ids) {
        const h = by.get(id), rec = readLocal(kv, id);
        if (!rec)
            continue;
        if ((h === null || h === void 0 ? void 0 : h.gone) || r.over.includes(id)) {
            if (rec.back)
                continue;
            tookAway(env, id, { at: (h === null || h === void 0 ? void 0 : h.gone) || now(env), rev: (h === null || h === void 0 ? void 0 : h.rev) || rec.rev, keep: owes(rec) || !h, ...words(env, (h === null || h === void 0 ? void 0 : h.cls) || classes(rec.hero)) });
            changed = true;
        }
        else if (h && !rec.own)
            again(kv, id, { ...rec, own: true });
    }
    for (const h of r.heroes) {
        if (h.gone) {
            if (!ids.includes(h.id))
                changed = tookAway(env, h.id, { name: h.n, at: h.gone, rev: h.rev, ...words(env, h.cls) }) || changed;
            continue;
        }
        if (sent.has(h.id) && isGone(kv, h.id))
            unGone(kv, h.id);
        if (isGone(kv, h.id))
            continue;
        const rec = readLocal(kv, h.id);
        if (rec ? rec.dirty || h.rev <= rec.rev : ids.includes(h.id))
            continue;
        if (await take(env, h))
            changed = true;
    }
    const next = JSON.stringify({ heroes: r.heroes.filter((h) => !h.gone).map(({ id, n, cls, at }) => ({ id, n, cls, at })), other: r.other });
    let was = null;
    try {
        was = kv.getItem(KEY.mine);
        if (was !== next)
            kv.setItem(KEY.mine, next);
    }
    catch (_b) { }
    return { ok: true, changed: changed || was !== next };
}
const now = (env) => (env.now ? env.now() : Date.now());
const classes = (hero) => { var _a; return (Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) ? hero.build.lv.map((l) => l === null || l === void 0 ? void 0 : l.cls) : []); };
const words = (env, cls) => { var _a, _b; return (_b = (_a = env.words) === null || _a === void 0 ? void 0 : _a.call(env, cls)) !== null && _b !== void 0 ? _b : {}; };
const again = (kv, id, rec) => writeLocal(kv, id, rec);
async function push({ kv, cloud }, id) {
    var _a;
    const rec = readLocal(kv, id);
    if (!rec || (!rec.dirty && rec.rev && !rec.back))
        return;
    if (rec.back) {
        const b = await ((_a = cloud.back) === null || _a === void 0 ? void 0 : _a.call(cloud, id));
        if (!b || (!b.ok && !b.firm))
            return;
    }
    const r = await cloud.save(id, rec.hero, rec.rev);
    const cur = readLocal(kv, id);
    if (!r.ok || r.over || !cur)
        return;
    const same = cur.at === rec.at && cur.steps === rec.steps;
    again(kv, id, { ...cur, back: undefined, rev: r.rev, dirty: !same, steps: same ? 0 : cur.steps });
}
async function take({ kv, cloud }, h) {
    const had = readLocal(kv, h.id);
    const r = await cloud.load(h.id, had ? { rev: had.rev, hero: had.hero } : undefined);
    if (!r.ok || !r.found || r.same)
        return false;
    const cur = readLocal(kv, h.id);
    if (cur ? cur.dirty || r.rev <= cur.rev : isGone(kv, h.id))
        return false;
    return writeLocal(kv, h.id, { hero: r.hero, past: [], rev: r.rev, dirty: false, at: h.at, own: true, ...newerBox(cur === null || cur === void 0 ? void 0 : cur.box) }).ok;
}
function clear({ kv }) {
    for (const { id } of mineList(kv).heroes) {
        if (owes(readLocal(kv, id)))
            continue;
        removeLocal(kv, id);
        kv.removeItem(MODE_KEY.play(id));
    }
    dropAccount(kv);
    kv.removeItem(KEY.mine);
}
export async function leaveMine(env) {
    const r = await syncMine(env);
    if (!r.ok && r.why !== 'sign')
        return r;
    const names = mineList(env.kv).heroes.flatMap((h) => (owes(readLocal(env.kv, h.id)) ? [h.n || 'Герой без имени'] : []));
    if (names.length)
        return { ok: false, why: 'stuck', names };
    clear(env);
    await leave(env);
    return { ok: true };
}
export async function quitMine(env) {
    var _a, _b;
    const s = await syncMine(env);
    if (!s.ok)
        return s;
    const r = await ((_b = (_a = env.cloud).quit) === null || _b === void 0 ? void 0 : _b.call(_a));
    if (!(r === null || r === void 0 ? void 0 : r.ok))
        return { ok: false, why: (r === null || r === void 0 ? void 0 : r.own) ? 'sign' : (r === null || r === void 0 ? void 0 : r.status) ? 'server' : 'net' };
    clear(env);
    forget(env.kv);
    return { ok: true };
}
