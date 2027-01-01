// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/foes-lands.js
import { listWords } from './words.js';
import { LANGS } from '../format/dict.js';
import { artAttr } from './sign-art.js';
const LAND = {
    arctic: ['в тундре', '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/>'],
    coast: ['на побережье', '<path d="M2 9c3 0 3-2.500 6-2.500S11 9 14 9s3-2.500 6-2.500M2 14c3 0 3-2.500 6-2.500s3 2.500 6 2.500 3-2.500 6-2.500M2 19c3 0 3-2.500 6-2.500s3 2.500 6 2.500 3-2.500 6-2.500"/>'],
    desert: ['в пустыне', '<path d="M12 22V4M12 15H7V9M12 12h5V7M3 22h18"/>'],
    forest: ['в лесу', '<path d="M12 2l5 7h-3l5 7H5l5-7H7zM12 16v6"/>'],
    grassland: ['на лугах', '<path d="M5 21c0-6-1-9-3-12M9 21c0-8 0-12 1-17M13 21c0-7 2-11 5-14M17 21c0-4 1-7 4-9M2 21h20"/>'],
    mountain: ['в горах', '<path d="M2 20L9 6l4 7 2.500-4L22 20zM7 10l2 2 2-2"/>'],
    swamp: ['на болоте', '<path d="M7 17V5M12 17V3M17 17V7M2 17h20M5 21h14"/><path d="M7 5v4M12 3v5M17 7v4" stroke-width="4"/>'],
    underdark: ['в Подземье', '<path d="M2 21V12C2 6 7 3 12 3s10 3 10 9v9M8 4v6l1.500-3M14 3.500V11l2-5M8 21v-4a4 4 0 0 1 8 0v4"/>'],
};
export const landIn = (k) => LAND[k][0];
export const landGlyph = (k) => `<svg${artAttr(`land-${k}`)} class="ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LAND[k][1]}</svg>`;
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
