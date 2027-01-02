// СВОИ СЦЕНЫ У ЗАКЛИНАНИЙ С КОНЦЕНТРАЦИЕЙ (Алексей 2026-12-26: «хочется, чтобы у всех тоже были свои»): каждая играет на
// листе вместе с кольцами внимания, прерывается, отменяется, и лист всякий раз ровно такой, каким стал. То же в шторке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play, playAll } from '../helpers/live.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { DRUID14 } from '../../samples/druid14.js';
import { channelHero, markHero } from '../helpers/feature-heroes.js';
import { holdPlays, knows, me, ready } from '../helpers/live-part.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { SCENES, sceneOf } from '../../engine/ui/live/holds/index.js';
import { HOLDS } from '../../engine/ui/live/parts/index.js';
import { caster } from '../helpers/kit-24.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const wiz = ready(WIZ20, 'wizard', ['web', 'fog-cloud', 'hypnotic-pattern', 'wall-of-force', 'sleet-storm', 'invisibility', 'haste', 'fly', 'hold-person', 'detect-magic']);
const druid = ready(DRUID14, 'druid', ['entangle', 'faerie-fire', 'moonbeam']);
const priest = knows(ready(channelHero(), 'cleric', ['bless']), 0, 'cleric-cantrips', ['resistance', 'guidance', 'light']);

/** @type {import('../helpers/live-part.js').Cast[]} */
const CASTS = [
  ['web', wiz, 2], ['fog-cloud', wiz, 1], ['hypnotic-pattern', wiz, 3], ['wall-of-force', wiz, 5], ['sleet-storm', wiz, 3], ['hold-person', wiz, 2], ['detect-magic', wiz, 1],
  ['invisibility', wiz, 2, me], ['haste', wiz, 3, me], ['fly', wiz, 3, me],
  ['entangle', druid, 1], ['faerie-fire', druid, 1], ['moonbeam', druid, 2],
  ['bless', priest, 1, me], ['guidance', priest, 0, me], ['hunters-mark', () => markHero(), 1],
];
const PLAYS = holdPlays(CASTS);

test('своя сцена есть только у заклинаний и умений с концентрацией, и каждая проверена здесь', () => {
  const rules = makeRules(rules2014());
  // сцены частей проверяет каждая часть сама: live-part-*.test.js
  assert.deepEqual(SCENES.filter((id) => !HOLDS[id]).sort(), CASTS.map((x) => x[0]).sort());
  for (const id of SCENES) { assert.ok(rules.spells.get(id)?.conc || rules.acts.get(id)?.a.eff?.conc, `${id}: без концентрации`); assert.equal(typeof sceneOf(id, rules), 'function', id); }
});

for (let i = 0; i < 4; i++) test(`сцена играет, прерывается и не оставляет следов (${i + 1} из 4)`, async () => { await playAll(browser, server, PLAYS.filter((_, n) => n % 4 === i)); });

// «Дубовую кору» и «Божественное благоволение» по правилам 2014 года держат, а по правилам 2024 они просто действуют: рисунок у них один
test('правила 2024: заклинание перестало требовать концентрации, а сцена у него прежняя', async () => {
  await playAll(browser, server, [
    ['tile.deed', () => caster('druid', 5, ['barkskin']), 'fight', [], [{ t: 'cast', spell: 'barkskin', slot: 2, opts: { self: true } }]],
    ['tile.deed', () => caster('paladin', 5, ['divine-favor'], { items: [['longsword', 'main']] }), 'fight', [], [{ t: 'cast', spell: 'divine-favor', slot: 1 }]],
  ]);
  const { ctx, page, errors } = await openAt(browser, server, caster('druid', 5, ['barkskin']), 'fight');
  assert.equal(await play(page, [{ t: 'cast', spell: 'barkskin', slot: 2, opts: { self: true } }]), 'tile.deed');
  await page.locator('.live-fx .r2-fx').first().waitFor({ state: 'attached' }); // холст сцены, а не общий отблеск плитки
  await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old'));
  assert.equal(await page.locator('.ft-conc.is-live').count(), 0, 'концентрации нет, и знака «держу» тоже');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('шторка: сцена случается с плитками шторки и убирает за собой', async () => {
  const { ctx, page, errors } = await openAt(browser, server, priest(), 'fight'), q = '.side-layer.is-open .ft-card[data-spell="guidance"]';
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.open());
  await page.waitForTimeout(500);
  await page.locator(`${q}:visible`).first().click();
  await page.locator('button:visible').filter({ hasText: /^Включить/ }).last().click();
  await page.locator('.live-fx.is-panel .r2-fx').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old'));
  assert.equal(await page.locator('.r2-fx').count(), 0);
  assert.match(await page.locator(`${q}:visible`).first().evaluate((n) => n.querySelector('.ft-conc')?.getAttribute('class') || ''), /is-live/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('широкий экран: плитка в колонке прокручена с глаз — сцена играет на листе', async () => {
  const { ctx, page, errors } = await openAt(browser, server, wiz(), 'fight', { viewport: { width: 1194, height: 834 } });
  assert.equal(await play(page, [{ t: 'cast', spell: 'haste', slot: 3, ...me }]), 'ties.focus');
  await page.locator('.live-fx .r2-fx').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('всё случается с нажатой плиткой, где бы она ни стояла; портрет ни при чём', async () => {
  const hero = wiz();
  hero.prefs = { ...hero.prefs, fight: { ...hero.prefs?.fight, action: ['spell:fly'] } };
  const { ctx, page, errors } = await openAt(browser, server, hero, 'fight');
  assert.equal(await play(page, [{ t: 'cast', spell: 'fly', slot: 3, ...me }]), 'ties.focus');
  await page.waitForFunction(() => { const n = document.querySelector('.sheet-pane .ft-card[data-spell="fly"]'); return document.querySelector('.live-twin') && n && getComputedStyle(n).visibility === 'hidden'; });
  assert.deepEqual(await page.evaluate(() => { const v = (/** @type {string} */ q) => { const n = document.querySelector(q); return n && getComputedStyle(n).visibility; }; return [v('.sheet-pane .ft-card[data-spell="fly"]'), v('.ch-pic')]; }), ['hidden', 'visible']);
  await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
