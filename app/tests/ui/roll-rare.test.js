// РЕДКИЕ КУБИКИ В ОКНЕ БРОСКА: колоды карт бросают к22 и к34, «Поддерживающая магия» варвара к3. Раньше таких кубиков не было,
// и окно броска падало с ошибкой. Здесь каждый бросок доведён до итога: кубик лёг, число на нём то, что взяло ядро, ошибок нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} cls @param {string} sub @param {any[]} items */
const hero = (cls, sub, items) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: 'rare-dice', who: { name: 'Искатель', align: 'ng' },
  build: { gen: 'array', base: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 }, race: 'human', bg: 'acolyte', picks: {}, lv: Array.from({ length: 11 }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}) })) },
  state: { hp: { cur: 52, temp: 0 } }, bag: { items },
});
const deck = (/** @type {string} */ id) => hero('fighter', 'champion', [{ uid: 't1', id, att: true, eq: 'main', rdy: true }]);

for (const [n, act, h] of /** @type {[number, string, any][]} */ ([
  [22, 'deck-of-wonder-b1', deck('deck-of-wonder')],
  [22, 'deck-of-many-things-k1', deck('deck-of-many-things')],
  [34, 'deck-of-illusions-b1', deck('deck-of-illusions')],
  [3, 'bolstering-magic-slot', hero('barbarian', 'wild-magic-barbarian', [])],
])) {
  test(`редкие кубики: к${n} летит и ложится, ${act}`, async () => {
    const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
    await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const errors = watchErrors(page);
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
    await waitReady(page);
    await tapInMagic(page, { css: `.ft-card[data-act="${act}"]` });
    await page.locator('.drawer :is(.r3-go, .use-btn)').last().click();
    await page.waitForFunction(() => { const w = /** @type {any} */ (window); return !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, null, { timeout: 30000 });
    const die = await page.evaluate(() => { const d = /** @type {any} */ (window).APP_TRAY.dice[0]; return { id: d.id, value: d.value, shown: d.shown }; });
    assert.equal(die.id, 'd' + n);
    assert.equal(die.shown, die.value, 'наверху лежит то число, что взяло ядро');
    assert.ok((await page.locator('.r2-res.is-shown').innerText()).includes(String(die.value)), 'итог в окне и число на кубике сошлись');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
