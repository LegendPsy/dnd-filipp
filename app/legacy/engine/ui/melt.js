// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/melt.js
export function edgeMelt(box, sign = false) {
    var _a;
    box.classList.add('melt');
    if (sign) {
        const mark = document.createElement('i');
        mark.className = 'melt-sign';
        mark.setAttribute('aria-hidden', 'true');
        box.append(mark);
    }
    const check = () => {
        box.classList.toggle('has-up', box.scrollTop > 2);
        box.classList.toggle('has-more', box.scrollHeight - box.scrollTop - box.clientHeight > 2);
    };
    box.addEventListener('scroll', check, { passive: true });
    requestAnimationFrame(check);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(check));
    return check;
}
