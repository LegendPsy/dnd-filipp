// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/skin.js
import { warmPics } from '../body/gl/pics.js';
export const SKINS = (['cut']);
export const CLASS_SKINS = (['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer', 'carnival']);
export const cleanLook = (v) => ((CLASS_SKINS).includes(v) ? String(v) : SKINS[0]);
let worn = SKINS[0];
const own = (v) => (v === SKINS[0] ? [] : [`lk-${v}`]);
export const coverClass = (v) => ['skin-cut', ...own(v)].join(' ');
export function skinClass() { return 'skin-on ' + coverClass(worn); }
export const lookNow = () => worn;
export async function loadSkins(names) {
    const all = ([...document.querySelectorAll('link[href*="/cut/skin.css"], link[data-skin]')]);
    const came = await Promise.all([...new Set(names)].filter((n) => n !== SKINS[0]).map((n) => {
        var _a;
        const l = all.find((x) => x.dataset.skin === n) || document.createElement('link');
        if (l.isConnected && l.dataset.ready)
            return true;
        const done = new Promise((ok) => { l.addEventListener('load', () => ok(true)); l.addEventListener('error', () => ok(false)); });
        if (!l.isConnected) {
            l.rel = 'stylesheet';
            l.href = new URL(`../${n}/skin.css`, ((_a = all[0]) === null || _a === void 0 ? void 0 : _a.href) || document.baseURI).href;
            l.dataset.skin = n;
            document.head.append(l);
        }
        return done.then((ok) => { if (ok)
            l.dataset.ready = '1';
        else
            l.remove(); return ok; });
    }));
    return came.every(Boolean);
}
let asked = 0;
export async function wearLook(look = '', must = false) {
    var _a;
    var _b;
    const next = cleanLook(look), turn = ++asked;
    if (next !== SKINS[0]) {
        const come = loadSkins([next]).then(async (ok) => await warmPics(coverClass(next)) && ok);
        const ok = await Promise.race([come, new Promise((r) => { setTimeout(r, 3000, true); })]);
        if (must && !ok && turn === asked)
            return false;
    }
    if (turn !== asked)
        return true;
    const off = own(worn), on = own(next);
    worn = next;
    for (const e of [document.documentElement, ...document.querySelectorAll('.skin-on')]) {
        e.classList.remove(...off);
        e.classList.add(...on);
    }
    const bar = (document.querySelector('meta[name="theme-color"]'));
    if (bar) {
        (_a = (_b = bar.dataset).own) !== null && _a !== void 0 ? _a : (_b.own = bar.content);
        bar.content = (next !== SKINS[0] && getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()) || bar.dataset.own;
    }
    return true;
}
const key = (id) => `app-dress:${id}`;
export function savedLook(id = '') {
    var _a;
    try {
        const v = JSON.parse(((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(key(id))) || 'null'), all = v && typeof v === 'object' ? [...new Set(Object.values(v))] : [v];
        return cleanLook(all.length === 1 ? all[0] : '');
    }
    catch (_b) {
        return SKINS[0];
    }
}
export function saveLook(id, look) {
    var _a, _b;
    try {
        if (cleanLook(look) === SKINS[0])
            (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.removeItem(key(id));
        else
            (_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.setItem(key(id), JSON.stringify(look));
    }
    catch (_c) { }
}
