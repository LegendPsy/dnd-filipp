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
  test(`правая шторка волшебника 20 уровня: ${ph.name} — одноимённые умения с подписью, закладки не наезжают`, async () => {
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
    const names = await page.$$eval('.mg-layer.is-open .mg-sec:nth-child(1) .ft-card', (xs) => xs.map((x) => [x.querySelector('.ft-card-nm')?.textContent, x.querySelector('.ft-card-h')?.textContent].filter(Boolean).join(' · ').trim()).filter(Boolean));
    assert.ok(names.length > 3, 'умения есть');
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'одинаковых имён нет: ' + names.join(' | '));
    // книга: закладки листов друг на друга не наезжают
    await page.locator('.mg-layer.is-open .mg-tabs .mg-tab').nth(2).click();
    await page.waitForTimeout(500);
    const rs = await page.$$eval('.mg-layer.is-open .mg-sec:nth-child(3) .mg-rt', (xs) => xs.map((x) => { const r = x.getBoundingClientRect(); return [r.top, r.bottom]; }));
    assert.ok(rs.length >= 8, 'закладок много: ' + rs.length);
    for (let i = 1; i < rs.length; i++) assert.ok(rs[i][0] >= rs[i - 1][1] - 0.5, `закладка ${i} наехала на прошлую`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«Добавить вещь»: число в шапке то же, что «Найдено» под поиском', async () => {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  assert.equal(await waitReady(page), '1');
  await page.click('.bg-add');
  await page.locator('.bg-found').waitFor();
  const found = ((await page.locator('.bg-found').textContent()) || '').replace(/\D/g, '');
  const sub = ((await page.locator('.drawer-sub').first().textContent()) || '').replace(/\u00a0|\s/g, '');
  assert.ok(found.length > 2, 'нашлось много');
  assert.ok(sub.startsWith(found), `в шапке ${sub}, под поиском ${found}`);
  assert.deepEqual(errors, []);
  await page.close();
});
