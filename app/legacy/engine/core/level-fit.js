// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/level-fit.js
import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared, classAdds } from '../format/hero.js';
import { wasOnList } from '../format/allow.js';
import { rowsOf } from '../format/check.js';
import { attunedCount } from './derive.js';
import { endAct } from './life.js';
import { summonEnd, summonsGrown } from './summons.js';
import { fitPicks } from './repick.js';
import { basicAct } from '../format/basic.js';
const quiet = ({ add() { }, errs: [] });
const PARTS = ['slots', 'res', 'hd', 'prep', 'prepOpen', 'pick', 'pickOpen', 'modes', 'modesOpen', 'act', 'conc', 'form', 'sum', 'sumRoll'];
const copy = (v) => (v === undefined ? undefined : structuredClone(v));
const same = (a, b) => JSON.stringify(a !== null && a !== void 0 ? a : null) === JSON.stringify(b !== null && b !== void 0 ? b : null);
function ownActs(c, w) {
    var _a, _b, _c;
    const out = new Set();
    const scan = (list) => { var _a; for (const a of list || []) {
        out.add(a.id);
        scan((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts);
    } };
    for (const o of w.owned) {
        scan(o.f.acts);
        scan(rowsOf(o.f.table));
    }
    for (const it of ((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || [])
        scan((_b = c.rules.items.get(it.id)) === null || _b === void 0 ? void 0 : _b.acts);
    for (const sp of c.rules.spells.values())
        if ((_c = sp.eff) === null || _c === void 0 ? void 0 : _c.acts)
            scan(sp.eff.acts);
    return out;
}
function fitSpent(c) {
    var _a;
    const st = c.st, sh = c.sheet();
    for (const [l, u] of Object.entries(((_a = st.slots) === null || _a === void 0 ? void 0 : _a.used) || {})) {
        const s = sh.slots[Number(l) - 1];
        const cap = s ? s.max + s.extra : 0;
        if ((u) > cap) {
            if (cap)
                st.slots.used[l] = cap;
            else
                delete st.slots.used[l];
        }
    }
    for (const [id, u] of Object.entries(st.res || {})) {
        const r = sh.res[id];
        if (!r)
            delete st.res[id];
        else if ((u) > r.max)
            st.res[id] = r.max;
    }
    for (const [d, u] of Object.entries(st.hd || {})) {
        const h = sh.hd[d];
        if (!h)
            delete st.hd[d];
        else if ((u) > h.max)
            st.hd[d] = h.max;
    }
}
function fitActs(c, w) {
    var _a, _b, _c, _d;
    const st = c.st;
    for (const a of [...(st.act || [])])
        if (a.src === 'basic' && !((_a = a.opts) === null || _a === void 0 ? void 0 : _a.k) && !((_b = basicAct(c.rules, a.id)) === null || _b === void 0 ? void 0 : _b.eff))
            endAct(c, a);
    if (((_c = st.act) === null || _c === void 0 ? void 0 : _c.some((a) => a.src === 'act')) || st.form || st.sum || st.sumRoll) {
        const acts = ownActs(c, w);
        const lost = (id) => !acts.has(id) && !c.rules.spells.has(id);
        for (const a of [...(st.act || [])])
            if (a.src === 'act' && !acts.has(a.id))
                endAct(c, a);
        if (st.form && lost(st.form.via)) {
            st.form = null;
            c.emit('form.out', { over: 0 });
        }
        for (const s of [...(st.sum || [])])
            if (lost(s.via))
                summonEnd(c, { uid: s.uid });
        if (st.sum)
            summonsGrown(c);
        for (const via of Object.keys(st.sumRoll || {}))
            if (lost(via))
                delete st.sumRoll[via];
    }
    const modes = new Map(w.owned.flatMap((o) => (o.f.modes || []).map((m) => [m.id, m])));
    for (const [id, v] of Object.entries(st.modes || {}))
        if (!((_d = modes.get(id)) === null || _d === void 0 ? void 0 : _d.opts.some((o) => o.id === v)))
            delete st.modes[id];
    if (st.modesOpen)
        st.modesOpen = st.modesOpen.filter((id) => modes.has(id));
    if (st.modesOpen && !st.modesOpen.length)
        delete st.modesOpen;
}
function fitSpells(c, w, up) {
    var _a, _b, _c;
    const st = c.st, R = c.rules;
    const casts = (cid) => (w.levels[cid] ? castOf(R, cid, w.subs[cid]) : null);
    const top = (cid, cast) => maxSpellLvl(cast, R.classes.get(cid), w.levels[cid]);
    for (const [cid, list] of Object.entries(st.book || {})) {
        const cast = casts(cid);
        if ((cast === null || cast === void 0 ? void 0 : cast.kind) !== 'book') {
            delete st.book[cid];
            continue;
        }
        const own = new Set(bookOf(w, cid)), max = top(cid, cast);
        st.book[cid] = (list).filter((id) => { var _a, _b; return !own.has(id) && ((_b = (_a = R.spells.get(id)) === null || _a === void 0 ? void 0 : _a.lvl) !== null && _b !== void 0 ? _b : 0) <= max; });
        if (!st.book[cid].length)
            delete st.book[cid];
    }
    if (st.book && !Object.keys(st.book).length)
        delete st.book;
    for (const [cid, list] of Object.entries(st.prep || {})) {
        const cast = casts(cid);
        const max = (cast === null || cast === void 0 ? void 0 : cast.kind) === 'prepared' || (cast === null || cast === void 0 ? void 0 : cast.kind) === 'book' ? top(cid, cast) : 0;
        if (max < 1) {
            delete st.prep[cid];
            continue;
        }
        const book = cast.kind === 'book' ? new Set(bookOf(w, cid, st)) : null;
        const always = new Set(alwaysPrepared(w, cid));
        const adds = classAdds(w.owned, cast.list);
        const lim = up ? Infinity : (_c = (_b = (_a = c.sheet().spellcasting.find((x) => x.cls === cid)) === null || _a === void 0 ? void 0 : _a.prep) === null || _b === void 0 ? void 0 : _b.max) !== null && _c !== void 0 ? _c : 0;
        let n = 0;
        st.prep[cid] = (list).filter((id) => {
            const sp = R.spells.get(id);
            if (!sp || sp.lvl < 1 || sp.lvl > max)
                return false;
            if (book ? !book.has(id) : !wasOnList(c.h, R, sp, cast.list, adds))
                return false;
            return always.has(id) || ++n <= lim;
        });
    }
    if (st.prepOpen && !c.sheet().spellcasting.some((x) => x.prep))
        delete st.prepOpen;
}
function fitAttune(c) {
    var _a, _b, _c;
    const max = Math.max(3, (_b = (_a = c.sheet().x) === null || _a === void 0 ? void 0 : _a.attune) !== null && _b !== void 0 ? _b : 0);
    const on = (((_c = c.h.bag) === null || _c === void 0 ? void 0 : _c.items) || []).filter((it) => it.att);
    while (on.length && attunedCount(c.h, c.rules) > max) {
        const it = on.pop();
        delete it.att;
        c.emit('item.attune', { uid: it.uid, on: false });
    }
}
export function fitLevel(c, up = false) {
    fitPicks(c);
    const w = walkHero(c.h, c.rules, quiet);
    fitActs(c, w);
    c.dirty();
    fitSpells(c, w, up);
    fitAttune(c);
    c.dirty();
    fitSpent(c);
    c.dirty();
}
export function levelState(c) {
    var _a;
    const st = c.st;
    return {
        hp: st.hp.cur,
        parts: Object.fromEntries(PARTS.map((k) => [k, copy(st[k])])),
        book: copy(st.book) || {},
        att: (((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => it.att).map((it) => it.uid),
    };
}
export function putAside(c, was, lvl, hp, entry) {
    var _a, _b, _c;
    const now = levelState(c);
    const rec = { lvl, entry };
    if (was.hp - hp !== now.hp)
        rec.hp = [was.hp, now.hp];
    for (const k of PARTS)
        if (!same(was.parts[k], now.parts[k]))
            (rec.parts || (rec.parts = {}))[k] = [(_a = was.parts[k]) !== null && _a !== void 0 ? _a : null, (_b = now.parts[k]) !== null && _b !== void 0 ? _b : null];
    for (const [cid, list] of Object.entries(was.book)) {
        const gone = (list).filter((id) => { var _a; return !((_a = now.book[cid]) === null || _a === void 0 ? void 0 : _a.includes(id)); });
        if (gone.length)
            (rec.book || (rec.book = {}))[cid] = gone;
    }
    const off = was.att.filter((uid) => !now.att.includes(uid));
    if (off.length)
        rec.att = off;
    const rest = (((_c = c.h.prefs) === null || _c === void 0 ? void 0 : _c.back) || []).filter((x) => x.lvl > lvl);
    keepBack(c, [rec, ...rest]);
}
export const asideEntry = (hero, lvl) => { var _a, _b; return ((_b = (((_a = hero.prefs) === null || _a === void 0 ? void 0 : _a.back) || []).find((x) => x.lvl === lvl)) === null || _b === void 0 ? void 0 : _b.entry) || null; };
export function giveBack(c, hp) {
    var _a, _b, _c, _d, _e;
    const all = (_a = c.h.prefs) === null || _a === void 0 ? void 0 : _a.back;
    if (!all)
        return;
    const st = c.st, lvl = c.h.build.lv.length;
    const rec = all.find((x) => x.lvl === lvl);
    const rest = all.filter((x) => x.lvl > lvl);
    if ((rec === null || rec === void 0 ? void 0 : rec.hp) && rec.hp[1] === hp)
        st.hp.cur = Math.min(rec.hp[0], c.sheet().hp.max);
    for (const [k, [was, now]] of Object.entries((rec === null || rec === void 0 ? void 0 : rec.parts) || {})) {
        if (!same(st[k], now))
            continue;
        if (was === null)
            delete st[k];
        else
            st[k] = copy(was);
    }
    const w = walkHero(c.h, c.rules, quiet);
    for (const [cid, list] of Object.entries((rec === null || rec === void 0 ? void 0 : rec.book) || {})) {
        const cast = w.levels[cid] ? castOf(c.rules, cid, w.subs[cid]) : null;
        const max = (cast === null || cast === void 0 ? void 0 : cast.kind) === 'book' ? maxSpellLvl(cast, c.rules.classes.get(cid), w.levels[cid]) : 0;
        const have = new Set(cast ? bookOf(w, cid, st) : []);
        const fits = (list).filter((id) => { var _a, _b; return !have.has(id) && ((_b = (_a = c.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.lvl) !== null && _b !== void 0 ? _b : 99) <= max; });
        if (fits.length)
            st.book = { ...(st.book || {}), [cid]: [...(((_b = st.book) === null || _b === void 0 ? void 0 : _b[cid]) || []), ...fits] };
        const wait = (list).filter((id) => !have.has(id) && !fits.includes(id));
        if (!wait.length)
            continue;
        let next = rest.find((x) => x.lvl === lvl + 1);
        if (!next)
            rest.unshift((next = { lvl: lvl + 1 }));
        next.book = { ...(next.book || {}), [cid]: [...new Set([...(((_c = next.book) === null || _c === void 0 ? void 0 : _c[cid]) || []), ...wait])] };
    }
    for (const it of ((_d = c.h.bag) === null || _d === void 0 ? void 0 : _d.items) || [])
        if ((_e = rec === null || rec === void 0 ? void 0 : rec.att) === null || _e === void 0 ? void 0 : _e.includes(it.uid))
            it.att = true;
    keepBack(c, rest);
    c.dirty();
}
function keepBack(c, list) {
    const { back: _was, ...prefs } = c.h.prefs || {};
    if (list.length)
        prefs.back = list;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
}
