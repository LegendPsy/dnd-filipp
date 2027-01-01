// «Магия не замедлит, не опутает и не парализует» (immune.magic-slow): Свобода перемещения, Кольцо свободных действий,
// Масло скольжения. Здесь — что именно не ложится на героя; спрашивают лист (derive.js) и «наложено на меня» (life.js).

/** Состояния, которыми магия героя не удержит. */
export const HOLD = new Set(['paralyzed', 'restrained']);

/** Убавляет ли изменение скорость. @param {any} m */
export const slows = (m) => (/^speed\.mul(\.|$)/.test(m.k) && Number(m.v) < 1) || (/^speed\.(\w+\.)?add$/.test(m.k) && Number(m.v) < 0) || m.k === 'speed.max';

/**
 * Что освобождает героя: название или null.
 * @param {Array<{eff:any, owner:any}>} effs эффекты на герое @param {any[]} items надетые вещи @returns {string|null}
 */
export function freeOfMagic(effs, items) {
  const has = (/** @type {any[]|undefined} */ mods) => (mods || []).some((m) => m.k === 'immune.magic-slow');
  const e = effs.find((x) => has(x.eff.mods));
  if (e) return e.owner.n || 'заклинание';
  return items.find((x) => has(x.rec?.mods))?.rec.n ?? null;
}
