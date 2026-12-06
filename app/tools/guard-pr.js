// «Один PR — один мир»: PR, который меняет приложение (app/), не трогает старый сайт
// и старые листы (sheet/, aradia/, maks/ и всё остальное вне app/), и наоборот.
// Починки старых листов идут отдельными PR, приложение отдельными.
//
//   node tools/guard-pr.js origin/main     (так запускает CI)
import { execFileSync } from 'node:child_process';

/** Общие файлы, которые можно менять вместе с приложением. */
const SHARED = [/^\.github\//];

/**
 * @param {string[]} paths изменённые файлы от корня репозитория
 * @returns {{ ok: boolean, app: string[], old: string[] }}
 */
export function checkMix(paths) {
  const app = paths.filter((p) => p.startsWith('app/'));
  const old = paths.filter((p) => !p.startsWith('app/') && !SHARED.some((re) => re.test(p)));
  return { ok: !(app.length && old.length), app, old };
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const base = process.argv[2] || 'origin/main';
  // quotePath=false: русские имена файлов (app/КАРТА-МЕХАНИК.md) git иначе отдаёт в кавычках и \320…, и они не начинаются с app/
  const out = execFileSync('git', ['-c', 'core.quotePath=false', 'diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' });
  const paths = out.split('\n').filter(Boolean);
  const res = checkMix(paths);
  if (!res.ok) {
    console.error(
      'Этот PR меняет и приложение (app/), и старый сайт. Раздели на два PR.\n' +
        'Файлы старого сайта в этом PR:\n  ' +
        res.old.join('\n  ')
    );
    process.exit(1);
  }
  console.log(
    res.app.length
      ? `PR меняет только приложение (${res.app.length} файлов): старые листы не тронуты.`
      : `PR не трогает приложение (${res.old.length} файлов старого сайта).`
  );
}
