// Вкладка «Призванные»: фамильяр, скакун и спутник следопыта на стенде (?hero=familiar|paladin|ranger).
//  — три героя на четырёх телефонах и широком экране: ничего не прокручивается и не вылезает, ошибок нет;
//  — фамильяр: атак нет, «Спрятать в карман» и «Позвать»; Лечение ран «Через фамильяра» тратит его реакцию в бою;
//  — скакун: «Сесть верхом» — карточка «вы верхом», атак нет, Рывок можно;
//  — спутник: в свой ход приказ бонусным действием (Исключительная дрессировка) тратит бонусное действие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { openUse, NOTICE } from '../helpers/notice.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let base;

before(async () => {
  server = await startServer();
  browser = await launch();
  base = server.appUrl + 'stand/sheet/?tab=summon&hero=';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что вылезает за край или прокручивается (шторка не в счёт). @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  for (const e of document.querySelectorAll('.sheet-pane, .fight, .ft-top, .ft-round, .ft-gem, .ft-vit, .ft-side, .ft-block, .ft-grid, .ft-card, .tab')) {
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .mg-gear, .vit-ac, .side-i') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/** @param {import('playwright').Page} page */
const settle = async (page) => {
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
};

/** Открыть героя на телефоне. @param {string} hero @param {any} phone */
async function open(hero, phone) {
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(base + hero);
  assert.equal(await waitReady(page), '1');
  await settle(page);
  const closeDrawer = async () => {
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  };
  const fight = async () => {
    // с «Призванных»: на «Бой», второе нажатие включает бой и ход, обратно
    await page.tap('.tab[data-tab="fight"]');
    await page.tap('.tab[data-tab="fight"]');
    await page.tap('.tab[data-tab="summon"]');
  };
  return { ctx, page, errors, closeDrawer, fight };
}

const WIDE = { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } };
const CARD = { familiar: /Сова.*КД 11/, paladin: /Боевой конь.*КД 11/, ranger: /Волк.*КД 16/ };

for (const phone of [...PHONES, WIDE]) {
  test(`фамильяр, скакун, спутник: ${phone.name} — всё на одном экране, без ошибок`, async () => {
    for (const hero of /** @type {const} */ (['familiar', 'paladin', 'ranger'])) {
      const { ctx, page, errors } = await open(hero, phone);
      assert.deepEqual(await overflow(page), [], hero);
      assert.ok(await page.isVisible('.sm-card[data-uid="s1"]'), `${hero}: карточка видна`);
      assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), CARD[hero]);
      if (phone.file === 'iphone-se' || phone.file === 'wide') await page.screenshot({ path: join(OUT_DIR, `companion-${hero}-${phone.file}.png`) });
      assert.deepEqual(errors, [], hero);
      await ctx.close();
    }
  });
}

test('фамильяр: без атак; карман; Лечение ран через фамильяра тратит его реакцию', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const { ctx, page, errors, closeDrawer, fight } = await open('familiar', phone);
  await page.tap('.sm-card[data-uid="s1"]');
  assert.equal(await page.locator('.drawer .sm-atk').count(), 0, 'фамильяр не атакует: атак нет');
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'companion-familiar-sheet.png') });
  await page.tap('.drawer .go:has-text("Спрятать в карман")');
  assert.match(String(await page.textContent('.drawer .sm-note')), /в кармане/);
  await closeDrawer();
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /в кармане/);
  await page.tap('.sm-card[data-uid="s1"]');
  await page.tap('.drawer .go:has-text("Позвать из кармана")');
  await closeDrawer();
  // бой: Лечение ран (касание) через фамильяра
  await fight();
  await page.tap('.ft-tab[data-tab="fight"], .tab[data-tab="fight"]');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.tap('.fight .ft-card[data-spell="cure-wounds"]');
  // «через фамильяра» отмечается в окошке «Чем наложить» вместе с кругом (Алексей 2026-12-20)
  await openUse(page, 'tap');
  await page.tap(`${NOTICE} .ft-by`);
  assert.equal(await page.getAttribute(`${NOTICE} .ft-by`, 'aria-pressed'), 'true');
  await page.screenshot({ path: join(OUT_DIR, 'companion-familiar-touch.png') });
  await page.tap(`${NOTICE} :is(.way-tile, .slot-tile:not(:disabled)) >> nth=0`);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  if (await page.isVisible('.drawer-close')) await closeDrawer();
  // второй раз в этом раунде нельзя: реакция фамильяра потрачена — «что сделать» прямо в шторке
  await page.tap('.fight .ft-card[data-spell="cure-wounds"]');
  await openUse(page, 'tap');
  await page.tap(`${NOTICE} .ft-by`);
  await page.tap(`${NOTICE} :is(.way-tile, .slot-tile:not(:disabled)) >> nth=0`);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.match(String(await page.textContent('.drawer .ft-note')), /Реакция фамильяра уже потрачена/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('скакун: сесть верхом; верхом без атак, Рывок', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const { ctx, page, errors, closeDrawer, fight } = await open('paladin', phone);
  await fight();
  await page.tap('.sm-card[data-uid="s1"]');
  await page.tap('.drawer .go:has-text("Сесть верхом")');
  assert.match(String(await page.textContent('.drawer .sm-note')), /Вы верхом/);
  await page.screenshot({ path: join(OUT_DIR, 'companion-steed-ride.png') });
  assert.equal(await page.locator('.drawer .sm-atk').count(), 0, 'под всадником не атакует: атак нет');
  await page.tap('.drawer .ft-chip[data-basic="dash"]');
  assert.match(String(await page.textContent('.drawer .sm-note')), /Рывок/);
  await closeDrawer();
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /вы верхом/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('спутник: приказ бонусным действием (Исключительная дрессировка) тратит бонусное действие', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const { ctx, page, errors, closeDrawer, fight } = await open('ranger', phone);
  await fight();
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /ждёт приказа/);
  await page.tap('.sm-card[data-uid="s1"]');
  await page.waitForSelector('.drawer .sm-turn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'companion-ranger-sheet.png') });
  await page.tap('.drawer .go:has-text("Рывок, Отход или Помощь")');
  assert.match(String(await page.textContent('.drawer .sm-note')), /Приказ отдан/);
  await closeDrawer();
  assert.equal(await page.locator('.ft-gem[data-gem="bonus"].is-spent').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});
