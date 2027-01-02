// Помощники слоёв последней сверки вещей (check-gear.js, check-adv.js): одинаковые «дописать», «новая кнопка»,
// «поправить кнопку», «боеприпас». Поля записи описаны в начале check-dmg.js, склейка — withCheck в index.js.

/** @typedef {import('./check-dmg.js').Check} Check */

/** Раз в день, до рассвета (продолжительный отдых). */
export const DAWN = { n: 1, on: 'dawn' };

/** Один раз за всё время вещи. */
export const ONCE = { n: 1, on: 'never' };

/** Цена: одна штука вещи. */
export const ONE = [{ item: 1 }];

/** Ответный удар: посох ломают, взрыв тем сильнее, чем больше зарядов. @param {(id: string, n: string, cost: string, note: string, more?: any) => any} act @param {string} id */
export const retribution = (act, id) => [
  act(id, 'Ответный удар: до 10 футов', 'action', 'вы ломаете посох: взрыв радиусом 30 футов. Урон силовым полем 8 × заряды, спасбросок Ловкости Сл 17, успех — половина. Потом бросьте урон остальным и проверьте себя: кнопка «Взрыв посоха: вы сами»', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '8 * charges', t: 'force' }] }),
  act(id, 'Взрыв посоха: 11–20 футов', 'free', 'тем, кто дальше 10 и не дальше 20 футов: 6 × заряды', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '6 * charges', t: 'force' }] }),
  act(id, 'Взрыв посоха: 21–30 футов', 'free', 'тем, кто дальше 20 и не дальше 30 футов: 4 × заряды', { save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '4 * charges', t: 'force' }] }),
  // сначала урон всем вокруг и только потом эти кнопки: посоха после них в сумке уже нет
  act(id, 'Взрыв посоха: вы сами', 'free', 'последним, когда урон остальным уже брошен. 01–50: вас уносит на случайный план, взрыв вас не задел. 51–100: вы не ушли и получаете 16 × заряды. Потом нажмите то, что выпало: посох исчезнет из сумки', { roll: '1d100', table: [[1, 50, 'вас уносит на случайный план, взрыв вас не задел'], [51, 100, 'вы не ушли: урон силовым полем 16 × заряды посоха, без спасброска']] }),
  act(id, 'Взрыв: вас унесло', 'free', 'выпало 01–50: вы на случайном плане, урона нет. Посох сломан и уходит из сумки', { pay: ONE, tgt: { self: 'only' } }),
  act(id, 'Взрыв: вы не ушли', 'free', 'выпало 51–100: урон силовым полем 16 × заряды посоха, без спасброска, и хиты уменьшатся сами. Посох сломан и уходит из сумки', { pay: ONE, tgt: { self: 'only' }, hurts: { d: '16 * charges', t: 'force' } }),
];

/** Новый слой: сам список поправок и помощники, которые его наполняют. mark — буква id новых кнопок: у каждого слоя своя. @param {string} [mark] */
export function layer(mark = 'v') {
  /** @type {Record<string, Check>} */
  const BOOK = {};
  /** Счётчик id новых кнопок. @type {Record<string, number>} */
  const N = {};

  /** Дописать к вещи. @param {string|string[]} ids @param {Check} c */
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

  /** Новая кнопка вещи. @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more] */
  const act = (id, n, cost, note, more = {}) => {
    N[id] = (N[id] || 0) + 1;
    return { id: `${id}-${mark}${N[id]}`, n, cost, ...more, note };
  };

  /** Новая кнопка сразу у вещи. @param {string|string[]} ids @param {string} n @param {string} cost @param {string} note @param {any} [more] */
  const add = (ids, n, cost, note, more) => { for (const id of [ids].flat()) put(id, { acts: [act(id, n, cost, note, more)] }); };

  /** Поправка готовой кнопки. @param {string} id @param {string} a хвост id кнопки @param {any} p */
  const fix = (id, a, p) => put(id, { act: { [`${id}-${a}`]: { ...(BOOK[id]?.act?.[`${id}-${a}`] || {}), ...p } } });

  /** Кнопка расходника: тратит штуку. @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more] */
  const spend = (id, n, cost, note, more = {}) => put(id, { when: 'carried', acts: [act(id, n, cost, note, { pay: ONE, ...more })] });

  /** Боеприпас: взяли к выстрелу, прибавки действуют на него, штука тратится. @param {string} id @param {any[]} mods @param {string} note @param {any[]} [acts] @param {any} [more] */
  const shoot = (id, mods, note, acts, more = {}) => put(id, { dropActs: [`${id}-use`], acts: [{
    id: `${id}-use`, n: 'Выстрелить', cost: 'free', pay: ONE, note: `следующий выстрел — этим боеприпасом. ${note}`,
    eff: { dur: 'disp', ...(acts ? { acts } : { end: 'attack' }), mods }, ...more,
  }] });

  return { BOOK, put, act, add, fix, spend, shoot };
}
