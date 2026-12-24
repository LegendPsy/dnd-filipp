// ВДОХНОВЕНИЕ-ПЕРЕБРОС В ОКНЕ БРОСКА (Алексей 2026-12-24: «вдохновение даёт переброс одного любого кубика без возможности
// выбрать между ними»). Раньше окно только называло его («После броска можно»), а кнопки не было. Правило мастера включено:
//  — к20 на стекле: пункт «Вдохновение», новое число берётся, вдохновение ушло, второй раз не предлагается;
//  — урон: любой один кубик пальцем, остальные прежние, «Всего» сходится, Усиленное заклинание после этого можно.
// По книге 2014 (правило выключено) этих пунктов после броска нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/** Чародей с Палящим лучом и вдохновением. @param {boolean} any правило мастера «вдохновение перебрасывает» */
async function open(any) {
  const hero = /** @type {any} */ (structuredClone(SORC5));
  for (const lv of hero.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['twinned', 'empowered'];
  hero.house.rules.insp_any = any;
  hero.state = { ...hero.state, insp: 1 };
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    /** @type {any} */ (globalThis).RAYS_TOGETHER = true;
    // к20 без 1 и 20, числа подряд разные
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  /** Нажать и дождаться, пока кубики лягут. @param {() => Promise<any>} act */
  const rolls = async (act) => {
    const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
    await act();
    await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
  };
  const state = () => page.evaluate(() => { const h = /** @type {any} */ (window).APP_SHEET.journal.hero; return { insp: h.state.insp || 0, log: h.log, sp: h.state.res?.['sorcery-points'] ?? 0 }; });
  const insp = page.locator('.r2-zone .tb-item[data-key^="insp"]');
  const cast = async (/** @type {string} */ id, /** @type {number} */ lvl) => {
    await page.locator(`.ft-fields .ft-card[data-atk="${id}"]`).click();
    await page.locator('.drawer .ft-flow .use-btn').click();
    await rolls(() => page.locator(`.slot-tile[data-lvl="${lvl}"]`).click());
  };
  return { ctx, page, errors, rolls, state, insp, cast };
}

test('к20 луча: перебросить можно, берётся новое число, второй раз нельзя', async () => {
  const { ctx, page, errors, rolls, state, insp, cast } = await open(true);
  await cast('scorching-ray', 2);
  assert.equal(await insp.count(), 0, 'пока луч не выбран, пунктов нет');
  await page.locator('.r2-row .r2-row-t').nth(1).click();
  assert.equal(await insp.count(), 1, 'у второго луча свой пункт');
  const was = (await state()).log.filter((/** @type {any} */ e) => e.kind === 'attack').slice(-3);
  await insp.click();
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  const s = await state();
  const now = s.log.filter((/** @type {any} */ e) => e.kind === 'attack').slice(-3);
  assert.deepEqual(now.map((/** @type {any} */ e) => e.dice[0].was), [undefined, was[1].nat, undefined], 'переброшен только второй луч');
  assert.equal(now[1].nat, now[1].dice[0].v, 'в счёт новое число');
  assert.equal(s.insp, 0, 'вдохновение ушло');
  for (const k of [0, 1, 2]) {
    await page.locator('.r2-row .r2-row-t').nth(k).click();
    assert.equal(await insp.count(), 0, 'второй раз не предлагается');
    await page.locator('.r2-row .r2-row-t').nth(k).click();
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('урон: один любой кубик, остальные прежние; Усиленное заклинание после этого можно; «Отменить» его не возвращает вдохновение', async () => {
  const { ctx, page, errors, rolls, state, insp, cast } = await open(true);
  await cast('scorching-ray', 2);
  await rolls(async () => {
    await page.locator('.r2-foot .r2-btn', { hasText: 'Попали все' }).click();
    await page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click();
  });
  await page.locator('.r2-die').nth(5).waitFor();
  const dice = async () => (await state()).log.filter((/** @type {any} */ e) => e.kind === 'dmg').slice(-3).flatMap((/** @type {any} */ e) => e.dice.map((/** @type {any} */ d) => d.v));
  const total = async () => Number(await page.locator('.r2-line .r2-total').innerText());
  const sum = (/** @type {number[]} */ l) => l.reduce((a, b) => a + b, 0);
  const was = await dice();
  await insp.click();
  await page.locator('.r2-die[data-n="3"]').click();
  await page.locator('.r2-die[data-n="2"]').click();
  assert.equal(await page.locator('.r2-zone .tb-apply').innerText(), 'Перебросить 1 кубик', 'только один кубик');
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  const one = await dice();
  assert.deepEqual(one.filter((/** @type {number} */ _, /** @type {number} */ i) => i !== 2), was.filter((/** @type {number} */ _, /** @type {number} */ i) => i !== 2), 'остальные кубики прежние');
  assert.notEqual(one[2], was[2], 'выбранный брошен заново');
  assert.equal(await total(), sum(one));
  assert.equal((await state()).insp, 0);
  assert.equal(await insp.count(), 0);
  // Усиленное заклинание к тому же урону
  const sp = (await state()).sp;
  await page.locator('.r2-die').nth(5).waitFor();
  await page.locator('.r2-zone .tb-item', { hasText: 'Усиленное' }).click();
  await page.locator('.r2-die[data-n="0"]').click();
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  const two = await dice();
  assert.deepEqual(two.slice(1), one.slice(1), 'кубик вдохновения и остальные на месте');
  assert.equal(await total(), sum(two));
  assert.equal((await state()).sp - sp, 1);
  await page.locator('.r2-zone .tb-item', { hasText: 'Усиленное' }).click();
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  assert.deepEqual(await dice(), one, 'отменили Усиленное: остаётся число после вдохновения');
  assert.equal((await state()).insp, 0);
  // «Отменить всё»: вдохновение вернулось, и на столе снова прежний кубик, а не удачный новый
  await page.locator('.r2-foot button', { hasText: 'Отменить всё' }).click();
  await page.locator('.r2-layer').waitFor({ state: 'hidden' });
  assert.equal((await state()).insp, 1);
  await page.waitForTimeout(500);
  if (await page.locator('.drawer-close').isVisible()) { await page.locator('.drawer-close').click(); await page.waitForTimeout(400); }
  await cast('scorching-ray', 2);
  await rolls(async () => {
    await page.locator('.r2-foot .r2-btn', { hasText: 'Попали все' }).click();
    await page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click();
  });
  assert.deepEqual(await dice(), was, 'кубики те же, что до вдохновения');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('по книге 2014 (правило выключено): после броска вдохновения нет ни у к20, ни у урона', async () => {
  const { ctx, page, errors, rolls, insp, cast } = await open(false);
  await cast('scorching-ray', 2);
  await page.locator('.r2-row .r2-row-t').first().click();
  assert.equal(await page.locator('.r2-zone .tb-item[data-key^="insp:"]').count(), 0);
  await rolls(async () => {
    await page.locator('.r2-foot .r2-btn', { hasText: 'Попали все' }).click();
    await page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click();
  });
  assert.equal(await insp.count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Снаряд хаоса: переброшенная к8 меняет и вид урона, и сумму', async () => {
  const { ctx, page, errors, rolls, state, insp, cast } = await open(true);
  await cast('chaos-bolt', 1);
  await rolls(() => page.locator('.r2-foot .r2-btn', { hasText: 'Попал' }).click());
  const last = async () => (await state()).log.filter((/** @type {any} */ e) => e.kind === 'dmg' && e.of === 'chaos-bolt');
  const kinds = () => page.locator('.r2-dock .ft-note', { hasText: 'Вид урона решили' }).innerText();
  const [was, k0] = [await last(), await kinds()];
  await insp.click();
  await page.locator('.r2-die[data-n="1"]').click();
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  const now = await last();
  assert.equal(now.length, was.length, 'второго урона не появилось');
  const flat = (/** @type {any[]} */ l) => l.flatMap((e) => e.dice.map((/** @type {any} */ d) => d.v));
  assert.deepEqual([flat(now)[0], flat(now)[2]], [flat(was)[0], flat(was)[2]], 'остальные кости прежние');
  assert.notEqual(flat(now)[1], flat(was)[1]);
  assert.notEqual(await kinds(), k0, 'вид урона решён по новой к8');
  assert.equal((await state()).insp, 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
