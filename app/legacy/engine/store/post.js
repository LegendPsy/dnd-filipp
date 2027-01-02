// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/post.js
import { apply } from '../core/apply.js';
import { numsOf } from '../core/journal.js';
import { makeRetry } from './retry.js';
import { bare, faceOf } from './whole.js';
export const emptyBox = () => ({ wait: [], led: [], num: 0 });
export const OLD_MS = 29 * 24 * 60 * 60 * 1000;
const LED_KEEP = 50;
const HOLD_MS = 400;
const FULL = { n: 'На устройстве кончилось место, записать действие некуда. Удалите ненужных героев на главной' };
export const MOVED_MAX = 30;
const movedOf = (hero) => { var _a; return (Array.isArray((_a = hero === null || hero === void 0 ? void 0 : hero.prefs) === null || _a === void 0 ? void 0 : _a.moved) ? hero.prefs.moved : []); };
const has = (hero, op) => op !== undefined && movedOf(hero).some((x) => x.op === op);
const noted = (hero, x) => ({ ...hero, prefs: { ...hero.prefs, moved: [...movedOf(hero), x].slice(-MOVED_MAX) } });
const lacks = (hero, other) => {
    const mine = movedOf(hero), since = mine.length >= MOVED_MAX ? mine[0].at : -Infinity;
    return movedOf(other).filter((x) => (x === null || x === void 0 ? void 0 : x.op) && x.move && x.at >= since && !has(hero, x.op));
};
const same = (a, b) => (a.id !== undefined || b.id !== undefined ? a.id === b.id : a.name === b.name);
export function moveOn(hero, move, rules) {
    var _a;
    const by = (cmd) => {
        try {
            const r = apply(hero, cmd, rules);
            return r.no ? { no: (r.no) } : { hero: r.hero, cmds: [cmd] };
        }
        catch (e) {
            return { no: { n: String(e) } };
        }
    };
    const raw = (f) => {
        const h = structuredClone(hero);
        h.bag = h.bag || { items: [], money: {} };
        f(h.bag);
        return { hero: h, cmds: [] };
    };
    const put = (bag, it) => {
        const uids = new Set(bag.items.map((x) => x.uid));
        let uid = it.uid || 'i1';
        for (let n = 1; uids.has(uid); n++)
            uid = 'i' + n;
        bag.items.push({ ...it, uid });
    };
    if ('m' in move) {
        const r = by({ t: 'money.add', ...move.m });
        if (!r.no || Object.values(move.m).some((v) => v < 0))
            return r;
        return raw((bag) => {
            bag.money = { ...bag.money };
            for (const [k, v] of Object.entries(move.m))
                bag.money[k] = (bag.money[k] || 0) + v;
        });
    }
    if ('in' in move) {
        const r = by({ t: 'item.add', ...move.in });
        return r.no ? raw((bag) => put(bag, { ...move.in })) : r;
    }
    if ('got' in move) {
        const it = bare(move.got.it), { n } = move.got;
        let uid = '';
        const r = raw((bag) => {
            var _a;
            const pile = bag.items.find((x) => x.eq === undefined && faceOf(x) === faceOf(it));
            if (pile)
                pile.n = ((_a = pile.n) !== null && _a !== void 0 ? _a : 1) + n;
            else
                put(bag, { ...it, uid: 'i1', ...(n > 1 ? { n } : {}) });
            uid = (pile || bag.items.at(-1)).uid;
        });
        return { ...r, uid };
    }
    if ('back' in move) {
        return raw((bag) => {
            var _a;
            const { eq, att, in: inside, ...it } = structuredClone(move.back.it);
            const left = bag.items.find((x) => x.uid === it.uid && same(x, it));
            if (left)
                left.n = ((_a = left.n) !== null && _a !== void 0 ? _a : 1) + move.back.n;
            else
                put(bag, move.back.n > 1 ? { ...it, n: move.back.n } : (({ n, ...one }) => one)(it));
        });
    }
    const { uid, n } = move.out;
    const fits = (x) => { var _a; return same(x, move.out) && ((_a = x.n) !== null && _a !== void 0 ? _a : 1) >= n; };
    const items = ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const it = items.find((x) => x.uid === uid && fits(x)) || items.find((x) => x.eq === undefined && fits(x));
    return it ? by({ t: 'item.drop', uid: it.uid, n }) : { no: { n: 'Такой вещи в сумке нет' } };
}
export function catchUp(j, box, rules) {
    var _a;
    const from = j.num || 0;
    if (!box || from >= box.num)
        return { journal: j };
    const no = { no: { code: 'party', n: 'Этот шаг пока не отменить: то, что вы тогда получили, лежит в общем у партии. Сначала заберите это назад' } };
    const late = box.led.filter((x) => x.n > from);
    if (late.length !== box.num - from)
        return no;
    const list = late.filter((x) => !has(j.hero, x.op));
    const m = {};
    for (const { move } of list)
        if ('m' in move)
            for (const [k, v] of Object.entries(move.m))
                m[k] = (m[k] || 0) + v;
    const moves = list.map((x) => x.move);
    const all = [...(Object.values(m).some(Boolean) ? [{ m }] : []), ...moves.filter((x) => !('m' in x) && !('out' in x)), ...moves.filter((x) => 'out' in x)];
    let hero = j.hero;
    for (const x of all) {
        const r = moveOn(hero, x, rules);
        if (r.no)
            return no;
        hero = r.hero;
    }
    for (const x of list)
        if (x.op)
            hero = noted(hero, { op: x.op, move: x.move, at: (_a = x.at) !== null && _a !== void 0 ? _a : 0 });
    return { journal: { ...j, hero, num: box.num, nums: numsOf(j) } };
}
export function joinMoves(j, box, other, rules) {
    const list = lacks(j.hero, other);
    if (!list.length)
        return { journal: j, box };
    const up = catchUp(j, box, rules);
    if (up.no)
        return { journal: j, box };
    let out = up.journal, b = box || emptyBox();
    for (const x of list) {
        if (has(out.hero, x.op))
            continue;
        const r = moveOn(out.hero, x.move, rules);
        if (r.no) {
            out = { ...out, hero: noted(out.hero, x) };
            continue;
        }
        const num = b.num + 1;
        out = { ...out, hero: noted(r.hero, x), num, nums: numsOf(out) };
        b = { ...b, num, led: [...b.led, { n: num, move: x.move, op: x.op, at: x.at }] };
    }
    return { journal: out, box: b };
}
const newOp = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, '0')).join('');
export function makePost(o) {
    var _a, _b, _c;
    const { api, hero, store } = o;
    const setTimer = (_a = o.setTimer) !== null && _a !== void 0 ? _a : ((fn, ms) => setTimeout(fn, ms));
    const clearTimer = (_b = o.clearTimer) !== null && _b !== void 0 ? _b : ((t) => clearTimeout(t));
    const now = (_c = o.now) !== null && _c !== void 0 ? _c : (() => Date.now());
    let host = null;
    let off = false;
    let pumping = null;
    let again = false;
    let hold = null;
    const asks = new Map();
    const retry = makeRetry({ run: () => void flush(), setTimer, clearTimer });
    const box = () => store.box() || emptyBox();
    const boxNow = () => {
        store.journal();
        return box();
    };
    const tell = (op, r) => {
        var _a;
        (_a = asks.get(op)) === null || _a === void 0 ? void 0 : _a(r);
        asks.delete(op);
    };
    function write(b, move, mark, x) {
        const now0 = store.journal();
        const up = catchUp(now0, box(), host === null || host === void 0 ? void 0 : host.rules);
        let j = up.no ? now0 : up.journal;
        let cmds = [];
        let deal;
        if (move && !has(j.hero, mark)) {
            const r = moveOn(j.hero, move, host === null || host === void 0 ? void 0 : host.rules);
            if (r.no)
                return r.no;
            cmds = r.cmds;
            deal = { x, move, uid: r.uid };
            const num = b.num + 1, at = now();
            j = { ...j, hero: noted(r.hero, { op: mark, move, at }), num, nums: numsOf(j) };
            const need = Math.min(num, ...(j.nums));
            b = { ...b, num, led: [...b.led, { n: num, move, op: mark, at }].filter((x) => x.n > need || x.n > num - LED_KEEP) };
            if (x.from && 'got' in move)
                b = { ...b, got: [...(b.got || []), { by: x.from, it: move.got.it, n: move.got.n, uid: r.uid || '' }] };
        }
        if (!store.write(j, b))
            return FULL;
        if (j !== now0)
            host === null || host === void 0 ? void 0 : host.adopt(j, cmds, deal);
        return null;
    }
    function begin(x, lose) {
        if (!host)
            return { no: { n: 'Лист ещё не открыт' } };
        const b = boxNow();
        if (b.wait.some((w) => w.key === x.key))
            return { no: { n: 'Прошлое такое действие ещё ждёт связи. Оно дойдёт само' } };
        const op = newOp();
        const { said, ...rest } = b;
        const no = write({ ...rest, wait: [...b.wait, { ...x, op, at: now() }] }, lose, op, { ...x, op });
        if (no)
            return { no };
        const done = new Promise((ok) => asks.set(op, ok));
        void flush();
        return { op, done };
    }
    function finish(x, res) {
        const yes = res === 'yes';
        const move = x.own && (x.kind === 'take') === yes ? x.own : null;
        if (move && (host === null || host === void 0 ? void 0 : host.busy()))
            return false;
        const b = boxNow();
        if (!b.wait.some((w) => w.op === x.op)) {
            tell(x.op, yes ? 'yes' : 'no');
            host === null || host === void 0 ? void 0 : host.changed();
            return true;
        }
        const rest = { ...b, wait: b.wait.filter((w) => w.op !== x.op) };
        if (write(yes ? rest : { ...rest, said: { n: x.n, no: res, kind: x.kind } }, move, x.kind === 'take' ? x.op : x.op + '-', x))
            return false;
        tell(x.op, yes ? 'yes' : 'no');
        host === null || host === void 0 ? void 0 : host.changed();
        return true;
    }
    function land() {
        if (hold != null)
            clearTimer(hold);
        hold = null;
        if (off || !host)
            return;
        for (const x of box().wait) {
            if (!x.res || finish(x, x.res))
                continue;
            hold = setTimer(land, HOLD_MS);
            return;
        }
    }
    async function pump() {
        for (;;) {
            const x = box().wait.find((w) => !w.res);
            if (off || !x)
                return;
            const old = now() - x.at > OLD_MS;
            const r = old ? { ok: true, no: 'old' } : await api.change(hero, x.ch, x.op);
            if (off)
                return;
            if (!r.ok && (!r.firm || [401, 403, 404].includes(r.status))) {
                retry.fail();
                host === null || host === void 0 ? void 0 : host.answer(r);
                tell(x.op, 'wait');
                host === null || host === void 0 ? void 0 : host.changed();
                return;
            }
            retry.ok();
            const res = r.ok ? r.no || 'yes' : 'bad';
            if (r.ok && !old)
                host === null || host === void 0 ? void 0 : host.answer(r);
            if (finish(x, res))
                continue;
            const b = boxNow();
            if (store.write(store.journal(), { ...b, wait: b.wait.map((w) => (w.op === x.op ? { ...w, res } : w)) }))
                land();
            else
                retry.fail();
            tell(x.op, 'wait');
            host === null || host === void 0 ? void 0 : host.changed();
            if (!box().wait.some((w) => w.op === x.op && w.res))
                return;
        }
    }
    function flush() {
        if (off || !host)
            return Promise.resolve();
        land();
        if (pumping)
            again = true;
        else
            pumping = (async () => {
                try {
                    do {
                        again = false;
                        await pump();
                    } while (again && !off);
                }
                finally {
                    pumping = null;
                }
            })();
        return pumping;
    }
    return {
        attach(h) {
            host = h;
            void flush();
        },
        take: (x) => begin({ kind: 'take', ...x }, null),
        give: ({ lose, back, ...x }) => begin({ kind: 'give', ...x, own: back }, lose),
        only: (x) => begin({ kind: 'only', ...x }, null),
        waiting: () => box().wait,
        has: (key) => box().wait.some((w) => w.key === key),
        said: () => box().said,
        seen() {
            const { said, ...b } = boxNow();
            if (said)
                store.write(store.journal(), b);
        },
        got: () => box().got || [],
        gotSeen() {
            const { got, ...b } = boxNow();
            if (got)
                store.write(store.journal(), b);
        },
        catchUp: (j) => catchUp(j, store.box(), host === null || host === void 0 ? void 0 : host.rules),
        flush,
        rest: () => retry.rest(),
        wake() {
            retry.wake();
            return flush();
        },
        stop() {
            off = true;
            retry.stop();
            if (hold != null)
                clearTimer(hold);
        },
    };
}
