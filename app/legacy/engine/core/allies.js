// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/allies.js
import * as D from '../format/dict.js';
import { Ctx, Refuse, actRec } from './ctx.js';
export function alliesOf(st) {
    return st.allies || [];
}
export function allyGet(c, id) {
    const a = alliesOf(c.st).find((x) => x.id === id);
    if (!a)
        c.no('no-ally', 'Такого союзника нет. Добавьте его на «Поле боя»', { go: 'ally.add' });
    return (a);
}
function notLive(c, a) {
    if (a.live)
        c.no('live', `«${a.n}» обновляется из его приложения: хиты и состояния он ведёт сам`);
}
function put(c, id, fn) {
    c.st.allies = alliesOf(c.st).map((x) => (x.id === id ? tidy(fn(x)) : x));
    c.dirty();
}
function tidy(a) {
    for (const k of Object.keys(a))
        if (a[k] === undefined || (Array.isArray(a[k]) && !a[k].length))
            delete a[k];
    return a;
}
function int(c, v, what, min = 0) {
    if (!Number.isInteger(v) || v < min || v > 9999)
        c.no('bad', `${what}: целое число от ${min}`);
    return v;
}
export function allyAdd(c, cmd) {
    var _a, _b;
    const list = alliesOf(c.st);
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim().slice(0, 40);
    if (!n)
        c.no('bad', 'Напишите имя союзника');
    if (list.some((x) => x.n === n))
        c.no('taken', `«${n}» уже есть. Добавьте примету к имени`);
    const nums = list.map((x) => Number(x.id.slice(1)) || 0);
    const a = { id: `a${Math.max(0, ...nums) + 1}`, n };
    if (cmd.max !== undefined || cmd.hp !== undefined) {
        const max = int(c, (_b = cmd.max) !== null && _b !== void 0 ? _b : cmd.hp, 'Максимум хитов', 1);
        a.hp = { cur: Math.min(max, cmd.hp !== undefined ? int(c, cmd.hp, 'Хиты') : max), max };
    }
    if (cmd.ac !== undefined)
        a.ac = int(c, cmd.ac, 'Класс доспеха', 1);
    c.st.allies = [...list, a];
    c.emit('ally.add', { ally: a.id, n });
    c.out.ally = a;
    c.dirty();
}
export function allySet(c, cmd) {
    var _a, _b;
    const a = allyGet(c, cmd.ally);
    notLive(c, a);
    const n = cmd.n !== undefined ? String(cmd.n).trim().slice(0, 40) : a.n;
    if (!n)
        c.no('bad', 'Напишите имя союзника');
    if (alliesOf(c.st).some((x) => x.id !== a.id && x.n === n))
        c.no('taken', `«${n}» уже есть`);
    let hp = a.hp;
    if (cmd.max !== undefined || cmd.hp !== undefined || cmd.temp !== undefined) {
        const max = cmd.max !== undefined ? int(c, cmd.max, 'Максимум хитов', 1) : (_a = hp === null || hp === void 0 ? void 0 : hp.max) !== null && _a !== void 0 ? _a : int(c, cmd.hp, 'Хиты', 1);
        const cur = Math.min(max, cmd.hp !== undefined ? int(c, cmd.hp, 'Хиты') : (_b = hp === null || hp === void 0 ? void 0 : hp.cur) !== null && _b !== void 0 ? _b : max);
        const temp = cmd.temp !== undefined ? int(c, cmd.temp, 'Временные хиты') : hp === null || hp === void 0 ? void 0 : hp.temp;
        hp = { cur, max, ...(temp ? { temp } : {}) };
    }
    put(c, a.id, (x) => ({ ...x, n, hp, ac: cmd.ac !== undefined ? int(c, cmd.ac, 'Класс доспеха', 1) : x.ac }));
    c.emit('ally.set', { ally: a.id });
}
export function allyOff(c, cmd) {
    var _a, _b;
    const a = allyGet(c, cmd.ally);
    c.st.allies = alliesOf(c.st).filter((x) => x.id !== a.id);
    if (!c.st.allies.length)
        delete c.st.allies;
    for (const x of c.st.act || []) {
        if (!((_b = (_a = x.opts) === null || _a === void 0 ? void 0 : _a.allies) === null || _b === void 0 ? void 0 : _b.includes(a.id)))
            continue;
        const rest = x.opts.allies.filter((y) => y !== a.id);
        x.opts = { ...x.opts };
        if (rest.length)
            x.opts.allies = rest;
        else
            delete x.opts.allies;
    }
    c.emit('ally.off', { ally: a.id });
    c.dirty();
}
export function hurtAlly(c, id, n) {
    const a = allyGet(c, id);
    notLive(c, a);
    if (!a.hp)
        c.no('no-hp', `Хиты «${a.n}» не записаны. Запишите их в его шторке`, { go: 'ally.set' });
    const hp = (a.hp);
    const t = Math.min(hp.temp || 0, n);
    const cur = Math.max(0, hp.cur - (n - t));
    put(c, a.id, (x) => ({ ...x, hp: { cur, max: hp.max, ...((hp.temp || 0) - t ? { temp: (hp.temp || 0) - t } : {}) } }));
    c.emit('ally.hp', { ally: a.id, n: -n, cur });
    return cur;
}
export function healAlly(c, id, n) {
    const a = allyGet(c, id);
    notLive(c, a);
    if (!a.hp)
        return 0;
    const hp = a.hp;
    const cur = Math.min(hp.max, hp.cur + Math.max(0, n));
    put(c, a.id, (x) => ({ ...x, hp: { ...hp, cur } }));
    c.emit('ally.hp', { ally: a.id, n: cur - hp.cur, cur });
    return cur - hp.cur;
}
export function shiftAlly(c, id, d) {
    const a = alliesOf(c.st).find((x) => x.id === id);
    if (!(a === null || a === void 0 ? void 0 : a.hp) || a.live || !d)
        return 0;
    const hp = a.hp;
    const cur = Math.min(hp.max, Math.max(0, hp.cur + d));
    put(c, a.id, (x) => ({ ...x, hp: { ...hp, cur } }));
    c.emit('ally.hp', { ally: a.id, n: cur - hp.cur, cur });
    return cur - hp.cur;
}
export function tempAlly(c, id, n) {
    const a = allyGet(c, id);
    notLive(c, a);
    if (!a.hp)
        return;
    const hp = a.hp;
    const temp = Math.max(hp.temp || 0, n);
    put(c, a.id, (x) => ({ ...x, hp: { ...hp, temp } }));
}
export function cureAlly(c, id, list) {
    const a = allyGet(c, id);
    notLive(c, a);
    const done = (a.cond || []).filter((x) => list.includes(x));
    if (done.length) {
        put(c, a.id, (x) => ({ ...x, cond: (x.cond || []).filter((y) => !done.includes(y)) }));
        for (const k of done)
            c.emit('ally.cond', { ally: a.id, id: k, on: false });
    }
    return done;
}
export function allyHurt(c, cmd) {
    c.out.left = hurtAlly(c, cmd.ally, int(c, cmd.n, 'Урон'));
}
export function allyHeal(c, cmd) {
    const a = allyGet(c, cmd.ally);
    if (!a.hp)
        c.no('no-hp', `Хиты «${a.n}» не записаны. Запишите их в его шторке`, { go: 'ally.set' });
    c.out.healed = healAlly(c, a.id, int(c, cmd.n, 'Лечение'));
}
export function allyCond(c, cmd) {
    const a = allyGet(c, cmd.ally);
    notLive(c, a);
    if (!(cmd.id in D.CONDITIONS) || cmd.id === 'exhaustion')
        c.no('bad', 'Состояние — одно из 14 состояний');
    const has = (a.cond || []).includes(cmd.id);
    if (cmd.off ? !has : has)
        c.no('already', cmd.off ? 'Этого состояния на союзнике нет' : 'Это состояние уже на союзнике');
    put(c, a.id, (x) => ({ ...x, cond: cmd.off ? (x.cond || []).filter((y) => y !== cmd.id) : [...(x.cond || []), cmd.id] }));
    c.emit('ally.cond', { ally: a.id, id: cmd.id, on: !cmd.off });
}
export function allyEff(c, cmd) {
    var _a;
    const a = allyGet(c, cmd.ally);
    notLive(c, a);
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim().slice(0, 40);
    if (!n)
        c.no('bad', 'Напишите, что на союзнике');
    const has = (a.eff || []).some((x) => x.n === n);
    if (cmd.off ? !has : has)
        c.no('already', cmd.off ? 'Этого эффекта на союзнике нет' : 'Этот эффект уже записан');
    const by = cmd.by !== undefined ? String(cmd.by).trim().slice(0, 40) : undefined;
    put(c, a.id, (x) => ({ ...x, eff: cmd.off ? (x.eff || []).filter((y) => y.n !== n) : [...(x.eff || []), { n, ...(by ? { by } : {}) }] }));
    c.emit('ally.eff', { ally: a.id, n, on: !cmd.off });
}
export function allyLive(c, id, from, live) {
    const a = allyGet(c, id);
    put(c, a.id, () => ({ id: a.id, n: String(from.n || a.n), hp: from.hp, ac: from.ac, cond: from.cond, eff: from.eff, live }));
}
const onlyMe = (rec) => { var _a, _b, _c; return ((_a = rec.tgt) === null || _a === void 0 ? void 0 : _a.self) === 'only' || (rec.range === 'self' && ((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.self) !== true && ((_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.self) !== 'also'); };
export function allyTargets(c, opts, rec, cap) {
    const raw = opts.allies !== undefined ? opts.allies : opts.ally !== undefined ? [opts.ally] : [];
    if (!Array.isArray(raw))
        c.no('bad', 'Выберите союзников из списка партии');
    if (!raw.length)
        return [];
    const ids = [...new Set(raw)];
    for (const id of ids)
        allyGet(c, id);
    if (onlyMe(rec))
        c.no('self-only', `«${rec.n}» действует только на вас`);
    const n = ids.length + (opts.self ? 1 : 0);
    if (cap !== undefined && n > cap)
        c.no('too-many', `«${rec.n}»: целей не больше ${cap}. Уберите лишних`);
    return ids;
}
export function myEffOn(st, rules, id) {
    return (st.act || []).filter((a) => { var _a, _b; return (_b = (_a = a.opts) === null || _a === void 0 ? void 0 : _a.allies) === null || _b === void 0 ? void 0 : _b.includes(id); }).map((a) => {
        const r = actRec(rules, a);
        return { id: a.id, n: (r === null || r === void 0 ? void 0 : r.n) || a.id, ...(a.conc ? { conc: true } : {}) };
    });
}
export function allyView(hero, rules) {
    const st = hero.state || {};
    return alliesOf(st).map((a) => ({ ...a, mine: myEffOn(st, rules, a.id) }));
}
const DOWN_ONLY = new Set(['spare-the-dying']);
export function allyOffers(hero, id, rules, castFn, useFn) {
    var _a, _b;
    const base = new Ctx(hero, rules, { src: () => 0 });
    const st = base.st;
    const a = alliesOf(st).find((x) => x.id === id);
    if (!a)
        return [];
    const sh = base.sheet();
    const hurt = !a.hp || a.hp.cur < a.hp.max;
    const down = !!a.hp && a.hp.cur <= 0;
    const on = new Set(myEffOn(st, rules, id).map((x) => x.id));
    const conds = a.cond || [];
    const free = (min) => sh.slots.filter((s) => s.lvl >= min && s.left > 0).map((s) => s.lvl);
    const list = [];
    const dry = (fn) => {
        const c = new Ctx(hero, rules, { src: () => 0 });
        c._sheet = sh;
        try {
            fn(c);
            return null;
        }
        catch (err) {
            if (err instanceof Refuse)
                return err;
            throw err;
        }
    };
    const judge = (o, r) => {
        if (!r)
            return;
        if (r.code === 'need' && r.need && (r.need.from === undefined || r.need.from.length)) {
            o.need = r.need;
            return;
        }
        o.can = false;
        o.no = { code: r.code, n: r.n, ...(r.go ? { go: r.go } : {}) };
    };
    const why = (rec) => {
        if (onlyMe(rec) || rec.summon || rec.form)
            return null;
        if (DOWN_ONLY.has(rec.id))
            return down ? 'down' : null;
        const cure = (rec.cure || []).filter((k) => conds.includes(k));
        if (cure.length)
            return 'cure';
        if (rec.heal)
            return hurt ? 'heal' : null;
        if (rec.eff && !rec.eff.foe && !rec.dmg && !rec.save && !rec.atk && rec.tgt)
            return on.has(rec.id) ? null : 'buff';
        return null;
    };
    const seen = new Set();
    for (const s of sh.spells) {
        if (seen.has(s.id))
            continue;
        const rec = rules.spells.get(s.id);
        const w = rec && why(rec);
        if (!w)
            continue;
        seen.add(s.id);
        const o = { id: rec.id, kind: 'spell', n: rec.n, cost: rec.time, can: true, why: w };
        if (w === 'cure')
            o.cure = rec.cure.filter((k) => conds.includes(k));
        if (rec.heal)
            o.heal = rec.heal;
        const cmd = { t: 'cast', spell: rec.id, opts: { ally: id } };
        if (rec.lvl > 0) {
            const sl = free(rec.lvl);
            o.slots = sl;
            if (sl.length)
                cmd.slot = sl[0];
        }
        judge(o, dry((c) => castFn(c, cmd)));
        o.cmd = cmd;
        list.push(o);
    }
    for (const view of sh.acts) {
        if (seen.has(view.id) || view.ok === false)
            continue;
        const raw = ((_a = rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a) || view;
        if (raw.cost === 'auto' || raw.when)
            continue;
        const w = why({ ...raw, tgt: raw.tgt || (raw.heal || raw.cure ? { n: 1 } : undefined) });
        if (!w)
            continue;
        seen.add(view.id);
        const o = { id: view.id, kind: 'act', n: raw.n || ((_b = view.src) === null || _b === void 0 ? void 0 : _b.n) || view.id, cost: raw.cost, can: true, why: w };
        if (w === 'cure')
            o.cure = raw.cure.filter((k) => conds.includes(k));
        if (view.heal)
            o.heal = view.heal;
        const cmd = { t: 'use', act: view.id, opts: { ally: id } };
        judge(o, dry((c) => useFn(c, cmd)));
        o.cmd = cmd;
        list.push(o);
    }
    const W = { down: 0, heal: 1, cure: 2, buff: 3 };
    list.sort((x, y) => (x.can === y.can ? 0 : x.can ? -1 : 1) || W[(x.why)] - W[(y.why)]);
    return list;
}
