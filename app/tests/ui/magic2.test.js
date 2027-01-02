// Правая шторка «Умения и магия» в версии 2.0 (engine/ui/magic2.js; Алексей 2026-12-23: «нужно усовершенствовать
// интерфейс правой шторки», шторки игрокам не зашли). Один лист с обычной прокруткой вместо листов высотой в экран:
//  — плитка на листе того же размера, что на «Бое», на любом телефоне и у любого героя (его закон 2026-12-22:
//    «плитка должна быть фиксированного одного размера. Везде»);
//  — у героев всех 13 классов на 1, 11 и 20 уровне ничего не обрезано, всё нажимается пальцем, шрифт от 11 точек;
//  — ленты внизу докатывают лист до раздела, открытая лента идёт за листом;
//  — монета цены хода оставляет на листе только то, что тратит эту часть хода; ещё раз — лист как был;
//  — жест от правого края открывает, полоса листа слева закрывает, шторка помнит, где её оставили;
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, beShape, leaveShape } from '../helpers/browser.js';
import { openRight } from '../helpers/magic.js';
import { elementHero } from '../helpers/feature-heroes.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, SCAN } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Жест пальцем по листу. @param {import('playwright').Page} page @param {number} x0 @param {number} x1 */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/**
 * Лист на «Бое» у героя стенда. @param {import('playwright').Browser} b @param {typeof PHONES[number]} ph
 * @param {{hero?: string, own?: any}} [o] hero — герой стенда по адресу, own — свой герой целиком
 */
async function sheet(b, ph, o = {}) {
  const ctx = await b.newContext({ ...ph.options, hasTouch: true });
  if (o.own) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, o.own);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight' + (o.hero ? `&hero=${o.hero}` : ''));
  await waitReady(page);
  return { ctx, page, errors };
}

/** Размеры плиток: на «Бое» и все разные на листе шторки. @param {import('playwright').Page} page */
const tileSizes = (page) => page.evaluate(() => {
  const size = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return `${r.width.toFixed(2)}×${r.height.toFixed(2)}`; };
  const fight = document.querySelector('.fight .ft-fields .ft-card[data-tile]');
  const mine = [...document.querySelectorAll('.mg2 .ft-card[data-tile]')];
  return { fight: fight ? size(fight) : '', n: mine.length, sizes: [...new Set(mine.map(size))] };
});

/** Лист дошёл и встал. @param {import('playwright').Page} page */
async function settled(page) {
  let last = -1;
  for (let i = 0; i < 40; i++) {
    const y = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mg2-body')).scrollTop);
    if (y === last) return y;
    last = y;
    await page.waitForTimeout(120);
  }
  return last;
}

test('плитка шторки того же размера, что на «Бое»: четыре телефона, чародей и волшебник с книгой в триста записей', async () => {
  for (const ph of PHONES) {
    for (const hero of ['', 'wiz20']) {
      const { ctx, page, errors } = await sheet(browser, ph, { hero });
      await openRight(page);
      const s = await tileSizes(page);
      assert.ok(s.n > 20, `${ph.name} ${hero || 'чародей'}: на листе есть плитки`);
      assert.deepEqual(s.sizes, [s.fight], `${ph.name} ${hero || 'чародей'}: плитка шторки = плитка «Боя»`);
      // панель не шире экрана без полосы в палец: слева виден лист, нажатие по нему закрывает шторку
      const left = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mg2')).getBoundingClientRect().left);
      assert.ok(left >= 44 - 0.5, `${ph.name}: слева от шторки полоса листа не уже 44 точек (${left})`);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('герои всех классов на 1, 11 и 20 уровне: плитки одного размера, ничего не обрезано, всё нажимается', async () => {
  const bundle = rules2014();
  /** @type {string[]} */
  const bad = [];
  let n = 0;
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    /** @type {Map<number, any>} */
    const heroes = new Map();
    walk(subs[1 % subs.length].id, bundle, (l, hero) => { if ([1, 11, 20].includes(l)) heroes.set(l, { ...structuredClone(hero), who: { name: 'Герой' } }); }, cls.id);
    for (const [lvl, own] of heroes) {
      // узкий экран (360) и низкий (iPhone SE, плитка 47 точек) по очереди; 20 уровень, самый полный, на обоих
      const phones = lvl === 20 ? [PHONES[0], PHONES[1]] : [PHONES[(n += 1) % 2]];
      for (const ph of phones) {
        const who = `${cls.n} ${lvl}, ${ph.name}`;
        const { ctx, page, errors } = await sheet(browser, ph, { own });
        await openRight(page);
        const s = await tileSizes(page);
        if (s.sizes.length > 1 || (s.fight && s.sizes.length && s.sizes[0] !== s.fight)) bad.push(`${who}: плитки ${s.sizes.join(', ')}, на «Бое» ${s.fight}`);
        // весь лист по экрану: сканеры вида и касаний видят только то, что на экране
        const screens = await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body')); return Math.ceil(b.scrollHeight / (b.clientHeight - 60)); });
        /** @type {Set<string>} */
        const seen = new Set();
        for (let i = 0; i < Math.min(screens, 24); i++) {
          await page.evaluate((k) => { const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body')); b.scrollTop = k * (b.clientHeight - 60); }, i);
          for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)]) {
            const k = `${x.kind} ${x.sel} «${x.text}» ${x.v}`;
            if (!seen.has(k)) { seen.add(k); bad.push(`${who}: ${k}`); }
          }
        }
        for (const e of errors) bad.push(`${who}: ${e}`);
        await ctx.close();
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('ленты: нажатие докатывает лист до раздела, открытая лента идёт за листом', async () => {
  const { ctx, page, errors } = await sheet(browser, PHONES[0]);
  await openRight(page);
  const pages = await page.$$eval('.mg2 .leaf-t', (ts) => ts.map((t) => /** @type {HTMLElement} */ (t).dataset.page));
  assert.deepEqual(pages, ['acts', 'spells', 'items', 'feats'], 'у чародея четыре раздела, книги нет');
  assert.deepEqual(await page.$$eval('.mg2 .leaf-t', (ts) => ts.map((t) => (t.textContent || '').trim())), ['Умения', 'Заклинания', 'Предметы', 'Особенности'], 'ленты подписаны словами');
  const on = () => page.$eval('.mg2 .leaf-t.is-on', (t) => /** @type {HTMLElement} */ (t).dataset.page);
  assert.equal(await on(), 'acts', 'лист в начале: открыта первая лента');

  await page.locator('.mg2 .leaf-t[data-page="spells"]').click();
  await settled(page);
  assert.equal(await on(), 'spells');
  const gap = await page.evaluate(() => {
    const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body'));
    const s = /** @type {HTMLElement} */ (document.querySelector('.m2-sec[data-sec="spells"] .part-h'));
    return s.getBoundingClientRect().top - b.getBoundingClientRect().top;
  });
  assert.ok(gap >= 0 && gap < 24, `заголовок «Заклинания» встал у верхнего края листа (${gap})`);

  // лист ведёт палец: открытой становится лента раздела, который под глазами
  const roll = (/** @type {number | 'end'} */ y) => page.evaluate((v) => {
    const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body'));
    b.dispatchEvent(new Event('touchstart'));
    b.scrollTop = v === 'end' ? b.scrollHeight : v;
  }, y);
  await roll(0);
  await page.waitForTimeout(150);
  assert.equal(await on(), 'acts');
  await roll('end');
  await page.waitForTimeout(150);
  assert.equal(await on(), 'feats', 'в самом низу открыта последняя лента');

  // узкий экран: слова стоят у всех лент, а не поместились (шрифт шире) — только у открытой; книга живёт в «Запасах»
  const w = await sheet(browser, PHONES[0], { hero: 'wiz20' });
  await openRight(w.page);
  assert.deepEqual(await w.page.$$eval('.mg2 .leaf-t', (ts) => ts.map((t) => /** @type {HTMLElement} */ (t).dataset.page)), ['acts', 'spells', 'items', 'feats'], 'книги заклинаний в шторке нет');
  const shown = await w.page.$$eval('.mg2 .leaf-t-n', (ns) => ns.filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.textContent));
  if (shown.length !== 4) assert.deepEqual(shown, ['Умения'], 'слово только у открытой ленты');
  assert.deepEqual(await w.page.$$eval('.mg2 .leaf-t', (ts) => ts.filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.textContent)), [], 'слова не вылезают из лент');
  await w.page.locator('.mg2 .leaf-t[data-page="feats"]').click();
  await settled(w.page);
  assert.equal(await w.page.$eval('.mg2 .leaf-t.is-on', (t) => /** @type {HTMLElement} */ (t).dataset.page), 'feats');
  assert.deepEqual(await w.page.evaluate(scanTouch, SCAN), [], 'ленты без слов нажимаются пальцем');
  assert.deepEqual([...errors, ...w.errors], []);
  await w.ctx.close();
  await ctx.close();
});

test('монета цены хода оставляет только то, что тратит эту часть хода; ещё раз — лист как был', async () => {
  const { ctx, page, errors } = await sheet(browser, PHONES[0]);
  await openRight(page);
  const all = await page.locator('.mg2 .ft-card[data-tile]').count();
  await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body')); b.dispatchEvent(new Event('touchstart')); b.scrollTop = 240; });
  const coin = page.locator('.mg2-filters .mg-coin[data-c="bonus"]');
  await coin.click();
  assert.equal(await coin.getAttribute('aria-pressed'), 'true', 'монета вдавлена сразу');
  await page.waitForTimeout(700);
  const left = await page.$$eval('.mg2 .ft-card[data-tile]', (ts) => ts.map((t) => !!t.querySelector('.cost-bonus')));
  assert.ok(left.length > 0 && left.length < all, 'на листе осталась часть плиток');
  assert.ok(left.every(Boolean), 'каждая оставшаяся тратит бонусное действие');
  assert.match(await page.innerText('.m2-say.is-foot'), /тратит бонусное действие.*Нажмите монету ещё раз/s, 'сказано, что отобрано и как вернуть всё');
  assert.equal(await page.locator('.mg2-body .is-out').count(), 0, 'на листе нет ничего в тени: отбор закончен');
  // ленты на месте все: у раздела, где отбирать нечего, лента в тени и не нажимается
  assert.equal(await page.locator('.mg2 .leaf-t').count(), 4);
  assert.deepEqual(await page.$$eval('.mg2 .leaf-t:disabled', (ts) => ts.map((t) => /** @type {HTMLElement} */ (t).dataset.page)), ['items', 'feats']);
  assert.deepEqual([...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)], [], 'отобранный лист: ничего не обрезано, всё нажимается');

  // другая монета сразу: отбор сменился, а не сложился
  await page.locator('.mg2-filters .mg-coin[data-c="reaction"]').click();
  await page.waitForTimeout(700);
  assert.equal(await coin.getAttribute('aria-pressed'), 'false');
  const re = await page.$$eval('.mg2 .ft-card[data-tile]', (ts) => ts.map((t) => !!t.querySelector('.cost-reaction')));
  assert.ok(re.length > 0 && re.every(Boolean), 'остались только реакции');

  await page.locator('.mg2-filters .mg-coin[data-c="reaction"]').click();
  await page.waitForTimeout(700);
  assert.equal(await page.locator('.mg2 .ft-card[data-tile]').count(), all, 'все плитки вернулись');
  assert.equal(await page.locator('.m2-say.is-foot').count(), 0);
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mg2-body')).scrollTop), 240, 'лист там же, где был до отбора');
  assert.equal(await page.locator('.mg2 .leaf-t:disabled').count(), 0);

  // отбор снимается вместе со шторкой: в следующий раз лист целый
  await coin.click();
  await page.waitForTimeout(500);
  await page.mouse.click(20, 400);
  await page.locator('.mg2-layer').waitFor({ state: 'hidden' });
  await openRight(page);
  assert.equal(await page.locator('.mg2 .ft-card[data-tile]').count(), all);
  assert.equal(await coin.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('жест от правого края открывает, полоса листа слева закрывает, шторка помнит место', async () => {
  const ph = PHONES[0];
  const w = ph.options.viewport?.width || 360;
  const { ctx, page, errors } = await sheet(browser, ph);
  assert.equal(await page.locator('.foot-row > .foot-b').count(), 3, 'на «Бое» три перехода в ряд');
  assert.deepEqual([...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)], [], '«Бой» с третьим переходом: ничего не обрезано, всё нажимается');
  await swipe(page, w - 40, w - 260);
  await page.locator('.mg2-layer.is-open').waitFor();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.mg2-title').innerText(), 'Умения и магия');
  assert.equal(await page.locator('.mg-layer.is-open .mg').count(), 0, 'прежняя шторка в 2.0 не открывается');
  await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.mg2-body')); b.dispatchEvent(new Event('touchstart')); b.scrollTop = 300; });

  await page.mouse.click(20, 400);
  await page.locator('.mg2-layer').waitFor({ state: 'hidden' });

  await swipe(page, w - 40, w - 260);
  await page.locator('.mg2-layer.is-open').waitFor();
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mg2-body')).scrollTop), 300, 'шторка открылась там, где её оставили');
  assert.equal(await page.$eval('.mg2 .leaf-t.is-on', (t) => /** @type {HTMLElement} */ (t).dataset.page), 'spells', 'и лента показывает этот раздел');

  // плитка открывает то же окно, что и на «Бое» (в 2.0 — карточка у плитки)
  await page.locator('.mg2 .ft-card[data-tile="spell"]', { hasText: 'Огненный шар' }).click();
  await page.locator('.drawer-layer.is-open').waitFor();
  assert.match(await page.locator('.drawer-layer.is-open').innerText(), /Огненный шар/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('облик зверя: шторка остаётся шторкой героя, а чего в облике нельзя, то тускло; вышла из облика — всё ярко', async () => {
  // Алексей 2026-12-23: «на шторке оставим друидские… чтобы это всегда было в доступе то, что в твоём персонаже»
  const { ctx, page, errors } = await sheet(browser, PHONES[1], { hero: 'druid' });
  const shut = async () => { await swipe(page, 60, 300); await page.waitForTimeout(450); };
  const names = () => page.$$eval('.mg2 .ft-card .ft-card-nm', (l) => l.map((x) => x.textContent));
  const spells = page.locator('.mg2 .ft-card[data-tile="spell"]'), dim = page.locator('.mg2 .ft-card[data-tile="spell"].is-spent');
  await openRight(page);
  const before = await names(), bright = await dim.count();
  assert.ok(await spells.count() > 0, 'у друида есть заклинания');
  assert.equal(await page.locator('.mg2 .m2-say').count(), 0);
  await shut();
  await beShape(page, 'black-bear', { find: 'медведь' });
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await openRight(page);
  assert.deepEqual(await names(), before, 'всё на своих местах, действий и особенностей зверя среди них нет');
  assert.equal(await dim.count(), await spells.count(), 'в Диком облике заклинания не накладываются');
  assert.match(await page.locator('.mg2 .m2-say').innerText(), /Чёрный медведь.*вернётся/, 'сказано, почему тускло');
  await shut();
  // особенности зверя — в окне по его имени
  await page.locator('.hero-top .ch-name').click();
  await page.locator('.drawer-layer.is-open .fm-trait').first().waitFor();
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await leaveShape(page);
  await openRight(page);
  assert.deepEqual(await names(), before);
  assert.equal(await dim.count(), bright);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('запас без кнопок не висит пустым: у группы есть плитки, иначе её заголовок сам открывает описание', async () => {
  const { ctx, page, errors } = await sheet(browser, PHONES[0], { hero: 'art20' });
  await openRight(page);
  const pools = await page.$$eval('.m2-group[data-group^="pool:"]', (gs) => gs.map((g) => ({
    n: g.querySelector('.m2-gh-n')?.textContent || '', tiles: g.querySelectorAll('.ft-card').length, read: !!g.querySelector('button.m2-gh'),
  })));
  assert.ok(pools.length > 2, 'запасы есть');
  for (const n of ['Внушение', 'Послание']) assert.ok(!pools.some((p) => p.n === n), `запаса «${n}» без кнопок нет`);
  for (const p of pools) assert.ok(p.tiles || p.read, `«${p.n}»: есть плитки или описание`);
  // «Хранящий заклинания предмет» теперь считает само сохранённое заклинание, пустой группы у него нет
  assert.ok(!pools.some((p) => p.n === 'Хранящий заклинания предмет'));
  await page.locator('button.m2-gh', { hasText: 'Магическая встряска' }).click();
  await page.locator('.drawer-layer.is-open .drawer', { hasText: 'Магическая встряска' }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('заголовок с запасом или ячейками нажимается: то же окно, что на «Персонаже» и «Бое», из него правило ячеек; вид обычного заголовка', async () => {
  const { ctx, page, errors } = await sheet(browser, PHONES[0]);
  await openRight(page);
  // «Чародейство» открывает своя плитка в группе: заголовок над ней не второй вход
  assert.equal(await page.locator('.m2-group[data-group="pool:sorcery-points"] button.m2-gh').count(), 0);
  assert.equal(await page.locator('.m2-group[data-group="pool:sorcery-points"] .ft-card[data-act="slot-to-points"]').count(), 1);
  const m = await sheet(browser, PHONES[0], { own: elementHero() });
  await openRight(m.page);
  const pool = m.page.locator('.m2-group[data-group="pool:ki"] button.m2-gh.is-quiet');
  assert.equal(await pool.locator('.m2-gh-go').count(), 0, 'без стрелки и лишних кнопок');
  await pool.click();
  await m.page.locator('.drawer-layer.is-open .drawer-title', { hasText: /^Очки ци$/ }).first().waitFor();
  assert.deepEqual(m.errors, []);
  await m.ctx.close();
  await page.keyboard.press('Escape');
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await openRight(page);
  await page.locator('.m2-group[data-group="c1"] button.m2-gh.is-quiet .m2-well').click();
  // то же окно, что у полосы ячеек на «Бое»: поправить счёт; правило читают из него (подробно windows-same.test.js)
  await page.locator('.drawer-layer.is-open .drawer-title', { hasText: /^Ячейки заклинаний$/ }).first().waitFor();
  await page.locator('.drawer.is-in .mk-desc', { hasText: 'Ячейки' }).click();
  await page.locator('text=Читать целиком >> visible=true').click();
  await page.locator('.drawer-layer.is-open .drawer', { hasText: 'тратит ячейку не ниже своего круга' }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});
