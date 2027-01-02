// «Мелочи пачкой» (шаг 6 доделки после полной проверки, 2026-12-19): что нашли при проверке и больше не должно вернуться.
//   • у друидки Круга звёзд «Направляющий снаряд» на «Бое» один (раньше два: подготовленный и «даром»);
//   • в правой шторке одноимённые умения различаются подписью (Везунчик, Знамение);
//   • закладки листов книги у волшебника 20 уровня не наезжают друг на друга и листаются;
//   • «Добавить вещь»: число в шапке то же, что «Найдено» под поиском.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {import('playwright').Page} page @param {number} x0 @param {number} x1 */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

test('друидка Круга звёзд: «Направляющий снаряд» на «Бое» один', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=stars&tab=fight');
  assert.equal(await waitReady(page), '1');
  const n = await page.locator('.fight .ft-card[data-spell="guiding-bolt"], .fight .ft-card:has-text("Направляющий снаряд")').count();
  assert.equal(n, 1);
  assert.deepEqual(errors, []);
  await page.close();
});

for (const ph of PHONES) {
  test(`правая шторка волшебника 20 уровня: ${ph.name} — одноимённые умения с подписью, ленты не наезжают`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    const w = ph.options.viewport?.width || 360;
    await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=fight');
    assert.equal(await waitReady(page), '1');
    await swipe(page, w - 40, w - 260);
    await page.locator('.mg-layer.is-open').waitFor();
    await page.waitForTimeout(400);
    // умения: имена в шторке не повторяются
    // общая плитка: одноимённые кнопки («Знамение») различает подпись — смотрим имя вместе с подписью
    const names = await page.$$eval('.mg-layer.is-open .m2-sec[data-sec="acts"] .ft-card', (xs) => xs.map((x) => [x.querySelector('.ft-card-nm')?.textContent, x.querySelector('.ft-card-h')?.textContent].filter(Boolean).join(' · ').trim()).filter(Boolean));
    assert.ok(names.length > 3, 'умения есть');
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'одинаковых имён нет: ' + names.join(' | '));
    // ленты разделов внизу друг на друга не наезжают
    const rs = await page.$$eval('.mg2 .leaf-t', (xs) => xs.map((x) => { const r = x.getBoundingClientRect(); return [r.left, r.right]; }));
    assert.ok(rs.length >= 4, 'лент несколько: ' + rs.length);
    for (let i = 1; i < rs.length; i++) assert.ok(rs[i][0] >= rs[i - 1][1] - 0.5, `лента ${i} наехала на прошлую`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Учебная тревога 2027-01-02: бросок инструментом мог уйти без владения, и ни одна проверка этого не замечала
test('«Бросить: Воровские инструменты»: бонус мастерства доходит до броска, а не только до числа в строке', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=char');
  assert.equal(await waitReady(page), '1');
  await page.locator('.num-t', { hasText: 'Инструменты' }).first().click();
  await page.getByText('Бросить: Воровские инструменты').click();
  await page.locator('.drawer .rolls > *', { hasText: 'Ловкость' }).click();
  const r = await page.evaluate(() => {
    const A = /** @type {any} */ (window).APP_SHEET, e = A.journal.hero.log.at(-1);
    return { total: e.total, die: e.dice[0].v ?? e.dice[0], mod: A.ctx.sheet.mod.dex, pb: A.ctx.sheet.pb };
  });
  // плут 13 уровня: «Надёжный талант» считает 9 и ниже на к20 за 10
  assert.equal(r.total, Math.max(10, r.die) + r.mod + r.pb, JSON.stringify(r));
  assert.deepEqual(errors, []);
  await page.close();
});
