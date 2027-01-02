// Ревизия механик 2026-12-13 на стенде телефона:
//  — умения из вещей спрашивают «Сменить концентрацию?», как заклинания (Экипировка → кольцо → «Наложить»);
//  — истощение ступенями в шторке «Состояния»;
//  — режим «после отдыха» (Знамение Круга звёзд) выбирается в «Отдыхе», после долгого отдыха лист сам спрашивает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { NOTICE } from '../helpers/notice.js';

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
  await page.goto(server.appUrl + 'stand/sheet/?hero=conc&tab=bag');
  await waitReady(page);
  // заряды и заклинания вещи — в её карточке
  await page.locator('.b2-it', { hasText: 'Печатка гильдии' }).first().click();
  await page.locator('.ch-spell .use-btn').first().click();
  // вопрос — во всплывающем окошке поверх шторки (Алексей 2026-12-20)
  await page.locator(NOTICE).waitFor();
  const ask = await page.locator(NOTICE).innerText();
  assert.match(ask, /Сменить концентрацию\?/);
  assert.match(ask, /Обнаружение магии/);
  assert.match(ask, /Героизм/);
  await page.click(`${NOTICE} .go-soft`);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.match(await page.locator('.drawer').innerText(), /Заряды: 3 из 3/);
  await page.locator('.ch-spell .use-btn').first().click();
  await page.locator(`${NOTICE} .go:not(.go-soft)`).click();
  // «Героизм» из кольца (1 круг, одна цель): на кого — себе, следующим шагом того же окошка
  await page.locator(NOTICE).locator('.ft-card', { hasText: 'На себя' }).click();
  await page.waitForTimeout(300);
  // наложили — карточка вещи закрылась сама (Алексей 2026-12-23), заклинание держится
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.match(JSON.stringify(await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.act)), /heroism/);
  assert.deepEqual(errors, []);
});

test('истощение: ступень отмечается в шторке «Состояния» и идёт на героя по «Применить»', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.foot-cond');
  await page.locator('.cond-exh').waitFor();
  await page.click('.cond-exh .step-r-b:last-child .k-step');
  await page.locator('.cond-exh.is-on').waitFor();
  assert.match(await page.locator('.cond-exh').innerText(), /1 из 6[\s\S]*помеха на проверки/);
  await page.click('.cond-exh .step-r-b:last-child .k-step');
  assert.match(await page.locator('.cond-exh').innerText(), /2 из 6[\s\S]*скорость вдвое меньше/);
  assert.match(await page.locator('.cond-sum').innerText(), /Истощение: 0 → 2/);
  await page.click('.cond-apply');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await still(page);
  assert.match(await page.locator('.foot-cond .foot-on').innerText(), /Истощение 2/);
  await page.click('.foot-cond');
  await page.click('.cond-exh .step-r-b:first-child .k-step');
  assert.match(await page.locator('.cond-exh').innerText(), /1 из 6/);
  await page.click('.cond-apply');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await still(page);
  assert.match(await page.locator('.foot-cond .foot-on').innerText(), /Истощение 1/);
  assert.deepEqual(errors, []);
});

test('Знамение Круга звёзд: выбор в «Отдыхе», после долгого отдыха его снова можно сменить', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=stars');
  await waitReady(page);
  await page.click('.rest-moon');
  const mode = page.locator('.rest-pick[data-pick="cosmic-omen"]');
  await mode.waitFor();
  assert.match(await mode.innerText(), /Не выбрано/);
  assert.equal(await mode.locator('.rp-cap .i-b').count(), 1, 'тот же «i», что на луне, стоит у несделанного выбора');
  await mode.locator('.nw-b').click();
  await page.locator('.app-notice button', { hasText: 'Благо' }).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.modes?.['cosmic-omen'] === 'weal');
  await page.waitForTimeout(500);
  if (!await page.locator('.drawer-layer.is-open').count()) await page.click('.rest-moon');
  // сменить без отдыха нельзя: кнопки нет, сказано, когда можно
  assert.match(await mode.innerText(), /Благо[^]*Сменится после долгого отдыха/);
  assert.equal(await mode.locator('.nw-b').count(), 0);
  // долгий отдых ничего не спрашивает; что выбор открыт, показывает «i» на луне, сам выбор в том же окне
  await page.click('.rs-tile[data-rest="long"]');
  await page.click('.rest-kind[data-rest="long"] .go');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'отдых прошёл, окон нет');
  assert.equal(await page.locator('.rest-moon > .i-b').count(), 1, 'на луне «i»: есть выбор');
  await page.click('.rest-moon');
  assert.equal(await page.locator('.rest-moon > .i-b').count(), 1, 'не выбраны заговоры — «i» горит, пока не выберут');
  await mode.locator('.nw-b').click();
  await page.locator('.app-notice button', { hasText: 'Горе' }).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.modes?.['cosmic-omen'] === 'woe');
  assert.deepEqual(errors, []);
});

test('«Состояния»: красный «!» у состояния, к которому иммунитет, открывает объяснение с источником', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.foot-cond');
  await page.click('.cond-tile[data-cond="petrified"]');
  await page.click('.cond-tile[data-cond="poisoned"]');
  await page.locator('.cond-tile[data-cond="poisoned"] .cond-tile-i.is-no').waitFor();
  assert.match(await page.locator('.cond-sum').innerText(), /Не включится: Отравленный/);
  await page.click('.cond-tile[data-cond="poisoned"] .cond-tile-i');
  await page.waitForFunction(() => [...document.querySelectorAll('.drawer-title')].some((e) => e.textContent === 'Отравленный'));
  const txt = await page.locator('.drawer-body:has(.cond-why)').innerText();
  assert.match(txt, /иммунитет[\s\S]*Откуда: Окаменевший/);
  assert.deepEqual(errors, []);
});
