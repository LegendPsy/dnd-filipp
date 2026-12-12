// Левая шторка «Все броски» (Алексей 2026-12-12): свайп вправо на любом окне открывает все броски одним нажатием,
// свайп влево закрывает; прокрутка вверх-вниз шторку не открывает. Подписи не налезают на числа на 4 телефонах.
// В облике зверя — шторка облика: числа зверя, бросок как у зверя.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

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

/** Жест пальцем по листу: касание в (x0, y0), отпускание в (x1, y1). @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400, y1 = y0) => page.evaluate(([x0, x1, y0, y1]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x, /** @type {number} */ y) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0, y0)], changedTouches: [at(x0, y0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1, y1)] }));
}, [x0, x1, y0, y1]);

/** Подписи кнопок не заходят на числа. @param {import('playwright').Page} page */
const overlaps = (page) => page.evaluate(() => [...document.querySelectorAll('.side-r')].filter((b) => {
  const t = /** @type {Element} */ (b.querySelector('.side-r-t')).getBoundingClientRect();
  const v = /** @type {Element} */ (b.querySelector('.side-r-v')).getBoundingClientRect();
  return t.right > v.left - 1 || t.bottom > b.getBoundingClientRect().bottom + 1;
}).map((b) => b.textContent));

for (const ph of PHONES) {
  test(`шторка бросков: ${ph.name} — свайп открывает, бросок одним нажатием, свайп закрывает`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    // вверх-вниз — это прокрутка, шторка не открывается
    await swipe(page, 150, 160, 500, 200);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    await page.locator('.side[data-fit="1"]').waitFor();
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.side-r.is-skill').count(), 18, 'все 18 навыков');
    assert.equal(await page.locator('.side-r.is-save').count(), 6);
    assert.equal(await page.locator('.side-r.is-check').count(), 6);
    assert.deepEqual(await overlaps(page), []);
    // ничего не торчит вбок
    assert.equal(await page.locator('.side-body').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
    await page.locator('.side-r[data-skill="athletics"]').click();
    assert.match(await page.locator('.side-out').innerText(), /Атлетика\s*\d+/);
    await page.screenshot({ path: join(OUT_DIR, `side-${ph.file}.png`) });
    await swipe(page, 300, 60);
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('шторка бросков в облике зверя: числа зверя и вид шторки облика', async () => {
  const ctx = await browser.newContext({ ...PHONES[2].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  const strBefore = await (async () => {
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    const v = (await page.locator('.side-ab[data-ab="str"] .side-ab-score').textContent())?.trim();
    await swipe(page, 300, 60);
    await page.waitForTimeout(400);
    return v;
  })();
  await page.click('.fm-go');
  await page.fill('.gr-find', 'медведь');
  await page.click('.fm-c[data-creature="black-bear"]');
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  await swipe(page, 40, 260);
  await page.locator('.side-layer.is-open').waitFor();
  assert.equal(await page.locator('.side.is-form').count(), 1);
  assert.equal((await page.locator('.side-title').textContent())?.trim(), 'Чёрный медведь');
  // Сила зверя (15), не своя; Мудрость своя
  assert.equal((await page.locator('.side-ab[data-ab="str"] .side-ab-score').textContent())?.trim(), '15');
  assert.notEqual(strBefore, '15');
  await page.locator('.side-r[data-skill="athletics"]').click();
  assert.match(await page.locator('.side-out').innerText(), /Атлетика\s*\d+/);
  await page.screenshot({ path: join(OUT_DIR, 'side-form.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
