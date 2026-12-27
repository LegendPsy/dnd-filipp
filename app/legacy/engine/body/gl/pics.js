// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/pics.js
const pics = new Map();
export const urlOf = (css) => { var _a; return ((_a = css.match(/^url\((["']?)(.*)\1\)$/s)) === null || _a === void 0 ? void 0 : _a[2]) || ''; };
export function picOf(url) {
    let i = pics.get(url);
    if (!i) {
        i = new Image();
        i.addEventListener('error', () => pics.delete(url), { once: true });
        i.src = url;
        pics.set(url, i);
    }
    return i.complete && i.naturalWidth ? i : null;
}
export async function warmPics(cls = `skin-cut ${document.documentElement.className}`) {
    var _a;
    const probe = document.createElement('i');
    probe.className = cls;
    const base = (_a = (document.querySelector('link[href*="engine/ui/cover.css"]'))) === null || _a === void 0 ? void 0 : _a.href;
    if (!base)
        return true;
    const all = new Set();
    const fonts = new Set();
    for (const s of document.styleSheets) {
        if (!/\/skins\/[^/]+\/skin\.css/.test(s.href || ''))
            continue;
        for (const r of s.cssRules) {
            if (!(r instanceof CSSStyleRule) || !probe.matches(r.selectorText))
                continue;
            for (const m of r.cssText.matchAll(/url\((["']?)(\.\.\/\.\.\/skins\/[^"')]+)\1\)/g))
                all.add(new URL(m[2], base).href);
            for (const m of r.cssText.matchAll(/--f-[a-z-]+:\s*(["'])(.+?)\1/g))
                fonts.add(m[2]);
        }
    }
    const come = [...all].map((u) => { var _a, _b; picOf(u); return (_b = (_a = pics.get(u)) === null || _a === void 0 ? void 0 : _a.decode().then(() => true, () => false)) !== null && _b !== void 0 ? _b : true; });
    const faces = [...document.fonts].filter((f) => fonts.has(f.family.replace(/^["']|["']$/g, ''))).map((f) => f.load().then(() => true, () => false));
    return (await Promise.all([...come, ...faces])).every(Boolean);
}
