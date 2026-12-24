// Поправить вручную и время вне боя на стенде (волна 1, мелочи): тестовый чародей.
//  — ячейки на «Бою»: нажатие → шторка, «−» тратит ячейку I круга, «+» возвращает;
//  — «Единицы чародейства»: «−» тратит одну;
//  — «Отдых» → «Прошло время»: 10 минут отмечены.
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

test('ячейки и ресурсы вручную, время вне боя', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('button.tk-slots').first().click();
  await drawer(page, 'Ячейки заклинаний');
  const row = page.locator('.drawer .fx-row').first();
  const before = await row.locator('.fx-mid').textContent() || '';
  const [, left, max] = /осталось (\d+) из (\d+)/.exec(before) || [];
  await row.locator('.k-step').first().click();
  await page.waitForTimeout(350);
  assert.match(await page.locator('.drawer .fx-row').first().locator('.fx-mid').textContent() || '', new RegExp(`осталось ${Number(left) - 1} из ${max}`));
  await page.locator('.drawer .fx-row').first().locator('.k-step').last().click();
  await page.waitForTimeout(350);
  assert.match(await page.locator('.drawer .fx-row').first().locator('.fx-mid').textContent() || '', new RegExp(`осталось ${left} из ${max}`));
  await page.click('.drawer-close');
  await page.waitForTimeout(350);

  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  await page.click('.p2-st[data-res="sorcery-points"]');
  await drawer(page, 'Единицы чародейства');
  const sp = await page.locator('.drawer .fx-mid').textContent() || '';
  const n = Number((/осталось (\d+)/.exec(sp) || [])[1]);
  await page.locator('.drawer .k-step').first().click();
  await page.waitForTimeout(350);
  assert.match(await page.locator('.drawer .fx-mid').textContent() || '', new RegExp(`осталось ${n - 1} из`));
  await page.click('.drawer-close');
  await page.waitForTimeout(350);

  await page.click('.foot-rest');
  await drawer(page, 'Отдых');
  await page.click('.drawer [data-modes="spans"] .mode-sw-b:has-text("10 мин")');
  await page.locator('.drawer .fx-time .gr-todo', { hasText: 'Прошло: 10 минут' }).waitFor();
  assert.deepEqual(errors, []);
  await page.close();
});
