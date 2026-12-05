// Частицы и снаряды мира на стенде в браузере (план 7, строка B4):
//  — проба «Брызги кислоты»: пузырь долетает до карточки и толкает её, капли
//    рисуются только светлым, после всего холст спрятан, сцена до пикселя та же;
//  — капли лежат на краях тел, а закрытие броска (новый бросок кубика)
//    убирает их там, где лежат;
//  — мел рикошетит, толкает то, во что попал, и тоже уходит без следа;
//  — проба собрана из инструментов мира: её файл не трогает экран и движок.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, light, advance, sceneShot, settle, overlayInk, canvasesHidden } from '../helpers/damage.js';

const stand = useStand();

/** @param {import('playwright').Page} page */
async function open(page) {
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('world'));
  await advance(page, 50);
}

test('брызги кислоты: долетает и толкает карточку, рисует только светлое, уходит без следа', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    const b = S.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
    S.castAcid({ x: b.rect.x + b.rect.w * 0.45, y: b.rect.y + b.rect.h * 0.35 });
  });
  let moved = 0;
  let drawn = 0;
  for (let t = 0; t < 1600; t += 80) {
    await advance(page, 80);
    const st = await page.evaluate(() => {
      const S = /** @type {any} */ (window).__stand;
      const b = S.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
      return { off: Math.hypot(b.p[0], b.p[1]), n: S.strikes.motes.count };
    });
    moved = Math.max(moved, st.off);
    const ink = await overlayInk(page);
    drawn = Math.max(drawn, ink.drawn);
    assert.equal(ink.dark, 0, `${t} мс: тёмных точек ${ink.dark} (самая тёмная ${ink.worst})`);
  }
  assert.ok(moved > 0.5, `карточку толкнуло (${moved.toFixed(2)} px)`);
  assert.ok(drawn > 200, `капли видны (${drawn} точек)`);
  await settle(page, 8000);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.motes.count), 0, 'все капли ушли');
  assert.ok(await canvasesHidden(page), 'холсты спрятаны');
  assert.ok(Buffer.compare(before, await sceneShot(page)) === 0, 'сцена до пикселя как до броска');
  assert.deepEqual(errors, []);
  await context.close();
});

test('закрытие броска: лежащие капли уходят там, где лежат, за треть секунды', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    const b = S.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
    S.castAcid({ x: b.rect.x + b.rect.w * 0.45, y: b.rect.y + b.rect.h * 0.35 });
  });
  await advance(page, 1100);
  const lying = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    let n = 0;
    for (const g of S.strikes.motes.groups) for (const m of g.motes) if (m.mode === 1 || m.mode === 2 || m.mode === 3) n++;
    return n;
  });
  assert.ok(lying > 3, `лежат и висят ${lying}`);
  // бросок закрыт: кубики убраны со стола
  await page.evaluate(() => /** @type {any} */ (window).__stand.dice.clear());
  await advance(page, 360);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.motes.count), 0, 'всё ушло');
  await settle(page);
  assert.ok(await canvasesHidden(page));
  assert.deepEqual(errors, []);
  await context.close();
});

test('мел: рикошетит от рамы и тел, толкает то, во что попал, уходит без следа', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    S._hits = [];
    S.world.on('reach', (/** @type {any} */ b, /** @type {any} */ i) => i.direct && S._hits.push(b.name));
    S.flingChalk({ x: 60, y: 330 }, { x: 900, y: -1300 });
  });
  for (let t = 0; t < 1500; t += 100) {
    await advance(page, 100);
    const ink = await overlayInk(page);
    assert.equal(ink.dark, 0, `${t} мс: тёмных точек ${ink.dark}`);
  }
  const hits = await page.evaluate(() => /** @type {any} */ (window).__stand._hits);
  assert.ok(hits.length >= 1, `толкнул тела: ${hits}`);
  await settle(page, 9000);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.motes.count), 0);
  assert.ok(Buffer.compare(before, await sceneShot(page)) === 0, 'сцена до пикселя как до броска');
  assert.deepEqual(errors, []);
  await context.close();
});

test('проба собрана из инструментов мира: не трогает экран и движок, только зовёт их', () => {
  const src = readFileSync(new URL('../../stand/proba/acid-splash.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
  for (const p of imports) assert.ok(p.startsWith('../../engine/body/'), `импорт ${p}`);
  assert.ok(!/document\.|querySelector|\.style\b/.test(src), 'не лезет в страницу');
});
