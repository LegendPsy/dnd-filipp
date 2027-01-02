// Вдохновение на стенде: звезда в нижнем ряду и её маленькое окно (Алексей 2026-12-24).
//  — «Мастер дал вдохновение»: окно закрывается само, звезда падает и горит, гнездо и слой полёта убраны;
//  — правило мастера «переброс любого кубика»: бросок из журнала → переброс, вдохновение ушло, звезда погасла;
//  — по книге (правило выключено): «Бросить с вдохновением» → следующая проверка с преимуществом;
//  — «Отдать другому или убрать»; звезда та же на «Бое» и в облике; в списке запасов вдохновения нет.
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

/** @param {import('playwright').Page} page @param {string} title */
const drawer = async (page, title) => {
  await page.locator('.drawer-title', { hasText: title }).waitFor();
  await page.waitForTimeout(300);
};
/**
 * Бросить проверку Ловкости из левой шторки бросков (на «Персонаже» бросков больше нет, вариант Д 2026-12-12).
 * Возвращает кубики броска: «к20: 14 (3 не в счёт)». @param {import('playwright').Page} page
 */
const rollDex = async (page) => {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.waitForTimeout(300);
  await page.locator('.side-r.is-check[aria-label^="Проверка: Ловкость"]').click();
  await page.locator('.side-out .tot-s').waitFor();
  const t = await page.locator('.side-out .tot-s').textContent();
  await page.mouse.click(385, 30);
  await page.locator('.side-layer').waitFor({ state: 'hidden' });
  await page.locator('.r2-layer').waitFor({ state: 'hidden' }).catch(() => {});
  return t || '';
};
/** Страница телефона с касаниями. */
const phonePage = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();

/** Звезда: горит или пустая. @param {import('playwright').Page} page */
const star = (page) => page.locator('.foot-row > .insp-star').getAttribute('aria-label');
/** Взять вдохновение: звезда → «Мастер дал вдохновение» → окно закрылось само, звезда долетела. @param {import('playwright').Page} page */
const give = async (page) => {
  await page.click('.insp-star');
  await drawer(page, 'Вдохновение');
  assert.match(await page.locator('.drawer-sub').textContent() || '', /нет/);
  assert.equal(await page.locator('.drawer .fx-row').count(), 0, 'правки руками в этом окне нет');
  await page.locator('.drawer .use-btn', { hasText: 'Мастер дал вдохновение' }).click();
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await page.locator('.insp-fx').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.insp-hole').count(), 0, 'под звездой ничего не осталось');
  assert.equal(await star(page), 'Вдохновение: есть');
  assert.ok(await page.locator('.insp-star.is-on > svg').isVisible(), 'звезда на месте');
};

test('правило мастера: вдохновение перебрасывает кубик из журнала', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await give(page);
  await rollDex(page);
  await page.click('.insp-star');
  await drawer(page, 'Вдохновение');
  await page.locator('.drawer .use-btn', { hasText: 'Выбрать бросок' }).click();
  await drawer(page, 'Какой бросок');
  const row = page.locator('.pk-row[data-roll]').first();
  assert.match(await row.textContent() || '', /Ловкость/);
  await row.click();
  await page.locator('.gr-note', { hasText: 'Теперь' }).waitFor();
  assert.match(await page.locator('.drawer-sub').last().textContent() || '', /потрачено/);
  assert.equal(await star(page), 'Вдохновение: нет', 'вдохновение потрачено, звезда пустая');
  assert.deepEqual(errors, []);
  await page.close();
});

test('по книге: «Бросить с вдохновением» — следующая проверка с преимуществом; передумать и отдать можно', async () => {
  const page = await phonePage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/');
  await waitReady(page);
  await page.click('.who');
  await drawer(page, 'Путь героя');
  await page.click('[data-rules]');
  await drawer(page, 'Правила стола');
  await page.click('.drawer.is-in:not(.is-behind) .pk-row[data-sect="rule"]');
  await drawer(page, 'Общие правила');
  await page.click('.drawer.is-in:not(.is-behind) .pk-row[data-key="rule:insp"]');
  await drawer(page, 'Вдохновение');
  await page.click('.drawer.is-in:not(.is-behind) [data-mode="2014"]');
  await page.click('.drawer-close');
  await page.waitForTimeout(350);
  await give(page);
  /** @param {string} label */
  const tap = async (label) => {
    await page.click('.insp-star');
    await drawer(page, 'Вдохновение');
    await page.locator('.drawer :is(.use-btn, .lnk)', { hasText: label }).click();
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  };
  await tap('Бросить с вдохновением');
  await tap('Пока не тратить');
  await tap('Бросить с вдохновением');
  const dice = await rollDex(page);
  assert.match(dice, /не в счёт/, 'с вдохновением два к20');
  assert.equal(await star(page), 'Вдохновение: нет', 'вдохновение ушло, звезда пустая');
  await give(page);
  await tap('Отдать другому или убрать');
  assert.equal(await star(page), 'Вдохновение: нет');
  assert.deepEqual(errors, []);
  await page.close();
});

test('звезда одна и та же на «Персонаже», на «Бое» и в облике, стоит первой в нижнем ряду', async () => {
  const page = await phonePage();
  /** @type {Record<string, any>} */ const seen = {};
  for (const [name, q] of [['char', '?tab=char'], ['fight', '?tab=fight'], ['form', '?tab=char&hero=druid']]) {
    await page.goto(server.appUrl + 'stand/sheet/' + q);
    await waitReady(page);
    if (name === 'form') await page.evaluate(() => { const a = /** @type {any} */ (globalThis).APP_SHEET; a.journal.hero.state.insp = 1; a.redraw(); });
    seen[name] = await page.$eval('.foot-row', (r) => { const s = /** @type {Element} */ (r.firstElementChild), b = s.getBoundingClientRect(); return [s.classList.contains('insp-star'), Math.round(b.left), Math.round(b.top), b.width, b.height]; });
    assert.equal(await page.locator('.insp-star').count(), 1, 'звезда на экране одна');
  }
  assert.deepEqual(seen.fight, seen.char);
  assert.deepEqual(seen.form, seen.char);
  assert.ok(seen.char[3] >= 44 && seen.char[4] >= 44, 'нажимается место от 44 точек');
  await page.close();
});
