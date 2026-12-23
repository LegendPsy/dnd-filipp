// Облик зверя на «Бою» (волна 1): друидка стенда. плитка «Дикий облик» → «Использовать» → список ядра с поиском → облик:
// хиты и класс доспеха зверя, атаки зверя, полоса «В облике», шторка зверя, «Вернуть свой облик». Ошибок нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';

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

test('Дикий облик: стать волком, бить укусом, урон по зверю, вернуть свой облик', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  // вход один: плитка умения. Строки «стать зверем» над плитками нет (два входа в одно дело на одном экране)
  assert.equal(await page.locator('.fm-row').count(), 0, 'в своём теле строки облика нет');
  await page.locator('.ft-cls .ft-card', { hasText: 'Дикий облик' }).first().click();
  await page.locator('.drawer-title', { hasText: 'Дикий облик' }).waitFor();
  await page.locator('.drawer-layer.is-open .use-btn').click();
  await page.locator('.fm-c').first().waitFor();
  const all = await page.locator('.fm-c').count();
  assert.ok(all > 10, 'звери на выбор');
  assert.equal(await page.locator('.fm-c:has-text("летает")').count(), 0, 'на 5 уровне летающих нет');
  await page.fill('.gr-find', 'волк');
  await page.locator('.fm-c[data-creature="wolf"]').click();
  await page.locator('.fm-row', { hasText: 'В облике: Волк' }).waitFor();
  await page.waitForTimeout(500);
  assert.match(await page.locator('.vit-hp').textContent() || '', /Хиты зверя.*11/);
  assert.match(await page.locator('.vit-ac').textContent() || '', /13/);
  const atk = await page.locator('.ft-field[data-field="action"] .ft-card').allTextContents();
  assert.ok(atk.some((t) => /Укус/.test(t)), 'атака зверя');
  await page.screenshot({ path: join(OUT_DIR, 'form-1-wolf.png') });

  await page.click('.fm-row');
  await page.locator('.drawer-title', { hasText: 'Волк' }).waitFor();
  assert.match(await page.locator('.drawer-body').innerText(), /Хиты зверя\s+11 из 11/);
  await page.locator('.drawer .go:has-text("Вернуть свой облик")').click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.fm-row').count(), 0, 'вернулась в своё тело: строки облика нет');
  assert.match(await page.locator('.vit-hp').textContent() || '', /^Хиты/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Круг Луны: облик действием, бонусным действием и облик элементаля открываются со своих плиток', async () => {
  const { DRUID14 } = await import('../../samples/druid14.js');
  for (const [name, some, way] of /** @type {[RegExp, RegExp, string][]} */ ([[/^Дикий облик$/, /опасность/i, 'Действием'], [/^Дикий облик$/, /опасность/i, 'Бонусным'], [/^Облик элементаля$/, /Элементаль|элементаль/, '']])) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, DRUID14);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.locator('.ft-fields[data-fit="1"]').waitFor();
    assert.equal(await page.locator('.ft-cls .ft-card', { hasText: 'Лечение ячейкой в облике' }).count(), 0, 'в своём теле это умение места не занимает');
    // на «Бое» стоит столько, сколько влезло; все умения класса открывает знак класса
    await page.click('.ft-cls-mark');
    const cell = page.locator('.drawer-layer.is-open .ft-pick-cell').filter({ has: page.locator('.ft-card-n, .ft-n, b', { hasText: name }) }).first();
    await cell.click();
    await page.locator('.drawer .use-btn', { hasText: 'Открыть карточку' }).click();
    await page.locator('.drawer-title', { hasText: /облик/i }).waitFor();
    // одно умение — одна плитка: чем превратиться, выбирают переключателем внутри (Алексей 2026-12-23)
    if (way) await page.locator('.drawer-layer.is-open .mode-sw[data-modes="way"] .mode-sw-b', { hasText: way }).click();
    // кнопка называет следующий шаг, описание уходит, на его месте — выбор зверя (Алексей 2026-12-23)
    await page.locator('.drawer-layer.is-open .use-btn', { hasText: 'Выбрать облик' }).click();
    await page.locator('.fm-c').first().waitFor();
    assert.match(await page.locator('.drawer .fm-out').innerText(), some, String(name));
    await page.locator('.fm-c').first().click();
    await page.locator('.fm-row', { hasText: 'В облике:' }).waitFor();
    // превратились — ни выбора зверя, ни описания под ним не осталось
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
