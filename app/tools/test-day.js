// Какие проверки нужны ЭТОЙ правке. Полный набор идёт около 45 минут, поэтому на PR запускается только то, что правка
// может задеть, а всё целиком — раз в сутки ночью на main и по кнопке (.github/workflows/app.yml, просьба Алексея 2026-12-31).
//
//   node tools/test-day.js --why origin/main    что запустится на эту правку и почему, словами
//   node tools/test-day.js --plan origin/main   то же для GitHub (JSON): машины и файлы
//   node tools/test-day.js --full               полный набор для GitHub (JSON), деление из tools/test-part.js
//   PLAN='…' node tools/test-day.js --run day-1 запустить одну машину из такого списка
//
// Ни одна проверка здесь не удалена и не ослаблена: чего нет днём, то есть ночью. Как выбирается (правило «не ясно — бери больше»):
//  1. Проверки без браузера (правила, ядро, хранение) идут всегда: они быстрые, одна машина. Долгая среди них одна, она в NIGHT.
//  2. Файл приложения, про который ничего особенного не сказано, задевает ВСЕ экраны: идут все экраны, кроме NIGHT.
//     Так нарочно: за декабрь правка одного экрана чаще всего ломала проверку соседнего.
//  3. Отдельный уголок приложения (AREAS): его экраны и общий набор COMMON.
//  4. NIGHT — самые долгие обходы. Днём идут, только когда правят их предмет (when).
//  5. Живые эффекты: сцена одной части — проверки этой части; общее для эффектов — все проверки эффектов.
//  6. Изменённый файл проверки идёт всегда, даже ночной; общий помощник проверок — все, кто его берёт.
//  7. Файлы сайта вне app/ приложение не читает (tests/shell/isolation.test.js): проверок приложения им не нужно.
// Ушла поломка в ночь — допишите её сюда: в when нужной строки NIGHT или в COMMON.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allTests, docsOnly, jobs } from './test-part.js';

const APP = fileURLToPath(new URL('..', import.meta.url));

/** Сколько машин брать на одну правку: GitHub даёт двадцать сразу на всё, две остаются штампу и выкладке. */
const MACHINES = 18;
/** Сколько минут работы класть на машину, если машин хватает. */
const MINUTES = 6;

/** Имена проверок → пути. @param {string} dir @param {string} names */
const T = (dir, names) => names.trim().split(/\s+/).map((n) => `tests/${dir}/${n}.test.js`);

/** Общий набор: лист, бой, броски, сумка и обходы всех экранов. Его берёт и правка одного уголка. */
export const COMMON = [
  ...T('ui', 'sweep same-buttons no-latin touch rows tile-size css-has skin-clean frame-safe sheet sample fight fight-read attack-quick'),
  ...T('ui', 'use-close roll-ask asks desc char2 magic2 gear bag one-sign second-class-seen second-class-mind second-class-path'),
  ...T('ui', 'skin-look'),
  ...T('shell', 'loader phones viewport'),
];

/**
 * Отдельные уголки приложения: правка здесь не требует всех экранов. Нет строки — значит, задето всё.
 * bare: код приложения не меняется, общий набор тоже не нужен.
 * @type {{what: string, re: RegExp, tests: string[], bare?: boolean}[]}
 */
export const AREAS = [
  { what: 'обучение', re: /^engine\/ui\/learn\//, tests: [] }, // все learn-* добавит NIGHT
  { what: 'главное меню', re: /^engine\/ui\/(home\/|home\.js|home-sheet\.js|home-menu\.css)/, tests: T('ui', 'home home-parts account sweep-screens hero-safe hero-corners wide wide-keys drawer-back party-mates') },
  { what: 'создание героя', re: /^engine\/ui\/create\//, tests: T('ui', 'create sweep-screens home raise repick path level level-all win-back hero-safe marks desc-audit tile-marks card-leave wide') },
  { what: 'партия', re: /^engine\/(ui\/party(-mates)?\.(js|css)|store\/party)/, tests: T('ui', 'party party-mates party-live gaps tab-order tabbar2 summon2 sweep-drawers wide window-back') },
  { what: 'скины', re: /^skins\/(?!base\/|cut\/|fonts\/)[^/]+\//, tests: [...T('ui', 'dress frame-safe skin-look res-icons res side2 tabbar2 show one-sign'), ...T('shell', 'fresh update whole')] },
  { what: 'витрина', re: /^tools\/show\//, tests: T('ui', 'show'), bare: true },
  { what: 'инструменты', re: /^tools\/(ledger|phones|robots|sql|fx)\/|^tools\/(ledger|fx-list|mech-audit|refuse-census|mix-walk|table-arg|perf|frames|make-icons|srd-index|guard-pr|guard-stamp|test-part|test-day|night)\.js$|^tools\/[^/]+\.py$/, tests: [], bare: true },
  { what: 'данные проверок', re: /^tests\/(sources|sql|format)\//, tests: [], bare: true },
  { what: 'документы', re: /\.md$/, tests: [], bare: true },
];

/**
 * Самые долгие проверки: каждую ночь целиком, днём — когда правят их предмет. part: в день идёт остальная часть файла.
 * @type {{what: string, tests: RegExp, when: RegExp}[]}
 */
export const NIGHT = [
  { what: 'обучение на остальных экранах (на телефоне оно идёт и днём)', tests: /^tests\/ui\/learn-(small2?|tablet2?|desk2?|own)\.test\.js$/, when: /^engine\/ui\/learn\// },
  { what: 'кнопки использования во всех шторках', tests: /^tests\/ui\/sweep-acts\.test\.js$/, when: /^engine\/ui\/(cards|foot|buttons|tile)\.(js|css)$/ },
  { what: 'все расы и предыстории в «Отыгрыше»', tests: /^tests\/ui\/talk2\.test\.js$/, when: /^engine\/ui\/tabs\/(talk|character)|^(texts\/ru|rules\/2014)\/(races|backgrounds)\// },
  // каждый день идёт его быстрая часть, tests/rules/mix-walk.test.js
  { what: 'все столы из правил 2014 и 2024 (робот смесей)', tests: /^tests\/rules\/mix-walk-all\.test\.js$/, when: /^rules\/(table\.js$|2024\/.*\.js$)|^engine\/format\/allow\.js$|^engine\/core\/(table|level-fit)\.js$|^tools\/mix-walk\.js$/ },
  { what: 'урон и кубики живой панели', tests: /^tests\/body\/(damage-.*|dice-carry|dice-stand|motes-stand|stand)\.test\.js$/, when: /^engine\/(body|ui\/roll-fx)\/|^engine\/core\/dice\.js$|^stand\/[^/]+$|^tools\/(stand-pages|static-server)\.js$/ },
];

/** Долгие проверки одного файла, которые делятся по названиям; night: днём этот кусок не идёт, пока не тронут его when. */
const SLICES = /** @type {Record<string, {patterns: string[], min: number[], night?: number, when?: RegExp}>} */ ({
  'tests/ui/sweep.test.js': { patterns: ['часть 1 из 3', 'часть 2 из 3', 'часть 3 из 3'], min: [2.8, 2.8, 2.8, 0.1] },
  'tests/ui/refuse.test.js': { patterns: ['ни нажатий в пустоту — чародей$', 'ни нажатий в пустоту — друидка$'], min: [9, 6, 0.4], night: 2, when: /^engine\/ui\/(refuse|hint)\.js$|^engine\/core\/go\.js$/ },
  'tests/rules/mix-walk-all.test.js': { patterns: ['часть 1 из 2$'], min: [9, 9] },
  'tests/ui/sweep-acts.test.js': { patterns: ['во всех шторках — (чародей|art20|berserk)$'], min: [9.5, 7.8] },
});

/** Проверки живых эффектов и их код. */
const LIVE_TEST = /^tests\/ui\/live[^/]*\.test\.js$/;
const LIVE_PART = /^engine\/ui\/live\/parts\/(?!(index|mats|rolls)\.js$)/;
const LIVE_LIST = /^engine\/ui\/live\/parts\/(index|mats|rolls)\.js$/;

/** Минуты на GitHub (два прогона 2026-12-31); только чтобы ровно разложить по машинам. Не названные короткие. @type {Record<string, number>} */
const TIME = {
  'ui/sweep-acts': 17.3, 'rules/mix-walk-all': 18, 'ui/refuse': 16, 'ui/sweep': 8.6, 'body/dice-carry': 7.2, 'ui/learn-tablet': 6.5, 'ui/learn-tablet2': 6.4, 'ui/talk2': 6.2,
  'ui/learn-desk': 6, 'ui/learn-phone2': 6, 'ui/show': 5.7, 'ui/learn-small2': 5.6, 'ui/learn-phone': 5.5, 'ui/sweep-drawers': 5.5, 'ui/learn-desk2': 5.2,
  'ui/account': 4.9, 'ui/learn-small': 4.9, 'ui/learn-own': 4.6, 'ui/same-buttons': 4.6, 'ui/side2': 4.5, 'ui/auto-mark': 4.4, 'ui/char2': 4.3,
  'ui/window-back': 3.8, 'ui/tile-marks': 3.6, 'ui/magic2': 3.2, 'ui/use2': 3, 'ui/leave': 2.9, 'ui/roll2': 2.8, 'ui/summon2': 2.8, 'ui/use-close': 2.8,
  'ui/form': 2.7, 'ui/pick-places': 2.7, 'body/damage-kinds': 2.6, 'ui/no-latin': 2.5, 'body/damage-webgl': 2.4, 'body/damage-crazy': 2.3, 'ui/touch': 2.2,
  'shell/fresh': 2.1, 'ui/wide': 2.1, 'ui/gear2': 2, 'ui/places': 2, 'ui/pick-shown': 1.9, 'body/damage-dice': 1.8, 'shell/update': 1.7, 'ui/gaps': 1.7,
  'ui/bag2': 1.6, 'ui/roll-ask': 1.5, 'body/damage-light': 1.4, 'body/damage-necro': 1.4, 'ui/hero-safe': 1.4, 'ui/party-mates': 1.4, 'ui/picks': 1.4,
  'ui/res-everywhere': 1.4, 'ui/level-all': 1.3, 'shell/phones': 1.2, 'ui/hp-sheet': 1.2, 'ui/insp-roll': 1.2, 'ui/on-me': 1.2, 'ui/roll-fx': 1.2,
  'ui/rows': 1.2, 'ui/tap-ios': 1.2, 'ui/wide-keys': 1.1, 'body/perf': 1, 'ui/desc-audit': 1, 'ui/own-fighters': 1, 'ui/roll-idle': 1, 'ui/tabbar2': 1,
  'ui/win-back': 1, 'ui/own-mages': 0.9, 'ui/swipe-drag': 0.9, 'body/stand': 0.8, 'ui/attack-quick': 0.8, 'ui/cards': 0.8, 'ui/empowered': 0.8,
  'ui/fight-read': 0.8, 'ui/level': 0.8, 'ui/not-lost': 0.8, 'ui/own-artificer': 0.8, 'ui/own-item': 0.8, 'ui/party': 0.8, 'ui/soul-astral-foe': 0.8,
  'ui/fx-cost': 1.2, 'ui/skin-look': 6, 'ui/one-sign': 2, 'ui/twin-shot': 0.8, 'body/dice-stand': 0.7, 'ui/card-insides': 0.7, 'ui/create': 0.7, 'ui/drawer-acts': 0.7, 'ui/fight': 0.7, 'ui/hero-corners': 0.7,
  'ui/mode-once': 0.7, 'ui/roll-boost': 0.7, 'ui/tab-order': 0.7, 'shell/old-phones': 0.6, 'shell/virtual-phones': 0.6, 'ui/card-leave': 0.6,
  'ui/consumables': 0.6, 'ui/dress': 0.6, 'ui/home': 0.6, 'ui/now-sheet-layout': 0.6, 'ui/path': 0.6, 'ui/rage-echo-ward-drake': 0.6, 'ui/raise': 0.6,
  'ui/surge-way': 0.6,
};
/** Все проверки без браузера одним запуском, по четыре файла сразу: у машины четыре ядра, скорость они не меряют. */
const PLAIN_MIN = 6.5;
/** @param {string} f */
const minutes = (f) => TIME[f.slice(6, -8)] ?? (LIVE_TEST.test(f) ? 7 : /^tests\/(ui|shell|body)\//.test(f) ? 0.3 : 0.05);

/** Прочитанное один раз. @type {Map<string, {uses: Map<string, string[]>, usedBy: Map<string, string[]>}>} */
const LINKS = new Map();
/** Кто кого подключает внутри app/ (без legacy и зависимостей). @param {string} dir @returns {{uses: Map<string, string[]>, usedBy: Map<string, string[]>}} */
export function links(dir = APP) {
  const old = LINKS.get(dir);
  if (old) return old;
  /** @type {Map<string, string[]>} */ const uses = new Map();
  /** @type {Map<string, string[]>} */ const usedBy = new Map();
  const walk = (/** @type {string} */ d) => {
    for (const e of readdirSync(join(dir, d), { withFileTypes: true })) {
      const p = d ? `${d}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!/^(node_modules|legacy|tests\/out)$/.test(p)) walk(p); continue; }
      if (!p.endsWith('.js')) continue;
      const s = readFileSync(join(dir, p), 'utf8'), out = new Set();
      for (const m of s.matchAll(/(?:^|[\s;}])(?:import|export)\b[^'"`;]*?['"](\.[^'"]+)['"]|\bimport\(\s*['"](\.[^'"]+)['"]\s*\)/g)) {
        // import('…') в описании типа — не подключение
        if (m[2] && /@\w+|^\s*\*|\/\//.test(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index))) continue;
        out.add(normalize(join(dirname(p), m[1] || m[2])).split('\\').join('/'));
      }
      uses.set(p, [...out]);
      for (const t of out) usedBy.set(t, [...(usedBy.get(t) || []), p]);
    }
  };
  walk('');
  LINKS.set(dir, { uses, usedBy });
  return { uses, usedBy };
}

/** Всё, до чего можно дойти по стрелкам от файла, не заходя в stop. @param {Map<string, string[]>} map @param {string} from @param {(f: string) => boolean} [stop] */
function reach(map, from, stop = () => false) {
  const seen = new Set([from]), todo = [from];
  for (let f; (f = todo.pop());) for (const n of map.get(f) || []) if (!seen.has(n) && !stop(n)) { seen.add(n); todo.push(n); }
  return seen;
}

/**
 * Что запустить на эту правку.
 * @param {string[]} paths изменённые файлы от корня репозитория
 * @param {string} [dir]
 * @returns {{mode: 'none' | 'part' | 'screens' | 'full', why: string[], files: string[], night: string[], runs: Run[]}}
 *   none — приложения не касается; part — уголок; screens — все экраны; full — вообще всё. night — что из полного набора осталось на ночь
 */
export function pick(paths, dir = APP) {
  const all = allTests(dir), app = paths.filter((p) => p.startsWith('app/')).map((p) => p.slice(4));
  const why = /** @type {string[]} */ ([]);
  const say = (/** @type {string} */ s) => { if (!why.includes(s)) why.push(s); };
  const done = (/** @type {'none' | 'part' | 'screens' | 'full'} */ mode, /** @type {Iterable<string>} */ set, /** @type {string[]} */ plain = []) => {
    const files = [...set].sort(), cut = slices(files, app, mode === 'full'), one = files.filter((f) => !plain.includes(f) && !cut.some((c) => c.files[0] === f));
    /** @type {Run[]} */ const runs = [...one.map((f) => ({ files: [f], filter: [], min: minutes(f) })), ...cut];
    if (plain.length) runs.push({ files: plain, filter: [], min: PLAIN_MIN, jobs: 4 });
    return { mode, why, files, night: all.filter((f) => !files.includes(f)), runs };
  };
  // список правки не получен: берём всё
  if (!paths.length) { say('не видно, что изменилось: идёт всё'); return done('full', all); }
  // сам ход проверок: выбор и деление проверяет tests/shell/tools.test.js, остальное покажут все экраны
  const checks = paths.some((p) => p === '.github/workflows/app.yml');
  if (docsOnly(paths)) { say('только документы'); return done('none', []); }
  if (!app.length && !checks) { say('приложения правка не касается'); return done('none', []); }
  // чем ставятся и запускаются проверки
  if (app.some((p) => /^(package(-lock)?\.json|tsconfig[^/]*\.json)$/.test(p))) { say('изменились инструменты проверок: идёт всё'); return done('full', all); }

  const { uses, usedBy } = links(dir), have = new Set(all);
  const isBrowser = (/** @type {string} */ f) => reach(uses, f).has('tools/closed-browser.js') || /from 'playwright'/.test(readFileSync(join(dir, f), 'utf8'));
  const browser = all.filter(isBrowser), plain = all.filter((f) => !browser.includes(f) && !NIGHT.some((n) => n.tests.test(f))), live = all.filter((f) => LIVE_TEST.test(f));
  const heavy = (/** @type {string} */ f) => LIVE_TEST.test(f) || NIGHT.some((n) => n.tests.test(f));
  const out = new Set(plain);
  const add = (/** @type {string[]} */ list) => { for (const f of list) if (have.has(f)) out.add(f); };
  let screens = checks, common = false;
  if (checks) say('изменился ход проверок: все экраны');

  for (const p of app) {
    if (/^(sw\.js|engine\/shell\/(version|loadmap)\.js|legacy\/.*)$/.test(p)) continue; // штамп собирается заново
    if (/^docs\/|^README\.md$/.test(p)) { say('документы'); continue; }
    if (/^tests\/.*\.test\.js$/.test(p)) { add([p]); say('изменённые проверки'); continue; }
    if (/^tests\/helpers\/|^tests\/[^/]+\/[^/]+\.js$/.test(p)) { add([...reach(usedBy, p)].filter((f) => f.endsWith('.test.js'))); say(`помощник проверок ${p}: все, кто его берёт`); continue; }
    if (LIVE_PART.test(p)) {
      const own = [...reach(usedBy, p, (f) => !LIVE_PART.test(f) && !f.startsWith('tests/'))].filter((f) => LIVE_TEST.test(f));
      add(own.length ? [...own, ...T('ui', 'live live-parts live-panel')] : live);
      common = true;
      say(own.length ? 'живые эффекты этой части' : `живые эффекты: чья часть ${p}, не ясно, идут все`);
      continue;
    }
    if (LIVE_LIST.test(p) && app.some((x) => LIVE_PART.test(x))) { add(T('ui', 'live-parts')); continue; }
    const area = AREAS.find((a) => a.re.test(p));
    if (area) { add(area.tests); if (!area.bare) common = true; say(area.what); } else { screens = true; say(`все экраны: ${p}`); }
    if (p.startsWith('engine/ui/live/') || (p.startsWith('engine/body/') && [...reach(usedBy, p, (f) => !/^engine\/(body|ui\/live)\//.test(f))].some((f) => f.startsWith('engine/ui/live/')))) { add(live); say('общее для живых эффектов: все эффекты'); }
    for (const n of NIGHT) if (n.when.test(p)) { add(all.filter((f) => n.tests.test(f))); say(`${n.what}: правят их предмет`); }
  }
  if (app.some((p) => p.startsWith('engine/ui/learn/'))) add(all.filter((f) => /^tests\/ui\/learn/.test(f)));
  if (screens) add(browser.filter((f) => !heavy(f)));
  if (common) add(COMMON);
  return done(screens ? 'screens' : 'part', out, plain);
}

/** @typedef {{files: string[], filter: string[], min: number, jobs?: number}} Run Один запуск node --test; jobs — сколько файлов сразу (обычно один: замеры скорости не делят процессор). */

/**
 * Файлы, которые делятся по названиям проверок. Остаток (всё, что не подошло под образцы) берёт последний кусок: новая проверка не теряется.
 * @param {string[]} files @param {string[]} app изменённые файлы от app/ @param {boolean} full
 * @returns {Run[]}
 */
function slices(files, app, full) {
  return Object.entries(SLICES).filter(([f]) => files.includes(f)).flatMap(([file, { patterns, min, night = 0, when }]) => {
    const skip = !full && night && !app.includes(file) && !app.some((p) => when?.test(p)) ? night : 0;
    return [...patterns.map((re, i) => ({ files: [file], filter: [`--test-name-pattern=${re}`], min: min[i] })).slice(skip),
      { files: [file], filter: patterns.map((re) => `--test-skip-pattern=${re}`), min: min[patterns.length] }];
  });
}

/**
 * Разложить по машинам: долгие первыми, следующий берёт та, у которой работы меньше. Файлы без отбора идут одним запуском.
 * @param {Run[]} runs @returns {Record<string, Run[]>}
 */
export function pack(runs) {
  const total = runs.reduce((s, r) => s + r.min, 0), n = Math.min(MACHINES, Math.max(1, Math.ceil(total / MINUTES)), runs.length);
  const cars = Array.from({ length: n }, () => ({ min: 0, runs: /** @type {Run[]} */ ([]) }));
  for (const r of [...runs].sort((a, b) => b.min - a.min)) {
    const car = cars.reduce((a, b) => (b.min < a.min ? b : a));
    car.min += r.min;
    const same = car.runs.find((x) => !x.filter.length && !x.jobs);
    if (!r.filter.length && !r.jobs && same) { same.files.push(...r.files); same.min += r.min; } else car.runs.push({ ...r, files: [...r.files] });
  }
  return Object.fromEntries(cars.map((c, i) => [`day-${i + 1}`, c.runs]));
}

/** Полный набор: то же деление, что в tools/test-part.js. @returns {Record<string, Run[]>} */
export const fullPlan = () => Object.fromEntries(Object.entries(jobs()).map(([name, { files, filter }]) => [name, [{ files, filter, min: 0 }]]));

/** Изменённые файлы. --no-renames: перенос виден и как удаление. @param {string} base */
const changed = (base) => execFileSync('git', ['-c', 'core.quotePath=false', 'diff', '--name-only', '--no-renames', `${base}...HEAD`], { cwd: join(APP, '..'), encoding: 'utf8' }).split('\n').filter(Boolean);

/** Итог словами. @param {ReturnType<typeof pick>} p */
function words(p) {
  if (p.mode === 'none') return 'Правка не касается приложения: его проверки не нужны.';
  const cars = Object.values(pack(p.runs)), cut = p.runs.filter((r) => SLICES[r.files[0]]?.night && r.filter.length).map((r) => r.files[0]);
  const half = Object.entries(SLICES).filter(([f, s]) => s.night && cut.filter((x) => x === f).length === s.patterns.length + 1 - s.night).map(([f]) => f);
  return [
    `${{ part: 'Проверки уголка', screens: 'Все экраны без самых долгих обходов', full: 'Полный набор' }[p.mode]}: ${p.files.length} файлов из ${p.files.length + p.night.length}, машин ${cars.length}, около ${Math.ceil(Math.max(...cars.map((c) => c.reduce((s, r) => s + r.min, 0))) + 1.5)} минут.`,
    'Почему: ' + p.why.slice(0, 12).join('; ') + (p.why.length > 12 ? `; и ещё ${p.why.length - 12}` : '') + '.',
    p.night.length || half.length ? `На ночь осталось файлов: ${p.night.length}${half.length ? `, и часть ${half.join(', ')}` : ''}. Всё целиком сейчас: Actions → «Приложение — проверки» → Run workflow.` : '',
  ].filter(Boolean).join('\n');
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const [arg, value] = process.argv.slice(2);
  if (arg === '--why') console.log(words(pick(changed(value || 'origin/main'))));
  else if (arg === '--full') console.log(JSON.stringify({ mode: 'full', jobs: fullPlan() }));
  else if (arg === '--plan') {
    const p = pick(changed(value || 'origin/main'));
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, words(p).split('\n').join('\n\n') + '\n');
    console.log(JSON.stringify({ mode: p.mode, jobs: p.mode === 'full' ? fullPlan() : p.mode === 'none' ? {} : pack(p.runs) }));
  } else if (arg === '--run') {
    const runs = /** @type {Run[] | undefined} */ (JSON.parse(process.env.PLAN || '{}').jobs?.[value]);
    if (!runs?.length) { console.error(`Нет такой машины: ${value}`); process.exit(1); }
    let bad = 0;
    for (const { files, filter, jobs: together = 1 } of runs) {
      const lost = files.filter((f) => !existsSync(join(APP, f)));
      if (!files.length || lost.length) { console.error(`Нет файлов: ${lost.join(', ')}`); bad = 1; continue; }
      console.log(`${value}: ${files.length} файлов ${filter.join(' ')}`);
      const r = spawnSync(process.execPath, ['--test', `--test-concurrency=${together}`, ...filter, ...files], { cwd: APP, stdio: 'inherit' });
      if (r.status !== 0) bad = r.status || 1;
    }
    process.exit(bad);
  } else { console.error('Как запускать: --why, --plan, --full или --run (начало файла)'); process.exit(1); }
}
