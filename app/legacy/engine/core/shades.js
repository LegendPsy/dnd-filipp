// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/shades.js
export const CATCH = 'mantle-of-whispers-capture';
export const WEAR = 'mantle-of-whispers';
export const SHADE_N_MAX = 40;
export const SHADE_KNOW_MAX = 600;
export const SHADES_MAX = 30;
const on = (st, id) => ((st === null || st === void 0 ? void 0 : st.act) || []).some((a) => a.id === id);
export function shadeOf(hero) {
    var _a, _b;
    const st = hero.state, at = on(st, WEAR) ? 'worn' : on(st, CATCH) ? 'have' : '';
    const l = ((st === null || st === void 0 ? void 0 : st.shades) || []).map((s, i) => ({ ...s, i }));
    return { at, now: at ? { n: ((_a = l[0]) === null || _a === void 0 ? void 0 : _a.n) || '', know: ((_b = l[0]) === null || _b === void 0 ? void 0 : _b.know) || '' } : null, was: (at ? l.slice(1) : l).filter((s) => s.n || s.know) };
}
function text(c, v, max) {
    const t = String(v !== null && v !== void 0 ? v : '').trim();
    if (t.length > max)
        c.no('long', `Сократите до ${max} знаков`);
    return t;
}
function put(c, l) {
    if (l.length)
        c.st.shades = l.slice(0, SHADES_MAX);
    else
        delete c.st.shades;
    c.dirty();
}
export function shadeTake(c, opts) {
    put(c, [{ n: text(c, opts === null || opts === void 0 ? void 0 : opts.name, SHADE_N_MAX), know: '' }, ...(c.st.shades || []).filter((s) => s.n || s.know)]);
}
export function shadeNote(c, cmd) {
    const l = [...(c.st.shades || [])];
    if (!l.length && cmd.i === 0 && (on(c.st, WEAR) || on(c.st, CATCH)))
        l.push({ n: '', know: '' });
    if (!l[cmd.i])
        c.no('none', 'Такой записи нет');
    l[cmd.i] = { n: text(c, cmd.n, SHADE_N_MAX), know: text(c, cmd.know, SHADE_KNOW_MAX) };
    put(c, l);
    c.emit('shade.note', { i: cmd.i });
}
export function shadeDrop(c, cmd) {
    const l = [...(c.st.shades || [])];
    if (!l[cmd.i])
        c.no('none', 'Такой записи нет');
    if (!cmd.i && (on(c.st, WEAR) || on(c.st, CATCH)))
        c.no('now', 'Это запись о нынешней тени: сотрите слова в ней самой');
    l.splice(cmd.i, 1);
    put(c, l);
    c.emit('shade.drop', { i: cmd.i });
}
