// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/feats/parts.js
import { ABILITY_NAMES } from '../../../engine/format/dict.js';
import { AB6 } from '../../2014/feats/parts.js';
export const STR_DEX = { any: [{ str: 13 }, { dex: 13 }] };
const AB = (ABILITY_NAMES);
const ARMOR = ({ light: 'лёгкими доспехами', medium: 'средними доспехами', heavy: 'тяжёлыми доспехами', shield: 'щитами' });
const orList = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} или ${list[list.length - 1]}`);
export function needLine(pre, need) {
    const out = [];
    if (!pre)
        return need ? `Требуется: ${need}.` : '';
    if (pre.lvl)
        out.push(`${pre.lvl} уровень`);
    if (pre.score)
        out.push(...Object.entries(pre.score).map(([a, v]) => `${AB[a]} ${v}`));
    if (pre.any)
        out.push(`${orList(pre.any.map((x) => AB[Object.keys(x)[0]]))} ${Object.values(pre.any[0])[0]}`);
    if (pre.prof)
        out.push(`владение ${pre.prof === 'weapon.martial' ? 'воинским оружием' : ARMOR[pre.prof.slice(6)]}`);
    if (pre.cast)
        out.push(pre.cast === 'class' ? 'умение класса накладывать заклинания' : 'умение накладывать заклинания');
    if (need)
        out.push(need);
    return out.length ? `Требуется: ${out.join(', ')}.` : '';
}
export function asiLine(asi) {
    var _a, _b;
    if (!asi)
        return '';
    if (asi.like)
        return `Характеристика заклинаний вашей метки +1 (не выше ${(_a = asi.max) !== null && _a !== void 0 ? _a : 20}).`;
    const who = asi.from.length === AB6.length ? 'Любая характеристика' : orList(asi.from.map((a) => AB[a]));
    return `${who} +1 (не выше ${(_b = asi.max) !== null && _b !== void 0 ? _b : 20}).`;
}
export function feat(head, cat, pre, { s, f, need, only, ...rest }) {
    const line = [needLine(pre, need), only].filter(Boolean).join(' ');
    return { ...head, cat, ...(pre && Object.keys(pre).length ? { pre } : {}), ...rest, text: { s, f: [line, asiLine(rest.asi), f].filter(Boolean).join('\n') } };
}
const head = (r, page) => ({ id: r.id, n: r.n, en: r.en, book: 'phb', page });
export const origin = (r, page, { n, en, srd, ...body }) => feat({ ...head(r, page), ...(n ? { n, en } : {}), ...(srd ? { srd } : {}) }, 'origin', undefined, body);
export const general = (r, base, page, pre, { n, en, srd, ...body }) => feat({ ...head(r, page), ...(n ? { n, en } : {}), ...(srd ? { srd } : {}) }, 'general', { ...(base === '2024' ? { lvl: 4 } : {}), ...pre }, body);
export const fresh = (id, n, en, book, page, pre, body) => feat({ id, n, en, book, page }, 'general', { lvl: 4, ...pre }, body);
export const freshOrigin = (id, n, en, book, page, body) => feat({ id, n, en, book, page }, 'origin', undefined, body);
export const boon = (id, n, en, book, page, body, from = AB6, pre = {}) => feat({ id, n, en, book, page }, 'epic', { lvl: 19, ...pre }, { asi: { from, n: 1, max: 30 }, ...body });
