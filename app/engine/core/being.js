// Правила самого существа, которые нужны и призванному (summons.js), и герою в его облике (life.js), и листу (derive.js):
// общий счёт на несколько действий и «Неутомимый». Состояния здесь не меняют: только ответ на вопрос.

/**
 * Общий счёт на несколько действий: очки легендарных действий (legendary {n, acts, pay}: возвращаются в начале его хода)
 * или запас, с которым создание кончается (pool {n, pay}: Страж веры уходит, нанеся 60 урона). pay — цена действия, без записи 1.
 * @param {any} x @param {string} id @returns {{n: number, cost: number, end: boolean} | null}
 */
export function poolOf(x, id) {
  if (x.legendary?.acts.some((/** @type {any} */ a) => a.id === id)) return { n: x.legendary.n, cost: x.legendary.pay?.[id] ?? 1, end: false };
  return x.pool?.pay[id] !== undefined ? { n: x.pool.n, cost: x.pool.pay[id], end: true } : null;
}

/** Сколько раз ещё хватит общего счёта: последний удар стража проходит, даже если запаса осталось меньше цены. @param {any} s @param {{n: number, cost: number, end: boolean}} p */
export const poolLeft = (s, p) => (p.end ? Math.ceil : Math.floor)(Math.max(0, p.n - (s.pool || 0)) / p.cost);

/**
 * «Неутомимый» (кабаны, prop.hardy — предел урона): урон не больше предела, который опустил бы до 0, оставляет 1 хит; раз до
 * короткого отдыха. Один ответ для призванного и для героя в этом облике (life.js). @param {any} p свойства @param {number} n урон @param {any} used
 */
export const hardy = (p, n, used) => !!p.hardy && !used && n > 0 && n <= p.hardy;

/** Состояния, при которых скорость 0 (PHB, приложение A). */
export const NO_MOVE = ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
