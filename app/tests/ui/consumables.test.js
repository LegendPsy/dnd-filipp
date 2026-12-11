// Расходники (этап И8) на стенде листа: зелье пьётся кнопкой, свиток выбирает заклинание и сгорает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {import('playwright').Page} page @param {string} q @param {string} id */
const addItem = async (page, q, id) => {
  await page.click('.bg-add');
  await page.fill('.bg-find', q);
  await page.click(`.bg-pick-r[data-id="${id}"]`);
  await page.click('.drawer-body .go.go-soft');
  await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
};

const phone = PHONES[0];
test(`зелье лечения пьётся кнопкой и уходит из сумки: ${phone.name}`, async () => {
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.bag');
  await addItem(page, 'зелье лечения', 'potion-of-healing');
  await page.click('.bg-it >> text=Зелье лечения');
  await page.click('.bg-use .go[data-act="potion-of-healing-use"]');
  await page.waitForSelector('.drawer-body');
  assert.match(await page.textContent('.drawer-body') || '', /Вы восстановили \d+/);
  assert.equal(await page.locator('.bg-it >> text=Зелье лечения').count(), 0);
  await page.click('.drawer-close');
  assert.deepEqual(errors, []);
  await ctx.close();
});
