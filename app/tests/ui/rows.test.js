// Ровные ряды (Алексей 2026-12-14): поле «Цена, зм» и кнопка «Записать цену» стояли неровно, кнопка ниже поля.
// Общее правило — класс .ctl-row (engine/ui/windows.css): детали ряда одной высоты и на одной линии.
// Проверка обходит вкладки и шторки на четырёх телефонах и падает, если в любом ряду кнопки или поля разъехались.
// Новый экран с рядом кнопок — добавьте его в SCENES.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { badRows } from '../helpers/rows.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/** @typedef {(page: import('playwright').Page, w: number) => Promise<void>} Step */
/** Что открыть: адрес стенда и шаги. @type {[string, string, Step?][]} */
const SCENES = [
  ...['char', 'talk', 'fight', 'bag', 'gear', 'party'].map((t) => /** @type {[string, string]} */ ([`вкладка ${t}`, `tab=${t}`])),
  ...['char', 'fight', 'bag', 'gear'].map((t) => /** @type {[string, string]} */ ([`друидка, вкладка ${t}`, `hero=druid&tab=${t}`])),
  ['шторка вещи: цена и продажа', 'tab=bag', async (page) => {
    await page.click('.bg-it >> text=Арбалетные болты');
    await page.locator('.bg-price').waitFor();
  }],
  ['вещь без цены по книге', 'tab=bag', async (page) => {
    await page.click('.bg-it >> text=Мешочек с компонентами');
    await page.locator('.bg-price').waitFor();
  }],
  ['одна закреплённая плитка и «+»', 'tab=fight', async (page) => {
    await page.locator('.pin-add, .ft-pin-add').first().click();
    await page.locator('.pins-pick .ft-chip').first().click();
    await page.click('.drawer-close');
    await page.locator('.ft-pins .pin:not(.pin-add)').first().waitFor();
  }],
  ['правая шторка', 'tab=fight', async (page, w) => {
    await swipe(page, w - 40, w - 260);
    await page.locator('.mg-layer.is-open').waitFor();
    await page.waitForTimeout(350);
  }],
  ['левая шторка', 'tab=talk', async (page) => {
    await swipe(page, 40, 260);
    await page.waitForTimeout(400);
  }],
];

for (const ph of PHONES) {
  test(`ровные ряды кнопок и полей: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    const w = ph.options.viewport?.width || 360;
    /** @type {string[]} */
    const fails = [];
    for (const [name, q, step] of SCENES) {
      await page.goto(server.appUrl + 'stand/sheet/?' + q);
      assert.equal(await waitReady(page), '1');
      await page.waitForTimeout(150);
      if (step) await step(page, w);
      for (const b of await badRows(page)) fails.push(`${name}: ряд «${b.parent}» разъехался (верх ${b.dt}, низ ${b.db}): ${b.kids.join(' | ')}`);
    }
    assert.deepEqual(fails, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('проверка рядов ловит кнопку, съехавшую ниже поля', async () => {
  const page = await browser.newPage();
  await page.setContent(`<div style="display:grid;grid-template-columns:1fr auto;gap:8px">
    <input placeholder="Цена" style="height:44px"><button style="height:44px;margin-top:8px">Записать</button></div>
    <div class="ctl" style="display:flex;gap:8px"><input style="height:44px"><button style="height:44px">Ровно</button></div>`);
  const bad = await badRows(page);
  assert.equal(bad.length, 1, 'один неровный ряд');
  assert.ok(bad[0].dt >= 4);
  await page.close();
});

test('ряд с классом ctl-row ровный, даже если у кнопки свой отступ', async () => {
  const server2 = server;
  const page = await browser.newPage();
  await page.goto(server2.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  await page.evaluate(() => {
    const row = document.createElement('div');
    row.className = 'ctl-row';
    row.innerHTML = '<input class="bg-find" placeholder="Цена, зм"><button class="go go-soft">Записать цену</button>';
    document.querySelector('.sheet-pane')?.prepend(row);
  });
  assert.deepEqual(await badRows(page), []);
  await page.close();
});
