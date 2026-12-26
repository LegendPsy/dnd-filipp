// ЧАСТЬ «ОБЩЕЕ» (Алексей 2026-12-26, заход 1): раны по виду урона, что случилось с героем, общие действия, «На вас наложили»,
// «Герой готов».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { face, fresh, openAt, playAll } from '../helpers/live.js';
import { EVENTS, WOUNDS, staff } from '../helpers/live-common.js';
import { testPart } from '../helpers/live-part.js';
import { WIZ20 } from '../../samples/wiz20.js';
import * as mats from '../../engine/ui/live/parts/common-mats.js';

/** @typedef {import('../helpers/live.js').Play} Play */
testPart({ name: 'общее', mats });

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });
const share = (/** @type {Play[]} */ list, /** @type {number} */ i, /** @type {number} */ n) => list.filter((_, k) => k % n === i);
for (const i of [0, 1, 2]) test(`общее: раны играют, прерываются и не оставляют следов (${i + 1} из 3)`, () => playAll(browser, server, share(WOUNDS, i, 3)));
for (const i of [0, 1, 2, 3]) test(`общее: события играют, прерываются и не оставляют следов (${i + 1} из 4)`, () => playAll(browser, server, share(EVENTS, i, 4)));

test('общее: «Герой готов» играет, прерывается, и лист тот же', async () => {
  for (const o of [{}, { viewport: { width: 1366, height: 800 }, hasTouch: false, isMobile: false }]) {
    const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'char', o), was = await face(page);
    for (const cut of [false, true]) {
      await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.born());
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      if (cut) { await page.waitForTimeout(600); await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); }
      await still(page);
      assert.deepEqual(await face(page), was);
      assert.deepEqual(await fresh(page), was);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('общее: подготовленное горит на кнопке и на плитке, пока не сработало', async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight');
  const run = (/** @type {any[]} */ list) => page.evaluate((l) => { const A = /** @type {any} */ (window).APP_SHEET; for (const c of l) A.ctx.play(c); A.redraw(); }, list);
  await run([{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'ready', what: 'move', when: 'откроется дверь' }]);
  await page.waitForTimeout(300);
  await still(page);
  assert.equal(await page.locator('.ft-basic.is-lv .lv-gl').count(), 1);
  await page.locator('.ft-basic').click();
  await page.locator('.ft-bact[data-basic="ready"] .is-lv .lv-gl').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.ft-bact .is-lv').count(), 1);
  await page.locator('.drawer-layer button', { hasText: 'Сработало' }).click();
  await page.waitForTimeout(300);
  await still(page);
  assert.equal(await page.locator('.ft-basic.is-lv').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('общее: последний заряд ушёл, на единице посох на глазах стал простым', async () => {
  const { ctx, page, errors } = await openAt(browser, server, staff(), 'bag');
  // кубик честный, единицу ему подсказывает проверка
  await page.evaluate(() => { crypto.getRandomValues = (/** @type {any} */ a) => a.fill(0); /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'item.charges', uid: 'zz', n: 1 }); /** @type {any} */ (window).APP_SHEET.redraw(); });
  await page.locator('.sheet[data-live="events.into"]').waitFor({ state: 'attached' });
  await still(page);
  assert.equal((await face(page)).left, 0);
  assert.deepEqual(await face(page), await fresh(page));
  assert.deepEqual(errors, []);
  await ctx.close();
});
