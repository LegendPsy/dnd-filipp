// Порядок нижних вкладок как на рабочем столе iPhone (Алексей 2026-12-13): удержание — режим правки
// (вкладки покачиваются), перетащил — соседи раздвинулись, удержал ещё раз — закрепил. Порядок помнит устройство.
// Удержание и нажатия в правке не переключают вкладку и не включают бой; скрытые вкладки стоят на своих местах.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { orderOf, placeVisible } from '../../engine/ui/tab-order.js';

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

test('порядок: новые вкладки на свои места, скрытые не двигаются', () => {
  const ids = ['char', 'talk', 'fight', 'bag', 'summon', 'gear', 'party'];
  assert.deepEqual(orderOf(ids, null), ids);
  assert.deepEqual(orderOf(ids, ['gear', 'char', 'talk', 'fight', 'bag', 'party']), ['gear', 'char', 'talk', 'fight', 'bag', 'summon', 'party']);
  assert.deepEqual(orderOf(ids, ['nope', 'party', 'party']).slice(0, 1), ['char']);
  // «Отыгрыш» лежит на обороте, своей кнопки нет: переставили видимые — он остался второй
  assert.deepEqual(placeVisible(ids, ['fight', 'char', 'bag', 'summon', 'gear', 'party']), ['fight', 'talk', 'char', 'bag', 'summon', 'gear', 'party']);
});

/** Середина вкладки. @param {import('playwright').Page} page @param {string} id */
const at = (page, id) => page.evaluate((id) => {
  const r = /** @type {HTMLElement} */ (document.querySelector(`.tab[data-tab="${id}"]`)).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}, id);
const order = (page) => page.evaluate(() => [...document.querySelectorAll('.tab')].filter((b) => !(/** @type {HTMLElement} */ (b).hidden)).map((b) => /** @type {HTMLElement} */ (b).dataset.tab));
const current = (page) => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.tab.is-on')).dataset.tab);
const editing = (page) => page.evaluate(() => !!document.querySelector('.tabbar.is-edit'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Настоящий палец через CDP (браузер сам шлёт pointer- и touch-события): касание, удержание, ведение, отпускание.
 * @param {import('playwright').CDPSession} cdp @param {{x: number, y: number}} a @param {{hold?: number, to?: {x: number, y: number}, steps?: number}} g
 */
async function finger(cdp, a, g = {}) {
  const pt = (x, y) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(a.x, a.y) });
  if (g.hold) await wait(g.hold);
  let x = a.x, y = a.y;
  if (g.to) {
    const n = g.steps ?? 14;
    for (let i = 1; i <= n; i++) {
      x = a.x + (g.to.x - a.x) * (i / n); y = a.y + (g.to.y - a.y) * (i / n);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x, y) });
      await wait(16);
    }
    await wait(60);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(320);
}

for (const ph of PHONES) {
  test(`порядок вкладок долгим нажатием: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    await waitReady(page);
    const cdp = await ctx.newCDPSession(page);
    const start = await order(page);
    assert.equal(start[0], 'char');

    // короткое касание по-прежнему открывает вкладку
    await finger(cdp, await at(page, 'bag'));
    assert.equal(await current(page), 'bag');
    assert.equal(await editing(page), false);

    // удержание: режим правки, вкладка не сменилась, плитки качаются
    await finger(cdp, await at(page, 'party'), { hold: 650 });
    assert.equal(await editing(page), true, 'удержание включает правку');
    assert.equal(await current(page), 'bag', 'удержание не переключает вкладку');
    const wig = await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.tab'))).animationName);
    assert.equal(wig, 'tab-wiggle');

    // в правке касание не переключает вкладку
    await finger(cdp, await at(page, 'char'));
    assert.equal(await current(page), 'bag');
    assert.equal(await editing(page), true);

    // тащим «Партию» на первое место: соседи раздвинулись, шторки не открылись
    await finger(cdp, await at(page, 'party'), { to: await at(page, 'char') });
    await wait(100);
    const after1 = await order(page);
    assert.equal(after1[0], 'party', `«Партия» первая: ${after1}`);
    assert.deepEqual(after1.filter((x) => x !== 'party'), start.filter((x) => x !== 'party'), 'остальные сдвинулись по порядку');
    assert.equal(await page.locator('.side.is-open, .is-open.side-layer').count(), 0, 'левая шторка не открылась');
    const inline = await page.evaluate(() => [...document.querySelectorAll('.tab')].map((b) => /** @type {HTMLElement} */ (b).style.translate).join(''));
    assert.equal(inline, '', 'после укладки сдвигов не осталось');

    // ещё одно удержание закрепляет; удержание «Боя» на «Бое» бой не включает
    await finger(cdp, await at(page, 'bag'), { hold: 650 });
    assert.equal(await editing(page), false, 'повторное удержание закрепляет');
    await finger(cdp, await at(page, 'fight'));
    assert.equal(await current(page), 'fight');
    await finger(cdp, await at(page, 'fight'), { hold: 650 });
    assert.equal(await page.locator('.tab.is-war').count(), 0, 'удержание «Боя» не начинает бой');
    await finger(cdp, await at(page, 'fight'), { hold: 650 }); // закрепить
    assert.equal(await editing(page), false);

    // после перезагрузки порядок на месте
    await page.reload();
    await waitReady(page);
    assert.equal((await order(page))[0], 'party', 'порядок помнит устройство');

    // касание мимо вкладок закрепляет
    await finger(cdp, await at(page, 'party'), { hold: 650 });
    assert.equal(await editing(page), true);
    await finger(cdp, { x: 40, y: 200 });
    assert.equal(await editing(page), false, 'касание мимо закрепляет');

    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
