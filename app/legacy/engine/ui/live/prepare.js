// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/prepare.js
import { can } from './kit.js';
import { warmGlass } from './glass.js';
import { ahead } from './lens.js';
import { LOOKS } from './looks-of.js';
import { HEAT, puffs, beam, warmPuffs } from '../roll-fx/tex.js';
import { WARM_DRAGON } from './star-dragon.js';
const START = 900, STEP = 70;
const HANDS = 350;
export function wordsOf(...from) {
    const out = new Set(), seen = new Set();
    const walk = (x) => {
        if (typeof x === 'string') {
            if (x.length < 60)
                out.add(x);
            return;
        }
        if (!x || typeof x !== 'object' || seen.has(x))
            return;
        seen.add(x);
        if (x instanceof Set) {
            x.forEach(walk);
            return;
        }
        if (x instanceof Map) {
            x.forEach((v, k) => { walk(k); walk(v); });
            return;
        }
        for (const k in x)
            if (k !== 'log') {
                out.add(k);
                walk(x[k]);
            }
    };
    from.forEach(walk);
    return out;
}
export const looksFor = (words) => LOOKS.filter(([, ids]) => ids === '*' || ids.split(' ').some((id) => words.has(id))).map(([src]) => src);
export function mountPrepare(app, free) {
    if (!can())
        return () => { };
    const had = new Set();
    const jobs = [warmGlass];
    let timer = 0, hands = 0, held = false, common = false, dragon = false, begun = false;
    let who = [null, null];
    let known = null;
    const touch = (on) => () => { held = on; hands = performance.now(); };
    for (const [e, on] of ([['pointerdown', true], ['pointerup', false], ['pointercancel', false]]))
        app.addEventListener(e, touch(on), { capture: true, passive: true });
    const calm = () => document.visibilityState === 'visible' && !held && performance.now() - hands > HANDS && free() && !app.dataset.live && !document.querySelector('.live-fx');
    const list = () => {
        const words = wordsOf(...who);
        if (!dragon && [...words].some((x) => /dragon|draconic|drake/.test(x))) {
            dragon = true;
            jobs.push(...WARM_DRAGON);
        }
        for (const src of looksFor(words))
            if (!had.has(src)) {
                had.add(src);
                jobs.push(ahead(src));
            }
        if (!common) {
            common = true;
            jobs.push(warmPuffs);
            for (const m of Object.keys(HEAT))
                jobs.push(() => puffs(m), () => beam(m));
        }
    };
    const step = () => {
        var _a;
        timer = 0;
        if (!app.isConnected)
            return;
        if (!calm()) {
            rest(HANDS);
            return;
        }
        if (known !== who[0]) {
            known = who[0];
            list();
        }
        else if (((_a = jobs[0]) === null || _a === void 0 ? void 0 : _a.call(jobs)) !== true)
            jobs.shift();
        if (jobs.length || known !== who[0])
            rest(STEP);
    };
    const rest = (ms) => { if (!timer)
        timer = window.setTimeout(step, ms); };
    return (hero, sheet) => { who = [hero, sheet]; rest(begun ? HANDS : START); begun = true; };
}
