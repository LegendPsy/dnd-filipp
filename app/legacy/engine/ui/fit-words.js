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
    Ослеплённый: ['Ослеплён', 'Ослепл.', 'Ослеп.', 'Осл.'], Очарованный: ['Очарован', 'Очаров.', 'Очар.', 'Оча.'], Оглохший: ['Оглох', 'Огл.'], Испуганный: ['Испуган', 'Испуг.', 'Исп.'],
    Схваченный: ['Схвачен', 'Схвач.', 'Схв.'], Недееспособный: ['Недееспос.', 'Недеесп.', 'Недеес.', 'Недее.', 'Нед.'], Невидимый: ['Невидим', 'Невид.', 'Нев.'], Парализованный: ['Парализован', 'Парализ.', 'Парал.', 'Пар.'],
    Окаменевший: ['Окаменел', 'Окамен.', 'Окам.', 'Ока.'], Отравленный: ['Отравлен', 'Отравл.', 'Отрав.', 'Отр.'], 'Сбитый с ног': ['Сбит с ног', 'Сбит'], Опутанный: ['Опутан', 'Опут.', 'Опу.'],
    Ошеломлённый: ['Ошеломлён', 'Ошелом.', 'Ошел.', 'Оше.'], Бессознательный: ['Без сознания', 'Бессозн.', 'Бессоз.', 'Бесс.', 'Бес.'], Истощение: ['Истощ.', 'Ист.'],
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
    const full = t.textContent || '', clean = full.replace(/\u00AD/g, ''), list = (short && SHORT_WORDS[clean]) || [];
    const brief = (s) => { t.textContent = s; return shrink(); };
    const keep = (ok) => { t.dataset.full = full; t.title = clean; return ok; };
    for (const s of list)
        if (brief(s))
            return keep(true);
    if (brief(full) || !list.length)
        return !cut();
    return keep(brief(list[list.length - 1]));
}
function fitFoot(b) {
    var _a;
    const box = (b.querySelector('.foot-t')), n = (b.querySelector('.foot-n'));
    if (!box || !n || !b.clientWidth)
        return;
    const words = !n.firstElementChild;
    b.classList.remove('is-tight', 'is-tighter');
    const room = b.clientHeight - 2 * (parseFloat(getComputedStyle(b).getPropertyValue('--fy')) || 0);
    const cut = () => box.scrollWidth > box.clientWidth + 0.5 || box.offsetHeight > room;
    if (words)
        fullWord(n);
    n.style.removeProperty('font-size');
    const on = (b.querySelector('.foot-on > span'));
    if (on) {
        (_a = on.parentElement) === null || _a === void 0 ? void 0 : _a.classList.remove('is-line');
        fullWord(on);
    }
    if (!cut())
        return;
    if (on) {
        const line = (on.parentElement);
        line.classList.add('is-line');
        if (!fitWord(on, () => line.scrollWidth > line.clientWidth + 0.5)) {
            line.classList.remove('is-line');
            fitWord(on, cut);
        }
        if (!cut())
            return;
    }
    if (words && fitWord(n, cut, 12, false))
        return;
    b.classList.add('is-tight');
    if (!cut() || (words && fitWord(n, cut, 11, false)))
        return;
    b.classList.add('is-tighter');
    if (cut() && words)
        fitWord(n, cut);
}
const spills = (t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
export function fitRollWords(all) {
    for (const t of all) {
        t.classList.add('is-line');
        t.style.fontSize = '';
    }
    const long = all.filter((t) => t.dataset.full !== undefined || spills(t));
    for (const t of long)
        if (!fitWord(t, () => spills(t))) {
            t.classList.remove('is-line');
            fitWord(t, () => spills(t), 11, false);
        }
}
function fitNum(b) {
    const t = (b.querySelector('.num-l > .num-lt'));
    if (!t || t.firstElementChild || !b.clientWidth)
        return;
    if (b.matches('.side-r')) {
        if (b.closest('.side2'))
            return;
        fitRollWords([t]);
        const v = (b.querySelector('.num-v')), u = (v === null || v === void 0 ? void 0 : v.querySelector('.num-u')), cs = getComputedStyle(b);
        const room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        if (!v || !u || u.firstElementChild)
            return;
        v.style.removeProperty('gap');
        const cut = () => v.scrollWidth > room + 0.5 || v.offsetWidth > room + 0.5;
        if (!fitWord(u, cut))
            v.style.gap = '2px';
        return;
    }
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
