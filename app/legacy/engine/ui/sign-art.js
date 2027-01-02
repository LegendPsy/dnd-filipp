// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/sign-art.js
import { CELLS } from './sign-cells.js';
const AT = new Map();
const MARK = new Map();
for (const [sheet, { cols, rows, ids }] of Object.entries(CELLS)) {
    const pc = (k, all) => `${+(k / (all - 1) * 100).toFixed(3)}%`;
    ids.forEach((id, i) => {
        const x = pc(i % cols, cols), y = pc(Math.floor(i / cols), rows);
        if (sheet === 'marks')
            MARK.set(id, `--mk-x:${x};--mk-y:${y}`);
        else
            AT.set(sheet === 'res' ? `res ${id}` : id, [sheet, `--sg-x:${x};--sg-y:${y}`]);
    });
}
export function artAttr(id) {
    const a = AT.get(id);
    return a ? ` data-art="${a[0]}" style="${a[1]}"` : '';
}
export function withArt(e, id) {
    const a = AT.get(id);
    if (a) {
        e.setAttribute('data-art', a[0]);
        e.setAttribute('style', a[1]);
    }
    return e;
}
export const resArt = (cell) => { var _a, _b; return (_b = (_a = AT.get(`res ${cell}`)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : ''; };
export const markSvg = (id, cls) => { var _a; return `<svg data-mk${cls ? ` class="${cls}"` : ''} style="${(_a = MARK.get(id)) !== null && _a !== void 0 ? _a : ''}" viewBox="0 0 24 24" aria-hidden="true"></svg>`; };
export function markEl(id, cls) {
    const s = document.createElement('span');
    s.innerHTML = markSvg(id, cls);
    return (s.firstElementChild);
}
