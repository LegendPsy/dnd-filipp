// ЧАСТЬ «ЗАКЛИНАНИЯ 3 КРУГА, ПЕРВАЯ ПОЛОВИНА» (engine/ui/live/parts/spells3a*.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { bardHero, lockHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { SORC5 } from '../../samples/sorc5.js';
import * as scenes from '../../engine/ui/live/parts/spells3a.js';
import * as mats from '../../engine/ui/live/parts/spells3a-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells3a-rolls.js';

const sorc = (/** @type {string} */ id) => knows(() => SORC5, 4, 'sorcerer-spells', [id]);
const druid = (/** @type {string} */ id) => ready(starDruid(), 'druid', [id]);
const bard = (/** @type {string} */ id) => knows(() => bardHero(6, 'lore'), 4, 'bard-spells', [id]);
const lock = (/** @type {string} */ id) => knows(() => lockHero(5), 4, 'warlock-spells', [id]);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 3, ...more });
const opts = (/** @type {any} */ o) => ({ opts: o });
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['enemies-abound', sorc('enemies-abound')], ['major-image', sorc('major-image')], ['clairvoyance', sorc('clairvoyance'), opts({ comp: 'gm' })],
  ['tongues', sorc('tongues'), me], ['water-walk', sorc('water-walk'), me], ['nondetection', bard('nondetection'), opts({ self: true, comp: 'gm' })], ['sending', bard('sending')], ['feign-death', druid('feign-death'), me],
  // у каждой стихии свой удар в стекло
  ...['fire', 'elec', 'cold', 'acid', 'snd'].map((way) => /** @type {[string, () => any, any]} */ (['protection-from-energy', sorc('protection-from-energy'), opts({ self: true, way })])),
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));
/** Дело без броска на «Бое». @param {string} id @param {() => any} who @param {any} [more] @returns {[string, import('../helpers/live.js').Play]} */
const deed = (id, who, more) => [id, ['tile.deed', who, 'fight', [], [cast(id, more)]]];

testPart({
  name: 'заклинания 3 круга, часть 1', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    ...['ashardalons-stride', 'stinking-cloud', 'wall-of-water', 'melfs-minute-meteors', 'fear', 'flame-arrows'].map((id) => /** @type {[string, () => any, number]} */ ([id, sorc(id), 3])),
    ['gaseous-form', sorc('gaseous-form'), 3, me], ['intellect-fortress', sorc('intellect-fortress'), 3, me], ['incite-greed', sorc('incite-greed'), 3, opts({ comp: 'gm' })],
    ['summon-fey', druid('summon-fey'), 3, opts({ creature: 'fey-spirit-tricksy', comp: 'gm' })], ['conjure-animals', druid('conjure-animals'), 3, opts({ creature: 'wolf' })], ['wind-wall', druid('wind-wall'), 3], ['hunger-of-hadar', lock('hunger-of-hadar'), 3],
  ],
  uses: [
    deed('blink', sorc('blink')), deed('dispel-magic', sorc('dispel-magic')), deed('counterspell', sorc('counterspell')), deed('water-breathing', sorc('water-breathing'), me), deed('catnap', sorc('catnap'), me),
    deed('speak-with-plants', druid('speak-with-plants')), deed('plant-growth', druid('plant-growth')),
    ['haste-dash', ['tile.deed', sorc('haste'), 'fight', [cast('haste', me)], [{ t: 'use', act: 'haste-dash' }]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 3 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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
  for (const id of ['ashardalons-stride-trail', 'hunger-of-hadar-cold', 'hunger-of-hadar-acid', 'melfs-minute-meteors-more', 'melfs-minute-meteors-second']) assert.match(BOOK[id][0], /^spells3a-/, id);
});
