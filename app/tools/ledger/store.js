// Ведомость последней сверки: файлы. Одна строка — одна запись правил, по файлу на раздел (tests/sources/ledger).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from './app.js';

/**
 * @typedef {{k: string, b?: string, p?: number, alt?: string[], pair?: 0, s?: string[], w?: string[], ok?: string, m?: string, n?: string}} Row
 * k — запись; b и p — книга и страница; alt — где ещё она есть; pair 0 — в справочнике пары нет, сверять по книге руками;
 * s — сильные метки; w — слабые; ok — отпечаток проверенной записи; m — отметки (ЕЧУТР); n — пояснение.
 * @typedef {{kind: string, en: string, b: string, p?: number, st: 'add'|'no'|'ask', why?: string}} Missing
 * Есть в книгах, нет в приложении: add — внести; no — не вносим, why — почему; ask — решить.
 */

const DIR = fileURLToPath(new URL('../../tests/sources/ledger/', import.meta.url));
const file = (/** @type {string} */ n) => `${DIR}${n}.jsonl`;
/** @param {string} n @returns {any[]} */
const read = (n) => (existsSync(file(n)) ? readFileSync(file(n), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
/** @param {string} n @param {any[]} rows */
const write = (n, rows) => writeFileSync(file(n), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');

/** @returns {Map<string, Row[]>} */
export const readLedger = () => new Map(SECTIONS.map((s) => [s, read(s)]));
/** @param {Map<string, Row[]>} led */
export const writeLedger = (led) => { for (const [s, rows] of led) write(s, rows); };
/** @returns {Missing[]} */
export const readMissing = () => read('missing');
/** @param {Missing[]} rows */
export const writeMissing = (rows) => write('missing', rows);
/** Разделы, где не осталось непроверенных строк и больше не должно появиться. @returns {string[]} */
export const readClosed = () => JSON.parse(readFileSync(`${DIR}closed.json`, 'utf8'));
/** @param {string[]} list */
export const writeClosed = (list) => writeFileSync(`${DIR}closed.json`, `${JSON.stringify(list)}\n`);
