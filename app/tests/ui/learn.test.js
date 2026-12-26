// «Обучение» за «?» на портрете (Алексей 2026-12-26: «оставляем кнопку вопросика… и там будет обучение, не в настройках»).
// Сами уроки проходят learn-phone, learn-small, learn-tablet, learn-desk. Здесь окно, вход в урок и выход из него.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const TOP = '.drawer.is-in:not(.is-behind)';
/** @param {import('playwright').Page} page @param {string} words */
const row = (page, words) => page.locator(`${TOP} .pk-row`, { hasText: words }).first();
async function sheet(tab = 'fight') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + `stand/sheet/?tab=${tab}`);
  await waitReady(page);
  return { ctx, page, errors };
}

test('«?» открывает «Обучение», в «Настройках» его нет', async () => {
  const { ctx, page, errors } = await sheet();
  await page.tap('.hero-top .ft-help');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Обучение' }).waitFor();
  for (const n of ['Что на этой вкладке', 'Первые шаги', 'Понимать подсказки листа', 'Другие классы']) assert.equal(await row(page, n).count(), 1, n);
  await page.tap(`${TOP} .drawer-close`);
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.tap('.hero-top .ft-gear');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Настройки' }).waitFor();
  assert.doesNotMatch(String(await page.textContent(TOP)), /Обучение/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('урок: чужое не нажимается, выход возвращает своего героя и список уроков', async () => {
  const { ctx, page, errors } = await sheet('bag');
  const name = await page.textContent('.hero-top .who');
  const keep = await page.evaluate(() => JSON.stringify({ ...localStorage, 'learn-done': null, 'learn-used': null }));
  await page.tap('.hero-top .ft-help');
  await row(page, 'Понимать подсказки листа').tap();
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Понимать подсказки листа' }).waitFor();
  await row(page, 'Цвет рамки').tap();
  await page.waitForSelector('.learn-bar.is-on');
  assert.notEqual(await page.textContent('.hero-top .who'), name, 'в уроке пробный герой');
  await page.waitForTimeout(700);
  await page.touchscreen.tap(195, 330); // плитка «Боя», о которой шаг не говорит
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.drawer.is-in').count(), 0, 'лишнее нажатие ничего не открыло');
  assert.equal(await page.getAttribute('.learn', 'data-step'), '1');
  await page.tap('.learn-x');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Понимать подсказки листа' }).waitFor();
  assert.equal(await page.locator('.learn').count(), 0);
  assert.equal(await page.textContent('.hero-top .who'), name, 'свой герой на месте');
  assert.equal(await page.getAttribute('.sheet', 'data-tab'), 'bag', 'та же вкладка');
  await page.tap(`${TOP} .drawer-up`);
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Обучение' }).waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify({ ...localStorage, 'learn-done': null, 'learn-used': null })), keep, 'настройки и запись героя не тронуты');
  assert.deepEqual(errors, []);
  await ctx.close();
});
