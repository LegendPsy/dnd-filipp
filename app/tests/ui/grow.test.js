// Рост героя на стенде (волна 1): шторка «Уровень» из шапки, новый уровень по карточкам, отмена последнего уровня,
// правило мастера одним нажатием. Тестовый чародей 5 уровня. Ошибок страницы нет, по ширине ничего не вылезает.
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

/** Шторка выехала и показала заголовок. @param {import('playwright').Page} page @param {string} title */
const drawer = async (page, title) => {
  await page.locator('.drawer-title', { hasText: title }).waitFor();
  await page.waitForTimeout(300);
};

test('новый уровень: шапка → «Уровень» → хиты, заклинание → «Взять 6 уровень»; отмена вторым нажатием', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  assert.match(await page.locator('.who-lvl').textContent() || '', /^5 уровень/);

  await page.click('.who');
  await drawer(page, 'Уровень');
  await page.screenshot({ path: join(OUT_DIR, 'grow-1-level.png') });
  await page.click('.drawer .go:has-text("Взять 6 уровень")');
  await drawer(page, '6 уровень');
  const take = page.locator('.drawer .go:has-text("Взять 6 уровень")');
  assert.equal(await take.isDisabled(), true, 'пока ничего не выбрано, взять нельзя');
  assert.match(await page.locator('.gr-todo').textContent() || '', /Хиты нового уровня/);

  await page.click('.gr-q[data-q="hp"] .gr-opt >> nth=0');
  await page.waitForTimeout(300);
  await page.click('.gr-q[data-q="sorcerer-spells"] .gr-pick');
  await drawer(page, 'Известные заклинания');
  assert.ok(await page.locator('.gr-find').count(), 'длинный список с поиском');
  await page.fill('.gr-find', 'щит');
  const shown = page.locator('.gr-opt:not([hidden]):not([disabled])');
  assert.ok(await shown.count() >= 1, 'поиск находит');
  await shown.first().click();
  await drawer(page, '6 уровень');
  await page.screenshot({ path: join(OUT_DIR, 'grow-2-draft.png') });
  assert.equal(await take.isDisabled(), false);
  await take.click();
  await drawer(page, 'Уровень');
  assert.match(await page.locator('.who-lvl').textContent() || '', /^6 уровень/);
  assert.match(await page.locator('.gr-note').textContent() || '', /6 уровень взят/);

  const down = page.locator('.drawer .go:has-text("Отменить 6 уровень")');
  await down.click();
  assert.match(await page.locator('.drawer .go.is-armed').textContent() || '', /Нажмите ещё раз/);
  assert.match(await page.locator('.who-lvl').textContent() || '', /^6 уровень/, 'первое нажатие ничего не отменяет');
  await page.locator('.drawer .go.is-armed').click();
  await drawer(page, 'Уровень');
  assert.match(await page.locator('.who-lvl').textContent() || '', /^5 уровень/);

  const wide = await page.evaluate(() => [...document.querySelectorAll('.drawer *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => e.className));
  assert.deepEqual(wide, [], 'ничего не вылезает за край');
  assert.deepEqual(errors, []);
  await page.close();
});

test('правило мастера одним нажатием: «Мультикласс» открывает выбор класса', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.who');
  await drawer(page, 'Уровень');
  const multi = page.locator('.gr-rule:has-text("Мультикласс")');
  assert.equal(await multi.getAttribute('aria-pressed'), 'false');
  await multi.click();
  await drawer(page, 'Уровень');
  assert.equal(await page.locator('.gr-rule:has-text("Мультикласс")').getAttribute('aria-pressed'), 'true');
  await page.click('.drawer .go:has-text("Взять 6 уровень")');
  await drawer(page, '6 уровень');
  assert.match(await page.locator('.drawer-sub').textContent() || '', /в каком классе/);
  assert.ok(await page.locator('.gr-opt:has-text("Чародей")').count());
  assert.deepEqual(errors, []);
  await page.close();
});
