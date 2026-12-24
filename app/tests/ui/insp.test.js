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
/**
 * Бросить проверку Ловкости из левой шторки бросков (на «Персонаже» бросков больше нет, вариант Д 2026-12-12).
 * Возвращает кубики броска: «к20: 14 (3 не в счёт)». @param {import('playwright').Page} page
 */
const rollDex = async (page) => {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.waitForTimeout(300);
  await page.locator('.side-r.is-check[aria-label^="Проверка: Ловкость"]').click();
  await page.locator('.side-out .tot-s').waitFor();
  const t = await page.locator('.side-out .tot-s').textContent();
  await page.mouse.click(385, 30);
  await page.locator('.side-layer').waitFor({ state: 'hidden' });
  await page.locator('.r2-layer').waitFor({ state: 'hidden' }).catch(() => {});
  return t || '';
};
/** Страница телефона с касаниями. */
const phonePage = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();

test('правило мастера: вдохновение перебрасывает кубик из журнала', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.p2-st[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer .go:has-text("Мастер дал вдохновение")');
  await drawer(page, 'Вдохновение');
  assert.match(await page.locator('.drawer-sub').textContent() || '', /есть/);
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  await rollDex(page);
  await page.click('.p2-st[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  const row = page.locator('.pk-row[data-roll]').first();
  assert.match(await row.textContent() || '', /Ловкость/);
  await row.click();
  await page.locator('.gr-note', { hasText: 'теперь' }).waitFor();
  assert.match(await page.locator('.drawer-sub').textContent() || '', /нет/, 'вдохновение потрачено');
  assert.deepEqual(errors, []);
  await page.close();
});

test('по книге: «С вдохновением» — следующая проверка с преимуществом', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.who');
  await drawer(page, 'Путь героя');
  await page.click('[data-rules]');
  await drawer(page, 'Правила мастера');
  await page.click('.gr-rule:has-text("Вдохновение")');
  await drawer(page, 'Правила мастера');
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  await page.click('.p2-st[data-res="insp"]');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer .go:has-text("Мастер дал вдохновение")');
  await drawer(page, 'Вдохновение');
  await page.click('.gr-rule:has-text("С вдохновением")');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  const dice = await rollDex(page);
  assert.match(dice, /не в счёт/, 'с вдохновением два к20');
  assert.equal(await page.locator('.p2-st[data-res="insp"] .pip.is-spent').count(), 1, 'вдохновение ушло');
  assert.deepEqual(errors, []);
  await page.close();
});
