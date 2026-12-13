// Ревизия механик 2026-12-13 на стенде телефона:
//  — умения из вещей спрашивают «Сменить концентрацию?», как заклинания (Экипировка → кольцо → «Наложить»);
//  — истощение ступенями в шторке «Состояния»;
//  — режим «после отдыха» (Знамение Круга звёзд) выбирается в «Отдыхе», после долгого отдыха лист сам спрашивает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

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

const phonePage = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();

test('заклинание из кольца при чужой концентрации: сначала вопрос, «Оставить» ничего не тратит, «Сменить» накладывает', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=conc&tab=gear');
  await waitReady(page);
  await page.click('[data-place="ring1"]');
  await page.locator('.ch-spell .ft-chip-go, .ch-spell .ft-chip', { hasText: 'Наложить' }).first().click();
  await page.locator('.ft-conc-ask').waitFor();
  const ask = await page.locator('.ft-conc-ask').innerText();
  assert.match(ask, /Сменить концентрацию\?/);
  assert.match(ask, /Обнаружение магии/);
  assert.match(ask, /Героизм/);
  await page.click('.ft-conc-ask .go-2');
  await page.locator('.ft-conc-ask').waitFor({ state: 'detached' });
  assert.match(await page.locator('.drawer').innerText(), /Заряды: 3 из 3/);
  await page.locator('.ch-spell .ft-chip', { hasText: 'Наложить' }).first().click();
  await page.locator('.ft-conc-ask .go:not(.go-2)').click();
  await page.waitForTimeout(300);
  assert.match(await page.locator('.drawer').innerText(), /Героизм: наложено/);
  assert.deepEqual(errors, []);
});

test('истощение: ступень добавляется и снимается в шторке «Состояния»', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.cond-all');
  await page.locator('.cond-exh').waitFor();
  await page.click('.cond-exh .ft-chip-go');
  await page.locator('.cond-exh.is-on').waitFor();
  assert.match(await page.locator('.cond-exh').innerText(), /1 из 6[\s\S]*помеха на проверки/);
  await page.click('.cond-exh .ft-chip-go');
  assert.match(await page.locator('.cond-exh').innerText(), /2 из 6[\s\S]*скорость вдвое меньше/);
  await page.click('.drawer-close');
  assert.match(await page.locator('.cond-on').innerText(), /Истощение 2/);
  await page.click('.cond-all');
  await page.click('.cond-exh .ft-chip:not(.ft-chip-go)');
  assert.match(await page.locator('.cond-exh').innerText(), /1 из 6/);
  assert.deepEqual(errors, []);
});

test('Знамение Круга звёзд: выбор в «Отдыхе», после долгого отдыха лист спрашивает снова', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=stars');
  await waitReady(page);
  await page.click('.rest-b');
  const mode = page.locator('.rest-mode[data-mode="cosmic-omen"]');
  await mode.waitFor();
  assert.match(await mode.innerText(), /Ещё не выбрано/);
  await mode.locator('.ft-chip', { hasText: 'Благо' }).click();
  await page.locator('.rest-mode[data-mode="cosmic-omen"] .ft-chip.is-on', { hasText: 'Благо' }).waitFor();
  // сменить без отдыха нельзя: лист говорит, что сделать
  await page.locator('.rest-mode[data-mode="cosmic-omen"] .ft-chip', { hasText: 'Горе' }).click();
  assert.match(await page.locator('.rest-modes .drawer-foot').innerText(), /после продолжительного отдыха/);
  // долгий отдых: «После отдыха» с выбором
  await page.click('.rest-kind[data-rest="long"] .go');
  const prep = page.locator('.drawer .go', { hasText: /Отдохнуть|Готово|Подготовить/ });
  for (let i = 0; i < 3 && !(await page.locator('.drawer-title', { hasText: 'После отдыха' }).count()); i++) {
    if (await prep.count()) await prep.first().click();
    await page.waitForTimeout(400);
  }
  await page.locator('.drawer-title', { hasText: 'После отдыха' }).waitFor();
  await page.locator('.rest-mode[data-mode="cosmic-omen"] .ft-chip', { hasText: 'Горе' }).click();
  await page.locator('.rest-mode[data-mode="cosmic-omen"] .ft-chip.is-on', { hasText: 'Горе' }).waitFor();
  assert.deepEqual(errors, []);
});
