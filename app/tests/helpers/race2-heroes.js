// Герой с умением расы: для проверок эффектов рас (вторая часть, порция 6.6) и для общей страницы показа.
import { raceHero } from './race-heroes.js';

/** Без меча и щита: на «Бою» стоит удар без оружия. */
const bare = [{ uid: 'w3', id: 'dagger', rdy: true }];
const fists = (/** @type {string} */ race, /** @type {any} */ picks = {}) => () => raceHero(race, { items: bare, picks });

/** Драконорождённый из сокровищницы Физбана: предок решает стихию, цвет чешуи, крыльев и металла. @param {'chromatic' | 'gem' | 'metallic'} kind @param {string} kin */
export const dragonkin = (kind, kin) => raceHero(`dragonborn-${kind}`, { picks: { [`${kind}-ancestry`]: [kin] } });
/** Шифтер: облик зависит от рода, у нового издания это выбор. @param {string} beast @param {boolean} [late] */
export const shifter = (beast, late) => (late ? raceHero('shifter-2022', { picks: { 'shifter-22-beast': [`${beast}-2022`] } }) : raceHero('shifter', { sub: beast }));
const shift = (/** @type {string} */ beast) => ({ [`${beast}-shifting`]: () => shifter(beast), [`${beast}-shifting-2022`]: () => shifter(beast, true) });
const kender = () => raceHero('kender'), hexblood = () => raceHero('hexblood'), dhampir = () => raceHero('dhampir', { state: { hp: { cur: 40, temp: 0 } } });

/** Имя дела → герой, у которого оно есть. @type {Record<string, () => any>} */
export const WHO = {
  horns: fists('minotaur'), 'goring-rush': () => raceHero('minotaur'), 'hammering-horns': () => raceHero('minotaur'),
  charge: () => raceHero('centaur'), 'charge-2022': () => raceHero('centaur-2022'), hooves: fists('centaur'),
  'leonin-claws': fists('leonin'), 'daunting-roar': () => raceHero('leonin'), ram: fists('satyr'), 'tortle-claws': fists('tortle'), 'shell-defense': () => raceHero('tortle'),
  shapechanger: () => raceHero('changeling'), 'shapechanger-2022': () => raceHero('changeling-2022'),
  ...shift('beasthide'), ...shift('longtooth'), ...shift('swiftstride'), ...shift('wildhunt'), 'swiftstride-step': () => shifter('swiftstride'), 'swiftstride-step-2022': () => shifter('swiftstride', true),
  'lucky-footwork': () => raceHero('harengon'), 'rabbit-hop': () => raceHero('harengon'),
  'vampiric-bite-drain': dhampir, 'vampiric-bite-power': dhampir, 'vampiric-bite-add': dhampir,
  'eerie-token': hexblood, 'eerie-token-word': hexblood, 'eerie-token-trance': hexblood,
  'knowledge-from-a-past-life': () => raceHero('reborn', { picks: { 'reborn-size': ['medium'] } }), fearless: kender, taunt: kender,
  'breath-weapon-chromatic': () => dragonkin('chromatic', 'red'), 'chromatic-warding': () => dragonkin('chromatic', 'red'),
  'breath-weapon-gem': () => dragonkin('gem', 'amethyst'), 'gem-flight': () => dragonkin('gem', 'amethyst'),
  'breath-weapon-metallic': () => dragonkin('metallic', 'gold'), 'metallic-breath-weapon': () => dragonkin('metallic', 'gold'), 'repulsion-breath': () => dragonkin('metallic', 'gold'),
};
