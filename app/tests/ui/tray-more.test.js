// «Можно ещё к этому броску» в лотке (Алексей 2026-12-19): усиления после броска предлагаются, пока лоток открыт —
// итог пересчитывается на поле лотка, варианты в зоне под ним; лоток закрыли — бросок окончательный, в шторке под
// броском больше ничего не предлагается. Изобретатель 20 (art20): Проблеск гениальности (+5 числом, кубик не
// бросается) и Везунчик (ещё к20 — новый кубик бросает палец).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { ART20 } from '../../samples/art20.js';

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

/** Бросить кубики в лотке нажатием и дождаться, пока лягут к строкам. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
}

const total = async (/** @type {import('playwright').Page} */ page) => Number((await page.locator('.tray-sum-v').first().innerText()).trim());

test('лоток: «Можно ещё» — Проблеск +5 пересчитывает итог в лотке, Везунчик бросает новый к20; после закрытия ничего', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  // изобретатель 20 с Вдохновением барда от союзника (кость «потрачу сам»)
  const r = apply(structuredClone(ART20), { t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }, makeRules(rules2014()));
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, r.hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  await openSide(page);
  await page.locator('.side-r[data-k*="nature"]').first().click();
  await page.locator('.tray-layer.is-open').waitFor();
  // пока кубик не брошен, в шторке под броском ничего не предлагается: всё это — в лотке
  assert.equal(await page.locator('.side-layer .rr-go').count(), 0, 'под броском в шторке пусто');
  await throwDice(page);
  const more = page.locator('.tray-zone .tb-more');
  await more.waitFor();
  const names = await more.locator('.ft-card-nm').allInnerTexts();
  assert.ok(names.some((n) => /Проблеск|Вспышка/.test(n)), names.join(', '));
  assert.ok(names.some((n) => /Везунчик/.test(n)), names.join(', '));
  assert.ok(names.some((n) => /Вдохновение барда/.test(n)), names.join(', '));
  await page.screenshot({ path: join(OUT_DIR, 'tray-more-1.png') });
  const t0 = await total(page);
  // Проблеск: нажатие — описание и «Применить»; итог в лотке +5, кубики лежат, лоток открыт
  await more.locator('.tb-more-i', { hasText: /Проблеск|Вспышка/ }).click();
  await page.locator('.tray-zone .tb-apply').click();
  await page.waitForFunction((v) => Number(document.querySelector('.tray-sum-v')?.textContent) === v + 5, t0, { timeout: 4000 });
  assert.ok(await page.locator('.tray-layer.is-open').isVisible(), 'лоток не закрылся');
  // к тому же броску второй раз не предлагается
  assert.equal(await page.locator('.tray-zone .tb-more-i', { hasText: /Проблеск|Вспышка/ }).count(), 0, 'Проблеск уже применён');
  await page.screenshot({ path: join(OUT_DIR, 'tray-more-2.png') });
  // Вдохновение барда (кость «потрачу сам», наложено на героя): кость к8 в руке, палец бросает, итог растёт
  const t1 = await total(page);
  await page.locator('.tray-zone .tb-more-i', { hasText: 'Вдохновение барда' }).click();
  await page.locator('.tray-zone .tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand' && d.sides === 8), null, { timeout: 8000 });
  await throwDice(page);
  const t1b = await total(page);
  assert.ok(t1b > t1, `кость барда прибавилась: ${t1b} > ${t1}`);
  assert.equal(await page.locator('.tray-zone .tb-more-i', { hasText: 'Вдохновение барда' }).count(), 0, 'вдохновение потрачено');
  // Везунчик: новый к20 в руке, палец бросает, итог — лучший
  const lucky = page.locator('.tray-zone .tb-more-i', { hasText: 'Везунчик' });
  await lucky.click();
  await page.locator('.tray-zone .tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  const held = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length);
  assert.equal(held, 1, 'в руке один новый к20');
  await throwDice(page);
  const d = await page.locator('.tray-sum-d').first().innerText();
  assert.match(d.replace(/\u00a0/g, ' '), /^к20: \d+ \(\d+ не в счёт\)/, d);
  const t2 = await total(page);
  assert.ok(t2 >= t1b, `лучший к20: ${t2} ≥ ${t1b}`);
  await page.screenshot({ path: join(OUT_DIR, 'tray-more-3.png') });
  // закрыли: число в шторке — итог лотка, под броском ничего не предлагается
  await page.locator('.tray-foot-b[data-st="close"]').click();
  await page.waitForFunction(() => document.querySelector('.tray-layer')?.hasAttribute('hidden'), null, { timeout: 4000 });
  assert.equal(Number((await page.locator('.side-out-v').first().innerText()).trim()), t2, 'в шторке то же число');
  assert.equal(await page.locator('.side-layer .rr-go, .side-layer .rr-portent').count(), 0, 'после лотка ничего не предлагается');
  await page.screenshot({ path: join(OUT_DIR, 'tray-more-4.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
