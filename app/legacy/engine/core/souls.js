// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/souls.js
export const SOULS = 'soul-trinkets';
export const SOUL_N_MAX = 40;
const countOf = (st) => { var _a; return Math.max(0, -(((_a = st.res) === null || _a === void 0 ? void 0 : _a[SOULS]) || 0)); };
export function soulsOf(hero, sheet) {
    var _a, _b, _c;
    const n = ((_b = (_a = sheet.res) === null || _a === void 0 ? void 0 : _a[SOULS]) === null || _b === void 0 ? void 0 : _b.left) || 0;
    const l = (((_c = hero.state) === null || _c === void 0 ? void 0 : _c.souls) || []).slice(0, n);
    while (l.length < n)
        l.push('');
    return l;
}
function put(st, l) {
    if (l.some(Boolean))
        st.souls = l;
    else
        delete st.souls;
}
function nameOf(c, v) {
    const n = String(v !== null && v !== void 0 ? v : '').trim();
    if (n.length > SOUL_N_MAX)
        c.no('long', `Сократите до ${SOUL_N_MAX} знаков`);
    return n;
}
function has(c, i) {
    if (!(Number.isInteger(i) && i >= 0 && i < countOf(c.st)))
        c.no('none', 'Этой безделушки у вас уже нет');
}
export const soulCheck = (c, opts) => { if ((opts === null || opts === void 0 ? void 0 : opts.soul) !== undefined)
    has(c, opts.soul); };
export function soulTake(c, name) {
    const n = nameOf(c, name);
    const l = (c.st.souls || []).slice(0, countOf(c.st) - 1);
    while (l.length < countOf(c.st) - 1)
        l.push('');
    put(c.st, [...l, n]);
}
export function soulDrop(st, n, i) {
    if (!st.souls)
        return;
    const l = [...st.souls];
    while (l.length < countOf(st) + n)
        l.push('');
    for (let k = 0; k < n; k++) {
        const free = l.lastIndexOf('');
        l.splice(k === 0 && i !== undefined ? i : free < 0 ? l.length - 1 : free, 1);
    }
    put(st, l);
}
export function soulName(c, cmd) {
    has(c, cmd.i);
    const l = soulsOf(c.h, c.sheet());
    l[cmd.i] = nameOf(c, cmd.n);
    put(c.st, l);
    c.emit('soul.name', { i: cmd.i, n: l[cmd.i] });
    c.dirty();
}
export function soulLose(c, cmd) {
    has(c, cmd.i);
    c.st.res = { ...c.st.res, [SOULS]: c.st.res[SOULS] + 1 };
    if (!c.st.res[SOULS])
        delete c.st.res[SOULS];
    soulDrop(c.st, 1, cmd.i);
    c.emit('res.spend', { res: SOULS, n: 1 });
    c.dirty();
}
