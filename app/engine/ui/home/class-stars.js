// СОЗВЕЗДИЕ КЛАССА: чей знак стоит над долиной и что он делает, пока на него смотрят.
// Знаки те же, что у зверей на листе (live/star-sign.js): Алексей одобрил их 2026-12-27 («это прям очень круто»).
// act(u) — поза через u мс после начала; ms — сколько длится. Движения редкие и неспешные: это звёзды, а не мультфильм.
import { hold, hump } from '../live/parts/trace.js';

/** @typedef {import('../live/star-sign.js').Pose} Pose */
/** @typedef {{id: string, rgb: string, ms: number, act: (u: number) => Partial<Pose>}} ClassStar */
const S = Math.sin, PI = Math.PI;
/** Два медленных взмаха. @param {number} u */
const beat = (u) => { const w = (/** @type {number} */ T) => -.7 * hump(u, T, T + 620) + .7 * hump(u, T + 460, T + 1150); return w(0) + w(1150); };

/** @type {Record<string, ClassStar>} */
export const CLASS_STARS = {
  // медведь заревел
  barbarian: { id: 'bear-face', rgb: '255, 164, 120', ms: 1900, act: (u) => { const o = hold(u, 100, 520, 1200, 1800); return { open: o, eyes: o * .8, z: 1 + .05 * o }; } },
  // лебедь выгнул шею
  bard: { id: 'swan', rgb: '255, 176, 214', ms: 2600, act: (u) => ({ nod: -.20 * hold(u, 100, 900, 1500, 2500), turn: .03 * S(u / 2600 * PI * 2) }) },
  // голубь взмахнул
  cleric: { id: 'dove', rgb: '255, 236, 178', ms: 2400, act: (u) => ({ flap: beat(u), y: -.03 * hump(u, 300, 2300) }) },
  // олень повёл ушами и головой
  druid: { id: 'deer-head', rgb: '170, 236, 160', ms: 2600, act: (u) => ({ turn: .07 * S(u / 2600 * PI * 2), eyes: hump(u, 500, 1900) * .8 }) },
  // лев рыкнул
  fighter: { id: 'lion', rgb: '255, 208, 140', ms: 1900, act: (u) => { const o = hold(u, 100, 480, 1200, 1800); return { open: o, turn: -.05 * o, z: 1 + .03 * o }; } },
  // тигр оскалился, глаза вспыхнули
  monk: { id: 'tiger-head', rgb: '150, 236, 214', ms: 2000, act: (u) => { const o = hold(u, 100, 560, 1200, 1900); return { open: o, eyes: o, z: 1 + .04 * o }; } },
  // пегас ударил крылом
  paladin: { id: 'pegasus', rgb: '255, 224, 150', ms: 2400, act: (u) => ({ flap: beat(u), nod: -.05 * hump(u, 300, 2100) }) },
  // волк завыл
  ranger: { id: 'wolf-head', rgb: '176, 222, 255', ms: 2600, act: (u) => { const o = hold(u, 120, 800, 1800, 2500); return { open: o * .8, turn: -.30 * o, y: -.03 * o }; } },
  // ворон каркнул
  rogue: { id: 'raven', rgb: '200, 190, 255', ms: 2000, act: (u) => { const a = hump(u, 150, 800), b = hump(u, 950, 1700); return { nod: .22 * (a + b), turn: .04 * (a - b) }; } },
  // дракон раскрыл пасть
  sorcerer: { id: 'spiked-dragon-head', rgb: '255, 140, 150', ms: 2200, act: (u) => { const o = hold(u, 120, 700, 1400, 2100); return { open: o, nod: -.10 * o, eyes: o }; } },
  // спрут повёл щупальцами
  warlock: { id: 'octopus', rgb: '206, 150, 255', ms: 3200, act: (u) => ({ coil: hold(u, 0, 700, 2300, 3200) * 1.1, ph: u / 420, eyes: hump(u, 700, 2500) * .7 }) },
  // сова повернула голову и моргнула
  wizard: { id: 'owl', rgb: '168, 196, 255', ms: 2400, act: (u) => ({ turn: .13 * S(u / 2400 * PI * 2), eyes: Math.max(hump(u, 200, 1000), hump(u, 1300, 2200)) }) },
  // скарабей перебрал лапками
  artificer: { id: 'scarab-beetle', rgb: '255, 190, 130', ms: 2200, act: (u) => ({ run: hold(u, 0, 300, 1700, 2200), ph: u / 90, y: -.03 * hump(u, 200, 2000) }) },
};
