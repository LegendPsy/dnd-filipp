// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/foes.js
import * as D from '../format/dict.js';
import { actRec } from './ctx.js';
import { endAct } from './life.js';
const BASE = 'Враг';
export const OTHER = 'other';
export function foesOf(st) {
    return st.foes || [];
}
export const markedBy = (a) => { var _a, _b; return [(_a = a === null || a === void 0 ? void 0 : a.opts) === null || _a === void 0 ? void 0 : _a.foe, (_b = a === null || a === void 0 ? void 0 : a.opts) === null || _b === void 0 ? void 0 : _b.foe2].filter(Boolean); };
export function marksOf(st) {
    var _a;
    const out = {};
    for (const a of st.act || [])
        if ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe)
            out[a.id] = [...(out[a.id] || []), ...markedBy(a)];
    return out;
}
export function foeCtx(st, id) {
    return { foe: id, marks: marksOf(st), ftags: foeTags(st, id) || undefined };
}
function foeGet(c, id) {
    const f = foesOf(c.st).find((x) => x.id === id);
    if (!f)
        c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
    return f;
}
function nextId(st) {
    const nums = foesOf(st).map((x) => Number(x.id.slice(1)) || 0);
    return `f${Math.max(0, ...nums) + 1}`;
}
export function foeNew(c, name, more = {}) {
    const st = c.st;
    const list = foesOf(st);
    const id = nextId(st);
    const taken = new Set(list.map((x) => x.n));
    let n = (name !== null && name !== void 0 ? name : '').trim().slice(0, 40);
    if (!n)
        n = `${BASE} ${id.slice(1)}`;
    if (taken.has(n)) {
        let k = 2;
        while (taken.has(`${n} ${k}`))
            k++;
        n = `${n} ${k}`;
    }
    const f = { id, n, ...more };
    st.foes = [...list, f];
    c.emit('foe.add', { foe: id, n });
    c.dirty();
    return f;
}
export function pickFoe(c, want) {
    const st = c.st;
    if (want === 'new' || want === OTHER)
        return foeNew(c).id;
    if (want !== undefined) {
        if (typeof want !== 'string')
            c.no('bad', 'Выберите цель из списка целей боя или добавьте новую');
        const f = foeGet(c, want);
        if (f.down)
            c.no('foe-down', `У «${f.n}» 0 хитов: выберите другую цель`, { go: 'foe' });
        return f.id;
    }
    const up = foesOf(st).filter((x) => !x.down);
    if (!up.length)
        return foeNew(c).id;
    return c.no('need', 'На кого?', { need: { field: 'foe', n: 'Цель', from: [...up.map((x) => x.id), 'new'] } });
}
export function pickOther(c, first, want) {
    const rest = foesOf(c.st).filter((x) => !x.down && x.id !== first);
    if (want === undefined && rest.length > 1)
        c.no('need', 'Кто второй?', { need: { field: 'foe2', n: 'Вторая цель', from: [...rest.map((x) => x.id), 'new'] } });
    const id = pickFoe(c, want !== null && want !== void 0 ? want : (rest.length ? rest[0].id : 'new'));
    if (id === first)
        c.no('same', 'Вторая цель удвоенного заклинания — другое существо');
    return id;
}
function marksOn(c, foe) {
    return (c.st.act || []).filter((a) => markedBy(a).includes(foe)).map((a) => { var _a; return ({ a, eff: ((_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) || {} }); });
}
function markName(c, a) {
    const r = actRec(c.rules, a);
    return (r === null || r === void 0 ? void 0 : r.n) || a.id;
}
const BATCH = 20;
function foeFields(c, x, was) {
    var _a, _b;
    const out = {};
    const int = (v, what, min = 0) => {
        if (!Number.isInteger(v) || v < min || v > 9999)
            c.no('bad', `${what}: целое число от ${min}`);
        return v;
    };
    if (x.max !== undefined || x.hp !== undefined) {
        const max = x.max !== undefined ? int(x.max, 'Максимум хитов', 1) : (_b = (_a = was === null || was === void 0 ? void 0 : was.hp) === null || _a === void 0 ? void 0 : _a.max) !== null && _b !== void 0 ? _b : int(x.hp, 'Хиты', 1);
        const cur = x.hp !== undefined ? int(x.hp, 'Хиты') : x.max !== undefined && (was === null || was === void 0 ? void 0 : was.hp) ? Math.min(was.hp.cur, max) : max;
        out.hp = { cur: Math.min(cur, max), max };
    }
    if (x.ac !== undefined)
        out.ac = int(x.ac, 'Класс доспеха', 1);
    if (x.kind !== undefined) {
        if (x.kind && !(x.kind in D.CREATURE_TYPES))
            c.no('bad', 'Вид существа — слово из списка видов');
        out.kind = x.kind || undefined;
    }
    for (const k of ['res', 'vul', 'imm']) {
        if (x[k] === undefined)
            continue;
        if (!Array.isArray(x[k]) || x[k].some((t) => !(t in D.DAMAGE)))
            c.no('bad', 'Виды урона — списком из 13 видов');
        out[k] = x[k].length ? [...new Set(x[k])] : undefined;
    }
    if (x.surp !== undefined)
        out.surp = x.surp ? true : undefined;
    if (x.acted !== undefined)
        out.acted = x.acted ? true : undefined;
    return out;
}
function tidy(f) {
    for (const k of Object.keys(f))
        if (f[k] === undefined)
            delete f[k];
    return f;
}
export function foeAdd(c, cmd) {
    var _a, _b, _c;
    const made = [];
    if (cmd.list !== undefined) {
        if (!Array.isArray(cmd.list) || !cmd.list.length || cmd.list.length > BATCH)
            c.no('bad', `Список целей: от 1 до ${BATCH}`);
        for (const x of cmd.list) {
            if (!x || typeof x !== 'object')
                c.no('bad', 'Впишите цель: имя, хиты, класс доспеха');
            made.push(foeNew(c, x.n, tidy(foeFields(c, { ...x, surp: (_a = x.surp) !== null && _a !== void 0 ? _a : cmd.surp }))));
        }
    }
    else {
        const count = (_b = cmd.count) !== null && _b !== void 0 ? _b : 1;
        if (!Number.isInteger(count) || count < 1 || count > BATCH)
            c.no('bad', `Сколько врагов: от 1 до ${BATCH}`);
        const more = tidy(foeFields(c, cmd));
        const base = String((_c = cmd.n) !== null && _c !== void 0 ? _c : '').trim().slice(0, 36);
        if (count === 1)
            made.push(foeNew(c, base, { ...more }));
        else {
            const taken = new Set(foesOf(c.st).map((x) => x.n));
            let k = 1;
            for (let i = 0; i < count; i++) {
                if (!base) {
                    made.push(foeNew(c, '', { ...more }));
                    continue;
                }
                while (taken.has(`${base} ${k}`))
                    k++;
                taken.add(`${base} ${k}`);
                made.push(foeNew(c, `${base} ${k}`, { ...more }));
            }
        }
    }
    c.out.foe = made[0];
    if (made.length > 1)
        c.out.foes = made;
}
export function foeSet(c, cmd) {
    const f = foeGet(c, cmd.foe);
    if (cmd.n !== undefined)
        foeName(c, { foe: f.id, n: cmd.n });
    const more = foeFields(c, cmd, f);
    const now = (tidy({ ...foesOf(c.st).find((x) => x.id === f.id), ...more }));
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? now : x));
    c.emit('foe.set', { foe: f.id });
    c.dirty();
    if (now.hp && now.hp.cur <= 0 && !now.down)
        setDown(c, now, false);
    else if (now.hp && now.hp.cur > 0 && now.down)
        setDown(c, now, true);
}
export function hurtFoe(c, id, by, o = {}) {
    const f = foeGet(c, id);
    const { n, why } = hurtSum(f, by, o);
    const out = { foe: f.id, n, ...(why.length ? { res: why } : {}) };
    if (f.hp) {
        const cur = Math.max(0, f.hp.cur - n);
        c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
        out.left = cur;
        c.emit('foe.hp', { foe: f.id, n: -n, cur });
        c.dirty();
        if (cur <= 0 && !f.down) {
            setDown(c, (foesOf(c.st).find((x) => x.id === f.id)), false);
            out.down = true;
        }
    }
    const was = c.out.hurt;
    c.out.hurt = was && was.foe === f.id ? { ...out, n: was.n + n, ...(was.res || out.res ? { res: [...new Set([...(was.res || []), ...(out.res || [])])] } : {}) } : out;
    return out;
}
export function hurtSum(f, by, o = {}) {
    var _a, _b, _c, _e, _f, _g;
    let n = 0;
    const why = [];
    for (const [t, v0] of Object.entries(by)) {
        let v = Math.max(0, Math.floor(Number(v0) || 0));
        if (o.half)
            v = Math.floor(v / 2);
        if ((_a = f.imm) === null || _a === void 0 ? void 0 : _a.includes(t)) {
            if (v)
                why.push(`иммунитет: ${D.DAMAGE[(t)].toLowerCase()}`);
            v = 0;
        }
        else {
            const thru = ((_b = o.thru) === null || _b === void 0 ? void 0 : _b.includes(t)) ? v : Math.min(v, Math.floor((((_c = o.through) === null || _c === void 0 ? void 0 : _c[t]) || 0) / (o.half ? 2 : 1)));
            if (((_e = f.res) === null || _e === void 0 ? void 0 : _e.includes(t)) && thru < v) {
                v = thru + Math.floor((v - thru) / 2);
                why.push(`сопротивление: ${D.DAMAGE[(t)].toLowerCase()}`);
            }
            if (((_f = f.vul) === null || _f === void 0 ? void 0 : _f.includes(t)) || o.vul) {
                if (v)
                    why.push(`уязвимость: ${((_g = D.DAMAGE[(t)]) !== null && _g !== void 0 ? _g : 'весь урон').toLowerCase()}`);
                v *= 2;
            }
        }
        n += v;
    }
    return { n, why };
}
export function foeShift(c, id, d) {
    const f = foesOf(c.st).find((x) => x.id === id);
    if (!f)
        return null;
    const out = { foe: f.id, n: d };
    if (!f.hp || !d)
        return out;
    const cur = Math.min(f.hp.max, Math.max(0, f.hp.cur - d));
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
    out.left = cur;
    c.emit('foe.hp', { foe: f.id, n: -d, cur });
    c.dirty();
    if (cur <= 0 && !f.down) {
        setDown(c, (foesOf(c.st).find((x) => x.id === f.id)), false);
        out.down = true;
    }
    return out;
}
export function foeHurt(c, cmd) {
    let by;
    if (cmd.by !== undefined) {
        if (!cmd.by || typeof cmd.by !== 'object' || Object.entries(cmd.by).some(([t, v]) => !(t in D.DAMAGE || t === 'none') || !Number.isInteger(v) || (v) < 0))
            c.no('bad', 'Впишите урон числом по каждому виду');
        by = cmd.by;
    }
    else {
        if (!Number.isInteger(cmd.n) || cmd.n < 0)
            c.no('bad', 'Урон — целое число не меньше 0');
        by = { [cmd.type || 'none']: cmd.n };
    }
    if (cmd.again) {
        const f = foeGet(c, cmd.foe);
        const two = Object.fromEntries(Object.entries(by).map(([t, n]) => [t, n * 2]));
        c.out.hurt = foeShift(c, f.id, hurtSum(f, two).n - hurtSum(f, by).n);
        return;
    }
    hurtFoe(c, cmd.foe, by, { half: !!cmd.half });
}
export function foeHeal(c, cmd) {
    const f = foeGet(c, cmd.foe);
    if (!f.hp)
        c.no('no-hp', `Хиты «${f.n}» не записаны. Запишите их в шторке цели`, { go: 'foe.set' });
    if (!Number.isInteger(cmd.n) || cmd.n < 0)
        c.no('bad', 'Лечение — целое число не меньше 0');
    const cur = Math.min(f.hp.max, f.hp.cur + cmd.n);
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
    c.emit('foe.hp', { foe: f.id, n: cur - f.hp.cur, cur });
    c.dirty();
    if (cur > 0 && f.down)
        setDown(c, (foesOf(c.st).find((x) => x.id === f.id)), true);
}
export function foeCond(c, cmd) {
    const f = foeGet(c, cmd.foe);
    if (!(cmd.id in D.CONDITIONS) || cmd.id === 'exhaustion')
        c.no('bad', 'Состояние — одно из 14 состояний');
    const has = (f.cond || []).includes(cmd.id);
    if (cmd.off ? !has : has)
        c.no('already', cmd.off ? 'Этого состояния на цели нет' : 'Это состояние уже на цели');
    const cond = cmd.off ? (f.cond || []).filter((x) => x !== cmd.id) : [...(f.cond || []), cmd.id];
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? tidy({ ...x, cond: cond.length ? cond : undefined }) : x));
    c.emit('foe.cond', { foe: f.id, id: cmd.id, on: !cmd.off });
    c.dirty();
}
export function foeName(c, cmd) {
    var _a;
    const f = foeGet(c, cmd.foe);
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim().slice(0, 40);
    if (!n)
        c.no('bad', 'Напишите имя цели');
    if (foesOf(c.st).some((x) => x.id !== f.id && x.n === n))
        c.no('taken', `«${n}» уже есть. Добавьте номер или примету`);
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, n } : x));
    c.emit('foe.name', { foe: f.id, n });
    c.dirty();
}
export function foeDown(c, cmd) {
    const f = foeGet(c, cmd.foe);
    const up = !!cmd.up;
    if (!up === !!f.down)
        c.no('already', up ? `«${f.n}» и так на ногах` : `У «${f.n}» уже 0 хитов`);
    setDown(c, f, up);
    if (f.hp) {
        const cur = up ? Math.max(1, f.hp.cur) : 0;
        c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, hp: { ...f.hp, cur } } : x));
    }
}
function setDown(c, f, up) {
    var _a, _b;
    c.st.foes = foesOf(c.st).map((x) => {
        if (x.id !== f.id)
            return x;
        const { down: _d, ...rest } = x;
        return up ? rest : { ...rest, down: true };
    });
    c.emit('foe.down', { foe: f.id, ...(up ? { up: true } : {}) });
    c.dirty();
    if (up)
        return;
    const ended = [];
    const move = [];
    for (const { a, eff } of marksOn(c, f.id)) {
        if (((_a = eff.foe) === null || _a === void 0 ? void 0 : _a.end) === 'down' && a.opts.foe2) {
            const { foe2, ...o } = a.opts;
            c.st.act = c.st.act.map((x) => (x === a ? { ...x, opts: { ...o, foe: o.foe === f.id ? foe2 : o.foe } } : x));
        }
        else if (((_b = eff.foe) === null || _b === void 0 ? void 0 : _b.end) === 'down') {
            endAct(c, a);
            ended.push(a.id);
        }
        else if (moveCost(c.sheet(), eff))
            move.push(a.id);
    }
    c.out.down = { foe: f.id, ...(ended.length ? { ended } : {}), ...(move.length ? { move } : {}) };
}
export function foeTags(st, id) {
    var _a, _b;
    const f = foesOf(st).find((x) => x.id === id);
    if (!f)
        return null;
    const round = (_b = (_a = st.turn) === null || _a === void 0 ? void 0 : _a.round) !== null && _b !== void 0 ? _b : 0;
    const first = !!st.turn && round <= 1;
    const tags = [...(f.cond || [])];
    if (f.surp && first)
        tags.push('surprised');
    if (first && (f.surp || !f.acted))
        tags.push('not-acted');
    if (f.down)
        tags.push('dying');
    if (f.kind)
        tags.push(f.kind);
    const known = [...Object.keys(D.CONDITIONS), 'surprised', 'not-acted', 'dying', ...(f.kind ? Object.keys(D.CREATURE_TYPES) : [])];
    return { tags, known };
}
const seesHidden = (sh) => { var _a, _b, _c, _e, _f; return ((_b = (_a = sh.senses) === null || _a === void 0 ? void 0 : _a.invisible) !== null && _b !== void 0 ? _b : 0) >= 60 || ((_e = (_c = sh.senses) === null || _c === void 0 ? void 0 : _c.truesight) !== null && _e !== void 0 ? _e : 0) >= 60 || !!((_f = sh.changes) === null || _f === void 0 ? void 0 : _f.get('foe.unseen').length); };
export function foeAdv(st, id, row, rules, sh) {
    var _a, _b;
    const f = foesOf(st).find((x) => x.id === id);
    const out = { adv: [], why: [] };
    if (!f)
        return out;
    if (rules) {
        for (const a of st.act || []) {
            const rec = actRec(rules, a);
            if (!((_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.foeAdv) || !(markedBy(a).includes(id) || (((_b = a.opts) === null || _b === void 0 ? void 0 : _b.foes) || []).includes(id)))
                continue;
            out.adv.push(1);
            out.why.push(`${rec.n}: преимущество`);
            if (rec.eff.once)
                (out.used = out.used || []).push(a);
        }
    }
    const name = (k) => D.CONDITIONS[(k)].toLowerCase();
    for (const k of f.cond || []) {
        if (['blinded', 'paralyzed', 'petrified', 'restrained', 'stunned', 'unconscious'].includes(k)) {
            out.adv.push(1);
            out.why.push(`цель ${name(k)}: преимущество`);
        }
        if (k === 'prone' || (k === 'unconscious' && row.range === 'ranged' && !(f.cond || []).includes('prone'))) {
            if (row.range === 'ranged') {
                out.adv.push(-1);
                out.why.push('цель сбита с ног: дальнобойная атака с помехой');
            }
            else {
                out.adv.push(1);
                out.why.push('цель сбита с ног: рукопашная атака с преимуществом');
            }
        }
        if (k === 'invisible' && !(sh && seesHidden(sh))) {
            out.adv.push(-1);
            out.why.push('цель невидима: помеха');
        }
        if ((k === 'paralyzed' || k === 'unconscious') && row.range !== 'ranged')
            out.critNear = true;
    }
    return out;
}
export function foeOff(c, cmd) {
    const f = foeGet(c, cmd.foe);
    const on = marksOn(c, f.id);
    if (on.length) {
        c.no('marked', `На «${f.n}» ещё ${on.map(({ a }) => `«${markName(c, a)}»`).join(', ')}. Перенесите метку или закончите эффект`, { go: 'act.end' });
    }
    c.st.foes = foesOf(c.st).filter((x) => x.id !== f.id);
    if (!c.st.foes.length)
        delete c.st.foes;
    c.emit('foe.off', { foe: f.id });
    c.dirty();
}
export function moveCost(sheet, eff) {
    var _a, _b, _c, _e;
    return ((_a = eff === null || eff === void 0 ? void 0 : eff.foe) === null || _a === void 0 ? void 0 : _a.at) !== undefined && ((_c = (_b = sheet === null || sheet === void 0 ? void 0 : sheet.levels) === null || _b === void 0 ? void 0 : _b.warlock) !== null && _c !== void 0 ? _c : 0) < eff.foe.at ? undefined : (_e = eff === null || eff === void 0 ? void 0 : eff.foe) === null || _e === void 0 ? void 0 : _e.move;
}
export function markMove(c, cmd) {
    var _a, _b, _c;
    const st = c.st;
    const a = (st.act || []).find((x) => { var _a; return x.id === cmd.id && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.foe); });
    if (!a)
        c.no('none', 'Такой метки на цели нет');
    const eff = ((_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) || {};
    const name = markName(c, a);
    const cost = moveCost(c.sheet(), eff);
    if (!cost)
        c.no('no-move', `«${name}» на другую цель не переносится`);
    const on = markedBy(a), fell = on.find((id) => foesOf(st).some((x) => x.id === id && x.down));
    if (cmd.from !== undefined && !on.includes(cmd.from))
        c.no('none', 'На этой цели такой метки нет');
    const from = (_c = (_b = cmd.from) !== null && _b !== void 0 ? _b : (cmd.down ? undefined : fell)) !== null && _c !== void 0 ? _c : a.opts.foe;
    if (cmd.down && foesOf(st).some((x) => x.id === from && !x.down))
        foeDown(c, { foe: from });
    const was = foesOf(st).find((x) => x.id === from);
    if (was && !was.down)
        c.no('foe-up', `Перенести «${name}» можно, когда у «${was.n}» 0 хитов. Отметьте, что цель упала`, { go: 'foe.down' });
    if (cost !== 'free' && c.fight && st.turn.me && a.opts.r === st.turn.round)
        c.no('same-turn', `«${name}» переносится в следующий свой ход`, { go: 'turn.end' });
    const foe = pickFoe(c, cmd.foe);
    if (on.includes(foe))
        c.no('same', 'Метка уже на этой цели');
    c.spend(cost);
    st.act = st.act.map((x) => (x === a ? { ...x, opts: { ...x.opts, [from === x.opts.foe2 ? 'foe2' : 'foe']: foe, ...(c.fight ? { r: st.turn.round } : {}) } } : x));
    c.emit('mark', { id: a.id, foe });
    c.out.mark = { id: a.id, foe };
    c.dirty();
}
export function markOn(c, id, foe, o2, foe2) {
    o2.foe = foe;
    if (foe2)
        o2.foe2 = foe2;
    if (c.fight)
        o2.r = c.st.turn.round;
    c.emit('mark', { id, foe });
}
export function foesAfterFight(c) {
    const st = c.st;
    foesForget(c, 'fight');
    if (!st.foes)
        return;
    const held = new Set(Object.values(marksOf(st)).flat());
    st.foes = st.foes.filter((x) => held.has(x.id));
    if (!st.foes.length)
        delete st.foes;
}
export function foesTidy(c, before) {
    const st = c.st;
    if (st.turn || !st.foes)
        return;
    const was = new Set(Object.values(marksOf(before)).flat());
    const now = new Set(Object.values(marksOf(st)).flat());
    const gone = [...was].filter((id) => !now.has(id));
    if (!gone.length)
        return;
    st.foes = st.foes.filter((x) => !gone.includes(x.id));
    if (!st.foes.length)
        delete st.foes;
}
const plainName = (n) => new RegExp(`^${BASE} \\d+$`).test(n);
export function foeSaves(c, raw, foe, opts, dc) {
    var _a, _b, _c, _e, _f;
    const st = c.st;
    const f = foeGet(c, foe);
    if ((_b = (_a = st.met) === null || _a === void 0 ? void 0 : _a[raw.id]) === null || _b === void 0 ? void 0 : _b.includes(f.n)) {
        c.no('met', `«${f.n}»: на это существо «${raw.n}» больше не действует${raw.sameFoe === 'ever' ? '' : ' до вашего продолжительного отдыха'}. Выберите другую цель`, { go: 'foe' });
    }
    const said = (_c = opts.saves) === null || _c === void 0 ? void 0 : _c[foe];
    if (said !== 'ok' && said !== 'fail') {
        c.no('need', `«${f.n}»: спасбросок ${(_e = GEN[raw.save.ab]) !== null && _e !== void 0 ? _e : raw.save.ab}${dc ? ` Сл ${dc}` : ''}. Спаслась?`, { need: { field: `saves.${foe}`, n: f.n, from: ['fail', 'ok'] } });
    }
    if (raw.sameFoe === 'use' || said === 'ok')
        st.met = { ...(st.met || {}), [raw.id]: [...(((_f = st.met) === null || _f === void 0 ? void 0 : _f[raw.id]) || []), f.n] };
    if (said === 'ok')
        c.out.stood = foe;
    return said === 'ok';
}
export function condOn(c, raw, foe, o2) {
    const conds = (raw.cond || []).map((x) => x.id).filter((k) => k in D.CONDITIONS);
    if (!conds.length)
        return;
    c.st.foes = foesOf(c.st).map((f) => (f.id === foe ? { ...f, cond: [...new Set([...(f.cond || []), ...conds])] } : f));
    for (const k of conds)
        c.emit('foe.cond', { foe, id: k, on: true });
    Object.assign(o2, { foes: [foe], fcond: conds });
}
export function foesForget(c, after) {
    var _a, _b;
    if (!c.st.met)
        return;
    const left = {};
    for (const [id, list] of Object.entries(c.st.met)) {
        if (after === 'long' && ((_b = (_a = c.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.sameFoe) !== 'ever')
            continue;
        const keep = (list).filter((n) => !plainName(n));
        if (keep.length)
            left[id] = keep;
    }
    if (Object.keys(left).length)
        c.st.met = left;
    else
        delete c.st.met;
}
export function throughOf(sh, rolls, ctx, own) {
    var _a, _b, _c;
    const out = {};
    for (const e of rolls) {
        const t = (_b = (_a = e === null || e === void 0 ? void 0 : e.tags) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : own;
        if (!t || !sh.changes.get(`ignore.res.${t}`, { ...ctx, type: [t], with: (_c = e.of) !== null && _c !== void 0 ? _c : ctx.with }, sh.hpOk).length)
            continue;
        out[t] = (out[t] || 0) + e.total;
    }
    return out;
}
const GEN = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
export function foesPlan(c, rec, opts, cap, dc) {
    var _a, _b, _c;
    if (opts.foes === undefined)
        return null;
    if (!rec.save || rec.atk)
        c.no('bad', `У «${rec.n}» нет спасброска: цели называют для заклинаний со спасброском`);
    if ((_a = rec.eff) === null || _a === void 0 ? void 0 : _a.foe)
        c.no('bad', `«${rec.n}» кладёт метку на одну цель: выберите её как обычно`);
    const ids = [...new Set(([]).concat(opts.foes))];
    if (!ids.length)
        c.no('bad', 'Назовите хотя бы одну цель');
    for (const id of ids)
        foeGet(c, id);
    if (ids.length > cap)
        c.no('too-many', `Целей у «${rec.n}» не больше ${cap}. Уберите лишние`);
    for (const id of ids) {
        const v = (_b = opts.saves) === null || _b === void 0 ? void 0 : _b[id];
        if (v !== 'ok' && v !== 'fail') {
            const f = (foesOf(c.st).find((x) => x.id === id));
            c.no('need', `«${f.n}»: спасбросок ${(_c = GEN[rec.save.ab]) !== null && _c !== void 0 ? _c : rec.save.ab}${dc ? ` Сл ${dc}` : ''}. Спаслась?`, { need: { field: `saves.${id}`, n: f.n, from: ['fail', 'ok'] } });
        }
    }
    return { ids, fail: ids.filter((id) => opts.saves[id] === 'fail'), ok: ids.filter((id) => opts.saves[id] === 'ok') };
}
export function foesApply(c, rec, plan, rolls, ctx = {}) {
    var _a, _b;
    const by = {};
    for (const id of rolls) {
        const e = (c.h.log || []).find((x) => x.id === id);
        if (!e || e.kind !== 'dmg')
            continue;
        const t = (_b = (_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 'none';
        by[t] = (by[t] || 0) + e.total;
    }
    const through = throughOf(c.sheet(), (c.h.log || []).filter((x) => x.kind === 'dmg' && rolls.includes(x.id)), ctx);
    const thru = Object.keys(through);
    const hits = [];
    if (Object.keys(by).length) {
        const to = [];
        for (const id of plan.ids) {
            const ok = plan.ok.includes(id) && !rec.save.full;
            if (ok && !rec.save.half)
                continue;
            delete c.out.hurt;
            hits.push(hurtFoe(c, id, by, { half: ok, through }));
            to.push({ id, ...(ok ? { half: true } : {}), ...(thru.length ? { thru } : {}) });
        }
        delete c.out.hurt;
        markTo(c, rolls, to);
    }
    const conds = (rec.cond || []).map((x) => (typeof x === 'string' ? x : x.id)).filter((k) => k in D.CONDITIONS);
    if (conds.length) {
        c.st.foes = foesOf(c.st).map((f) => (plan.fail.includes(f.id) ? { ...f, cond: [...new Set([...(f.cond || []), ...conds])] } : f));
        for (const id of plan.fail)
            for (const k of conds)
                c.emit('foe.cond', { foe: id, id: k, on: true });
    }
    const a = (c.st.act || []).find((x) => x.id === rec.id && x.src === 'spell');
    if (a && plan.fail.length) {
        a.opts = { ...(a.opts || {}), foes: plan.fail, ...(conds.length ? { fcond: conds } : {}) };
    }
    c.out.foes = { fail: plan.fail, ok: plan.ok, ...(hits.length ? { hurt: hits } : {}), ...(conds.length ? { cond: conds } : {}) };
    c.dirty();
}
export function markTo(c, rolls, foes) {
    if (!foes.length)
        return;
    const log = c.h.log || [];
    const ev = rolls.filter((id) => log.some((x) => x.id === id && x.kind === 'dmg'));
    for (const e of log)
        if (ev.includes(e.id))
            e.to = { ...(e.to || {}), foes, ev };
}
export function foesEffGone(c, acts) {
    var _a, _b;
    for (const a of acts) {
        const ids = (_a = a.opts) === null || _a === void 0 ? void 0 : _a.foes;
        const conds = (_b = a.opts) === null || _b === void 0 ? void 0 : _b.fcond;
        if (!ids || !conds || !c.st.foes)
            continue;
        c.st.foes = foesOf(c.st).map((f) => {
            if (!ids.includes(f.id) || !f.cond)
                return f;
            const left = f.cond.filter((k) => !conds.includes(k));
            for (const k of conds)
                if (f.cond.includes(k))
                    c.emit('foe.cond', { foe: f.id, id: k, on: false });
            const { cond, ...rest } = f;
            return left.length ? { ...rest, cond: left } : rest;
        });
        c.dirty();
    }
}
export function groupOn(st, foe) {
    return (st.act || []).filter((a) => { var _a; return (((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foes) || []).includes(foe); }).map((a) => a.id);
}
