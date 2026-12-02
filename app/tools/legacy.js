// Запасная копия кода для старых телефонов: app/legacy/ (собирает `npm run stamp`).
//
// Основной код пишется современно (`a?.b`, `a ?? b`, `a ??= b`…). Старый браузер (Chrome до 94,
// старый «Android System WebView» внутри мессенджеров) такие записи не понимает, и одна
// непонятая запись рушит всю страницу. Поэтому каждый модуль приложения переписывается
// старыми записями (уровень ES2018, Chrome 64+) в ту же структуру папок внутри legacy/.
// Какую копию грузить, решает engine/shell/start.js прямо на телефоне.
// На телефон заранее не скачивается (в сервис-воркер не входит) и в версию не входит:
// она целиком получается из основного кода.
import ts from 'typescript';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { APP_DIR, GENERATED, listAppFiles, readAppFile } from './files.js';

/** Папка запасной копии внутри app/. */
export const LEGACY_DIR = 'legacy';

/** Обычные (не модульные) скрипты: они и так написаны по-старому, копия им не нужна. */
const CLASSIC = ['engine/shell/start.js', 'engine/shell/loader.js', 'engine/shell/loadmap.js'];

const NOTE = '// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.\n';

/** Самый новый уровень языка в запасной копии. */
export const LEGACY_TARGET = ts.ScriptTarget.ES2018;

/**
 * Переписывает один модуль старыми записями.
 * @param {string} src текст модуля
 * @param {string} path путь от app/ (для сообщений)
 */
export function downlevel(src, path) {
  const out = ts.transpileModule(src, {
    fileName: path,
    reportDiagnostics: true,
    compilerOptions: {
      target: LEGACY_TARGET,
      module: ts.ModuleKind.ESNext,
      allowJs: true,
      removeComments: true,
      newLine: ts.NewLineKind.LineFeed,
    },
  });
  const errs = (out.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (errs.length) throw new Error(`${path}: ${ts.flattenDiagnosticMessageText(errs[0].messageText, '\n')}`);
  return NOTE + `// Исходник: ${path}\n` + out.outputText;
}

/**
 * Собирает запасную копию в памяти.
 * @param {Record<string,string>} generated собранные штампом файлы (путь → текст), их берём свежими
 * @param {string} [dir]
 * @returns {Record<string,string>} путь в legacy/ → текст
 */
export function buildLegacy(generated, dir = APP_DIR) {
  /** @type {Record<string,string>} */
  const out = {};
  const paths = listAppFiles(dir).filter((p) => p.endsWith('.js') && p !== 'sw.js' && !CLASSIC.includes(p));
  for (const p of new Set([...paths, ...Object.keys(generated).filter((p) => p.endsWith('.js') && p !== 'sw.js')])) {
    const src = generated[p] ?? (GENERATED.includes(p) ? null : readAppFile(p, dir).toString('utf8'));
    if (src == null) continue;
    out[`${LEGACY_DIR}/${p}`] = downlevel(src, p);
  }
  return out;
}

/**
 * Файлы, которые сейчас лежат в legacy/ (путь от app/).
 * @param {string} [dir]
 */
export function legacyOnDisk(dir = APP_DIR) {
  /** @type {string[]} */
  const found = [];
  const base = join(dir, LEGACY_DIR);
  if (!existsSync(base)) return found;
  /** @param {string} d */
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else found.push(relative(dir, full).split(sep).join('/'));
    }
  };
  walk(base);
  return found.sort();
}
