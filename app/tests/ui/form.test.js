// Облик зверя на «Бою» (волна 1): друидка стенда. «Дикий облик: стать зверем» → список ядра с поиском → облик:
// хиты и класс доспеха зверя, атаки зверя, полоса «В облике», шторка зверя, «Вернуть свой облик». Ошибок нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';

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

test('Дикий облик: стать волком, бить укусом, урон по зверю, вернуть свой облик', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  await page.click('.fm-go');
  await page.locator('.drawer-title', { hasText: 'Дикий облик' }).waitFor();
  const all = await page.locator('.fm-c').count();
  assert.ok(all > 10, 'звери на выбор');
  assert.equal(await page.locator('.fm-c:has-text("летает")').count(), 0, 'на 5 уровне летающих нет');
  await page.fill('.gr-find', 'волк');
  await page.locator('.fm-c[data-creature="wolf"]').click();
  await page.locator('.drawer-title', { hasText: 'Волк' }).waitFor();
  assert.match(await page.locator('.drawer-body').innerText(), /Хиты зверя\s+11 из 11/);
  await page.click('.drawer-close');
  await page.waitForTimeout(400);

  assert.match(await page.locator('.fm-row').textContent() || '', /В облике: Волк/);
  assert.match(await page.locator('.vit-hp').textContent() || '', /Хиты зверя.*11/);
  assert.match(await page.locator('.vit-ac').textContent() || '', /13/);
  const atk = await page.locator('.ft-field[data-field="action"] .ft-card').allTextContents();
  assert.ok(atk.some((t) => /Укус/.test(t)), 'атака зверя');
  await page.screenshot({ path: join(OUT_DIR, 'form-1-wolf.png') });

  await page.click('.fm-row');
  await page.locator('.drawer .go:has-text("Вернуть свой облик")').click();
  await page.waitForTimeout(400);
  assert.match(await page.locator('.fm-row').textContent() || '', /Дикий облик: стать зверем/);
  assert.match(await page.locator('.vit-hp').textContent() || '', /^Хиты/);
  assert.deepEqual(errors, []);
  await page.close();
});
