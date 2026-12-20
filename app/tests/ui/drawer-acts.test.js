// Полоса действий шторки (Алексей 2026-12-19: «неудобно, что кнопка „Использовать“ в самом низу скролла, лучше чтобы
// она всегда была сверху вне зависимости от скролла, и тогда её можно делать не такой большой»).
// Кнопки использования стоят под названием (drawer.js actsOf), текст листается под ними, а полоса стоит на месте.
// Проверяется на всех четырёх телефонах: умение (Ярость), заклинание (ячейки), атака оружием, вещь в сумке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** [герой стенда, вкладка, на что нажать, какая кнопка должна стоять сверху] */
const CASES = /** @type {[string, string, string, string][]} */ ([
  // одна кнопка использования на всё приложение (Алексей 2026-12-20): .use-btn, круги — во всплывающем окошке
  ['berserk', 'fight', 'Ярость', '.use-btn'],
  ['', 'fight', 'Снаряд хаоса', '.tk-cast > .use-btn'],
  ['hoard', 'fight', 'Посох силы', '.use-btn'],
  ['hoard', 'bag', 'Зелье лечения', '.use-btn'],
]);

for (const ph of PHONES) {
  test(`кнопки действия сверху под названием и не уезжают с текстом: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    for (const [hero, tab, name, sel] of CASES) {
      await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
      await waitReady(page);
      const b = page.locator('button, [role=button]', { hasText: name }).first();
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForSelector('.drawer.is-in .drawer-acts');
      await page.waitForTimeout(400);
      const r = await page.evaluate((sel) => {
        const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
        const bar = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-acts'));
        const body = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-body'));
        const go = /** @type {HTMLElement|null} */ (bar.querySelector(sel));
        const head = /** @type {HTMLElement} */ (d.querySelector('.drawer-head')).getBoundingClientRect();
        const before = go?.getBoundingClientRect();
        body.scrollTop = body.scrollHeight;
        const afterTop = go?.getBoundingClientRect().top;
        // в самом тексте кнопок использования не осталось
        const left = [...body.querySelectorAll('.way-tile, .slot-tile, .tk-cast .go')].length;
        return {
          title: d.querySelector('.drawer-title')?.textContent,
          has: !!go, h: before ? Math.round(before.height) : 0,
          under: Math.round(bar.getBoundingClientRect().top - head.bottom),
          inView: before ? before.bottom <= innerHeight : false,
          still: before && afterTop !== undefined ? Math.abs(afterTop - before.top) < 1 : false,
          scrolls: body.scrollHeight > body.clientHeight, left,
        };
      }, sel);
      assert.ok(r.has, `${r.title}: кнопка ${sel} в полосе действий`);
      assert.ok(r.h >= 44, `${r.title}: кнопка не ниже 44 точек (${r.h})`);
      assert.ok(r.under >= 0 && r.under < 24, `${r.title}: полоса действий сразу под названием (${r.under})`);
      assert.ok(r.inView, `${r.title}: кнопка видна без прокрутки`);
      assert.ok(r.still, `${r.title}: кнопка не уехала, когда текст долистали`);
      assert.equal(r.left, 0, `${r.title}: в тексте не осталось второй кнопки`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
