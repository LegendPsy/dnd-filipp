// «Предметы» с большой сумкой (2026-12-18, полки + поиск + «Под рукой»): герой с 37 вещами на стенде (?hero=hoard).
//  — свиток назван своим заклинанием, у палочки видны заряды;
//  — закрепить и убрать «Под рукой» можно из карточки вещи и удержанием; больше шести нельзя, сказано, что сделать.
// Вид полок, поиск и закладки — bag2.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?tab=bag&hero=hoard';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test('большая сумка: свиток назван своим заклинанием, у палочки видны заряды; закрепить и убрать — из карточки вещи', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.b2');
  const hand = () => page.$$eval('.b2-sec[data-sec="hand"] .b2-it', (xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.uid));

  assert.match(await page.locator('.b2-it[data-uid="z25"]').innerText(), /Огненный шар[\s\S]*свиток · III круг/);
  assert.ok(await page.$('.b2-it[data-uid="z8"] .rs-left'), 'заряды палочки на плитке');

  assert.deepEqual(await hand(), ['z19', 'z20', 'z29', 'z31']);
  await page.click('.b2-it[data-uid="z19"]');
  await page.waitForSelector('.bg-pin.is-on');
  await page.click('.bg-pin');
  await page.waitForSelector('.bg-pin:not(.is-on)');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.deepEqual(await hand(), ['z20', 'z29', 'z31']);
  await page.click('.b2-it[data-uid="z8"]');
  await page.click('.bg-pin');
  await page.waitForSelector('.bg-pin.is-on');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.ok((await hand()).includes('z8'));
  await page.screenshot({ path: join(OUT_DIR, 'bag-hoard-after.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('закрепить удержанием: лимит 6 даёт записку «что сделать»; короткое нажатие открывает карточку', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.b2');
  /** @param {string} uid */
  const hold = async (uid) => {
    const b = page.locator(`.b2-it[data-uid="${uid}"]`);
    await b.scrollIntoViewIfNeeded();
    const r = /** @type {any} */ (await b.boundingBox());
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(650);
    await page.mouse.up();
    await page.waitForTimeout(600);
  };
  const inHand = () => page.locator('.b2-sec[data-sec="hand"] .b2-it').count();
  assert.equal(await inHand(), 4);
  await hold('z23');
  await hold('z21');
  assert.equal(await inHand(), 6);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'удержание не открывает карточку');
  await hold('z22');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await page.textContent('.drawer-title'), 'Под рукой полно');
  assert.ok(await page.$('.drawer button.go'), 'кнопка «Открепить другую вещь»');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await hold('z23');
  assert.equal(await inHand(), 5, 'удержание закреплённой открепляет');
  await page.click('.b2-it[data-uid="z8"]');
  await page.waitForFunction(() => /палочка огненных шаров/.test(document.querySelector('.drawer-title')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});
