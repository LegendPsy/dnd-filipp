// ОДНО ДЕЛО — ОДИН ЭФФЕКТ (Алексей 2026-12-26: «чтобы не было кучи разных вариантов эффектов одного и того же… а был один,
// который просто будет сделан так, чтобы он действовал на плитку»): нажали на «Бое» — играет та же сцена, что в шторке,
// с той же нажатой плиткой; одно дело под разными именами (взлететь, перенестись, рвануть) берёт один рисунок.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play, playAll } from '../helpers/live.js';
import { ART20 } from '../../samples/art20.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { elementHero, handsHero, phantomHero, shadeHero, soulHero, wardHero } from '../helpers/feature-heroes.js';
import { OWN } from '../../engine/ui/live/panel-own.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const door = () => { const h = structuredClone(WIZ20); h.state.prep = { ...h.state.prep, wizard: ['dimension-door', ...(h.state.prep?.wizard || [])] }; h.prefs = { ...h.prefs, fight: { ...h.prefs?.fight, action: ['spell:dimension-door'] } }; return h; };
const use = (/** @type {string} */ act) => [{ t: 'use', act }], cast = (/** @type {string} */ spell, /** @type {number} */ slot, /** @type {any} */ more = {}) => [{ t: 'cast', spell, slot, ...more }];
/** @type {import('../helpers/live.js').Play[]} */
const PLAYS = [
  ['tile.deed', door, 'fight', [], cast('dimension-door', 4)],
  ['tile.deed', () => soulHero(), 'fight', [], use('cunning-dash')],
  ['tile.deed', () => structuredClone(ART20), 'fight', [], cast('shield', 1)],
  ['tile.deed', () => wardHero(), 'fight', [], cast('mage-armor', 1, { opts: { self: true } })],
  ['tile.deed', () => elementHero(), 'fight', [], use('patient-defense')],
  ['tile.deed', () => shadeHero(), 'fight', [], use('countercharm')],
  ['tile.deed', () => phantomHero(), 'fight', [], use('ghost-walk')],
  ['tile.deed', () => handsHero(), 'fight', [], use('divine-sense')],
];

for (let i = 0; i < 2; i++) test(`на «Бое» играет сцена плитки, прерывается и не оставляет следов (${i + 1} из 2)`, async () => { await playAll(browser, server, PLAYS.filter((_, n) => n % 2 === i)); });

test('одно дело под разными именами — один рисунок', () => {
  for (const list of [['fly', 'elemental-gift-flight', 'dragon-wings', 'steps-of-night'], ['misty-step', 'dimension-door', 'shadow-step'], ['step-of-the-wind-dash', 'cunning-dash'], ['light', 'daylight']]) {
    for (const id of list) assert.ok(OWN[id] && OWN[id] === OWN[list[0]], `${id}: свой второй рисунок вместо «${list[0]}»`);
  }
});

test('сцена идёт именно с нажатой плиткой, соседних умений не трогает', async () => {
  const { ctx, page, errors } = await openAt(browser, server, door(), 'fight');
  assert.equal(await play(page, cast('dimension-door', 4)), 'tile.deed');
  const q = '.sheet-pane .ft-card[data-spell="dimension-door"]';
  await page.waitForFunction((s) => (document.querySelector(s)?.getAnimations().length || 0) > 0, q);
  assert.equal(await page.locator('.live-fx.is-panel').count(), 0);
  await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
