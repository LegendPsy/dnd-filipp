// Герои для окон своих умений: паладин (наложение рук), жрица (божественный канал), колдунья (сосуд гения), следопыт (метка).
import { PALADIN } from '../../stand/sheet/companions.js';

/** @param {string} cls @param {number} n @param {string} sub @param {number} at на каком уровне подкласс @returns {any[]} */
const lv = (cls, n, sub, at) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at ? { sub } : {}), picks: {} }));
const base = { fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } } };
/** @param {string} id @param {string} name @param {number[]} s @param {any[]} levels @param {any} state @param {any[]} items @returns {any} */
const hero = (id, name, s, levels, state, items) => ({
  ...base, id, who: { name },
  build: { gen: 'array', base: { str: s[0], dex: s[1], con: s[2], int: s[3], wis: s[4], cha: s[5] }, race: 'human', bg: 'acolyte', picks: {}, lv: levels },
  state, bag: { items },
});

/** Паладин: ранен, отравлен дважды, испуган. @returns {any} */
export function handsHero() {
  const h = structuredClone(/** @type {any} */ (PALADIN));
  h.id = 'f-hands';
  h.state = { ...h.state, sum: [], hp: { cur: 27, temp: 0 }, cond: [{ id: 'poisoned', by: 'укус паука' }, { id: 'poisoned', by: 'дротик' }, { id: 'frightened' }] };
  return h;
}
export const channelHero = () => hero('f-channel', 'Жрица', [14, 10, 13, 8, 15, 12], lv('cleric', 6, 'life-domain', 0),
  { hp: { cur: 31, temp: 0 }, slots: { used: { 1: 2, 2: 1 } }, prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'shield-of-faith', 'aid'] } },
  [{ uid: 'c1', id: 'mace', eq: 'main', rdy: true }, { uid: 'c2', id: 'shield', eq: 'shield' }]);
export const vesselHero = (n = 10) => hero('f-vessel', 'Колдунья', [8, 14, 13, 10, 12, 15], lv('warlock', n, 'genie', 0).map((x, i) => (i ? x : { ...x, picks: { 'genie-kind': 'genie-efreeti' } })),
  { hp: { cur: 40, temp: 0 } }, [{ uid: 'g1', id: 'dagger', eq: 'main', rdy: true }]);
export const markHero = () => hero('f-mark', 'Следопыт', [12, 15, 13, 10, 14, 8], lv('ranger', 7, 'monster-slayer', 2).map((x, i) => (i === 1 ? { ...x, picks: { 'ranger-spells': ['hunters-mark', 'cure-wounds'] } } : x)),
  { hp: { cur: 52, temp: 0 } }, [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r2', id: 'shortsword', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }]);
