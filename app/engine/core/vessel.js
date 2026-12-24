// Сосуд гения (Колдун, покровитель Гений): укрытие, куда герой входит сам и с 10 уровня берёт спутников.
// Здесь числа сосуда и его облик. Войти — use bottled-respite {opts: {who}}, выйти и выпустить — act.leave (actions.js),
// всё это отменяется общей стрелкой, как любой шаг.

import { VESSEL_LOOKS } from '../format/dict.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Умение, которым входят в сосуд: по нему и узнают, что герой внутри (state.act). */
export const VESSEL = 'bottled-respite';

/**
 * Сосуд героя: класс доспеха, хиты, сколько часов внутри можно, скольких берут с собой, кто сейчас внутри.
 * @param {any} hero @param {any} sheet @param {any} rules
 * @returns {{look: string, ac: number, hp: number, hours: number, seats: number, heal: number, inside: boolean, who: string[]} | null}
 */
export function vesselOf(hero, sheet, rules) {
  if (!(sheet.acts || []).some((/** @type {any} */ a) => a.id === VESSEL)) return null;
  const g = rules.acts.get(VESSEL)?.a?.eff?.guests;
  const deep = !!g && (sheet.feats || []).some((/** @type {any} */ f) => f.id === g.feat);
  const now = (hero.state?.act || []).find((/** @type {any} */ a) => a.id === VESSEL);
  const pb = sheet.pb;
  return {
    look: hero.prefs?.vessel in VESSEL_LOOKS ? hero.prefs.vessel : 'lamp',
    ac: (sheet.spellcasting || []).find((/** @type {any} */ c) => c.cls === 'warlock')?.dc ?? 0, hp: (sheet.levels?.warlock || 0) + pb, hours: pb * 2,
    seats: deep ? g.n : 0, heal: deep ? pb : 0, inside: !!now, who: now?.opts?.who || [],
  };
}

/** vessel.look {id}: каким сосуд рисуется на карточке. @param {Ctx} c @param {any} cmd */
export function vesselLook(c, cmd) {
  if (!(cmd.id in VESSEL_LOOKS)) c.no('bad', 'Выберите облик сосуда из списка');
  c.h.prefs = { ...(c.h.prefs || {}), vessel: cmd.id };
  c.emit('vessel.look', { id: cmd.id });
}
