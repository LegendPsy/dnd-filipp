// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/cloud.js
export const SERVER = {
    url: 'https://obqaaghorowolxgangnb.supabase.co',
    key: 'sb_publishable_kdD3LuvbtDCukPPh-CaUQw_Xyj0sCFr',
};
export const WAIT_MS = 8000;
export const cloudId = (id) => /^[0-9a-f]{32}$/.test(id);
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
                return { ok: false, why: `сервер ответил ${res.status}` };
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
    const rpc = makeRpc(o);
    return {
        async save(id, hero, base) {
            var _a, _b;
            if (!cloudId(id))
                return { ok: false, why: 'герой только на телефоне' };
            const r = await rpc('app_hero_save', { p_id: id, p_data: hero, p_base: base || 0 });
            if (!r.ok)
                return { ok: false, why: r.why };
            const rev = Number((_a = r.data) === null || _a === void 0 ? void 0 : _a.rev);
            if (!Number.isInteger(rev))
                return { ok: false, why: 'непонятный ответ сервера' };
            return { ok: true, rev, conflict: !!((_b = r.data) === null || _b === void 0 ? void 0 : _b.conflict) };
        },
        async load(id) {
            if (!cloudId(id))
                return { ok: true, found: false };
            const r = await rpc('app_hero_load', { p_id: id });
            if (!r.ok)
                return { ok: false, why: r.why };
            if (!r.data)
                return { ok: true, found: false };
            const rev = Number(r.data.rev);
            if (!Number.isInteger(rev) || !r.data.data)
                return { ok: false, why: 'непонятный ответ сервера' };
            return { ok: true, found: true, rev, hero: r.data.data };
        },
        async remove(id) {
            if (!cloudId(id))
                return { ok: true, found: false };
            const r = await rpc('app_hero_delete', { p_id: id });
            if (!r.ok)
                return { ok: false, why: r.why };
            return { ok: true, found: r.data === true };
        },
    };
}
