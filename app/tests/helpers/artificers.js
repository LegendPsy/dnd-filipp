// Изобретатели всех специальностей: для проверок их эффектов и для страницы захода 3. Устройство героя: feature-heroes.js.
import { makerHero } from './feature-heroes.js';

const TOOLS = [{ uid: 'i4', id: 'smiths-tools' }, { uid: 'i5', id: 'alchemists-supplies' }, { uid: 'i6', id: 'thieves-tools' }];
const ARMED = [{ uid: 'i0', id: 'longsword', eq: 'main', rdy: true }, { uid: 'i1', id: 'shield', eq: 'shield' }, { uid: 'i2', id: 'half-plate', eq: 'armor' }, { uid: 'i3', id: 'dagger', rdy: true }];
const PLATE = [{ uid: 'i2', id: 'plate-armor', eq: 'armor' }, { uid: 'i3', id: 'dagger', rdy: true }];
/** С какого уровня вливание можно взять: раньше его в выборе просто нет. @type {Record<string, number>} */
const SINCE = { 'boots-of-the-winding-path': 6, 'radiant-weapon': 6, 'repulsion-shield': 6, 'resistant-armor': 6, 'spell-refueling-ring': 6, 'helm-of-awareness': 10, 'arcane-propulsion-armor': 14 };
const COMMON = ['enhanced-weapon', 'enhanced-defense', 'mind-sharpener', 'returning-weapon', 'armor-of-magical-strength', 'homunculus-servant', 'repulsion-shield', 'spell-refueling-ring', 'helm-of-awareness', 'resistant-armor', 'arcane-propulsion-armor'];
/** Что взято на 2, 6, 10 и 14 уровнях: нужное показу первым, дальше обычное. @param {string[]} inf @returns {string[]} */
function picks(inf) {
  const rest = [...new Set([...inf, ...COMMON])], out = /** @type {string[]} */ ([]);
  for (const [lvl, k] of [[2, 4], [6, 2], [10, 2], [14, 2], [18, 2]]) for (let i = 0; i < k; i++) {
    const at = rest.findIndex((x) => (SINCE[x] || 2) <= lvl);
    if (at >= 0) out.push(...rest.splice(at, 1));
  }
  return out;
}
/** В какую вещь легло вливание. @type {Record<string, any>} */
const AT = { 'radiant-weapon': { uid: 'i0', weapon: 'i0' }, 'enhanced-weapon': { uid: 'i0', weapon: 'i0' }, 'repulsion-shield': { uid: 'i1', self: true } };
/** Действует прямо сейчас. @param {string} id @param {any} [opts] */
export const on = (id, opts) => ({ id, src: 'act', left: 'disp', ...(opts ? { opts } : {}) });

/**
 * @param {string} sub специальность
 * @param {{n?: number, inf?: string[], model?: string, act?: any[], state?: any}} [o] n — уровень, inf — вливания (все уже лежат в вещах), model — модель доспеха (он надет и мистический), act — что ещё действует, state — что поменять в состоянии
 * @returns {any}
 */
export const artificerHero = (sub, { n = 15, inf = [], model = '', act = [], state = {} } = {}) => makerHero(n, sub, [...(model ? PLATE : ARMED), ...TOOLS], {
  hp: { cur: 60, temp: 0 }, ...(model ? { modes: { 'armor-model': model }, modesOpen: ['armor-model'] } : {}),
  act: [...(model ? [on('arcane-armor', { uid: 'i2' })] : []), ...inf.map((id) => on(`infuse-${id}`, AT[id] || { uid: 'i2', self: true })), ...act], ...state,
}, picks(inf));
