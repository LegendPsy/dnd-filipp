// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/own.js
import { CANNON, STORED, cannonKind } from '../core/artificer.js';
import { itemName } from '../core/item-name.js';
import { CATCH, WEAR, shadeOf } from '../core/shades.js';
export const omens = (ctx) => { var _a, _b; return (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.dice) === null || _b === void 0 ? void 0 : _b.portent; };
function shadeGist(ctx) {
    const { at, now } = shadeOf(ctx.hero);
    return at ? (now === null || now === void 0 ? void 0 : now.n) || (at === 'worn' ? 'облик на вас' : 'поймана') : 'пока не поймана';
}
export function shadeName(ctx, id) {
    var _a;
    if (id !== CATCH && id !== WEAR)
        return '';
    const n = (_a = shadeOf(ctx.hero).now) === null || _a === void 0 ? void 0 : _a.n;
    return (id === WEAR ? 'Чужой облик' : 'Пойманная тень') + (n ? `: ${n}` : '');
}
const FACE = {
    'slot-to-points': { n: 'Чародейство', gist: () => 'обмен ячеек и единиц' },
    'portent-self': { n: 'Знамение', gist: (ctx) => (omens(ctx) || []).join(' и ') || 'чисел нет' },
    'infuse-item': { n: 'Вливания', gist: () => 'что вложено в вещи' },
    'experimental-elixir': { n: 'Эликсиры', gist: () => 'полка и друзья' },
    'arcane-armor': { n: 'Мистический доспех', gist: (ctx) => { var _a, _b; return (({ guardian: 'Страж', infiltrator: 'Лазутчик' })[(_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b['armor-model']] || 'модель не выбрана').toLowerCase(); } },
    'starry-form-archer': { n: 'Звёздная карта', gist: () => 'три созвездия' },
    'barbarian-wild-surge': { n: 'Всплеск дикости', gist: () => 'вместе с яростью' },
    'mantle-of-whispers-capture': { n: 'Чужая тень', gist: shadeGist },
};
export const isDoor = (id) => Object.hasOwn(FACE, id);
const INSIDE = { 'infuse-item': /^infuse-(?!item$)/, 'experimental-elixir': /^elixir-/ };
export function insideNow(ctx, id) {
    var _a, _b;
    const re = Object.hasOwn(INSIDE, id) ? INSIDE[id] : null;
    return re ? ((_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((y) => re.test(y.id) && y.src !== 'other').at(-1)) === null || _b === void 0 ? void 0 : _b.id) || '' : '';
}
export function ownTile(ctx, a) {
    const f = isDoor(a.id) ? FACE[a.id] : null;
    return f && { n: f.n, gist: f.gist(ctx), res: null, pay: [], also: [], more: [], race: undefined, spent: false };
}
const STORE = 'spell-storing-item';
export function storing(ctx) {
    var _a;
    if (!(ctx.sheet.feats || []).some((f) => f.id === STORE && !f.no))
        return null;
    const e = Object.entries((ctx.sheet.res || {})).find(([, r]) => { var _a; return ((_a = r.src) === null || _a === void 0 ? void 0 : _a.id) === STORE; });
    if (!e)
        return { id: '', res: '', r: { left: 0, max: 0 }, n: '' };
    const id = e[0].split('@')[0];
    return { id, res: e[0], r: e[1], n: ((_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || '' };
}
export const storeIt = (ctx) => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => { var _a, _b; return x.uid === ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.store) === null || _b === void 0 ? void 0 : _b.uid); }); };
export function storeName(ctx) {
    var _a, _b;
    const it = storeIt(ctx);
    return it ? itemName(ctx.rules, it) : ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.store) === null || _b === void 0 ? void 0 : _b.uid) === 'other' ? 'Вещь друга' : 'Хранящий предмет';
}
export function storeOnly(ctx, id) {
    const l = (ctx.sheet.spells || []).filter((x) => x.id === id);
    return l.length > 0 && l.every((x) => x.by === STORED);
}
export const isStoreRes = (r) => { var _a; return ((_a = r === null || r === void 0 ? void 0 : r.src) === null || _a === void 0 ? void 0 : _a.id) === STORE; };
export const storeFrom = (ctx) => { const n = storeName(ctx); return n[0].toLowerCase() + n.slice(1); };
export const isCannon = (s) => s.id === CANNON;
export function gunName(ctx, s) {
    var _a, _b, _c, _d, _e, _f;
    const k = cannonKind(s), same = (ctx.sheet.sum || []).filter((y) => isCannon(y) && cannonKind(y) === k);
    const n = ((_f = (_e = (_d = (_c = (_b = (_a = ctx.rules.creatures.get(CANNON)) === null || _a === void 0 ? void 0 : _a.choose) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.from) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.find((o) => o.id === k)) === null || _f === void 0 ? void 0 : _f.n) || s.n;
    return n + (same.length > 1 ? ` ${same.findIndex((y) => y.uid === s.uid) + 1}` : '');
}
