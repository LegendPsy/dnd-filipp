// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fit-words.js
const SHORT_WORDS = {
    'Уход за животными': ['Уход за жив.', 'Животные'],
    Проницательность: ['Проницат.'],
    Телосложение: ['Телослож.', 'Телосл.'],
    'Ловкость рук': ['Ловк. рук'],
    Выступление: ['Выступл.'],
    Запугивание: ['Запугив.'],
    Состояния: ['Состоян.', 'Сост.'],
    'Общие действия': ['Действия'],
    Преимущество: ['Преимущ.'],
    Временные: ['Времен.'],
};
function fullWord(t) {
    if (t.dataset.full === undefined)
        return;
    t.textContent = t.dataset.full;
    delete t.dataset.full;
    t.removeAttribute('title');
}
export function fitWord(t, cut, min = 11, short = true) {
    fullWord(t);
    const shrink = () => {
        t.style.removeProperty('font-size');
        let px = parseFloat(getComputedStyle(t).fontSize) || 12;
        while (cut() && px - 0.5 >= min) {
            px -= 0.5;
            t.style.fontSize = `${px}px`;
        }
        return !cut();
    };
    if (shrink())
        return true;
    const full = t.textContent || '', clean = full.replace(/\u00AD/g, '');
    for (const s of (short && SHORT_WORDS[clean]) || []) {
        t.textContent = s;
        if (shrink()) {
            t.dataset.full = full;
            t.title = clean;
            return true;
        }
    }
    t.textContent = full;
    return shrink();
}
function fitFoot(b) {
    const box = (b.querySelector('.foot-t')), n = (b.querySelector('.foot-n'));
    if (!box || !n || !b.clientWidth)
        return;
    const words = !n.firstElementChild;
    b.classList.remove('is-tight', 'is-tighter');
    const cut = () => box.scrollWidth > box.clientWidth + 0.5 || box.offsetHeight > b.clientHeight;
    if (words)
        fullWord(n);
    n.style.removeProperty('font-size');
    if (!cut())
        return;
    if (words && fitWord(n, cut, 12, false))
        return;
    b.classList.add('is-tight');
    if (!cut() || (words && fitWord(n, cut, 11, false)))
        return;
    b.classList.add('is-tighter');
    if (cut() && words)
        fitWord(n, cut);
}
function fitNum(b) {
    const t = (b.querySelector('.num-l > .num-lt'));
    if (!t || t.firstElementChild || !b.clientWidth)
        return;
    fitWord(t, () => t.scrollWidth > t.clientWidth + 0.5);
}
const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((list) => {
    for (const e of list) {
        const b = (e.target.closest('.foot-b'));
        if (b)
            fitFoot(b);
        else
            fitNum((e.target));
    }
});
export const refit = (b) => (b.matches('.foot-b') ? fitFoot(b) : fitNum(b));
export function keepFit(b) {
    watch === null || watch === void 0 ? void 0 : watch.observe(b);
    return b;
}
