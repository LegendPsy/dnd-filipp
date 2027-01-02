// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/sign-art.js
import { CELLS } from './sign-cells.js';
const AT = new Map();
for (const [sheet, { cols, rows, ids }] of Object.entries(CELLS)) {
    const pc = (k, all) => `${+(k / (all - 1) * 100).toFixed(3)}%`;
    ids.forEach((id, i) => AT.set(sheet === 'res' ? `res ${id}` : id, [sheet, `--sg-x:${pc(i % cols, cols)};--sg-y:${pc(Math.floor(i / cols), rows)}`]));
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
export const resArt = (look) => { var _a, _b; return (_b = (_a = AT.get(`res ${look.join('_')}`)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : ''; };
