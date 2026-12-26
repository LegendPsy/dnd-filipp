// Учебная партия: друзья, казна и запасы живут только внутри урока, настоящий сервер не трогаем.
import { makeParty } from '../../store/party.js';
import { fakePartyServer } from './party-fake.js';

const ME = 'e'.repeat(32);
const ago = (/** @type {number} */ m) => new Date(Date.now() - m * 60000).toISOString();
const FULL = () => ({
  code: 'K7M4PX', name: 'Учебная партия',
  money: { gp: 40, sp: 12 },
  stock: [{ k: 'potion-of-healing', id: 'potion-of-healing', name: 'Зелье лечения', n: 2 }, { k: 'torch', id: 'torch', name: 'Факел', n: 5 }],
  // Ивеля открыла только «Бой», Брун ещё и вещи: каждый решает сам
  members: [
    { hero: 'a'.repeat(32), card: { n: 'Ивеля', cls: 'Друид 5', race: 'Эльф', lvl: 5, hp: [21, 38, 0], cond: ['Отравленный'], conc: 'Лунный луч' }, at: ago(1) },
    { hero: ME, card: { n: 'Пробный герой' } },
    { hero: 'b'.repeat(32), card: { n: 'Брун', cls: 'Жрец 5', race: 'Дварф', lvl: 5, hp: [44, 44, 0], ac: 18, hands: ['Булава', 'Щит'], money: { gp: 31 } }, at: ago(3) },
  ],
  log: [{ who: 'Брун', what: 'партия нашла: Зелье лечения', at: ago(12) }],
});
/** @param {string} kind none — партии ещё нет; full — трое друзей */
export function trialParty(kind) {
  const kept = new Map();
  const kv = { getItem: (/** @type {string} */ k) => kept.get(k) ?? null, setItem: (/** @type {string} */ k, /** @type {string} */ v) => { kept.set(k, v); }, removeItem: (/** @type {string} */ k) => { kept.delete(k); } };
  const server = fakePartyServer({ heroes: [ME], seed: kind === 'full' ? FULL() : undefined });
  return { api: makeParty({ rpc: server.rpc }), hero: ME, readonly: false, kv };
}
/** Сохранение для урока о переносе: показать блок, но никуда ничего не отправлять. @returns {import('../tabs/top.js').SaveInfo} */
export const trialSave = () => ({ id: ME, link: () => `${location.origin}${location.pathname}?h=${ME}`, status: () => ({ phone: true, server: 'same' }), flush: async () => {} });
