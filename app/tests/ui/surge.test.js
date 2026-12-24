// Волна дикой магии на стенде (волна 1): тестовый чародей «Дикой магии».
//  — «Поток хаоса» на «Персонаже» открывает шторку волны; «Мастер попросил к20» → итог броска словами;
//  — бросаем, пока не выпадет «1» (не больше 200 раз): тогда видна строка таблицы к100 своим текстом.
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

test('волна: к20 по просьбе мастера, на «1» — строка таблицы', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.p2-st[data-res="tides-of-chaos"]');
  await page.locator('.drawer-title', { hasText: 'Волна дикой магии' }).waitFor();
  await page.click('.drawer .go:has-text("Мастер попросил к20")');
  // выпала не единица — «к20: N. Волны нет»; единица сразу зовёт к таблице
  await page.locator('.drawer .gr-note, .drawer .go:has-text("Бросить к100")').first().waitFor();
  assert.match(await page.locator('.drawer-body').innerText(), /к20: \d+|к100/);
  let surged = false;
  for (let i = 0; i < 200 && !surged; i++) {
    if (await page.locator('.drawer .part-h', { hasText: 'к100' }).count()) { surged = true; break; }
    if (await page.locator('.drawer .sg-card').count()) { surged = true; break; }
    // единица: сначала сказано, что волна случилась, строку таблицы бросают отдельной кнопкой (2026-12-23)
    const due = page.locator('.drawer .go', { hasText: 'Бросить к100' });
    if (await due.count()) { await due.click(); surged = true; break; }
    await page.click('.drawer .go:has-text("Мастер снова попросил к20")');
  }
  assert.ok(surged, 'за 200 бросков «1» выпала хоть раз');
  assert.ok((await page.locator('.drawer .drawer-text').count()) > 0, 'текст строки виден');
  assert.deepEqual(errors, []);
  await page.close();
});
