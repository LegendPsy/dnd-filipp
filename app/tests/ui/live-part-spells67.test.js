// ЧАСТЬ «ЗАКЛИНАНИЯ 6 И 7 КРУГА» (engine/ui/live/parts/spells67.js, spells67-mats.js, spells67-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { omenHero, starDruid } from '../helpers/feature-heroes.js';
import { domainHero } from '../helpers/cleric2.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import * as scenes from '../../engine/ui/live/parts/spells67.js';
import * as mats from '../../engine/ui/live/parts/spells67-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells67-rolls.js';

const mage = (/** @type {string} */ id) => () => { const h = structuredClone(omenHero(14)); h.state.prep = { wizard: [id, 'shield'] }; h.state.book = { wizard: [id, 'shield'] }; return h; };
const druid = (/** @type {string} */ id) => () => { const h = structuredClone(starDruid(14)); h.state.prep = { ...h.state.prep, druid: [id, ...(h.state.prep?.druid || [])] }; return h; };
const priest = (/** @type {string} */ id) => () => { const h = structuredClone(domainHero('peace', { n: 14 })); h.state.prep = { ...h.state.prep, cleric: [id, ...(h.state.prep?.cleric || [])] }; return h; };
const SIX = new Set(['magic-jar', 'create-homunculus', 'planar-ally', 'word-of-recall', 'drawmijs-instant-summons', 'contingency', 'forbiddance', 'druid-grove', 'otilukes-freezing-sphere', 'primordial-ward', 'gravity-fissure']);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: SIX.has(spell) ? 6 : 7, ...more });
const gm = { opts: { comp: 'gm' } };
/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any?][]} */
const DRAWER = [
  ['magic-jar', mage('magic-jar'), gm], ['create-homunculus', mage('create-homunculus'), gm], ['planar-ally', priest('planar-ally'), { opts: { creature: 'deva' } }], ['word-of-recall', priest('word-of-recall')],
  ['etherealness', mage('etherealness')], ['dream-of-the-blue-veil', mage('dream-of-the-blue-veil')], ['drawmijs-instant-summons', mage('drawmijs-instant-summons'), gm], ['contingency', () => { const h = mage('contingency')(); h.state.prep.wizard.push('mirror-image'); h.state.book.wizard.push('mirror-image'); return h; }, { opts: { comp: 'gm', when: 'у меня 0 хитов', inner: 'mirror-image' } }],
  ['forbiddance', priest('forbiddance'), { opts: { comp: 'gm', type: 'rad' } }], ['druid-grove', druid('druid-grove'), gm], ['mirage-arcane', mage('mirage-arcane')],
  ['regenerate', druid('regenerate'), { opts: { self: false } }], // накладывают минуту: на «Бое» только то, что успеть за ход
];
/** Дела из шторки, которые держатся на уже наложенном: их проверяет отдельный тест ниже. */
const LATER = ['create-homunculus-share', ...['acid', 'cold', 'fire', 'elec', 'snd'].map((x) => 'primordial-ward-' + x)];
const alone = (/** @type {string} */ id) => !DRAWER.some((x) => x[0] === id) && !LATER.includes(id);

/** Без концентрации: сцена на нажатой плитке «Боя». @type {[string, () => any, any?][]} */
const LAID = [
  ['gravity-fissure', mage('gravity-fissure')], ['otilukes-freezing-sphere', mage('otilukes-freezing-sphere'), { opts: { way: 'hold' } }],
  ...['crown-of-stars', 'finger-of-death', 'power-word-pain', 'teleport'].map((id) => /** @type {[string, () => any]} */ ([id, mage(id)])), ...['forcecage', 'plane-shift'].map((id) => /** @type {[string, () => any, any]} */ ([id, mage(id), gm])),
];

testPart({
  name: 'заклинания 6 и 7 круга', mats, jobs: 4,
  scenes: { HOLDS: scenes.HOLDS, WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => alone(id))) },
  casts: [
    ['primordial-ward', druid('primordial-ward'), 6], ['blade-barrier', priest('blade-barrier'), 6], ['tensers-transformation', mage('tensers-transformation'), 6], ['wall-of-ice', mage('wall-of-ice'), 6],
    ...['reverse-gravity', 'whirlwind', 'delayed-blast-fireball'].map((id) => /** @type {[string, () => any, number]} */ ([id, mage(id), 7])), ['draconic-transformation', mage('draconic-transformation'), 7, gm],
  ],
  uses: [
    ...LAID.map(([id, who, more]) => /** @type {[string, import('../helpers/live.js').Play]} */ ([id, ['tile.deed', who, 'fight', [], [cast(id, more)]]])),
    ['finger-of-death-zombie', ['tile.deed', mage('finger-of-death'), 'fight', [cast('finger-of-death')], [{ t: 'use', act: 'finger-of-death-zombie' }]]],
  ],
});

/** Дело, герой, что было до него, команда и плитка, на которой играет. @type {[string, () => any, any[], any, string][]} */
const INNER = [
  ...DRAWER.map(([id, who, more]) => /** @type {[string, () => any, any[], any, string]} */ ([id, who, [], cast(id, more), `[data-spell="${id}"]`])),
  ['create-homunculus-share', mage('create-homunculus'), [cast('create-homunculus', gm)], { t: 'use', act: 'create-homunculus-share', opts: { n: 3 } }, '[data-act="create-homunculus-share"]'],
  // неуязвимость отмечают вместе с уроном (ОЩ-187), концентрацию отдают сами: играет она, а не общее «сорвалась»
  ...['acid', 'cold', 'fire', 'elec', 'snd'].map((x) => /** @type {[string, () => any, any[], any, string]} */ ([`primordial-ward-${x}`, druid('primordial-ward'), [cast('primordial-ward')], { t: 'hp.damage', n: 5, type: x, dodge: true, by: `primordial-ward-${x}` }, `[data-act="primordial-ward-${x}"]`])),
];
/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 6 и 7 круга, из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2, 3].map(async (k) => {
      for (const [id, who, was, deed, at] of INNER.filter((_, i) => i % 4 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), was, id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card${at}`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, [deed]);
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

test('броски этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['otilukes-freezing-sphere', 'otilukes-freezing-sphere-throw', 'wall-of-ice', 'blade-barrier', 'forbiddance', 'gravity-fissure', 'crown-of-stars-shot', 'draconic-transformation', 'draconic-transformation-breath', 'finger-of-death', 'teleport', 'whirlwind', 'regenerate', 'delayed-blast-fireball-blast', 'create-homunculus-share']) assert.match(BOOK[id][0], /^spells67-/, id);
});

test('у каждой плитки, что держит заклинание, своё вещество; у каждой неуязвимости тоже', () => {
  const all = [...Object.keys(scenes.HOLDS), ...Object.keys(scenes.WAYS)].filter((id) => !['planar-ally', 'word-of-recall'].includes(id));
  for (const id of all) assert.ok(/** @type {any} */ (mats.MATS)[id], id);
});
