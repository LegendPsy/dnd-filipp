// «Назад» телефона и браузера закрывает верхнее окно, а не лист (engine/ui/win-back.js; ЛМ-7). Настоящее приложение с главной:
// окно за окном, шторка, вопрос посреди применения, повторное «назад» без нажатий, выход с листа, когда окон нет.
// Здесь же Esc на компьютере: одно нажатие закрывает одно.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** Главная, с неё лист тестового чародея: под листом в истории лежит главная, как у игрока. */
async function sheet() {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  // сервера героев у проверки нет
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (w) => w.close());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.locator('.ask-go, .tabbar .tab').first().waitFor();
  const go = page.locator('.ask-go');
  if (await go.count()) await go.click();
  await page.locator('.tabbar .tab[data-tab="fight"]').click();
  await page.waitForTimeout(500);
  return { ctx, page, errors };
}
/** «Назад» браузера: ответа страницы ждём сами, новой страницы может и не быть. @param {import('playwright').Page} page */
const back = async (page) => { await page.evaluate(() => { history.back(); }); await page.waitForTimeout(600); };
const onSheet = (/** @type {import('playwright').Page} */ page) => page.locator('.tabbar .tab').count();
const drawers = (/** @type {import('playwright').Page} */ page) => page.locator('.drawer-layer.is-open .drawer.is-in').count();

test('«назад» закрывает карточку, шторку и вторую страницу по одной; без окон уходит на главную', async () => {
  const { ctx, page, errors } = await sheet();
  await page.locator('.vit-hp').first().click();
  await page.waitForTimeout(500);
  assert.equal(await drawers(page), 1);
  await back(page);
  assert.equal(await drawers(page), 0, 'карточка хитов закрылась');
  assert.ok(await onSheet(page), 'лист на месте');

  // страница за страницей: шаг назад, потом закрыть, и всё это подряд, без нажатий между ними
  await page.locator('.vit-hp').first().click();
  await page.waitForTimeout(500);
  await page.evaluate(() => { const c = /** @type {any} */ (window).document.querySelector('.drawer.is-in [data-desc], .drawer.is-in [data-tip]'); c?.click(); });
  await page.waitForTimeout(500);
  await page.locator('.card-hint-more').click({ timeout: 1000 }).catch(() => {});
  await page.waitForTimeout(500);
  for (let i = 0; i < 4 && (await drawers(page) || await page.locator('.card-hint').count()); i++) { await back(page); assert.ok(await onSheet(page), 'лист на месте'); }
  assert.equal(await drawers(page), 0);

  // окно закрыли сами, потом «назад»: лишняя запись не съедает нажатие
  await page.locator('.vit-hp').first().click();
  await page.waitForTimeout(500);
  await page.locator('.drawer.is-in .drawer-close').click();
  await page.waitForTimeout(500);
  await back(page);
  await page.waitForTimeout(600);
  assert.equal(await onSheet(page), 0, 'окон нет: ушли с листа');
  assert.equal(new URL(page.url()).search, '');
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
  await ctx.close();
});

test('«назад» посреди применения спрашивает, как крестик, и ничего не теряет', async () => {
  const { ctx, page, errors } = await sheet();
  await page.locator('.sheet-pane .ft-card', { hasText: 'Палящий луч' }).first().click();
  await page.locator('.drawer.is-in .use-btn').first().click();
  // луч лёг: ждём «Попал» и «Мимо»
  await page.waitForFunction(() => { const w = /** @type {any} */ (window), b = /** @type {HTMLElement | null} */ (document.querySelector('.r2-foot .r2-step')); return w.APP_ROLL2_LANDS && !w.APP_TRAY?.busy && b && getComputedStyle(b).visibility === 'visible'; }, null, { timeout: 40000 });
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.r2-layer.is-open').count(), 1);
  await back(page);
  assert.equal(await page.locator('.r2-quit:not([hidden])').count(), 1, 'вопрос «Применение не закончено»');
  await back(page);
  assert.equal(await page.locator('.r2-quit:not([hidden])').count(), 0, 'второе «назад» = «Продолжить применение»');
  assert.equal(await page.locator('.r2-layer.is-open').count(), 1);
  assert.ok(await onSheet(page));
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
  await ctx.close();
});

test('шторки закрываются «назад»', async () => {
  const { ctx, page, errors } = await sheet();
  const box = /** @type {any} */ (page.viewportSize());
  const cdp = await ctx.newCDPSession(page);
  const swipe = async (/** @type {number} */ a, /** @type {number} */ b) => {
    const y = box.height * .4;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a, y }] });
    for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a + (b - a) * i / 6, y }] }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(700);
  };
  for (const [a, b, sel] of /** @type {const} */ ([[60, 330, '.side-layer.is-open'], [330, 60, '.mg-layer.is-open']])) {
    await swipe(a, b);
    assert.equal(await page.locator(sel).count(), 1, sel);
    await back(page);
    assert.equal(await page.locator(sel).count(), 0, `${sel} закрылась`);
    assert.ok(await onSheet(page), 'лист на месте');
  }
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
  await ctx.close();
});

test('компьютер: Esc закрывает по одному, и сначала то, что сверху', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.w-right .ft-card', { hasText: 'Огненный снаряд' }).first().click();
  await page.locator('.drawer.is-in [data-tip], .drawer.is-in [data-desc], .drawer.is-in [data-hint-t]').first().click();
  await page.locator('.card-hint').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  assert.deepEqual([await page.locator('.card-hint').count(), await drawers(page)], [0, 1], 'подсказка ушла, карточка осталась');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  assert.equal(await drawers(page), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('герой начинает не с 1 уровня: «назад» телефона ведёт по вопросам создания, ничего не теряя, а с первого уходит в меню', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (w) => w.close());
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const errors = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  for (let k = 0; k < 40; k++) {
    const kind = await page.evaluate(() => /** @type {HTMLElement | null} */ (document.querySelector('.mk-body'))?.dataset.kind);
    if (kind === 'done') break;
    if (kind === 'level') await page.locator('.mk-lv[data-lvl="3"]').click();
    if (kind === 'text') await page.locator('.mk-input').fill('Проба');
    else while (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await page.locator('.mk-next').click();
  }
  const at = () => page.evaluate(() => JSON.parse(localStorage.getItem('app-create-draft') || '').cur);
  const made = await page.locator('.mk-body').innerText();
  await page.waitForTimeout(500);
  /** @type {string[]} */ const seen = [await at()];
  for (let k = 0; k < 3; k++) { await back(page); seen.push(await at()); }
  assert.equal(new Set(seen).size, 4, `по одному вопросу: ${seen}`);
  for (let k = 0; k < 3; k++) await page.locator('.mk-next').click();
  assert.equal(await page.locator('.mk-body').innerText(), made, 'выборы на месте');
  // первый вопрос: идти назад некуда, «назад» уходит в меню, и создание там можно продолжить
  await page.locator('.mk-step').first().click();
  await page.waitForTimeout(500);
  await back(page);
  await page.waitForTimeout(900);
  assert.equal(new URL(page.url()).search, '', 'с первого вопроса уходят в меню');
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  await page.locator('.mk-step').last().click();
  while (await at() !== 'done') await page.locator('.mk-next').click();
  // дошли до конца: «назад» с листа не открывает пустое создание
  await page.locator('.mk-next').click();
  await page.locator('.ask-open').click();
  await page.locator('.tabbar .tab').first().waitFor();
  await page.waitForTimeout(500);
  await back(page);
  await page.waitForTimeout(900);
  assert.equal(new URL(page.url()).search, '', 'с листа уходят на главную');
  assert.deepEqual(errors.filter((e) => !/Failed to load resource|ERR_FAILED/.test(e)), []);
  await ctx.close();
});
