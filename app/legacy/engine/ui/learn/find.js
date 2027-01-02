// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/find.js
export function shown(e) {
    const r = e.getBoundingClientRect();
    if (e.closest('details:not([open]) > :not(summary)'))
        return false;
    return r.width > 0 && r.height > 0 && r.right > 1 && r.left < innerWidth - 1 && getComputedStyle(e).visibility !== 'hidden';
}
export function under(e) {
    const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!t && !e.contains(t) && !t.contains(e) && !t.closest('.learn');
}
export function covered(e) {
    const r = e.getBoundingClientRect();
    return [0.2, 0.5, 0.8].every((k) => {
        const t = document.elementsFromPoint(r.left + r.width * k, r.top + r.height / 2).find((x) => !x.closest('.learn'));
        return !!t && !e.contains(t) && !t.contains(e);
    });
}
export const wordsOf = (e) => (e.textContent || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
export const q = (s) => ([...document.querySelectorAll(s)]).find(shown) || null;
export const has = (sel, words) => () => ([...document.querySelectorAll(sel)]).find((e) => shown(e) && `${wordsOf(e)}|${e.getAttribute('aria-label') || ''}`.includes(words)) || null;
export const tile = (n) => () => {
    const all = ([...document.querySelectorAll('.ft-card')]).filter((e) => shown(e) && wordsOf(e.querySelector('.ft-card-nm') || e).startsWith(n));
    return all.find((e) => e.closest('.drawer.is-in')) || all[0] || null;
};
export const LVL = '.tk-lvl', PAY = '.ft-res', KEEP = '.ft-conc', PROF = '.prof';
export const SLOTS = '.tk-slots';
export const col = (n) => () => ([...document.querySelectorAll('.tk-slots .tk-slot')]).find((e) => shown(e) && wordsOf(e) === n) || null;
export const field = (k) => `.ft-field.is-${k}`;
export const COIN = '.ft-fcoin';
export const around = (f, sel) => () => { var _a; return ((_a = f()) === null || _a === void 0 ? void 0 : _a.closest(sel)) || null; };
const TOP = '.drawer-layer .drawer.is-in, .app-notice, .lv-layer, .r2-layer.is-open';
export const btnOf = (words) => () => {
    const all = ([...document.querySelectorAll('.go, .foot-b, .lnk, .edit-b, .more-b, .add-b, .app-notice .ft-card, .app-notice .pk-row')]).filter((e) => shown(e) && wordsOf(e).includes(words));
    return all.find((e) => e.closest('.r2-layer .r2-foot')) || all.find((e) => e.closest('.app-notice')) || all.find((e) => e.closest(TOP)) || all[0] || null;
};
export const half = (words) => has('.mode-sw-b', words);
export const row = (words) => has('.pk-row', words);
export const tab = (words) => has('.tab', words);
export const foot = (words) => has('.foot-b', words);
export const openOf = (id) => q(`.op-b[data-open="${id}"]`);
export const x = '.drawer.is-in .drawer-close';
export const heart = '.vit-hp';
export const now = '.ft-now';
export const text = (words, inSel = '.drawer.is-in, .sheet') => () => {
    for (const box of document.querySelectorAll(inSel)) {
        const all = ([...box.querySelectorAll('*')]).filter((e) => wordsOf(e).includes(words) && shown(e) && !e.closest('.learn'));
        const e = all[all.length - 1];
        if (e)
            return /^(B|SPAN|I|SMALL|BUTTON)$/.test(e.tagName) && e.parentElement && e.parentElement.getBoundingClientRect().height < 90 ? e.parentElement : e;
    }
    return null;
};
