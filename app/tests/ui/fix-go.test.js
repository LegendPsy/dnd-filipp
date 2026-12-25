// Кнопка «что сделать» (Алексей 2026-12-14, выбран вид А «Записка»): слова отказа и под ними квадратная кнопка
// в рамке с золотой чертой, а не серый овал посреди фразы. Кнопка видна сразу — шторка докручивается до неё.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, closedItself } from '../helpers/browser.js';
import { openRight } from '../helpers/magic.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const ph of [PHONES[1], PHONES[3]]) {
  test(`что сделать: ${ph.name} — Поток хаоса потрачен, кнопка «Записка» под текстом и видна`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    // правая шторка свайпом влево
    await page.evaluate(() => {
      const x0 = innerWidth - 40;
      const t = /** @type {Element} */ (document.elementFromPoint(x0, 400));
      const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
      t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
      t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(100)] }));
    });
    await page.locator('.mg-layer.is-open').waitFor();
    await page.waitForTimeout(400);
    await page.locator('.mg2').getByText('Поток хаоса').first().click();
    await page.locator('.drawer-layer.is-open').waitFor();
    await page.waitForTimeout(400);
    const use = page.locator('.drawer button', { hasText: 'Использовать' }).last();
    await use.click();
    // применили — карточка и шторка закрылись сами; открыли ещё раз — поток уже потрачен
    await closedItself(page);
    await openRight(page);
    await page.locator('.mg2').getByText('Поток хаоса').first().click();
    await page.locator('.drawer-layer.is-open').waitFor();
    await page.waitForTimeout(400);
    await use.click();
    await page.waitForTimeout(500);
    const go = page.locator('.drawer .fix .fix-go');
    assert.equal(await go.count(), 1, 'одна кнопка туда, где это решается');
    assert.match(await go.innerText(), /Открыть «Персонаж»: отдых/);
    const look = await go.evaluate((b) => {
      const cs = getComputedStyle(b);
      const box = /** @type {HTMLElement} */ (b.closest('.fix'));
      const say = /** @type {HTMLElement} */ (box.querySelector('.fix-say'));
      const r = b.getBoundingClientRect();
      const s = say.getBoundingClientRect();
      return { radius: parseFloat(cs.borderTopLeftRadius), line: getComputedStyle(box).borderLeftWidth, below: r.top >= s.bottom - 1, h: r.height, top: r.top, bottom: r.bottom, vh: innerHeight };
    });
    assert.ok(look.radius <= 14, `общая тихая кнопка, а не овал (скругление ${look.radius})`);
    assert.equal(look.line, '3px', 'красная черта слева у записки');
    assert.ok(look.below, 'кнопка под словами, а не посреди фразы');
    assert.ok(look.h >= 40, 'под палец не меньше 40 px');
    assert.ok(look.top >= 0 && look.bottom <= look.vh, 'кнопка видна без прокрутки');
    await page.screenshot({ path: join(OUT_DIR, `fix-go-${ph.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
