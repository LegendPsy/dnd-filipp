// РЫВКИ НА АЙФОНЕ ловятся здесь, а не на телефоне Алексея (2026-12-29: «надо и наши эмуляторы усовершенствовать, чтобы они могли такое проверять»).
// Браузер проверок рывков сам не показывает, поэтому меряем, сколько рисунок просит у телефона за кадр (почему так: tests/helpers/fx-cost.js).
// Здесь рисунки окна броска и подготовка заранее; сцены листа так же проверяет playAll (tests/helpers/live.js) в каждом live*.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { heavy } from '../helpers/fx-cost.js';
import { rollsPage } from '../helpers/fx-rolls.js';
import { openAt, unready } from '../helpers/live.js';
import { LOOKS } from '../../engine/ui/live/looks-of.js';
import { looks } from '../../tools/fx-looks.js';
import { looksFor, wordsOf } from '../../engine/ui/live/prepare.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Сколько браузеров играют рисунки рядом: у каждого своя рисовалка, поэтому втроём почти втрое быстрее. */
const N = 3;
test('окно броска: ни один рисунок не просит у айфона больше, чем он успевает за кадр', async () => {
  /** @type {string[]} */ const bad = [];
  await Promise.all(Array.from({ length: N }, async (_, k) => {
    const own = await launch(), { page, names, play } = await rollsPage(own, server, waitReady);
    await page.evaluate(() => { /** @type {any} */ (window).FX_COST.count = true; });
    assert.ok(names.length > 500, `рисунков ${names.length}`);
    for (const n of names.filter((_x, i) => i % N === k)) {
      const r = await play(n);
      bad.push(...heavy(r.frames).map((x) => `${n}: ${x}`), ...r.bad.map((x) => `${n}: ${x}`), ...unready(r.cold, LOOKS.map((x) => x[0])).map((x) => `${n}: рисунок видеокарты не готовят заранее (tools/fx-looks.js): ${x}`));
    }
    await own.close();
  }));
  assert.deepEqual(bad, []);
});

test('каждый рисунок видеокарты кому-то готовят заранее', async () => {
  const have = new Set(LOOKS.map((x) => x[0]));
  assert.deepEqual((await looks()).filter((x) => !have.has(x[2])).map(([f, k]) => `${f}: ${k}`), []);
});

test('лист открыт: всё нужное герою собирается само, по короткому шагу', async () => {
  const { ctx, page, errors } = await openAt(browser, server, ART20, 'fight', {}, () => {
    const w = /** @type {any} */ (window), G = WebGLRenderingContext.prototype, src = G.shaderSource;
    w.MADE = [];
    G.shaderSource = function (x, t) { w.MADE.push(t); return src.call(this, x, t); };
  });
  const want = await page.evaluate(async () => {
    const { looksFor, wordsOf } = await import(new URL('../../engine/ui/live/prepare.js', location.href).href), c = /** @type {any} */ (window).APP_SHEET.ctx;
    return looksFor(wordsOf(c.hero, c.sheet));
  });
  assert.ok(want.length > 0, 'герою ничего не готовят');
  const most = looksFor(wordsOf(WIZ20)).length;
  assert.ok(most < 120, `магу 20 уровня готовят ${most} рисунков: столько телефон не удержит`);
  await page.waitForFunction((list) => list.every((/** @type {string} */ s) => /** @type {any} */ (window).MADE.some((/** @type {string} */ t) => t.includes(s))), want, { timeout: 30000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});
