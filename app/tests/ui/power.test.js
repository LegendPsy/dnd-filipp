// Псионика и дисциплины стихий на экране (показ одобрен Алексеем 2026-12-24), телефон 320 точек:
//  — полоса костей открывает окно со всеми силами; первый раз даром, второй за кость, той же одной кнопкой;
//  — сила, которая ждёт своего мига, ведёт туда, где она появится; «Мимо» после кости возвращает кость;
//  — у приёма стихий шаг ци меняет урон, остаток и кнопку, и списывается ровно столько.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { psiHero, soulHero, elementHero } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} hero */
async function open(hero) {
  const ctx = await browser.newContext({ ...PHONES[0].options, viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const tap = async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); };
  const used = (/** @type {string} */ id) => page.evaluate((x) => /** @type {any} */ (window).APP_SHEET.journal.hero.state.res?.[x] || 0, id);
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, used, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}

test('Псионика: полоса, окно со всеми силами, даром и за кость, вернуть одну', async () => {
  const s = await open(psiHero());
  const bar = await s.vis('.ps-bar').boundingBox();
  assert.ok(bar && bar.height >= 44 && bar.x >= 0 && bar.x + bar.width <= 320);
  assert.equal(await s.page.locator('.ps-bar .rs-die:not(.is-spent)').count(), 5);
  await s.tap('.ps-bar');
  await s.narrow();
  assert.equal(await s.page.locator('.drawer .ft-card[data-act]').count(), 6, 'все силы 10 уровня');
  await s.tap('.drawer .ft-card[data-act="telekinetic-movement"]');
  await s.narrow();
  assert.match(await s.vis('.use-btn').innerText(), /Использовать даром/);
  await s.tap('.use-btn');
  assert.equal(await s.used('psionic-energy'), 3);
  await s.tap('.ps-bar');
  await s.tap('.drawer .ft-card[data-act="telekinetic-movement"]');
  assert.match(await s.vis('.ft-row').innerText(), /Кости к8[\s\S]*5[\s\S]*4/);
  assert.match(await s.vis('.use-btn').innerText(), /Использовать за кость/);
  await s.tap('.use-btn');
  assert.equal(await s.used('psionic-energy'), 4);
  await s.tap('.ps-bar');
  await s.tap('.use-btn:has-text("Вернуть одну кость")');
  assert.equal(await s.used('psionic-energy'), 3);
  assert.equal(await s.page.locator('.ps-bar .rs-die:not(.is-spent)').count(), 5);
  await s.tap('.ps-bar');
  assert.equal(await s.page.locator('.use-btn:visible').count(), 0, 'второй раз до отдыха нельзя');
  await s.tap('.drawer .ft-card[data-act="protective-field"]');
  await s.tap('.use-btn:has-text("Меня ранили")');
  assert.ok(await s.page.locator('.drawer input:visible').count() >= 1, 'открылось окно урона');
  await s.done();
});

test('Клинок души: полоса и окно из тех же частей', async () => {
  const s = await open(soulHero());
  await s.tap('.ps-bar');
  await s.narrow();
  assert.match(await s.vis('.drawer').innerText(), /Когда захотите[\s\S]*Психический шёпот[\s\S]*Когда не вышло[\s\S]*Она остаётся у вас/);
  await s.tap('.drawer .ft-card[data-act="homing-strikes"]');
  assert.match(await s.vis('.use-btn').innerText(), /Ударить: Психический клинок/);
  await s.done();
});

test('Стихии: поле на «Бое», шаг ци меняет урон и цену, списывается столько же', async () => {
  const s = await open(elementHero());
  assert.equal(await s.page.locator('.el-grid .ft-card:visible').count(), 4);
  await s.narrow();
  await s.tap('.el-grid .ft-card[data-act="water-whip"]');
  await s.narrow();
  assert.match(await s.vis('.el-out').innerText(), /3к10 урона/);
  await s.tap('.el-step .k-step:last-child');
  await s.tap('.el-step .k-step:last-child');
  assert.match(await s.vis('.el-out').innerText(), /5к10 урона/);
  assert.match(await s.vis('.ft-row').innerText(), /Очки ци[\s\S]*9[\s\S]*5/);
  assert.match(await s.vis('.use-btn').innerText(), /Использовать за 4 ци/);
  await s.tap('.use-btn');
  assert.equal(await s.used('ki'), 6);
  await s.done();
});
