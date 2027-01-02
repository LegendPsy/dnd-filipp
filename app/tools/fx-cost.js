// СКОЛЬКО СТОИТ КАДР ЭФФЕКТА: ловит рывки, которых браузер проверок сам не показывает (почему и как: tests/helpers/fx-cost.js).
//   node tools/fx-cost.js /tmp/fx.jsonl              все эффекты: сцены листа (из проверок live*.test.js) и рисунки окна броска; около получаса
//   node tools/fx-cost.js /tmp/fx.jsonl dragon       только дела, в имени которых есть это слово (можно выражением: 'web|haste')
//   node tools/fx-cost.js --show /tmp/fx.jsonl [clip] таблица готового замера, самые тяжёлые сверху (столбец для порядка: clip, shadow, px, ops, js, draw, prog)
// Столбцы: числа одного из самых тяжёлых кадров сцены (тяжелее него один из двадцати), prog за всю сцену.
//  clip вырезаний по контуру, shadow теней с размытием, px миллионов закрашенных точек на экране айфона, ops рисований, js и draw мс на этой машине
//  (сравнивать только между собой: видеокарты здесь нет), prog рисунков видеокарты, собранных прямо во время сцены (должно быть 0), start мс самого нажатия.
// Что айфону тяжело, а что нет, и пределы: docs/ПРАВИЛА-ЭФФЕКТОВ.md, раздел 5. Сторож пределов: tests/ui/fx-cost.test.js.
import { spawn } from 'node:child_process';
import { appendFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { sumOf } from '../tests/helpers/fx-cost.js';

const args = process.argv.slice(2);
if (args[0] === '--show') {
  const key = args[2] || 'clip', rows = readFileSync(args[1], 'utf8').trim().split('\n').map((l) => { const d = JSON.parse(l); return { name: d.name.slice(0, 60), ...sumOf(d.frames) }; });
  console.log(`дел: ${rows.length}`);
  console.table(rows.sort((/** @type {any} */ a, /** @type {any} */ b) => b[key] - a[key]).slice(0, 40));
} else {
  const out = args[0], only = args[1] || '';
  if (!out) throw new Error('куда писать замер? например: node tools/fx-cost.js /tmp/fx.jsonl dragon');
  rmSync(out, { force: true }); writeFileSync(out, '');
  const dir = new URL('../tests/ui/', import.meta.url), files = readdirSync(dir).filter((f) => /^live.*\.test\.js$/.test(f) && /live-part\.js|playAll\(/.test(readFileSync(new URL(f, dir), 'utf8'))).map((f) => `tests/ui/${f}`);
  const run = (/** @type {string[]} */ a) => new Promise((done) => spawn(process.execPath, a, { cwd: new URL('..', import.meta.url), stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, FX_COST: out, ...(only ? { FX_ONLY: only } : {}) } }).on('exit', done));
  await run(['--test', '--test-concurrency=3', '--test-name-pattern=следов|ровно таким|лишнее действие', ...files]);
  const { launch, waitReady } = await import('../tests/helpers/browser.js'), { startServer } = await import('../tests/helpers/server.js'), { rollsPage } = await import('../tests/helpers/fx-rolls.js');
  const server = await startServer(), browser = await launch();
  const { names, play } = await rollsPage(browser, server, waitReady), re = new RegExp(only);
  for (const n of names.filter((/** @type {string} */ x) => re.test(x))) appendFileSync(out, JSON.stringify(await play(n)) + '\n');
  await browser.close(); await server.close();
  console.log(`готово: node tools/fx-cost.js --show ${out}`);
  process.exit();
}
