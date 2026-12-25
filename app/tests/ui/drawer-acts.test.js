// Кнопка дела карточки всегда на виду и не уезжает с текстом (Алексей 2026-12-19: «неудобно, что кнопка „Использовать“
// в самом низу скролла»). Стоит на нижнем краю карточки: сверху читают, внизу делают (Библия, «Порядок внутри карточки»).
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

/** [герой стенда, вкладка, на что нажать, какая кнопка должна стоять в полосе дел] */
const CASES = /** @type {[string, string, string, string][]} */ ([
  // одна кнопка использования на всё приложение (Алексей 2026-12-20): .use-btn, круги — во всплывающем окошке
  ['berserk', 'fight', 'Ярость', '.use-btn'],
  ['', 'fight', 'Снаряд хаоса', '.r3-go'],
  ['', 'fight', 'Щит', '.tk-cast > .use-btn'],
  ['hoard', 'fight', 'Посох силы', '.use-btn'],
  ['hoard', 'bag', 'Зелье лечения', '.use-btn'],
]);

for (const ph of PHONES) {
  test(`кнопка дела на нижнем краю карточки и не уезжает с текстом: ${ph.name}`, async () => {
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
        const before = go?.getBoundingClientRect();
        body.scrollTop = body.scrollHeight;
        const afterTop = go?.getBoundingClientRect().top;
        // в самом тексте кнопок использования не осталось
        const left = [...body.querySelectorAll('.way-tile, .slot-tile, .tk-cast .go')].length;
        return {
          title: d.querySelector('.drawer-title')?.textContent,
          has: !!go, h: before ? Math.round(before.height) : 0,
          low: Math.round(d.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom),
          inView: before ? before.bottom <= innerHeight : false,
          still: before && afterTop !== undefined ? Math.abs(afterTop - before.top) < 1 : false,
          scrolls: body.scrollHeight > body.clientHeight, left,
          adv: [...d.querySelectorAll('button')].filter((b) => b.textContent === 'Преимущество').length,
        };
      }, sel);
      assert.ok(r.has, `${r.title}: кнопка ${sel} в полосе действий`);
      assert.ok(r.h >= 44, `${r.title}: кнопка не ниже 44 точек (${r.h})`);
      assert.ok(r.low >= 0 && r.low < 24, `${r.title}: полоса дел на нижнем краю карточки (${r.low})`);
      assert.ok(r.inView, `${r.title}: кнопка видна без прокрутки`);
      assert.ok(r.still, `${r.title}: кнопка не уехала, когда текст долистали`);
      assert.equal(r.left, 0, `${r.title}: в тексте не осталось второй кнопки`);
      assert.ok(r.adv <= 1, `${r.title}: переключатель «Помеха | Преимущество» на карточке один (${r.adv})`);
    }
    // описание, открытое из окна выбора «Действием на «Бое»» (снимок Алексея 2026-12-20, «Охраняющая связь»)
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight&hero=art20`);
    await waitReady(page);
    await page.locator('.ft-field[data-field="action"] .ft-fcoin').tap();
    await page.locator('.drawer-layer.is-open .ft-pick-pool .ft-pick-cell').first().waitFor();
    await page.waitForTimeout(300);
    await page.locator('.drawer-layer.is-open .ft-pick-pool .ft-pick-cell').first().tap();
    await page.waitForTimeout(500);
    const pick = await page.evaluate(() => {
      const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
      const use = /** @type {HTMLElement|null} */ (d.querySelector(':scope > .drawer-acts .use-btn, :scope > .drawer-acts .go:not(.go-soft)'));
      const back = d.querySelector('.drawer-up:not([hidden])');
      const r = use?.getBoundingClientRect();
      return { title: d.querySelector('.drawer-title')?.textContent, use: !!use, h: r ? Math.round(r.height) : 0, inView: r ? r.bottom <= innerHeight : false, back: !!back };
    });
    assert.ok(pick.use, `${pick.title}: «Использовать» в полосе дел`);
    assert.ok(pick.h >= 44 && pick.inView, `${pick.title}: кнопка видна и не ниже 44 (${pick.h})`);
    assert.ok(pick.back, `${pick.title}: «Назад» над названием`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
