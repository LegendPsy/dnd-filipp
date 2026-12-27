// ЧАСТЬ «ЗАКЛИНАНИЯ 4 КРУГА, ПЕРВАЯ ПОЛОВИНА» (engine/ui/live/parts/spells4a*.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { bardHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { WIZ20 } from '../../samples/wiz20.js';
import * as scenes from '../../engine/ui/live/parts/spells4a.js';
import * as mats from '../../engine/ui/live/parts/spells4a-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells4a-rolls.js';

const mage = (/** @type {string} */ id) => ready(WIZ20, 'wizard', [id]);
const druid = (/** @type {string} */ id) => ready(starDruid(8), 'druid', [id]);
const bard = (/** @type {string} */ id) => knows(() => bardHero(8, 'lore'), 6, 'bard-spells', [id]);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 4, ...more });
const opts = (/** @type {any} */ o) => ({ opts: o });
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [['charm-monster', mage('charm-monster')], ['polymorph', mage('polymorph'), opts({ self: false })], ['banishment', mage('banishment')], ['locate-creature', mage('locate-creature')], ['hallucinatory-terrain', mage('hallucinatory-terrain')], ['gate-seal', mage('gate-seal')]];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));

testPart({
  name: 'заклинания 4 круга, часть 1', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    .../** @type {[string, () => any, number][]} */ (['confusion', 'wall-of-fire', 'sickening-radiance', 'storm-sphere', 'watery-sphere'].map((id) => [id, mage(id), 4])),
    ['elemental-bane', mage('elemental-bane'), 4, opts({ type: 'acid' })], ['greater-invisibility', mage('greater-invisibility'), 4, me], ['stoneskin', mage('stoneskin'), 4, opts({ self: true, comp: 'gm' })],
    ['summon-elemental', mage('summon-elemental'), 4, opts({ comp: 'gm', creature: 'elemental-spirit-fire' })], ['summon-aberration', mage('summon-aberration'), 4, opts({ comp: 'gm', creature: 'aberrant-spirit-eyes' })], ['spirit-of-death', mage('spirit-of-death'), 4, opts({ comp: 'gm' })],
    ['dominate-beast', druid('dominate-beast'), 4], ['grasping-vine', druid('grasping-vine'), 4], ['guardian-of-nature', druid('guardian-of-nature'), 4, opts({ way: 'tree' })], ['conjure-woodland-beings', druid('conjure-woodland-beings'), 4, opts({ creature: 'satyr' })],
    ['compulsion', bard('compulsion'), 4],
  ],
  uses: [['vitriolic-sphere', ['tile.deed', mage('vitriolic-sphere'), 'fight', [], [cast('vitriolic-sphere')]]]],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 4 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1].map(async (k) => {
      for (const [id, who, more] of DRAWER.filter((_, i) => i % 2 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, [cast(id, more)]);
        await page.waitForFunction(() => document.body.dataset.seenFx, null, { timeout: 8000 }).catch(() => assert.fail(`${id}: холст эффекта не появился`));
        await page.locator('.live-fx').waitFor({ state: 'detached' });
        await still(page);
        assert.deepEqual(await page.evaluate(() => ({ left: document.querySelectorAll('.live-fx, .live-twin').length, hid: [...document.querySelectorAll('.ft-card')].filter((n) => /** @type {HTMLElement} */ (n).style.visibility === 'hidden').length })), { left: 0, hid: 0 }, id);
        assert.deepEqual(errors, [], id);
        await ctx.close();
      }
    }));
  } finally { await browser.close(); await server.close(); }
});

test('молния из сферы бури и усиленная стихия рисуются своей формой, а не общей искрой', () => {
  for (const id of ['storm-sphere-bolt', 'elemental-bane-more']) assert.match(BOOK[id][0], /^spells4a-/, id);
});
