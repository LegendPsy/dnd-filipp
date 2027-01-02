// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/foes-lands.js
import { listWords } from './words.js';
import { LANGS } from '../format/dict.js';
import { markSvg } from './sign-art.js';
const LAND = {
    arctic: 'в тундре',
    coast: 'на побережье',
    desert: 'в пустыне',
    forest: 'в лесу',
    grassland: 'на лугах',
    mountain: 'в горах',
    swamp: 'на болоте',
    underdark: 'в Подземье',
};
export const landIn = (k) => LAND[k];
export const landGlyph = (k) => markSvg(`land-${k}`, 'ln');
const ENEMY = 'favored-enemy-', TERRAIN = 'favored-terrain-';
export const low = (s) => (s === 'Подземье' ? s : s[0].toLowerCase() + s.slice(1));
export function foesOf(sheet, hero) {
    var _a;
    const f = sheet.feats || [], by = (ch) => f.filter((x) => x.ch === ch);
    const e = by('favored-enemy-type'), t = by('favored-terrain');
    if (!e.length && !t.length)
        return null;
    const langs = ((((_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.lv) || []).flatMap((x) => { var _a; return ((_a = x.picks) === null || _a === void 0 ? void 0 : _a['favored-enemy-lang']) || []; }));
    const two = by('favored-enemy-humanoid').map((x, i) => (i ? low(x.n) : x.n));
    return {
        e: e.map((x, i) => {
            const k = x.id.slice(ENEMY.length), n = k === 'humanoids' && two.length ? listWords(two) : x.n;
            return { id: x.id, k: k === 'humanoids' ? 'humanoid' : k, n, lang: (LANGS)[langs[i]] || '' };
        }),
        t: t.map((x) => ({ id: x.id, k: x.id.slice(TERRAIN.length), n: x.n })),
    };
}
export const foesName = (x) => (!x.t.length ? 'Избранные враги' : !x.e.length ? 'Избранные земли' : 'Враги и земли');
export function askWords(sheet, words) {
    const x = words.length === 1 ? foesOf(sheet) : null;
    if (!x)
        return '';
    const or = (l) => listWords(l.map((y) => low(y.n)), 'или');
    if (words[0].includes('target:favored-enemy') && x.e.length)
        return `Это про вашего врага: ${or(x.e)}?`;
    if (words[0].includes('terrain:favored') && x.t.length)
        return `Связано с вашей местностью: ${or(x.t)}?`;
    return '';
}
const E_FEAT = 'ranger-favored-enemy', T_FEAT = 'ranger-explorer';
export function isFoeFeat(sheet, f) {
    const x = f.id === E_FEAT || f.id === T_FEAT ? foesOf(sheet) : null;
    return !!x && !!(f.id === E_FEAT ? x.e : x.t).length;
}
export function foeFeats(sheet, feats) {
    const own = feats.filter((f) => isFoeFeat(sheet, f)), x = own.length ? foesOf(sheet) : null;
    if (!x)
        return feats;
    return feats.filter((f) => !own.includes(f) || f === own[0]).map((f) => (f === own[0] ? { ...f, n: foesName(x) } : f));
}
