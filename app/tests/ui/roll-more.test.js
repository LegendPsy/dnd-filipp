// «Можно ещё к этому броску» в окне (Алексей 2026-12-19): усиления после броска предлагаются, пока окно открыт —
// итог пересчитывается в окне броска, варианты в зоне под ним; окно закрыли — бросок окончательный, в шторке под
// броском больше ничего не предлагается. Изобретатель 20 (art20): Проблеск гениальности (+5 числом, кубик не
// бросается) и Везунчик (ещё к20 — новый кубик бросает палец).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { throwDice, rollGone } from '../helpers/roll.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { ART20 } from '../../samples/art20.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Открыть левую шторку бросков. @param {import('playwright').Page} page */
async function openSide(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
}


const total = async (/** @type {import('playwright').Page} */ page) => Number((await page.locator('.r2-v').first().innerText()).trim());

test('окно броска: «Можно ещё» — Проблеск +5 пересчитывает итог в окне, Везунчик бросает новый к20; после закрытия ничего', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  // изобретатель 20 с Вдохновением барда от союзника (кость «потрачу сам»)
  const r = apply(structuredClone(ART20), { t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }, makeRules(rules2014()));
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, r.hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  await openSide(page);
  await page.locator('.side-r[data-k*="nature"]').first().click();
  await page.locator('.r2-layer.is-open').waitFor();
  // пока кубик не брошен, в шторке под броском ничего не предлагается: всё это — в окне
  assert.equal(await page.locator('.side-layer .rr-go').count(), 0, 'под броском в шторке пусто');
  await throwDice(page);
  const more = page.locator('.r2-zone');
  await more.locator('.tb-more-i').first().waitFor();
  const names = await more.locator('.tb-list .ft-card-nm').allInnerTexts();
  assert.ok(names.some((n) => /Проблеск|Вспышка/.test(n)), names.join(', '));
  assert.ok(names.some((n) => /Везунчик/.test(n)), names.join(', '));
  assert.ok(names.some((n) => /Вдохновение барда/.test(n)), names.join(', '));
  await page.screenshot({ path: join(OUT_DIR, 'roll-more-1.png') });
  const t0 = await total(page);
  // Проблеск: нажатие — описание и «Применить»; итог в окне +5, кубики лежат, окно открыт
  await more.locator('.tb-item', { hasText: /Проблеск|Вспышка/ }).click();
  await page.locator('.r2-zone .tb-apply').click();
  await page.waitForFunction((v) => Number(document.querySelector('.r2-v')?.textContent) === v + 5, t0, { timeout: 4000 });
  assert.ok(await page.locator('.r2-layer.is-open').isVisible(), 'окно не закрылся');
  // к тому же броску второй раз не предлагается
  assert.equal(await page.locator('.r2-zone .tb-item', { hasText: /Проблеск|Вспышка/ }).count(), 0, 'Проблеск уже применён');
  await page.screenshot({ path: join(OUT_DIR, 'roll-more-2.png') });
  // Вдохновение барда (кость «потрачу сам», наложено на героя): кость к8 в руке, палец бросает, итог растёт
  const t1 = await total(page);
  await page.locator('.r2-zone .tb-item', { hasText: 'Вдохновение барда' }).click();
  await page.locator('.r2-zone .tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand' && d.sides === 8), null, { timeout: 8000 });
  await throwDice(page);
  const t1b = await total(page);
  assert.ok(t1b > t1, `кость барда прибавилась: ${t1b} > ${t1}`);
  assert.equal(await page.locator('.r2-zone .tb-item', { hasText: 'Вдохновение барда' }).count(), 0, 'вдохновение потрачено');
  // Везунчик: новый к20 в руке, палец бросает, итог — лучший
  const lucky = page.locator('.r2-zone .tb-item', { hasText: 'Везунчик' });
  await lucky.click();
  await page.locator('.r2-zone .tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  const held = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length);
  assert.equal(held, 1, 'в руке один новый к20');
  await throwDice(page);
  const d = await page.locator('.r2-sum-d').first().innerText();
  assert.match(d.replace(/\u00a0/g, ' '), /^к20: \d+ и \d+ · Везунчик, в счёт \d+/, d);
  const t2 = await total(page);
  assert.ok(t2 >= t1b, `лучший к20: ${t2} ≥ ${t1b}`);
  await page.screenshot({ path: join(OUT_DIR, 'roll-more-3.png') });
  // закрыли: число в шторке — итог окна, под броском ничего не предлагается
  await page.locator('.r2-done').click();
  await rollGone(page);
  assert.equal(Number((await page.locator('.side-out .tot-v').first().innerText()).trim()), t2, 'в шторке то же число');
  assert.equal(await page.locator('.side-layer .rr-go').count(), 0, 'после окна ничего не предлагается');
  await page.screenshot({ path: join(OUT_DIR, 'roll-more-4.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Алексей 2026-12-24 (снимок «Палящего луча»): три одинаковых «Везунчика после броска» и ещё один «заранее» — не понять,
// какой к какому лучу. Теперь лучи, брошенные вместе, показывают умения только того луча, которого коснулись.
test('окно броска: Везунчик к трём лучам — виден у выбранного луча; очко к одному лучу второй раз не предлагается', async () => {
  const h = /** @type {any} */ (structuredClone(SORC5));
  h.build.lv[3].picks.asi = { feat: 'lucky' };
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await ctx.addInitScript((x) => {
    const w = /** @type {any} */ (globalThis);
    w.APP_STAND_HERO = x;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 5 + (k++ % 9);
      return a;
    };
  }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.locator('.drawer .r3-all').click();
  const lucky = page.locator('.r2-zone .tb-item', { hasText: 'Везунчик' });
  const ray = (/** @type {number} */ i) => page.locator('.r2-row .r2-row-t').nth(i).click();
  await page.locator('.r2-dock button', { hasText: 'Попали все' }).waitFor({ timeout: 30000 });
  assert.equal(await lucky.count(), 1, 'карточка про первый луч: умение его');
  await ray(1);
  assert.equal(await lucky.count(), 1);
  assert.match(await page.locator('.r2-zone .ray-say').innerText(), /^Луч 2: назовите мастеру\s*\d+$/);
  await lucky.click();
  await page.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.res?.['luck-points'] === 1);
  await page.waitForFunction(() => !/** @type {any} */ (globalThis).APP_TRAY.busy && document.querySelector('.r2-res.is-shown'), null, { timeout: 30000 });
  await page.waitForTimeout(500);
  for (const [k, left] of [[0, 1], [1, 0], [2, 1]]) {
    await ray(k);
    assert.equal(await lucky.count(), left, `луч ${k + 1}`);
  }
  assert.deepEqual(errors, []);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await ctx.close();
});

test('окно броска: на к20 атаки единица — Везунчик всё равно предлагается, после него снова спрашивают «попал / мимо»', async () => {
  const h = /** @type {any} */ (structuredClone(SORC5));
  h.build.lv[3].picks.asi = { feat: 'lucky' };
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await ctx.addInitScript((x) => {
    const w = /** @type {any} */ (globalThis);
    w.APP_STAND_HERO = x;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      // единица лежит на первом кубике, который бросили по-настоящему (карточка до броска спрашивает у ядра, что полетит)
      a[0] = w.ONE ? 0 : 14;
      return a;
    };
  }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk]:not([data-atk="scorching-ray"])').first().click();
  await page.locator('.drawer .r3-go').waitFor();
  await page.evaluate(() => { /** @type {any} */ (globalThis).ONE = true; });
  await page.locator('.drawer .r3-go').click();
  const lucky = page.locator('.r2-zone .tb-item', { hasText: 'Везунчик' });
  await lucky.first().waitFor({ timeout: 30000 });
  const say = (/** @type {string} */ t) => page.locator('button:visible', { hasText: new RegExp(`^${t}$`) });
  // кубик лёг: ответить «Мимо» можно и без удачи
  await say('Мимо').first().waitFor({ timeout: 30000 });
  assert.equal(await say('Попал').count(), 0, 'единица — не попадание');
  await page.evaluate(() => { /** @type {any} */ (globalThis).ONE = false; });
  if (process.env.SHOT1) await page.screenshot({ path: process.env.SHOT1 });
  await lucky.first().click();
  await page.locator('.tb-apply').click();
  await say('Попал').first().waitFor({ timeout: 30000 });
  assert.deepEqual(errors, []);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await ctx.close();
});
