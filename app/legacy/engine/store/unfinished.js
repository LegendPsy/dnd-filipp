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
    return mark(j.hero) === mark(base) ? 0 : -1;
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
            if (back < 0) {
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
            var _a;
            try {
                const x = JSON.parse(kv.getItem(key) || 'null');
                const at = j.past.length - ((_a = x === null || x === void 0 ? void 0 : x.back) !== null && _a !== void 0 ? _a : 0), from = (x === null || x === void 0 ? void 0 : x.back) === 0 ? j.hero : j.past[at];
                if (!x || !(x.back >= 0) || !from || x.mark !== mark(j.hero)) {
                    clear();
                    return null;
                }
                const num = x.back ? numsOf(j)[at] : j.num;
                const log = (j.hero.log || []).filter((e) => !x.rolls.includes(e.id));
                return { ...x, base: { hero: { ...structuredClone(from), log }, past: j.past.slice(0, at), ...(num ? { num, nums: numsOf(j).slice(0, at) } : {}) } };
            }
            catch (_b) {
                clear();
                return null;
            }
        },
    };
}
