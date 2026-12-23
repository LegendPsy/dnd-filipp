// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side2.js
import { el, btn, armedRolls, setMode } from './tabs/parts.js';
import { wholeWords } from './place.js';
import { descSheet } from './desc.js';
import { markHead } from './marks.js';
const HELP = [
    ['Характеристика', 'Мастер просит проверить силу, ловкость или ум, а подходящего навыка нет.'],
    ['Спасбросок', 'Герой защищается: уворачивается, терпит, не поддаётся.'],
    ['Навык', 'Дело, которому учатся. Под названием характеристика, от которой он считается.'],
    ['Закрашенный знак', 'Герой этим владеет: бонус мастерства уже в числе. Знак в кольце: бонус удвоен.'],
    ['Помеха и преимущество', 'Бросаются два к20 и берётся худший или лучший. Нажмите ещё раз, чтобы выключить.'],
];
export function modePair(ctx, redo) {
    const box = el('div', 'mode s2-mode');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Режим броска');
    const armed = armedRolls(ctx);
    const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
    for (const [v, n] of ([[-1, 'Помеха'], [1, 'Преимущество']])) {
        const by = armed.filter((a) => a.adv === v);
        const on = ctx.adv ? ctx.adv === v : auto === v;
        const b = btn('mode-b' + (v > 0 ? ' mode-adv' : ' mode-dis') + (on ? ' is-on' : ''), () => {
            if (on && !ctx.adv && !by.some((a) => a.own)) {
                const a = by.find((x) => x.ref);
                if (a === null || a === void 0 ? void 0 : a.ref)
                    descSheet(ctx, a.ref);
                return;
            }
            setMode(ctx, on ? 0 : v);
            redo();
        });
        b.setAttribute('aria-pressed', String(on));
        b.append(el('span', 'mode-n', n));
        if (on && !ctx.adv && by.length) {
            const tag = el('small', 'mode-by', by[0].n + (by.length > 1 ? ` +${by.length - 1}` : ''));
            tag.title = by.map((a) => a.n).join(', ');
            b.append(tag);
        }
        box.append(b);
    }
    return box;
}
const ABBR = { str: 'Сил', dex: 'Лов', con: 'Тел', int: 'Инт', wis: 'Мдр', cha: 'Хар' };
export function abilityOf(ab, n) {
    const h = el('span', 'side-r-h', n);
    h.dataset.full = n;
    h.dataset.abbr = ABBR[ab];
    return h;
}
export function rollSection(key, title, tiles, note) {
    const sec = el('section', 's2-sec');
    sec.dataset.sec = key;
    const h = el('h3', 's2-h');
    h.append(el('span', '', title));
    if (note)
        h.append(el('small', 's2-h-note', note));
    const g = el('div', 's2-grid');
    g.append(...tiles);
    sec.append(h, g);
    return sec;
}
export function drawFoot(foot, o) {
    foot.replaceChildren();
    if (o.n) {
        const b = btn('s2-go s2-boosts', o.jump);
        const t = el('span', 's2-go-t');
        t.append(el('span', 's2-down', `Усиления · ${o.on ? 'включено' : o.n}`), el('span', 's2-up', 'К броскам'));
        if (o.on)
            b.classList.add('is-lit');
        b.append(t, el('i', 's2-arr'));
        foot.append(b);
    }
    const q = btn('s2-go s2-help', o.help);
    q.append(el('span', 's2-go-t', 'Что это?'));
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
    const h = el('h3', 's2-h s2-blocks-h');
    h.append(el('span', '', 'Броски зверя'), el('small', 's2-h-note', n));
    return h;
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
    show({
        title: 'Как читать броски', sub: 'Нажмите плитку, и кубик полетит.',
        body: (box) => {
            for (const [n, t] of HELP) {
                const p = el('p', 's2-say');
                p.append(el('b', '', `${n}.`), ' ', blocks && n === 'Навык' ? 'Дело, которому учатся. Лежит в блоке той характеристики, от которой считается.' : t);
                box.append(p);
            }
            const list = el('div', 's2-rows');
            for (const r of rows) {
                const b = btn('s2-row', r.open);
                b.append(el('span', 's2-row-n', r.n), el('span', 's2-row-s', r.sub));
                list.append(b);
            }
            box.append(list);
        },
    });
}
export function fit2(body) {
    var _a;
    fitRows(body);
    const all = (body.querySelectorAll('.side-r-t'));
    const cut = (t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
    const shrink = (t, min) => {
        let px = parseFloat(getComputedStyle(t).fontSize) || 12.5;
        while (cut(t) && px - 0.5 >= min) {
            px -= 0.5;
            t.style.fontSize = `${px}px`;
        }
        return !cut(t);
    };
    for (const t of all) {
        t.style.fontSize = '';
        t.classList.add('is-line');
    }
    const long = [...all].filter(cut);
    const tight = [];
    for (const t of long)
        if (!shrink(t, 11)) {
            t.style.fontSize = '';
            t.classList.remove('is-line');
            tight.push(t);
        }
    for (const t of tight)
        shrink(t, 11);
    const subs = [...(body.querySelectorAll('.side-r-h'))];
    for (const h of subs)
        h.textContent = h.dataset.full || '';
    for (const h of subs.filter((x) => x.scrollWidth > x.clientWidth + 0.5))
        h.textContent = h.dataset.abbr || '';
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
