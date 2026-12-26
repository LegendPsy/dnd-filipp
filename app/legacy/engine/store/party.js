// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/party.js
import { makeRpc, cloudId } from './cloud.js';
import { CONDITIONS } from '../format/dict.js';
export const CODE_ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const PARTY_MAX = 8;
const LOOK = ({
    А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', З: '3', Б: '6', Ч: '4',
});
export function normCode(text) {
    const s = String(text || '').toUpperCase().replace(/[А-ЯЁ]/g, (c) => LOOK[c] || c).replace(/[^0-9A-Z]/g, '');
    return s.length === 6 && [...s].every((c) => CODE_ABC.includes(c)) ? s : '';
}
export const showCode = (code) => (code && code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code || '');
export function cardOf(hero, sheet, rules) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const cls = Object.entries(sheet.levels || {}).map(([id, lv]) => { var _a, _b, _c; return `${((_c = (_b = (_a = rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.n) || id} ${lv}`; }).join(', ');
    const st = hero.state || {};
    const cond = (st.cond || []).map((c) => (CONDITIONS)[c.id] || c.id);
    if (st.exh)
        cond.push(`Истощение ${st.exh}`);
    const card = {
        n: String(((_a = hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой').slice(0, 40),
        cls: cls.slice(0, 60),
        lvl: sheet.lvl || 1,
        hp: [(_c = (_b = sheet.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : 0, (_e = (_d = sheet.hp) === null || _d === void 0 ? void 0 : _d.max) !== null && _e !== void 0 ? _e : 0, ((_f = sheet.hp) === null || _f === void 0 ? void 0 : _f.temp) || 0],
        ac: (_g = sheet.ac) !== null && _g !== void 0 ? _g : 10,
    };
    const race = (_l = (_j = (_h = rules.races) === null || _h === void 0 ? void 0 : _h.get) === null || _j === void 0 ? void 0 : _j.call(_h, (_k = hero.build) === null || _k === void 0 ? void 0 : _k.race)) === null || _l === void 0 ? void 0 : _l.n;
    if (race)
        card.race = String(race).slice(0, 40);
    if (cond.length)
        card.cond = cond.slice(0, 16);
    if (st.form)
        card.form = String(((_p = (_o = (_m = rules.creatures) === null || _m === void 0 ? void 0 : _m.get) === null || _o === void 0 ? void 0 : _o.call(_m, st.form.id)) === null || _p === void 0 ? void 0 : _p.n) || st.form.id).slice(0, 40);
    if (st.conc)
        card.conc = 1;
    return card;
}
const isParty = (p) => !!p && typeof p === 'object' && typeof p.code === 'string' && Array.isArray(p.members);
export function makeParty(o = {}) {
    var _a;
    const rpc = (_a = o.rpc) !== null && _a !== void 0 ? _a : makeRpc(o);
    let plain = false;
    async function call(fn, body) {
        const r = await rpc(fn, body);
        if (!r.ok)
            return r;
        const d = r.data;
        if (d === null || d === undefined)
            return { ok: true, party: null };
        if (isParty(d))
            return { ok: true, party: d };
        if (d.same)
            return { ok: true, party: null, same: true, seen: Array.isArray(d.seen) ? d.seen : [] };
        const dup = d.dup ? { dup: true } : {};
        if (d.no)
            return { ok: true, party: isParty(d.state) ? d.state : null, no: String(d.no), ...dup };
        if (d.dup)
            return { ok: true, party: isParty(d.state) ? d.state : null, ...dup };
        if (isParty(d.state))
            return { ok: true, party: d.state };
        return { ok: false, why: 'непонятный ответ сервера' };
    }
    const only = (hero) => (cloudId(hero) ? null : ({ ok: true, party: null, no: 'hero' }));
    return {
        mine: async (hero, card, have, ver) => {
            const no = only(hero);
            if (no)
                return no;
            const body = { p_hero: hero, p_card: card !== null && card !== void 0 ? card : null };
            const more = { ...(have ? { p_code: have.code, p_rev: have.rev } : {}), ...(card && ver !== undefined ? { p_ver: ver } : {}) };
            if (!plain && Object.keys(more).length) {
                const r = await call('app_party_mine', { ...body, ...more });
                if (r.ok || r.status !== 404)
                    return r;
                plain = true;
            }
            return call('app_party_mine', body);
        },
        make: async (hero, card, name = '') => only(hero) || call('app_party_make', { p_hero: hero, p_card: card, p_name: name }),
        join: async (hero, code, card) => {
            const c = normCode(code);
            if (!c)
                return ({ ok: true, party: null, no: 'code' });
            return only(hero) || call('app_party_join', { p_hero: hero, p_code: c, p_card: card });
        },
        leave: async (hero) => {
            if (!cloudId(hero))
                return { ok: true, left: false };
            const r = await rpc('app_party_leave', { p_hero: hero });
            return r.ok ? { ok: true, left: r.data === true } : r;
        },
        change: async (hero, ch, op) => only(hero) || call('app_party_change', { p_hero: hero, p_ch: ch, ...(op ? { p_op: op } : {}) }),
    };
}
export const PARTY_KEY = (hero) => `app-party:${hero}`;
