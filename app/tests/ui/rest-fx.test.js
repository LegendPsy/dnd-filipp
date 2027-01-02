// Умения отдыха живут в окне «Отдых» (ОЩ-83): плитки на «Бою» у них нет. Нажали их там, окно ушло, и своя сцена играет от строки
// «Действует» (engine/ui/live/deed.js), а не молчит. Нажатия настоящие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, past } from '../helpers/live.js';
import { patronHero } from '../helpers/patrons.js';
import { clericHero } from '../helpers/clerics.js';
import { WHO } from '../helpers/race-heroes.js';

/** @typedef {import('playwright').Page} Page */
/** @type {{appUrl: string, close: () => Promise<void>}} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser.close(); await server.close(); });

const LONG = { t: 'rest.long' }, SHORT = { t: 'rest.short' }, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
/** Умение, герой, какой был отдых, что нажать после плитки. @type {[string, () => any, any, string[]][]} */
const PRESS = [
  ['hex-warrior', () => patronHero('hexblade', 14), LONG, ['^Использовать']],
  ['blessing-of-the-forge', () => clericHero('forge', { n: 10 }), LONG, ['^Выбрать', '^Булава']],
  ['cunning-artisan', WHO['cunning-artisan'], SHORT, ['^Выбрать, что', '^Щит']],
];

for (const [where, size] of /** @type {[string, any][]} */ ([['телефон', {}], ['компьютер', DESK]])) test(`умение из окна «Отдых», ${where}: окно ушло, своя сцена играет и не оставляет следов`, async () => {
  await Promise.all(PRESS.map(async ([id, who, rest, keys]) => {
    const { ctx, page, errors } = await openAt(browser, server, past(who(), [{ t: 'hp.damage', n: 3 }, rest], id), 'fight', size);
    await page.locator('.rest-moon').first().click();
    await page.locator(`.drawer [data-deeds="after"] .ft-card[data-act="${id}"]`).click();
    for (const k of keys) {
      const b = page.locator('button:visible').filter({ hasText: new RegExp(k) }).last();
      await b.waitFor({ timeout: 6000 });
      await page.waitForTimeout(450); // окно встало: до этого нажатия ещё не его
      await b.click();
    }
    await page.locator('.live-fx').waitFor({ state: 'attached', timeout: 8000 }).catch(() => assert.fail(`${id}: умение сработало, а сцены нет`));
    assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.live), 'tile.deed', id);
    await page.waitForFunction(() => !document.querySelector('.live-fx, .sheet[data-live]'), null, { timeout: 9000 });
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }));
});
