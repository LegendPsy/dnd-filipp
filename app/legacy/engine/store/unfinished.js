// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/unfinished.js
import { KEY } from './local.js';
import { numsOf } from '../core/journal.js';
function mark(hero) {
    const s = JSON.stringify([hero.state, hero.bag, hero.build]);
    let h = 5381;
    for (let i = 0; i < s.length; i++)
        h = (h * 33 ^ s.charCodeAt(i)) | 0;
    return `${s.length}:${h}`;
}
function backTo(j, base) {
    for (let i = j.past.length - 1; i >= 0; i--) {
        const p = j.past[i];
        if (p.state === base.state && p.bag === base.bag && p.build === base.build)
            return j.past.length - i;
    }
    return 0;
}
export function makeUnfinished(kv, id) {
    const key = KEY.use(id);
    let has = true;
    const clear = () => {
        if (!has)
            return;
        has = false;
        try {
            kv.removeItem(key);
        }
        catch (_a) { }
    };
    return {
        clear,
        note(j, base, left) {
            const back = backTo(j, base);
            if (!back) {
                clear();
                return;
            }
            has = true;
            try {
                kv.setItem(key, JSON.stringify({ ...left, back, mark: mark(j.hero) }));
            }
            catch (_a) {
                clear();
            }
        },
        read(j) {
            try {
                const x = JSON.parse(kv.getItem(key) || 'null');
                const at = j.past.length - (x === null || x === void 0 ? void 0 : x.back);
                if (!x || !(x.back > 0) || !j.past[at] || x.mark !== mark(j.hero)) {
                    clear();
                    return null;
                }
                const num = numsOf(j)[at];
                const log = (j.hero.log || []).filter((e) => !x.rolls.includes(e.id));
                return { ...x, base: { hero: { ...structuredClone(j.past[at]), log }, past: [], ...(num ? { num, nums: [] } : {}) } };
            }
            catch (_a) {
                clear();
                return null;
            }
        },
    };
}
