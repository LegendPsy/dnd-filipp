// Какие файлы приложения скачиваются на телефон и как считается их отпечаток.
// Общий код для tools/stamp.js (сборка) и проверок в tests/.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Папка app/ (абсолютный путь). */
export const APP_DIR = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');

/** Файлы, которые собираются автоматически и не входят в общий отпечаток. */
export const GENERATED = ['sw.js', 'engine/shell/version.js', 'engine/shell/loadmap.js'];

/** Что НЕ скачивается на телефон: инструменты разработки, проверки, описания, исходник sw.js,
 *  дословная база правил srd/ (справочник для сборки и проверок, на телефоне не нужна),
 *  запасная копия кода для старых телефонов (legacy/, её грузят только они и только из сети). */
const SKIP_DIRS = new Set(['node_modules', 'tests', 'tools', '.git', 'legacy', 'srd']);
/** ledger.json — ведомость rules/2024: рабочий список разработки, полмегабайта, приложение его не читает. */
const SKIP_FILES = [/^ledger\.json$/, /^sw-src\.js$/, /\.md$/i, /^package(-lock)?\.json$/, /^tsconfig.*\.json$/, /\.d\.ts$/, /^\.git(ignore|keep|attributes)$/, /^\.DS_Store$/];

/** Обложка, без которой приложение не открыть: общие стили, «Огранка» и шрифты. */
const SKINS_ALWAYS = new Set(['base', 'cut', 'fonts']);

/**
 * Файл остальных скинов: телефон берёт его, только когда скин надели или рассматривают в «Оформлении», и после этого
 * хранит у себя (sw-src.js). Иначе каждый телефон скачивал бы заранее все скины, а надет один. Новая папка в skins/
 * попадает сюда сама.
 * @param {string} p путь от app/
 */
export const onDemand = (p) => p.startsWith('skins/') && !SKINS_ALWAYS.has(p.split('/')[1]);

/** Имя файла: только латиница, цифры, точка, дефис, подчёркивание (иначе на телефоне ломаются адреса). */
export const SAFE_NAME = /^[a-z0-9._-]+$/i;

/**
 * Все файлы приложения, которые скачиваются на телефон, по алфавиту.
 * @param {string} [dir]
 * @returns {string[]} пути от app/ через «/»
 */
export function listAppFiles(dir = APP_DIR) {
  /** @type {string[]} */
  const out = [];
  /** @param {string} d */
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      const st = statSync(full);
      if (st.isDirectory()) {
        if (!SKIP_DIRS.has(name)) walk(full);
      } else if (!SKIP_FILES.some((re) => re.test(name))) {
        out.push(relative(dir, full).split(sep).join('/'));
      }
    }
  };
  walk(dir);
  return out.sort();
}

/**
 * Отпечаток файла: первые 16 знаков SHA-256. Сервис-воркер считает так же.
 * @param {Buffer|string} bytes
 */
export function fileHash(bytes) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 16);
}

/**
 * Версия приложения: отпечаток всех файлов вместе (кроме собираемых автоматически).
 * Меняется, только если изменился хоть один файл.
 * @param {Record<string,string>} hashes путь → отпечаток
 */
export function versionOf(hashes) {
  const lines = Object.keys(hashes)
    .filter((p) => !GENERATED.includes(p))
    .sort()
    .map((p) => `${p} ${hashes[p]}\n`)
    .join('');
  return createHash('sha256').update(lines).digest('hex').slice(0, 12);
}

/**
 * Читает файл приложения.
 * @param {string} path путь от app/
 * @param {string} [dir]
 */
export function readAppFile(path, dir = APP_DIR) {
  return readFileSync(join(dir, path));
}
