// Сервер не взял запись из-за своих пределов (tools/sql/app-limits.sql): игроку сказано простыми словами, что случилось и что
// сделать; «слишком часто» игру не прерывает. Ответы сервера подделаны, слова ответов те же, что у настоящего.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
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

for (const [limit, status, note, short, words] of /** @type {[string, number, boolean, RegExp, RegExp][]} */ ([
  ['many', 429, false, /Сервер взял паузу/, /Делать ничего не нужно[^]*уйдёт на сервер сам/],
  ['room', 429, true, /На сервере мало места/, /не удаляйте приложение и скажите об этом/],
  ['big', 413, true, /Герой слишком большой для сервера/, /Уменьшите портрет или сократите/],
])) test(`предел «${limit}»: слова в «Настройках»${note ? ' и записка на листе' : ', игру не прерывает'}`, async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  await ctx.route(/supabase\.co/, (r) => (/app_hero_save$/.test(r.request().url())
    ? r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ code: 'PT' + status, message: 'limit: ' + limit }) })
    : r.abort()));
  await ctx.routeWebSocket(/supabase\.co/, (ws) => { ws.close().catch(() => {}); });
  const page = await ctx.newPage(), errors = watchErrors(page);
  const refused = page.waitForResponse(/app_hero_save/);
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.waitForURL(/\?h=/);
  await waitReady(page);
  await page.locator('.who-name').waitFor();
  await refused;
  // шаг, сервер ему отказал; следующий шаг это замечает
  const again = page.waitForResponse(/app_hero_save/);
  await page.locator('.insp-star').first().click();
  await page.getByRole('button', { name: 'Мастер дал вдохновение' }).click();
  await again;
  await page.waitForTimeout(300);
  await page.locator('.hero-top .ft-undo').first().click();
  if (note) {
    await page.locator('.refuse-note').waitFor({ timeout: 5000 });
    assert.match(await page.locator('.refuse-note').innerText(), words);
    assert.equal(await page.locator('.refuse-note .fix-go').innerText(), 'Понятно');
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT_DIR, `limit-${limit}-note.png`) });
    await page.reload();
    await page.locator('.who-name').waitFor();
    await page.waitForTimeout(500);
  } else {
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.refuse-note').count(), 0);
  }
  await page.locator('.hero-top .ft-gear').click();
  await page.locator('.drawer-title', { hasText: 'Настройки' }).waitFor();
  await page.waitForTimeout(500);
  assert.match(await page.locator('.set-short').textContent() || '', short);
  await page.click('.lr-door[data-door="hero"]');
  await page.waitForTimeout(500);
  assert.match(await page.locator('.set-status').textContent() || '', words);
  await page.screenshot({ path: join(OUT_DIR, `limit-${limit}.png`) });
  assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []);
  await ctx.close();
});
