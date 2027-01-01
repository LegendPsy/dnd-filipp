// @ts-check
// «Когда вы закончили отдых»: умения и вещи с when: 'rest-short' / 'rest-long' (Песнь отдыха, Магическое восстановление,
// Благословение кузни, вливания…). Раньше пометку никто не читал: хиты и ячейки возвращались посреди боя и сколько угодно раз
// (ОЩ-83, ПМ-4).
//
// state.rest {k, hd?, done?} — чем кончился последний отдых: k 'short' | 'long', hd — сколько костей хитов потратили на
// лечение, done — что героя уже одарило за этот отдых. k 'no' — с отдыха прошёл бой или время, повод ушёл.
// Записи нет (новый герой или старая запись): подготовить вещь или оружие можно, как будто утро; то, что даёт хиты или
// ячейки, ждёт отдыха. Окно «Отдых» показывает то, что стало можно (engine/ui/rested.js).

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Слова when об отдыхе. */
const KIND = /** @type {Record<string, string>} */ ({ 'rest-short': 'short', 'rest-long': 'long' });

/** После какого отдыха это делают; не об отдыхе — пусто. @param {any} raw @returns {string[]} */
export const restKinds = (raw) => /** @type {string[]} */ ([]).concat(raw?.when ?? []).filter((w) => w in KIND).map((w) => KIND[w]);

/** Даёт силы сразу (хиты, временные хиты, ячейки), а не готовит вещь на день. @param {any} raw */
const gives = (raw) => !!(raw.heal || raw.thp || raw.hook === 'recover-slots' || raw.hook === 'regain');

/** Повод есть: отдых этого вида только что закончился. @param {any} st @param {any} raw */
export function restedFor(st, raw) {
  const kinds = restKinds(raw), rest = st.rest;
  return !st.turn && (rest ? kinds.includes(rest.k) : !gives(raw));
}

/**
 * Можно ли сейчас: вне отдыха и в бою — отказ с кнопкой «Отдых»; дар самому герою — раз за отдых.
 * @param {Ctx} c @param {any} raw @param {string} name @param {any} opts
 */
export function restedOk(c, raw, name, opts) {
  const kinds = restKinds(raw);
  if (!kinds.length || /** @type {string[]} */ ([]).concat(raw.when).some((w) => !(w in KIND))) return;
  const word = kinds.length > 1 ? 'короткого или продолжительного' : kinds[0] === 'long' ? 'продолжительного' : 'короткого';
  if (!restedFor(c.st, raw)) {
    c.no('rest', `«${name}» — в конце ${word} отдыха. ${c.st.turn ? 'Сначала закончите бой и отдохните' : 'Сначала отдохните'}`, { go: c.st.turn ? 'fight.end' : kinds[0] === 'long' ? 'rest.long' : 'rest.short' });
  }
  const mine = opts.self || raw.tgt?.self === 'only';
  if (!mine || !(raw.heal || raw.thp)) return;
  if (raw.restHd && !c.st.rest?.hd) c.no('rest-hd', `«${name}» лечит того, кто за этот отдых потратил кость хитов. Вы не тратили; другим можно`);
  if (c.st.rest?.done?.includes(raw.id)) c.no('rest-done', `«${name}»: за этот отдых вы своё уже получили`);
}

/** Герой своё получил: второй раз за тот же отдых нельзя. @param {Ctx} c @param {any} raw @param {any} opts */
export function restedMark(c, raw, opts) {
  if (!c.st.rest || c.st.rest.k === 'no' || !(raw.heal || raw.thp) || !restKinds(raw).length || !(opts.self || raw.tgt?.self === 'only')) return;
  c.st.rest = { ...c.st.rest, done: [...new Set([...(c.st.rest.done || []), raw.id])] };
  c.dirty();
}

/** Повод ушёл: начался бой или прошло время. @param {Ctx} c */
export function restedGone(c) {
  c.st.rest = { k: 'no' };
}
