// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/res.js
export function resKind(id = '') {
    if (id === 'sorcery-points')
        return 'sorc';
    if (id === 'tides-of-chaos')
        return 'chaos';
    if (id === 'insp')
        return 'insp';
    if (/^hd\d*$/.test(id))
        return 'hd';
    return 'pool';
}
export const resClass = (kind) => `rs rs-${kind}`;
export function costPips(kind, n, per) {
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
        p.className = 'pip ' + resClass(kind);
        s.append(p);
    }
    return s;
}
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
        return 'pool';
    return '';
}
