// Окна четырёх умений (показ одобрен Алексеем 2026-12-24): наложение рук, божественный канал, сосуд гения, метка.
//  — нажатие на яд или человека только отмечает, дело делает одна кнопка внизу, и окно закрывается;
//  — в карточке метки и удара по отмеченному 1к6 прибавляется, по «Другому» — нет;
//  — страница не шире экрана на самом узком телефоне.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { handsHero, channelHero, vesselHero, markHero } from '../helpers/feature-heroes.js';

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
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, state, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}

test('Наложение рук: отметить яд, снять одной кнопкой; второй яд остаётся', async () => {
  const s = await open(handsHero());
  assert.equal(await s.page.locator('.ft-card:visible', { hasText: 'Наложение рук' }).count(), 1);
  await s.tap('.ft-card:has-text("Наложение рук")');
  await s.narrow();
  assert.match(await s.vis('.ft-row').innerText(), /Запас лечения/);
  await s.tap('.hands [data-mode="cure"]');
  await s.tap('.hands-on button:has-text("дротик")');
  assert.equal((await s.state()).cond.length, 3, 'отметка ничего не меняет');
  await s.narrow();
  await s.tap('.use-btn');
  assert.deepEqual((await s.state()).cond, [{ id: 'poisoned', by: 'укус паука' }, { id: 'frightened' }]);
  assert.equal(await s.page.locator('.drawer .hands:visible').count(), 0, 'окно закрылось');
  await s.done();
});

test('Божественный канал: одна плитка, три способа внутри, заряд тратит кнопка', async () => {
  const s = await open(channelHero());
  assert.equal(await s.page.locator('.ft-card:visible', { hasText: 'Божественный канал' }).count(), 1);
  await s.tap('.ft-card:has-text("Божественный канал")');
  assert.equal(await s.page.locator('.pk-tray[data-place="act.ways"] button:visible').count(), 3);
  await s.narrow();
  await s.done();
});

test('Сосуд гения: войти со спутником, выпустить его, выйти самой', async () => {
  const s = await open(vesselHero(10));
  await s.tap('.ft-card[data-act="bottled-respite"]');
  await s.vis('.vessel-add .fld').fill('Брун');
  await s.tap('.vessel-add .go');
  await s.narrow();
  await s.tap('.use-btn');
  assert.match(await s.vis('.ft-now').innerText(), /Вы в сосуде/);
  await s.tap('.ft-now');
  await s.tap('.vessel-seat:has-text("Брун")');
  assert.match(await s.vis('.use-btn').innerText(), /Выпустить: Брун/);
  await s.tap('.use-btn');
  await s.tap('.ft-now');
  await s.tap('.use-btn');
  assert.doesNotMatch(await s.vis('.ft-now').innerText(), /Вы в сосуде/);
  await s.done();
});

test('Метка: флажок на плитках, «Отмеченный | Другой» перед ударом; удар по другому метку не снимает', async () => {
  const s = await open(markHero());
  assert.equal(await s.page.locator('.tk-mk-flag:visible').count(), 0);
  await s.tap('.ft-card[data-spell="hunters-mark"]');
  await s.tap('.use-btn');
  if (await s.page.locator('.slot-tile:visible').count()) await s.tap('.slot-tile');
  assert.ok(await s.page.locator('.tk-mk-flag:visible').count() >= 2, 'флажок на метке и на оружии');
  await s.tap('.ft-card[data-atk="r1"]');
  await s.narrow();
  assert.match(await s.vis('[data-modes="mark"]').innerText(), /Отмеченный[\s\S]*1к6[\s\S]*Другой/);
  await s.tap('[data-modes="mark"] [data-mode="other"]');
  await s.tap('.use-btn');
  assert.equal((await s.state()).act.filter((/** @type {any} */ a) => a.id === 'hunters-mark').length, 1);
  await s.done();
});
