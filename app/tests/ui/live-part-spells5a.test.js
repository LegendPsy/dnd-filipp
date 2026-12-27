// ЧАСТЬ «ЗАКЛИНАНИЯ 5 КРУГА, ПЕРВАЯ ПОЛОВИНА» (engine/ui/live/parts/spells5a.js, spells5a-mats.js, spells5a-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { omenHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { press } from '../helpers/live-press.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import * as scenes from '../../engine/ui/live/parts/spells5a.js';
import * as mats from '../../engine/ui/live/parts/spells5a-mats.js';
import { kin } from '../../engine/ui/live/parts/spells5a.js';
import { hoard } from '../../engine/ui/live/parts/spells5a-made.js';
import { BOOK } from '../../engine/ui/live/parts/spells5a-rolls.js';
import { deedOf } from '../../engine/ui/live/panel.js';

const mage = (/** @type {string} */ id) => () => { const h = structuredClone(omenHero(10)); h.state.prep = { wizard: [id, 'shield'] }; h.state.book = { wizard: [id, 'shield'] }; return h; };
const druid = (/** @type {string} */ id) => () => { const h = structuredClone(starDruid(10)); h.state.prep = { ...h.state.prep, druid: [id, ...(h.state.prep?.druid || [])] }; return h; };
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 5, ...more });
const gm = { opts: { comp: 'gm' } };
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['geas', druid('geas')], ['commune-with-nature', druid('commune-with-nature')], ['teleportation-circle', mage('teleportation-circle'), gm], ['dream', mage('dream')], ['seeming', mage('seeming')],
  ['planar-binding', mage('planar-binding'), { opts: { creature: 'pegasus', comp: 'gm' } }], ['awaken', druid('awaken'), gm], ['creation', mage('creation'), { opts: { way: 'gem' } }], ['greater-restoration', druid('greater-restoration'), { opts: { ...gm.opts, self: false } }],
];
const alone = (/** @type {string} */ id) => !DRAWER.some((x) => x[0] === id) && !scenes.AFTER.includes(id);

testPart({
  name: 'заклинания 5 круга, часть 1', mats, jobs: 4,
  scenes: { HOLDS: scenes.HOLDS, WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => alone(id))) },
  casts: [
    ...['hold-monster', 'dominate-person', 'telekinesis', 'enervation', 'immolation', 'wall-of-light', 'cloudkill', 'far-step', 'mislead'].map((id) => /** @type {[string, () => any, number]} */ ([id, mage(id), 5])),
    ...['insect-plague', 'wrath-of-nature', 'wall-of-stone', 'tree-stride'].map((id) => /** @type {[string, () => any, number]} */ ([id, druid(id), 5])),
    ['control-winds', druid('control-winds'), 5, { opts: { way: 'updraft' } }], ['scrying', mage('scrying'), 5, gm], ['animate-objects', mage('animate-objects'), 5, { opts: { creature: 'animated-object-medium' } }],
    ['skill-empowerment', mage('skill-empowerment'), 5, { opts: { skill: 'arcana', self: false } }], ['summon-draconic-spirit', mage('summon-draconic-spirit'), 5, { opts: { creature: 'draconic-spirit', comp: 'gm', pick: { 'spirit-family': 'gem', 'spirit-share': 'psy' } } }],
  ],
  uses: [
    ['mislead-senses', ['tile.deed', mage('mislead'), 'fight', [cast('mislead')], [{ t: 'use', act: 'mislead-senses' }]]],
    ['awaken-plant', ['tile.deed', druid('awaken'), 'fight', [cast('awaken', gm)], [{ t: 'use', act: 'awaken-plant', opts: { creature: 'awakened-shrub' } }]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 5 круга, часть 1, из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, more] of DRAWER.filter((_, i) => i % 3 === k)) {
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

/** Бьёт и ещё путает мысли: сцена ждёт, пока окно броска закроется. @type {[string, () => any, boolean][]} */
const BLOWS = [['synaptic-static', mage('synaptic-static'), true]];
for (const [where, inner] of /** @type {[string, boolean][]} */ ([['на «Бое»', false], ['из шторки', true]])) test(`удар со своей сценой, ${where}: играет после окна броска`, async () => {
  assert.deepEqual([...new Set(BLOWS.map((x) => x[0]))].sort(), scenes.AFTER.slice().sort());
  const server = await startServer(), browser = await launch({ tray: true });
  try {
    const bad = /** @type {string[]} */ ([]);
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, hit] of BLOWS.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), 'fight&roll=auto', { viewport: { width: 402, height: 778 } });
        if (inner) await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const seen = await press(page, page.locator(inner ? `.is-open .ft-card[data-spell="${id}"]` : `.sheet-pane .ft-card[data-atk="${id}"]`).first(), [hit ? 'Попал' : 'Мимо', 'Готово', 'Бросить', 'Использовать']).catch((e) => [String(e).slice(0, 200)]);
        if (seen.some((x) => x === 'шторка' || x === 'tile.deed') !== hit) bad.push(`${id}, ${hit ? 'попал' : 'мимо'}: ${seen.join(', ') || 'тишина'}`);
        if (errors.length) bad.push(`${id}: ${errors.join('; ')}`);
        await ctx.close();
      }
    }));
    assert.deepEqual(bad, []);
  } finally { await browser.close(); await server.close(); }
});

test('броски этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['enervation-more', 'wall-of-light-ray', 'dream-nightmare', 'geas-pain', 'wrath-of-nature-rock']) assert.match(BOOK[id][0], /^spells5a-/, id);
});

test('что выбрали, то сцена и рисует: семейство дракона берётся у самого призванного', () => {
  const face = (/** @type {any} */ state) => /** @type {any} */ ({ hero: { state }, sheet: {} });
  const id = 'summon-draconic-spirit', pick = { 'spirit-family': 'gem' }, b = face({ conc: { id }, act: [{ id, conc: true }], sum: [{ uid: 's1', id: 'draconic-spirit', via: id, pick }] });
  const d = deedOf(face({}), b, cast(id, { opts: { creature: 'draconic-spirit', pick } }));
  assert.deepEqual([d?.kind, d?.opts?.creature, d?.opts?.pick], ['hold', ['draconic-spirit'], pick]);
});

test('гость «Планарных уз» нарисован своей роднёй, а оживших вещей столько, сколько призвали', () => {
  assert.deepEqual(['pegasus', 'earth-elemental', 'satyr', 'quasit'].map(kin), ['celestial', 'elemental', 'fey', 'fiend']);
  assert.deepEqual(['tiny', 'medium', 'large', 'huge'].map((s) => hoard({ creature: 'animated-object-' + s }).n), [10, 5, 2, 1]);
  assert.equal(hoard({ creature: Array(14).fill('animated-object-tiny') }).n, 14);
});
