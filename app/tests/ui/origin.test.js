// Откуда это у героя (Алексей 2026-12-19, снимок Тембеля: «Медведь — Варвар», а что это и где выбиралось — не понять).
// На экране: «Без броска» → сопротивление → «Откуда: Медведь» → описание медведя: под заголовком «Выбор внутри подкласса»,
// цепочка «Варвар → Путь тотемного воина → Тотемный дух → Медведь» (родители нажимаются) и «Выбрано на 3 уровне варвара».
// Умение на «Бое» («Ярость») — тоже с видом, классом и уровнем.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES.find((p) => /iPhone/.test(p.name)) ?? PHONES[0];

test('Тембель: у медведя-тотема видно, что это, откуда и где выбиралось; родители открываются', async () => {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort()); // тестовый герой без сервера
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?sample=tembel');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await page.locator('.who-name').waitFor();

  // «Бой» → «Ярость»: под заголовком вид, класс и уровень; «Использовать» включает Ярость (сопротивления медведя)
  await page.click('.tab[data-tab="fight"]');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.locator('button', { hasText: 'Ярость' }).first().click();
  const rage = page.locator('.drawer-layer.is-open .drawer').last();
  await rage.locator('.desc-origin').waitFor();
  assert.equal((await rage.locator('.desc-origin').innerText()).replace(/\s+/g, ' ').trim(), 'Умение класса Варвар → Ярость Получено на 1 уровне варвара.');
  await rage.locator('.way-tile', { hasText: 'Использовать' }).click();
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.click('.tab[data-tab="char"]');

  // сопротивления медведя — плитка «Сопротивление» с метками видов (2026-12-19: без «всё, кроме …»)
  await page.locator('.ch-qdef[data-def="Сопротивление"]').click();
  const from = page.locator('.drawer-layer.is-open .src-of').first();
  await from.waitFor();
  await from.locator('[data-desc]', { hasText: 'Медведь' }).click();
  const top = page.locator('.drawer-layer.is-open .drawer', { hasText: 'Медведь' }).last();
  const og = top.locator('.desc-origin');
  await og.waitFor();
  assert.match(await top.innerText(), /Выбор внутри подкласса/);
  assert.equal((await og.locator('.desc-origin-chain').innerText()).replace(/\s+/g, ' ').trim(), 'Варвар → Путь тотемного воина → Тотемный дух → Медведь');
  assert.equal(await og.locator('.desc-origin-when').innerText(), 'Выбрано на 3 уровне варвара.');
  assert.equal(await og.locator('[data-desc]').count(), 3, 'родители нажимаются');
  await page.screenshot({ path: join(OUT_DIR, 'origin-1-medved.png') });

  // родитель открывается шагом глубже: «Тотемный дух» — умение подкласса с уровнем
  await og.locator('[data-desc]', { hasText: 'Тотемный дух' }).click();
  const spirit = page.locator('.drawer-layer.is-open .drawer', { hasText: 'Тотемный дух' }).last();
  await spirit.locator('.desc-origin').waitFor();
  const st = await spirit.innerText();
  assert.match(st, /Умение подкласса/);
  assert.match(st, /Получено на 3 уровне варвара/);
  await page.screenshot({ path: join(OUT_DIR, 'origin-2-totem.png') });
  assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []);
  await ctx.close();
});
