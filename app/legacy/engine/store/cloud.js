// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/cloud.js
export const SERVER = {
    url: 'https://obqaaghorowolxgangnb.supabase.co',
    key: 'sb_publishable_kdD3LuvbtDCukPPh-CaUQw_Xyj0sCFr',
};
export const WAIT_MS = 8000;
export const cloudId = (id) => /^[0-9a-f]{32}$/.test(id);
const firmStatus = (status) => status >= 400 && status < 500 && ![408, 425, 429].includes(status);
async function limitOf(res) {
    if (res.status !== 429 && res.status !== 413)
        return {};
    try {
        const m = /^limit: (many|room|big)$/.exec((await res.json()).message);
        return m ? { limit: (m[1]) } : {};
    }
    catch (_a) {
        return {};
    }
}
export async function picMark(text) {
    try {
        const b = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
    }
    catch (_a) {
        return null;
    }
}
export function makeRpc(o = {}) {
    var _a, _b, _c;
    const url = (_a = o.url) !== null && _a !== void 0 ? _a : SERVER.url;
    const key = (_b = o.key) !== null && _b !== void 0 ? _b : SERVER.key;
    const wait = (_c = o.wait) !== null && _c !== void 0 ? _c : WAIT_MS;
    return async function rpc(fn, body) {
        var _a;
        const f = (_a = o.fetch) !== null && _a !== void 0 ? _a : globalThis.fetch;
        if (!f)
            return { ok: false, why: 'нет сети' };
        const ctl = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = ctl ? setTimeout(() => ctl.abort(), wait) : null;
        try {
            const res = await f(`${url}/rest/v1/rpc/${fn}`, {
                method: 'POST',
                headers: { apikey: key, 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
                signal: ctl === null || ctl === void 0 ? void 0 : ctl.signal,
            });
            if (!res.ok)
                return { ok: false, why: `сервер ответил ${res.status}`, status: res.status, firm: firmStatus(res.status), ...await limitOf(res) };
            return { ok: true, data: await res.json() };
        }
        catch (_b) {
            return { ok: false, why: 'нет сети' };
        }
        finally {
            if (timer)
                clearTimeout(timer);
        }
    };
}
export function makeCloud(o = {}) {
    var _a;
    const rpc = (_a = o.rpc) !== null && _a !== void 0 ? _a : makeRpc(o);
    let plain = false;
    let long = false;
    let last = null;
    async function markOf(hero) {
        var _a;
        const pic = (_a = hero === null || hero === void 0 ? void 0 : hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
        if (typeof pic !== 'string' || !pic)
            return null;
        if ((last === null || last === void 0 ? void 0 : last.pic) !== pic)
            last = { pic, mark: await picMark(pic) };
        return last.mark;
    }
    async function light(id, hero, base) {
        var _a;
        const mark = plain ? null : await markOf(hero);
        if (!mark)
            return null;
        const { portrait, ...who } = hero.who;
        const r = await rpc('app_hero_save', { p_id: id, p_data: { ...hero, who }, p_base: base || 0, p_pic: mark });
        if (!r.ok && r.status === 404) {
            plain = true;
            return null;
        }
        return r.ok && ((_a = r.data) === null || _a === void 0 ? void 0 : _a.no) === 'pic' ? null : r;
    }
    return {
        async save(id, hero, base) {
            var _a, _b, _c, _d;
            if (!cloudId(id))
                return { ok: false, why: 'герой только на телефоне', firm: true };
            const r = (_a = await light(id, hero, base)) !== null && _a !== void 0 ? _a : await rpc('app_hero_save', { p_id: id, p_data: hero, p_base: base || 0 });
            if (!r.ok)
                return r;
            const rev = Number((_b = r.data) === null || _b === void 0 ? void 0 : _b.rev);
            if (!Number.isInteger(rev))
                return { ok: false, why: 'непонятный ответ сервера' };
            return { ok: true, rev, conflict: !!((_c = r.data) === null || _c === void 0 ? void 0 : _c.conflict), ...(((_d = r.data) === null || _d === void 0 ? void 0 : _d.ch) ? { ch: r.data.ch } : {}) };
        },
        async load(id, have) {
            if (!cloudId(id))
                return { ok: true, found: false };
            const mark = have && !long ? await markOf(have.hero) : null;
            let r = have && !long ? await rpc('app_hero_load', { p_id: id, p_rev: have.rev, ...(mark ? { p_pic: mark } : {}) }) : null;
            if (r && !r.ok && r.status === 404) {
                long = true;
                r = null;
            }
            r !== null && r !== void 0 ? r : (r = await rpc('app_hero_load', { p_id: id }));
            if (!r.ok)
                return r;
            if (!r.data)
                return { ok: true, found: false };
            const rev = Number(r.data.rev);
            const ch = r.data.ch ? { ch: r.data.ch } : {};
            if (Number.isInteger(rev) && r.data.same)
                return { ok: true, found: true, rev, hero: null, same: true, ...ch };
            if (!Number.isInteger(rev) || !r.data.data)
                return { ok: false, why: 'непонятный ответ сервера' };
            const hero = r.data.data;
            return { ok: true, found: true, rev, hero: mark && r.data.pic === mark ? { ...hero, who: { ...hero.who, portrait: have === null || have === void 0 ? void 0 : have.hero.who.portrait } } : hero, ...ch };
        },
        async remove(id) {
            if (!cloudId(id))
                return { ok: true, found: false };
            const r = await rpc('app_hero_delete', { p_id: id });
            if (!r.ok)
                return r;
            return { ok: true, found: r.data === true };
        },
    };
}
