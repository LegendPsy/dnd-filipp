// Низ «Боя» без «Случилось рядом» (Алексей 2026-12-13): «Действия» узкой кнопкой под портретом, внизу «Де/бафф» и «Состояния» (2026-12-20); значки действий,
// Вдохновение барда от другого героя кнопкой кости, полосы прокрутки не видны. Четыре телефона.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, still } from '../helpers/browser.js';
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
  test(`низ «Боя»: ${ph.name} — «Действия» под портретом и «Де/бафф» внизу помещаются, у каждого действия свой значок, полосы прокрутки нет`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    assert.equal(await page.locator('.ft-around').count(), 0, '«Случилось рядом» убрана');
    // нижний ряд тот же, что на «Персонаже» (Алексей 2026-12-24): звезда вдохновения, «Де/бафф», «Состояния», «Запасы», луна;
    // кнопки «Все умения» нет нигде (Алексей 2026-12-24: «для этого есть шторка»)
    assert.equal(await page.locator('.foot-row > .foot-b').count(), 3);
    assert.equal(await page.locator('.foot-row > .foot-stocks').count(), 1);
    assert.equal(await page.locator('.foot-row > .insp-star:first-child').count(), 1);
    assert.equal(await page.locator('.foot-row > .rest-moon:last-child').count(), 1);
    assert.equal(await page.locator('.foot-cond', { hasText: 'Состояния' }).count(), 1);
    const tops = await page.$$eval('.foot-row > .foot-b', (bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
    assert.equal(new Set(tops).size, 1, 'кнопки в одной строке');
    assert.equal(await page.locator('.ft-top3 .ft-basic', { hasText: 'Действия' }).count(), 1);
    // текст кнопок не вылезает за рамку
    const over = await page.evaluate(() => [...document.querySelectorAll('.foot-b, .ft-top3 .ft-basic')].filter((b) => {
      const r = b.getBoundingClientRect();
      return [...b.querySelectorAll('.foot-n, svg')].some((x) => { const q = x.getBoundingClientRect(); return q.width > 0 && (q.right > r.right + 0.5 || q.left < r.left - 0.5 || q.bottom > r.bottom + 0.5); });
    }).length);
    assert.equal(over, 0);
    await page.screenshot({ path: join(OUT_DIR, `fight-foot-${ph.file}.png`) });
    await page.locator('.ft-top3 .ft-basic', { hasText: 'Действия' }).click();
    await page.locator('.drawer .ft-bact').first().waitFor();
    const rows = await page.locator('.drawer .ft-bact').count();
    const withIcon = await page.locator('.drawer .ft-bact .ft-bact-ic path').evaluateAll((ps) => new Set(ps.map((p) => p.closest('.ft-bact')?.getAttribute('data-basic'))).size);
    assert.equal(withIcon, rows, 'у каждой строки нарисован значок');
    assert.equal(await page.locator('.drawer .go', { hasText: 'Де/бафф' }).count(), 0, 'вход теперь снаружи');
    assert.equal(await page.locator('button', { hasText: 'Все умения' }).count(), 0, 'кнопки «Все умения» нет');
    // полоса прокрутки не занимает места и не видна
    const bars = await page.evaluate(() => [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.drawer *'))].filter((e) => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY !== 'visible' && e.offsetWidth - e.clientWidth - parseFloat(getComputedStyle(e).borderLeftWidth) - parseFloat(getComputedStyle(e).borderRightWidth) > 0.5).length);
    assert.equal(bars, 0);
    await page.screenshot({ path: join(OUT_DIR, `fight-actions-${ph.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«Состояния» с «Боя»: мастер сказал «испуг» — отметили, применили, состояние видно на кнопке', async () => {
  const ph = PHONES[0];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.tap('.foot-cond');
  await page.tap('.cond-tile[data-cond="frightened"]');
  await page.tap('.cond-apply');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await still(page);
  assert.match((await page.locator('.foot-cond').innerText()).replace(/\u00AD/g, ''), /Испуганный/);
  assert.equal(await page.locator('.foot-cond.has-on').count(), 1);
  await page.screenshot({ path: join(OUT_DIR, 'fight-foot-cond.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Де/бафф»: Вдохновение барда к8 — кость ждёт, игрок потратит её сам', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.foot-onme').click();
  await page.screenshot({ path: join(OUT_DIR, 'fight-onme.png') });
  await page.locator('.drawer .ft-bact[data-onme="bardic-inspiration"] .ft-bact-h').click();
  await page.locator('.drawer .ft-onme-go .go', { hasText: 'к8' }).click();
  await page.locator('.drawer .ft-act', { hasText: 'Вдохновение барда' }).waitFor();
  assert.match(await page.locator('.drawer .ft-act', { hasText: 'Вдохновение барда' }).innerText(), /\+к8/);
  assert.match(await page.locator('.drawer .ft-act', { hasText: 'Вдохновение барда' }).innerText(), /10 минут/);
  await page.screenshot({ path: join(OUT_DIR, 'fight-onme-bard.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
