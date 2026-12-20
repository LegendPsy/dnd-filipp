// Штамп версии в PR не коммитится: sw.js, version.js, loadmap.js и legacy/ собираются сами
// (в проверке PR и в main после вливания, .github/workflows/stamp.yml). Если PR их всё же
// меняет, он будет конфликтовать с каждым влитым соседом. Проверка не падает, а предупреждает.
//
//   node tools/guard-stamp.js origin/main     (так запускает CI)
import { execFileSync } from 'node:child_process';

const GEN = [/^app\/sw\.js$/, /^app\/engine\/shell\/version\.js$/, /^app\/engine\/shell\/loadmap\.js$/, /^app\/legacy\//];

/** @param {string[]} paths изменённые файлы от корня репозитория */
export function stampFiles(paths) {
  return paths.filter((p) => GEN.some((re) => re.test(p)));
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const base = process.argv[2] || 'origin/main';
  const out = execFileSync('git', ['-c', 'core.quotePath=false', 'diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' });
  const bad = stampFiles(out.split('\n').filter(Boolean));
  if (bad.length) {
    console.log(
      `::warning::PR меняет файлы штампа (${bad.length}): они собираются сами и дадут конфликт соседям. ` +
        'Верни их как в main: git checkout origin/main -- app/sw.js app/engine/shell/version.js app/engine/shell/loadmap.js app/legacy && git commit -m "Без штампа"'
    );
  } else {
    console.log('PR не трогает штамп версии: так и надо.');
  }
}
