// ЧАСТЬ «ЗАКЛИНАНИЯ 2 КРУГА, ПЕРВАЯ ТРЕТЬ» (engine/ui/live/parts/spells2a.js, spells2a-mats.js, spells2a-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { SORC5 } from '../../samples/sorc5.js';
import * as scenes from '../../engine/ui/live/parts/spells2a.js';
import * as mats from '../../engine/ui/live/parts/spells2a-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells2a-rolls.js';

const sorc = (/** @type {string} */ id) => knows(() => SORC5, 2, 'sorcerer-spells', [id]);
const druid = (/** @type {string} */ id) => ready(starDruid(), 'druid', [id]);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 2, ...more });
const way = (/** @type {string} */ w) => ({ opts: { way: w } });
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['air-bubble', sorc('air-bubble'), me], ['darkvision', sorc('darkvision'), me], ['lesser-restoration', druid('lesser-restoration'), me], ['earthbind', sorc('earthbind')], ['suggestion', sorc('suggestion')],
  ['detect-thoughts', sorc('detect-thoughts')], ['locate-object', druid('locate-object')], ['animal-messenger', druid('animal-messenger')], ['locate-animals-or-plants', druid('locate-animals-or-plants')], ['knock', sorc('knock')],
  // шесть зверей «Улучшения характеристики»; у медвежьего ещё и кубики хитов
  ...['con', 'str', 'dex', 'cha', 'int', 'wis'].map((w) => /** @type {[string, () => any, any]} */ (['enhance-ability', sorc('enhance-ability'), { opts: { self: true, way: w } }])),
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));

testPart({
  name: 'заклинания 2 круга, часть 1', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: ['cloud-of-daggers', 'crown-of-madness', 'warding-wind', 'darkness', 'dust-devil', 'gust-of-wind', 'kinetic-jaunt', 'mind-spike', 'nathairs-mischief', 'phantasmal-force'].map((id) => /** @type {[string, () => any, number]} */ ([id, sorc(id), 2])),
  uses: [
    ['blindness-deafness', ['tile.deed', sorc('blindness-deafness'), 'fight', [], [cast('blindness-deafness', way('deaf'))]]],
    ['pyrotechnics', ['tile.deed', sorc('pyrotechnics'), 'fight', [], [cast('pyrotechnics', way('smoke'))]]],
    ['see-invisibility', ['tile.deed', sorc('see-invisibility'), 'fight', [], [cast('see-invisibility')]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 2 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, more] of DRAWER.filter((_, i) => i % 3 === k)) {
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
  for (const id of ['phantasmal-force-hurt', 'dust-devil-whirl', 'kinetic-jaunt-shove']) assert.match(BOOK[id][0], /^spells2a-/, id);
});
