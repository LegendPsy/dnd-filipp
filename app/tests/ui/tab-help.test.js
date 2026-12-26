// «?» на портрете открывает «Обучение» (Алексей 2026-12-26), а его первая строка объясняет открытый раздел
// (Алексей 2026-12-14), а не шапку:
//  — на каждой видимой вкладке «Что на этой вкладке» открывает справку с названием этой вкладки;
//  — у «Боя» своя справка «Как устроен бой»;
//  — текст справки не вылезает по ширине на маленьком телефоне, ошибок страницы нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, openTab } from '../helpers/browser.js';
import { HELP } from '../../engine/ui/tabs/help.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

/** Верхняя карточка. */
const TOP = '.drawer.is-in:not(.is-behind)';

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test('справка «?» по открытой вкладке', async () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) {
    const page = await (await browser.newContext({ viewport: vp, hasTouch: true })).newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    await waitReady(page);
    const ids = await page.locator('.tabbar .tab:not([hidden])').evaluateAll((bs) => bs.map((b) => /** @type {HTMLElement} */ (b).dataset.tab));
    ids.push('talk', 'gear'); // обороты монеток «Персонажа» и «Предметов»
    assert.ok(ids.length >= 6, `вкладок видно: ${ids.join(', ')}`);
    for (const id of ids) {
      await openTab(page, String(id));
      await page.waitForTimeout(150);
      await page.click('.hero-top .ft-help');
      await page.locator('.drawer .pk-row', { hasText: 'Что на этой вкладке' }).click();
      const want = id === 'fight' ? 'Как устроен бой' : HELP[/** @type {string} */ (id)]?.title;
      assert.ok(want, `для вкладки ${id} есть справка`);
      await page.locator('.drawer-title', { hasText: want }).waitFor();
      await page.waitForTimeout(300);
      assert.notEqual(await page.locator(`${TOP} .drawer-title`).textContent(), 'Шапка героя', `${id}: справка шапки вместо раздела`);
      const over = await page.locator(TOP).evaluate((d) => d.scrollWidth - d.clientWidth);
      assert.ok(over <= 1, `${id} ${vp.width}: справка шире экрана на ${over}`);
      if (vp.width === 390) await page.screenshot({ path: join(OUT_DIR, `tab-help-${id}.png`) });
      await page.click(`${TOP} .drawer-close`);
      await page.waitForTimeout(350);
    }
    assert.deepEqual(errors, []);
    await page.context().close();
  }
});
