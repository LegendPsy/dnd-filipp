// Источник нажимается (Алексей 2026-12-18: «нажимаешь на сопротивление, там написано, за счёт чего это даётся, а
// возможности нажать и почитать нет»). На экране: «Сопротивление: огонь» → «Откуда: Адское сопротивление»
// открывает описание расовой черты; в «Меня ранили» имя в скобках тоже нажимается, до урона и после.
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

const PH = PHONES.find((p) => /Pixel/.test(p.name)) ?? PHONES[0];

test('«Откуда» у сопротивления и в «Меня ранили» нажимается и открывает описание источника', async () => {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');

  // полоска «Сопротивление»: сопротивление огню тифлинга
  await page.locator('.p2-def', { hasText: /огонь/i }).locator('.tag-l').click();
  const from = page.locator('.drawer-layer.is-open .src-of');
  await from.waitFor();
  assert.match(await from.innerText(), /Адское сопротивление/);
  const link = from.locator('[data-desc]');
  assert.equal(await link.count(), 1, 'источник — кнопка с описанием');
  await link.click();
  await page.locator('.drawer-layer.is-open .drawer', { hasText: 'огн' }).first().waitFor();
  const top = await page.locator('.drawer-layer.is-open .drawer').first().innerText();
  assert.match(top, /Адское сопротивление/);
  assert.match(top, /сопротивлен/i);
  await page.evaluate(() => /** @type {HTMLElement|null} */ (document.querySelector('.drawer-close'))?.click());
  await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'), null, { timeout: 2000 }).catch(() => {});

  // «Меня ранили»: огонь — защита с нажимаемым источником до записи и после
  await page.locator('.vit-hp').click();
  await page.locator('.drawer .mode-sw-b[data-dmg="fire"]').click();
  const def = page.locator('.drawer .ft-def');
  assert.match(await def.innerText(), /Сопротивление к виду «огонь» \(Адское сопротивление\): урон вдвое меньше/);
  assert.equal(await def.locator('[data-desc]').count(), 1, 'до урона источник нажимается');
  await page.locator('.drawer .ft-input-n').fill('11');
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  const note = page.locator('.drawer .ft-note', { hasText: 'Получено 5' });
  await note.waitFor();
  assert.match(await note.innerText(), /\(Адское сопротивление\): урон уменьшен вдвое/);
  assert.equal(await note.locator('[data-desc]').count(), 1, 'после урона источник нажимается');
  assert.ok(!(await note.innerText()).includes('\u0001'), 'служебной метки не видно');
  assert.deepEqual(errors, []);
  await ctx.close();
});
