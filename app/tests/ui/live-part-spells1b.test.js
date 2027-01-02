// ЧАСТЬ «ОСТАЛЬНЫЕ ЗАКЛИНАНИЯ 1 КРУГА» (engine/ui/live/parts/spells1b.js, spells1b-mats.js, spells1b-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rich, testPart } from '../helpers/live-part.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { mage, paladin, priest, ranger } from '../helpers/spells1b.js';
import * as scenes from '../../engine/ui/live/parts/spells1b.js';
import * as mats from '../../engine/ui/live/parts/spells1b-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells1b-rolls.js';

const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 1, ...more });
/** Дорогое составное есть: золото в кошельке мастера не списывается. */
const paid = (/** @type {any} */ opts = {}) => ({ opts: { ...opts, comp: 'gm' } });
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['detect-evil-and-good', priest('detect-evil-and-good')], ['detect-poison-and-disease', priest('detect-poison-and-disease')], ['beast-bond', ranger('beast-bond')], ['identify', mage('identify'), paid()],
  ['tensers-floating-disk', mage('tensers-floating-disk')], ['command', priest('command')], ['distort-value', mage('distort-value')], ['illusory-script', mage('illusory-script'), paid()], ['alarm', ranger('alarm')],
];
/** Остальные обряды «Церемонии»: у каждого свой рисунок. @type {typeof DRAWER} */
const RITES = ['atonement', 'bless-water', 'coming-of-age', 'dedication', 'funeral'].map((way) => ['ceremony', priest('ceremony'), paid({ self: true, way })]);
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));
const one = (/** @type {string} */ id, /** @type {(id: string) => () => any} */ who, /** @type {any} */ more = {}) => /** @type {any} */ ([id, ['tile.deed', who(id), 'fight', [], [cast(id, more)]]]);

testPart({
  name: 'остальные заклинания 1 круга', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [['hail-of-thorns', ranger('hail-of-thorns'), 1], ['zephyr-strike', ranger('zephyr-strike'), 1], ['wrathful-smite', paladin('wrathful-smite'), 1], ['thunderous-smite', paladin('thunderous-smite'), 1]],
  uses: [
    one('purify-food-and-drink', priest), one('find-familiar', mage, paid({ creature: 'cat', as: 'fey' })), one('grease', mage), one('jims-magic-missile', (id) => rich(mage(id))), one('gift-of-alacrity', mage, { opts: { self: true } }),
    one('magnify-gravity', mage), one('snare', ranger),
    one('ceremony', priest, paid({ self: true, way: 'wedding' })),
    ['zephyr-strike-hit', ['tile.deed', ranger('zephyr-strike'), 'fight', [cast('zephyr-strike')], [{ t: 'use', act: 'zephyr-strike-hit' }]]],
    ['expeditious-retreat-dash', ['tile.deed', mage('expeditious-retreat'), 'fight', [cast('expeditious-retreat')], [{ t: 'use', act: 'expeditious-retreat-dash' }]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`остальные заклинания 1 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, more] of [...DRAWER, ...(size.viewport ? [] : RITES)].filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), tab, size), name = `${id} ${more?.opts?.way || ''}`;
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, [cast(id, more)]);
        await page.waitForFunction(() => document.body.dataset.seenFx, null, { timeout: 8000 }).catch(() => assert.fail(`${name}: холст эффекта не появился`));
        await page.locator('.live-fx').waitFor({ state: 'detached' });
        await still(page);
        assert.deepEqual(await page.evaluate(() => ({ left: document.querySelectorAll('.live-fx, .live-twin').length, hid: [...document.querySelectorAll('.ft-card')].filter((n) => /** @type {HTMLElement} */ (n).style.visibility === 'hidden').length })), { left: 0, hid: 0 }, name);
        assert.deepEqual(errors, [], name);
        await ctx.close();
      }
    }));
  } finally { await browser.close(); await server.close(); }
});

test('удары этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['hail-of-thorns-hit', 'zephyr-strike-hit', 'searing-smite-hit', 'wrathful-smite-hit', 'thunderous-smite-hit']) assert.match(BOOK[id][0], /^spells1b-/, id);
});
