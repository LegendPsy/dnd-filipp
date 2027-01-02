// @ts-check
// Чем платят за действие сейчас. Отдельно от core/ready.js: слова (ui/words.js) нужны и главной, а ядро ей грузить незачем.

/** Сколько заклинание стоит прямо сейчас: действующее могло сменить его время (sheet.retime). @param {any} sheet @param {string} time */
export const costNow = (sheet, time) => sheet?.retime?.[time] ?? time;
