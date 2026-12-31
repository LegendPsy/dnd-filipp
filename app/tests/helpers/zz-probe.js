// ВРЕМЕННАЯ ПРОБА, в main не вливать: почему бросок палочки изредка не ложится (ночная полная 2026-12-31).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './server.js';
import { launch, watchErrors, waitReady, openTab, closedItself } from './browser.js';
import { PHONES } from './phones.js';

/** @param {number} slow @param {number} seed */
export function probe(slow, seed) {
  /** @type {any} */ let server;
  /** @type {any} */ let browser;
  before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
  after(async () => { await browser?.close(); await server?.close(); });

  test(`проба палочки ×${slow}`, { timeout: 1200000 }, async () => {
    const bad = [], t0 = Date.now();
    let n = 0, worst = 0;
    const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
    await ctx.addInitScript((/** @type {number} */ seed) => {
      let k = seed;
      const real = crypto.getRandomValues.bind(crypto), w = /** @type {any} */ (window);
      crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; };
      w.CLICKS = [];
      for (const t of ['pointerdown', 'click']) addEventListener(t, (e) => {
        const g = /** @type {Element} */ (e.target);
        w.CLICKS.push(`${Math.round(performance.now())} ${t} ${g.getAttribute?.('class')} «${(g.textContent || '').slice(0, 24)}»`);
        if (w.CLICKS.length > 14) w.CLICKS.shift();
      }, true);
      const tick = () => { w.RAF = (w.RAF || 0) + 1; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, seed);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
    await waitReady(page);
    const gone = () => page.waitForFunction(() => /** @type {any} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
    await openTab(page, 'bag');
    await page.click('.b2-add');
    await page.fill('.bg-find', 'волшебная палочка огненных шаров');
    await page.click('.bg-pick-r[data-id="wand-of-fireballs"]');
    await page.click('.drawer .go.go-soft');
    await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
    await closedItself(page);
    await openTab(page, 'gear');
    await page.waitForSelector('.gear');
    await page.click('.g2-free[data-hand="main"]');
    await page.waitForSelector('.drawer-layer.is-open');
    const uid = await page.$eval('.gr-pick-r >> text=огненных шаров', (/** @type {any} */ e) => e.closest('.gr-pick-r').dataset.uid);
    await page.click(`.gr-pick-r[data-uid="${uid}"]`);
    await page.click('.pk-go');
    await closedItself(page);
    await page.click('.b2-it[data-hand="main"]');
    await page.locator('.drawer').getByRole('button', { name: 'Настроиться' }).click();
    await closedItself(page);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    const state = () => page.evaluate(() => {
      const w = /** @type {any} */ (window), T = w.APP_TRAY, l = /** @type {any} */ (document.querySelector('.r2-layer'));
      return JSON.stringify({
        now: Math.round(performance.now()), raf: w.RAF, lands: w.APP_ROLL2_LANDS, open: w.APP_TRAY_WIN?.isOpen, hidden: l.hidden, cls: l.className, st: l.querySelector('.r2-foot')?.dataset.st,
        foot: [...l.querySelectorAll('.r2-foot button')].map((b) => b.textContent), dock: l.querySelector('.r2-dock')?.textContent, res: l.querySelector('.r2-res')?.className,
        busy: T?.busy, holding: T?.holding, dice: T?.dice?.map((/** @type {any} */ d) => `${d.state}:${d.value}`), drawer: [...document.querySelectorAll('.drawer-layer')].map((x) => `${/** @type {any} */ (x).hidden} ${x.className} ${(x.textContent || '').slice(0, 300)}`),
        ev: (w.APP_SHEET?.journal?.log || w.APP_SHEET?.journal?.steps || []).length, clicks: w.CLICKS,
      });
    });
    /** @param {string} name @param {string} where */
    const cast = async (name, where) => {
      await page.click('.b2-it[data-hand="main"]');
      await page.waitForFunction(() => /Заряды: \d из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
      const was = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0), at = Date.now();
      await page.click(`.ch-spell .go >> text=${name}`);
      n++;
      try {
        await page.waitForFunction((/** @type {number} */ was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, was, { timeout: 30000 });
        worst = Math.max(worst, Date.now() - at);
        return true;
      } catch {
        const a = await state();
        await page.waitForTimeout(1500);
        console.log('СБОЙ');
        bad.push(`№${n} ${where}\n  ${a}\n  через 1,5 с: ${await state()}`);
        return false;
      }
    };
    while (Date.now() - t0 < 840000) {
      if (!await cast('1 заряд ·', 'первый')) break;
      await page.locator('.r2-done').click();
      await gone();
      await page.waitForSelector('.drawer-layer', { state: 'hidden' });
      if (!await cast('2 заряда ·', 'после «Готово»')) break;
      await page.locator('.r2-undo').click();
      await gone();
      await page.locator('.ch-box').getByRole('button', { name: 'Вернуть заряд' }).click();
      await page.keyboard.press('Escape');
      await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    }
    console.log(`ИТОГ ×${slow}: бросков ${n}, застряло ${bad.length}, дольше всего ${worst} мс, ошибки: ${errors.join(' | ')}`);
    assert.equal(bad.join('\n'), '');
    await ctx.close();
  });
}
