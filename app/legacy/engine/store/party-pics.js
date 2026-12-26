// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/party-pics.js
import { picMark } from './cloud.js';
export const PICS_KEY = (hero) => `app-party-pics:${hero}`;
export function makePartyPics(o) {
    const { api, hero, kv } = o;
    let have = {};
    try {
        have = JSON.parse((kv === null || kv === void 0 ? void 0 : kv.getItem(PICS_KEY(hero))) || '{}') || {};
    }
    catch (_a) { }
    let dead = false, busy = false;
    const no = new Set();
    let last = null;
    const heard = (r) => { if (r.status === 404)
        dead = true; return r.ok; };
    async function give(me) {
        const src = o.face();
        if (!(me === null || me === void 0 ? void 0 : me.seat) || src === null)
            return;
        if (!src) {
            if (me.pic)
                heard(await api.pic(hero, null, null));
            return;
        }
        if ((last === null || last === void 0 ? void 0 : last.src) !== src) {
            const m = await picMark(src);
            if (!m)
                return;
            last = { src, mark: m.slice(0, 16) };
        }
        const { mark } = last;
        if (me.pic === mark || no.has(mark))
            return;
        const pic = await o.small(src);
        const r = pic && pic.length <= 24000 ? await api.pic(hero, pic, mark) : { ok: false, firm: true };
        if (!heard(r) && r.firm)
            no.add(mark);
    }
    async function get(p) {
        var _a, _b, _c;
        const all = p.members.filter((m) => !m.me && m.pic).map((m) => (m.pic));
        const want = all.filter((m) => !have[m] && !no.has(m));
        if (!want.length)
            return;
        const r = await api.pics(hero, want);
        if (!heard(r))
            return;
        for (const m of want)
            if (!((_a = r.data) === null || _a === void 0 ? void 0 : _a[m]))
                no.add(m);
        const old = have;
        have = {};
        for (const m of all)
            if (((_b = r.data) === null || _b === void 0 ? void 0 : _b[m]) || old[m])
                have[m] = ((_c = r.data) === null || _c === void 0 ? void 0 : _c[m]) || old[m];
        try {
            kv === null || kv === void 0 ? void 0 : kv.setItem(PICS_KEY(hero), JSON.stringify(have));
        }
        catch (_d) { }
        o.changed();
    }
    return {
        of: (m) => (m.pic ? have[m.pic] : undefined),
        async meet(p) {
            if (!p || dead || busy)
                return;
            busy = true;
            try {
                await give(p.members.find((m) => m.me));
                if (!dead)
                    await get(p);
            }
            catch (_a) { }
            finally {
                busy = false;
            }
        },
    };
}
