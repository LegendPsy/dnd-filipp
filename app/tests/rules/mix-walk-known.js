// @ts-check
// Найденное роботом смесей и ещё не починенное: номера из общего списка находок. Починил — убрать строку отсюда.
// Ошибку, внесённую своей правкой, сюда не писать: её чинят.

/** @type {Array<{id: string, what: RegExp}>} */
export const KNOWN = [];

/** Новые находки, словами. @param {import('../../tools/mix-walk.js').Log} log @returns {string[]} */
export const fresh = (log) => [...log.found.values()].filter((f) => !KNOWN.some((k) => k.what.test(f.what))).map((f) => `×${f.n} ${f.what} — ${f.hero} · ${f.table}`);
