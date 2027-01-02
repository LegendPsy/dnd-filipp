// Полоса над броском (--art-roll) настоящая: кубик под неё не залетает (Алексей 2027-01-02: «если мы делаем границу,
// тогда туда не должен попадать кубик, потому что это нелогично») и сама она от удара кубика не дрожит («реагирует на
// дрожь при ударе кубика о панель, хотя не должна»). Для каждого цельного скина: бросок сам и бросок сильным смахом вверх.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const DIR = new URL('../../skins/', import.meta.url);
const cssOf = (/** @type {string} */ n) => { try { return readFileSync(new URL(`${n}/skin.css`, DIR), 'utf8'); } catch { return ''; } };
// список идёт от самого рисунка: забытый --roll-top не прячет скин от проверки
const SKINS = readdirSync(DIR).filter((n) => /--art-roll:\s*(?!none)\S/.test(cssOf(n)));

/** Следить за кубиками и полосой каждый кадр. @param {import('playwright').Page} page */
const watch = (page) => page.evaluate(() => {
  const w = /** @type {any} */ (window), R = w.STRIP = { over: -999, at: '', frames: 0, strip: /** @type {string[]} */ ([]) };
  const tick = () => {
    const t = w.APP_TRAY, top = /** @type {HTMLElement|null} */ (document.querySelector('.r2-top'));
    if (t && top?.offsetHeight) {
      const b = top.getBoundingClientRect(), art = getComputedStyle(top, '::before'), low = b.top + parseFloat(art.top) + parseFloat(art.height);
      const c = /** @type {Element} */ (top.parentElement).querySelector('canvas')?.getBoundingClientRect().top || 0, pos = `${b.x},${b.y}`;
      if (!R.strip.includes(pos)) R.strip.push(pos);
      for (const d of t.dice) {
        if (!/fly|rest|hand|wait/.test(d.state)) continue;
        R.frames++;
        const s = t.look(d), over = low - (c + s.y - s.r);
        if (over > R.over) { R.over = Math.round(over); R.at = `${d.state}, высота ${Math.round(d.z)}`; }
      }
    }
    requestAnimationFrame(tick);
  };
  tick();
});

test('у каждого скина с рисунком --art-roll полоса включена (--roll-top: block)', () => {
  assert.ok(SKINS.length >= 4, SKINS.join());
  assert.deepEqual(SKINS.filter((n) => !/--roll-top:\s*block/.test(cssOf(n))), [], 'рисунок есть, а --roll-top: block забыт');
});

for (const skin of SKINS) for (const how of ['сам', 'смахом вверх']) {
  test(`${skin}: кубик не залетает под полосу, бросок ${how}`, async () => {
    const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight&skin=${skin}&roll=${how === 'сам' ? 'auto' : 'self'}`);
    await waitReady(page);
    await watch(page);
    await page.locator('.ft-fields .ft-card[data-atk]').first().click();
    await page.locator('.drawer .ft-flow .r3-go').click();
    if (how !== 'сам') {
      await page.waitForFunction(() => { const t = /** @type {any} */ (window).APP_TRAY; return t?.holding && t.dice.length && t.dice.every((/** @type {any} */ d) => d.state === 'hand'); }, null, { timeout: 15000 });
      const d = await page.evaluate(() => { const t = /** @type {any} */ (window).APP_TRAY; return t.look(t.dice[0]); });
      await page.mouse.move(d.x, d.y);
      await page.mouse.down();
      await page.mouse.move(d.x, d.y - 90, { steps: 3 });
      await page.mouse.move(d.x, 20, { steps: 3 });
      await page.mouse.up();
    }
    await page.waitForFunction(() => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > 0 && !w.APP_TRAY?.busy; }, null, { timeout: 30000 });
    const r = await page.evaluate(() => /** @type {any} */ (window).STRIP);
    await ctx.close();
    assert.ok(r.frames > 5, 'кубик не увидели ни на одном кадре');
    assert.ok(r.over <= 0, `кубик залез под полосу на ${r.over} точек (${r.at})`);
    assert.equal(r.strip.length, 1, `полоса сдвигалась: ${r.strip.slice(0, 4).join(' | ')}`);
  });
}
