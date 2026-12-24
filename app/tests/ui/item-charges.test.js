// Заряды и заклинания вещи (этап И4б) на стенде листа: тестовый чародей берёт волшебную палочку огненных шаров.
//  — в шторке руки: «Заряды: 7 из 7», точки, «Потратить заряд», «Вернуть заряд», Огненный шар с выбором зарядов и круга;
//  — 3 заряда — Огненный шар V круга Сл 15, зарядов остаётся 4;
//  — на «Бое» заклинание палочки — карточкой с именем вещи; шторка показывает цену и Сл вещи.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic, OUT_DIR, openTab } from '../helpers/browser.js';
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
const closeDrawer = async (page) => {
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
};

for (const phone of [PHONES[0], PHONES[1]]) {
  test(`заряды палочки: ${phone.name} — карточка вещи, Огненный шар за 3 заряда, карточка на «Бое»`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.b2');
    // положить палочку из правил
    await page.click('.b2-add');
    await page.fill('.bg-find', 'волшебная палочка огненных шаров');
    await page.click('.bg-pick-r[data-id="wand-of-fireballs"]');
    await page.click('.drawer .go.go-soft');
    await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
    await closeDrawer(page);
    // взять в основную руку; заряды и заклинания — в карточке вещи, пока не настроен — сказано, что сделать
    await openTab(page, 'gear');
    await page.click('.g2-free[data-hand="main"]');
    await page.waitForSelector('.drawer-layer.is-open');
    const uid = await page.$eval('.gr-pick-r >> text=огненных шаров', (e) => /** @type {HTMLElement} */ (e.closest('.gr-pick-r')).dataset.uid);
    await page.click(`.gr-pick-r[data-uid="${uid}"]`);
    await page.click('.pk-go');
    await page.waitForSelector(`.gr-held[data-uid="${uid}"]`);
    await closeDrawer(page);
    await openTab(page, 'bag');
    await page.click(`.b2-it[data-uid="${uid}"]`);
    await page.waitForSelector('.drawer-layer.is-open');
    assert.match(await page.textContent('.ch-box') || '', /когда вы настроены на неё/);
    await page.locator('.drawer').getByRole('button', { name: 'Настроиться' }).click();
    await page.waitForSelector('.ch-spell');
    const box = await page.textContent('.ch-box') || '';
    assert.match(box, /Возвращаются на рассвете: 1к6 \+ 1/);
    assert.match(box, /Огненный шар/);
    assert.match(box, /1–7 зарядов, круг растёт · Сл 15/);
    assert.equal(await page.locator('.ch-spell .go').count(), 7);
    await page.screenshot({ path: join(OUT_DIR, `charges-gear-${phone.file}.png`) });
    // 3 заряда — V круг
    await page.click('.ch-spell .go >> text=3 заряда · V круг');
    await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
    assert.match(await page.textContent('.ch-box .ft-note') || '', /Огненный шар: наложено, V круг, Сл 15\. Урон \d+\./);
    await page.screenshot({ path: join(OUT_DIR, `charges-cast-${phone.file}.png`) });
    // вручную: потратить и вернуть
    await page.click('.ch-box .go >> text=Потратить заряд');
    await page.waitForFunction(() => /Заряды: 3 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
    await page.click('.ch-box .go >> text=Вернуть заряд');
    await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
    await closeDrawer(page);
    // «Бой»: карточка заклинания палочки
    await page.click('.tab[data-tab="fight"]');
    await page.waitForSelector('.ft-fields[data-fit="1"]', { state: 'attached' });
    // поместилась на «Бое» — с плитки; нет — из правой шторки (в поле действия плитки «ещё» нет)
    const card = page.locator('.fight .ft-card[data-act="wand-of-fireballs-cast-fireball"]');
    if (await card.count()) await card.click();
    else await tapInMagic(page, { css: '[data-act="wand-of-fireballs-cast-fireball"]' });
    await page.waitForSelector('.drawer-layer.is-open');
    const sheet = await page.textContent('.drawer-layer') || '';
    assert.match(sheet, /Волшебная палочка огненных шаров/);
    assert.match(sheet, /Сл 15 \(вещи\)/);
    assert.equal(await page.locator('.drawer .go:not(.use-btn)').count(), 7);
    await page.screenshot({ path: join(OUT_DIR, `charges-fight-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
