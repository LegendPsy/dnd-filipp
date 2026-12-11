// Вдохновение на стенде (волна 1): тестовый чародей, у мастера правило «переброс любого кубика».
//  — «Мастер дал вдохновение» → бросок → в шторке вдохновения бросок из журнала → переброс, вдохновение ушло;
//  — по книге (правило выключено): «С вдохновением» → следующая проверка с преимуществом, вдохновение ушло.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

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

/** @param {import('playwright').Page} page @param {string} title */
const drawer = async (page, title) => {
  await page.locator('.drawer-title', { hasText: title }).waitFor();
  await page.waitForTimeout(300);
};
/** Бросить проверку Ловкости. @param {import('playwright').Page} page */
const rollDex = async (page) => {
  await page.click('.ab[data-ab="dex"]');
  await drawer(page, 'Ловкость');
  await page.locator('.drawer .roll').first().click();
  await page.locator('.drawer .roll-total').first().waitFor();
  const t = await page.locator('.drawer-sub').textContent();
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  return t || '';
};

test('правило мастера: вдохновение перебрасывает кубик из журнала', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.res-b[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer .go:has-text("Мастер дал вдохновение")');
  await drawer(page, 'Вдохновение');
  assert.match(await page.locator('.drawer-sub').textContent() || '', /есть/);
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  await rollDex(page);
  await page.click('.res-b[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  const row = page.locator('.gr-opt[data-roll]').first();
  assert.match(await row.textContent() || '', /Ловкость/);
  await row.click();
  await page.locator('.gr-note', { hasText: 'теперь' }).waitFor();
  assert.match(await page.locator('.drawer-sub').textContent() || '', /нет/, 'вдохновение потрачено');
  assert.deepEqual(errors, []);
  await page.close();
});

test('по книге: «С вдохновением» — следующая проверка с преимуществом', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.who');
  await drawer(page, 'Уровень');
  await page.click('.gr-rule:has-text("Вдохновение")');
  await drawer(page, 'Уровень');
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  await page.click('.res-b[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer .go:has-text("Мастер дал вдохновение")');
  await drawer(page, 'Вдохновение');
  await page.click('.gr-rule:has-text("С вдохновением")');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  const sub = await rollDex(page);
  assert.match(sub, /с вдохновением/);
  assert.equal(await page.locator('.res-b[data-res="insp"] .pip.is-spent').count(), 1, 'вдохновение ушло');
  assert.deepEqual(errors, []);
  await page.close();
});
