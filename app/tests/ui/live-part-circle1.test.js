// ЧАСТЬ «ЗАКЛИНАНИЯ 1 КРУГА ПАРТИИ» (engine/ui/live/parts/circle1.js, circle1-mats.js, circle1-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { lockHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { SORC5 } from '../../samples/sorc5.js';
import * as scenes from '../../engine/ui/live/parts/circle1.js';
import { LEAP, leap } from '../../engine/ui/live/parts/circle1-draw.js';
import * as mats from '../../engine/ui/live/parts/circle1-mats.js';

const sorc = (/** @type {string} */ id) => knows(() => SORC5, 0, 'sorcerer-spells', [id, 'shield']);
const druid = (/** @type {string} */ id) => ready(starDruid(), 'druid', [id]);
const lock = (/** @type {string} */ id) => knows(lockHero, 0, 'warlock-spells', [id, 'hex']);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 1, ...more });
/** @type {[string, () => any, any[], any[]?][]} дело, герой, команды, что было раньше */
const USES = [
  ['animal-friendship', druid('animal-friendship'), [cast('animal-friendship')]],
  ['absorb-elements', sorc('absorb-elements'), [cast('absorb-elements', { opts: { type: 'fire' } })]],
  ['longstrider', druid('longstrider'), [cast('longstrider', me)]],
  ['feather-fall', sorc('feather-fall'), [cast('feather-fall')]],
  ['silvery-barbs', sorc('silvery-barbs'), [cast('silvery-barbs', { opts: { self: true } })]],
  ['sleep', sorc('sleep'), [cast('sleep')]],
  ['color-spray', sorc('color-spray'), [cast('color-spray')]],
  ['false-life', sorc('false-life'), [cast('false-life')]],
  ['armor-of-agathys', lock('armor-of-agathys'), [cast('armor-of-agathys', { slot: 3 })]],
  ['armor-of-agathys-burn', lock('armor-of-agathys'), [{ t: 'use', act: 'armor-of-agathys-burn' }], [cast('armor-of-agathys', { slot: 3 })]],
  ['unseen-servant', lock('unseen-servant'), [cast('unseen-servant', { slot: 3 })]],
  ['goodberry', druid('goodberry'), [cast('goodberry')]],
  ['goodberry-eat', druid('goodberry'), [{ t: 'use', act: 'goodberry-eat', ...me }], [cast('goodberry'), { t: 'hp.damage', n: 9, type: 'blunt' }]],
];
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['charm-person', druid('charm-person')], ['speak-with-animals', druid('speak-with-animals')], ['comprehend-languages', sorc('comprehend-languages')],
  ['jump', druid('jump'), me], ['disguise-self', sorc('disguise-self')], ['create-or-destroy-water', druid('create-or-destroy-water')],
];

testPart({
  name: 'заклинания 1 круга', mats, jobs: 4,
  scenes: { HOLDS: scenes.HOLDS, WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => !DRAWER.some((x) => x[0] === id))) },
  casts: [['witch-bolt', sorc('witch-bolt'), 1], ['tashas-caustic-brew', sorc('tashas-caustic-brew'), 1]],
  uses: USES.map(([id, who, cmds, set = []]) => [id, ['tile.deed', who, 'fight', set, cmds]]),
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 1 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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

// Алексей: «когда прыгает обратно, будто это не та же плитка». Плитка, пока приседала вдали, на миг оказывалась дома.
test('«Прыжок»: плитка нигде не перескакивает, приседает там, где приземлилась', () => {
  const [, there, back, home] = LEAP;
  for (let t = 0; t < home; t += 4) {
    const a = leap(t), b = leap(t + 4);
    assert.ok(Math.abs(b.x - a.x) < .03, `скачок на ${t} мс: ${a.x} и ${b.x}`);
    for (const f of /** @type {const} */ (['y', 'z', 'soft'])) assert.ok(Math.abs(b[f] - a[f]) < .15, `${f} скачет на ${t} мс`);
  }
  for (let t = there; t <= back; t += 10) assert.equal(leap(t).x, 1);
  assert.equal(leap(home).x, 0);
});
