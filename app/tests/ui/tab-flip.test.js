// Вкладки-монетки (Алексей 2026-12-20): открыт «Персонаж» — нажал его внизу ещё раз, вкладка переворачивается,
// как монетка, и открывается «Отыгрыш»; так же «Предметы» ↔ «Экипировка».
//  — у «Отыгрыша» и «Экипировки» своих кнопок внизу нет: они на обороте своих монеток;
//  — первое нажатие на монетку открывает ту сторону, которой она лежит, второе переворачивает;
//  — переворот идёт движением (поворот на ребро и обратно), подпись меняется в миг, когда плитка стоит ребром;
//  — в бою «Отыгрыш» спрятан: монетка не переворачивается, а отказ виден словами с тем, что сделать;
//  — справка «?» на обороте объясняет свою сторону.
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

/** @param {import('playwright').Page} page */
const state = (page) => page.evaluate(() => ({
  tab: document.querySelector('.sheet')?.getAttribute('data-tab'),
  char: document.querySelector('.tab[data-tab="char"]')?.getAttribute('data-face'),
  bag: document.querySelector('.tab[data-tab="bag"]')?.getAttribute('data-face'),
  label: document.querySelector('.tab.is-on .tab-n')?.textContent,
}));
const settle = (/** @type {import('playwright').Page} */ page) => page.waitForFunction(() => !document.querySelector('.tab[data-flip]'));

test('вкладки-монетки: Персонаж ↔ Отыгрыш, Предметы ↔ Экипировка', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');

  assert.equal(await page.locator('.tabbar .tab[data-tab="talk"]:not([hidden]), .tabbar .tab[data-tab="gear"]:not([hidden])').count(), 0, 'своих кнопок у оборотов нет');
  assert.deepEqual(await state(page), { tab: 'char', char: 'char', bag: 'bag', label: 'Персонаж' });

  // второе нажатие переворачивает: раздел открыт сразу, подпись сменится, когда плитка встанет ребром
  await page.tap('.tab[data-tab="char"]');
  assert.equal((await state(page)).tab, 'talk', 'Отыгрыш открылся в миг касания');
  assert.ok(await page.evaluate(() => document.querySelector('.tab[data-tab="char"]')?.getAnimations({ subtree: true }).length), 'монетка крутится');
  await settle(page);
  assert.deepEqual(await state(page), { tab: 'talk', char: 'talk', bag: 'bag', label: 'Отыгрыш' });
  assert.ok(await page.isVisible('.rl'), 'экран «Отыгрыша» на месте');

  // «Предметы»: первое нажатие открывает сумку, второе — «Экипировку»
  await page.tap('.tab[data-tab="bag"]');
  assert.deepEqual(await state(page), { tab: 'bag', char: 'talk', bag: 'bag', label: 'Предметы' });
  // соседи не сдвигаются: монетка шириной по длинной стороне («Экипировка»)
  const lefts = () => page.locator('.tabbar .tab:not([hidden])').evaluateAll((bs) => bs.map((b) => /** @type {HTMLElement} */ (b).offsetLeft).join()); // место в ряду: пружина нажатия (scale) его не меняет
  const before = await lefts();
  await page.tap('.tab[data-tab="bag"]');
  assert.equal(await lefts(), before, 'в миг касания соседи на месте');
  await settle(page);
  assert.equal(await lefts(), before, 'после переворота соседи на месте');
  assert.deepEqual(await state(page), { tab: 'gear', char: 'talk', bag: 'gear', label: 'Экипировка' });
  await page.waitForSelector('.g2');
  await page.screenshot({ path: join(OUT_DIR, 'tab-flip-gear.png') });

  // монетка лежит той стороной, на которую упала: «Персонаж» внизу сейчас «Отыгрыш»
  await page.tap('.tab[data-tab="char"]');
  assert.equal((await state(page)).tab, 'talk', 'первое нажатие открывает ту сторону, которой монетка лежит');
  await page.tap('.tab[data-tab="char"]');
  await settle(page);
  assert.deepEqual(await state(page), { tab: 'char', char: 'char', bag: 'gear', label: 'Персонаж' });

  // справка «?» на обороте — про «Экипировку» и с подсказкой, как вернуться
  await page.tap('.tab[data-tab="bag"]');
  await page.click('.hero-top .ft-help');
  await page.locator('.drawer.is-in:not(.is-behind) .go', { hasText: 'Об этой вкладке' }).click();
  await page.locator('.drawer-title', { hasText: 'Экипировка' }).waitFor();
  assert.match(String(await page.textContent('.drawer.is-in:not(.is-behind)')), /лежит в сумке: нажмите вкладку внизу ещё раз/);
  await page.click('.drawer.is-in:not(.is-behind) .drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

  // бой вкладок не прячет (Алексей 2026-12-24): в бою монетка переворачивается так же
  await page.tap('.tab[data-tab="char"]');
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="fight"]'); // второе нажатие на «Бой» начинает бой
  await page.waitForSelector('.tab[data-tab="fight"].is-war');
  await page.tap('.tab[data-tab="char"]');
  assert.equal((await state(page)).tab, 'char');
  await page.tap('.tab[data-tab="char"]');
  await page.waitForFunction(() => document.querySelector('.sheet')?.getAttribute('data-tab') === 'talk');
  await page.waitForTimeout(500);
  assert.equal((await state(page)).tab, 'talk');
  assert.equal(await page.locator('.tab[data-tab="fight"].is-war').count(), 1, 'бой идёт дальше');
  await page.screenshot({ path: join(OUT_DIR, 'tab-flip-fight.png') });

  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Настройки»: вкладки монетками или все сразу, выбор помнит устройство', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  const visible = () => page.locator('.tabbar .tab:not([hidden])').evaluateAll((bs) => bs.map((b) => /** @type {HTMLElement} */ (b).dataset.tab));
  assert.deepEqual((await visible()).filter((id) => id === 'talk' || id === 'gear'), [], 'по умолчанию монетки');

  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="look"]');
  await page.locator('.set-tabs .mode-sw-b', { hasText: 'Все сразу' }).click();
  assert.equal(await page.getAttribute('.set-tabs .mode-sw-b[data-mode="false"]', 'aria-checked'), 'true');
  await page.screenshot({ path: join(OUT_DIR, 'tab-flip-settings.png') });
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  const all = await visible();
  assert.ok(all.includes('talk') && all.includes('gear'), `все вкладки внизу: ${all}`);
  // второе нажатие на «Персонаж» больше ничего не переворачивает
  await page.tap('.tab[data-tab="char"]');
  await page.waitForTimeout(400);
  assert.equal(await page.getAttribute('.sheet[data-tab]', 'data-tab'), 'char');
  await page.tap('.tab[data-tab="gear"]');
  assert.equal(await page.getAttribute('.sheet[data-tab]', 'data-tab'), 'gear');
  await page.screenshot({ path: join(OUT_DIR, 'tab-flip-all.png') });

  // после перезагрузки выбор на месте; обратно на монетки
  await page.reload();
  await waitReady(page);
  assert.ok((await visible()).includes('talk'), 'выбор помнит устройство');
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="look"]');
  await page.locator('.set-tabs .mode-sw-b', { hasText: 'Монетками' }).click();
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.deepEqual((await visible()).filter((id) => id === 'talk' || id === 'gear'), []);

  assert.deepEqual(errors, []);
  await ctx.close();
});
