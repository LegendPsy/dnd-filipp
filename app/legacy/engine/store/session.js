// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/session.js
import { readLocal, writeLocal, isOwn, newerBox, MODE_KEY } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { makeRetry } from './retry.js';
import { journal as startJournal } from '../core/journal.js';
export const PUSH_MS = 2500;
export const PLAY_MS = 3 * 60 * 60 * 1000;
export const CALM_MS = 400;
export const ASK_MS = 60000;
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
    const local = readLocal(env.kv, id);
    if (local) {
        const up = upgrade(local.hero);
        if (up.bad)
            return null;
        const num = local.num ? { num: local.num, nums: up.changed ? [] : local.nums || [] } : {};
        const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past, ...num }, {
            from: 'phone', box: local.box, back: local.back, rev: local.rev, dirty: local.dirty || up.changed, steps: local.steps, readonly: !!up.newer, mode: readMode(env, id), own: isOwn(env.kv, id, local),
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
const now = (env) => (env.now ? env.now() : Date.now());
function makeSession(id, j0, o, env) {
    var _a, _b, _c, _d, _e;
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
    let seq = 0;
    let timer = null;
    let pushing = null;
    let again = false;
    let closed = false, awake = true;
    let heard = 0, unsure = false;
    let meeting = null;
    let ch = o.ch || '';
    const retry = makeRetry({ run: () => { void flush(); void meet(); }, setTimer: setT, clearTimer: clrT });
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
        face,
        flush,
        rest() {
            awake = false;
            retry.rest();
        },
        wake() {
            awake = true;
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
        close() {
            closed = true;
            if (timer != null)
                clrT(timer);
            timer = null;
            retry.stop();
        },
    });
    if (o.from !== 'phone' && !o.readonly)
        writeSaved();
    if (o.mode === 'play' && !o.readonly)
        rememberPlay();
    if (cloud && !o.readonly) {
        (_d = env.live) === null || _d === void 0 ? void 0 : _d.on('hero', {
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
        (_e = env.live) === null || _e === void 0 ? void 0 : _e.tune('hero', ch);
    }
    s.ready = o.from === 'new' && !onPhone ? Promise.resolve() : cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();
    function commit(j, box) {
        if (s.mode !== 'play' || s.readonly) {
            if (box)
                return false;
            s.journal = j;
            s.viewChanged = true;
            return true;
        }
        const was = saved, had = onPhone;
        own = true;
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
        return true;
    }
    function face(pic) {
        var _a;
        const old = (_a = saved.journal.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
        if (s.readonly || !old || old === pic)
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
        s.mode = 'play';
        rememberPlay();
        if (lost)
            found();
        if (wasView && s.viewChanged && opt.keep) {
            s.viewChanged = false;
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
        onPhone = writeLocal(env.kv, id, { hero, past, rev: saved.rev, dirty: saved.dirty, at: now(env), ...(own ? { own } : {}), ...(back ? { back } : {}),
            ...(saved.steps ? { steps: saved.steps } : {}), ...(saved.box ? { box: saved.box } : {}), ...(num ? { num, nums: nums || [] } : {}) }).ok;
        return onPhone;
    }
    function missed(r) {
        refused = !!r.firm;
        limit = r.limit;
        whose = r.own;
        if (refused)
            retry.ok();
        else
            retry.fail();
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
                const mine = seq, sent = saved.steps;
                if (back && cloud.back) {
                    const b = await cloud.back(id);
                    if (b.ok || b.firm)
                        back = false;
                    else {
                        missed(b);
                        break;
                    }
                }
                const r = await cloud.save(id, saved.journal.hero, saved.rev);
                if (!r.ok) {
                    if (!closed)
                        missed(r);
                    break;
                }
                retry.ok();
                lost = false;
                refused = false;
                limit = whose = undefined;
                if (r.gone)
                    fell();
                if (r.over)
                    break;
                saved = { ...saved, rev: r.rev, dirty: seq !== mine, steps: saved.steps - sent };
                writeSaved();
                tuned(r.ch);
                if (seq - 1 !== mine)
                    again = true;
            } while (again && saved.dirty && !closed);
        })().finally(() => {
            pushing = null;
        });
        return pushing;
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
                    heard = 0;
                    unsure = false;
                    await flush();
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
        const fresh = { ...startJournal(up.hero), ...num };
        const shown = s.journal === saved.journal;
        saved = { journal: fresh, rev: r.rev, dirty: false, box, steps: 0 };
        if (!up.newer)
            writeSaved();
        if (shown)
            s.journal = fresh;
        (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s);
    }
    function status() {
        return {
            phone: onPhone,
            server: (!cloud ? 'none' : !saved.dirty ? 'same' : refused ? 'refused' : 'waiting'),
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
    doc.addEventListener('visibilitychange', seen);
    win.addEventListener('pagehide', go);
    win.addEventListener('pageshow', back);
    win.addEventListener('online', net);
    return () => {
        doc.removeEventListener('visibilitychange', seen);
        win.removeEventListener('pagehide', go);
        win.removeEventListener('pageshow', back);
        win.removeEventListener('online', net);
    };
}
