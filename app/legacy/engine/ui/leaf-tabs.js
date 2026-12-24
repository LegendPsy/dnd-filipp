// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/leaf-tabs.js
import { el, btn } from './tabs/parts.js';
export function leafTabs(label, side) {
    const nav = el('nav', 'leaf-tabs' + (side ? ' is-side' : ''));
    nav.setAttribute('aria-label', label);
    return nav;
}
export function leafTab(ic, n, onTap, full) {
    const b = btn('leaf-t' + (onTap ? '' : ' is-out'), () => onTap === null || onTap === void 0 ? void 0 : onTap());
    if (full)
        b.setAttribute('aria-label', full);
    const place = el('span', 'leaf-t-ic');
    place.append(ic);
    b.append(place, el('span', 'leaf-t-n', n));
    (b).disabled = !onTap;
    return b;
}
export function markTab(b, on) {
    b === null || b === void 0 ? void 0 : b.classList.toggle('is-on', on);
    b === null || b === void 0 ? void 0 : b.setAttribute('aria-current', String(on));
}
export function fitTabs(nav) {
    nav.classList.remove('is-tight');
    if (nav.scrollWidth > nav.clientWidth + 1)
        nav.classList.add('is-tight');
}
