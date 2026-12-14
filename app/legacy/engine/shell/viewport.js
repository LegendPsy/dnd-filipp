// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/viewport.js
export function keepFullHeight(root, win = globalThis.window) {
    var _a, _b, _c;
    const nav = (win.navigator);
    const standalone = !!((nav === null || nav === void 0 ? void 0 : nav.standalone) || ((_b = (_a = win.matchMedia) === null || _a === void 0 ? void 0 : _a.call(win, '(display-mode: standalone)')) === null || _b === void 0 ? void 0 : _b.matches));
    const full = () => {
        var _a, _b;
        const a = ((_a = win.screen) === null || _a === void 0 ? void 0 : _a.width) || 0, b = ((_b = win.screen) === null || _b === void 0 ? void 0 : _b.height) || 0;
        return win.innerWidth <= win.innerHeight ? Math.max(a, b) : Math.min(a, b);
    };
    let max = win.innerHeight;
    const typing = () => {
        var _a;
        const a = (_a = win.document) === null || _a === void 0 ? void 0 : _a.activeElement;
        return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable);
    };
    function check() {
        var _a, _b, _c;
        if (!standalone || typing())
            return false;
        max = Math.max(max, win.innerHeight);
        const want = Math.max(max, full());
        if (win.scrollY || ((_b = (_a = win.document) === null || _a === void 0 ? void 0 : _a.scrollingElement) === null || _b === void 0 ? void 0 : _b.scrollTop))
            (_c = win.scrollTo) === null || _c === void 0 ? void 0 : _c.call(win, 0, 0);
        if (want - win.innerHeight <= 4)
            return false;
        const keep = [...root.querySelectorAll('*')].filter((e) => e.scrollTop).map((e) => ([e, e.scrollTop]));
        root.style.display = 'none';
        void root.offsetHeight;
        root.style.display = '';
        void root.offsetHeight;
        for (const [e, t] of keep)
            e.scrollTop = t;
        return true;
    }
    if (standalone) {
        const later = () => win.setTimeout(check, 140);
        win.addEventListener('focusout', later);
        win.addEventListener('pageshow', later);
        win.addEventListener('resize', () => { if (!typing())
            max = Math.max(max, win.innerHeight); });
        (_c = win.document) === null || _c === void 0 ? void 0 : _c.addEventListener('visibilitychange', later);
        later();
    }
    return { check };
}
