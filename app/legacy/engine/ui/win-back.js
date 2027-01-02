// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/win-back.js
const WINDOWS = [
    { sel: '.learn', off: ['.learn-x'] },
    { sel: '.card-hint:not(.is-out)', off: (w) => w.dispatchEvent(new Event('away')) },
    { sel: '.app-notice:not(.is-off)', off: ['.ask-no', '.r2-quit-stay', '.ask-yes:only-child'] },
    { sel: '.r2-quit:not([hidden])', off: ['.r2-quit-stay'] },
    { sel: '.r2-layer:not([hidden]):not(.is-leaving)', off: ['.tray-zone .up-line', '.r2-x', '.r2-done'], n: () => 5 },
    { sel: '.drawer-layer:not([hidden]) > .drawer:not(.is-out)', off: ['.drawer-up', '.drawer-close'], n: (w) => { var _a, _b; return 1 + ((_b = (_a = w.parentElement) === null || _a === void 0 ? void 0 : _a.querySelectorAll(':scope > .is-behind').length) !== null && _b !== void 0 ? _b : 0); } },
    { sel: '.lv-layer.is-open', off: ['.lv-x', '.lv-back'], n: (w) => (w.querySelector('.lv-x') ? 1 : 5) },
    { sel: '.side-layer.is-open:not(.is-docked)', off: ['.side-dim'] },
    { sel: '.mg-layer.is-open:not(.is-docked)', off: ['.mg-dim'] },
    { sel: '.party-layer.is-open', off: ['.party-dim'] },
];
const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
const opened = (root) => WINDOWS.flatMap((win) => ([...root.querySelectorAll(win.sel)]).filter(seen).reverse().map((el) => ({ win, el })));
export function closeTop(root = document) {
    var _a;
    const [t] = opened(root);
    if (!t)
        return false;
    const { off } = t.win;
    if (typeof off === 'function')
        off(t.el);
    else
        (_a = (off.flatMap((s) => [...t.el.querySelectorAll(s)]).find(seen))) === null || _a === void 0 ? void 0 : _a.click();
    return true;
}
const depth = () => { var _a; return Number((_a = history.state) === null || _a === void 0 ? void 0 : _a.win) || 0; };
export function mountWinBack() {
    let at = depth();
    let ahead = false;
    const need = () => opened(document).reduce((n, { win, el }) => { var _a, _b; return n + ((_b = (_a = win.n) === null || _a === void 0 ? void 0 : _a.call(win, el)) !== null && _b !== void 0 ? _b : 1); }, 0);
    const push = () => { history.pushState({ ...history.state, win: ++at }, ''); ahead = false; };
    const arm = () => {
        if (ahead)
            push();
        for (let n = need(); at < n;)
            push();
    };
    let timers = [];
    const soon = () => {
        for (const t of timers)
            clearTimeout(t);
        timers = [60, 300, 900, 2500].map((ms) => setTimeout(arm, ms));
    };
    for (const t of ['click', 'pointerup', 'keyup'])
        addEventListener(t, (e) => { if (e.isTrusted)
            soon(); }, true);
    addEventListener('popstate', () => {
        const from = at;
        at = depth();
        if (at >= from)
            return;
        ahead = true;
        for (const t of timers)
            clearTimeout(t);
        if (closeTop())
            return;
        const left = at;
        history.go(-(left + 1));
        if (left)
            setTimeout(() => { if (at === left)
                history.go(-left); }, 400);
    });
    addEventListener('pageshow', () => { at = depth(); });
}
export function toBase() {
    const n = depth();
    if (!n)
        return Promise.resolve();
    return new Promise((ok) => {
        const done = (e) => { e.stopImmediatePropagation(); removeEventListener('popstate', done, true); ok(); };
        addEventListener('popstate', done, true);
        history.go(-n);
        setTimeout(() => { removeEventListener('popstate', done, true); ok(); }, 1000);
    });
}
