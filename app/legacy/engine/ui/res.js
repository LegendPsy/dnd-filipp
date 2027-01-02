// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/res.js
import { ICON, COLORS } from './res-icons.js';
import { glyphSvg, reliefAt } from './res-relief.js';
import { resArt } from './sign-art.js';
import { PSI_POOLS } from '../core/places.js';
import { roman } from './words.js';
export const leftOf = (left, max) => (max ? `осталось ${left} из ${max}` : `осталось ${left}`);
export const SPENT_WORDS = 'потрачено, вернётся после отдыха';
export function spentWords(r) {
    const on = ([]).concat((r === null || r === void 0 ? void 0 : r.on) || []);
    if (on.some((x) => ['turn', 'each-turn', 'round'].includes(x)))
        return 'уже было в этот ход';
    if (on.includes('days'))
        return 'уже было, срок ещё не прошёл';
    return on.length && on.every((x) => x === 'rage') ? 'уже было, вернётся с новой Яростью' : SPENT_WORDS;
}
export function backWords(r) {
    var _a;
    const on = [].concat((r === null || r === void 0 ? void 0 : r.on) || []);
    if (on.includes('short'))
        return 'Вернётся после короткого или долгого отдыха.';
    const part = Number((_a = r === null || r === void 0 ? void 0 : r.back) === null || _a === void 0 ? void 0 : _a.short) || 0;
    if (on.includes('long') || on.includes('dawn'))
        return part > 0 && !r.gain ? `Вернётся после долгого отдыха, после короткого только ${part}.` : 'Вернётся после долгого отдыха.';
    return on.includes('days') ? 'Срок в днях стоит в описании. Прошёл — отметьте это в карточке вещи.' : '';
}
export function backShort(r) {
    const on = [].concat((r === null || r === void 0 ? void 0 : r.on) || []);
    return on.includes('short') ? 'любой отдых' : on.includes('long') || on.includes('dawn') ? 'долгий отдых' : on.includes('days') ? 'через несколько дней' : '';
}
export const FROM_KIND = { feat: 'от черты', race: 'от расы', item: 'от вещи', background: 'от предыстории', class: 'от умения класса', subclass: 'от умения класса' };
export const timesWords = (r) => { var _a; return `раз${([]).concat((r === null || r === void 0 ? void 0 : r.on) || []).includes('short') ? '' : ' в день'}${FROM_KIND[(_a = r === null || r === void 0 ? void 0 : r.src) === null || _a === void 0 ? void 0 : _a.kind] ? ' ' + FROM_KIND[r.src.kind] : ''}`; };
export function resKind(id = '') {
    if (id === 'sorcery-points')
        return 'sorc';
    if (id === 'tides-of-chaos')
        return 'chaos';
    if (id === 'insp')
        return 'insp';
    if (id === 'slot')
        return 'slot';
    if (id === 'pact-slots')
        return 'pact';
    if (/^hd\d*$/.test(id))
        return 'hd';
    if (/-charges$/.test(id))
        return 'charge';
    return 'pool';
}
export function iconKey(id = '', src) {
    if (!id)
        return null;
    const base = id.split('@')[0];
    const fid = (src === null || src === void 0 ? void 0 : src.id) || id.split('@')[1];
    if (fid && ICON[`${base}|${fid}`])
        return `${base}|${fid}`;
    if (fid && ICON[`*|${fid}`])
        return `*|${fid}`;
    if (ICON[base])
        return base;
    const any = Object.keys(ICON).find((k) => k.startsWith(base + '|'));
    return any !== null && any !== void 0 ? any : null;
}
const KEYS = Object.keys(ICON);
const IDX = new Map(KEYS.map((k, i) => [k, i]));
const made = new Set();
let sheet = null;
export const skinName = (key) => key.replace('*', 'any').replace('|', '_');
function ruleFor(key) {
    const i = (IDX.get(key));
    if (made.has(i) || typeof document === 'undefined')
        return `rs-k${i}`;
    made.add(i);
    const [g, a, b] = ICON[key];
    if (!sheet) {
        const st = document.createElement('style');
        st.id = 'rs-icons';
        document.head.append(st);
        sheet = st.sheet;
    }
    const fill = `--m-res-${skinName(key)}`, pic = `--i-res-${skinName(key)}`;
    sheet === null || sheet === void 0 ? void 0 : sheet.insertRule(`.rs-k${i}{--rs-fill:var(${fill});--rs-m:var(${pic},url("data:image/svg+xml,${encodeURIComponent(glyphSvg(g))}"));--rs-3d:var(--m-res-relief,none) ${reliefAt(g)} no-repeat;--rs-a:${COLORS[a]};--rs-b:${COLORS[b]};${resArt(ICON[key])}}`, sheet.cssRules.length);
    return `rs-k${i}`;
}
export function resLook(id = '', src) {
    var _a, _b;
    const kind = resKind(id);
    const die = PSI_POOLS.includes(id) ? (_a = (src)) === null || _a === void 0 ? void 0 : _a.die : 0;
    if (die)
        return `${resClass(kind)} rs-ic rs-die rs-d${die}`;
    if (kind === 'hd' || kind === 'charge' || kind === 'pact')
        return resClass(kind);
    if (((_b = (src)) === null || _b === void 0 ? void 0 : _b.kind) === 'item')
        return resClass('charge');
    const key = iconKey(id, src);
    return key === null ? resClass(kind) : `${resClass(kind)} rs-ic ${ruleFor(key)}${resArt(ICON[key]) ? ' rs-art' : ''}`;
}
export const resClass = (kind) => (kind === 'pact' ? 'rs rs-slot rs-pact' : `rs rs-${kind}`);
export function costPips(kind, n, per, id, src) {
    const k = Math.floor(n) || 0;
    if (!per && (k < 1 || k > 6))
        return null;
    const s = document.createElement('span');
    s.className = 'rs-cost';
    s.setAttribute('aria-hidden', 'true');
    if (per)
        s.dataset.per = per;
    for (let i = 0; i < (per ? 1 : k); i++) {
        const p = document.createElement('i');
        p.className = 'pip ' + (id || KIND_ID[kind] ? resLook(id || KIND_ID[kind], src) : resClass(kind));
        s.append(p);
    }
    return s;
}
const KIND_ID = { sorc: 'sorcery-points', chaos: 'tides-of-chaos', insp: 'insp', ki: 'ki' };
export function kindOfWords(t) {
    if (/чародейства/i.test(t))
        return 'sorc';
    if (/ячейк/i.test(t))
        return 'slot';
    if (/заряд/i.test(t))
        return 'charge';
    if (/кост[а-яё]*\s+хит/i.test(t))
        return 'hd';
    if (/очк[а-яё]*\s+ци(?![а-яё])/i.test(t))
        return 'ki';
    return '';
}
export function resPipsEl(id, r, many = 8) {
    const box = document.createElement('span');
    box.className = 'rs-left';
    box.setAttribute('aria-label', r.free ? 'без счёта' : leftOf(r.left, r.max));
    const look = resLook(id, r.src);
    const pip = (spent) => { const p = document.createElement('i'); p.className = `pip ${look}${spent ? ' is-spent' : ''}`; return p; };
    if (r.free) {
        const n = document.createElement('b');
        n.textContent = '∞';
        box.append(pip(false), n);
        return box;
    }
    if (r.max > many) {
        const n = document.createElement('b');
        n.textContent = `${r.left}/${r.max}`;
        box.append(pip(r.left <= 0), n);
        return box;
    }
    for (let i = 0; i < r.max; i++)
        box.append(pip(i >= r.left));
    return box;
}
export function slotGems(sl, { cls = '', back = 0 } = {}) {
    const out = [];
    const row = (kind, max, left, more) => {
        for (let i = 0; i < Math.max(max, left); i++) {
            const p = document.createElement('i');
            p.className = `pip${cls ? ' ' + cls : ''} ${resClass(kind)}${i < left ? '' : i < left + more ? ' is-new' : ' is-spent'}`;
            out.push(p);
        }
    };
    const p = sl.pact || { left: 0, max: 0 }, max = sl.max - p.max, left = sl.left - p.left;
    const own = Math.min(back, Math.max(0, max - left));
    row('slot', max, left, own);
    row('pact', p.max, p.left, back - own);
    return out;
}
export const slotWords = (sl) => leftOf(sl.left, sl.max) + (sl.pact && sl.pact.max < sl.max ? `, из них договора ${sl.pact.left} из ${sl.pact.max}` : '');
export function slotRow(lvl, r, more = 0) {
    const row = document.createElement('span'), n = document.createElement('b'), pips = document.createElement('span');
    row.className = 'slot-row';
    n.textContent = roman(lvl);
    n.setAttribute('aria-label', `${roman(lvl)} круг`);
    pips.className = 'rs-left';
    pips.setAttribute('aria-label', more ? `будет ${r.left + more} из ${r.max}` : slotWords(r));
    pips.append(...slotGems(r, { back: more }));
    row.append(n, pips);
    return row;
}
