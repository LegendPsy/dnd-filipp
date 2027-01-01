// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabbed.js
let tabbed = null;
if (typeof document !== 'undefined') {
    addEventListener('keyup', (e) => { if (e.key === 'Tab')
        tabbed = document.activeElement; });
    addEventListener('pointerdown', () => { tabbed = null; }, true);
}
export function enterIsTabbed() {
    const at = document.activeElement, own = !!at && at === tabbed && at !== document.body && !at.matches('input, textarea');
    tabbed = null;
    return own;
}
