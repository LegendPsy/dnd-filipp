// Низ «Боя» без «Случилось рядом» (Алексей 2026-12-13): «Действия» узкой кнопкой под портретом, внизу «На меня наложили…»; значки действий,
// Вдохновение барда от другого героя кнопкой кости, полосы прокрутки не видны. Четыре телефона.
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

for (const ph of PHONES) {
  test(`низ «Боя»: ${ph.name} — «Действия» под портретом и «На меня наложили…» внизу помещаются, у каждого действия свой значок, полосы прокрутки нет`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    assert.equal(await page.locator('.ft-around').count(), 0, '«Случилось рядом» убрана');
    assert.equal(await page.locator('.ft-foot .ft-basic').count(), 1);
    assert.equal(await page.locator('.ft-under .ft-basic', { hasText: 'Действия' }).count(), 1);
    // текст кнопок не вылезает за рамку
    const over = await page.evaluate(() => [...document.querySelectorAll('.ft-foot .ft-basic, .ft-under .ft-basic')].filter((b) => {
      const r = b.getBoundingClientRect();
      return [...b.querySelectorAll('.ft-basic-n, svg')].some((x) => { const q = x.getBoundingClientRect(); return q.right > r.right + 0.5 || q.left < r.left - 0.5 || q.bottom > r.bottom + 0.5; });
    }).length);
    assert.equal(over, 0);
    await page.screenshot({ path: join(OUT_DIR, `fight-foot-${ph.file}.png`) });
    await page.locator('.ft-under .ft-basic', { hasText: 'Действия' }).click();
    await page.locator('.drawer .ft-bact').first().waitFor();
    const rows = await page.locator('.drawer .ft-bact').count();
    const withIcon = await page.locator('.drawer .ft-bact .ft-bact-ic path').evaluateAll((ps) => new Set(ps.map((p) => p.closest('.ft-bact')?.getAttribute('data-basic'))).size);
    assert.equal(withIcon, rows, 'у каждой строки нарисован значок');
    assert.equal(await page.locator('.drawer .go', { hasText: 'На меня наложили' }).count(), 0, 'вход теперь снаружи');
    // полоса прокрутки не занимает места и не видна
    const bars = await page.evaluate(() => [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.drawer *'))].filter((e) => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY !== 'visible' && e.offsetWidth - e.clientWidth - parseFloat(getComputedStyle(e).borderLeftWidth) - parseFloat(getComputedStyle(e).borderRightWidth) > 0.5).length);
    assert.equal(bars, 0);
    await page.screenshot({ path: join(OUT_DIR, `fight-actions-${ph.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«На меня наложили»: Вдохновение барда к8 — кость прибавится к следующему броску', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.ft-onme').click();
  await page.screenshot({ path: join(OUT_DIR, 'fight-onme.png') });
  await page.locator('.drawer .ft-bact[data-onme="bardic-inspiration"] .ft-bact-h').click();
  await page.locator('.drawer .ft-onme-go .ft-chip', { hasText: 'к8' }).click();
  await page.locator('.drawer .ft-act', { hasText: 'Вдохновение барда (к8)' }).waitFor();
  assert.match(await page.locator('.drawer .ft-act', { hasText: 'Вдохновение барда' }).innerText(), /10 минут/);
  await page.screenshot({ path: join(OUT_DIR, 'fight-onme-bard.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
