// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ward.js
export const WARD = 'arcane-ward';
export const WARD_HP = 'ward-hp';
export function wardOf(hero, sheet) {
    var _a, _b, _c;
    const w = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.res) === null || _a === void 0 ? void 0 : _a[WARD_HP];
    return w && (((_c = (_b = hero.state) === null || _b === void 0 ? void 0 : _b.res) === null || _c === void 0 ? void 0 : _c[WARD]) || 0) > 0 ? { left: w.left, max: w.max } : null;
}
function setTo(c, left) {
    const w = c.sheet().res[WARD_HP];
    const d = left - w.left;
    if (!d)
        return;
    const res = { ...(c.st.res || {}), [WARD_HP]: w.max - left };
    if (!res[WARD_HP])
        delete res[WARD_HP];
    c.st.res = res;
    c.emit(d > 0 ? 'res.gain' : 'res.spend', { res: WARD_HP, n: Math.abs(d) });
    c.dirty();
}
export function wardTakes(c, n) {
    const w = wardOf(c.h, c.sheet());
    if (!w || !w.left || !(n > 0))
        return 0;
    const took = Math.min(w.left, n);
    setTo(c, w.left - took);
    c.out.ward = { took, rest: n - took, hp: w.left - took, max: w.max };
    return took;
}
export function wardOnCast(c, rec, slot) {
    const full = c.sheet().res[WARD_HP];
    const lvl = Math.max(slot || 0, rec.lvl);
    if (!full || rec.school !== 'abjuration' || rec.lvl < 1)
        return;
    const w = wardOf(c.h, c.sheet());
    if (!w) {
        c.st.res = { ...(c.st.res || {}), [WARD]: 1 };
        c.emit('res.spend', { res: WARD, n: 1 });
        c.dirty();
        setTo(c, full.max);
        c.out.ward = { made: true, hp: full.max, max: full.max };
        return;
    }
    const hp = Math.min(w.max, w.left + 2 * lvl);
    setTo(c, hp);
    if (hp > w.left)
        c.out.ward = { plus: hp - w.left, hp, max: w.max };
}
export function wardCheck(c, opts) {
    const w = wardOf(c.h, c.sheet());
    if (!w)
        c.no('no-ward', 'Защиты ещё нет: она появится вместе с заклинанием ограждения 1 круга и выше', { go: 'cast' });
    if (!w.left)
        c.no('empty', 'Защита пуста. Её наполнит любое заклинание ограждения 1 круга и выше', { go: 'cast' });
    if (!(Number.isInteger(opts.n) && opts.n > 0))
        c.no('need', 'Сколько урона пришло?', { need: { field: 'n', n: 'Урон' } });
}
