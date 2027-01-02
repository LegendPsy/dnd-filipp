// @ts-check
// Захват и толчок там, где цель защищается спасброском (rules.play.grapple.how 'save'): сложность считает лист, бросает цель.
// Одно место для умений (derive.js), самой команды (actions.js) и слов на экране.

/** Сл захвата и толчка: 8 + модификатор Силы + бонус мастерства. В облике Сила — тела. @param {{mod: Record<string, number>, pb: number}} sh */
export const grabDc = (sh) => 8 + sh.mod.str + sh.pb;

/** Захват это или толчок. @param {string} id */
export const grabKind = (id) => (/shove/.test(id) ? 'shove' : 'grapple');

/** Что с провалившей спасбросок целью. @param {string} id @param {string} [how] prone или push, у толчка */
const failWords = (id, how) => (grabKind(id) === 'grapple' ? (/pin/.test(id) ? 'прижата' : 'схвачена')
  : how === 'prone' ? 'сбита с ног' : how === 'push' ? 'отлетает от вас' : 'сбита с ног или отлетает от вас, как вы выбрали');

/** Спасбросок цели: характеристику выбирает она сама. @param {{mod: Record<string, number>, pb: number}} sh @param {string} id @param {string} [how] */
export const grabSave = (sh, id, how) => ({ ab: ['str', 'dex'], dc: grabDc(sh), fail: failWords(id, how) });
