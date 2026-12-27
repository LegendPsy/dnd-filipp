// Умение ВМЕСТО или ВНУТРИ того, что уже оплачено (последняя сверка, шаг 3б). Монах Милосердия: внутри «Шквала ударов»
// один удар заменяется Рукой исцеления, а Рука вреда к его удару не стоит ци; Дыхание дракона монаха — вместо одной атаки
// действия «Атака». Кнопка у умения одна: здесь решается, сколько она стоит прямо сейчас. Чистые функции без записи героя.

/**
 * Идут ли сейчас удары, оплаченные умением act.within.by, и годится ли в них это умение.
 * take — заменяет собой один из ударов (не больше стольких за раз); без take — добавка к такому удару.
 * @param {any} a запись умения @param {any} used st.turn.used @param {number} lvl уровень класса хозяина
 * @param {(f: any) => number} num посчитать формулу
 * @returns {boolean}
 */
export function inFlow(a, used, lvl, num) {
  const w = a?.within;
  if (!w || (w.at && lvl < w.at)) return false;
  const left = used?.grant?.by === w.by ? used.grant.n : 0;
  if (w.take === undefined) return used?.hitBy === w.by || left > 0;
  return left > 0 && (used.swap?.[a.id] || 0) < num(w.take);
}

/**
 * Чем оплачен удар героя: слово условия paid:<умение>; paid:attack — удар идёт действием «Атака» (росчерки барда мечей),
 * а не второй рукой, бонусным действием или заклинанием. @param {any} used @returns {Set<string>}
 */
export const paidBy = (used) => new Set([used?.grant?.by, used?.hitBy, used?.hitIn].filter(Boolean));

/**
 * Удар входит в действие «Атака»: само действие; лишний удар «в том же действии» (умение без своей цены хода) идёт там же,
 * где прошлый; Ускорение даёт своё действие «Атака» (grant.part).
 * @param {any} used st.turn.used @param {any} grant чем оплачен удар (st.turn.used.grant) @param {any} raw запись этого умения @param {boolean} act действие «Атака»
 */
export const inAttack = (used, grant, raw, act) => (grant ? !!raw?.grant?.part || (raw?.cost === 'free' && used?.hitIn === 'attack') : act);
