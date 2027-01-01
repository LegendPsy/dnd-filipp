// СЕРДЦЕ — КНОПКА ХИТОВ ЦЕЛИКОМ (Алексей 2026-12-28: «попасть тяжело, все время мимо, либо в имя, либо в уровень»), и «Герой готов»
// видно всегда: рисунок сердца приехал поздно, страница ещё под экраном загрузки — сцена ждёт (там же, 2026-12-28).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt } from '../helpers/live.js';
import { WIZ20 } from '../../samples/wiz20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('любая точка сердца и место вокруг него открывают хиты, а имя и уровень остаются кнопками', async () => {
  for (const [width, height] of [[360, 740], [402, 874], [820, 1180]]) for (const tab of ['char', 'fight']) {
    const { ctx, page } = await openAt(browser, server, WIZ20, tab, { viewport: { width, height } });
    const bad = await page.evaluate(() => {
      const r = /** @type {Element} */ (document.querySelector('.hero-top .hp-seal')).getBoundingClientRect(), out = [];
      for (let x = -6; x <= r.width + 6; x += 6) for (let y = 0; y <= r.height + 6; y += 6) {
        const e = document.elementFromPoint(Math.min(innerWidth - 1, r.x + x), Math.max(0, r.y + y))?.closest('button');
        if (!e?.matches('.vit-hp')) out.push(`${x},${y}: ${e?.className || 'пусто'}`);
      }
      return out;
    });
    assert.deepEqual(bad, [], `${width} ${tab}`);
    for (const [sel, title] of [['.ch-name', 'Путь героя'], ['.who-lvl', 'Путь героя'], ['.hp-seal', 'Хиты']]) {
      const b = await page.locator(`.hero-top ${sel}`).boundingBox();
      assert.ok(b);
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * (sel === '.hp-seal' ? .9 : .5));
      await page.locator('.drawer.is-in .drawer-title', { hasText: title }).waitFor({ timeout: 4000 });
      await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.drawer.hide());
      await page.waitForTimeout(400);
    }
    await ctx.close();
  }
});

test('«Герой готов» ждёт рисунок сердца и конец экрана загрузки', async () => {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true }), page = await ctx.newPage();
  await page.goto(server.appUrl);
  const id = await page.evaluate(async (hero) => {
    const s = (await import(new URL('engine/store/session.js', document.baseURI).href)).createHero(hero, { kv: localStorage, tab: sessionStorage, cloud: {} });
    localStorage.setItem('app-hero-born', s.id);
    return s.id;
  }, WIZ20);
  await ctx.route('**/skins/**/heart*', async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
  await page.addInitScript(() => {
    /** @type {[number, boolean][]} */ const log = /** @type {any} */ (window).LOG = [];
    const tick = () => {
      const fx = /** @type {HTMLCanvasElement | null} */ (document.querySelector('.live-fx canvas')), g = fx?.getContext('2d'), p = document.querySelector('.sheet-pane')?.getBoundingClientRect();
      if (fx && g && p) {
        const k = fx.width / innerWidth, d = g.getImageData((p.x + p.width / 2 - 10) * k, (p.y + p.height * .46 - 10) * k, 20 * k, 20 * k).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 240) n++;
        log.push([n / (d.length / 4), !!document.querySelector('.boot')]);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto(`${server.appUrl}?h=${id}`);
  await page.waitForFunction(() => /** @type {any} */ (window).LOG.length && !document.querySelector('.live-fx'), null, { timeout: 30000 });
  /** @type {[number, boolean][]} */ const log = await page.evaluate(() => /** @type {any} */ (window).LOG);
  assert.equal(log.filter((x) => x[1]).length, 0, 'сцена шла под экраном загрузки');
  assert.ok(log.filter((x) => x[0] > .9).length > log.length * .25, `сердца на листе не было: ${log.length} кадров`);
  await ctx.close();
});
