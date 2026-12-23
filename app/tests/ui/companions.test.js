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

test('фамильяр, скакун, спутник: лист своего существа, класс доспеха на щите', async () => {
  const CARD = { familiar: /11[\s\S]*Сова/, paladin: /11[\s\S]*Боевой конь/, ranger: /16[\s\S]*Волк/ };
  for (const hero of /** @type {const} */ (['familiar', 'paladin', 'ranger'])) {
    const { ctx, page, errors } = await open(hero, PHONES[1]);
    assert.match(await page.locator('.sm2-head').innerText(), CARD[hero]);
    assert.deepEqual(errors, [], hero);
    await ctx.close();
  }
});

test('фамильяр: без атак; карман; Лечение ран через фамильяра тратит его реакцию', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const { ctx, page, errors, closeDrawer, fight } = await open('familiar', phone);
  assert.equal(await page.locator('.sm2-acts .ft-card.is-lit, .sm2-now [data-cmd^="summon.order"]').count(), 0, 'фамильяр не атакует');
  await page.tap('.sm2-now .go:has-text("В карман")');
  await page.waitForFunction(() => /В кармане: его не ранить/.test(document.querySelector('.sm2-now')?.textContent || ''));
  await page.tap('.sm2-now .go:has-text("Позвать")');
  await page.waitForFunction(() => !/В кармане: его/.test(document.querySelector('.sm2-now')?.textContent || ''));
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
  await page.tap('.sm2-now .go:has-text("Сесть верхом")');
  await page.waitForFunction(() => /Вы верхом\. Он ходит в ваш ход/.test(document.querySelector('.sm2-now')?.textContent || ''));
  assert.equal(await page.locator('.sm2-acts .ft-card:not(.is-spent)').count(), 0, 'под всадником не атакует: плитки атак погасли');
  await page.tap('.sm2-ba[data-basic="dash"]');
  await page.locator('.drawer .go').first().tap();
  await page.waitForFunction(() => /Рывок/.test(document.querySelector('.sm2-now')?.textContent || ''));
  await page.waitForTimeout(400); // карточка после дела уходит сама
  if (await page.isVisible('.drawer-close')) await closeDrawer();
  assert.match(await page.locator('.sm2-now').innerText(), /Вы верхом/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('спутник: приказ бонусным действием (Исключительная дрессировка) тратит бонусное действие', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const { ctx, page, errors, closeDrawer, fight } = await open('ranger', phone);
  await fight();
  assert.match(await page.locator('.sm2-now').innerText(), /Ждёт приказа/);
  await page.tap('.sm2-now .go:has-text("Рывок, Отход, Помощь")');
  await page.waitForFunction(() => /Приказ отдан/.test(document.querySelector('.sm2-now')?.textContent || ''));
  assert.equal(await page.evaluate(() => !!/** @type {any} */ (window).APP_SHEET.journal.hero.state.turn.used.bonus), true, 'бонусное действие потрачено');
  assert.deepEqual(errors, []);
  await ctx.close();
});
