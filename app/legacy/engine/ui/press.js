// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/press.js
const SEL = 'button, [data-press]';
export function enablePress(doc) {
    const w = (doc.defaultView);
    if (!w || w.__appPress)
        return;
    w.__appPress = true;
    let down = null;
    const release = () => {
        if (down)
            down.classList.remove('is-down');
        down = null;
    };
    doc.addEventListener('pointerdown', (e) => {
        const t = (e.target instanceof Element ? e.target.closest(SEL) : null);
        if (!t || (t).disabled)
            return;
        release();
        down = t;
        t.classList.add('is-down');
    }, { passive: true });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'dragstart']) {
        doc.addEventListener(ev, release, { passive: true });
    }
    w.addEventListener('blur', release);
}
