// 13 видов урона на стенде в браузере (план 4.8, строка B3): каждый вид: свой рисунок, только светлые точки, потом сцена до пикселя.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { useStand, iphone, advance, sceneShot, settle, overlayInk, canvasesHidden, dexPoint } from '../helpers/damage.js';

const stand = useStand();

test('каждый вид: свой рисунок, только светлые точки, потом всё на месте до пикселя', async () => {
  const context = await stand.browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  for (const kind of stand.order) {
    await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    let drawn = 0;
    let prev = 0;
    for (const t of [40, 80, 120, 200, 300]) {
      await advance(page, t - prev);
      prev = t;
      const ink = await overlayInk(page);
      drawn = Math.max(drawn, ink.drawn);
      assert.equal(ink.dark, 0, `${kind}, ${t} мс: на холсте ${ink.dark} тёмных точек (самая тёмная ${ink.worst})`);
    }
    assert.ok(drawn > 200, `${kind}: почти ничего не нарисовано (${drawn} точек)`);
    if (kind === 'cold' || kind === 'fire') await page.locator('#scene').screenshot({ path: join(OUT_DIR, `damage-${kind}.png`) });
    const ms = await settle(page);
    const left = await page.evaluate(() => ({
      moved: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length,
      shadow: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.textShadow).length,
      items: /** @type {any} */ (window).__stand.strikes.overlay.items.length,
    }));
    assert.ok(await canvasesHidden(page), `${kind}: холст не спрятан после ${ms} мс`);
    assert.equal(left.items, 0, `${kind}: на холсте остались рисунки`);
    assert.equal(left.moved, 0, `${kind}: тела не вернулись`);
    assert.equal(left.shadow, 0, `${kind}: тень текста не снята`);
    assert.ok(ms <= 4000, `${kind}: успокаивался ${ms} мс`);
    assert.ok(rest.equals(await sceneShot(page)), `${kind}: сцена не совпала с исходной`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});
