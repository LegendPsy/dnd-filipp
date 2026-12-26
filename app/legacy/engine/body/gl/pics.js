// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/pics.js
const pics = new Map();
export const urlOf = (css) => { var _a; return ((_a = css.match(/^url\((["']?)(.*)\1\)$/s)) === null || _a === void 0 ? void 0 : _a[2]) || ''; };
export function picOf(url) {
    let i = pics.get(url);
    if (!i) {
        i = new Image();
        i.src = url;
        pics.set(url, i);
    }
    return i.complete && i.naturalWidth ? i : null;
}
export function warmPics() {
    var _a, _b;
    const skin = document.documentElement.dataset.skin;
    const base = (_a = (document.querySelector('link[href*="engine/ui/cover.css"]'))) === null || _a === void 0 ? void 0 : _a.href;
    if (!skin || !base)
        return;
    for (const s of document.styleSheets) {
        if (!((_b = s.href) === null || _b === void 0 ? void 0 : _b.includes(`/skins/${skin}/skin.css`)))
            continue;
        for (const r of s.cssRules)
            for (const m of r.cssText.matchAll(/url\((["']?)(\.\.\/[^"')]+)\1\)/g))
                picOf(new URL(m[2], base).href);
    }
}
