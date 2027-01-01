// ОДНА КНОПКА ВЕЗДЕ ОДИНАКОВАЯ (Алексей 2026-12-23: «если есть кнопка, она везде должна быть одинаковая… искоренить,
// и чтобы в будущем, когда я что-то попрошу переделать, это тоже не повторилось случайно»). Четыре закона и чем их держим:
//  1. ОДНА ДЕТАЛЬ — ОДИН ФАЙЛ. Общую кнопку создаёт только её файл (engine/ui/parts-list.js), экраны зовут функцию.
//  2. ОДНО ДЕЛО — ОДНА КНОПКА НА ЭКРАНЕ. Две плитки одного умения или заклинания, два входа в одно окно — ошибка.
//     На РАЗНЫХ экранах повторять кнопку можно, если так решили: такие повторы записаны в REPEATS с причиной.
//  3. ЭЛЕМЕНТ ТОЛЬКО ИЗ КАТАЛОГА. Всё нажимаемое и все поля несут класс из parts-list.js: в коде это смотрит проверка ниже,
//     на экране — helpers/touch.js во всех обходах (вкладки, окна, создание героя, новый уровень).
//  4. ОДНА ПОДПИСЬ — ОДИН ВИД. Обход вкладок, шторок и окон записывает высоту, рамку, заливку, шрифт, цвет и значок
//     всего нажимаемого; одна и та же подпись в одном состоянии везде должна выглядеть одинаково.
// Проверка упала: не дописывайте сюда исключение, а возьмите кнопку из общего файла (kit.js, foot.js, modes.js, tile.js).
// Исключение — только когда это правда разные вещи с одним словом, и всегда с причиной.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { still, crawl, keyOf } from '../helpers/looks.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces, actsOnce } from '../../engine/core/places.js';
import { ACT_WHEN } from '../../engine/ui/tile.js';
import { CATALOG, PARTS } from '../../engine/ui/parts-list.js';

const UI = fileURLToPath(new URL('../../engine/ui/', import.meta.url));

/**
 * ДЕЛО ДРУГОЕ, СЛОВО ТО ЖЕ: такие детали сверяются только между собой. Подходит, когда совпали все названные поля:
 * cls — класс детали, inn — рамка вокруг неё, title — окно, label — подпись. free — что в группе может отличаться, as — имя группы, why — почему это не та же
 * кнопка. Список только сокращать.
 * @type {{as: string, why: string, cls?: RegExp, inn?: RegExp, title?: RegExp, label?: RegExp, free?: string[]}[]}
 */
const OTHER_THING = [
  { as: 'сведения', cls: /(^|\.)(p2-cell|tag-p)/, free: ['высота'], why: 'число и полоса сведений на «Персонаже»: читать, а не делать; высоту полосы задаёт её текст' },
  { as: 'наложили', title: /^Де\/бафф/, why: 'заклинание чужое: союзник или враг наложил его на героя, своё так не выглядит' },
  { as: 'строка выбора', cls: /(^|\.)(gr-pick-r|gr-opt)/, why: 'строка списка: выбрать из многих, а не сделать' },
  { as: 'ступень', cls: /(^|\.)pt-row/, why: 'строка истории уровней в «Пути героя»: что дал уровень, а не само умение' },
  { as: 'урок', cls: /(^|\.)lr-name/, why: 'строка урока на дорожке «Обучения»: рассказать об умении, а не применить его' },
  { as: 'закладка', cls: /(^|\.)sm2-tab/, why: 'закладка на листе призванных: чей лист открыт' },
  { as: 'действует', cls: /(^|\.)nw-tile/, why: 'плитка того, что уже действует: выбрать, про что рассказать' },
  { as: 'рост хитов', cls: /(^|\.)ft-card/, label: /^Бросить к\d/, why: 'новый уровень: плитка выбора рядом со средним числом, как вырастут хиты; кнопка броска карточки говорит, что полетит сейчас' },
  { as: 'ответ', cls: /(^|\.)ask-yes/, why: 'ответ в окошке-вопросе (ОК-12): справа всегда само дело одной кнопкой; «Убрать» с руки ни о чём не спрашивает, «Убрать» из партии отвечает на вопрос' },
  { as: 'существо', inn: /sm2-head/, why: 'хиты призванного в его листе, рядом с хитами героя' },
];

/**
 * КНОПКА НА НЕСКОЛЬКИХ ЭКРАНАХ, И ТАК РЕШИЛИ (Алексей 2026-12-23: «кнопка может на разных экранах повторяться… если мы
 * так решили»). Кнопка вкладки, которая встретилась на второй вкладке, должна быть здесь, с причиной; вид у неё всё
 * равно один. Шапка героя и нижние вкладки стоят везде и не считаются.
 * @type {Record<string, string>}
 */
const REPEATS = {
  'начать бой': '«Бой» и «Призванные»: бой начинают и тогда, когда открыт лист призванного',
  'состояния': '«Бой», «Персонаж» и «Призванные»: состояние называют в любой момент; у призванного они свои',
  'де бафф': '«Бой» и «Персонаж»: нижний ряд один и тот же (Алексей 2026-12-24: «просто она у них будет одинаковая»)',
  'запасы': '«Бой» и «Персонаж»: нижний ряд один и тот же, запасы под рукой и в бою, и вне его',
  'изменить': '«Предметы» и «Экипировка»: поменять, что стоит на полке',
  'оружие': 'разные вещи с одним словом: на «Персонаже» число «каким оружием владеете», на «Предметах» закладка полки со своим оружием',
};

/** Два входа в одно окно на одном экране, которые на деле одна кнопка. Окно → почему. @type {Record<string, string>} */
const ONE_AREA = {
  'Путь героя': 'имя героя и строка «5 уровень» стоят в шапке друг под другом: одна область нажатия',
  'Раунд 1': 'второе нажатие на вкладку «Бой» начинает бой так же, как кнопка (Алексей 2026-12-13); окно видно, когда умению есть что напомнить',
  'Раунд 1': 'бой начинают и кнопка «Начать бой», и повторное нажатие закладки «Бой» (так решил владелец 2026-12-13 и 12-14); окно встаёт само, когда умению есть что сказать в начале боя (Дикий инстинкт)',

/** @param {string} dir @param {string} [pre] @returns {string[]} */
const files = (dir, pre = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? files(join(dir, d.name), pre + d.name + '/') : d.name.endsWith('.js') ? [pre + d.name] : []);

test('общую кнопку создаёт только её файл', () => {
  const MAKES = [/\bword\(\s*(['"`])(.*?)\1/g, /\bbtn\(\s*(['"`])(.*?)\1/g, /\bel\(\s*'\w+'\s*,\s*(['"`])(.*?)\1/g, /\bclassName\s*=\s*(['"`])(.*?)\1/g];
  /** @type {string[]} */ const wrong = [];
  for (const f of files(UI)) {
    const src = readFileSync(join(UI, f), 'utf8');
    for (const re of MAKES) for (const m of src.matchAll(re)) for (const c of m[2].replace(/\$\{.*?\}/g, ' ').split(/\s+/)) {
      const home = PARTS[c];
      if (home && !(/** @type {string[]} */ ([]).concat(home)).includes(f)) wrong.push(`${f}: .${c} делает только ${home}`);
    }
  }
  assert.deepEqual(wrong, [], 'кнопка создана мимо общей детали: позовите функцию из файла справа');
});

test('нажимаемое и поля создают только детали каталога', () => {
  // сама сборка «кнопка по классу»: класс ей называют те, кто её зовёт, их и проверяем
  const MAKERS = { 'dom.js': ['btn'], 'buttons.js': ['word'] };
  const MAKES = [/(?<![.\w])(btn|word)\(\s*(?:(['"`])(.*?)\2)?/g, /\bel\(\s*'(button|input|textarea|select)'\s*(?:,\s*(['"`])(.*?)\2)?/g, /createElement\('(button|input|textarea|select)'\)/g];
  /** @type {string[]} */ const wrong = [];
  for (const f of files(UI)) {
    const src = readFileSync(join(UI, f), 'utf8');
    for (const re of MAKES) for (const m of src.matchAll(re)) {
      if (/function \s*$/.test(src.slice(0, m.index)) || /** @type {any} */ (MAKERS)[f]?.some((/** @type {string} */ n) => src.slice(0, m.index).lastIndexOf(`function ${n}(`) > src.slice(0, m.index).lastIndexOf('\n}'))) continue;
      if (new RegExp(`const ${m[1]} = `).test(src)) continue; // своя функция с тем же коротким именем, не кнопка
      // класс назван переменной — берём её последнее значение; createElement — класс дают следующей строкой
      const id = src.slice(m.index + m[0].length).match(/^\s*(\w+)/)?.[1];
      const cls = m[3] ?? (id && [...src.slice(0, m.index).matchAll(new RegExp(`const ${id} = (['"\`])(.*?)\\1`, 'g'))].pop()?.[2]) ?? src.slice(m.index, m.index + 400).match(/className\s*=\s*\(?(['"`])(.*?)\1/)?.[2] ?? src.slice(m.index, m.index + 60).match(/(['"`])(.*?)\1/)?.[2] ?? '';
      const own = cls.replace(/\$\{.*?\}/g, ' ').split(/\s+/).filter((c) => PARTS[c]);
      // выбор файла с телефона: само поле не видно, его нажимает кнопка из каталога
      if (!own.length && !/\.type = 'file'/.test(src.slice(m.index, m.index + 200))) wrong.push(`${f}:${src.slice(0, m.index).split('\n').length} .${cls || '?'}`);
    }
  }
  assert.deepEqual(wrong, [], 'элемент мимо каталога: возьмите готовую деталь (engine/ui/parts-list.js); новый вид — только после «да» Алексея, с кодом');
});

test('каталог: коды и классы не повторяются, у каждого класса живой файл', () => {
  const codes = CATALOG.map((k) => k.code), classes = CATALOG.flatMap((k) => Object.keys(k.parts));
  assert.deepEqual(codes.filter((c, i) => codes.indexOf(c) !== i), []);
  assert.deepEqual(classes.filter((c, i) => classes.indexOf(c) !== i), []);
  const gone = Object.entries(PARTS).flatMap(([c, home]) => /** @type {string[]} */ ([]).concat(home).filter((f) => !new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(readFileSync(join(UI, f), 'utf8'))).map((f) => `${c}: нет в ${f}`));
  assert.deepEqual(gone, [], 'деталь переехала или убрана: поправьте каталог');
});

test('одно дело — одна плитка: у героев всех классов нет двух плиток одного умения или заклинания', () => {
  const bundle = rules2014(), rules = makeRules(bundle);
  /** @type {Set<string>} */ const twice = new Set();
  let n = 0;
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (/** @type {number} */ lvl, /** @type {any} */ hero) => {
        if (lvl !== 3 && lvl !== 11 && lvl !== 20) return;
        n++;
        const sheet = derive(hero, rules), p = fightPlaces(hero, sheet, rules), who = `${sub.id}@${lvl}`;
        for (const list of [p.action, p.bonus, p.reaction, p.elements, p.cls]) {
          const keys = list.all.map((/** @type {any} */ x) => x.key);
          for (const k of keys) if (keys.indexOf(k) !== keys.lastIndexOf(k)) twice.add(`«Бой», ${list.id}: ${k} дважды (${who})`);
        }
        // умения с одним именем: одно дело двумя ценами хода связывает поле as (actsOnce), разные дела различает ACT_WHEN
        /** @type {Map<string, any>} */ const byName = new Map();
        for (const a of actsOnce(hero, sheet, rules)) {
          // spot 'window': своей плитки нет нигде, умение живёт внутри окна
          if (a.item || !a.n || rules.acts.get(a.id)?.a.spot === 'window') continue;
          const was = byName.get(a.n);
          if (was && was.id !== a.id && !(ACT_WHEN[a.id] && ACT_WHEN[was.id])) twice.add(`«${a.n}»: ${was.id} и ${a.id} (${sub.id})`);
          byName.set(a.n, a);
        }
      }, cls.id);
    }
  }
  assert.ok(n > 300, `героев: ${n}`);
  assert.deepEqual([...twice].slice(0, 30), [], 'одно дело — поле as в правилах; разные дела — разные имена или слово в ACT_WHEN (tile.js)');
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/**
 * Что обходим: герой стенда, вкладка, шторка (L — левая, R — правая), глубина окон. Все вкладки и обе шторки есть
 * хотя бы раз; герои подобраны так, чтобы открылись разные окна (магия, запасы, призванные, вещи, ярость).
 * @type {[string, string, string, number][]}
 */
const WALK = [
  ['druid', 'fight', '', 2], ['druid', 'char', '', 2], ['druid', 'summon', '', 2], ['', 'fight', 'L', 2], ['', 'bag', '', 2],
  ['life', 'fight', '', 2], ['', 'talk', '', 2], ['', 'party', '', 2], ['berserk', 'fight', '', 2], ['berserk', 'gear', '', 2],
  ['', 'fight', 'R', 1], ['druid', 'fight', 'L', 1], ['wiz20', 'char', '', 1], ['hoard', 'bag', '', 1],
];

/** Свайп шторки. @param {boolean} left */
const swipe = (left) => {
  const y = 400, a = left ? 40 : innerWidth - 30, b = left ? 260 : innerWidth * 0.3;
  const t = /** @type {Element} */ (document.elementFromPoint(a, y));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(a)], changedTouches: [at(a)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(b)] }));
};

/** @type {any[]} */
let recs = [];
/** Обойти всё из WALK, по четыре страницы сразу. */
async function crawlAll() {
  if (recs.length) return recs;
  /** @type {any[]} */ const all = [];
  /** @type {Set<string>} */ const wins = new Set();
  let nx = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (nx < WALK.length) {
      const [hero, tab, side, depth] = WALK[nx++];
      const ctx = await browser.newContext({ ...PHONES[2].options, hasTouch: true });
      ctx.setDefaultTimeout(10000);
      ctx.setDefaultNavigationTimeout(30000); // открыть страницу — не нажать: с эффектами лист на слабой машине грузится дольше
      await ctx.addInitScript(still);
      const page = await ctx.newPage();
      const open = async () => {
        await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
        await waitReady(page);
        if (side) { await page.evaluate(swipe, side === 'L'); await page.waitForTimeout(250); }
      };
      all.push(...await crawl(page, open, { where: [hero || 'чародей', tab, side].filter(Boolean).join(' '), depth, wins, per: 2 }));
      await ctx.close();
    }
  }));
  if (process.env.LOOKS_OUT) writeFileSync(process.env.LOOKS_OUT, JSON.stringify(all));
  recs = all;
  return all;
}

/** Не кнопки: слово-ссылка в тексте, имя вещи в строке, ячейка-рамка вокруг плитки. */
const NOT_BUTTON = /(^|\.)(desc-link|party-tag|drawer-up|ft-pick-cell|mk-[\w-]+)(\.|$)/;

/**
 * То же на глаз: высота с дробью округлилась в разные стороны (50,6 и 51,5) или длинное имя подобрало себе шрифт на один
 * шаг подбора меньше — плитка в окне на пару точек уже, чем на вкладке, а шрифт у телефонов разной ширины.
 * @param {string} p @param {any} a @param {any} b
 */
const near = (p, a, b) => {
  const [x, y] = [String(a.look[p]), String(b.look[p])];
  if (x === y) return true;
  if (p === 'высота') return Math.abs(Number(x) - Number(y)) <= 1;
  if (p !== 'шрифт' || !(a.fit || b.fit)) return false;
  return Math.abs(parseFloat(x) - parseFloat(y)) <= 0.5 && x.replace(/^\S+/, '') === y.replace(/^\S+/, '');
};

test('одна подпись — один вид: все вкладки, шторки и окна', async () => {
  const all = (await crawlAll()).filter((r) => !NOT_BUTTON.test(r.cls));
  assert.ok(all.length > 1200, `нажимаемого найдено: ${all.length}`);
  /** @type {Map<string, any[]>} */ const by = new Map();
  for (const r of all) {
    // у кнопки-знака подписи нет: сверяем по тому, что она говорит вслух
    const key = r.label.startsWith('знак ') ? (r.say ? 'знак: ' + keyOf(r.say) : '') : keyOf(r.label);
    if (key.replace(/[^а-яё]/gi, '').length < 3) continue; // одни числа и римские круги
    const other = OTHER_THING.find((o) => (!o.cls || o.cls.test(r.cls)) && (!o.inn || o.inn.test(r.inn)) && (!o.title || o.title.test(r.title)) && (!o.label || o.label.test(r.label)));
    const k = (other ? `${other.as}: ` : '') + key + (r.state ? ` (${r.state})` : '');
    by.set(k, [...(by.get(k) || []), r]);
  }
  /** @type {string[]} */ const bad = [];
  for (const [k, rs] of [...by].sort()) {
    /** @type {Map<string, any>} */ const looks = new Map();
    const free = OTHER_THING.find((o) => k.startsWith(o.as + ': '))?.free || [];
    for (const r of rs) { const s = JSON.stringify(r.look); if (!looks.has(s) || r.fit) looks.set(s, r); }
    const [a, ...rest] = [...looks.values()];
    for (const b of rest) {
      const props = Object.keys(a.look).filter((p) => !free.includes(p) && !near(p, a, b));
      if (!props.length) continue;
      const diff = props.map((p) => `${p}: ${String(a.look[p]).slice(0, 60)} / ${String(b.look[p]).slice(0, 60)}`);
      bad.push(`«${k}»: ${a.where} → ${a.title || 'экран'} .${a.cls} и ${b.where} → ${b.title || 'экран'} .${b.cls}. ${diff.join('; ')}`);
    }
  }
  assert.deepEqual(bad, [], 'кнопка с одной подписью выглядит по-разному: возьмите её из общего файла (kit.js, foot.js, modes.js, tile.js)');
});

test('главная кнопка по ширине окна: пустого места по бокам нет, с соседом делит строку целиком', async () => {
  const mains = (await crawlAll()).filter((r) => r.room);
  assert.ok(mains.length > 60, `главных кнопок найдено: ${mains.length}`);
  const bad = mains.filter((r) => r.room.most > (r.room.near ? 14 : 2)).map((r) => `${r.where} → ${r.title || r.scope}: «${r.label}» .${r.cls}, по бокам пусто ${r.room.most} из-за ${r.inn}`);
  assert.deepEqual([...new Set(bad)], [], 'ширину главной кнопки задаёт kit.css («ШИРИНА ПО ОКНУ»), экран её не сужает');
});

test('одно дело — один вход: на одном экране нет двух кнопок, которые открывают одно окно', async () => {
  /** @type {Map<string, Map<string, any>>} */ const by = new Map();
  for (const r of await crawlAll()) {
    // «Закрыть» и «Назад» возвращают туда, откуда пришли: это не вход в дело
    if (!r.opens || NOT_BUTTON.test(r.cls) || ONE_AREA[r.opens] || /^(Закрыть|Назад)/.test(r.say)) continue;
    // окно узнаём по названию и строке под ним: «Хиты» героя и «Хиты» волка — разные окна
    const k = [r.where, r.path, r.scope, r.title, r.opens, r.opensSub].join('|');
    if (!by.has(k)) by.set(k, new Map());
    /** @type {any} */ (by.get(k)).set(keyOf(r.label) + '.' + r.cls, r);
  }
  const bad = [...by.values()].filter((m) => m.size > 1).map((m) => {
    const l = [...m.values()];
    return `${l[0].where} → ${l[0].title || 'экран'}: окно «${l[0].opens}» открывают ${l.map((r) => `«${r.label}» .${r.cls}`).join(' и ')}`;
  });
  assert.deepEqual(bad, [], 'одно дело показано двумя кнопками на одном экране: оставьте одну');
});

test('кнопка на второй вкладке — только если так решили', async () => {
  /** @type {Map<string, Set<string>>} */ const on = new Map();
  /** @type {Map<string, any>} */ const some = new Map();
  for (const r of await crawlAll()) {
    // плитка вещи или умения (tile.js), запас, плашка сведений и кошелёк — содержимое героя и партии: стоят там, где ими пользуются
    if (r.path || r.scope !== 'вкладка' || NOT_BUTTON.test(r.cls) || r.tile || /(^|\.)(ft-card|p2-st|tag-p|purse)(\.|$)/.test(r.cls) || /hero-top|tabbar|(^| )tabs( |$)/.test(r.inn)) continue;
    const key = keyOf(r.label);
    if (r.label.startsWith('знак ') || key.replace(/[^а-яё]/gi, '').length < 3) continue;
    const tab = r.where.split(' ')[1];
    if (!on.has(key)) on.set(key, new Set());
    /** @type {any} */ (on.get(key)).add(tab);
    some.set(key, r);
  }
  const extra = [...on].filter(([k, tabs]) => tabs.size > 1 && !REPEATS[k]).map(([k, tabs]) => `«${some.get(k).label}» (${k}) .${some.get(k).cls}: ${[...tabs].sort().join(', ')} [${some.get(k).inn}]`);
  assert.deepEqual(extra, [], 'кнопка появилась на второй вкладке: если это решено, запишите её в REPEATS с причиной, иначе уберите');
});
