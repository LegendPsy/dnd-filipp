// Шторки послушны пальцу (Алексей 2026-12-13): медленно ведёшь — шторка едет за пальцем (закрытая выглядывает
// из-за края, открытая отъезжает), отпустил — возвращается, как была. Открывается и закрывается только свайпом:
// быстрым броском или протянув дальше середины. Вверх-вниз — прокрутка, шторки не трогает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/**
 * Палец по-настоящему: касание, шаги движения с паузами, отпускание. На полпути (hold) снимает,
 * где стоит шторка. @param {import('playwright').Page} page
 * @param {{x0: number, x1: number, y0?: number, y1?: number, ms: number, steps?: number, sel?: string, holdEnd?: number}} g
 */
const finger = (page, g) => page.evaluate(async (g) => {
  const y0 = g.y0 ?? 400, y1 = g.y1 ?? y0, steps = g.steps ?? 12;
  const t = /** @type {Element} */ (document.elementFromPoint(g.x0, y0));
  const at = (/** @type {number} */ x, /** @type {number} */ y) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  const wait = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [at(g.x0, y0)], changedTouches: [at(g.x0, y0)] }));
  let x = g.x0, y = y0;
  for (let i = 1; i <= steps; i++) {
    await wait(g.ms / steps);
    x = g.x0 + (g.x1 - g.x0) * (i / steps); y = y0 + (y1 - y0) * (i / steps);
    t.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [at(x, y)], changedTouches: [at(x, y)] }));
  }
  const sel = g.sel || '.side';
  const p = document.querySelector(sel);
  const hold = p ? { x: p.getBoundingClientRect().x, w: p.getBoundingClientRect().width, shown: !p.closest('[hidden]') } : null;
  if (g.holdEnd) await wait(g.holdEnd);
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [at(x, y)] }));
  return hold;
}, g);

const isOpen = (/** @type {import('playwright').Page} */ page, /** @type {string} */ layer) => page.locator(`${layer}.is-open`).count().then((n) => n > 0);
/** Шторка стоит на месте и без следов пальца. @param {import('playwright').Page} page @param {string} sel */
const rest = (page, sel) => page.evaluate((sel) => {
  const p = /** @type {HTMLElement} */ (document.querySelector(sel));
  return { inline: p.style.transform + p.style.transition, hidden: !!p.closest('[hidden]'), x: Math.round(p.getBoundingClientRect().x) };
}, sel);

for (const ph of PHONES) {
  test(`шторки за пальцем: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    const W = ph.options.viewport?.width ?? 375;

    // вверх-вниз — прокрутка: ничего не выглядывает
    let h = await finger(page, { x0: 150, x1: 165, y0: 520, y1: 260, ms: 300 });
    assert.ok(!h?.shown, 'левая не выглядывает при прокрутке');
    await page.waitForTimeout(450);

    // медленно вправо на 90: левая выглядывает ровно на ход пальца, отпустил — уходит обратно
    h = await finger(page, { x0: 30, x1: 120, ms: 700, holdEnd: 120 });
    assert.ok(h?.shown, 'левая выглядывает');
    const out = (h?.x ?? 0) + (h?.w ?? 0);
    assert.ok(out > 60 && out < 110, `край левой шторки идёт за пальцем: ${out}`);
    await page.waitForTimeout(500);
    assert.equal(await isOpen(page, '.side-layer'), false, 'без свайпа не открылась');
    assert.equal((await rest(page, '.side')).hidden, true, 'ушла обратно за край');

    // медленно влево: правая выглядывает и уходит
    h = await finger(page, { x0: W - 30, x1: W - 120, ms: 700, sel: '.mg2', holdEnd: 120 });
    assert.ok(h?.shown && (h.x < W - 60), 'правая выглядывает');
    await page.waitForTimeout(500);
    assert.equal(await isOpen(page, '.mg-layer'), false);
    assert.equal((await rest(page, '.mg2')).hidden, true);

    // бросок вправо — открылась
    await finger(page, { x0: 30, x1: 170, ms: 70, steps: 5 });
    await page.waitForTimeout(450);
    assert.equal(await isOpen(page, '.side-layer'), true, 'бросок открывает');
    let r = await rest(page, '.side');
    assert.equal(r.inline, '', 'следов пальца на шторке не осталось');
    assert.equal(r.x, 0);

    // открытую медленно влево — отъезжает и возвращается
    h = await finger(page, { x0: 260, x1: 170, ms: 700, holdEnd: 120 });
    assert.ok((h?.x ?? 0) < -60, `открытая отъезжает за пальцем: ${h?.x}`);
    await page.waitForTimeout(500);
    assert.equal(await isOpen(page, '.side-layer'), true, 'вернулась открытой');
    assert.equal((await rest(page, '.side')).x, 0);

    // тянут дальше открытого — упирается, далеко не уходит
    h = await finger(page, { x0: 100, x1: 260, ms: 600 });
    assert.ok((h?.x ?? 99) > 0 && (h?.x ?? 99) <= 34, `упор: ${h?.x}`);
    await page.waitForTimeout(500);
    assert.equal((await rest(page, '.side')).x, 0);

    // медленно, но дальше середины — это тоже свайп: закрылась
    await finger(page, { x0: W - 20, x1: 20, ms: 900, steps: 20, holdEnd: 120 });
    await page.waitForTimeout(450);
    assert.equal(await isOpen(page, '.side-layer'), false, 'протянул до конца — закрылась');

    // бросок влево — правая открылась, бросок вправо — закрылась
    await finger(page, { x0: W - 30, x1: W - 170, ms: 70, steps: 5 });
    await page.waitForTimeout(450);
    assert.equal(await isOpen(page, '.mg-layer'), true);
    await finger(page, { x0: 120, x1: 260, ms: 70, steps: 5, sel: '.mg2' });
    await page.waitForTimeout(450);
    assert.equal(await isOpen(page, '.mg-layer'), false);
    assert.equal((await rest(page, '.mg2')).inline, '');

    // десятый раз так же, как первый: серия выглядываний ничего не залипает
    for (let i = 0; i < 6; i++) await finger(page, { x0: 30, x1: 110, ms: 160, steps: 6, holdEnd: 60 });
    await page.waitForTimeout(500);
    assert.equal(await isOpen(page, '.side-layer'), false);
    assert.equal((await rest(page, '.side')).hidden, true);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
