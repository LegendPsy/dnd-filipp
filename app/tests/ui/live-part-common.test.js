// ЧАСТЬ «ОБЩЕЕ» (Алексей 2026-12-26, заход 1): раны по виду урона, что случилось с героем, общие действия, «На вас наложили»,
// «Герой готов».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { face, fresh, openAt, playAll } from '../helpers/live.js';
import { testPart } from '../helpers/live-part.js';
import { channelHero, elementHero, markHero, moonDruid, phantomHero } from '../helpers/feature-heroes.js';
import { DRUID14 } from '../../samples/druid14.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { DAMAGE } from '../../engine/format/dict.js';
import * as mats from '../../engine/ui/live/parts/common-mats.js';

/** @typedef {import('../helpers/live.js').Play} Play */
const use = (/** @type {string} */ act, /** @type {any} */ opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const pal = (/** @type {any} */ h) => h.state.sum[0].uid;
/** @param {any} hero @param {string} cls @param {string[]} ids */
const prep = (hero, cls, ids) => () => { const h = structuredClone(hero); h.state.prep = { ...h.state.prep, [cls]: [...ids, ...(h.state.prep?.[cls] || [])] }; return h; };
const wiz = prep(WIZ20, 'wizard', ['shapechange', 'true-polymorph']);
const other = (/** @type {string} */ creature, spell = 'shapechange') => ({ t: 'cast', spell, slot: 9, opts: { creature, self: true, comp: 'gm' } });
const bears = { t: 'cast', spell: 'conjure-animals', slot: 3, opts: { pick: { 'conjure-animals-n': '2' }, creature: 'black-bear' } };
const stone = () => { const h = structuredClone(WIZ20); h.bag = { ...h.bag, items: [{ uid: 'zz', id: 'orc-stone', ch: 2 }, ...(h.bag?.items || []).slice(0, 6)] }; return h; };
const wild = () => moonDruid(14), full = [{ t: 'res.set', res: 'wild-shape', used: 0 }];

/** @type {Play[]} */
const WOUNDS = Object.keys(DAMAGE).map((type) => ['body.hurt', () => WIZ20, 'fight', [], [{ t: 'hp.damage', n: 12, type }]]);
/** @type {Play[]} */
const EVENTS = [
  ['events.res', elementHero, 'fight', [{ t: 'res.set', res: 'ki', used: 7 }], [{ t: 'res.set', res: 'ki', used: 3 }]],
  ['events.last', stone, 'bag', [], [{ t: 'item.charges', uid: 'zz', n: 1 }]],
  ['pals.cond', () => DRUID14, 'summon', [bears], (h) => [{ t: 'summon.cond', uid: pal(h), id: 'restrained' }]],
  ['pals.free', () => DRUID14, 'summon', [bears, (/** @type {any} */ h) => ({ t: 'summon.cond', uid: pal(h), id: 'restrained' })], (h) => [{ t: 'summon.cond', uid: pal(h), id: 'restrained', off: true }]],
  ['pals.sleep', () => DRUID14, 'summon', [bears], (h) => [{ t: 'summon.cond', uid: pal(h), id: 'unconscious' }]],
  ['pals.wake', () => DRUID14, 'summon', [bears, (/** @type {any} */ h) => ({ t: 'summon.cond', uid: pal(h), id: 'unconscious' })], (h) => [{ t: 'summon.cond', uid: pal(h), id: 'unconscious', off: true }]],
  ['form.else', wild, 'fight', full, [use('elemental-wild-shape', { creature: 'fire-elemental' })]], ['form.else', wild, 'fight', full, [use('elemental-wild-shape', { creature: 'water-elemental' })]],
  ['form.else', wild, 'fight', full, [use('elemental-wild-shape', { creature: 'air-elemental' })]], ['form.else', wild, 'fight', full, [use('elemental-wild-shape', { creature: 'earth-elemental' })]],
  ['form.else', wiz, 'fight', [], [other('inkling-mascot')]], ['form.else', wiz, 'fight', [], [other('awakened-tree')]], ['form.else', wiz, 'fight', [], [other('iron-golem', 'true-polymorph')]],
  ['form.elseOff', wild, 'fight', [...full, use('elemental-wild-shape', { creature: 'fire-elemental' })], [{ t: 'form.leave' }]],
  ['events.soul', phantomHero, 'fight', [], [use('soul-trinket', { name: 'Старый капитан' })]], ['events.soul', phantomHero, 'fight', [], [{ t: 'soul.name', i: 2, n: 'Лисица' }]], ['events.soul', phantomHero, 'fight', [], [{ t: 'soul.lose', i: 2 }]],
  ['events.mark', markHero, 'fight', [], [use('slayers-prey', { foe: 'new' })]], ['events.mark', markHero, 'fight', [use('slayers-prey', { foe: 'new' })], [use('slayers-prey', { foe: 'new' })]],
  ['ties.laid', channelHero, 'fight', [], [{ t: 'eff.add', gift: 'bardic-inspiration', die: 8 }]], ['ties.laid', channelHero, 'fight', [], [{ t: 'eff.add', gift: 'cutting-words', die: 8 }]],
];

testPart({ name: 'общее', mats });

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });
const share = (/** @type {Play[]} */ list, /** @type {number} */ i, /** @type {number} */ n) => list.filter((_, k) => k % n === i);
for (const i of [0, 1, 2]) test(`общее: раны играют, прерываются и не оставляют следов (${i + 1} из 3)`, () => playAll(browser, server, share(WOUNDS, i, 3)));
for (const i of [0, 1, 2, 3]) test(`общее: события играют, прерываются и не оставляют следов (${i + 1} из 4)`, () => playAll(browser, server, share(EVENTS, i, 4)));

test('общее: «Герой готов» играет, прерывается, и лист тот же', async () => {
  for (const o of [{}, { viewport: { width: 1366, height: 800 }, hasTouch: false, isMobile: false }]) {
    const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'char', o), was = await face(page);
    for (const cut of [false, true]) {
      await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.born());
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      if (cut) { await page.waitForTimeout(600); await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); }
      await still(page);
      assert.deepEqual(await face(page), was);
      assert.deepEqual(await fresh(page), was);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('общее: подготовленное горит на кнопке и на плитке, пока не сработало', async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight');
  const run = (/** @type {any[]} */ list) => page.evaluate((l) => { const A = /** @type {any} */ (window).APP_SHEET; for (const c of l) A.ctx.play(c); A.redraw(); }, list);
  await run([{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'ready', what: 'move', when: 'откроется дверь' }]);
  await page.waitForTimeout(300);
  await still(page);
  assert.equal(await page.locator('.ft-basic.is-lv .lv-gl').count(), 1);
  await page.locator('.ft-basic').click();
  await page.locator('.ft-bact[data-basic="ready"] .is-lv .lv-gl').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.ft-bact .is-lv').count(), 1);
  await page.locator('.drawer-layer button', { hasText: 'Сработало' }).click();
  await page.waitForTimeout(300);
  await still(page);
  assert.equal(await page.locator('.ft-basic.is-lv').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
