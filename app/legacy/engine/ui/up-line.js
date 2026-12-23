// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/up-line.js
export function upLine(cls, onTap) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `up-line ${cls}`;
    b.addEventListener('click', onTap);
    return {
        b,
        say(from) {
            b.textContent = from;
            b.setAttribute('aria-label', `Назад: ${from}`);
        },
    };
}
