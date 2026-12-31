// ВРЕМЕННАЯ ПРОБА, в main не вливать: ищет, когда Enter не доводит бросок до конца (ночная полная 2026-12-31).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

test('проба: Enter до конца', { timeout: 1200000 }, async () => {
  const bad = [], t0 = Date.now();
  let n = 0;
  for (; n < 90 && Date.now() - t0 < 900000 && bad.length < 4; n++) {
    const slow = [1, 3, 6][n % 3];
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=');
    await waitReady(page);
    await page.evaluate(() => {
      const real = crypto.getRandomValues.bind(crypto), w = /** @type {any} */ (window);
      w.DICE = [];
      crypto.getRandomValues = (/** @type {any} */ x) => { const r = real(x); if (x instanceof Uint32Array && x.length === 1) w.DICE.push(x[0]); return r; };
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    for (const ch of 'огн') { await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch }); await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
    await page.locator('.w-hit').first().waitFor();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    const hit = await page.locator('.w-hit').first().textContent();
    await page.keyboard.press('Enter');
    await page.locator('.drawer-layer:not([hidden]) > .drawer:not(.is-out)').first().waitFor();
    await page.keyboard.press('Enter');
    const open = page.locator('.r2-layer:not([hidden]):not(.is-leaving)');
    await open.waitFor();
    const trace = [];
    let i = 0;
    for (; i < 24 && await open.count(); i++) {
      trace.push(await page.evaluate(() => {
        const w = /** @type {any} */ (window), f = /** @type {HTMLElement} */ (document.querySelector('.r2-foot')), T = w.APP_TRAY, a = document.activeElement;
        return `${f?.dataset.st}|${[...(f?.querySelectorAll('button') || [])].map((b) => (b.disabled ? '-' : '+') + (b.classList.contains('go-soft') ? 's:' : 'M:') + b.textContent).join(',')}|${T?.busy ? 'busy' : ''}${T?.holding ? 'hold' : ''}|${(T?.dice || []).map((/** @type {any} */ d) => d.state + d.value).join(' ')}|${a?.tagName}.${a?.className}`;
      }));
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
    }
    const dice = await page.evaluate(() => /** @type {any} */ (window).DICE.map((/** @type {number} */ x) => `${x % 20 + 1}/${x % 10 + 1}`).slice(0, 12).join(' '));
    if (await open.count()) {
      const text = await page.locator('.r2-layer').innerText();
      bad.push(`№${n} ×${slow} «${hit}» кубики ${dice}\n   ${trace.slice(0, 9).join('\n   ')}\n   …\n   ${trace.at(-1)}\n   ${text.replace(/\s+/g, ' ').slice(0, 500)}`);
    } else if (n < 6) console.log(`# №${n} ×${slow} «${hit}» ${i} нажатий, кубики ${dice}\n#   ${trace.join('\n#   ')}`);
    await ctx.close();
  }
  console.log(`# всего ${n}, застряло ${bad.length}`);
  assert.deepEqual(bad.join('\n') , '');
});
