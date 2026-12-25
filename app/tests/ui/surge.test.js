// Волна дикой магии на стенде: тестовый чародей «Дикой магии», кубики по заказу (FEED).
//  — своя плитка в «Запасах» (Алексей 2026-12-25: «засунем это в запасы»), своя карточка: «Бросить 1к20», «Сразу 1к100»;
//  — после заклинания к20 начинает игрок, вопрос или сам кубик: выбор стоит на той же карточке;
//  — итог исхода (Алексей 2026-12-24: «описание, что вообще выпало, что это значит, что происходит и последствия»):
//    название, срок, что произошло, «Уже учтено» с числами, «Сделайте сами», «Решает мастер»;
//  — два исхода («Контролируемый хаос») и «сколько существ»: вопрос сразу, кнопки названы исходами;
//  — волна «каждый ход» в начале хода показывает тот же итог, а не строку.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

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

/** Лист чародея: состояние поверх обычного, кубики по заказу (номер грани с нуля). @param {any} [state] @param {string} [tab] */
async function open(state = {}, tab = 'char') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const hero = structuredClone(FIXTURE.hero);
  Object.assign(hero.state, state);
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = /** @type {any} */ (window).FEED?.shift?.() ?? 3;
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  await waitReady(page);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @param {number[]} v выпавшее, с единицы */
const feed = (page, v) => page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v.map((n) => n - 1));
/** Карточка волны из «Запасов». @param {import('playwright').Page} page */
const sheet = async (page) => { await page.click('.foot-stocks'); await page.click('.drawer-layer .p2-st[data-res="own-surge"]'); await page.locator('.drawer-title', { hasText: 'Волна дикой магии' }).waitFor(); await page.locator('.drawer .sg-own').waitFor(); };
/** Строки «было → стало». @param {import('playwright').Page} page */
const nums = (page) => page.locator('.drawer .sgn-n').evaluateAll((l) => l.map((x) => (x.textContent || '').replace(/\s+/g, ' ')));
const SPENT = { 'tides-of-chaos': 1 };

test('волна: к20 по просьбе мастера, на «1» — к100 и итог исхода с числами', async () => {
  const { ctx, page, errors } = await open({ res: SPENT });
  await sheet(page);
  assert.deepEqual(await page.locator('.drawer .r3-row button').allInnerTexts(), ['Бросить 1к20', 'Сразу 1к100']);
  await feed(page, [7]);
  await page.click('.drawer .r3-go');
  await page.locator('.drawer .ft-note', { hasText: 'к20: 7. Волны нет.' }).waitFor();
  await feed(page, [1]);
  await page.click('.drawer .r3-go');
  await page.locator('.drawer .ft-note', { hasText: 'Единица: случается волна дикой магии' }).waitFor();
  await feed(page, [52]);
  await page.click('.drawer .go:has-text("Бросить 1к100")');
  await page.locator('.drawer .sgn[data-row="surge-51"]').waitFor();
  assert.equal(await page.locator('.drawer .sgn-t').innerText(), 'Призрачный щит');
  assert.match(await page.locator('.drawer .sgn-d').innerText(), /1 минута/);
  assert.match(await page.locator('.drawer .sgn-w').innerText(), /призрачный щит/);
  const ac = await nums(page);
  assert.match(ac[0], /^Класс доспеха(\d+)→(\d+)$/);
  const [, a, b] = /** @type {RegExpMatchArray} */ (ac[0].match(/(\d+)→(\d+)/));
  assert.equal(Number(b) - Number(a), 2);
  assert.equal(ac[1], 'Поток хаоса0→1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волна: сколько существ — вопрос сразу; ячейка — сколько осталось, а не сколько потрачено', async () => {
  const { ctx, page, errors } = await open({ res: SPENT, hp: { cur: 5, temp: 0 }, slots: { used: { 1: 2 } } });
  await sheet(page);
  await feed(page, [83, 6]);
  await page.click('.drawer .r3-all');
  await page.locator('.drawer .sgn-q', { hasText: 'Сколько существ' }).waitFor();
  await page.click('.drawer .k-step[aria-label="Меньше на 1"]');
  assert.equal(await page.locator('.drawer .go', { hasText: 'Рядом никого' }).count(), 1);
  for (let i = 0; i < 3; i++) await page.click('.drawer .k-step[aria-label="Больше на 1"]');
  await page.click('.drawer .go:has-text("Бросить урон")');
  await page.locator('.drawer .sgn[data-row="surge-83"]').waitFor();
  assert.deepEqual(await nums(page), ['Хиты5→23', 'Поток хаоса0→1'], 'три существа по 6; «Поток хаоса» вернулся ещё при броске');
  assert.match(await page.locator('.drawer .sgn-p[data-by="self"]').innerText(), /6 урона некротической/);
  assert.deepEqual(errors, []);
  await ctx.close();

  const two = await open({ res: SPENT, slots: { used: { 1: 2 } } });
  await sheet(two.page);
  await feed(two.page, [59]);
  await two.page.click('.drawer .r3-all');
  await two.page.locator('.drawer .sgn[data-row="surge-59"]').waitFor();
  assert.equal((await nums(two.page))[0], 'Ячейки I круга2→3');
  await two.ctx.close();
});

test('волна: из двух исходов выбирают по названию', async () => {
  const { ctx, page, errors } = await open({ surge: { table: 'wild-surge', rolls: [40, 72] }, hp: { cur: 5, temp: 0 } });
  await sheet(page);
  assert.equal(await page.locator('.drawer .sgn.is-peek').count(), 2);
  const names = await page.locator('.drawer .sgn.is-peek .sgn-t').allInnerTexts();
  assert.deepEqual(await page.locator('.drawer .sgn.is-peek .go').allInnerTexts(), names, 'кнопки названы исходами');
  await page.locator('.drawer .sgn.is-peek .go').nth(1).click();
  await page.locator('.drawer .sgn[data-row="surge-71"]').waitFor();
  assert.equal(await page.locator('.drawer .sgn').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волна «каждый ход»: в начале хода тот же итог в шторке хода', async () => {
  const { ctx, page, errors } = await open({ act: [{ id: 'surge-01', src: 'act', left: '1 min', opts: { self: true } }] }, 'fight');
  await feed(page, [52]);
  await page.click('.ft-start');
  await page.locator('.drawer .sgn[data-row="surge-51"]').waitFor();
  assert.match((await nums(page))[0], /^Класс доспеха/);
  assert.equal(await page.locator('.drawer .go', { hasText: 'Закончить ход' }).count(), 1, 'ход идёт дальше из той же шторки');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Спасброски с помехой» напоминает о себе при заклинании; «Второй шанс» — в окне смерти', async () => {
  const minute = (/** @type {string} */ id) => ({ id, src: 'act', left: '1 min', opts: { self: true } });
  const { ctx, page, errors } = await open({ act: [minute('surge-91')], hp: { cur: 0, temp: 0 }, death: { ok: 0, fail: 3, dead: true } }, 'fight');
  await page.locator('.ft-down').first().click();
  await page.locator('.drawer', { hasText: 'Второй шанс' }).waitFor();
  assert.equal(await page.locator('.drawer .go', { hasText: 'Меня воскресил мастер' }).count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();

  const two = await open({ act: [minute('surge-21')] }, 'fight');
  await two.page.locator('.ft-card[data-atk="fireball"]').first().click();
  await two.page.locator('.drawer .r3-go').click();
  await two.page.locator('.drawer .ft-note', { hasText: 'спасбросок от этого заклинания с помехой' }).waitFor();
  assert.deepEqual(two.errors, []);
  await two.ctx.close();
});
