// Части проверок для GitHub: тяжёлые браузерные проверки идут одновременно
// на разных машинах, каждая часть на своей. Сами проверки те же, что в `npm test`;
// меняется только то, где и сколько их идёт сразу.
//
//   node tools/test-part.js --matrix   список частей для GitHub (JSON)
//   node tools/test-part.js <часть>    запустить одну часть (как на GitHub)
//   node tools/test-part.js --list     какие файлы в какой части
//   node tools/test-part.js --docs-only origin/main   true, если в PR только документы
//
// Надёжность: всё, что не названо в PARTS, само попадает в часть «rest» (живые эффекты в «live»). Новый
// файл проверок не может потеряться; файл из PARTS, которого больше нет, это
// ошибка (а не тихий пропуск). Внутри части файлы идут по одному, как в `npm test`:
// замеры скорости не делят процессор с другими проверками.
import { readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('..', import.meta.url));

/**
 * Тяжёлые файлы (программный WebGL в браузере, минуты на файл): у каждой части
 * своя машина. Время на GitHub, примерно: каждая часть 2–4 минуты.
 * @type {Record<string, string[]>}
 */
export const PARTS = {
  'damage-necro': ['tests/body/damage-necro.test.js'],
  'damage-webgl': ['tests/body/damage-webgl.test.js'],
  'damage-kinds': ['tests/body/damage-kinds.test.js'],
  'damage-crazy': ['tests/body/damage-crazy.test.js'],
  'damage-light': ['tests/body/damage-light.test.js'],
  'damage-dice': ['tests/body/damage-dice.test.js'],
  'dice-carry': ['tests/body/dice-carry.test.js'],
  'motes-stand': ['tests/body/motes-stand.test.js'],
  // «Можно ещё к этому броску», умения «после промаха», «Назад», любой бросок: настоящий WebGL (~4 минуты)
  // сверка «окно броска показывает всё, что знает ядро» на 250 героях (~1 минута, 2026-12-20)
  'roll-more': ['tests/ui/roll-boost.test.js', 'tests/ui/roll-more.test.js', 'tests/ui/roll-miss.test.js', 'tests/ui/roll-back.test.js', 'tests/ui/roll-any.test.js', 'tests/ui/roll-idle.test.js', 'tests/core/tray-audit.test.js'],
  // «Бросок на листе»: настоящий WebGL, оба режима броска на четырёх телефонах (~1–3 минуты, 2026-12-23)
  // окно применения (от нажатия до урона одно окно): тот же WebGL, ~2 минуты (2026-12-23)
  // броски спрашивают «попал или мимо», в «Бросаю сам» до броска итога не видно (~1 минута, 2026-12-23)
  roll2: ['tests/ui/roll2.test.js', 'tests/ui/use2.test.js', 'tests/ui/damage-less.test.js', 'tests/ui/ritual.test.js', 'tests/ui/roll-ask.test.js', 'tests/ui/tap-ios.test.js', 'tests/ui/empowered.test.js'],
  // «Персонаж»: герои всех 13 классов на трёх уровнях, покой и бой с состояниями (~5 минут, 2026-12-23)
  char2: ['tests/ui/char2.test.js', 'tests/ui/bag2.test.js', 'tests/ui/gear2.test.js'],
  // «Отыгрыш»: все расы и предыстории, герои всех классов (~3 минуты, 2026-12-23)
  talk2: ['tests/ui/talk2.test.js'],
  // создание, магия, плитки (отделено от ui-drawers 2026-12-22: вместе шли ~8 минут)
  'ui-create': ['tests/ui/create.test.js', 'tests/ui/one-tile.test.js', 'tests/ui/tile-size.test.js', 'tests/ui/tile-spend.test.js'],
  // шторки, вкладки, создание: ~3 минуты; без них «rest» упирался в 15 минут (2026-12-13) ; значки запасов на всех экранах (~1 минута, 2026-12-15)
  // умения «само» пометкой у героев всех классов (~1,5 минуты, 2026-12-19)
  // правая шторка: герои всех классов на двух телефонах (~2 минуты, 2026-12-23)
  // нижняя панель вкладок (~20 секунд, 2026-12-23)
  // «Призванные»: лист каждого существа правил на узком телефоне (~1 минута, 2026-12-23)
  'ui-drawers': ['tests/ui/auto-mark.test.js', 'tests/ui/res-everywhere.test.js', 'tests/ui/swipe-drag.test.js', 'tests/ui/tab-order.test.js', 'tests/ui/magic2.test.js', 'tests/ui/side2.test.js', 'tests/ui/tabbar2.test.js', 'tests/ui/gaps.test.js', 'tests/ui/summon2.test.js'],
  // экраны «Боя», сумки, хитов и обход всех экранов на латиницу (~2 минуты одна она): «rest» снова упирался в 15 минут (2026-12-14)
  // стенд, замер скорости, обновление, старые телефоны (~2 минуты): «rest» снова упирался в 15 минут (2026-12-15)
// обход героев всех классов по экранам и нажатиям, отказы без молчания (~10 минут, 2026-12-19)
  // применили — карточка закрылась: умения пяти классов подряд; окна с режимами (~3 минуты, 2026-12-23)
  'use-close': ['tests/ui/use-close.test.js', 'tests/ui/modes.test.js'],
  'ui-holes': ['tests/ui/sweep.test.js', 'tests/ui/refuse.test.js'],
  // обход окон, открытых с вкладок (~5 минут), и экранов вне листа: главная, создание (~2 минуты, 2026-12-19)
  'ui-windows': ['tests/ui/sweep-drawers.test.js'],
  // «Назад» в каждом окне: обход всех переходов «окно из окна» у пяти героев (~3 минуты, 2026-12-23)
  'ui-back': ['tests/ui/window-back.test.js'],
  'ui-outside': ['tests/ui/sweep-screens.test.js'],
  // новый уровень: плюс, окно, «Путь героя» и все 13 классов с 1 до 20 нажатиями (~2 минуты, 2026-12-23)
  level: ['tests/ui/level.test.js', 'tests/ui/path.test.js', 'tests/ui/level-all.test.js'],
  // одна кнопка — один вид: обход вкладок, шторок и окон, сверка вида и дел (~3–5 минут, 2026-12-23)
  'same-buttons': ['tests/ui/same-buttons.test.js'],
  // витрина элементов: обход приложения и сверка каждого образца (~3 минуты, 2026-12-26)
  show: ['tests/ui/show.test.js'],
  // кнопки использования сверху: обход всех шторок 5 героев на iPhone SE (~8–16 минут, 2026-12-20); в «rest» вытеснял её за 25 минут
  'ui-acts': ['tests/ui/sweep-acts.test.js'],
  'shell-perf': ['tests/body/perf.test.js', 'tests/body/stand.test.js', 'tests/body/dice-stand.test.js', 'tests/shell/update.test.js', 'tests/shell/old-phones.test.js'],
  // палец и ряды на всех телефонах, атака в 5 касаний, «Экипировка» и метание, справка, шторки (~4 минуты):
  // «rest» дошёл до 14,5 минуты на main и упёрся в 15 с новой «Экипировкой» (2026-12-19)
  'ui-sheet': ['tests/ui/touch.test.js', 'tests/ui/attack-quick.test.js', 'tests/ui/rows.test.js', 'tests/ui/gear.test.js', 'tests/ui/throw.test.js', 'tests/ui/two-weapon.test.js', 'tests/ui/tab-help.test.js', 'tests/ui/mode-once.test.js'],
  // окна выбора «на Бое»: выбрано = показано у 4 героев на 2 телефонах, окно с запасами (~2 минуты):
  // «rest» на main шёл 12,5–14 минут и упёрся в 15 с этой проверкой (2026-12-19)
  // каждое место окна занимается: 13 классов на 2 телефонах, поля сами и с пустого (~1,5 минуты, 2026-12-23)
  'ui-pick': ['tests/ui/pick-places.test.js', 'tests/ui/pick-shown.test.js', 'tests/ui/res.test.js', 'tests/ui/pick-drag.test.js', 'tests/ui/places.test.js'],
  // робот смесей: правила 2014 и 2024 за 296 столами (~40 минут на всё, 2027-01-02)
  'rules-mix': ['tests/rules/mix-walk-all.test.js'],
  // «Обучение»: каждый урок пройден касанием, четыре экрана (~4 минуты каждый, 2026-12-26)
  'learn-phone': ['tests/ui/learn-phone.test.js', 'tests/ui/learn.test.js'],
  'learn-phone2': ['tests/ui/learn-phone2.test.js'],
  'learn-small': ['tests/ui/learn-small.test.js'],
  'learn-small2': ['tests/ui/learn-small2.test.js'],
  'learn-tablet': ['tests/ui/learn-tablet.test.js'],
  'learn-tablet2': ['tests/ui/learn-tablet2.test.js'],
  'learn-desk': ['tests/ui/learn-desk.test.js'],
  'learn-desk2': ['tests/ui/learn-desk2.test.js'],
  // и по-своему: игрок вписывает и выбирает не то, что предложено (~3 минуты)
  'learn-own': ['tests/ui/learn-own.test.js'],
  // самый долгий набор живых эффектов: 59 сцен на трёх экранах (~14 минут, 2026-12-26), остальные ниже, в LIVE
  'live-more': ['tests/ui/live-more.test.js'],
  // первый набор, 9 минут в трёх проверках: третьим файлом в `live-12` доводил её до 23–25 минут из 25 (2026-12-27)
  'live-first': ['tests/ui/live.test.js'],
  // третий набор в одиночку идёт 11 минут
  'live-own': ['tests/ui/live-own.test.js'],
  // планшет и компьютер: «Бой» пяти героев на восьми размерах (~1,5 минуты, 2026-12-25)
  wide: ['tests/ui/wide.test.js', 'tests/ui/wide-keys.test.js'],
  'ui-screens': ['tests/ui/no-latin.test.js', 'tests/ui/fight.test.js', 'tests/ui/fight-foot.test.js', 'tests/ui/bag.test.js', 'tests/ui/on-me.test.js', 'tests/ui/hp-sheet.test.js', 'tests/ui/actions.test.js'],
};
export const REST = 'rest';

/** На столько машин делится «rest»: файлы раздаются по очереди. */
const REST_JOBS = 5; // 2026-12-28: на четырёх вторая шла 23 минуты из 25

/**
 * Живые эффекты: каждая часть общей работы приносит свой файл `live-part-*`, поэтому они собираются сюда сами
 * (иначе за двадцать частей «rest» перестал бы укладываться в 25 минут, 2026-12-26). Станет долго: прибавить машину.
 * Три (и свой набор 'live-more') с 2026-12-26: каждый эффект играется ещё на планшете и компьютере,
 * на двух машинах вышло больше 25 минут.
 * Четырнадцать с 2026-12-27: общая работа над эффектами влита (46 файлов вместо 11), вместе это около трёх часов проверок.
 */
export const LIVE = 'live';
const LIVE_FILE = /^tests\/ui\/live[^/]*\.test\.js$/;
const LIVE_JOBS = 20;
/**
 * Самые долгие файлы живых эффектов, минуты (2026-12-27); не названные около пяти. Раздача по очереди сводила
 * три долгих на одну машину, и она упиралась в 25 минут: теперь следующий файл берёт та, у которой работы меньше.
 * @type {Record<string, number>}
 */
const LIVE_LONG = {
  items2: 13, spells78: 11, spells6a: 11, races3: 11, sorcerer: 10, races2: 10, wizard: 9, spells67: 9, spells3b: 9, races: 9, 'surge-b': 8,
  spells5a: 8, spells3a: 8, paladin: 8, meta: 8, common: 8, 'surge-a': 7, spells89: 7, spells5b: 7, spells2b: 7, feats: 7, spells4b: 6, spells4a: 6,
  spells2a: 6, spells1b: 6, rogue: 6, fighter: 6, cleric2: 6, bard: 6,
};

/**
 * Долгая часть, где почти всё время в нескольких проверках одного файла (`file`), делится ПО НАЗВАНИЯМ проверок.
 * Каждый образец (регулярное выражение) получает свою машину с этим файлом, а ещё одна, последняя, берёт все
 * файлы части и всё, что не подошло ни под один образец. Поэтому новая или переименованная проверка не теряется.
 * Файл без единой подходящей проверки давать машине НЕЛЬЗЯ: node запускает after раньше, чем закончился before,
 * сервер остаётся открытым и часть висит до лимита времени.
 * @type {Record<string, {file: string, patterns: string[]}>}
 */
export const SLICES = {
  'rules-mix': { file: 'tests/rules/mix-walk-all.test.js', patterns: ['часть 1 из 4$', 'часть 2 из 4$', 'часть 3 из 4$'] },
  // два обхода нажатиями по 3,5–5,5 минуты и обходы вида (~5 минут вместе)
  'ui-holes': { file: 'tests/ui/refuse.test.js', patterns: ['ни нажатий в пустоту — чародей$', 'ни нажатий в пустоту — друидка$'] },
  // 5 героев, по двое сразу
  'ui-acts': { file: 'tests/ui/sweep-acts.test.js', patterns: ['во всех шторках — (чародей|art20|berserk)$'] },
};

/** Все файлы проверок (tests/**\/*.test.js), пути от app/. @param {string} [dir] */
export function allTests(dir = APP) {
  /** @type {string[]} */
  const out = [];
  /** @param {string} d */
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'node_modules' && e.name !== 'out') walk(p);
      } else if (e.name.endsWith('.test.js')) out.push(relative(dir, p).split('\\').join('/'));
    }
  };
  walk(join(dir, 'tests'));
  return out.sort();
}

/**
 * Файлы по частям; бросает ошибку, если файл из PARTS пропал или назван дважды.
 * @param {string} [dir]
 * @returns {Record<string, string[]>}
 */
export function split(dir = APP) {
  const all = allTests(dir);
  const named = Object.values(PARTS).flat();
  const missing = named.filter((f) => !existsSync(join(dir, f)));
  if (missing.length) throw new Error('В tools/test-part.js названы файлы, которых нет:\n  ' + missing.join('\n  '));
  const twice = named.filter((f, i) => named.indexOf(f) !== i);
  if (twice.length) throw new Error('В tools/test-part.js файл назван в двух частях:\n  ' + twice.join('\n  '));
  const free = all.filter((f) => !named.includes(f));
  return { ...PARTS, [LIVE]: free.filter((f) => LIVE_FILE.test(f)), [REST]: free.filter((f) => !LIVE_FILE.test(f)) };
}

/**
 * Машины GitHub: имя, файлы и отбор проверок по названию. Долгие идут первыми.
 * @param {string} [dir]
 * @returns {Record<string, {files: string[], filter: string[]}>}
 */
export function jobs(dir = APP) {
  const parts = split(dir);
  /** @type {Record<string, {files: string[], filter: string[]}>} */
  const out = {};
  for (let i = 0; i < REST_JOBS; i++) out[`${REST}-${i + 1}`] = { files: parts[REST].filter((_, k) => k % REST_JOBS === i), filter: [] };
  const time = (/** @type {string} */ f) => LIVE_LONG[f.replace(/^.*live-part-|\.test\.js$/g, '')] || 5;
  const live = Array.from({ length: LIVE_JOBS }, () => ({ files: /** @type {string[]} */ ([]), min: 0 }));
  for (const f of [...parts[LIVE]].sort((a, b) => time(b) - time(a))) {
    const free = live.reduce((a, b) => (b.min < a.min ? b : a));
    free.files.push(f);
    free.min += time(f);
  }
  live.forEach(({ files }, i) => { out[`${LIVE}-${i + 1}`] = { files, filter: [] }; });
  for (const [name, { file, patterns }] of Object.entries(SLICES)) {
    const files = parts[name];
    if (!files.includes(file)) throw new Error(`SLICES: в части «${name}» нет файла ${file}`);
    patterns.forEach((re, i) => { out[`${name}-${i + 1}`] = { files: [file], filter: [`--test-name-pattern=${re}`] }; });
    out[`${name}-${patterns.length + 1}`] = { files, filter: patterns.map((re) => `--test-skip-pattern=${re}`) };
  }
  for (const [name, files] of Object.entries(parts)) if (name !== REST && name !== LIVE && !SLICES[name]) out[name] = { files, filter: [] };
  return out;
}

/**
 * PR только с документами: браузерные проверки ему не нужны (ни одна проверка эти файлы не читает).
 * Список нарочно узкий; пустой список документами не считается.
 * @param {string[]} paths изменённые файлы от корня репозитория
 */
export function docsOnly(paths) {
  return paths.length > 0 && paths.every((p) => p.startsWith('app/docs/') || p === 'app/README.md');
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const arg = process.argv[2];
  if (arg === '--docs-only') {
    // --no-renames: перенос кода в папку документов виден и как удаление кода
    const out = execFileSync('git', ['-c', 'core.quotePath=false', 'diff', '--name-only', '--no-renames', `${process.argv[3] || 'origin/main'}...HEAD`], { encoding: 'utf8' });
    console.log(docsOnly(out.split('\n').filter(Boolean)));
  } else {
    const all = jobs();
    if (arg === '--matrix') {
      console.log(JSON.stringify(Object.keys(all)));
    } else if (arg === '--list') {
      for (const [name, { files, filter }] of Object.entries(all)) console.log([name + ':', ...filter, ...files].join('\n  '));
    } else if (arg && all[arg]) {
      const { files, filter } = all[arg];
      console.log(`Часть «${arg}»: ${files.length} файлов ${filter.join(' ')}`);
      const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...filter, ...files], { cwd: APP, stdio: 'inherit' });
      process.exit(r.status ?? 1);
    } else {
      console.error(`Нет такой части: ${arg ?? '(не указана)'}. Есть: ${Object.keys(all).join(', ')}`);
      process.exit(1);
    }
  }
}
