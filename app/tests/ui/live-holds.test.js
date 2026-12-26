// СВОИ СЦЕНЫ У ЗАКЛИНАНИЙ С КОНЦЕНТРАЦИЕЙ (Алексей 2026-12-26: «хочется, чтобы у всех тоже были свои»): каждая играет на
// листе вместе с кольцами внимания, прерывается, отменяется, и лист всякий раз ровно такой, каким стал. То же в шторке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play, playAll } from '../helpers/live.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { DRUID14 } from '../../samples/druid14.js';
import { channelHero, handsHero, lockHero, markHero } from '../helpers/feature-heroes.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { SCENES, sceneOf } from '../../engine/ui/live/holds/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Герой, у которого всё это подготовлено. @param {any} hero @param {string} cls @param {string[]} ids */
const with_ = (hero, cls, ids) => () => { const h = structuredClone(hero); h.state.prep = { ...h.state.prep, [cls]: [...new Set([...ids, ...(h.state.prep?.[cls] || [])])] }; return h; };
const wiz = with_(WIZ20, 'wizard', ['web', 'fog-cloud', 'hypnotic-pattern', 'wall-of-force', 'sleet-storm', 'invisibility', 'haste', 'fly', 'hold-person', 'detect-magic', 'expeditious-retreat', 'protection-from-evil-and-good', 'silent-image', 'tashas-hideous-laughter', 'cause-fear']);
const druid = with_(DRUID14, 'druid', ['entangle', 'faerie-fire', 'moonbeam']);
const priest = with_(channelHero(), 'cleric', ['bless', 'guidance', 'bane', 'shield-of-faith']), knight = with_(handsHero(), 'paladin', ['divine-favor', 'heroism', 'compelled-duel', 'searing-smite']);
/** Герой, у которого всё это выучено. @param {() => any} who @param {number} n уровень, где выбирают @param {string} key @param {string[]} ids */
const knows = (who, n, key, ids) => () => { const h = structuredClone(who()); h.build.lv[n].picks = { ...h.build.lv[n].picks, [key]: ids }; return h; };
const trick = knows(wiz, 0, 'wizard-cantrips', ['friends', 'true-strike', 'fire-bolt']), nun = knows(priest, 0, 'cleric-cantrips', ['resistance', 'guidance', 'light']);
const witch = knows(() => lockHero(), 0, 'warlock-spells', ['hex', 'charm-person']), scout = knows(markHero, 1, 'ranger-spells', ['ensnaring-strike', 'cure-wounds']);
const me = { opts: { self: true } };

/** Заклинание → герой, круг ячейки, на кого. @type {[string, () => any, number, any?][]} */
const CASTS = [
  ['web', wiz, 2], ['fog-cloud', wiz, 1], ['hypnotic-pattern', wiz, 3], ['wall-of-force', wiz, 5], ['sleet-storm', wiz, 3], ['hold-person', wiz, 2], ['detect-magic', wiz, 1],
  ['invisibility', wiz, 2, me], ['haste', wiz, 3, me], ['fly', wiz, 3, me],
  ['entangle', druid, 1], ['faerie-fire', druid, 1], ['moonbeam', druid, 2],
  ['bless', priest, 1, me], ['guidance', priest, 0, me], ['hunters-mark', () => markHero(), 1],
  ['friends', trick, 0, me], ['true-strike', trick, 0], ['resistance', nun, 0, me], ['bane', priest, 1], ['expeditious-retreat', wiz, 1, me], ['protection-from-evil-and-good', wiz, 1, me],
  ['silent-image', wiz, 1], ['hex', witch, 3], ['shield-of-faith', priest, 1, me], ['divine-favor', knight, 1, me], ['heroism', knight, 1, me], ['tashas-hideous-laughter', wiz, 1],
  ['cause-fear', wiz, 1], ['compelled-duel', knight, 1], ['searing-smite', knight, 1, me], ['ensnaring-strike', scout, 1, me],
];
/** @type {import('../helpers/live.js').Play[]} */
const PLAYS = CASTS.map(([id, who, slot, more]) => ['ties.focus', who, 'fight', [], [{ t: 'cast', spell: id, ...(slot ? { slot } : {}), ...more }]]);

test('своя сцена есть только у заклинаний с концентрацией, и каждая проверена здесь', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual([...SCENES].sort(), CASTS.map((x) => x[0]).sort());
  for (const id of SCENES) { assert.ok(rules.spells.get(id)?.conc, `${id}: без концентрации`); assert.equal(typeof sceneOf(id, rules), 'function', id); }
});

for (let i = 0; i < 6; i++) test(`сцена играет, прерывается и не оставляет следов (${i + 1} из 6)`, async () => { await playAll(browser, server, PLAYS.filter((_, n) => n % 6 === i)); });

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
