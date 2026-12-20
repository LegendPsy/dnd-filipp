// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/place.js
import { el, btn } from './tabs/parts.js';
import { markHead } from './marks.js';
export function markPlace(grid, id) {
    grid.dataset.place = id;
    return grid;
}
export function moreTile(n, onTap) {
    const m = btn('ft-card ft-more-b', onTap);
    m.append(el('span', 'ft-card-nm', `ещё ${n}`), el('span', 'ft-card-h', 'все ›'));
    return m;
}
export function fitBlocks(side, blocks) {
    var _a, _b;
    const fill = (b, cap) => {
        b.grid.replaceChildren();
        const n = b.items.length;
        const shown = n > cap ? Math.max(0, cap - 1) : n;
        for (let i = 0; i < shown; i++)
            b.grid.append(b.items[i]());
        if (shown < n) {
            b.grid.append(moreTile(n - shown, b.more));
        }
        if (!n)
            b.grid.append(el('p', 'ft-empty', b.empty || (b.block.classList.contains('ft-atk') ? 'Атак нет: возьмите оружие на «Экипировке».' : 'Заклинаний и умений для боя нет.')));
    };
    const fit = () => {
        if (!side.isConnected) {
            removeEventListener('resize', fit);
            return;
        }
        const cols = 2;
        delete side.dataset.fit;
        side.style.removeProperty('--ft-grow');
        for (const b of blocks)
            fill(b, cols);
        const card = (side.querySelector('.ft-card'));
        const rowH = ((card === null || card === void 0 ? void 0 : card.offsetHeight) || 52) + 6;
        const free = side.clientHeight - blocks.reduce((s, b) => s + b.block.offsetHeight, 0) - 8 * (blocks.length - 1);
        let extra = Math.max(0, Math.floor(free / rowH));
        const rows = blocks.map(() => 1);
        const need = blocks.map((b) => Math.ceil(b.items.length / cols));
        let moved = true;
        while (extra > 0 && moved) {
            moved = false;
            for (let i = 0; i < blocks.length && extra > 0; i++) {
                if (rows[i] < need[i]) {
                    rows[i]++;
                    extra--;
                    moved = true;
                }
            }
        }
        blocks.forEach((b, i) => fill(b, rows[i] * cols));
        const over = () => blocks.reduce((s, b) => s + b.block.offsetHeight, 0) + 8 * (blocks.length - 1) > side.clientHeight + 0.5;
        while (over()) {
            let k = -1;
            for (let i = blocks.length - 1; i >= 0; i--)
                if (rows[i] > 1 && (k < 0 || rows[i] > rows[k]))
                    k = i;
            if (k < 0)
                break;
            rows[k]--;
            fill(blocks[k], rows[k] * cols);
        }
        const left = side.clientHeight - blocks.reduce((s, b) => s + b.block.offsetHeight, 0) - 8 * (blocks.length - 1);
        const n = rows.reduce((a, b) => a + b, 0);
        const grow = Math.max(0, Math.min(24, Math.floor((left - 1) / n)));
        if (grow)
            side.style.setProperty('--ft-grow', grow + 'px');
        side.dataset.fit = '1';
    };
    requestAnimationFrame(fit);
    (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) === null || _b === void 0 ? void 0 : _b.then(() => requestAnimationFrame(fit));
    addEventListener('resize', fit);
}
const HINT_TYPES = /(?<![а-яё])(?:огонь|огн[её]м|холод(?:ом)?|молни[а-яё]*|электричеств[а-яё]*|звук(?:ом)?|кислот[а-яё]*|яд(?:ом)?|некротическ[а-яё]*|психическ[а-яё]*|силов[а-яё]*|излучени[а-яё]*|дробящ[а-яё]*|колющ[а-яё]*|рубящ[а-яё]*)(?:\s+(?:энерги|пол)[а-яё]*)?(?![а-яё])/gi;
export function hintAlts(t) {
    const out = [];
    const add = (x) => { x = x.replace(/\s+/g, ' ').trim(); if (x && x !== t && !out.includes(x))
        out.push(x); };
    let s = t.replace(/(некротическ|психическ)([а-яё]*)\s+энерги[а-яё]*/gi, '$1$2').replace(/(силов[а-яё]*)\s+пол(?:е|ем|я)(?![а-яё])/gi, '$1')
        .replace(/электричеств(?:ом|о)(?![а-яё])/gi, (m) => (/ом$/i.test(m) ? 'молнией' : 'молния'));
    add(s);
    s = s.replace(/(Сл \d+) [А-ЯЁ][а-яё]+/g, '$1');
    add(s);
    const bare = s.replace(HINT_TYPES, '').replace(/\s+/g, ' ').replace(/\s+(·|\+)\s*$/, '').trim();
    if (bare !== s && /\d/.test(bare)) {
        if (!/·/.test(bare))
            add(`${bare} урона`);
        add(bare);
        s = bare;
    }
    const parts = s.split(' · ');
    for (let i = parts.length - 1; i > 0; i--)
        add(parts.slice(0, i).join(' · '));
    return out;
}
export function fitHints(grid) {
    var _a;
    for (const h of (grid.querySelectorAll('.ft-card-h'))) {
        const cut = () => h.scrollWidth > h.clientWidth + 0.5;
        if (!((_a = h.textContent) === null || _a === void 0 ? void 0 : _a.trim()) || !cut())
            continue;
        const alts = hintAlts(h.textContent.replace(/\s+/g, ' ').trim());
        let ok = false;
        for (const a of alts) {
            h.textContent = a;
            delete h.dataset.mk;
            markHead(h);
            if (!cut()) {
                ok = true;
                break;
            }
        }
        if (!ok) {
            h.textContent = '';
            h.dataset.mk = '1';
            h.classList.add('is-gone');
        }
    }
}
export function wholeWords(grid) {
    var _a, _b, _c;
    for (const nm of (grid.querySelectorAll('.ft-card-nm'))) {
        nm.style.removeProperty('font-size');
        (_a = nm.closest('.ft-card')) === null || _a === void 0 ? void 0 : _a.classList.remove('is-snug', 'is-break', 'is-wrap');
        const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 0.5;
        if (!cut())
            continue;
        let size = parseFloat(getComputedStyle(nm).fontSize) || 14;
        while (cut() && size - 0.5 >= 12) {
            size -= 0.5;
            nm.style.fontSize = `${size}px`;
        }
        if (!cut())
            continue;
        (_b = nm.closest('.ft-card')) === null || _b === void 0 ? void 0 : _b.classList.add('is-snug');
        nm.style.removeProperty('font-size');
        size = parseFloat(getComputedStyle(nm).fontSize) || 14;
        while (cut() && size - 0.5 >= 11) {
            size -= 0.5;
            nm.style.fontSize = `${size}px`;
        }
        const cl = nm.closest('.ft-cl');
        if (cut() && cl && cl.querySelector('.ft-card-n > :not(.ft-card-nm)')) {
            cl.classList.add('is-wrap');
            nm.style.removeProperty('font-size');
            size = parseFloat(getComputedStyle(nm).fontSize) || 14;
            while (cut() && size - 0.5 >= 11) {
                size -= 0.5;
                nm.style.fontSize = `${size}px`;
            }
        }
        if (cut())
            (_c = nm.closest('.ft-card')) === null || _c === void 0 ? void 0 : _c.classList.add('is-break');
    }
    fitHints(grid);
}
export const flowOf = (x) => (x.g === 'own' || x.g === 'none' || !x.g ? '' : x.g);
export function groupRows(items, n) {
    let rows = 0, run = 0;
    for (let i = 0; i < n; i++) {
        run = i && flowOf(items[i - 1]) === flowOf(items[i]) ? run + 1 : 1;
        if (run % 2 === 1)
            rows++;
    }
    return rows;
}
export function groupFit(items, rows) {
    let n = 0;
    while (n < items.length && groupRows(items, n + 1) <= rows)
        n++;
    return n;
}
export function fillPlace(b, rows) {
    b.field.dataset.place = b.id;
    b.grid.replaceChildren();
    const shown = b.head ? groupFit(b.items, rows) : Math.min(b.items.length, rows * b.cols);
    if (b.head) {
        for (let i = 0; i < shown; i++) {
            const g = b.items[i].g || 'none';
            if (!i || flowOf(b.items[i - 1]) !== flowOf(b.items[i])) {
                const h = b.head(g);
                if (h)
                    b.grid.append(h);
            }
            b.grid.append(b.items[i].make());
        }
    }
    else
        for (let i = 0; i < shown; i++)
            b.grid.append(b.items[i].make());
    if (!b.items.length && b.empty)
        b.grid.append(el('p', 'ft-empty', b.empty));
    b.rows = rows;
    b.shown = shown;
    wholeWords(b.grid);
}
export const needRows = (b) => Math.max(1, b.head ? groupRows(b.items, b.items.length) : Math.ceil(b.items.length / b.cols));
