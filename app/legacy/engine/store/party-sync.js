// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/party-sync.js
import { makeRetry } from './retry.js';
import { PARTY_KEY, LOST_KEY } from './party.js';
export const CARD_MS = 400;
export const GAP_MS = 400;
export const RING_MS = 120;
export const ASK_MS = 10000;
export const HERE_MS = 4 * 60000;
const flat = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
export function makePartySync(o) {
    var _a, _b, _c, _d;
    const { api, hero, seen, kv } = o;
    const setTimer = (_a = o.setTimer) !== null && _a !== void 0 ? _a : ((fn, ms) => setTimeout(fn, ms));
    const clearTimer = (_b = o.clearTimer) !== null && _b !== void 0 ? _b : ((t) => clearTimeout(t));
    const now = (_c = o.now) !== null && _c !== void 0 ? _c : (() => Date.now());
    let party;
    let lost = null;
    let at = 0;
    let last = 0;
    const have = () => party;
    let off = false, awake = true;
    let must = false;
    let heard = 0;
    let tried = '';
    let started = -Infinity;
    let running = null;
    let timer = null;
    let due = 0;
    let beat = null;
    const retry = makeRetry({ run: () => { if (seen() || owes())
            void ask(); }, setTimer, clearTimer });
    try {
        const was = JSON.parse((kv === null || kv === void 0 ? void 0 : kv.getItem(PARTY_KEY(hero))) || 'null');
        if (was === null || was === void 0 ? void 0 : was.party) {
            party = was.party;
            at = was.at || 0;
        }
        lost = JSON.parse((kv === null || kv === void 0 ? void 0 : kv.getItem(LOST_KEY(hero))) || 'null');
    }
    catch (_e) { }
    function keep(p, own = false) {
        var _a, _b;
        if ((party === null || party === void 0 ? void 0 : party.code) !== (p === null || p === void 0 ? void 0 : p.code))
            heard = 0;
        lost = p || own ? null : party ? { name: party.name, code: party.code } : lost;
        party = p;
        at = last = now();
        if (!off)
            (_a = o.live) === null || _a === void 0 ? void 0 : _a.tune('party', p === null || p === void 0 ? void 0 : p.ch);
        try {
            if (p)
                kv === null || kv === void 0 ? void 0 : kv.setItem(PARTY_KEY(hero), JSON.stringify({ party: p, at }));
            else
                kv === null || kv === void 0 ? void 0 : kv.removeItem(PARTY_KEY(hero));
            if (lost)
                kv === null || kv === void 0 ? void 0 : kv.setItem(LOST_KEY(hero), JSON.stringify(lost));
            else
                kv === null || kv === void 0 ? void 0 : kv.removeItem(LOST_KEY(hero));
        }
        catch (_c) { }
        (_b = o.kept) === null || _b === void 0 ? void 0 : _b.call(o, p, at);
    }
    function take(r, keepOld = false, since = 0) {
        var _a;
        if (!r.ok)
            return;
        if (r.same) {
            if (party)
                keep({ ...party, members: party.members.map((m, i) => { var _a; const { off: _, ...x } = m, gone = (_a = r.off) === null || _a === void 0 ? void 0 : _a[i]; return gone ? { ...x, off: gone } : x; }) });
            return;
        }
        if (since && since < last && ((_a = r.party) === null || _a === void 0 ? void 0 : _a.code) !== (party === null || party === void 0 ? void 0 : party.code))
            return;
        if (r.party && party && r.party.code === party.code && r.party.rev < party.rev && since <= last)
            return;
        if (r.party || !keepOld || r.no === 'party')
            keep(r.party);
    }
    function owes() {
        var _a, _b, _c;
        const p = have();
        const me = p === null || p === void 0 ? void 0 : p.members.find((m) => m.me);
        const x = me ? o.own() : null;
        if (!me || !x)
            return null;
        const now0 = flat(x.card);
        const key = `${(_a = x.ver) !== null && _a !== void 0 ? _a : ''}:${now0}`;
        return now0 === flat(me.card) || key === tried || ((_b = x.ver) !== null && _b !== void 0 ? _b : Infinity) < ((_c = me.ver) !== null && _c !== void 0 ? _c : 0) ? null : { ...x, key };
    }
    const news = () => { var _a, _b; return seen() && heard > ((_b = (_a = have()) === null || _a === void 0 ? void 0 : _a.rev) !== null && _b !== void 0 ? _b : 0); };
    function plan(ms) {
        if (off || !awake || (timer != null && due <= now() + ms))
            return;
        if (timer != null)
            clearTimer(timer);
        due = now() + ms;
        timer = setTimer(() => {
            timer = null;
            if (!running && (must || news() || owes()))
                void go();
        }, ms);
    }
    const gap = () => Math.max(RING_MS, started + GAP_MS - now());
    function go() {
        const asked = (async () => {
            const rung = heard;
            must = false;
            heard = 0;
            const since = started = now();
            const x = owes(), p = have();
            const r = await api.mine(hero, x === null || x === void 0 ? void 0 : x.card, (p === null || p === void 0 ? void 0 : p.ch) ? { code: p.code, rev: p.rev } : null, x === null || x === void 0 ? void 0 : x.ver);
            if (off)
                return;
            if (r.ok || r.firm) {
                retry.ok();
                if (x)
                    tried = x.key;
            }
            else {
                retry.fail();
                heard = Math.max(heard, rung);
            }
            take(r, false, since);
            o.show(r);
            return r.ok;
        })();
        running = asked.finally(() => { running = null; }).then((ok) => {
            if (!ok || off)
                return;
            if (!awake && owes())
                void go();
            else if (must || news() || owes())
                plan(gap());
        });
        return running;
    }
    function tick() {
        if (beat != null)
            clearTimer(beat);
        beat = off || !awake ? null : setTimer(() => {
            if (have() && o.own())
                void ask();
            tick();
        }, HERE_MS);
    }
    function ask() {
        must = true;
        if (!running)
            return go();
        return running.then(() => (must && !off && !running ? go() : undefined));
    }
    (_d = o.live) === null || _d === void 0 ? void 0 : _d.on('party', {
        news(v, to) {
            var _a, _b;
            if (v === null) {
                const back = !awake;
                if (back)
                    retry.wake();
                awake = true;
                if (back)
                    tick();
                if (seen() || owes() || (back && have() && o.own() && now() - started > HERE_MS / 4))
                    void ask();
                return;
            }
            heard = Math.max(heard, v);
            if (to && to === ((_b = (_a = have()) === null || _a === void 0 ? void 0 : _a.members.find((m) => m.me)) === null || _b === void 0 ? void 0 : _b.seat)) {
                must = true;
                if (!running)
                    plan(gap());
                return;
            }
            if (!running && news())
                plan(gap());
        },
        poll: () => (seen() && have() ? ASK_MS : 0),
        rest() {
            if (owes() && !running)
                void go();
            awake = false;
            tick();
            retry.rest();
            if (timer != null)
                clearTimer(timer);
            timer = null;
        },
        stop,
    });
    tick();
    function stop() {
        off = true;
        tick();
        retry.stop();
        if (timer != null)
            clearTimer(timer);
        timer = null;
    }
    return {
        get party() { return party; },
        get at() { return at; },
        get lost() { return lost; },
        take,
        forget: () => keep(null, true),
        ask,
        touch() {
            if (running)
                return;
            if (have() && o.own() && started === -Infinity)
                must = true;
            if (must || owes())
                plan(CARD_MS);
        },
        stop,
    };
}
