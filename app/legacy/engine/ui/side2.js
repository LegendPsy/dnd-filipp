// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side2.js
import { el, say } from './tabs/parts.js';
import { fitRolls } from './kit.js';
import { wholeWords } from './place.js';
import { markHead } from './marks.js';
import { footBtn } from './buttons.js';
import { lineIcon } from './icons.js';
import { partHead } from './heads.js';
import { helpWindow } from './tabs/help.js';
const HELP = [
    ['Характеристика', 'Мастер просит проверить силу, ловкость или ум, а подходящего навыка нет.'],
    ['Спасбросок', 'Герой защищается: уворачивается, терпит, не поддаётся.'],
    ['Навык', 'Дело, которому учатся. Рядом с числом характеристика, от которой он считается.'],
    ['Закрашенный знак', 'Герой этим владеет: бонус мастерства уже в числе. Знак в кольце: бонус удвоен.'],
    ['Помеха и преимущество', 'Бросаются два к20 и берётся худший или лучший. Нажмите ещё раз, чтобы выключить.'],
];
const ABBR = { str: 'Сил', dex: 'Лов', con: 'Тел', int: 'Инт', wis: 'Мдр', cha: 'Хар' };
export function abilityOf(ab, n) {
    const h = el('small', 'num-u side-r-h', ABBR[ab] || n);
    h.title = n;
    return h;
}
export function rollSection(key, title, tiles, note) {
    const sec = el('section', 's2-sec');
    sec.dataset.sec = key;
    const h = partHead(title, { s: true, note });
    const g = el('div', 's2-grid');
    g.append(...tiles);
    sec.append(h, g);
    return sec;
}
export function drawFoot(foot, o) {
    foot.replaceChildren();
    if (o.n) {
        const b = footBtn('s2-boosts', lineIcon('on-bless'), '', o.jump);
        (b.querySelector('.foot-n')).append(el('span', 's2-down', `Усиления · ${o.on ? 'включено' : o.n}`), el('span', 's2-up', 'К броскам'));
        if (o.on)
            b.classList.add('is-lit');
        foot.append(b);
    }
    const q = footBtn('s2-help', lineIcon('about'), 'Что это?', o.help);
    foot.append(q);
}
export function abilityBlock(ab, name, tiles) {
    const g = el('section', 's2-grid s2-block');
    g.dataset.ab = ab;
    g.setAttribute('aria-label', name);
    g.append(...tiles);
    return g;
}
export function blocksNote(n) {
    return partHead('Броски', { s: true, note: n });
}
function fitRows(body) {
    body.style.removeProperty('--roll-h');
    const last = ([...body.querySelectorAll('.s2-block')].pop() || null);
    const tile = body.querySelector('.side-r');
    if (!last || !tile)
        return;
    const h = tile.getBoundingClientRect().height;
    const rest = last.offsetTop + last.offsetHeight - 13 * h;
    body.style.setProperty('--roll-h', `${Math.max(42, Math.min(h, Math.floor((body.clientHeight - rest - 2) / 13 * 4) / 4))}px`);
}
export function helpSheet(show, rows, blocks) {
    helpWindow(show, {
        title: 'Как читать броски', sub: 'справка', lead: 'Нажмите плитку, и кубик полетит.',
        parts: [
            ['Что значат плитки', 'характеристика, спасбросок, навык, знаки', (box) => {
                    for (const [n, t] of HELP) {
                        box.append(partHead(n));
                        say(box, blocks && n === 'Навык' ? 'Дело, которому учатся. Лежит в блоке той характеристики, от которой считается.' : t);
                    }
                }],
            ...rows.map((r) => ([r.n, r.sub, { open: r.open }])),
        ],
    });
}
export function fit2(body) {
    var _a;
    fitRows(body);
    fitRolls(body);
    const boost = (body.querySelector('.side-boost'));
    if (!boost)
        return;
    const hints = [...(boost.querySelectorAll('.ft-card-h'))].map((h) => ({ h, t: (h.textContent || '').trim() }));
    wholeWords(boost);
    for (const { h, t } of hints) {
        const word = (_a = /преимущество|помеха/i.exec(t)) === null || _a === void 0 ? void 0 : _a[0];
        if (!h.classList.contains('is-gone') || !word || h.closest('.is-snug'))
            continue;
        h.textContent = word;
        h.classList.remove('is-gone');
        delete h.dataset.mk;
        markHead(h);
    }
}
