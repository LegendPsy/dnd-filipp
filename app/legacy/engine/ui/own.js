// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/own.js
export const omens = (ctx) => { var _a, _b; return (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.dice) === null || _b === void 0 ? void 0 : _b.portent; };
const FACE = {
    'slot-to-points': { n: 'Чародейство', gist: () => 'обмен ячеек и единиц' },
    'portent-self': { n: 'Знамение', gist: (ctx) => (omens(ctx) || []).join(' и ') || 'чисел нет' },
};
export const isDoor = (id) => Object.hasOwn(FACE, id);
export function ownTile(ctx, a) {
    const f = isDoor(a.id) ? FACE[a.id] : null;
    return f && { n: f.n, gist: f.gist(ctx), res: null, pay: [], also: [], more: [], race: undefined, spent: false };
}
