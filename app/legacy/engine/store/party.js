// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/party.js
import { makeRpc, cloudId } from './cloud.js';
import { normCode, showCode } from './party-code.js';
import { CONDITIONS, LANGS } from '../format/dict.js';
import { derive } from '../core/derive.js';
import { seeOf, thingOf, actKey, itemKey, isHidden } from '../core/see.js';
import { thingName } from '../core/spend.js';
export { normCode, showCode };
export const PARTY_MAX = 8;
export const CARD_MAX = 3000;
const HANDS = ['main', 'off', 'both', 'shield'];
const short = (s, n = 40) => String(s).slice(0, n);
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
export function cardOf(hero, sheet, rules) {
    var _a, _b, _c, _d, _e, _f, _g;
    const see = seeOf(hero);
    const card = {
        n: short(((_a = hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой'),
        cls: short(Object.entries(sheet.levels || {}).map(([id, lv]) => { var _a, _b, _c; return `${((_c = (_b = (_a = rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.n) || id} ${lv}`; }).join(', '), 60),
        lvl: sheet.lvl || 1,
    };
    const race = (_e = (_c = (_b = rules.races) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, (_d = hero.build) === null || _d === void 0 ? void 0 : _d.race)) === null || _e === void 0 ? void 0 : _e.n;
    if (race)
        card.race = short(race);
    if (see.fight)
        fightOn(card, hero, sheet, rules, see.things);
    if (see.things)
        thingsOn(card, hero, sheet, rules);
    if (see.me) {
        const langs = langsOn(hero, sheet, rules, see);
        if (langs.length)
            card.langs = langs.slice(0, 12).map((x) => (LANGS)[x] || x);
        if ((_f = hero.who) === null || _f === void 0 ? void 0 : _f.look)
            card.look = short(hero.who.look, 400);
    }
    for (const k of ['look', 'worn', 'hands', 'eff', 'langs', 'cond']) {
        while (bytes(card) > CARD_MAX && ((_g = card[k]) === null || _g === void 0 ? void 0 : _g.length))
            card[k] = typeof card[k] === 'string' ? '' : card[k].slice(0, -1);
        if (card[k] && !card[k].length)
            delete card[k];
    }
    return card;
}
function fightOn(card, hero, sheet, rules, things) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
    const st = hero.state || {};
    const open = (a) => (things || !thingOf(a, rules)) && !isHidden(hero, actKey(a, rules));
    const name = (a) => {
        var _a, _b, _c, _d, _e, _f, _g;
        const id = a.spell || (a.src === 'spell' ? a.id : '');
        return thingName(rules, a) || a.n || (id ? (_c = (_b = (_a = rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) === null || _c === void 0 ? void 0 : _c.n : a.src === 'basic' ? '' : (_g = (_f = (_e = (_d = rules.acts) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, a.id)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.n) || '';
    };
    card.hp = [(_b = (_a = sheet.hp) === null || _a === void 0 ? void 0 : _a.cur) !== null && _b !== void 0 ? _b : 0, (_d = (_c = sheet.hp) === null || _c === void 0 ? void 0 : _c.max) !== null && _d !== void 0 ? _d : 0, ((_e = sheet.hp) === null || _e === void 0 ? void 0 : _e.temp) || 0];
    if ((_f = st.death) === null || _f === void 0 ? void 0 : _f.dead)
        card.down = 'dead';
    else if (((_g = st.death) === null || _g === void 0 ? void 0 : _g.stable) && card.hp[0] <= 0)
        card.down = 'stable';
    const cond = (st.cond || []).map((c) => (CONDITIONS)[c.id] || c.id);
    if (st.exh)
        cond.push(`Истощение ${st.exh}`);
    if (cond.length)
        card.cond = [...new Set(cond)].slice(0, 16);
    const acts = st.act || [];
    if (st.form) {
        const by = acts.find((a) => a.id === st.form.via) || { id: st.form.via, src: ((_l = (_k = (_j = (_h = rules.acts) === null || _h === void 0 ? void 0 : _h.get) === null || _j === void 0 ? void 0 : _j.call(_h, st.form.via)) === null || _k === void 0 ? void 0 : _k.owner) === null || _l === void 0 ? void 0 : _l.kind) === 'item' ? 'item' : 'act' };
        if (open(by)) {
            card.form = short(((_p = (_o = (_m = rules.creatures) === null || _m === void 0 ? void 0 : _m.get) === null || _o === void 0 ? void 0 : _o.call(_m, st.form.id)) === null || _p === void 0 ? void 0 : _p.n) || st.form.id);
            const f = st.form.hp && ((_q = sheet.form) === null || _q === void 0 ? void 0 : _q.hp);
            if (f)
                card.fhp = [(_r = f.cur) !== null && _r !== void 0 ? _r : 0, (_s = f.max) !== null && _s !== void 0 ? _s : 0, f.temp || 0];
        }
    }
    const held = st.conc && acts.find((a) => a.conc && a.id === st.conc.id);
    if (st.conc && open(held || { id: st.conc.id, src: 'spell' }))
        card.conc = short(held ? name(held) : ((_v = (_u = (_t = rules.spells) === null || _t === void 0 ? void 0 : _t.get) === null || _u === void 0 ? void 0 : _u.call(_t, st.conc.id)) === null || _v === void 0 ? void 0 : _v.n) || '') || 1;
    const eff = acts.filter((a) => { var _a, _b; return a !== held && open(a) && name(a) && (a.src === 'other' || (((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) !== false && !((_b = a.opts) === null || _b === void 0 ? void 0 : _b.foe))); })
        .map((a) => ({ id: a.spell || a.id, n: short(name(a)), ...(a.by ? { by: short(a.by) } : {}) }));
    if (eff.length)
        card.eff = eff.slice(0, 12);
}
function without(hero, sheet, rules, item, act) {
    var _a, _b;
    const all = ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [], acts = ((_b = hero.state) === null || _b === void 0 ? void 0 : _b.act) || [];
    const items = all.filter(item), own = acts.filter(act);
    if (own.length === acts.length && !all.some((it) => it.eq !== undefined && !items.includes(it)))
        return sheet;
    return derive({ ...hero, bag: { ...hero.bag, items }, state: { ...hero.state, act: own } }, rules);
}
function langsOn(hero, sheet, rules, see) {
    var _a;
    if (!((_a = sheet.langs) === null || _a === void 0 ? void 0 : _a.length))
        return [];
    return without(hero, sheet, rules, (it) => see.things && !isHidden(hero, itemKey(it)), (a) => (thingOf(a, rules) ? see.things : see.fight) && !isHidden(hero, actKey(a, rules))).langs || [];
}
function thingsOn(card, hero, sheet, rules) {
    var _a, _b, _c;
    const all = ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [], secret = all.filter((it) => isHidden(hero, itemKey(it)));
    card.ac = (_b = without(hero, sheet, rules, (it) => !secret.includes(it), (a) => !isHidden(hero, actKey(a, rules))).ac) !== null && _b !== void 0 ? _b : 10;
    const name = (it) => { var _a, _b, _c; return short(it.hid ? 'Неизученная вещь' : (it.id !== undefined && ((_c = (_b = (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n)) || it.name || 'Вещь', 60); };
    const list = (f) => all.filter((it) => !secret.includes(it) && f(it)).map(name).slice(0, 12);
    const hands = list((it) => HANDS.includes(it.eq) || (it.rdy && it.eq === undefined)), worn = list((it) => it.eq !== undefined && !HANDS.includes(it.eq));
    if (hands.length)
        card.hands = hands;
    if (worn.length)
        card.worn = worn;
    card.money = Object.fromEntries(Object.entries(((_c = hero.bag) === null || _c === void 0 ? void 0 : _c.money) || {}).filter(([, v]) => v));
}
const KEY_MAX = 80;
export function stockOf(it, rules) {
    var _a, _b, _c, _d, _e, _f;
    if (it.id === undefined)
        return { k: 'n:' + String(it.name).toLowerCase(), name: it.name };
    const n = ((_c = (_b = (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n) || it.id;
    const sp = it.sp !== undefined ? (_f = (_e = (_d = rules.spells) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, it.sp)) === null || _f === void 0 ? void 0 : _f.n : undefined;
    const own = ([['sp', sp && it.sp], ['ch', it.ch || undefined], ['base', it.base]]).filter(([, v]) => v !== undefined && v !== false).map(([x, v]) => `~${x}=${v}`);
    let k = it.id;
    for (const x of own)
        if (k.length + x.length <= KEY_MAX)
            k += x;
    return { k, name: short(`${n}${sp ? `: ${sp}` : ''}${it.ch ? `, зарядов потрачено ${it.ch}` : ''}`, 60) };
}
export function stockIn(x, rules) {
    var _a, _b, _c, _d, _e;
    const out = { id: x.id };
    for (const part of String((_a = x.k) !== null && _a !== void 0 ? _a : '').split('~').slice(1)) {
        const [f, v] = part.split('=');
        if (f === 'ch' && /^\d+$/.test(v))
            out.ch = Number(v);
        else if (f === 'sp' && ((_c = (_b = rules.spells) === null || _b === void 0 ? void 0 : _b.has) === null || _c === void 0 ? void 0 : _c.call(_b, v)))
            out.sp = v;
        else if (f === 'base' && ((_e = (_d = rules.items) === null || _d === void 0 ? void 0 : _d.has) === null || _e === void 0 ? void 0 : _e.call(_d, v)))
            out.base = v;
    }
    return out;
}
const looksParty = (p) => !!p && typeof p === 'object' && typeof p.code === 'string' && Array.isArray(p.members);
const isParty = (p) => {
    if (!looksParty(p))
        return false;
    p.members = p.members.filter((m) => m && typeof m === 'object');
    for (const m of p.members)
        m.card = cardIn(m.card);
    return true;
};
const isStr = (v) => typeof v === 'string', isNum = (v) => Number.isFinite(v);
const isHp = (v) => Array.isArray(v) && v.length >= 2 && v.every(isNum);
const strings = (v) => Array.isArray(v) && v.every(isStr);
const CARD = {
    n: isStr, cls: isStr, race: isStr, look: isStr, down: isStr, form: isStr, lvl: isNum, ac: isNum, hp: isHp, fhp: isHp,
    cond: strings, langs: strings, hands: strings, worn: strings, conc: (v) => isStr(v) || v === 1 || v === true,
    eff: (v) => Array.isArray(v) && v.every((x) => x && isStr(x.n)),
    money: (v) => !!v && typeof v === 'object' && Object.values(v).every(isNum),
};
export function cardIn(card) {
    if (!card || typeof card !== 'object' || Array.isArray(card))
        return {};
    return Object.fromEntries(Object.entries(card).filter(([k, v]) => (CARD[k] ? CARD[k](v) : v !== null)));
}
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
            return { ok: true, party: null, same: true, off: Array.isArray(d.off) ? d.off : [] };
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
        drop: async (hero, seat) => only(hero) || call('app_party_drop', { p_hero: hero, p_seat: seat }),
        recode: async (hero, was) => only(hero) || call('app_party_recode', { p_hero: hero, p_code: was }),
        pic: (hero, pic, mark) => rpc('app_party_pic', { p_hero: hero, p_pic: pic, p_mark: mark }),
        pics: (hero, want) => rpc('app_party_pics', { p_hero: hero, p_want: want }),
        change: async (hero, ch, op) => only(hero) || call('app_party_change', { p_hero: hero, p_ch: ch, ...(op ? { p_op: op } : {}) }),
    };
}
export const PARTY_KEY = (hero) => `app-party:${hero}`;
export const LOST_KEY = (hero) => `app-party-lost:${hero}`;
