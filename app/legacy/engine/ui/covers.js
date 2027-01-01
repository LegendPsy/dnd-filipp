// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/covers.js
const COVERS = ':is(.drawer-layer, .side-layer:not(.is-docked), .mg-layer:not(.is-docked), .party-layer):not([hidden]), .app-notice:not(.is-off)';
export const covered = (app) => !!app.querySelector(COVERS) || !!document.querySelector('.boot');
export function hidden(app, n) {
    const a = n.getBoundingClientRect();
    return [...app.querySelectorAll(`${COVERS}, :is(.r2-layer, .lv-layer):not([hidden])`)].some((x) => {
        const b = x.getBoundingClientRect();
        return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    });
}
