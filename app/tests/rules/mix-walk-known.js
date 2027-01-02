// @ts-check
// Найденное роботом смесей и ещё не починенное: номера из общего списка находок. Починил — убрать строку отсюда.
// Ошибку, внесённую своей правкой, сюда не писать: её чинят.

/** @type {Array<{id: string, what: RegExp}>} */
export const KNOWN = [
  // по правилам 2014 у жреца и барда нет заговора с броском атаки, а черта их класс предлагает
  { id: 'ПГ-18', what: /^(создание|уровень): «Заговор с броском атаки» \(spell-sniper-(cleric|bard)-cantrip\)/ },
];

/** Новые находки, словами. @param {import('../../tools/mix-walk.js').Log} log @returns {string[]} */
export const fresh = (log) => [...log.found.values()].filter((f) => !KNOWN.some((k) => k.what.test(f.what))).map((f) => `×${f.n} ${f.what} — ${f.hero} · ${f.table}`);
