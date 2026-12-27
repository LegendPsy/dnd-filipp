// @ts-check
// ЛЕЧЕНИЕ ПО МАКСИМУМУ НЕ ВСЕМ. «Круг смертности» лечит на максимум только того, у кого 0 хитов, «Маяк надежды» — только
// свои цели. Лист не знает, кого из других лечит игрок, поэтому кости он бросает как обычно, а сюда ядро смотрит, кому и
// сколько положено вместо выпавшего: одного такого можно назвать сразу (ответ 'full' на вопрос «кого лечите»), о прочих
// игроку говорят словами (out.healFull, engine/ui/tell.js). Герой сам и записанные союзники считаются без вопросов.
import { alliesOf } from './allies.js';

const DICE = /\d*d\d/;

/**
 * Кому это лечение идёт наибольшим числом.
 * @param {any} c @param {boolean} spell лечит заклинание («Круг смертности» только про них; «Маяк» про любое лечение)
 * @returns {{dying: boolean, lit: string[], allies: Set<string>, who: string[]}} who — слова: «у кого 0 хитов», «цель „Маяка“»
 */
export function fullFor(c, spell) {
  const sh = c.sheet();
  const dying = spell && sh.hints.some((/** @type {any} */ h) => h.k === 'heal.max' && h.ask.includes('target:dying'));
  const on = (c.st.act || []).filter((/** @type {any} */ a) => a.src === 'spell' && c.rules.spells.get(a.id)?.eff?.healFull);
  return {
    dying,
    lit: on.map((/** @type {any} */ a) => a.id),
    allies: new Set([...on.flatMap((/** @type {any} */ a) => a.opts?.allies || []), ...(dying ? alliesOf(c.st).filter((x) => x.hp && x.hp.cur <= 0).map((x) => x.id) : [])]),
    who: [...(dying ? ['у кого 0 хитов'] : []), ...on.map((/** @type {any} */ a) => `кто под действием «${c.rules.spells.get(a.id).n}»`)],
  };
}

/** Есть ли у лечения кости: без них наибольшее и обычное — одно и то же. @param {any} heal */
export const rollsHeal = (heal) => DICE.test(String(heal ?? ''));

/** Наибольшее число этого броска. @param {any} e запись журнала */
export const topOfRoll = (e) => e.total + (e.dice || []).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.d - x.v), 0);

/** Ответ «на максимум» = «другого» и метка full. @param {any} opts */
export const fullOpts = (opts) => (opts.self === 'full' ? { ...opts, self: false, full: true } : opts);

/** Третий ответ на вопрос «кого лечите»: одно слово, если причина одна. @param {any} c @param {any} full */
export function fullWord(c, full) {
  if (full.who.length !== 1) return 'На максимум';
  return full.dying ? 'У кого 0 хитов' : `Цель «${c.rules.spells.get(full.lit[0]).n}»`;
}
