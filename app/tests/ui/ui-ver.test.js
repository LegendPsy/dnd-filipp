// Версия вида приложения (Алексей 2026-12-23): нынешний вид и «Версия 2.0» живут рядом, игрок выбирает в «Настройках».
//  — пока игрок не выбрал сам, включён нынешний вид (признак data-ui="1" на корне страницы);
//  — «Настройки» → «Вид приложения» → «Версия 2.0»: признак меняется сразу, выбор помнит устройство;
//  — вернуться к нынешнему можно там же; адрес ?ui=2 на стенде сильнее сохранённого выбора.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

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

/** @param {import('playwright').Page} page */
const ui = (page) => page.evaluate(() => document.documentElement.dataset.ui);
/** @param {import('playwright').Page} page */
const saved = (page) => page.evaluate(() => localStorage.getItem('app-ui-ver'));

test('«Настройки»: вид приложения нынешний или «Версия 2.0», выбор помнит устройство', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);

  assert.equal(await ui(page), '1', 'пока игрок не выбрал сам, включён нынешний вид');
  await page.click('.hero-top .ft-gear');
  assert.equal(await page.getAttribute('.set-ver-b[data-v="1"]', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('.set-ver-b[data-v="2"]', 'aria-pressed'), 'false');

  await page.locator('.set-ver-b', { hasText: 'Версия 2.0' }).click();
  assert.equal(await ui(page), '2', 'признак версии меняется сразу');
  assert.equal(await page.getAttribute('.set-ver-b[data-v="2"]', 'aria-pressed'), 'true');
  assert.equal(await saved(page), '2');
  assert.match(await page.innerText('.set-ver .set-say'), /Вернуться к нынешнему/);

  await page.reload();
  await waitReady(page);
  assert.equal(await ui(page), '2', 'выбор пережил перезагрузку');
  await page.click('.hero-top .ft-gear');
  assert.equal(await page.getAttribute('.set-ver-b[data-v="2"]', 'aria-pressed'), 'true');

  await page.locator('.set-ver-b', { hasText: 'Нынешний' }).click();
  assert.equal(await ui(page), '1');
  assert.equal(await saved(page), '1');

  // адрес ?ui=2 включает версию 2.0 на стенде, сохранённый выбор не трогает
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&ui=2');
  await waitReady(page);
  assert.equal(await ui(page), '2');
  assert.equal(await saved(page), '1');

  assert.deepEqual(errors, []);
  await ctx.close();
});

test('блок «Вид приложения» помещается и нажимается на всех телефонах', async () => {
  for (const phone of PHONES) {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    await waitReady(page);
    await page.click('.hero-top .ft-gear');
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.set-ver-b')].map((b) => {
      const r = b.getBoundingClientRect();
      return { w: r.width, h: r.height, left: r.left, right: r.right, cut: b.scrollWidth > b.clientWidth + 1 };
    }));
    assert.equal(boxes.length, 2, phone.name);
    for (const r of boxes) {
      assert.ok(r.h >= 44 && r.w >= 44, `${phone.name}: кнопка не меньше 44 точек`);
      assert.ok(r.left >= 0 && r.right <= (phone.options.viewport?.width ?? 0), `${phone.name}: кнопка в пределах экрана`);
      assert.ok(!r.cut, `${phone.name}: подпись кнопки не обрезана`);
    }
    await ctx.close();
  }
});
