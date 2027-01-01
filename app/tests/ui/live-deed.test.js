// ОДНО ДЕЛО — ОДИН ЭФФЕКТ (Алексей 2026-12-26: «чтобы не было кучи разных вариантов эффектов одного и того же… а был один,
// который просто будет сделан так, чтобы он действовал на плитку»): нажали на «Бое» — играет та же сцена, что в шторке,
// с той же нажатой плиткой. А разные умения с одним итогом (взлететь, перенестись) делают это каждое по-своему: ways.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play, playAll } from '../helpers/live.js';
import { ART20 } from '../../samples/art20.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { channelHero, elementHero, handsHero, phantomHero, psiHero, shadeHero, sorcHero, soulHero, vesselHero, wardHero } from '../helpers/feature-heroes.js';
import { OWN } from '../../engine/ui/live/panel-own.js';
import { WAYS } from '../../engine/ui/live/ways.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const door = () => { const h = structuredClone(WIZ20); h.state.prep = { ...h.state.prep, wizard: ['dimension-door', ...(h.state.prep?.wizard || [])] }; h.prefs = { ...h.prefs, fight: { ...h.prefs?.fight, action: ['spell:dimension-door'] } }; return h; };
const use = (/** @type {string} */ act) => [{ t: 'use', act }], cast = (/** @type {string} */ spell, /** @type {number} */ slot, /** @type {any} */ more = {}) => [{ t: 'cast', spell, slot, ...more }];
/** Тот же герой другого класса и подкласса. @param {() => any} who @param {string} cls @param {number} n @param {string} sub @param {number} at на каком уровне подкласс */
const as = (who, cls, n, sub, at) => () => { const h = who(); h.build.lv = Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at ? { sub } : {}), picks: {} })); h.state = { hp: { cur: 40, temp: 0 } }; return h; };
const sun = () => { const h = channelHero(); h.state.prep.cleric = ['daylight', ...h.state.prep.cleric]; return h; };
/** @type {import('../helpers/live.js').Play[]} */
const PLAYS = [
  ['tile.deed', () => sorcHero(14), 'fight', [], use('dragon-wings')],
  ['tile.deed', as(() => sorcHero(), 'sorcerer', 14, 'divine-soul', 0), 'fight', [], use('otherworldly-wings')],
  ['tile.deed', () => vesselHero(10), 'fight', [], use('elemental-gift-flight')],
  ['tile.deed', as(channelHero, 'cleric', 8, 'twilight-domain', 0), 'fight', [], use('steps-of-night')],
  ['tile.deed', as(elementHero, 'monk', 8, 'way-of-shadow', 2), 'fight', [], use('shadow-step')],
  ['tile.deed', as(channelHero, 'druid', 11, 'circle-of-dreams', 1), 'fight', [], use('hidden-paths-self')],
  ['tile.deed', as(psiHero, 'fighter', 15, 'eldritch-knight', 2), 'fight', [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'use', act: 'action-surge' }], use('arcane-charge')],
  ['tile.deed', as(wardHero, 'wizard', 7, 'school-of-conjuration', 1), 'fight', [], use('benign-transposition')],
  ['tile.deed', sun, 'fight', [], cast('daylight', 3)],
  ['tile.deed', as(channelHero, 'cleric', 17, 'light-domain', 0), 'fight', [], use('corona-of-light')],
  ['tile.deed', door, 'fight', [], cast('dimension-door', 4)],
  ['tile.deed', () => soulHero(), 'fight', [], use('cunning-dash')],
  ['tile.deed', () => structuredClone(ART20), 'fight', [], cast('shield', 1)],
  ['tile.deed', () => wardHero(), 'fight', [], cast('mage-armor', 1, { opts: { self: true } })],
  ['tile.deed', () => elementHero(), 'fight', [], use('patient-defense')],
  ['tile.deed', () => shadeHero(), 'fight', [], use('countercharm')],
  ['tile.deed', () => phantomHero(), 'fight', [], use('ghost-walk')],
  ['tile.deed', () => handsHero(), 'fight', [], use('divine-sense')],
];

for (let i = 0; i < 6; i++) test(`на «Бое» играет сцена плитки, прерывается и не оставляет следов (${i + 1} из 6)`, async () => { await playAll(browser, server, PLAYS.filter((_, n) => n % 6 === i)); });

test('итог один, а способ у каждого свой: рисунки не повторяются', () => {
  const same = [['dragon-wings', 'otherworldly-wings', 'elemental-gift-flight', 'steps-of-night'], ['misty-step', 'dimension-door', 'shadow-step', 'hidden-paths-self', 'arcane-charge', 'benign-transposition'], ['step-of-the-wind-dash', 'cunning-dash'], ['light', 'daylight', 'tinker-light', 'corona-of-light'], ['turn-undead', 'turn-the-unholy', 'turn-the-faithless']];
  for (const list of same) { for (const id of list) assert.ok(OWN[id], `${id}: нет своего рисунка`); assert.equal(new Set(list.map((id) => OWN[id])).size, list.length, `повторяются: ${list}`); }
  assert.equal(new Set(Object.values(WAYS).map((x) => x[0])).size, Object.keys(WAYS).length);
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
