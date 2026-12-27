// Штамп версии: собирает app/engine/shell/version.js, app/sw.js, карту загрузки
// app/engine/shell/loadmap.js и запасную копию кода app/legacy/.
//
//   npm run stamp          собрать у себя (в PR не коммитить: собирает CI, а в main stamp.yml)
//   npm run check:stamp    только проверить, что собранное не устарело (так делает CI)
//
// Версия это отпечаток всех файлов приложения. Сервис-воркер (sw.js) получает
// список файлов с отпечатками и скачивает их на телефон целиком; файл с чужим
// отпечатком (например, сервер ещё не обновился) он не примет и попробует позже.
import { writeFileSync, readFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { APP_DIR, GENERATED, SAFE_NAME, listAppFiles, onDemand, fileHash, versionOf, readAppFile } from './files.js';
import { buildLegacy, legacyOnDisk } from './legacy.js';
import { buildLoadmap, LOADMAP } from './loadmap.js';

const SW_SRC = 'engine/shell/sw-src.js';
const NOTE = '// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/stamp.js). Руками не менять.\n';

/**
 * Собирает штамп в памяти, ничего не пишет.
 * @param {string} [dir] папка приложения
 */
export function build(dir = APP_DIR) {
  const paths = listAppFiles(dir).filter((p) => !GENERATED.includes(p));
  const bad = paths.filter((p) => !p.split('/').every((part) => SAFE_NAME.test(part)));
  if (bad.length) {
    throw new Error(
      'Имена файлов приложения пишутся латиницей, без пробелов (иначе ломаются адреса на телефоне):\n  ' + bad.join('\n  ')
    );
  }
  /** @type {Record<string,string>} */
  const files = {};
  let totalBytes = 0, laterBytes = 0;
  for (const p of paths) {
    const bytes = readAppFile(p, dir);
    files[p] = fileHash(bytes);
    if (onDemand(p)) laterBytes += bytes.length;
    else totalBytes += bytes.length;
  }
  const src = readFileSync(join(dir, SW_SRC), 'utf8');
  // Исходник сервис-воркера на телефон не скачивается, но входит в версию:
  // иначе новый sw.js с той же версией затёр бы рабочее хранилище при установке.
  const version = versionOf({ ...files, [SW_SRC]: fileHash(src) });
  const versionJs = `${NOTE}/** Версия приложения: отпечаток всех его файлов. */\nexport const VERSION = '${version}';\n`;
  files['engine/shell/version.js'] = fileHash(versionJs);
  totalBytes += Buffer.byteLength(versionJs);
  // запасная копия кода для старых телефонов (tools/legacy.js) и карта загрузки для
  // экрана загрузки (tools/loadmap.js): ей нужны веса и основного кода, и запасного
  const legacy = buildLegacy({ 'engine/shell/version.js': versionJs }, dir);
  const loadmapJs = buildLoadmap({ 'engine/shell/version.js': versionJs, ...legacy }, dir);
  files[LOADMAP] = fileHash(loadmapJs);
  totalBytes += Buffer.byteLength(loadmapJs);

  const sorted = Object.fromEntries(Object.keys(files).sort().map((k) => [k, files[k]]));
  /** @param {(p: string) => boolean} need */
  const list = (need) => JSON.stringify(Object.fromEntries(Object.entries(sorted).filter(([p]) => need(p))), null, 1);
  const swJs =
    NOTE +
    `// Исходник: ${SW_SRC}\n` +
    `const VERSION = '${version}';\n` +
    `const FILES = ${list((p) => !onDemand(p))};\n` +
    `const LATER = ${list(onDemand)};\n\n` +
    src;
  return {
    version,
    files: sorted,
    totalBytes,
    laterBytes,
    outputs: { 'engine/shell/version.js': versionJs, [LOADMAP]: loadmapJs, 'sw.js': swJs, ...legacy },
  };
}

/** @param {number} n */
const kb = (n) => (n / 1024).toFixed(1) + ' КБ';

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const check = process.argv.includes('--check');
  const res = build();
  const stale = Object.entries(res.outputs).filter(
    ([p, text]) => !existsSync(join(APP_DIR, p)) || readFileSync(join(APP_DIR, p), 'utf8') !== text
  );
  // Лишние файлы запасной копии (их исходник удалён или переименован).
  const extra = legacyOnDisk().filter((p) => !(p in res.outputs));
  if (check) {
    if (stale.length || extra.length) {
      const names = [...stale.map(([p]) => p), ...extra];
      console.error(
        `Штамп устарел: ${names.slice(0, 8).map((p) => 'app/' + p).join(', ')}${names.length > 8 ? ` и ещё ${names.length - 8}` : ''}.\n` +
          'Выполни `cd app && npm run stamp` (в PR результат не коммитится: его собирает CI и workflow stamp.yml после вливания).'
      );
      process.exit(1);
    }
    console.log(`Штамп в порядке: версия ${res.version}, файлов ${Object.keys(res.files).length}, вес ${kb(res.totalBytes)}.`);
  } else {
    for (const [p, text] of stale) {
      mkdirSync(dirname(join(APP_DIR, p)), { recursive: true });
      writeFileSync(join(APP_DIR, p), text);
    }
    for (const p of extra) rmSync(join(APP_DIR, p));
    const changed = [...stale.map(([p]) => p), ...extra.map((p) => p + ' (удалён)')];
    console.log(
      `Версия ${res.version}: файлов ${Object.keys(res.files).length}, скачивается ${kb(res.totalBytes)}.` +
        (changed.length ? ` Обновлено: ${changed.slice(0, 6).join(', ')}${changed.length > 6 ? ` и ещё ${changed.length - 6}` : ''}.` : ' Ничего не изменилось.')
    );
  }
}
