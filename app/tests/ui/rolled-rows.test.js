// Выпавшее по таблице умения становится плиткой: Всплеск дикости варвара (две строки на выбор с 14 уровня) и эликсиры алхимика.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { elixirHero, surgeBarbarian } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} hero */
async function open(hero) {
  const ctx = await browser.newContext({ ...PHONES[0].options, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  const card = (/** @type {string} */ n) => page.locator('.ft-card:visible', { hasText: n }).first();
  const rows = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.act.find((/** @type {any} */ a) => a.opts?.rows)?.opts.rows);
  return { page, card, rows, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}

test('Всплеск дикости: выпали две строки — окно спрашивает, какую; взятая одна и открыта', async () => {
  const s = await open(surgeBarbarian());
  const bar = s.page.locator('.sheet-pane .ps-bar', { hasText: 'Всплеск' });
  assert.match(await bar.innerText(), /бросьте к8/);
  await bar.tap();
  const go = s.page.locator('.use-btn:visible').last();
  await go.tap();
  const picks = s.page.locator('.drawer:visible .as-row');
  await picks.first().waitFor();
  assert.equal(await picks.count(), (await s.rows()).length, 'сколько строк на выбор, столько кнопок');
  const n = (await picks.first().locator('b').innerText()).trim();
  await picks.first().tap();
  assert.equal((await go.innerText()).trim().toLowerCase(), `взять: ${n.toLowerCase()}`);
  await go.tap();
  await s.page.locator('.drawer:visible .sgn-t', { hasText: n }).first().waitFor();
  assert.equal((await s.rows()).length, 1);
  await s.done();
});

test('Эликсиры: сваренный встаёт склянкой в полосу «Эликсиры», окно сразу показывает полку', async () => {
  const s = await open(elixirHero());
  const bar = s.page.locator('.sheet-pane .ps-bar:visible');
  assert.match(await bar.innerText(), /пора варить/);
  await bar.tap();
  await s.page.locator('.use-btn:visible', { hasText: 'Сварить на сегодня' }).last().tap();
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.act?.length);
  assert.equal((await s.rows()).length, 1);
  assert.equal(await s.page.locator('.drawer.is-in .is-shelf .so-it:visible').count(), 1, 'на полке одна склянка');
  assert.equal(await bar.locator('.ow-flask').count(), 1);
  await s.done();
});
