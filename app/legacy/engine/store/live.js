// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/live.js
import { SERVER } from './cloud.js';
const BEAT = { near: 6000, nearWait: 4000, far: 25000, farWait: 8000 };
const NEAR_POLL = 30000;
const OPEN_MS = 12000;
const AGAIN = [1000, 2000, 5000, 10000, 30000, 60000];
const REFUSED_MS = 5 * 60000;
const REFUSED = /^(Unauthorized|RealtimeDisabled|TenantNotFound|PrivateOnly)/;
const FIRM_MS = 30000;
export function makeLive(o = {}) {
    var _a, _b, _c, _d, _e;
    const Socket = 'Socket' in o ? o.Socket : globalThis.WebSocket;
    const address = `${((_a = o.url) !== null && _a !== void 0 ? _a : SERVER.url).replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${(_b = o.key) !== null && _b !== void 0 ? _b : SERVER.key}&vsn=1.0.0`;
    const setTimer = (_c = o.setTimer) !== null && _c !== void 0 ? _c : ((fn, ms) => setTimeout(fn, ms));
    const clearTimer = (_d = o.clearTimer) !== null && _d !== void 0 ? _d : ((t) => clearTimeout(t));
    const now = (_e = o.now) !== null && _e !== void 0 ? _e : (() => Date.now());
    const lines = new Map();
    let awake = true, off = false;
    let sock = null;
    let up = false;
    let ref = 0, fails = 0, since = 0, beatRef = '';
    let again = null;
    let late = null;
    let beat = null;
    let reply = null;
    const drop = (t) => {
        if (t != null)
            clearTimer(t);
        return null;
    };
    const all = () => [...lines.values()];
    const near = () => all().some((l) => l.poll() > 0 && l.poll() < NEAR_POLL);
    function say(topic, event, payload, join) {
        const r = String(++ref);
        try {
            sock.send(JSON.stringify({ topic, event, payload, ref: r, ...(topic === 'phoenix' ? {} : { join_ref: join || r }) }));
        }
        catch (_a) { }
        return r;
    }
    function ask(l) {
        l.timer = drop(l.timer);
        if (off || !awake || l.on)
            return;
        const ms = l.poll();
        if (ms > 0)
            l.timer = setTimer(() => {
                l.timer = null;
                l.news(null);
                ask(l);
            }, ms);
    }
    const wait = (l) => { if (l.timer == null)
        ask(l); };
    function join(l) {
        l.on = false;
        l.ref = say('realtime:' + l.ch, 'phx_join', {
            config: { private: true, broadcast: { ack: false, self: false, replication_ready: true }, presence: { enabled: false }, postgres_changes: [] },
        });
    }
    function hurry() {
        late = drop(late);
        if (sock && all().some((l) => l.ch && !l.on))
            late = setTimer(() => lost(), OPEN_MS);
    }
    function open() {
        if (off || !awake || sock || again != null || !Socket || !all().some((l) => l.ch))
            return;
        let s;
        try {
            s = new Socket(address);
        }
        catch (_a) {
            lost();
            return;
        }
        sock = s;
        hurry();
        s.onopen = () => {
            if (s !== sock)
                return;
            up = true;
            for (const l of all())
                if (l.ch)
                    join(l);
            beats();
        };
        s.onmessage = (e) => {
            if (s === sock)
                heard(e.data);
        };
        s.onclose = s.onerror = () => {
            if (s === sock)
                lost();
        };
    }
    function shut() {
        const s = sock;
        sock = null;
        up = false;
        late = drop(late);
        beat = drop(beat);
        reply = drop(reply);
        for (const l of all())
            l.on = false;
        try {
            s === null || s === void 0 ? void 0 : s.close();
        }
        catch (_a) { }
    }
    function lost(refused = false) {
        const had = all().filter((l) => l.on);
        shut();
        if (off || !awake)
            return;
        if (had.length && now() - since > FIRM_MS)
            fails = 0;
        const ms = refused ? REFUSED_MS : AGAIN[Math.min(fails, AGAIN.length - 1)];
        fails++;
        drop(again);
        again = setTimer(() => {
            again = null;
            open();
        }, ms);
        for (const l of all()) {
            if (had.includes(l) && l.poll() > 0)
                l.news(null);
            wait(l);
        }
    }
    function beats() {
        beat = drop(beat);
        if (!up || reply != null)
            return;
        beat = setTimer(() => {
            beat = null;
            beatRef = say('phoenix', 'heartbeat', {});
            reply = setTimer(() => {
                reply = null;
                lost();
            }, near() ? BEAT.nearWait : BEAT.farWait);
        }, near() ? BEAT.near : BEAT.far);
    }
    function heard(data) {
        var _a, _b, _c;
        let m;
        try {
            m = JSON.parse(data);
        }
        catch (_d) {
            return;
        }
        const p = (m === null || m === void 0 ? void 0 : m.payload) || {};
        if ((m === null || m === void 0 ? void 0 : m.topic) === 'phoenix') {
            if (m.event !== 'phx_reply' || m.ref !== beatRef)
                return;
            reply = drop(reply);
            beats();
            return;
        }
        const l = all().find((x) => x.ch && 'realtime:' + x.ch === (m === null || m === void 0 ? void 0 : m.topic));
        if (!l)
            return;
        if (m.event === 'broadcast') {
            const v = Number((_a = p.payload) === null || _a === void 0 ? void 0 : _a.v);
            if (p.event === 'new')
                l.news(Number.isFinite(v) ? v : null, (_b = p.payload) === null || _b === void 0 ? void 0 : _b.to);
        }
        else if (m.event === 'system' && p.extension === 'system' && p.status === 'ok') {
            if (l.on)
                return;
            l.on = true;
            since = now();
            l.timer = drop(l.timer);
            hurry();
            l.news(null);
        }
        else if (m.event === 'phx_reply') {
            if (m.ref === l.ref && p.status !== 'ok')
                lost(REFUSED.test(((_c = p.response) === null || _c === void 0 ? void 0 : _c.reason) || ''));
        }
        else if (m.event === 'phx_error' || m.event === 'phx_close' || (m.event === 'system' && p.status === 'error'))
            lost();
    }
    return {
        on(name, line) {
            var _a, _b, _c;
            const was = lines.get(name);
            if (was) {
                drop(was.timer);
                (_a = was.stop) === null || _a === void 0 ? void 0 : _a.call(was);
            }
            const l = { ...line, ch: (_b = was === null || was === void 0 ? void 0 : was.ch) !== null && _b !== void 0 ? _b : null, on: !!(was === null || was === void 0 ? void 0 : was.on), ref: (_c = was === null || was === void 0 ? void 0 : was.ref) !== null && _c !== void 0 ? _c : '', timer: null };
            lines.set(name, l);
            ask(l);
        },
        tune(name, ch) {
            const l = lines.get(name);
            const to = ch || null;
            if (!l || off || l.ch === to)
                return;
            if (up && l.ch)
                say('realtime:' + l.ch, 'phx_leave', {}, l.ref);
            l.ch = to;
            l.on = false;
            if (up && to)
                join(l);
            wait(l);
            if (all().some((x) => x.ch)) {
                hurry();
                open();
            }
            else
                shut();
        },
        look() {
            for (const l of all())
                ask(l);
            beats();
        },
        ready: (name) => { var _a; return !!((_a = lines.get(name)) === null || _a === void 0 ? void 0 : _a.on); },
        flush: () => Promise.resolve(),
        rest() {
            var _a;
            awake = false;
            again = drop(again);
            shut();
            for (const l of all()) {
                l.timer = drop(l.timer);
                (_a = l.rest) === null || _a === void 0 ? void 0 : _a.call(l);
            }
        },
        wake() {
            if (off)
                return Promise.resolve();
            awake = true;
            fails = 0;
            again = drop(again);
            shut();
            open();
            for (const l of all()) {
                l.news(null);
                ask(l);
            }
            return Promise.resolve();
        },
        stop() {
            var _a;
            off = true;
            again = drop(again);
            shut();
            for (const l of all()) {
                drop(l.timer);
                (_a = l.stop) === null || _a === void 0 ? void 0 : _a.call(l);
            }
        },
    };
}
