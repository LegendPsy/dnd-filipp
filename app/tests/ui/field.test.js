// Вкладка «Поле боя» на стенде (тестовый чародей, облик «Ночь и свеча»).
//  — видна только в бою и встаёт на место «Общения»; бой кончился — снова «Общение»;
//  — «Добавить врага»: четыре одинаковых гоблина с хитами одним нажатием, медальоны с полоской хитов;
//  — записка о выбранном враге: атаки героя с бонусом и уроном; «Ранили» в шторке врага отнимает хиты;
//  — союзник: добавить с хитами, ранить; в записке — что из вашего ему подходит;
//  — четыре телефона и широкий экран: ничего не вылезает за край по ширине, ошибок нет.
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
  url = server.appUrl + 'stand/sheet/?tab=fight&archive=1';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Начать бой с вкладки «Бой» и перейти на «Поле боя». @param {import('playwright').Page} page */
async function toField(page) {
  await page.click('.ft-turn');
  await page.click('.drawer .go:has-text("Начать бой")');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await page.click('.tab[data-tab="field"]');
  await page.waitForSelector('.field');
}

/** Что вылезает за край экрана по ширине. @param {import('playwright').Page} page */
const wide = (page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth;
  /** @type {string[]} */
  const bad = [];
  for (const e of document.querySelectorAll('.field, .fd-head, .fd-note, .fd-atk, .fd-offer, .tab')) {
    const r = e.getBoundingClientRect();
    if (r.right > w + 0.5 || r.left < -0.5) bad.push(`${e.className}: ${Math.round(r.left)}…${Math.round(r.right)} из ${w}`);
  }
  return bad;
});

test('поле боя: только в бою, на месте «Общения»; гоблины пачкой, урон по врагу, союзник', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  assert.equal(await waitReady(page), '1');
  // вне боя: «Общение» есть, «Поля боя» нет
  assert.ok(await page.isVisible('.tab[data-tab="talk"]'));
  assert.ok(!(await page.isVisible('.tab[data-tab="field"]')));
  await toField(page);
  assert.ok(!(await page.isVisible('.tab[data-tab="talk"]')), 'в бою «Общение» уходит');
  // четыре гоблина по 7 хитов, КД 15
  await page.click('.fd-add >> nth=0');
  await page.click('.drawer .ft-chip:text-is("4")');
  await page.fill('.drawer .fd-form input >> nth=0', 'Гоблин');
  await page.fill('.drawer .fd-form input >> nth=1', '7');
  await page.fill('.drawer .fd-form input >> nth=2', '15');
  await page.click('.drawer .go:has-text("Добавить врагов: 4")');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.locator('.fd-medal[data-foe]').count(), 4);
  assert.equal((await page.textContent('.fd-medal[data-foe="f1"] .fd-hp-t'))?.trim(), '7 / 7');
  assert.equal((await page.textContent('.fd-medal[data-foe="f1"] .fd-ac'))?.trim(), '15');
  // записка о выбранном: Гоблин 1 и атаки героя с уроном
  assert.match(String(await page.textContent('.fd-note-n')), /Гоблин 1/);
  assert.ok(await page.locator('.fd-atk').count() >= 1, 'атаки героя в записке');
  // второе нажатие — шторка: ранили на 3
  await page.click('.fd-medal[data-foe="f1"]');
  await page.fill('.drawer .ft-input-n', '3');
  await page.click('.drawer .ft-chip:has-text("Ранили")');
  await page.waitForSelector('.drawer .ft-note:has-text("Минус 3")');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal((await page.textContent('.fd-medal[data-foe="f1"] .fd-hp-t'))?.trim(), '4 / 7');
  // союзник с 30 хитами
  await page.click('.fd-add >> nth=1');
  await page.fill('.drawer .fd-form input >> nth=0', 'Торн');
  await page.fill('.drawer .fd-form input >> nth=1', '30');
  await page.click('.drawer .go:has-text("Добавить союзника")');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal((await page.textContent('.fd-medal[data-ally="a1"] .fd-hp-t'))?.trim(), '30 / 30');
  assert.match(String(await page.textContent('.fd-note')), /Торн/);
  assert.deepEqual(await wide(page), []);
  await page.screenshot({ path: join(OUT_DIR, 'field-flow.png') });
  // бой кончился — снова «Общение», «Поля боя» нет
  await page.click('.tab[data-tab="fight"]');
  await page.click('.ft-turn');
  await page.click('.drawer .go:has-text("Бой закончился")');
  await page.click('.drawer-close');
  assert.ok(await page.isVisible('.tab[data-tab="talk"]'));
  assert.ok(!(await page.isVisible('.tab[data-tab="field"]')));
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const phone of [...PHONES, { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } }]) {
  test(`поле боя: ${phone.name} — без ошибок и не шире экрана`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    await waitReady(page);
    await toField(page);
    await page.click('.fd-add >> nth=0');
    await page.click('.drawer .ft-chip:text-is("3")');
    await page.fill('.drawer .fd-form input >> nth=1', '11');
    await page.click('.drawer .go:has-text("Добавить врагов: 3")');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    assert.deepEqual(await wide(page), []);
    await page.screenshot({ path: join(OUT_DIR, `field-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
