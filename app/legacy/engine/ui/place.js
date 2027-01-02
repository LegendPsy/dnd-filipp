// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/place.js
import { el, btn, soft } from './tabs/parts.js';
import { markHead } from './marks.js';
import { plural } from './words.js';
import { shortName, ITEM_SHORT } from '../../texts/ru/short-names.js';
import { wide, wideCols } from './wide-mode.js';
export function markPlace(grid, id) {
    grid.dataset.place = id;
    return grid;
}
export function moreTile(n, onTap) {
    const m = btn('ft-card ft-more-b', onTap);
    m.append(el('span', 'ft-card-nm', `ещё ${n}`), el('span', 'ft-card-h', 'все ›'));
    return m;
}
export function fitPlaces(side, places) {
    var _a, _b;
    const fit = () => {
        var _a;
        if (!side.isConnected) {
            removeEventListener('resize', fit);
            return;
        }
        delete side.dataset.fit;
        side.style.removeProperty('--ft-grow');
        const cols = wideCols(((_a = places[0]) === null || _a === void 0 ? void 0 : _a.grid) || side);
        if (wide()) {
            side.style.setProperty('--ft-cols', String(cols));
            for (const b of places)
                if (!b.field.closest('.ft-pair'))
                    b.cols = cols;
        }
        for (const b of places)
            fillPlace(b, 1);
        const card = (side.querySelector('.ft-card'));
        const rowH = ((card === null || card === void 0 ? void 0 : card.offsetHeight) || 52) + 6;
        const free = side.clientHeight - places.reduce((s, b) => s + b.field.offsetHeight, 0) - 8 * (places.length - 1);
        let extra = Math.max(0, Math.floor(free / rowH));
        const rows = places.map(() => 1);
        const need = places.map((b) => needRows(b));
        let moved = true;
        while (extra > 0 && moved) {
            moved = false;
            for (let i = 0; i < places.length && extra > 0; i++) {
                if (rows[i] < need[i]) {
                    rows[i]++;
                    extra--;
                    moved = true;
                }
            }
        }
        places.forEach((b, i) => fillPlace(b, rows[i]));
        const over = () => places.reduce((s, b) => s + b.field.offsetHeight, 0) + 8 * (places.length - 1) > side.clientHeight + 0.5;
        while (over()) {
            let k = -1;
            for (let i = places.length - 1; i >= 0; i--)
                if (rows[i] > 1 && (k < 0 || rows[i] > rows[k]))
                    k = i;
            if (k < 0)
                break;
            rows[k]--;
            fillPlace(places[k], rows[k]);
        }
        const left = side.clientHeight - places.reduce((s, b) => s + b.field.offsetHeight, 0) - 8 * (places.length - 1);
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
function oneDice(s) {
    const hit = [...s.matchAll(/(?:^| \+ )(\d*)к(\d+)(?: \+ (\d+))? ([а-яё]+)/g)];
    if (hit.length < 2 || hit.map((m) => m[0]).join('') !== s || hit.some((m) => m[2] !== hit[0][2]))
        return '';
    const n = hit.reduce((a, m) => a + Number(m[1] || 1), 0), plus = hit.reduce((a, m) => a + Number(m[3] || 0), 0);
    return `${n}к${hit[0][2]}${plus ? ` + ${plus}` : ''} ${[...new Set(hit.map((m) => m[4]))].join(', ')}`;
}
export function hintAlts(t) {
    const out = [];
    const add = (x) => { x = x.replace(/\s+/g, ' ').trim(); if (x && x !== t && !out.includes(x))
        out.push(x); };
    const left = /^ещё (\d+) (раунд|минут|час|д)[а-яё]*$/.exec(t);
    if (left) {
        add(t.slice(4));
        add(`${left[1]} ${{ раунд: plural(+left[1], 'ход', 'хода', 'ходов'), минут: 'мин', час: 'ч', д: 'дн.' }[(left[2])]}`);
        return out;
    }
    if (LEFT_ALTS[t])
        return LEFT_ALTS[t];
    let s = t.replace(/(некротическ|психическ)([а-яё]*)\s+энерги[а-яё]*/gi, '$1$2').replace(/(силов[а-яё]*)\s+пол(?:е|ем|я)(?![а-яё])/gi, '$1')
        .replace(/электричеств(?:ом|о)(?![а-яё])/gi, (m) => (/ом$/i.test(m) ? 'молнией' : 'молния'));
    add(s);
    s = s.replace(/^сопротивление: /, 'защита: ');
    add(s);
    s = s.replace(/(Сл \d+) [А-ЯЁ][а-яё]+/g, '$1');
    add(s);
    const one = oneDice(s.replace(/^[+−-]\d+ · /, ''));
    if (one) {
        add(s.replace(/^[+−-]\d+ · /, ''));
        add(one);
    }
    const bare = s.replace(HINT_TYPES, '').replace(/\s+/g, ' ').replace(/\s+(·|\+)\s*$/, '').trim();
    if (bare !== s && /\d/.test(bare)) {
        if (!/·/.test(bare))
            add(`${bare} урона`);
        add(bare);
        s = bare;
    }
    const deed = /^([а-яё]+)( [а-яё ]+)?: (.+)$/.exec(s);
    if (deed && !/^(преимущество|помеха|сопротивление|защита|иммунитет)$/.test(deed[1])) {
        if (/^\d/.test(deed[3])) {
            add(`${deed[1]} ${deed[3]}`);
            add(deed[3]);
        }
        else
            add(deed[1] + (deed[2] || ''));
    }
    const parts = s.split(' · ');
    for (let i = parts.length - 1; i > 0; i--)
        add(parts.slice(0, i).join(' · '));
    add(parts[0].replace(/^преимущество: (.+)$/, '$1 ▲').replace(/^(сопротивление|иммунитет): .+$/, '$1').replace(/^заклинание «.+»$/, '1 заклинание').replace('атаки по вам с помехой', 'труднее задеть'));
    return out;
}
const LEFT_ALTS = { 'до вашего хода': ['до хода'], 'до конца хода': ['этот ход'], 'ждёт броска': ['ждёт'], действует: ['идёт'] };
const ABBR = ({ Сила: 'Сил', Ловкость: 'Лов', Телосложение: 'Тел', Интеллект: 'Инт', Мудрость: 'Мдр', Харизма: 'Хар' });
const SHORTER = { сопротивление: '½ урона', 'дыхание в воде': 'под водой', 'атаки по вам с помехой': 'помеха врагу' };
export function itemAlts(t) {
    const s = t.split(' · ')[0].replace(/\s+/g, ' ');
    const cut = s.replace(/(Сила|Ловкость|Телосложение|Интеллект|Мудрость|Харизма)/, (m) => ABBR[m]).replace(' без доспеха', '').replace('дыхание под водой', 'дыхание в воде')
        .replace(/^(сопротивление|иммунитет):? .+$/, '$1').replace(/^(места заняты): .+$/, '$1').replace(/^преимущество: .+$/, 'навык ▲');
    return [cut, SHORTER[cut] || '', /^([А-ЯЁ][а-яё]+ [а-яё ]+|действует .+)$/.test(cut) ? 'особое умение' : ''].filter(Boolean);
}
export function shortHint(h) {
    if (h.dataset.short === undefined || !h.closest('.ft-new'))
        return;
    h.textContent = h.dataset.short;
    delete h.dataset.short;
    h.classList.toggle('is-gone', !h.textContent);
    delete h.dataset.mk;
    markHead(h);
}
export function fitHints(grid) {
    var _a;
    for (const h of (grid.querySelectorAll('.ft-card-h'))) {
        shortHint(h);
        h.classList.remove('is-thin');
        const cut = () => h.scrollWidth > h.clientWidth + 0.5;
        if (!((_a = h.textContent) === null || _a === void 0 ? void 0 : _a.trim()) || !cut())
            continue;
        if (h.closest('.is-lv')) {
            h.classList.add('is-thin');
            if (!cut())
                continue;
        }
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
export function itemNames(n) {
    const at = [...n.matchAll(/[,:(]|\s(?:с|со|из|в|во|на|без|для|под|к|от|о|и|или|как|размером|весом|изображающ[а-яё]*)(?=\s)/g)].map((m) => (m.index));
    return at.reverse().map((i) => n.slice(0, i).trim()).filter((x) => x.length > 3);
}
export function fitTall(cards) {
    const say = cards.flatMap((b) => {
        const nm = (b.querySelector('.ft-card-nm')), h = (b.querySelector('.ft-card-h:not(.is-gone)'));
        const fy = nm && h ? parseFloat(getComputedStyle(b).getPropertyValue('--fy')) || 0 : 0;
        return nm && h && fy && b.clientHeight ? [{ b, nm, h, room: b.clientHeight - 2 * fy + 2 }] : [];
    });
    const over = (x) => x.h.offsetHeight > 0 && x.h.getBoundingClientRect().bottom - x.nm.getBoundingClientRect().top > x.room + 0.5;
    for (const x of say.filter(over)) {
        const shrink = () => { for (let px = parseFloat(getComputedStyle(x.nm).fontSize) || 13; over(x) && px - 0.5 >= 11;) {
            px -= 0.5;
            x.nm.style.fontSize = `${px}px`;
        } return !over(x); };
        if (shrink())
            continue;
        const short = x.b.closest('.ft-new') && shortName(x.nm.textContent || '');
        if (short) {
            x.nm.title = x.nm.textContent || '';
            x.nm.style.removeProperty('font-size');
            x.nm.textContent = short;
            if (shrink())
                continue;
        }
        x.h.classList.add('is-gone');
    }
}
export function wholeWords(grid) {
    var _a, _b, _c, _d, _e;
    for (const nm of (grid.querySelectorAll('.ft-card-nm'))) {
        nm.style.removeProperty('font-size');
        (_a = nm.closest('.ft-card')) === null || _a === void 0 ? void 0 : _a.classList.remove('is-snug', 'is-break');
        if (nm.dataset.full && ((_b = nm.firstChild) === null || _b === void 0 ? void 0 : _b.nodeType) === 3)
            (nm.firstChild).data = nm.dataset.full;
        const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3;
        if (!cut())
            continue;
        const shrink = (min) => {
            let size = parseFloat(getComputedStyle(nm).fontSize) || 14;
            while (cut() && size - 0.5 >= min) {
                size -= 0.5;
                nm.style.fontSize = `${size}px`;
            }
            return !cut();
        };
        const short = nm.closest('.ft-new') && shortName(nm.textContent || '');
        if (short) {
            nm.title = nm.textContent || '';
            nm.textContent = short;
        }
        const own = nm.closest('.has-ic') && ((_c = nm.firstChild) === null || _c === void 0 ? void 0 : _c.nodeType) === 3 ? (nm.firstChild) : null;
        const full = nm.dataset.full || (own === null || own === void 0 ? void 0 : own.data) || '';
        if (own) {
            nm.dataset.full = full;
            own.data = ITEM_SHORT[full] || full.replace(/^Волшебная палочка(?= )/, 'Палочка');
        }
        if (!cut() || shrink(12))
            continue;
        nm.style.removeProperty('font-size');
        for (const x of [...nm.childNodes])
            if (x.nodeType === 3)
                x.textContent = soft(x.textContent || '');
        if (!cut() || shrink(12))
            continue;
        nm.style.removeProperty('font-size');
        (_d = nm.closest('.ft-card')) === null || _d === void 0 ? void 0 : _d.classList.add('is-snug');
        if (shrink(11))
            continue;
        if (own) {
            nm.title = full;
            for (const x of itemNames(full)) {
                nm.style.removeProperty('font-size');
                own.data = soft(x);
                if (!cut() || shrink(12))
                    break;
            }
            if (!cut())
                continue;
        }
        (_e = nm.closest('.ft-card')) === null || _e === void 0 ? void 0 : _e.classList.add('is-break');
    }
    fitHints(grid);
    const all = (grid.querySelectorAll('.ft-card[data-tile]'));
    fitTall(all.length || !grid.matches('.ft-card[data-tile]') ? [...all] : [grid]);
}
export function fillPlace(b, rows, later = false) {
    var _a;
    if (!b.grid.dataset.place)
        b.field.dataset.place = b.id;
    b.grid.replaceChildren();
    const cap = rows * b.cols;
    const shown = b.more && b.items.length > cap ? Math.max(0, cap - 1) : Math.min(b.items.length, cap);
    for (let i = 0; i < shown; i++)
        b.grid.append(b.items[i].make());
    (_a = b.top) === null || _a === void 0 ? void 0 : _a.call(b, b.items.slice(0, shown));
    if (b.more && shown < b.items.length)
        b.grid.append(moreTile(b.items.length - shown, b.more));
    if (!b.items.length && b.empty)
        b.grid.append(el('p', 'ft-empty', b.empty));
    b.rows = rows;
    b.shown = shown;
    if (!later)
        wholeWords(b.grid);
}
export const needRows = (b) => Math.max(1, Math.ceil(b.items.length / b.cols));
