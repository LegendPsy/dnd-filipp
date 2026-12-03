// Кубик урона на стенде (просьба Алексея 2026-12-02):
//  — каждый из 13 видов: кубик несёт вид на гранях, первый удар о стол бьёт
//    панель этим видом в точке удара, потом вид с граней уходит;
//  — грань = значению ядра (вид урона честность не трогает);
//  — большой бросок (8к6 одного вида) бьёт видом не больше трёх раз;
//  — переброс снова заряжает кубик, и он снова бьёт;
//  — без движения: удар там, где кубик лёг, сразу.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let standUrl;

before(async () => {
  server = await startServer();
  browser = await launch();
  standUrl = server.appUrl + 'stand/';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const iphone = () => PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

/** @param {import('playwright').Page} page @param {number} ms */
const advance = (page, ms) => page.evaluate((d) => /** @type {any} */ (window).__stand.clock.advance(d), ms);

/** @param {import('playwright').Page} page */
async function settle(page, max = 9000) {
  for (let t = 0; t <= max; t += 100) {
    await advance(page, 100);
    const done = await page.evaluate(() => {
      const s = /** @type {any} */ (window).__stand;
      return !s.world.awake && !s.dice.busy;
    });
    if (done) return;
  }
  throw new Error(`кубики не легли за ${max} мс`);
}

/** Считать удары кубиков урона. @param {import('playwright').Page} page */
const spy = (page) =>
  page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    const log = /** @type {{kind: string, x: number, y: number, flying: boolean}[]} */ ([]);
    const orig = s.dice.onStrike;
    s.dice.onStrike = (/** @type {any} */ d, /** @type {any} */ o) => {
      log.push({ kind: o.kind, x: o.x, y: o.y, flying: d.state === 'fly' });
      orig(d, o);
    };
    /** @type {any} */ (window).__carryLog = log;
  });

/** @param {import('playwright').Page} page */
const takeLog = (page) =>
  page.evaluate(() => {
    const w = /** @type {any} */ (window);
    return w.__carryLog.splice(0);
  });

test('13 видов: кубик несёт вид, удар о стол бьёт им панель, грань = ядру', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await spy(page);
  await page.click('.mode[data-mode="carry"]');
  const kinds = await page.evaluate(() => /** @type {any} */ (window).__stand.DAMAGE_ORDER);
  assert.equal(kinds.length, 13);
  for (const k of kinds) {
    await page.click(`.kind[data-kind="${k}"]`);
    // в полёте вид на гранях
    await advance(page, 60);
    const fly = await page.evaluate(() => {
      const d = /** @type {any} */ (window).__stand.last.dice[0];
      return { kind: d.kind, a: d.carry?.a ?? 0 };
    });
    assert.equal(fly.kind, k);
    assert.equal(fly.a, 1, `${k}: кубик в полёте несёт вид целиком`);
    await settle(page);
    const log = await takeLog(page);
    assert.equal(log.length, 1, `${k}: один удар видом`);
    assert.equal(log[0].kind, k);
    assert.ok(log[0].flying, `${k}: удар в полёте (о стол), а не после`);
    const r = await page.evaluate(() => {
      const s = /** @type {any} */ (window).__stand;
      const d = s.last.dice[0];
      return { shown: s.dice.read(d), want: s.last.values[0], carry: d.carry, fired: d.fired };
    });
    assert.equal(r.shown, r.want, `${k}: грань = ядру`);
    assert.equal(r.carry, null, `${k}: вид ушёл с граней`);
    assert.ok(r.fired);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('8к6 одного вида бьют видом не больше трёх раз; переброс снова заряжает', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=9');
  await waitReady(page);
  await spy(page);
  await page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    s.dice.clear();
    /** @type {any} */ (window).__roll = s.dice.throw({ dice: Array.from({ length: 8 }, () => ({ sides: 6, value: 3, kind: 'fire' })) });
  });
  await settle(page);
  const log = await takeLog(page);
  assert.ok(log.length >= 1 && log.length <= 3, `ударов видом ${log.length}`);
  const after8 = await page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    const ds = /** @type {any} */ (window).__roll.dice;
    return ds.map((/** @type {any} */ d) => ({ v: s.dice.read(d), carry: d.carry }));
  });
  for (const d of after8) {
    assert.equal(d.v, 3);
    assert.equal(d.carry, null);
  }
  // переброс: кубик снова в огне и снова бьёт
  await page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    s.dice.reroll(/** @type {any} */ (window).__roll.dice[0], 5);
  });
  await settle(page);
  const log2 = await takeLog(page);
  assert.equal(log2.length, 1);
  assert.equal(log2[0].kind, 'fire');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.dice.read(/** @type {any} */ (window).__roll.dice[0])), 5);
  assert.deepEqual(errors, []);
  await context.close();
});

test('без движения: удар видом там, где кубик лёг', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=3&still=1');
  await waitReady(page);
  await spy(page);
  await page.click('.mode[data-mode="carry"]');
  await page.click('.kind[data-kind="cold"]');
  await advance(page, 100);
  const log = await takeLog(page);
  assert.equal(log.length, 1);
  const d = await page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    const x = s.last.dice[0];
    return { x: x.x, y: x.y, ok: s.dice.read(x) === s.last.values[0] };
  });
  assert.ok(Math.hypot(d.x - log[0].x, d.y - log[0].y) < 1);
  assert.ok(d.ok);
  assert.deepEqual(errors, []);
  await context.close();
});

test('след удара: 9 видов оставляют свой светлый след и осыпание, перекаты слабее; колющий и рубящий бьёт сам кубик', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.click('.mode[data-mode="carry"]');
  // какие рисунки рождались на холсте «над»
  await page.evaluate(() => {
    const s = /** @type {any} */ (window).__stand;
    const over = s.strikes.overlay;
    /** @type {{paint: string, o: any}[]} */
    const born = [];
    const orig = over.items.push.bind(over.items);
    over.items.push = (/** @type {any[]} */ ...xs) => {
      for (const x of xs) born.push({ paint: x.paint, o: { first: x.o.first, s: x.o.s, src: x.o.src } });
      return orig(...xs);
    };
    /** @type {any} */ (window).__born = born;
  });
  const kinds = await page.evaluate(() => /** @type {any} */ (window).__stand.DAMAGE_ORDER);
  for (const k of kinds) {
    await page.click(`.kind[data-kind="${k}"]`);
    // в разгар следа — только светлое
    let dark = 0;
    let drawn = 0;
    for (let t = 0; t < 900; t += 150) {
      await advance(page, 150);
      const ink = await page.evaluate(() => {
        const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
        let n = 0;
        let d = 0;
        for (let i = 0; i < px.length; i += 4) {
          if (px[i + 3] < 64) continue;
          n++;
          if (Math.max(px[i], px[i + 1], px[i + 2]) < 140) d++;
        }
        return { n, d };
      });
      dark += ink.d;
      drawn += ink.n;
    }
    await settle(page);
    const born = await page.evaluate(() => /** @type {any} */ (window).__born.splice(0));
    const lands = born.filter((/** @type {any} */ b) => b.paint.startsWith('land'));
    if (k === 'blunt' || k === 'necro' || k === 'psy' || k === 'rad') {
      assert.equal(lands.length, 0, `${k}: свой след не нужен, эффект самодостаточный`);
    } else {
      const first = lands.filter((/** @type {any} */ b) => b.o.first);
      assert.equal(first.length, 1, `${k}: один полный след от первого удара`);
      for (const r of lands.filter((/** @type {any} */ b) => !b.o.first)) assert.ok(r.o.s < first[0].o.s, `${k}: перекат слабее первого удара`);
      assert.ok(lands.length <= 3, `${k}: перекатов со следом не больше двух`);
    }
    if (k === 'rad') {
      const rays = born.find((/** @type {any} */ b) => b.paint === 'rays');
      assert.ok(rays && rays.o.src === 'dice', 'излучение: вспышка от удара кубика встаёт в точку касания');
    }
    assert.ok(!born.some((/** @type {any} */ b) => b.paint === 'needle' || b.paint === 'streak'), `${k}: игла и росчерк сбоку не прилетают`);
    assert.ok(drawn > 0, `${k}: что-то нарисовано`);
    assert.ok(dark / drawn < 0.01, `${k}: только светлое (тёмных ${dark} из ${drawn})`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});
