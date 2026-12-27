// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/account.js
import { SERVER, WAIT_MS, makeRpc, picMark } from './cloud.js';
export const CLIENT = '140971784311-o74ojf5q9d80gkk4lrk0s11bbjviuhmp.apps.googleusercontent.com';
const GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth';
const KEY = { me: 'app-account', login: 'app-login', door: 'app-door' };
export const DOOR_MS = 10 * 60000;
const EARLY_MS = 60000;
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
const random = (n = 32) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
export function me(kv) {
    const m = read(kv, KEY.me);
    return m && typeof m.id === 'string' && typeof m.refresh === 'string' ? m : null;
}
export const forget = (kv) => void write(kv, KEY.me, null);
async function auth(env, path, body, token) {
    var _a, _b, _c, _d;
    const f = (_a = env.fetch) !== null && _a !== void 0 ? _a : globalThis.fetch, ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), (_b = env.wait) !== null && _b !== void 0 ? _b : WAIT_MS);
    try {
        const r = await f(`${(_c = env.url) !== null && _c !== void 0 ? _c : SERVER.url}/auth/v1/${path}`, {
            method: 'POST', signal: ctl.signal, body: JSON.stringify(body),
            headers: { apikey: (_d = env.key) !== null && _d !== void 0 ? _d : SERVER.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        });
        if (!r.ok)
            return { ok: false, status: r.status };
        return { ok: true, data: r.status === 204 ? null : await r.json() };
    }
    catch (_e) {
        return { ok: false, status: 0 };
    }
    finally {
        clearTimeout(timer);
    }
}
function keep(env, d, was) {
    const u = d.user || {}, x = u.user_metadata || {};
    return write(env.kv, KEY.me, {
        id: u.id || (was === null || was === void 0 ? void 0 : was.id), name: String(x.name || x.full_name || (was === null || was === void 0 ? void 0 : was.name) || ''), mail: String(u.email || (was === null || was === void 0 ? void 0 : was.mail) || ''),
        access: d.access_token, refresh: d.refresh_token, until: now(env) + (Number(d.expires_in) || 3600) * 1000,
    });
}
export async function loginUrl(env, back, o = {}) {
    const state = random(16), nonce = random(16);
    write(env.kv, KEY.login, { state, nonce, at: now(env), ...o });
    return `${GOOGLE}?${new URLSearchParams({
        client_id: CLIENT, redirect_uri: back, response_type: 'id_token', scope: 'openid email profile', state, nonce: (await picMark(nonce)), prompt: 'select_account',
    })}`;
}
export function takeBack(env, hash) {
    const b = new URLSearchParams(hash.replace(/^#/, ''));
    if (!b.has('state') || !(b.has('id_token') || b.has('error')))
        return null;
    const l = read(env.kv, KEY.login);
    if (!l || b.get('state') !== l.state)
        return { ok: false, why: 'other' };
    write(env.kv, KEY.login, null);
    const { door, to } = l;
    const token = b.get('id_token');
    if (!token)
        return { ok: false, why: b.get('error') === 'access_denied' ? 'cancel' : 'refused', door, to };
    return { ok: true, token, nonce: l.nonce, door, to };
}
export async function enter(env, g) {
    var _a, _b;
    const r = await auth(env, 'token?grant_type=id_token', { provider: 'google', id_token: g.token, nonce: g.nonce });
    if (!r.ok)
        return { ok: false, why: r.status >= 400 && r.status < 500 && r.status !== 429 ? 'refused' : 'net' };
    return ((_a = r.data) === null || _a === void 0 ? void 0 : _a.access_token) && r.data.refresh_token && ((_b = r.data.user) === null || _b === void 0 ? void 0 : _b.id) && keep(env, r.data) ? { ok: true } : { ok: false, why: 'refused' };
}
async function doorOf(key) {
    const door = (await picMark(key));
    return { key, door, number: doorNumber(door) };
}
export const doorNumber = (door) => 10 + (parseInt(door.slice(0, 8), 16) % 90);
export async function openDoor(env, o = {}) {
    const d = read(env.kv, KEY.door);
    if (!o.fresh && (d === null || d === void 0 ? void 0 : d.key) && now(env) - d.at < DOOR_MS)
        return { ...await doorOf(d.key), went: !!d.went };
    const key = random();
    write(env.kv, KEY.door, { key, at: now(env) });
    return { ...await doorOf(key), went: false };
}
export function wentOut(env) {
    const d = read(env.kv, KEY.door);
    if (d === null || d === void 0 ? void 0 : d.key)
        write(env.kv, KEY.door, { key: d.key, at: now(env), went: true });
}
export function waiting(env) {
    const d = read(env.kv, KEY.door);
    return !!(d === null || d === void 0 ? void 0 : d.went) && now(env) - d.at < DOOR_MS;
}
export const shutDoor = (env) => void write(env.kv, KEY.door, null);
export async function leaveAtDoor(env, door, g) {
    const r = await makeRpc(env)('app_door_put', { p_door: door, p_token: g.token, p_nonce: g.nonce });
    return r.ok ? { ok: true } : { ok: false, why: r.firm ? 'refused' : 'net' };
}
export async function knock(env) {
    var _a;
    const d = read(env.kv, KEY.door);
    if (!(d === null || d === void 0 ? void 0 : d.key))
        return null;
    const r = d.got ? { ok: (true), data: d.got } : await makeRpc(env)('app_door_take', { p_key: d.key });
    if (!r.ok)
        return r.firm ? { ok: false, why: 'refused' } : null;
    if (!((_a = r.data) === null || _a === void 0 ? void 0 : _a.token))
        return null;
    write(env.kv, KEY.door, { ...d, got: r.data });
    const e = await enter(env, r.data);
    if (e.ok || e.why !== 'net')
        shutDoor(env);
    return e;
}
let last = Promise.resolve();
function alone(fn) {
    var _a;
    if ((_a = globalThis.navigator) === null || _a === void 0 ? void 0 : _a.locks)
        return (globalThis.navigator.locks.request('app-account', fn));
    const r = last.then(fn);
    last = r.catch(() => { });
    return r;
}
export async function token(env, bad) {
    const good = (m) => m.access !== bad && m.until - now(env) > EARLY_MS;
    const m0 = me(env.kv);
    if (!m0)
        return null;
    if (m0.again)
        return AGAIN;
    if (good(m0))
        return m0.access;
    return alone(async () => {
        var _a;
        const m = me(env.kv);
        if (!m)
            return null;
        if (m.again)
            return AGAIN;
        if (good(m))
            return m.access;
        const r = await auth(env, 'token?grant_type=refresh_token', { refresh_token: m.refresh });
        const cur = me(env.kv);
        if ((cur === null || cur === void 0 ? void 0 : cur.refresh) !== m.refresh)
            return cur && !cur.again ? cur.access : AGAIN;
        if (r.ok && ((_a = r.data) === null || _a === void 0 ? void 0 : _a.access_token)) {
            keep(env, r.data, m);
            return r.data.access_token;
        }
        if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 408)) {
            write(env.kv, KEY.me, { ...m, again: true });
            return AGAIN;
        }
        return { ok: false, why: 'нет сети' };
    });
}
const AGAIN = { ok: false, why: 'вход больше не действует', status: 401, firm: true, own: 'sign' };
export function signedRpc(env) {
    const rpc = makeRpc(env);
    return async (fn, body) => {
        for (let bad = '', i = 0;; i++) {
            const t = await token(env, bad);
            if (t && typeof t !== 'string')
                return t;
            const r = await rpc(fn, body, t || undefined);
            if (r.ok || r.status !== 401 || !t || i) {
                if (!r.ok && r.own === 'left')
                    forget(env.kv);
                return r;
            }
            bad = t;
        }
    };
}
export async function leave(env, o = {}) {
    const t = await token(env);
    if (typeof t === 'string')
        await auth(env, 'logout?scope=' + (o.everywhere ? 'global' : 'local'), {}, t);
    forget(env.kv);
}
