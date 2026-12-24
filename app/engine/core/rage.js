// @ts-check
// Держится ли Ярость (PHB 2014, стр. 48): она гаснет, если ход кончился, а с конца прошлого своего хода герой не атаковал
// врага (промах тоже считается) и не получал урона. Что приложение видело само, лежит в state.turn.fury {atk, hurt};
// не видело ничего — turn.end спрашивает игрока (need rage). С 15 уровня (Непрерывная ярость) она держится без этого.
// Упрощение приложения: до 15 уровня Ярость кончается вместе с боем — бить больше некого.

import { endAct } from './life.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

export const RAGE = 'rage';

/** Идёт ли Ярость. @param {any} st */
export const raging = (st) => (st?.act || []).some((/** @type {any} */ a) => a.id === RAGE);
/** Держится сама (Непрерывная ярость). @param {any} sheet */
export const rageHolds = (sheet) => (sheet?.feats || []).some((/** @type {any} */ f) => f.id === 'persistent-rage');

/**
 * Герой атаковал (with — чем) или получил урон. Помнится и до Ярости: удар раньше неё в тот же ход тоже считается.
 * @param {Ctx} c @param {{atk?: string, hurt?: boolean}} what
 */
export function rageSaw(c, what) {
  if (!c.st.turn || !c.sheet().acts.some((/** @type {any} */ a) => a.id === RAGE)) return;
  c.st.turn.fury = { ...(c.st.turn.fury || {}), ...what };
  c.dirty();
}

/** Спросить ли в конце хода, держится ли Ярость: идёт, сама не держится, и приложение ничего не видело. @param {any} hero @param {any} sheet */
export function rageAsks(hero, sheet) {
  const st = hero.state;
  return !!st?.turn?.me && raging(st) && !rageHolds(sheet) && !st.turn.fury;
}

/** Конец хода: до всего остального. cmd.rage — ответ игрока: false — не атаковал и не ранен. @param {Ctx} c @param {any} cmd */
export function rageTurnEnd(c, cmd) {
  if (rageAsks(c.h, c.sheet()) && cmd.rage !== true) {
    if (cmd.rage === undefined) {
      c.no('need', 'С конца прошлого хода вы атаковали врага или вас ранили? Если нет, Ярость гаснет', {
        need: { field: 'rage', n: 'Ярость держится?', from: [true, false], words: { true: 'Да, она держится', false: 'Нет, она гаснет' } },
      });
    }
    stop(c);
  }
  delete c.st.turn.fury;
}

/** Бой окончен. @param {Ctx} c */
export function rageFightEnd(c) {
  if (raging(c.st) && !rageHolds(c.sheet())) stop(c);
}

/** @param {Ctx} c */
function stop(c) {
  const a = c.st.act.find((/** @type {any} */ x) => x.id === RAGE);
  if (a) endAct(c, a);
}
