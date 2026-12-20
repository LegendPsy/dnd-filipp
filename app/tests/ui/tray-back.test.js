// «Назад» в окне бросков (Алексей 2026-12-20): «Если тебе уже выпало 7, ты нажимаешь назад… "Ой, я забыл сделать
// преимуществом". И ты снова кидаешь кубик, но уже с преимуществом, то один из твоих кубиков будет 7». Назад — не
// переброс: лист возвращается к тому, что было до броска, а выпавшие кубики ложатся снова теми же числами.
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
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page */
async function openSide(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
}

/** @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
}

/** Числа к20 последнего броска в журнале героя. @param {import('playwright').Page} page */
const lastD20 = (page) => page.evaluate(() => {
  const log = /** @type {any} */ (window).APP_SHEET?.journal.hero.log || [];
  const e = log[log.length - 1];
  return { id: e?.id, n: log.length, dice: (e?.dice || []).filter((/** @type {any} */ d) => d.d === 20).map((/** @type {any} */ d) => d.v) };
});

for (const ph of [PHONES[0], PHONES[1]]) {
  test(`лоток «Назад» (${ph.name}): лист как до броска, с преимуществом один к20 тот же; переброс после — уже новый`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    const n0 = await page.evaluate(() => (/** @type {any} */ (window).APP_SHEET?.journal.hero.log || []).length);
    await openSide(page);
    const key = await page.locator('.side-r[data-k*="athletics"], .side-r[data-k*="skill"]').first().getAttribute('data-k');
    const row = page.locator(`.side-r[data-k="${key}"]`);
    // до броска «Назад» нет: там «Отменить бросок»
    await row.click();
    await page.locator('.tray-layer.is-open').waitFor();
    assert.ok(await page.locator('.tray-foot-back').isHidden(), 'до броска «Назад» не видно');
    await throwDice(page);
    const first = await lastD20(page);
    assert.equal(first.dice.length, 1, JSON.stringify(first));
    const back = page.locator('.tray-foot-back');
    assert.ok(await back.isVisible(), '«Назад» рядом с «Закрыть»');
    // кнопки одной высоты, внутри экрана, не наезжают
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.tray-foot > .tray-foot-back:not([hidden]), .tray-foot > .tray-foot-b:not([hidden])')].map((b) => {
      const r = b.getBoundingClientRect();
      return { l: r.left, r: r.right, h: r.height, w: b.scrollWidth <= b.clientWidth + 1 };
    }));
    assert.equal(boxes.length, 2, JSON.stringify(boxes));
    assert.ok(boxes[0].r <= boxes[1].l, 'не наезжают');
    assert.ok(boxes.every((b) => b.h >= 44 && b.w && b.l >= 0 && b.r <= (ph.options.viewport?.width ?? 0)), JSON.stringify(boxes));
    await page.screenshot({ path: join(OUT_DIR, `tray-back-1-${ph.name}.png`) });
    await back.click();
    await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
    // броска не было: журнал как до нажатия
    assert.equal((await lastD20(page)).n, n0, 'бросок ушёл из журнала');
    // «Ой, забыл преимущество»: включить и бросить снова
    if (!(await page.locator('.side-layer.is-open').count())) await openSide(page);
    await page.locator('.side-top .mode-b', { hasText: 'Преимущество' }).click();
    await page.locator(`.side-r[data-k="${key}"]`).click();
    await page.locator('.tray-layer.is-open').waitFor();
    assert.match(await page.locator('.tray-hint').innerText(), /те же/, 'сказано, что кубики те же');
    await throwDice(page);
    const second = await lastD20(page);
    assert.equal(second.dice.length, 2, JSON.stringify(second));
    assert.equal(second.dice[0], first.dice[0], `первый к20 тот же: ${first.dice} → ${second.dice}`);
    await page.screenshot({ path: join(OUT_DIR, `tray-back-2-${ph.name}.png`) });
    // закрыли — бросок окончательный
    await page.locator('.tray-foot-b[data-st="close"]').click();
    await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
