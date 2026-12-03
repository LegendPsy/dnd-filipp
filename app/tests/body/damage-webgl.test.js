// 13 видов урона на стенде в браузере (план 4.8, строка B3): все 13 видов рисуются в WebGL в полной чёткости; ?gl=0 рисует запасной 2D.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, iphone, advance, settle, dexPoint } from '../helpers/damage.js';

const stand = useStand();

test('WebGL: все 13 видов на холсте WebGL в полной чёткости экрана, 2D-холст спрятан; ?gl=0 — запасной 2D', async () => {
  for (const gl of [true, false]) {
    const context = await stand.browser.newContext(iphone().options);
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(stand.url + '?clock=virtual&seed=5' + (gl ? '' : '&gl=0'));
    await waitReady(page);
    await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
    await advance(page, 50);
    const at = await dexPoint(page);
    for (const kind of stand.order) {
      await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
      await advance(page, 160);
      const st = await page.evaluate(() => {
        const o = /** @type {any} */ (window).__stand.strikes.overlay;
        return {
          webgl: o.webgl,
          onGL: o.items.filter((/** @type {any} */ i) => i.gl).length,
          on2D: o.items.filter((/** @type {any} */ i) => !i.gl).length,
          glShown: o.glCanvas ? o.glCanvas.style.visibility !== 'hidden' : false,
          twoShown: o.canvas.style.visibility !== 'hidden',
          glW: o.glCanvas ? o.glCanvas.width : 0,
          cssW: o.canvas.getBoundingClientRect().width,
          dpr: o.dpr,
          dev: devicePixelRatio,
        };
      });
      if (gl) {
        assert.equal(st.webgl, true, 'WebGL2 не поднялся');
        assert.ok(st.onGL > 0 && st.glShown, `${kind}: не рисуется в WebGL (${JSON.stringify(st)})`);
        assert.equal(st.on2D, 0, `${kind}: часть рисунков осталась на 2D`);
        assert.equal(st.twoShown, false, `${kind}: 2D-холст виден, хотя всё рисует WebGL`);
        assert.equal(st.dpr, Math.min(3, st.dev), `${kind}: чёткость ${st.dpr} при экране ${st.dev}`);
        assert.ok(Math.abs(st.glW - st.cssW * st.dpr) <= 2, `${kind}: холст WebGL ${st.glW} точек на ${st.cssW} css`);
      } else {
        assert.equal(st.onGL, 0, `${kind}: ?gl=0, а рисует WebGL`);
        assert.ok(st.on2D > 0, `${kind}: ?gl=0 — 2D не рисует`);
      }
      await settle(page);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
});
