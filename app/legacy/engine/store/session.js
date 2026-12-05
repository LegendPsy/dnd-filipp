// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/session.js
import { readLocal, writeLocal, removeLocal } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { journal as startJournal } from '../core/journal.js';
export const PUSH_MS = 2500;
export const PLAY_MS = 3 * 60 * 60 * 1000;
export const MODE_KEY = {
    play: (id) => 'app-play:' + id,
    tab: (id) => 'app-mode:' + id,
};
export function newHeroId() {
    const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
export function createHero(hero, env) {
    const id = newHeroId();
    const h = { ...structuredClone(hero), id };
    return makeSession(id, startJournal(h), { from: 'new', rev: 0, dirty: true, mode: 'play' }, env);
}
export async function deleteHero(id, env) {
    var _a;
    removeLocal(env.kv, id);
    put(env.kv, MODE_KEY.play(id), null);
    if (env.tab)
        put(env.tab, MODE_KEY.tab(id), null);
    if (!((_a = env.cloud) === null || _a === void 0 ? void 0 : _a.remove) || !cloudId(id))
        return { server: 'none' };
    const r = await env.cloud.remove(id);
    if (!r.ok)
        return { server: 'failed' };
    return { server: r.found ? 'deleted' : 'not-found' };
}
export async function openHero(id, env) {
    const local = readLocal(env.kv, id);
    if (local) {
        const up = upgrade(local.hero);
        if (up.bad)
            return null;
        const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past }, {
            from: 'phone', rev: local.rev, dirty: local.dirty || up.changed, readonly: !!up.newer, mode: readMode(env, id),
        }, env);
        return s;
    }
    if (!env.cloud || !cloudId(id))
        return null;
    const r = await env.cloud.load(id);
    if (!r.ok || !r.found)
        return null;
    const up = upgrade(r.hero);
    if (up.bad)
        return null;
    return makeSession(id, startJournal(up.hero), {
        from: 'server', rev: r.rev, dirty: false, readonly: !!up.newer, mode: readMode(env, id), fresh: true,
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
    var _a, _b;
    const setT = (_a = env.setTimer) !== null && _a !== void 0 ? _a : ((fn, ms) => setTimeout(fn, ms));
    const clrT = (_b = env.clearTimer) !== null && _b !== void 0 ? _b : ((t) => clearTimeout(t));
    const cloud = env.cloud && cloudId(id) ? env.cloud : null;
    let saved = { journal: j0, rev: o.rev, dirty: o.dirty };
    let seq = 0;
    let timer = null;
    let pushing = null;
    let again = false;
    let closed = false;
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
        flush,
        status,
        link: (base) => `${base}?h=${id}`,
        close() {
            closed = true;
            if (timer != null)
                clrT(timer);
            timer = null;
        },
    });
    if (o.from !== 'phone' && !o.readonly)
        writeSaved();
    if (o.mode === 'play' && !o.readonly)
        rememberPlay();
    s.ready = cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();
    function commit(j) {
        s.journal = j;
        if (s.mode !== 'play' || s.readonly) {
            s.viewChanged = true;
            return;
        }
        saved = { journal: j, rev: saved.rev, dirty: true };
        writeSaved();
        rememberPlay();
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
        if (wasView && s.viewChanged && opt.keep) {
            s.viewChanged = false;
            commit(s.journal);
        }
        else if (wasView) {
            s.viewChanged = false;
            s.journal = saved.journal;
        }
    }
    function rememberPlay() {
        put(env.kv, MODE_KEY.play(id), JSON.stringify({ t: now(env) }));
    }
    function writeSaved() {
        seq++;
        writeLocal(env.kv, id, { hero: saved.journal.hero, past: saved.journal.past, rev: saved.rev, dirty: saved.dirty, at: now(env) });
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
                const mine = seq;
                const r = await cloud.save(id, saved.journal.hero, saved.rev);
                if (!r.ok)
                    break;
                saved = { ...saved, rev: r.rev, dirty: seq !== mine };
                writeSaved();
                if (seq - 1 !== mine)
                    again = true;
            } while (again && saved.dirty && !closed);
        })().finally(() => {
            pushing = null;
        });
        return pushing;
    }
    async function meetServer() {
        var _a;
        if (!cloud)
            return;
        const r = await cloud.load(id);
        if (!r.ok)
            return;
        if (!r.found || r.rev <= saved.rev) {
            if (!r.found)
                saved = { ...saved, rev: 0, dirty: true };
            if (saved.dirty)
                await flush();
            return;
        }
        if (saved.dirty) {
            await flush();
            return;
        }
        const up = upgrade(r.hero);
        if (up.bad)
            return;
        if (up.newer) {
            s.readonly = true;
            s.mode = 'view';
        }
        const fresh = startJournal(up.hero);
        const shown = s.journal === saved.journal;
        saved = { journal: fresh, rev: r.rev, dirty: false };
        if (!up.newer)
            writeSaved();
        if (shown)
            s.journal = fresh;
        (_a = env.onChange) === null || _a === void 0 ? void 0 : _a.call(env, s);
    }
    function status() {
        return {
            phone: true,
            server: (!cloud ? 'none' : saved.dirty ? 'waiting' : 'same'),
        };
    }
    return s;
}
export function bindPage(s, win) {
    const doc = win.document;
    const hidden = () => {
        if (doc.visibilityState === 'hidden')
            s.flush();
    };
    const go = () => {
        s.flush();
    };
    doc.addEventListener('visibilitychange', hidden);
    win.addEventListener('pagehide', go);
    win.addEventListener('online', go);
    return () => {
        doc.removeEventListener('visibilitychange', hidden);
        win.removeEventListener('pagehide', go);
        win.removeEventListener('online', go);
    };
}
