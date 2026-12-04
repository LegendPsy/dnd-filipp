// Измеритель скорости (engine/body/PERF.md): счётчики кадра и замер по слоям.
// Главное правило измерителя: он ничего не меняет. Картинка с ним и без него
// одна и та же, а без ?perf его файл стенда даже не грузится.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, light, advance, dexPoint } from '../helpers/damage.js';
import { triInside } from '../../engine/body/gl/layer.js';

const stand = useStand();

test('площадь треугольника в границах холста: целиком внутри, обрезан краем, снаружи', () => {
  assert.equal(triInside(0, 0, 10, 0, 0, 10, 100, 100), 50);
  // левая половина за краем: остаётся треугольник (0,0) (10,0) (0,10)
  assert.equal(triInside(-10, 0, 10, 0, -10, 20, 100, 100), 50);
  // касается холста одной точкой
  assert.equal(triInside(-5, -5, 5, -5, -5, 5, 100, 100), 0);
  assert.equal(triInside(200, 200, 300, 200, 200, 300, 100, 100), 0);
  // накрывает холст с запасом: от холста остаётся половина под диагональю
  assert.equal(triInside(-50, -50, 150, -50, -50, 150, 100, 100), 5000);
  // порядок вершин не важен
  assert.equal(triInside(0, 10, 10, 0, 0, 0, 100, 100), 50);
});

/** Отпечаток того, что сейчас на холстах «над» (со всеми кусками). @param {import('playwright').Page} page */
const inkHash = async (page) => {
  const data = await page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels({ real: true }).data;
    let s = '';
    for (let i = 0; i < px.length; i += 8192) s += String.fromCharCode(...px.subarray(i, i + 8192));
    return btoa(s);
  });
  return createHash('sha256').update(data).digest('hex');
};

test('измеритель считает кадр и не меняет картинку; замер по слоям возвращает кадр как был', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=3');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  const at = await dexPoint(page);
  // кислота: её рисунки считаются от времени рисунка, повторная перерисовка кадра их не двигает
  await page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'acid', x: at.x, y: at.y, power: 3 }), at);
  await advance(page, 600);
  const off = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.last);
  assert.equal(off.calls, 0, 'измеритель выключен, а счётчики идут');
  const before = await inkHash(page);

  const on = await page.evaluate(() => {
    const o = /** @type {any} */ (window).__stand.strikes.overlay;
    o.meter.on = true;
    o.pixels();
    return o.meter.last;
  });
  assert.ok(on.calls > 0 && on.verts >= on.calls * 3, `вызовы ${on.calls}, вершины ${on.verts}`);
  assert.ok(on.px > 1000 && on.px < on.w * on.h * 20, `закрашено точек: ${on.px}`);
  const sum = (/** @type {Record<string, number>} */ o) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum(on.mats) - on.px) < 1 && Math.abs(sum(on.tags) - on.px) < 1, 'точки по материалам и по рисункам не сходятся с общим числом');
  assert.ok(on.mats.acidPool > 0 && on.tags.acid > 0, `нет кислоты в счётчиках: ${JSON.stringify(on.mats)}`);
  assert.equal(await inkHash(page), before, 'с включённым измерителем картинка другая');

  const prof = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.profile({ ms: 2 }));
  assert.ok(prof.frame > 0 && prof.unit > 0 && prof.runs.length === on.calls, `кадр ${prof.frame} мс, заливка ${prof.unit} мс, проходов ${prof.runs.length} из ${on.calls}`);
  assert.ok(prof.runs.every((/** @type {any} */ r) => r.ms >= 0 && r.px >= 0 && r.tag && r.prog), 'у прохода нет времени, площади или имени');
  assert.equal(await inkHash(page), before, 'после замера по слоям картинка другая');
  assert.deepEqual(errors, []);
  await context.close();
});

test('стенд: ?perf=1 показывает счётчики и кнопку «Замер»; без него файл измерителя не грузится', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  /** @type {string[]} */
  const loaded = [];
  page.on('request', (q) => loaded.push(q.url()));
  await page.goto(stand.url + '?clock=virtual&seed=3');
  await waitReady(page);
  await advance(page, 100);
  assert.ok(!loaded.some((u) => u.includes('perf.js')), 'файл измерителя загрузился без ?perf');
  assert.equal(await page.locator('button', { hasText: 'Замер' }).count(), 0);

  await page.goto(stand.url + '?clock=virtual&seed=3&perf=1');
  await waitReady(page);
  await page.waitForFunction(() => /** @type {any} */ (window).__stand.perf);
  assert.equal(await page.locator('button', { hasText: 'Замер' }).count(), 1, 'нет кнопки «Замер»');
  const k = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return S.perf.profileKind(S, 'fire', { ms: 1 });
  });
  assert.ok(k.frames > 30 && k.mpx[1] > 0 && k.calls[1] > 0 && k.heavy && k.heavy.top.length, JSON.stringify(k));
  assert.ok(k.scale.length >= 1 && k.curve.length >= 3, 'нет кривой времени или замера по чёткости');
  const idle = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return { awake: S.world.awake, busy: S.strikes.busy };
  });
  assert.deepEqual(idle, { awake: false, busy: false }, 'после замера мир не уснул');
  assert.deepEqual(errors, []);
  await context.close();
});
