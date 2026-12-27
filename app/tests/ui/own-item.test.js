// СВОЯ ВЕЩЬ (Алексей 2026-12-27: «я должен мочь сам создать вещь без поиска, которую я придумал»).
//  — поиск не нужен: пустое поле поиска ничему не мешает, у своей вещи своё окно с названием и описанием;
//  — в карточке вещи видно описание словами игрока; недописанное не теряется;
//  — неизученная находка заводится так же, и описание остаётся с ней, когда узнали, что это;
//  — окно не выдаёт, есть ли такая вещь в книге (закон находки, tests/ui/bag-find.test.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PUT = '.drawer .go:has-text("Положить в сумку")';
/** @param {import('playwright').Page} page @param {string} t */
const titled = (page, t) => page.waitForFunction((x) => document.querySelector('.drawer-title')?.textContent === x, t);

for (const phone of PHONES) {
  test(`своя вещь без поиска: ${phone.name}`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    const shot = (/** @type {string} */ n) => page.screenshot({ path: join(OUT_DIR, `own-item-${n}-${phone.name.replace(/\W+/g, '_')}.png`) });
    await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
    assert.equal(await waitReady(page), '1');

    // поиск пуст, а окно своей вещи открывается с первого нажатия
    await page.click('.b2-add');
    await page.click('.bg-own .ft-card:has-text("Своя вещь")');
    await titled(page, 'Своя вещь');
    await page.waitForTimeout(400);
    await shot('empty');
    assert.equal(await page.locator('.drawer .fld-find').count(), 0, 'поиска в окне нет');
    await page.click(PUT);
    assert.match(await page.textContent('.drawer') || '', /Напишите название\./);
    await page.fill('.drawer [name="n"]', 'Серебряные иглы');
    assert.doesNotMatch(await page.textContent('.drawer') || '', /Напишите название\./, 'название вписали, и просьбы больше нет');
    await page.fill('.drawer [name="note"]', 'Двенадцать игл в кожаном чехле.\nПодарок лекаря.');

    // закрыли мимо: написанное ждёт
    await page.click('.drawer .drawer-close');
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
    await page.click('.b2-add');
    await page.click('.bg-own .ft-card:has-text("Своя вещь")');
    await titled(page, 'Своя вещь');
    assert.equal(await page.inputValue('.drawer [name="n"]'), 'Серебряные иглы');
    assert.match(await page.inputValue('.drawer [name="note"]'), /Подарок лекаря/);

    await page.click('.drawer .bg-count [aria-label="Больше"]');
    await page.click('.drawer .bg-count [aria-label="Больше"]');
    await page.waitForTimeout(300);
    await shot('full');
    const wide = await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body')); return b.scrollWidth > b.clientWidth + 1; });
    assert.equal(wide, false, 'окно шире экрана');
    const line = await page.evaluate(() => [...document.querySelectorAll('.drawer .bg-count > *')].map((x) => { const r = x.getBoundingClientRect(); return Math.round(r.top + r.height / 2); }));
    assert.ok(Math.max(...line) - Math.min(...line) <= 2, `«Сколько штук» одной строкой: ${line}`);
    await page.click(PUT);
    await closedItself(page);

    // в сумке, с числом и описанием
    const row = page.locator('.b2-it', { hasText: 'Серебряные иглы' });
    assert.equal(await row.count(), 1);
    assert.match(await row.textContent() || '', /3/);
    await row.click();
    await titled(page, 'Серебряные иглы');
    await page.waitForTimeout(2500);
    await shot('card');
    assert.match(await page.textContent('.drawer-body') || '', /Двенадцать игл в кожаном чехле\..*Подарок лекаря\./s);
    await page.click('.drawer .drawer-close');
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

    // название из книги: вещь остаётся своей, окно о книге не проговаривается; недописанного от прошлой вещи нет
    await page.click('.b2-add');
    await page.fill('.bg-find', 'кольцо защит');
    await page.click('.bg-own .ft-card:has-text("Своя вещь")');
    await titled(page, 'Своя вещь');
    assert.equal(await page.inputValue('.drawer [name="n"]'), 'кольцо защит');
    assert.equal(await page.inputValue('.drawer [name="note"]'), '');
    const said = await page.innerText('.drawer');
    await page.fill('.drawer [name="n"]', 'Кольцо защиты');
    assert.equal(await page.innerText('.drawer'), said, 'полное название из книги ничего в окне не меняет');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('неизученная находка: описание остаётся с вещью, когда узнали, что это', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  await page.click('.b2-add');
  await page.click('.bg-own .ft-card:has-text("Неизученная")');
  await titled(page, 'Неизученная находка');
  await page.fill('.drawer [name="n"]', 'Кольцо из шкатулки');
  await page.fill('.drawer [name="note"]', 'Тусклый камень, внутри надпись');
  await page.click(PUT);
  await closedItself(page);
  await page.locator('.b2-it', { hasText: 'Кольцо из шкатулки' }).click();
  await page.waitForSelector('.bg-study');
  assert.match(await page.textContent('.drawer-body') || '', /Тусклый камень, внутри надпись/);
  await page.fill('.bg-study .bg-find', 'кольцо защиты');
  await page.click('.bg-study .bg-pick-r[data-id="ring-of-protection"]');
  await titled(page, 'Кольцо защиты');
  assert.match(await page.textContent('.drawer-body') || '', /Тусклый камень, внутри надпись/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
