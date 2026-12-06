// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/foes.js
import { actRec } from './ctx.js';
import { endAct } from './life.js';
const BASE = 'Враг';
export function foesOf(st) {
    return st.foes || [];
}
export function marksOf(st) {
    var _a;
    const out = {};
    for (const a of st.act || [])
        if ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe)
            out[a.id] = a.opts.foe;
    return out;
}
function foeGet(c, id) {
    const f = foesOf(c.st).find((x) => x.id === id);
    if (!f)
        c.no('no-foe', 'Такой цели нет. Добавь её кнопкой «+ враг»', { go: 'foe.add' });
    return f;
}
function nextId(st) {
    const nums = foesOf(st).map((x) => Number(x.id.slice(1)) || 0);
    return `f${Math.max(0, ...nums) + 1}`;
}
export function foeNew(c, name) {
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
    const f = { id, n };
    st.foes = [...list, f];
    c.emit('foe.add', { foe: id, n });
    c.dirty();
    return f;
}
export function pickFoe(c, want) {
    const st = c.st;
    if (want === 'new')
        return foeNew(c).id;
    if (want !== undefined) {
        if (typeof want !== 'string')
            c.no('bad', 'Цель — id из списка целей боя или «new»');
        const f = foeGet(c, want);
        if (f.down)
            c.no('foe-down', `У «${f.n}» 0 хитов: выбери другую цель`, { go: 'foe' });
        return f.id;
    }
    const up = foesOf(st).filter((x) => !x.down);
    if (!up.length)
        return foeNew(c).id;
    return c.no('need', 'На кого?', { need: { field: 'foe', n: 'Цель', from: [...up.map((x) => x.id), 'new'] } });
}
function marksOn(c, foe) {
    return (c.st.act || []).filter((a) => { var _a; return ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe) === foe; }).map((a) => { var _a; return ({ a, eff: ((_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) || {} }); });
}
function markName(c, a) {
    const r = actRec(c.rules, a);
    return (r === null || r === void 0 ? void 0 : r.n) || a.id;
}
export function foeAdd(c, cmd) {
    const f = foeNew(c, cmd.n);
    c.out.foe = f;
}
export function foeName(c, cmd) {
    var _a;
    const f = foeGet(c, cmd.foe);
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim().slice(0, 40);
    if (!n)
        c.no('bad', 'Напиши имя цели');
    if (foesOf(c.st).some((x) => x.id !== f.id && x.n === n))
        c.no('taken', `«${n}» уже есть. Добавь номер или примету`);
    c.st.foes = foesOf(c.st).map((x) => (x.id === f.id ? { ...x, n } : x));
    c.emit('foe.name', { foe: f.id, n });
    c.dirty();
}
export function foeDown(c, cmd) {
    var _a, _b;
    const f = foeGet(c, cmd.foe);
    const up = !!cmd.up;
    if (!up === !!f.down)
        c.no('already', up ? `«${f.n}» и так на ногах` : `У «${f.n}» уже 0 хитов`);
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
        if (((_a = eff.foe) === null || _a === void 0 ? void 0 : _a.end) === 'down') {
            endAct(c, a);
            ended.push(a.id);
        }
        else if ((_b = eff.foe) === null || _b === void 0 ? void 0 : _b.move)
            move.push(a.id);
    }
    c.out.down = { foe: f.id, ...(ended.length ? { ended } : {}), ...(move.length ? { move } : {}) };
}
export function foeOff(c, cmd) {
    const f = foeGet(c, cmd.foe);
    const on = marksOn(c, f.id);
    if (on.length) {
        c.no('marked', `На «${f.n}» ещё ${on.map(({ a }) => `«${markName(c, a)}»`).join(', ')}. Перенеси метку или закончи эффект`, { go: 'act.end' });
    }
    c.st.foes = foesOf(c.st).filter((x) => x.id !== f.id);
    if (!c.st.foes.length)
        delete c.st.foes;
    c.emit('foe.off', { foe: f.id });
    c.dirty();
}
export function markMove(c, cmd) {
    var _a, _b;
    const st = c.st;
    const a = (st.act || []).find((x) => { var _a; return x.id === cmd.id && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.foe); });
    if (!a)
        c.no('none', 'Такой метки на цели нет');
    const eff = ((_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) || {};
    const name = markName(c, a);
    if (!((_b = eff.foe) === null || _b === void 0 ? void 0 : _b.move))
        c.no('no-move', `«${name}» на другую цель не переносится`);
    const was = foesOf(st).find((x) => x.id === a.opts.foe);
    if (was && !was.down)
        c.no('foe-up', `Перенести «${name}» можно, когда у «${was.n}» 0 хитов. Отметь, что цель упала`, { go: 'foe.down' });
    if (c.fight && st.turn.me && a.opts.r === st.turn.round)
        c.no('same-turn', `«${name}» переносится в следующий свой ход`, { go: 'turn.end' });
    const foe = pickFoe(c, cmd.foe);
    if (foe === a.opts.foe)
        c.no('same', 'Метка уже на этой цели');
    c.spend(eff.foe.move);
    st.act = st.act.map((x) => (x === a ? { ...x, opts: { ...x.opts, foe, ...(c.fight ? { r: st.turn.round } : {}) } } : x));
    c.emit('mark', { id: a.id, foe });
    c.out.mark = { id: a.id, foe };
    c.dirty();
}
export function markOn(c, id, foe, o2) {
    o2.foe = foe;
    if (c.fight)
        o2.r = c.st.turn.round;
    c.emit('mark', { id, foe });
}
export function foesAfterFight(c) {
    const st = c.st;
    if (!st.foes)
        return;
    const held = new Set(Object.values(marksOf(st)));
    st.foes = st.foes.filter((x) => held.has(x.id));
    if (!st.foes.length)
        delete st.foes;
}
export function foesTidy(c, before) {
    const st = c.st;
    if (st.turn || !st.foes)
        return;
    const was = new Set(Object.values(marksOf(before)));
    const now = new Set(Object.values(marksOf(st)));
    const gone = [...was].filter((id) => !now.has(id));
    if (!gone.length)
        return;
    st.foes = st.foes.filter((x) => !gone.includes(x.id));
    if (!st.foes.length)
        delete st.foes;
}
