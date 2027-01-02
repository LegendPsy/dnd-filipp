// «Персонаж» версии 2.0 (engine/ui/tabs/character2.js; Алексей 2026-12-23: «усовершенствовать… раздел персонаж»,
// «влить как версию 2.0, которую можно выбрать в настройках, не удаляя нынешнюю»).
// Что здесь держится:
//   • закон размера: ячейка числа и место запаса одной меры на всей вкладке, двенадцать чисел у любого героя на тех же местах;
//   • низ («что со мной сейчас») всегда на экране, вкладка не шире телефона;
//   • всё помещается на одном экране без прокрутки на телефоне Алексея, какими бы длинными ни были списки героя;
//   • сдвинутое сейчас число помечено и объяснено в своём окне, без состояний пометок нет;
//   • запасы: все, что возвращает отдых; больше шести или лист не вошёл в экран — кнопка «Запасы» с окном; названия входят в место;
//   • обход героев всех 13 классов на 1, 11 и 20 уровне: ничего не обрезано, текст от 11 точек, нажимаемое от 44.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, SCAN } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeTables } from '../../rules/table.js';
import { MIX as FEATS24 } from '../rules/feats24-hero.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive, PACT_RES } from '../../engine/core/derive.js';
import { STOCK_SHORT, shortStock } from '../../texts/ru/short-names.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const bundle = rules2014();
const rules = makeRules(bundle);
const NARROW = PHONES[0]; // Galaxy S8, 360 точек

/** Герой подкласса на уровне. @param {string} sub @param {string} cls @param {number} lvl @returns {any} */
function at(sub, cls, lvl) {
  /** @type {any} */ let h = null;
  walk(sub, bundle, (l, hero) => { if (l === lvl) h = { ...structuredClone(hero), who: { name: 'Герой' } }; }, cls);
  assert.ok(h, `нет героя ${sub} ${lvl}`);
  return h;
}
/** Применить команды ядра. @param {any} h @param {any[]} cmds @returns {any} */
function run(h, ...cmds) {
  for (const c of cmds) { const r = apply(h, c, rules, { src: () => 9 }); assert.ok(!r.no, `ядро отказало: ${JSON.stringify(c)} ${JSON.stringify(r.no)}`); h = r.hero; }
  return h;
}
const sorc = () => structuredClone(FIXTURE.hero);

/**
 * Открыть «Персонажа» у героя. @param {import('playwright').Browser} b @param {any} hero @param {typeof PHONES[number]} [ph]
 */
async function openChar(b, hero, ph = NARROW) {
  const ctx = await b.newContext({ ...ph.options, hasTouch: true });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, hero);
  const page = await ctx.newPage();
  /** @type {string[]} */ const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  await page.waitForTimeout(150);
  return { page, errs, close: () => ctx.close() };
}

/** Названия запасов героя, которые возвращает отдых (то же правило, что в stockList). @param {any} hero @returns {string[]} */
function stockNames(hero) {
  const s = derive(hero, rules);
  /** @type {string[]} */ const out = [];
  for (const [id, r] of Object.entries(/** @type {Record<string, any>} */ (s.res || {}))) {
    const on = /** @type {string[]} */ ([]).concat(r.on || []);
    if (!on.some((x) => x === 'short' || x === 'long' || x === 'dawn')) continue;
    if (r.src?.kind === 'item' || id === PACT_RES || rules.spells?.has?.(id.split('@')[0])) continue;
    out.push(r.n || r.src?.n || 'Запас');
  }
  return out;
}

const tables = makeTables();
/** Названия запасов самой записи: её умения, счётчики и варианты внутри. @param {any} f @returns {string[]} */
function ownStocks(f) {
  const rested = (/** @type {any} */ on) => [on].flat().some((x) => x === 'short' || x === 'long' || x === 'dawn');
  return [...(f.res || []).filter((/** @type {any} */ r) => rested(r.on)), ...(f.acts || []).filter((/** @type {any} */ a) => a.use && rested(a.use.on))].map((x) => x.n)
    .concat((f.choose || []).flatMap((/** @type {any} */ c) => (c.from?.opts || []).flatMap((/** @type {any} */ o) => [...ownStocks(o), ...ownStocks(o.data || {})]))).filter(Boolean);
}

test('числа одного размера и на одних местах у любого героя, низ на экране — четыре телефона', { timeout: 300000 }, async () => {
  const heroes = /** @type {[string, any][]} */ ([
    ['чародей 5', sorc()], ['плут 1', at('thief', 'rogue', 1)], ['монах 11', at('way-of-the-open-hand', 'monk', 11)],
    ['рунный рыцарь 20', at('rune-knight', 'fighter', 20)], ['волшебник 20', at('evocation', 'wizard', 20)],
  ]);
  for (const ph of PHONES) {
    /** @type {string | null} */ let places = null;
    for (const [n, hero] of heroes) {
      const { page, errs, close } = await openChar(browser, hero, ph);
      const g = await page.evaluate(() => {
        const r = (/** @type {Element} */ e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x * 2) / 2, y: Math.round(b.y * 2) / 2, w: Math.round(b.width * 2) / 2, h: Math.round(b.height * 2) / 2 }; };
        const pane = /** @type {HTMLElement} */ (document.querySelector('.p2')).getBoundingClientRect();
        const now = /** @type {HTMLElement} */ (document.querySelector('.p2-now')).getBoundingClientRect();
        return {
          nums: [...document.querySelectorAll('.p2-abs .p2-cell, .p2-vit .p2-cell, .p2-pas .p2-cell')].map(r),
          all: [...document.querySelectorAll('.p2-cell:not(.p2-head)')].map(r),
          wide: document.documentElement.scrollWidth - innerWidth,
          nowIn: now.bottom <= pane.bottom + 1 && now.bottom <= innerHeight && now.top >= pane.top,
          keys: [...document.querySelectorAll('.p2-abs .p2-cell, .p2-vit .p2-cell, .p2-pas .p2-cell')].map((e) => /** @type {HTMLElement} */ (e).dataset.k),
        };
      });
      const tag = `${n}, ${ph.name}`;
      assert.deepEqual(errs, [], tag);
      assert.equal(g.nums.length, 12, `двенадцать чисел — ${tag}`);
      assert.deepEqual(g.keys, ['ab.str', 'ab.dex', 'ab.con', 'ab.int', 'ab.wis', 'ab.cha', 'init', 'speed', 'pb', 'pas.perception', 'pas.insight', 'pas.investigation'], tag);
      const sizes = new Set(g.all.map((c) => `${c.w}×${c.h}`));
      assert.equal(sizes.size, 1, `ячейки чисел одной меры, а их ${[...sizes].join(', ')} — ${tag}`);
      assert.ok(g.all[0].h >= SCAN.minTap, `ячейка под палец — ${tag}`);
      assert.ok(g.wide <= 0, `вкладка не шире телефона — ${tag}`);
      assert.ok(g.nowIn, `нижний ряд на экране — ${tag}`);
      const p = JSON.stringify(g.nums.map((c) => [c.x, c.y]));
      if (places === null) places = p;
      else assert.equal(p, places, `числа стоят на тех же местах, что у прошлого героя — ${tag}`);
      await close();
    }
  }
});

test('без прокрутки: длинные владения, защиты и чувства не растят вкладку', { timeout: 120000 }, async () => {
  // Алексей 2026-12-24: «какой-то скролл появился непонятный». Айфон 402 × 874 с вырезом сверху и полоской снизу
  const ph = { name: 'iPhone 16 Pro', file: 'iphone-16-pro', options: { ...PHONES[2].options, viewport: { width: 402, height: 874 } } };
  const druid = at('circle-of-the-moon', 'druid', 5);
  for (const [n, hero] of /** @type {[string, any][]} */ ([
    ['чародей 5', sorc()], ['друид 5', druid], ['чародей бури 20', at('storm-sorcery', 'sorcerer', 20)], ['паладин искупления 20', at('oath-of-redemption', 'paladin', 20)],
    ['друид спор 20', at('circle-of-spores', 'druid', 20)], ['плут 20', at('thief', 'rogue', 20)], ['варвар в ярости', run(at('berserker', 'barbarian', 11), { t: 'turn.start' }, { t: 'use', act: 'rage' })],
  ])) {
    const { page, errs, close } = await openChar(browser, hero, ph);
    await page.addStyleTag({ content: ':root, html, body, .sheet { --safe-t: 62px !important; --safe-b: 34px !important; }' });
    await page.evaluate(() => dispatchEvent(new Event('resize')));
    await page.waitForTimeout(150);
    const g = await page.evaluate(() => {
      const top = /** @type {HTMLElement} */ (document.querySelector('.p2-top'));
      return {
        over: top.scrollHeight - top.clientHeight,
        cut: [...document.querySelectorAll('.p2-defs .tag-row')].filter((r) => r.scrollWidth > r.clientWidth + 1).map((r) => r.textContent),
        out: [...document.querySelectorAll('.p2 .num-t')].filter((e) => { const b = e.getBoundingClientRect(); return [...e.querySelectorAll('.num-n, .num-u, .num-lt')].some((k) => { const r = k.getBoundingClientRect(); return r.left < b.left + 1 || r.right > b.right - 1; }); }).map((e) => e.textContent),
      };
    });
    assert.ok(g.over <= 1, `прокрутки нет, а лишнего ${g.over} — ${n}`);
    assert.deepEqual([g.cut, g.out], [[], []], `ничего не обрезано — ${n}`);
    assert.deepEqual(errs, [], n);
    await close();
  }
});

test('всё не вошло: листается только верх, нижний ряд на месте, у каждого класса свой ряд заклинаний', { timeout: 120000 }, async () => {
  // Алексей 2026-12-24: «там куча мультиклассов каких-нибудь… мне нужно понять, как это будет выглядеть»
  const lv = (/** @type {string} */ cls, /** @type {number} */ n, /** @type {string} */ sub, /** @type {number} */ from) => Array.from({ length: n }, (_, i) => ({ cls, hp: 'avg', ...(i === from ? { sub } : {}), picks: {} }));
  const hero = { ...at('circle-of-the-moon', 'druid', 5), id: 'char2-many' };
  hero.build.lv = [...hero.build.lv, ...lv('cleric', 5, 'forge-domain', 0), ...lv('artificer', 5, 'artillerist', 2), ...lv('ranger', 5, 'hunter', 2)];
  for (const ph of PHONES) {
    // высокий телефон вмещает и этого героя целиком: берём его с полосами браузера
    const v = /** @type {{width: number, height: number}} */ (ph.options.viewport), low = { width: v.width, height: Math.min(v.height, 740) };
    const { page, errs, close } = await openChar(browser, hero, { ...ph, options: { ...ph.options, viewport: low } });
    const look = () => page.evaluate(() => {
      const top = /** @type {HTMLElement} */ (document.querySelector('.p2-top'));
      return { cls: [...top.classList].filter((c) => /^(melt|has-)/.test(c)), over: top.scrollHeight - top.clientHeight, now: document.querySelector('.p2-now')?.getBoundingClientRect().top,
        foot: [...document.querySelectorAll('.p2-now .foot-row > *')].map((e) => e.className.replace('foot-b ', '')),
        rows: [...top.querySelectorAll('.p2-mag .p2-head')].map((e) => [e.querySelector('.p2-head-n')?.textContent, e.querySelector('.p2-head-h')?.textContent]) };
    });
    const a = await look();
    assert.ok(a.over > 10, `${ph.name}: герой должен быть перегружен, лишнего ${a.over}`);
    assert.deepEqual(a.foot, ['insp-star', 'foot-onme', 'foot-cond', 'foot-stocks', 'rest-moon'], `${ph.name}: нижний ряд тот же, что на «Бое»`);
    assert.deepEqual(a.cls, ['melt', 'has-more'], `${ph.name}: ниже есть ещё — нижний край тает`);
    assert.deepEqual(a.rows, [['Друид', 'заклинания от Мудрости'], ['Жрец', 'заклинания от Мудрости'], ['Изобретатель', 'заклинания от Интеллекта'], ['Следопыт', 'заклинания от Мудрости']], ph.name);
    await page.evaluate(() => { const top = /** @type {HTMLElement} */ (document.querySelector('.p2-top')); top.scrollTop = top.scrollHeight; });
    await page.waitForTimeout(80);
    const z = await look();
    assert.deepEqual([z.cls, z.now], [['melt', 'has-up'], a.now], `${ph.name}: в конце тает верхний край, низ не сдвинулся`);
    // лист рисуется заново после каждого нажатия: пролистанное остаётся на месте
    const at0 = await page.evaluate(() => document.querySelector('.p2-top')?.scrollTop);
    await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw());
    await page.waitForTimeout(80);
    assert.equal(await page.evaluate(() => document.querySelector('.p2-top')?.scrollTop), at0, `${ph.name}: место в листе не потерялось`);
    // все запасы за кнопкой «Запасы», у костей хитов одно место на все классы
    await page.locator('.foot-stocks').tap();
    const cells = page.locator('.drawer-layer .p2-stocks .p2-st');
    await cells.first().waitFor();
    const ids = await cells.evaluateAll((xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.res));
    assert.deepEqual([ids[0], ids.filter((x) => x?.startsWith('hd')).length], ['hd', 1], `${ph.name}: ${ids}`);
    await page.locator('.drawer-layer .p2-stocks .p2-st[data-res="hd"]').first().tap();
    await page.locator('.drawer-layer .p2-st[data-res="hd8"]:visible').waitFor();
    assert.equal(await page.locator('.drawer-layer .p2-st[data-res="hd10"]:visible').count(), 1, 'кость следопыта своя');
    assert.deepEqual(errs, [], ph.name);
    await close();
  }
});

test('две кнопки не делают одно и то же: у каждого числа своё окно', { timeout: 120000 }, async () => {
  const { page, errs, close } = await openChar(browser, sorc());
  const all = page.locator('.p2 button');
  const count = await all.count();
  /** @type {Map<string, string>} */ const seen = new Map();
  for (let i = 0; i < count; i++) {
    const b = all.nth(i);
    const what = (await b.getAttribute('data-k')) || (await b.getAttribute('data-res')) || (await b.getAttribute('class')) || '';
    await b.evaluate((x) => /** @type {HTMLElement} */ (x).click());
    await page.locator('.drawer-layer .drawer-title').first().waitFor();
    await page.waitForTimeout(380);
    const title = (await page.locator('.drawer-layer .drawer-title').last().innerText()).trim();
    assert.ok(!seen.has(title), `окно «${title}» открывают две кнопки вкладки: ${seen.get(title)} и ${what}`);
    seen.set(title, what);
    await page.locator('.drawer-layer .drawer-close').last().click();
    await page.waitForTimeout(380);
  }
  assert.ok(seen.size >= 16, `окон открыто: ${seen.size}`);
  assert.deepEqual(errs, []);
  await close();
});

test('сдвинутое сейчас помечено и объяснено; без состояний пометок нет', { timeout: 120000 }, async () => {
  const calm = await openChar(browser, sorc());
  assert.equal(await calm.page.locator('.p2 .is-over, .p2 .is-under, .p2 .is-now').count(), 0, 'в покое ничего не помечено');
  await calm.close();

  const sick = await openChar(browser, run(sorc(), { t: 'cond.on', id: 'paralyzed' }, { t: 'exh.set', n: 2 }));
  const speed = sick.page.locator('.p2-cell[data-k="speed"]');
  assert.match(await speed.getAttribute('class') || '', /is-under/, 'скорость ниже обычной помечена');
  assert.equal(await speed.getAttribute('data-was'), '30');
  assert.match(await sick.page.locator('.foot-cond').getAttribute('aria-label') || '', /Парализованный[\s\S]*Истощение 2/, 'включённые состояния названы на кнопке');
  const pill = await sick.page.locator('.foot-cond').boundingBox();
  const calmer = await sick.page.locator('.foot-stocks').boundingBox();
  assert.equal(pill?.height, calmer?.height, 'кнопка «Состояния» от названий не растёт');
  await speed.tap();
  const note = sick.page.locator('.drawer-layer .p2-chg-note');
  await note.waitFor();
  assert.match(await note.innerText(), /Сейчас.*0 футов.*обычно.*30 футов[\s\S]*Меняет:.*Парализованный/, 'в окне сказано, сколько обычно и что меняет');
  assert.deepEqual(sick.errs, []);
  await sick.close();

  const rage = await openChar(browser, run(at('berserker', 'barbarian', 11), { t: 'turn.start' }, { t: 'use', act: 'rage' }));
  assert.ok(await rage.page.locator('.p2-def .is-now').count() >= 3, 'сопротивления от ярости помечены «сейчас»');
  await rage.page.locator('.p2-def .tag-l').first().tap();
  await rage.page.locator('.drawer-layer .p2-chg-note').waitFor();
  assert.deepEqual(rage.errs, []);
  await rage.close();
});

test('запасы: на вкладке их нет, все в окне «Запасы», кости хитов первыми; шаг назад возвращает к списку', { timeout: 120000 }, async () => {
  // Алексей 2026-12-24: «запасы всегда будут… кости хитов там и вот это всё мы вообще освобождаем»
  for (const hero of [sorc(), at('rune-knight', 'fighter', 20)]) {
    const { page, errs, close } = await openChar(browser, hero, PHONES[3]);
    assert.equal(await page.locator('.p2 .p2-st').count(), 0, 'на самой вкладке плиток запаса нет');
    assert.equal(await page.locator('.p2-now .foot-row > .insp-star').getAttribute('aria-label'), 'Вдохновение: нет');
    await page.locator('.p2-now .foot-stocks').tap();
    const cells = page.locator('.drawer-layer .p2-stocks .p2-st');
    await cells.first().waitFor();
    const ids = await cells.evaluateAll((xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.res));
    assert.match(String(ids[0]), /^hd/, 'кости хитов всегда первыми');
    // волна дикой магии (Алексей 2026-12-25: «засунем это в запасы») стоит сразу за ними
    const wave = ids[1] === 'own-surge' ? 1 : 0;
    assert.equal(wave, hero.build.lv.some((/** @type {any} */ l) => l.sub === 'wild-magic') ? 1 : 0, 'плитка волны только у «Дикой магии»');
    assert.equal(ids.length, stockNames(hero).length + 1 + wave, `все запасы героя и кости хитов: ${ids}`);
    assert.equal(new Set(ids).size, ids.length, 'ни один не повторяется');
    assert.ok(!ids.includes('insp'), 'вдохновение не запас, а звезда в нижнем ряду');
    // запас открывает лист со своим именем, а единицы чародейства и руны — своё окно, где их и тратят
    const own = ids.at(-1) === 'sorcery-points' ? 'Чародейство:' : /-rune$/.test(String(ids.at(-1))) ? 'Руны:' : '';
    const name = own || await cells.last().getAttribute('aria-label') || '';
    await cells.last().tap();
    await page.waitForFunction((t) => [...document.querySelectorAll('.drawer-layer .drawer-title')].some((x) => t.startsWith(/** @type {HTMLElement} */ (x).innerText.trim() + ':')), name);
    await page.locator('.drawer-layer .drawer-up').last().tap();
    await cells.first().waitFor();
    assert.deepEqual(errs, []);
    await close();
  }
});

test('названия всех запасов из правил входят в своё место на самом узком телефоне', { timeout: 300000 }, async () => {
  /** @type {Set<string>} */ const names = new Set();
  for (const sub of bundle.subclasses) {
    walk(sub.id, bundle, (l, hero) => { if (l === 5 || l === 11 || l === 20) for (const n of stockNames(hero)) names.add(n); }, sub.cls);
  }
  // черты обоих годов: обход героев берёт их редко, а запас у них свой
  const before = names.size;
  for (const house of [{}, { mix: FEATS24 }]) for (const f of tables.of({ edition: '2014', house }).feats.values()) for (const n of ownStocks(f)) names.add(n);
  assert.ok(names.size > before + 40, `запасов черт: ${names.size - before}`);
  assert.ok(names.size > 100, `запасов в правилах: ${names.size}`);
  assert.deepEqual(Object.keys(STOCK_SHORT).filter((n) => !names.has(n)), [], 'короткое название есть, а запаса такого в правилах уже нет: уберите строку из STOCK_SHORT');
  const { page, close } = await openChar(browser, sorc(), NARROW);
  await page.locator('.foot-stocks').tap();
  await page.locator('.drawer-layer .p2-stocks .p2-st').first().waitFor();
  await page.waitForTimeout(400);
  // Шрифт листа — системный (system-ui), у каждого телефона и у машины проверок свой, и ширина слов у них разная.
  // Поэтому меряем в шрифте этой машины и в известных широких и узких, какие на ней есть (которого нет — выйдет её же шрифт).
  const bad = await page.evaluate((list) => {
    const grid = /** @type {HTMLElement} */ (document.querySelector('.drawer-layer .p2-stocks'));
    const b = document.createElement('button'); b.className = 'p2-st';
    const l = document.createElement('span'); l.className = 'p2-l';
    b.append(l); grid.append(b);
    /** @type {string[]} */ const out = [];
    for (const font of ['', 'DejaVu Sans', 'Liberation Sans', 'FreeSans', 'Roboto', 'Noto Sans']) {
      l.style.fontFamily = font ? `'${font}', system-ui` : '';
      const lh = parseFloat(getComputedStyle(l).lineHeight);
      const over = (/** @type {string} */ t) => { l.textContent = t; return l.scrollWidth > l.clientWidth + 1 || l.offsetHeight > lh * 2 + 2; };
      for (const [n, short] of list) if (over(n) && (!short || over(short))) out.push(`${n}${short ? ` (и короткое «${short}»)` : ''} — шрифт ${font || 'этой машины'}`);
    }
    b.remove();
    return out;
  }, [...names].map((n) => [n, shortStock(n)]));
  await close();
  assert.deepEqual(bad, [], 'не входят в две строки: добавьте короткое название в STOCK_SHORT (texts/ru/short-names.js)');
});

const LEVELS = [1, 11, 20];
/** Герои обхода: как в tests/ui/sweep.test.js — у каждого класса три уровня, подкласс каждый раз следующий. */
function heroes() {
  /** @type {{tag: string, hero: any}[]} */
  const out = [];
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    LEVELS.forEach((lvl, i) => {
      const sub = subs[i % subs.length];
      walk(sub.id, bundle, (l, hero) => { if (l === lvl) out.push({ tag: `${cls.n} (${sub.n}) ${lvl} ур.`, hero: { ...structuredClone(hero), who: { name: 'Герой' } } }); }, cls.id);
    });
  }
  return out;
}

const ALL = heroes();
for (let part = 0; part < 3; part++) {
  test(`у героев всех классов на «Персонаже» 2.0 ничего не обрезано и всё под палец (часть ${part + 1} из 3)`, { timeout: 600000 }, async () => {
    /** @type {Map<string, string>} */
    const bad = new Map();
    for (const { tag, hero } of ALL.filter((_, i) => i % 3 === part)) {
      const f = apply(hero, { t: 'turn.start' }, rules, { src: () => 9 });
      // покой; в бою с состояниями: длинные названия на кнопке, пометки сдвинутых чисел
      const sick = f.no ? null : apply(f.hero, { t: 'cond.on', id: 'prone' }, rules, { src: () => 9 });
      const worse = sick && !sick.no ? apply(sick.hero, { t: 'exh.set', n: 3 }, rules, { src: () => 9 }) : null;
      for (const [vn, h] of /** @type {[string, any][]} */ ([['покой', hero], ['бой, состояния', worse && !worse.no ? worse.hero : null]])) {
        if (!h) continue;
        const { page, errs, close } = await openChar(browser, h);
        assert.deepEqual(errs, [], `${tag}, ${vn}`);
        const sizes = await page.evaluate(() => [...new Set([...document.querySelectorAll('.p2-cell:not(.p2-head)')].map((e) => { const b = e.getBoundingClientRect(); return `${Math.round(b.width * 2) / 2}×${Math.round(b.height * 2) / 2}`; }))]);
        if (sizes.length !== 1) bad.set('размер', `ячейки разной меры ${sizes.join(', ')} — ${tag}, ${vn}`);
        // верх листается: смотрим и начало, и конец
        for (const where of ['верх', 'низ']) {
          if (where === 'низ') { await page.evaluate(() => { const t = /** @type {HTMLElement} */ (document.querySelector('.p2-top')); t.scrollTop = t.scrollHeight; }); await page.waitForTimeout(60); }
          for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)]) {
            const k = `${x.kind} | ${x.sel}`;
            if (!bad.has(k)) bad.set(k, `${k}: «${x.text}» ${x.v} — ${tag}, ${vn}, ${where}`);
          }
        }
        await close();
      }
    }
    assert.deepEqual([...bad.values()], [], 'находки обхода «Персонажа» 2.0');
  });
}
