// Герои для остальных заклинаний 1 круга: следопыт, паладин, волшебник и жрица, у которых это заклинание есть. Берут их и проверка части, и страница показа.
import { PALADIN } from '../../stand/sheet/companions.js';
import { channelHero, markHero, wardHero } from './feature-heroes.js';

/** @param {any} h @param {string} cls @param {string} id @param {boolean} [book] есть книга заклинаний */
const with1 = (h, cls, id, book) => { h.state = { ...h.state, hp: { ...h.state?.hp }, slots: undefined, conc: undefined, prep: { ...h.state?.prep, [cls]: [id, ...(h.state?.prep?.[cls] || []).filter((/** @type {string} */ x) => x !== id)] }, ...(book ? { book: { ...h.state?.book, [cls]: [id, ...(h.state?.book?.[cls] || [])] } } : {}) }; return h; };
export const mage = (/** @type {string} */ id) => () => with1(structuredClone(wardHero()), 'wizard', id, true);
export const priest = (/** @type {string} */ id) => () => with1(structuredClone(channelHero()), 'cleric', id);
export const paladin = (/** @type {string} */ id) => () => with1({ ...structuredClone(/** @type {any} */ (PALADIN)), id: 'f-oath', bag: { items: [{ uid: 'o1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'o2', id: 'shield', eq: 'shield' }] } }, 'paladin', id);
export const ranger = (/** @type {string} */ id) => () => { const h = structuredClone(markHero()); h.build.lv[1].picks = { ...h.build.lv[1].picks, 'ranger-spells': [id, 'cure-wounds'] }; return h; };
