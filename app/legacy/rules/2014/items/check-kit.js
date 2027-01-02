// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/check-kit.js
export const DAWN = { n: 1, on: 'dawn' };
export const ONCE = { n: 1, on: 'never' };
export const ONE = [{ item: 1 }];
export const retribution = (act, id) => [
    act(id, 'Ответный удар: до 10 футов', 'action', 'вы ломаете посох: взрыв радиусом 30 футов. Урон силовым полем 8 × заряды, спасбросок Ловкости Сл 17, успех — половина. Потом бросьте урон остальным и проверьте себя: кнопка «Взрыв посоха: вы сами»', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '8 * charges', t: 'force' }] }),
    act(id, 'Взрыв посоха: 11–20 футов', 'free', 'тем, кто дальше 10 и не дальше 20 футов: 6 × заряды', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '6 * charges', t: 'force' }] }),
    act(id, 'Взрыв посоха: 21–30 футов', 'free', 'тем, кто дальше 20 и не дальше 30 футов: 4 × заряды', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '4 * charges', t: 'force' }] }),
    act(id, 'Взрыв посоха: вы сами', 'free', 'последним, когда урон остальным уже брошен. 01–50: вас уносит на случайный план, взрыв вас не задел. 51–100: вы не ушли и получаете 16 × заряды. Потом нажмите то, что выпало: посох исчезнет из сумки', { roll: '1d100', table: [[1, 50, 'вас уносит на случайный план, взрыв вас не задел'], [51, 100, 'вы не ушли: урон силовым полем 16 × заряды посоха, без спасброска']] }),
    act(id, 'Взрыв: вас унесло', 'free', 'выпало 01–50: вы на случайном плане, урона нет. Посох сломан и уходит из сумки', { pay: ONE, tgt: { self: 'only' } }),
    act(id, 'Взрыв: вы не ушли', 'free', 'выпало 51–100: урон силовым полем 16 × заряды посоха, без спасброска, и хиты уменьшатся сами. Посох сломан и уходит из сумки', { pay: ONE, tgt: { self: 'only' }, hurts: { d: '16 * charges', t: 'force' } }),
];
export function layer(mark = 'v') {
    const BOOK = {};
    const N = {};
    const put = (ids, c) => {
        for (const id of [ids].flat()) {
            const o = BOOK[id] || {};
            BOOK[id] = {
                ...o, ...c,
                ...(o.drop || c.drop ? { drop: [...(o.drop || []), ...(c.drop || [])] } : {}),
                ...(o.mods || c.mods ? { mods: [...(o.mods || []), ...(c.mods || [])] } : {}),
                ...(o.acts || c.acts ? { acts: [...(o.acts || []), ...(c.acts || [])] } : {}),
                ...(o.dropActs || c.dropActs ? { dropActs: [...(o.dropActs || []), ...(c.dropActs || [])] } : {}),
                ...(o.act || c.act ? { act: { ...(o.act || {}), ...(c.act || {}) } } : {}),
            };
        }
    };
    const act = (id, n, cost, note, more = {}) => {
        N[id] = (N[id] || 0) + 1;
        return { id: `${id}-${mark}${N[id]}`, n, cost, ...more, note };
    };
    const add = (ids, n, cost, note, more) => { for (const id of [ids].flat())
        put(id, { acts: [act(id, n, cost, note, more)] }); };
    const fix = (id, a, p) => { var _a, _b; return put(id, { act: { [`${id}-${a}`]: { ...(((_b = (_a = BOOK[id]) === null || _a === void 0 ? void 0 : _a.act) === null || _b === void 0 ? void 0 : _b[`${id}-${a}`]) || {}), ...p } } }); };
    const spend = (id, n, cost, note, more = {}) => put(id, { when: 'carried', acts: [act(id, n, cost, note, { pay: ONE, ...more })] });
    const shoot = (id, mods, note, acts, more = {}) => put(id, { dropActs: [`${id}-use`], acts: [{
                id: `${id}-use`, n: 'Выстрелить', cost: 'free', pay: ONE, note: `следующий выстрел — этим боеприпасом. ${note}`,
                eff: { dur: 'disp', ...(acts ? { acts } : { end: 'attack' }), mods }, ...more,
            }] });
    return { BOOK, put, act, add, fix, spend, shoot };
}
