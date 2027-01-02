// ЧАСТЬ «ЗАКЛИНАНИЯ 2 КРУГА, ПОСЛЕДНЯЯ ТРЕТЬ» (engine/ui/live/parts/spells2c.js, spells2c-mats.js, spells2c-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, rich, me, ready, testPart } from '../helpers/live-part.js';
import { bardHero, channelHero, handsHero, lockHero, omenHero } from '../helpers/feature-heroes.js';
import { rangerHero } from '../helpers/rangers.js';
import { past, play, openAt } from '../helpers/live.js';
import { press } from '../helpers/live-press.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { SORC5 } from '../../samples/sorc5.js';
import * as scenes from '../../engine/ui/live/parts/spells2c.js';
import * as mats from '../../engine/ui/live/parts/spells2c-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells2c-rolls.js';
import { deedOf } from '../../engine/ui/live/panel.js';

const sorc = (/** @type {string} */ id) => knows(() => SORC5, 2, 'sorcerer-spells', [id]);
const bard = (/** @type {string} */ id) => knows(() => bardHero(6, 'lore'), 2, 'bard-spells', [id]);
const warlock = (/** @type {string} */ id) => knows(() => lockHero(), 2, 'warlock-spells', [id]);
const priest = (/** @type {string} */ id) => ready(channelHero(), 'cleric', [id]);
const paladin = (/** @type {string} */ id) => ready(handsHero(), 'paladin', [id]);
const mage = (/** @type {string} */ id) => () => { const h = structuredClone(omenHero()); h.state.prep = { wizard: [id, 'shield'] }; h.state.book = { wizard: [id, 'shield'] }; return h; };
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 2, ...more });
const gm = { opts: { comp: 'gm' } };
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['vortex-warp', sorc('vortex-warp')], ['magic-mouth', mage('magic-mouth'), gm], ['gift-of-gab', rich(bard('gift-of-gab'))], ['zone-of-truth', priest('zone-of-truth')], ['arcane-lock', mage('arcane-lock'), gm], ['augury', priest('augury'), gm],
  ['continual-flame', priest('continual-flame'), gm], ['gentle-repose', priest('gentle-repose')], ['jims-glowing-coin', rich(mage('jims-glowing-coin'))], ['nystuls-magic-aura', mage('nystuls-magic-aura')], ['rope-trick', mage('rope-trick')],
  ['warding-bond', priest('warding-bond'), gm], ['find-steed', paladin('find-steed'), { opts: { creature: 'warhorse', as: 'celestial' } }], ['immovable-object', mage('immovable-object'), gm],
];
const alone = (/** @type {string} */ id) => !DRAWER.some((x) => x[0] === id) && !scenes.AFTER.includes(id);

testPart({
  name: 'заклинания 2 круга, часть 3', mats, jobs: 4,
  scenes: { HOLDS: scenes.HOLDS, WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => alone(id))) },
  casts: [
    ['flock-of-familiars', mage('flock-of-familiars'), 2, { opts: { creature: 'owl', creature2: 'same', creature3: 'same', as: 'celestial' } }], ['magic-weapon', mage('magic-weapon'), 2, { opts: { uid: 'o1' } }], ['branding-smite', paladin('branding-smite'), 2],
    ['wristpocket', sorc('wristpocket'), 2], ['ray-of-enfeeblement', warlock('ray-of-enfeeblement'), 3],
  ],
  uses: [
    ['cordon-of-arrows', ['tile.deed', knows(() => rangerHero('hunter'), 4, 'ranger-spells', ['cordon-of-arrows']), 'fight', [], [cast('cordon-of-arrows')]]],
    ['aid', ['tile.deed', priest('aid'), 'fight', [], [cast('aid', me)]]],
    ['fortunes-favor', ['tile.deed', sorc('fortunes-favor'), 'fight', [], [cast('fortunes-favor', { opts: { self: true, comp: 'gm' } })]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 2 круга, часть 3, из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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

/** Бьют и ещё что-то делают с целью: сцена ждёт, пока окно броска закроется. «Мимо» её не играет. @type {[string, () => any, boolean][]} */
const BLOWS = [['tashas-mind-whip', sorc('tashas-mind-whip'), true], ['melfs-acid-arrow', mage('melfs-acid-arrow'), true], ['spiritual-weapon', priest('spiritual-weapon'), true], ['melfs-acid-arrow', mage('melfs-acid-arrow'), false], ['spiritual-weapon', priest('spiritual-weapon'), false]];
for (const [where, inner] of /** @type {[string, boolean][]} */ ([['на «Бое»', false], ['из шторки', true]])) test(`удар со своей сценой, ${where}: играет после окна броска, а после «Мимо» молчит`, async () => {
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

test('удары этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['web-burn', 'cordon-of-arrows-shot', 'branding-smite-hit']) assert.match(BOOK[id][0], /^spells2c-/, id);
});

test('кого призвали, того сцена и рисует: выбор берётся у самого призванного', () => {
  const face = (/** @type {any} */ state) => /** @type {any} */ ({ hero: { state }, sheet: {} });
  const id = 'flock-of-familiars', b = face({ conc: { id }, act: [{ id, conc: true }], sum: [{ uid: 's1', id: 'owl', via: id, as: 'celestial' }] });
  const d = deedOf(face({}), b, cast(id, { opts: { creature: 'owl', as: 'celestial' } }));
  assert.deepEqual([d?.kind, d?.opts?.creature, d?.opts?.as], ['hold', ['owl'], 'celestial']);
});
