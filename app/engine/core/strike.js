// @ts-check
// Удар существа после «Попал»: одна деталь на облик героя (derive.bodyAttacks → actions.attack) и на призванного
// (summons.summonAttack). Одно и то же существо считалось двумя дорогами, и облик терял спасбросок, состояние и разбег.
//
// Часть урона с apart — урон спасброска, а не удара (яд паука): на крите кости не удваиваются, в сумму удара не входит,
// а при удавшемся спасброске его нет ('none') или половина ('half').

/** @typedef {{ab: string, dc: any, half?: true}} Save */

/** Что бывает с отдельным уроном, если цель спаслась. @param {any} a атака существа @returns {'half'|'none'} */
export const lateOf = (a) => (a.save?.half ? 'half' : 'none');

/** Натиск или прыжок на добычу, если он про эту атаку. @param {any} x существо @param {string} id атака @returns {any} */
export function chargeOf(x, id) {
  for (const t of x.traits || []) {
    const ch = t.prop?.charge;
    if (ch && (!ch.a || ch.a.includes(id))) return ch;
  }
  return null;
}

/** Что даёт разбег, ответом ядра. @param {any} ch @param {(dc: any) => number} dc */
export const chargeSay = (ch, dc) => ({
  feet: ch.feet ?? 20, ...(ch.save ? { save: ch.save.ab, dc: dc(ch.save.dc) } : {}), ...(ch.cond ? { cond: ch.cond } : {}), ...(ch.bonus ? { bonus: ch.bonus } : {}),
});

/** Слова о том, как и чем бьют, а не о том, что стало с целью: после «Попал» их не повторяют. */
const HOW_ONLY = /^(дальность|или метание|можно метать|двумя |только |врождённая магия, (раз|сколько угодно раз)[^;]*$|ячейка|удар магический|по одной видимой)/;

/**
 * Что сказать мастеру, когда удар попал: спасбросок со Сл, состояния, слова книги. Нечего — null.
 * @param {any} a атака существа @param {(dc: any) => number} dc Сл числом
 */
export function strikeSay(a, dc) {
  const note = a.note && (a.save || a.cond || !a.dmg || !HOW_ONLY.test(a.note)) ? a.note : undefined;
  if (!a.save && !a.cond && !note) return null;
  return { ...(a.save ? { save: a.save.ab, dc: dc(a.save.dc), ...(a.save.half ? { half: true } : {}) } : {}), ...(a.cond ? { cond: a.cond.map((/** @type {any} */ x) => x.id) } : {}), ...(note ? { note } : {}) };
}

/**
 * Атака существа, какой она стала от его ран: рой, у которого хитов половина или меньше, кусает слабее (onHit с half).
 * Это лист знает сам, поэтому урон меняется везде сразу (плитка, окно, бросок), а не спрашивается после «Попал» (ОЩ-214).
 * @param {any} a атака существа @param {{cur?: number, max: number} | undefined} hp @returns {any}
 */
export function nowAct(a, hp) {
  const h = (a.onHit || []).find((/** @type {any} */ y) => y.half);
  if (!h) return a;
  const rest = a.onHit.filter((/** @type {any} */ y) => y !== h);
  const out = { ...a, ...(hp && (hp.cur ?? hp.max) * 2 <= hp.max ? { dmg: strikeParts(a, h.id) } : {}) };
  if (rest.length) out.onHit = rest; else delete out.onHit;
  return out;
}

/** Части урона: свои или с условием, которое назвали после попадания (onHit): add — добавляются к своим (по испуганной цели), иначе встают вместо первой (двумя руками). @param {any} a @param {string} [how] @returns {any[]} */
export function strikeParts(a, how) {
  const own = a.dmg || [];
  const h = how && (a.onHit || []).find((/** @type {any} */ y) => y.id === how);
  return !h ? own : h.add ? [...own, ...h.dmg] : [...h.dmg, ...own.slice(1)];
}
