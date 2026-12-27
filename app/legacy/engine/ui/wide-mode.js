// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/wide-mode.js
let mode = '';
export const wideOf = (w, h) => (w < 700 || h < 480 ? '' : w >= 1240 ? 'desk' : w >= 960 && w > h ? 'land' : 'port');
export const wide = () => mode;
export function setWide(m) { mode = m; }
export const byMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const byScreen = (phone, big, desk = big) => (mode === 'desk' ? desk : mode ? big : phone);
const TILE = { port: 136, land: 156, desk: 148 };
export function wideCols(grid) {
    if (!mode)
        return 2;
    const cs = getComputedStyle(grid);
    const gap = parseFloat(cs.columnGap) || 8;
    const w = grid.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    return Math.max(2, Math.floor((w + gap + 0.5) / (TILE[mode] + gap)));
}
export function litTile(n) {
    for (const x of document.querySelectorAll('.w-lit'))
        if (x !== n)
            x.classList.remove('w-lit');
    if (mode && (n === null || n === void 0 ? void 0 : n.isConnected) && n.matches('.ft-card, .side-r, .num-t, .foot-b'))
        n.classList.add('w-lit');
}
