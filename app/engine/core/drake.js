// @ts-check
// Дрейк Наездника на дрейке: имя, которое даёт ему игрок (prefs.drake, остаётся и после нового призыва), и Наполненные
// удары к своему попаданию (вид урона — его сущность, платит дрейк своей реакцией).

import { DRAKE_N_MAX } from '../format/dict.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

export const DRAKE = 'drake-companion';

/** Призванный — дрейк. @param {any} s запись state.sum или sheet.sum */
export const isDrake = (s) => s?.via === DRAKE && String(s.id).startsWith(DRAKE);

/** Вид урона сущности дрейка. @param {any} rules @param {any} s */
export function essenceOf(rules, s) {
  const ch = rules.creatures.get(s.id)?.choose?.[0];
  return ch?.from?.opts?.find((/** @type {any} */ o) => o.id === s.pick?.[ch.id])?.data?.t;
}

/** Дрейк, который наполнит удар: рядом, реакция не потрачена. @param {Ctx} c @returns {{s: any, type: string}} */
export function drakeStrike(c) {
  const s = (c.st.sum || []).find(isDrake);
  if (!s) c.no('none', 'Дрейка рядом нет. Сначала призовите его', { go: 'act:' + DRAKE });
  if (c.fight && s.used?.reaction) c.no('no-reaction', 'Реакция дрейка уже потрачена. Она вернётся в начале его хода');
  if ((s.cond || []).some((/** @type {string} */ k) => ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious'].includes(k))) c.no('incapacitated', 'Дрейк сейчас не может действовать. Снимите состояние, когда оно закончится', { go: 'summon.cond' });
  return { s, type: essenceOf(c.rules, s) };
}

/** drake.name {n}: имя дрейка; пустое — снова просто «Дрейк». @param {Ctx} c @param {any} cmd */
export function drakeName(c, cmd) {
  const n = String(cmd.n ?? '').trim();
  if (n.length > DRAKE_N_MAX) c.no('long', `Сократите имя до ${DRAKE_N_MAX} знаков`);
  const { drake: _d, ...rest } = c.h.prefs || {};
  c.h.prefs = n ? { ...rest, drake: n } : rest;
  c.emit('drake.name', { n });
}
