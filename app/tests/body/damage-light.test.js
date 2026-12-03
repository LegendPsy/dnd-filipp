// 13 видов урона на стенде в браузере (план 4.8, строка B3): без движения ни один тёмный пиксель не темнеет ни от одного вида.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PNG } from '../helpers/png.js';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, iphone, advance, sceneShot, settle, dexPoint } from '../helpers/damage.js';

const stand = useStand();

test('только светлое на экране: без движения ни один тёмный пиксель не потемнел ни от одного вида', async () => {
  const context = await stand.browser.newContext({ ...iphone().options, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const A = PNG.read(await sceneShot(page));
  const at = await dexPoint(page);
  /** @param {Uint8Array} p @param {number} i */
  const lum = (p, i) => 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
  for (const kind of stand.order) {
    await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    let changed = 0;
    for (const step of [30, 150, 400]) {
      await advance(page, step);
      const B = PNG.read(await sceneShot(page));
      assert.equal(B.w, A.w);
      let darker = 0;
      let worst = 0;
      for (let i = 0; i < A.px.length; i += 4) {
        const a = lum(A.px, i);
        const b = lum(B.px, i);
        if (Math.abs(a - b) > 2) changed++;
        // тёмный фон и карточки: светлое покрытие может только осветлить их
        if (a < 150 && b < a - 3) {
          darker++;
          worst = Math.max(worst, a - b);
        }
      }
      assert.equal(darker, 0, `${kind}, ${step} мс: потемнело ${darker} точек (до ${worst.toFixed(0)})`);
    }
    assert.ok(changed > 0 || kind === 'force', `${kind}: без движения ничего не видно`);
    await settle(page);
  }
  assert.deepEqual(errors, []);
  await context.close();
});
