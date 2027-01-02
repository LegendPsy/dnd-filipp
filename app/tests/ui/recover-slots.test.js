// «Магическое восстановление» и «Естественное восстановление»: окошко спрашивало круг, но выбор ни к чему не вёл, вопрос
// возвращался снова. Теперь ячейки набирают счётом, сумма кругов не больше разрешённой, одна кнопка возвращает всё сразу.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { WIZ20 } from '../../samples/wiz20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('волшебник выбирает, какие ячейки вернуть, и они возвращаются', async () => {
  const hero = structuredClone(WIZ20);
  hero.state = { ...hero.state, slots: { used: { 1: 2, 5: 3 } } };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  // умение доступно после короткого отдыха
  await page.evaluate(() => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play({ t: 'rest.short' }); A.redraw(); });
  // умение ждёт короткого отдыха: место ему в «Отдыхе», в «После отдыха можно»
  await page.locator('.rest-moon').click();
  await page.locator('[data-deeds="after"] [data-act="arcane-recovery"]').click();
  await page.locator('.drawer .use-btn').click();
  const ask = page.locator('.app-notice-card'), more = (/** @type {string} */ n) => ask.locator('.fx-row').filter({ has: page.getByText(n, { exact: true }) }).locator('.k-step').last(), go = ask.locator('.cq-main');
  await ask.waitFor();
  assert.ok(await go.isDisabled(), 'ничего не выбрано');
  // в строке сами ячейки с кругом, а не слова: пустые возвращаются на глазах (Алексей 2026-12-26)
  const cells = (/** @type {string} */ n) => ask.locator('.fx-row').filter({ has: page.getByText(n, { exact: true }) }).locator('.pip.is-new');
  assert.equal(await cells('V').count(), 0);
  await more('V').click();
  await more('V').click();
  assert.equal(await cells('V').count(), 2, 'вернутся две ячейки V круга');
  // 20 уровень: сумма до 10, добавить больше нечего
  assert.ok(await more('I').isDisabled());
  assert.ok(await more('V').isDisabled());
  assert.match(await go.innerText(), /10 из 10/);
  await go.click();
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.state.slots.used), { 1: 2, 5: 1 });
  assert.deepEqual(errors, []);
  await ctx.close();
});
