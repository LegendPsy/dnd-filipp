// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/session.js
import { readLocal, writeLocal, isOwn, newerBox, markLocal, readForks, writeForks, KEY, MODE_KEY } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { makeRetry } from './retry.js';
import { journal as startJournal, bare, same, numsOf, UNDO_MAX } from '../core/journal.js';
export const PUSH_MS = 2500;
export const PLAY_MS = 3 * 60 * 60 * 1000;
export const CALM_MS = 400;
export const ASK_MS = 60000;
const FORKS_MAX = 3;
const FORK_OLD_MS = 7 * 24 * 60 * 60 * 1000;
const STEPS = 1000000;
export { MODE_KEY };
export function newHeroId() {
    const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
export function createHero(hero, env) {
    const id = newHeroId();
    const h = { ...structuredClone(hero), id };
    const s = makeSession(id, startJournal(h), { from: 'new', rev: 0, dirty: true, mode: 'play', own: true }, env);
    if (s.status().phone)
        return s;
    s.close();
    put(env.kv, MODE_KEY.play(id), null);
    return null;
}
export async function openHero(id, env) {
    var _a;
    const mark = markLocal(env.kv, id), local = readLocal(env.kv, id);
    if (local) {
        const up = upgrade(local.hero);
        if (up.bad)
            return null;
        const num = local.num ? { num: local.num, nums: up.changed ? [] : local.nums || [] } : {};
        const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past, ...num }, {
            from: 'phone', mark, box: local.box, back: local.back, rev: local.rev, dirty: local.dirty || up.changed, steps: local.steps, readonly: !!up.newer, mode: readMode(env, id), own: isOwn(env.kv, id, local),
        }, env);
        return s;
    }
    if (!env.cloud || !cloudId(id))
        return null;
    const r = await env.cloud.load(id);
    if (!r.ok && r.own)
        (_a = env.onRefuse) === null || _a === void 0 ? void 0 : _a.call(env, r.own);
    if (!r.ok || !r.found)
        return null;
    const up = upgrade(r.hero);
    if (up.bad)
        return null;
    return makeSession(id, startJournal(up.hero), {
        from: 'server', rev: r.rev, dirty: false, readonly: !!up.newer, mode: readMode(env, id), fresh: true, ch: r.ch,
    }, env);
}
function readMode(env, id) {
    const t = get(env.tab, MODE_KEY.tab(id));
    if (t === 'play' || t === 'view')
        return t;
    try {
        const p = JSON.parse(get(env.kv, MODE_KEY.play(id)) || 'null');
        if (p && Number(p.t) > 0 && now(env) - Number(p.t) < PLAY_MS)
            return 'play';
    }
    catch (_a) { }
    return null;
}
function get(kv, k) {
    try {
        return kv ? kv.getItem(k) : null;
    }
    catch (_a) {
        return null;
    }
}
function put(kv, k, v) {
    try {
        if (!kv)
            return;
        if (v == null)
            kv.removeItem(k);
        else
            kv.setItem(k, v);
    }
    catch (_a) { }
}
function gist(hero) {
    const { log, prefs, who, bag, ...rest } = hero;
    const { portrait, ...name } = who || {};
    const { items, money, ...pack } = bag || {};
    return { ...rest, who: name, bag: { ...pack, money: Object.fromEntries(Object.entries(money || {}).filter(([, v]) => v)),
            items: (items || []).map((it) => JSON.stringify({ ...it, uid: undefined })).sort() } };
}
const now = (env) => (env.now ? env.now() : Date.now());
function makeSession(id, j0, o, env) {
    var _a, _b, _c, _d, _e, _f;
    const setT = (_a = env.setTimer) !== null && _a !== void 0 ? _a : ((fn, ms) => setTimeout(fn, ms));
    const clrT = (_b = env.clearTimer) !== null && _b !== void 0 ? _b : ((t) => clearTimeout(t));
    const cloud = env.cloud && cloudId(id) ? env.cloud : null;
    let saved = { journal: j0, rev: o.rev, dirty: o.dirty, box: o.box, steps: (_c = o.steps) !== null && _c !== void 0 ? _c : (o.dirty ? 1 : 0) };
    let own = !!o.own;
    let lost = false;
    let back = !!o.back;
    let onPhone = true;
    let refused = false;
    let limit;
    let whose;
    const me = newHeroId().slice(0, 8);
    let mark = (_d = o.mark) !== null && _d !== void 0 ? _d : null;
    let behind = false;
    let ask = false;
    let seq = 0;
    let timer = null;
    let pushing = null;
    let again = false;
    let closed = false, awake = true;
    let heard = 0, unsure = false;
    let meeting = null;
    let ch = o.ch || '';
    const retry = makeRetry({ run: () => { void flush(); void meet(); }, setTimer: setT, clearTimer: clrT });
    let forked = readForks(env.kv, id).length > 0;
    let viewFrom = null;
    const s = ({
        id,
        journal: j0,
        mode: o.readonly ? 'view' : o.mode,
        from: o.from,
        readonly: !!o.readonly,
        viewChanged: false,
        ready: Promise.resolve(),
        commit,
        choose,
        box: () => saved.box,
        saved: () => saved.journal.hero,
        now() {
            if (pull() && quiet())
                turn();
            return s.journal;
        },
        beside() {
            if (pull())
                turnSoon();
        },
        face,
        flush,
        rest() {
            awake = false;
            retry.rest();
        },
        wake() {
            awake = true;
            s.beside();
            retry.wake();
            const sent = flush();
            void meet();
            return sent;
        },
        status,
        ver: () => saved.rev * STEPS + Math.min(saved.steps, STEPS - 1),
        gone: false,
        async back() {
            if (!(cloud === null || cloud === void 0 ? void 0 : cloud.back))
                return false;
            const r = await cloud.back(id);
            if (!r.ok)
                return false;
            s.gone = false;
            if (!r.found)
                saved = { ...saved, rev: 0 };
            saved = { ...saved, dirty: true };
            writeSaved();
            await flush();
            return true;
        },
        other,
        pick,
        close() {
            closed = true;
            if (timer != null)
                clrT(timer);
            timer = null;
            for (const t of [turning, settling])
                if (t != null)
                    clrT(t);
            retry.stop();
        },
    });
    if (o.from !== 'phone' && !o.readonly)
        writeSaved();
    if (o.mode === 'play' && !o.readonly)
        rememberPlay();
    if (cloud && !o.readonly) {
        (_e = env.live) === null || _e === void 0 ? void 0 : _e.on('hero', {
            news(v) {
                if (!ch)
                    return;
                if (v === null)
                    unsure = true;
                else
                    heard = Math.max(heard, v);
                void meet();
            },
            poll: () => (ch ? ASK_MS : 0),
        });
        (_f = env.live) === null || _f === void 0 ? void 0 : _f.tune('hero', ch);
    }
    s.ready = o.from === 'new' && !onPhone ? Promise.resolve() : cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();
    if (forked)
        s.ready.then(settleSoon);
    function commit(j, box) {
        pull();
        if (s.mode !== 'play' || s.readonly) {
            if (box)
                return false;
            if (!s.viewChanged)
                viewFrom = saved.journal.hero;
            s.journal = j;
            s.viewChanged = true;
            return true;
        }
        const was = saved, had = onPhone;
        own = true;
        if (behind)
            aside(saved.journal.hero, { tab: true });
        behind = false;
        const moved = j.hero !== saved.journal.hero;
        const step = moved || !box;
        saved = { ...saved, journal: j, dirty: saved.dirty || step, steps: saved.steps + (step ? 1 : 0), ...(box ? { box } : {}) };
        if (!writeSaved() && box) {
            onPhone = had;
            saved = was;
            return false;
        }
        s.journal = j;
        rememberPlay();
        if (saved.dirty)
            later();
        if (forked)
            settleSoon();
        return true;
    }
    function face(pic) {
        var _a;
        const old = (_a = saved.journal.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
        if (s.readonly || !old || old === pic || pull())
            return;
        const put1 = (h) => { var _a; return (((_a = h.who) === null || _a === void 0 ? void 0 : _a.portrait) === old ? { ...h, who: { ...h.who, portrait: pic } } : h); };
        const put = (j) => ({ ...j, hero: put1(j.hero), past: j.past.map(put1) });
        const same = s.journal === saved.journal;
        saved = { ...saved, journal: put(saved.journal), dirty: true, steps: saved.steps + 1 };
        s.journal = same ? saved.journal : put(s.journal);
        writeSaved();
        later();
    }
    function choose(m, opt = {}) {
        if (s.readonly)
            m = 'view';
        put(env.tab, MODE_KEY.tab(id), m);
        if (m === 'view') {
            put(env.kv, MODE_KEY.play(id), null);
            s.mode = 'view';
            return;
        }
        const wasView = s.mode !== 'play';
        if (wasView)
            behind = false;
        s.mode = 'play';
        rememberPlay();
        if (lost)
            found();
        if (wasView && s.viewChanged && opt.keep) {
            s.viewChanged = false;
            if (viewFrom !== saved.journal.hero)
                aside(saved.journal.hero);
            commit(s.journal);
        }
        else if (wasView) {
            s.viewChanged = false;
            s.journal = saved.journal;
        }
    }
    function found() {
        lost = false;
        saved = { ...saved, dirty: true };
        writeSaved();
        later();
    }
    function rememberPlay() {
        put(env.kv, MODE_KEY.play(id), JSON.stringify({ t: now(env) }));
    }
    function writeSaved() {
        seq++;
        const { hero, past, num, nums } = saved.journal;
        mark = `${me}.${seq}`;
        onPhone = writeLocal(env.kv, id, { w: mark, hero, past, rev: saved.rev, dirty: saved.dirty, at: now(env), ...(own ? { own } : {}), ...(back ? { back } : {}),
            ...(saved.steps ? { steps: saved.steps } : {}), ...(saved.box ? { box: saved.box } : {}), ...(num ? { num, nums: nums || [] } : {}) }).ok;
        return onPhone;
    }
    const quiet = () => !env.calm || env.calm();
    function pull() {
        var _a;
        if (closed || s.readonly)
            return false;
        const now1 = markLocal(env.kv, id);
        if (now1 === null || now1 === mark)
            return false;
        mark = now1;
        const rec = readLocal(env.kv, id), up = rec && upgrade(rec.hero);
        if (!rec || !up || up.bad)
            return false;
        if (up.newer) {
            s.readonly = true;
            s.mode = 'view';
        }
        const num = rec.num ? { num: rec.num, nums: rec.nums || [] } : {};
        seq++;
        behind = true;
        own || (own = !!rec.own);
        saved = { journal: { hero: up.hero, past: rec.past, ...num }, rev: rec.rev, dirty: rec.dirty, box: rec.box, steps: (_a = rec.steps) !== null && _a !== void 0 ? _a : (rec.dirty ? 1 : 0) };
        return true;
    }
    function turn() {
        var _a;
        if (s.mode === 'play' || !s.viewChanged)
            behind = false;
        if (s.journal === saved.journal || (s.mode !== 'play' && s.viewChanged))
            return;
        s.journal = saved.journal;
        (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s, true);
    }
    let turning = null;
    function turnSoon() {
        if (turning != null)
            clrT(turning);
        turning = null;
        if (closed)
            return;
        if (quiet())
            turn();
        else
            turning = setT(turnSoon, CALM_MS);
    }
    function aside(hero, o = {}) {
        var _a;
        const up = upgrade(hero);
        if (up.bad || up.newer)
            return;
        const { log, who, ...rest } = up.hero;
        const { portrait, ...name } = who || {};
        const at = (_a = readLocal(env.kv, id)) === null || _a === void 0 ? void 0 : _a.at, t = now(env), wrote = o.tab ? at : o.wrote, mine = o.tab ? t : at;
        const fork = { hero: { ...rest, who: name }, at: t, ...(wrote ? { wrote } : {}), ...(mine ? { mine } : {}), ...(o.tab ? { tab: true } : {}) };
        forked = writeForks(env.kv, id, [...readForks(env.kv, id), fork].slice(-FORKS_MAX)) || forked;
    }
    function settleForks() {
        var _a, _b;
        forked = false;
        const list = readForks(env.kv, id);
        let journal = saved.journal, box = saved.box;
        for (const f of list)
            if (env.join)
                ({ journal, box } = env.join(journal, box, f.hero));
        if (journal !== saved.journal) {
            const shown = s.journal === saved.journal;
            saved = { ...saved, journal, box, dirty: true, steps: saved.steps + 1 };
            if (!writeSaved())
                return;
            if (shown)
                s.journal = journal;
            if (shown)
                (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s, true);
            later();
        }
        const last = env.onFork && list.filter(apart).pop();
        writeForks(env.kv, id, last ? [last] : []);
        if (last)
            (_b = env.onFork) === null || _b === void 0 ? void 0 : _b.call(env, s);
    }
    function apart(f) {
        if (now(env) - f.at > FORK_OLD_MS)
            return false;
        const mine = gist(saved.journal.hero);
        return !same(gist(even(f).journal.hero), mine) && !saved.journal.past.some((h) => same(gist(h), gist(f.hero)));
    }
    function even(f) {
        var _a;
        const cur = saved.journal, { portrait } = cur.hero.who || {};
        const hero = { ...f.hero, id, who: { ...f.hero.who, ...(portrait ? { portrait } : {}) }, ...(cur.hero.log ? { log: cur.hero.log } : {}) };
        const j = { hero, past: [], ...(((_a = saved.box) === null || _a === void 0 ? void 0 : _a.num) ? { num: saved.box.num, nums: [] } : {}) };
        return env.join ? env.join(j, saved.box, cur.hero) : { journal: j, box: saved.box };
    }
    function other() {
        const f = s.readonly ? undefined : readForks(env.kv, id).filter(apart).pop();
        return f ? { ...f, hero: even(f).journal.hero } : null;
    }
    function pick(take) {
        var _a;
        pull();
        const f = readForks(env.kv, id).filter(apart).pop();
        if (take && f && s.mode === 'play' && !s.readonly) {
            const cur = saved.journal, { journal: to, box } = even(f);
            const num = to.num ? { num: to.num, nums: [...numsOf(cur), cur.num || 0].slice(-UNDO_MAX) } : {};
            if (!commit({ hero: to.hero, past: [...cur.past, bare(cur.hero)].slice(-UNDO_MAX), ...num }, box))
                return;
            (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s, true);
        }
        writeForks(env.kv, id, []);
    }
    let settling = null;
    function settleSoon() {
        if (settling != null)
            clrT(settling);
        settling = null;
        if (closed || !forked)
            return;
        if (quiet())
            settleForks();
        else
            settling = setT(settleSoon, CALM_MS);
    }
    function missed(r) {
        refused = !!r.firm;
        limit = r.limit;
        whose = r.own;
        if (refused)
            retry.ok();
        else {
            ask = true;
            retry.fail();
        }
    }
    function later() {
        if (!cloud || closed)
            return;
        if (timer != null)
            clrT(timer);
        timer = setT(() => {
            timer = null;
            flush();
        }, PUSH_MS);
    }
    function flush() {
        if (!cloud || s.readonly)
            return Promise.resolve();
        if (timer != null) {
            clrT(timer);
            timer = null;
        }
        if (pushing) {
            again = true;
            return pushing;
        }
        if (!saved.dirty)
            return Promise.resolve();
        pushing = (async () => {
            do {
                again = false;
                pull();
                if (!saved.dirty)
                    break;
                if (back && cloud.back) {
                    const b = await cloud.back(id);
                    if (b.ok || b.firm)
                        back = false;
                    else {
                        missed(b);
                        break;
                    }
                }
                if (!await ahead())
                    break;
                if (closed && !saved.dirty)
                    break;
                const mine = seq, sent = saved.steps;
                const r = await cloud.save(id, saved.journal.hero, saved.rev);
                if (!r.ok) {
                    if (!closed)
                        missed(r);
                    break;
                }
                retry.ok();
                pull();
                lost = ask = false;
                refused = false;
                limit = whose = undefined;
                if (r.gone)
                    fell();
                if (r.over)
                    break;
                saved = { ...saved, rev: r.rev, dirty: seq !== mine, steps: saved.steps - sent };
                writeSaved();
                tuned(r.ch);
                if (r.was)
                    aside(r.was);
                settleSoon();
                if (seq - 1 !== mine)
                    again = true;
            } while (again && saved.dirty && !closed);
        })().finally(() => {
            pushing = null;
        });
        return pushing;
    }
    async function ahead() {
        if (!cloud || !(ask || unsure || heard > saved.rev) || !saved.rev)
            return true;
        const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
        if (!r.ok) {
            if (!closed)
                missed(r);
            return false;
        }
        ask = unsure = false;
        heard = 0;
        if (r.found && !r.same && r.rev > saved.rev) {
            aside(r.hero, { wrote: r.at });
            if (quiet())
                settleForks();
        }
        return true;
    }
    function fell() {
        var _a;
        if (s.gone || closed)
            return;
        s.gone = true;
        (_a = env.onGone) === null || _a === void 0 ? void 0 : _a.call(env, s);
    }
    function tuned(to) {
        var _a;
        if (!to || closed)
            return;
        ch = to;
        (_a = env.live) === null || _a === void 0 ? void 0 : _a.tune('hero', ch);
    }
    async function meetServer() {
        if (!cloud)
            return;
        const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
        if (!r.ok) {
            unsure = !r.firm;
            if ((saved.dirty || unsure) && !closed)
                missed({ ...r, firm: !!r.own });
            return;
        }
        if (!r.found && r.gone && !back) {
            fell();
            return;
        }
        if (r.found)
            tuned(r.ch);
        if (!r.found || r.same || r.rev <= saved.rev) {
            lost = !r.found;
            if (lost && s.mode === 'play')
                found();
            if (saved.dirty)
                await flush();
            return;
        }
        if (saved.dirty) {
            aside(r.hero, { wrote: r.at });
            settleSoon();
            await flush();
            return;
        }
        if (env.calm && !env.calm()) {
            unsure = true;
            void meet();
        }
        else
            arrive(r);
    }
    function meet() {
        meeting !== null && meeting !== void 0 ? meeting : (meeting = (async () => {
            while (cloud && !closed && awake && !s.readonly) {
                if (pushing)
                    await pushing;
                if (!unsure && heard <= saved.rev)
                    return;
                if (saved.dirty) {
                    await flush();
                    if (saved.dirty) {
                        heard = 0;
                        unsure = false;
                    }
                    continue;
                }
                if (env.calm && !env.calm()) {
                    await new Promise((ok) => setT(() => ok(0), CALM_MS));
                    continue;
                }
                const mine = seq;
                heard = 0;
                unsure = false;
                const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
                if (closed)
                    return;
                if (!r.ok) {
                    unsure = !r.firm;
                    if (unsure)
                        retry.fail();
                    return;
                }
                if (!saved.dirty)
                    retry.ok();
                if (!r.found && r.gone && !back) {
                    fell();
                    return;
                }
                if (!r.found)
                    lost = true;
                if (!r.found || r.same || r.rev <= saved.rev)
                    continue;
                tuned(r.ch);
                if (seq !== mine || (env.calm && !env.calm()))
                    unsure = true;
                else
                    arrive(r);
            }
        })().finally(() => {
            meeting = null;
        }));
        return meeting;
    }
    function arrive(r) {
        var _a;
        const up = upgrade(r.hero);
        if (up.bad)
            return;
        if (up.newer) {
            s.readonly = true;
            s.mode = 'view';
        }
        const { box, ...num } = newerBox(saved.box);
        const start = { ...startJournal(up.hero), ...num };
        const shown = s.journal === saved.journal;
        const got = env.join && !up.newer ? env.join(start, box, saved.journal.hero) : { journal: start, box };
        const fresh = got.journal, more = fresh !== start;
        saved = { journal: fresh, rev: r.rev, dirty: more, box: got.box, steps: more ? 1 : 0 };
        if (!up.newer)
            writeSaved();
        if (shown)
            s.journal = fresh;
        (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s);
        if (more)
            later();
    }
    function status() {
        return {
            phone: onPhone,
            server: (s.readonly ? 'old' : !cloud ? 'none' : !saved.dirty ? 'same' : refused ? 'refused' : 'waiting'),
            ...(cloud && saved.dirty && limit ? { limit } : {}),
            ...(cloud && whose ? { own: whose } : {}),
        };
    }
    return s;
}
export function bindPage(s, win) {
    const doc = win.document;
    const seen = () => {
        if (doc.visibilityState !== 'hidden') {
            s.wake();
            return;
        }
        s.flush();
        s.rest();
    };
    const go = () => {
        s.flush();
    };
    const net = () => {
        if (doc.visibilityState !== 'hidden')
            s.wake();
    };
    const back = (e) => {
        if (e.persisted)
            net();
    };
    const beside = (e) => {
        var _a;
        if (s.id && e.key === KEY.hero(s.id))
            (_a = s.beside) === null || _a === void 0 ? void 0 : _a.call(s);
    };
    doc.addEventListener('visibilitychange', seen);
    win.addEventListener('storage', beside);
    win.addEventListener('pagehide', go);
    win.addEventListener('pageshow', back);
    win.addEventListener('online', net);
    return () => {
        doc.removeEventListener('visibilitychange', seen);
        win.removeEventListener('storage', beside);
        win.removeEventListener('pagehide', go);
        win.removeEventListener('pageshow', back);
        win.removeEventListener('online', net);
    };
}
