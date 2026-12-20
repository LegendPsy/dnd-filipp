// Ревизия механик 2026-12-13 на стенде телефона:
//  — умения из вещей спрашивают «Сменить концентрацию?», как заклинания (Экипировка → кольцо → «Наложить»);
//  — истощение ступенями в шторке «Состояния»;
//  — режим «после отдыха» (Знамение Круга звёзд) выбирается в «Отдыхе», после долгого отдыха лист сам спрашивает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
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
  await page.goto(server.appUrl + 'stand/sheet/?hero=conc&tab=gear');
  await waitReady(page);
  await page.click('[data-kind="jewel"]');
  await page.click('.gq-place[data-place="ring1"]');
  await page.locator('.ch-spell .ft-chip-go, .ch-spell .ft-chip', { hasText: 'Наложить' }).first().click();
  // вопрос — во всплывающем окошке поверх шторки (Алексей 2026-12-20)
  await page.locator(NOTICE).waitFor();
  const ask = await page.locator(NOTICE).innerText();
  assert.match(ask, /Сменить концентрацию\?/);
  assert.match(ask, /Обнаружение магии/);
  assert.match(ask, /Героизм/);
  await page.click(`${NOTICE} .go-2`);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.match(await page.locator('.drawer').innerText(), /Заряды: 3 из 3/);
  await page.locator('.ch-spell .ft-chip', { hasText: 'Наложить' }).first().click();
  await page.locator(`${NOTICE} .go:not(.go-2)`).click();
  // «Героизм» из кольца (1 круг, одна цель): на кого — себе, следующим шагом того же окошка
  await page.locator(NOTICE).locator('.ft-chip', { hasText: 'На себя' }).click();
  await page.waitForTimeout(300);
  assert.match(await page.locator('.drawer').innerText(), /Героизм: наложено/);
  assert.deepEqual(errors, []);
});

test('истощение: ступень отмечается в шторке «Состояния» и идёт на героя по «Применить»', async () => {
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
  assert.match(await page.locator('.cond-sum').innerText(), /Истощение: 0 → 2/);
  await page.click('.cond-apply');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.match(await page.locator('.cond-on').innerText(), /Истощение 2/);
  await page.click('.cond-all');
  await page.click('.cond-exh .ft-chip:not(.ft-chip-go)');
  assert.match(await page.locator('.cond-exh').innerText(), /1 из 6/);
  await page.click('.cond-apply');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.match(await page.locator('.cond-on').innerText(), /Истощение 1/);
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

test('«Состояния»: красный «!» у состояния, к которому иммунитет, открывает объяснение с источником', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.cond-all');
  await page.click('.cond-tile[data-cond="petrified"]');
  await page.click('.cond-tile[data-cond="poisoned"]');
  await page.locator('.cond-tile[data-cond="poisoned"] .cond-tile-w.is-no').waitFor();
  assert.match(await page.locator('.cond-sum').innerText(), /Не включится: Отравленный/);
  await page.click('.cond-tile[data-cond="poisoned"] .cond-tile-w');
  await page.waitForFunction(() => [...document.querySelectorAll('.drawer-title')].some((e) => e.textContent === 'Отравленный'));
  const txt = await page.locator('.drawer-body:has(.cond-why)').innerText();
  assert.match(txt, /иммунитет[\s\S]*Откуда: Окаменевший/);
  assert.deepEqual(errors, []);
});
