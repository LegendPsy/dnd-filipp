// 13 видов урона на стенде в браузере (план 4.8, строка B3): некротика (след метеора, частые удары, перегрузка) и серии ударов всеми 13 видами.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, iphone, light, advance, sceneShot, settle, overlayInk, canvasesHidden, dexPoint, overlayHot, overlayLight } from '../helpers/damage.js';

const stand = useStand();

test('некротика: след метеора рвёт саму карточку под ударом (снимок), панель цела, всё добавленное светлое, потом всё на месте до пикселя', async () => {
  const context = await stand.browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  await page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  await advance(page, 60);
  // ломается только карточка под ударом: у неё свой снимок, воронка и крошка; панель цела
  const parts = await page.evaluate(() => {
    const o = /** @type {any} */ (window).__stand.strikes.overlay;
    /** @type {Record<string, {tiles: number, pieces: number, crumbs: number, snap: boolean, w: number, bw: number}>} */
    const by = {};
    for (const it of o.items) {
      if (it.paint !== 'rift') continue;
      const D = it.data.rift;
      by[it.body.name] = { tiles: D.tiles.length, pieces: D.pieces.length, crumbs: D.crumbs.length, snap: !!D.snap, w: D.snap?.canvas.width ?? 0, bw: it.body.rect.w };
    }
    return { by, fog: o.items.filter((/** @type {any} */ i) => i.paint === 'riftFog').length };
  });
  assert.equal(parts.fog, 1, 'нет могильного тумана');
  const dex = parts.by.dex;
  assert.ok(dex && dex.tiles > 8 && dex.pieces >= 6 && dex.crumbs >= 18, `на карточке под ударом нет воронки: ${JSON.stringify(dex)}`);
  for (const [name, v] of Object.entries(parts.by)) if (name !== 'dex') assert.equal(v.tiles + v.pieces + v.crumbs, 0, `сломалось не то тело: ${name}`);
  assert.ok(dex.snap && Math.abs(dex.w / dex.bw - 3) < 0.05, `снимок карточки не в чёткости экрана: ${JSON.stringify(dex)}`);
  let drawn = 0;
  let real = 0;
  let prev = 60;
  for (const t of [150, 350, 700, 1200, 1500, 1650]) {
    await advance(page, t - prev);
    prev = t;
    const ink = await overlayInk(page);
    drawn = Math.max(drawn, ink.drawn);
    assert.equal(ink.dark, 0, `след метеора, ${t} мс: эффект нарисовал ${ink.dark} тёмных точек (самая тёмная ${ink.worst})`);
    // со всеми кусками: настоящий материал карточки своими (тёмными) цветами
    const all = await page.evaluate(() => {
      const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels({ real: true }).data;
      let dark = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200 && Math.max(px[i], px[i + 1], px[i + 2]) < 110) dark++;
      return dark;
    });
    real = Math.max(real, all);
  }
  assert.ok(drawn > 2000, `след метеора: почти ничего не нарисовано (${drawn} точек)`);
  assert.ok(real > 2000, `карточка не рвётся сама: тёмных точек карточки на холсте ${real}`);
  const ms = await settle(page);
  assert.ok(ms <= 4000, `след метеора: успокаивался ${ms} мс`);
  assert.ok(await canvasesHidden(page), 'след метеора: холст не спрятан');
  assert.ok(rest.equals(await sceneShot(page)), 'след метеора: сцена не совпала с исходной');
  assert.deepEqual(errors, []);
  await context.close();
});

test('некротика: жмут много раз подряд — каждый удар такой же яркий и чёткий, как первый; следы не копятся стопкой', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  const hit = () => page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  /** Следы на карточке под ударом: сколько живут полным ходом (не затягиваются от нового удара). */
  const full = () =>
    page.evaluate(() => {
      const items = /** @type {any} */ (window).__stand.strikes.overlay.items;
      return items.filter((/** @type {any} */ i) => i.paint === 'rift' && i.data.rift?.tiles.length && !i.data.rift.plan.cut).length;
    });
  // эталон: один удар по спокойной панели
  await hit();
  await advance(page, 400);
  const one = await overlayHot(page);
  assert.ok(one > 150, `один удар: почти нет ярких углей (${one})`);
  await settle(page);
  // 10 ударов подряд по той же карточке, раз в 250 мс
  let most = 0;
  for (let i = 0; i < 10; i++) {
    await hit();
    await advance(page, 250);
    most = Math.max(most, await full());
  }
  assert.ok(most <= 1, `следы копятся стопкой: полным ходом одновременно ${most}`);
  await advance(page, 150);
  const last = await overlayHot(page);
  assert.ok(last >= one * 0.85, `после 10 ударов подряд удар тусклее первого: ярких точек ${last}, у первого ${one}`);
  const o = await page.evaluate(() => ({ slow: /** @type {any} */ (window).__stand.strikes.overlay.slow, dpr: /** @type {any} */ (window).__stand.strikes.overlay.dpr }));
  assert.deepEqual(o, { slow: false, dpr: 1 }, 'после частых ударов холст ушёл в упрощённый вид');
  const ms = await settle(page);
  assert.ok(ms <= 4500, `после частых ударов успокаивался ${ms} мс`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('все 13 видов: удар после серии ударов подряд такой же яркий, как первый, чёткость не падает', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  for (const kind of stand.order) {
    const hit = () => page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    await hit();
    await advance(page, 200);
    const first = await overlayLight(page);
    await settle(page);
    for (let i = 0; i < 3; i++) {
      await hit();
      await advance(page, 250);
    }
    await settle(page);
    await hit();
    await advance(page, 200);
    const after = await overlayLight(page);
    const o = await page.evaluate(() => ({ slow: /** @type {any} */ (window).__stand.strikes.overlay.slow, dpr: /** @type {any} */ (window).__stand.strikes.overlay.dpr }));
    assert.ok(after >= first * 0.9, `${kind}: после серии удар тусклее первого (света ${after}, у первого ${first})`);
    assert.deepEqual(o, { slow: false, dpr: 1 }, `${kind}: после серии холст ушёл в упрощённый вид`);
    await settle(page);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('перегрузка: начатый удар не тускнеет посреди жизни; когда холст опустел, случайная перегрузка прощается — снова полная чёткость', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  const hit = () => page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  /** Все кадры будто долгие (телефон не успевает). @param {boolean} on */
  const overload = (on) =>
    page.evaluate((on) => {
      const w = /** @type {any} */ (window).__stand.world;
      if (on) Object.defineProperty(w, 'slowLimit', { value: 1, configurable: true });
      else delete w.slowLimit;
    }, on);
  const state = () =>
    page.evaluate(() => {
      const o = /** @type {any} */ (window).__stand.strikes.overlay;
      return { slow: o.slow, dpr: o.dpr, low: o.items.filter((/** @type {any} */ i) => i.paint === 'rift').map((/** @type {any} */ i) => i.low) };
    });
  // начало удара всегда тяжёлое (снимок карточки, картинка в WebGL): по нему не судим
  await hit();
  await overload(true);
  await advance(page, 67);
  await overload(false);
  await advance(page, 400);
  const start = await state();
  assert.deepEqual([start.slow, start.dpr], [false, 1], `телефон признан слабым по тяжёлому началу удара: ${JSON.stringify(start)}`);
  await settle(page);
  await hit();
  await advance(page, 100);
  await overload(true);
  await advance(page, 300);
  const mid = await state();
  assert.equal(mid.slow, true, 'перегрузку не заметили');
  assert.ok(mid.low.length && mid.low.every((l) => l === false), `удар, начатый полным, посреди жизни стал простым: ${JSON.stringify(mid)}`);
  await overload(false);
  await settle(page);
  const calm = await state();
  assert.deepEqual([calm.slow, calm.dpr], [false, 1], `первая перегрузка не прощена: ${JSON.stringify(calm)}`);
  await hit();
  await advance(page, 60);
  const again = await state();
  assert.ok(again.low.every((l) => l === false), `после прощения удар простой: ${JSON.stringify(again)}`);
  // вторая тоже прощается; третья — телефон и правда слабый, решение навсегда
  for (const n of [2, 3]) {
    await hit();
    await advance(page, 120);
    await overload(true);
    await advance(page, 300);
    await overload(false);
    await settle(page);
    const st = await state();
    if (n === 2) assert.deepEqual([st.slow, st.dpr], [false, 1], `вторая перегрузка не прощена: ${JSON.stringify(st)}`);
    else assert.deepEqual([st.slow, st.dpr], [true, 0.75], `третья перегрузка прощена, а телефон слабый: ${JSON.stringify(st)}`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});
