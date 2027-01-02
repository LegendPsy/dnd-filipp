// Список эффектов: всё, где в приложении нужен эффект, и что из этого уже нарисовано. Собирается заново при каждом запуске.
//
//   node tools/fx-list.js status                          сколько готово и сколько осталось по разделам
//   node tools/fx-list.js list <раздел> [--all] [--grp "Варвар"]   что ещё не нарисовано (--all: всё, с причинами «не нужен»)
//   node tools/fx-list.js find <слово>                    строки с этим словом
//   node tools/fx-list.js press                           нажать всё у героев всех подклассов и сверить со списком (~минута)
//   … --table 2024                                        то же для записей 2024 года (tools/table-arg.js)
//   node tools/fx-list.js json <файл>                     весь список файлом, для страницы Алексея
//
// Как список устроен: tools/fx/rows.js; решения «не нужен» и события: tools/fx/tables.js; что нарисовано: tools/fx/now.js.
// Нарисовали эффект заклинания или умения — в список ничего писать не надо, он видит это по коду эффектов. Нарисовали
// событие, бросок или окно — сменить у его строки в tables.js gap на has (или 'none' на 'own') и назвать эффект.
import { writeFileSync } from 'node:fs';
import { tableArg } from './table-arg.js';
import { BEATS, ENDS, SECS, countOf, drawsLeft, fxRows, glassCount } from './fx/rows.js';
import { pressAll } from './fx/press.js';

const args = process.argv.slice(2), { bundle, rules } = tableArg(args);
/** @param {string} name */
const flag = (name) => { const i = args.indexOf(`--${name}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const g = args.indexOf('--grp'), grp = g < 0 ? '' : args.splice(g, 2)[1], all = flag('all');
const [cmd = 'status', what = ''] = args;
const rows = fxRows(bundle, rules);
const MARK = { done: 'готово', wait: 'ждёт', part: 'общий', todo: 'пусто', no: 'не нужен', as: 'играет другая строка' };
const GLASS = { own: '', wait: ', материал ждёт вливания', none: ', материала ✗' };
/** Осталась работа: сцена или материал под стеклом. @param {import('./fx/rows.js').Row} r */
const open = (r) => r.st === 'part' || r.st === 'todo' || (r.glass?.now === 'none' && r.st !== 'as');
/** @param {import('./fx/rows.js').Row} r */
const line = (r) => `${MARK[r.st].padEnd(9)} ${r.n}${r.src ? ` (${r.src})` : ''} | ${r.beats.map(([b, s]) => `${/** @type {any} */ (BEATS)[b]}${s === 'own' ? '' : s === 'common' ? ' ~' : ' ✗'}`).join(', ')}${r.why ? ` | ${r.why}` : ''}${r.about ? ` | ${r.about}` : ''}${r.glass ? ` | ПЛИТКА ВКЛЮЧЕНА ${ENDS[r.glass.end]}${GLASS[r.glass.now]}` : ''} | ${r.k}`;

if (cmd === 'status') {
  console.log('раздел'.padEnd(48), 'всего  готово  ждёт вливания  общий  пусто  другая строка  не нужен  рисунков осталось  материалов осталось');
  for (const [id, n] of [...SECS, ['', 'ВСЕГО']]) {
    const l = id ? rows.filter((r) => r.sec === id) : rows, c = countOf(l);
    console.log(n.padEnd(48), [c.all, c.done, c.wait, c.part, c.todo, c.as, c.no, drawsLeft(l), glassCount(l).left].map((x, i) => String(x).padStart([5, 7, 14, 6, 6, 14, 9, 10, 20][i])).join(' '));
  }
} else if (cmd === 'list') for (const r of rows.filter((x) => x.sec === what && (!grp || x.grp === grp) && (all || open(x)))) console.log(line(r));
else if (cmd === 'find') for (const r of rows.filter((x) => `${x.k} ${x.n} ${x.src || ''}`.toLowerCase().includes(what.toLowerCase()))) console.log(line(r));
else if (cmd === 'json') writeFileSync(what || 'fx-list.json', JSON.stringify(rows));
else if (cmd === 'press') {
  const { tried, pressed, on, idle, lost } = pressAll(bundle, rules, rows);
  console.log(`Дел у героев: ${tried}, сработало при нажатии: ${pressed}. Случилось, а в списке этого нет: ${lost.length}`);
  for (const x of lost) console.log(`  ${x}`);
  console.log(`Включило свою плитку: ${on}. В списке включается, а при нажатии нет: ${idle.length}${idle.length ? ` (${idle.join(', ')})` : ''}`);
  process.exit(lost.length ? 1 : 0);
} else { console.error(`Не знаю команды: ${cmd}`); process.exit(1); }
