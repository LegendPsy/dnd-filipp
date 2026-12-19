// Карта загрузки для экрана загрузки: engine/shell/loadmap.js (собирает `npm run stamp`).
//
// Экран загрузки (engine/shell/loader.js) показывает честную полосу: сколько килобайт кода
// уже пришло из скольких нужно. Для этого заранее считаем, какие файлы тянет каждая
// страница (её data-main и всё, что он импортирует, до конца цепочки) и сколько они весят.
// Отдельно для основного кода и для запасной копии старых телефонов (legacy/).
import ts from 'typescript';
import { readFileSync, existsSync } from 'node:fs';
import { join, posix } from 'node:path';
import { APP_DIR, listAppFiles, readAppFile } from './files.js';
import { LEGACY_DIR } from './legacy.js';
import { STAND_PAGES } from './stand-pages.js';

export const LOADMAP = 'engine/shell/loadmap.js';

const NOTE = '// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/loadmap.js). Руками не менять.\n';

/**
 * Что импортирует модуль (пути от app/). Комментарии и JSDoc-типы не считаются.
 * @param {string} src @param {string} from путь модуля от app/
 */
export function importsOf(src, from) {
  const info = ts.preProcessFile(src, true, true);
  return info.importedFiles
    .map((f) => f.fileName)
    .filter((n) => n.startsWith('.'))
    .map((n) => posix.normalize(posix.join(posix.dirname(from), n)));
}

/**
 * Страницы приложения и их главный модуль (data-main у start.js).
 * @param {string} [dir]
 * @returns {Record<string,string>} страница → главный модуль (путь от app/)
 */
export function pagesOf(dir = APP_DIR) {
  /** @type {Record<string,string>} */
  const out = {};
  for (const p of listAppFiles(dir).filter((p) => p.endsWith('.html'))) {
    const m = /<script src="[^"]*start\.js" data-main="([^"]+)"/.exec(readFileSync(join(dir, p), 'utf8'));
    if (m) out[p] = m[1];
  }
  // страницы стендов для проверок живут не на диске, а в tools/stand-pages.js
  for (const [p, html] of Object.entries(STAND_PAGES)) {
    const m = /<script src="[^"]*start\.js" data-main="([^"]+)"/.exec(html);
    if (m && !out[p] && existsSync(join(dir, m[1]))) out[p] = m[1];
  }
  return out;
}

/**
 * Собирает текст карты загрузки.
 * @param {Record<string,string>} generated собранные штампом файлы (путь → текст), их берём свежими
 * @param {string} [dir]
 */
export function buildLoadmap(generated, dir = APP_DIR) {
  /** @param {string} p */
  const text = (p) => generated[p] ?? readAppFile(p, dir).toString('utf8');
  /** @type {Record<string, {new: [string, number][], legacy: [string, number][]}>} */
  const map = {};
  for (const main of [...new Set(Object.values(pagesOf(dir)))].sort()) {
    /** @type {string[]} */
    const seen = [];
    const walk = (/** @type {string} */ p) => {
      if (seen.includes(p)) return;
      seen.push(p);
      for (const q of importsOf(text(p), p)) walk(q);
    };
    walk(main);
    seen.sort();
    const size = (/** @type {string} */ p) => Buffer.byteLength(text(p));
    const legacy = (/** @type {string} */ p) => {
      const q = `${LEGACY_DIR}/${p}`;
      return q in generated ? Buffer.byteLength(generated[q]) : size(p);
    };
    map[main] = {
      new: seen.map((p) => [p, size(p)]),
      legacy: seen.map((p) => [`${LEGACY_DIR}/${p}`, legacy(p)]),
    };
  }
  return (
    NOTE +
    '// Какие файлы кода тянет каждая страница и сколько они весят (для полосы экрана загрузки).\n' +
    '// @ts-nocheck\n' +
    `self.LOADMAP = ${JSON.stringify(map)};\n`
  );
}
