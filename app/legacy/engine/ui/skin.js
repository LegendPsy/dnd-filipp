// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/skin.js
import { warmPics } from '../body/gl/pics.js';
export const SKINS = (['cut']);
export const CLASS_SKINS = (['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer', 'carnival']);
export const WHOLE_SKINS = (['carnival']);
export const LOOK_PARTS = (['shield', 'heart', 'tiles', 'sheet', 'metal', 'grain', 'sign', 'title', 'num', 'slot', 'main']);
const clean = (v) => ((CLASS_SKINS).includes(v) ? String(v) : SKINS[0]);
export const wholeLook = (name = '') => (Object.fromEntries(LOOK_PARTS.map((p) => [p, clean(name)])));
export function cleanLook(v) {
    const look = (Object.fromEntries(LOOK_PARTS.map((p) => [p, clean(v === null || v === void 0 ? void 0 : v[p])])));
    if (!wholeOf(look))
        for (const p of LOOK_PARTS)
            if (WHOLE_SKINS.includes(look[p]))
                look[p] = SKINS[0];
    return look;
}
export const wholeOf = (look) => (LOOK_PARTS.every((p) => look[p] === look.shield) ? look.shield : '');
let worn = wholeLook();
const partClasses = (look) => LOOK_PARTS.filter((p) => look[p] !== SKINS[0]).map((p) => `lk-${p}-${look[p]}`);
export const coverClass = (look) => ['skin-cut', ...partClasses(look)].join(' ');
export function skinClass() { return 'skin-on ' + coverClass(worn); }
export const lookNow = () => ({ ...worn });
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
export async function wearLook(look, must = false) {
    var _a;
    var _b;
    const next = cleanLook(look), turn = ++asked, names = Object.values(next);
    if (names.some((n) => n !== SKINS[0])) {
        const come = loadSkins(names).then(async (ok) => await warmPics(coverClass(next)) && ok);
        const ok = await Promise.race([come, new Promise((r) => { setTimeout(r, 3000, true); })]);
        if (must && !ok && turn === asked)
            return false;
    }
    if (turn !== asked)
        return true;
    const off = partClasses(worn), on = partClasses(next);
    worn = next;
    for (const e of [document.documentElement, ...document.querySelectorAll('.skin-on')]) {
        e.classList.remove(...off);
        e.classList.add(...on);
    }
    const bar = (document.querySelector('meta[name="theme-color"]'));
    if (bar) {
        (_a = (_b = bar.dataset).own) !== null && _a !== void 0 ? _a : (_b.own = bar.content);
        bar.content = (next.sheet !== SKINS[0] && getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()) || bar.dataset.own;
    }
    return true;
}
export const wearSkin = (name = '') => wearLook(wholeLook(name));
const key = (id) => `app-dress:${id}`;
export function savedLook(id = '') {
    var _a;
    try {
        return cleanLook(JSON.parse(((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(key(id))) || 'null'));
    }
    catch (_b) {
        return wholeLook();
    }
}
export function saveLook(id, look) {
    var _a, _b;
    try {
        if (wholeOf(look) === SKINS[0])
            (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.removeItem(key(id));
        else
            (_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.setItem(key(id), JSON.stringify(look));
    }
    catch (_c) { }
}
