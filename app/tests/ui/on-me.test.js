// «На меня наложили» полным списком (2026-12-14): поиск находит любое заклинание на вас, у каждого видно, что оно делает;
// Сглаз спрашивает характеристику, Удержание личности включает состояние, лечение ведёт в окно хитов; «своими словами» нет.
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

for (const ph of PHONES) {
  test(`«На меня наложили»: ${ph.name} — поиск, что делает, Сглаз с выбором, Удержание — состояние; ширины хватает`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.locator('.ft-onme').click();
    await page.locator('.drawer .ft-find').waitFor();
    assert.equal(await page.locator('.drawer', { hasText: 'Или своими словами' }).count(), 0, 'поля «своими словами» нет');
    assert.match(await page.locator('.drawer').innerText(), /Всего в списке \d{3}/);
    await page.locator('.drawer .ft-find').fill('сгла');
    const hex = page.locator('.drawer .ft-other', { hasText: 'Сглаз' }).first();
    assert.match(await hex.innerText(), /помеха на проверки одной характеристики/);
    const over = await page.evaluate(() => { const d = document.querySelector('.drawer-body'); return d ? d.scrollWidth - d.clientWidth : 0; });
    assert.ok(over <= 1, `шторка шире экрана на ${over}`);
    if (ph === PHONES[0]) await page.screenshot({ path: join(OUT_DIR, 'onme-search.png') });
    await hex.click();
    await page.locator('.drawer .ft-chip', { hasText: 'Сила' }).click();
    const card = page.locator('.drawer .ft-act', { hasText: 'Сглаз' }).first();
    await card.waitFor();
    assert.match(await card.innerText(), /выбрано: Сила/);
    assert.match(await card.innerText(), /помеха на проверки/);
    if (ph === PHONES[0]) await page.screenshot({ path: join(OUT_DIR, 'onme-now.png') });
    await page.locator('.drawer .go', { hasText: 'На меня наложили' }).click();
    await page.locator('.drawer .ft-find').fill('удержание л');
    await page.locator('.drawer .ft-other', { hasText: 'Удержание личности' }).click();
    await page.locator('.drawer .ft-act', { hasText: 'Парализованный' }).waitFor();
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«На меня наложили»: Лечение ран ведёт в «Меня вылечили»', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.ft-onme').click();
  await page.locator('.drawer .ft-find').fill('лечение ран');
  await page.locator('.drawer .ft-other', { hasText: 'Лечение ран' }).first().click();
  await page.locator('.drawer .mode-b[aria-selected="true"]', { hasText: 'Вылечили' }).waitFor();
  assert.match(await page.locator('.drawer').innerText(), /Лечение ран: лечение/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«На меня наложили»: поиск по классу «паладин» — Аура защиты +3 одним нажатием', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.ft-onme').click();
  await page.locator('.drawer .ft-find').fill('паладин');
  const aura = page.locator('.drawer .ft-gift', { hasText: 'Аура защиты' });
  assert.match(await aura.innerText(), /модификатор его Харизмы/);
  await page.screenshot({ path: join(OUT_DIR, 'onme-paladin.png') });
  await aura.locator('.ft-chip', { hasText: '+3' }).click();
  await page.locator('.drawer .ft-act', { hasText: 'Аура защиты (+3)' }).waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});
