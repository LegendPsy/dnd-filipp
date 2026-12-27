// ЧАСТЬ «ЗАКЛИНАНИЯ 7 И 8 КРУГА» (engine/ui/live/parts/spells78.js, spells78-mats.js, spells78-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ready, testPart } from '../helpers/live-part.js';
import { bardHero, channelHero, omenHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/spells78.js';
import * as mats from '../../engine/ui/live/parts/spells78-mats.js';
import { BOOK as COMMON } from '../../engine/ui/roll-fx/book.js';
import { BOOK } from '../../engine/ui/live/parts/spells78-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {() => any} who @param {string} id */
const first = (who, id) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
/** Волшебник 16 уровня: заклинание в книге и подготовлено. @param {string} id */
const wiz = (id) => { const h = structuredClone(omenHero(16)); h.state.book.wizard = [id, ...h.state.book.wizard]; return first(ready(h, 'wizard', [id]), id); };
const dru = (/** @type {string} */ id) => first(ready(starDruid(16), 'druid', [id]), id);
/** Жрица 16 уровня. @param {string} id */
const cle = (id) => { const h = structuredClone(channelHero()), lv = h.build.lv; while (lv.length < 16) lv.push({ cls: 'cleric', hp: 'avg', picks: {} }); return first(ready(h, 'cleric', [id]), id); };
/** Бард 16 уровня: заклинание среди известных. @param {string} id */
const bard = (id) => first(() => { const h = structuredClone(bardHero(16, 'lore')), l = h.build.lv[14]; l.picks = { ...l.picks, 'bard-spells': [id] }; return h; }, id);
const cast = (/** @type {string} */ spell, /** @type {number} */ slot, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot, ...more });
/** Дорогой компонент разрешил мастер. @param {any} [o] */
const paid = (o) => ({ opts: { comp: 'gm', ...o } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[], any[]?][]} */
const DRAWER = [
  ['symbol', wiz('symbol'), [cast('symbol', 7, paid({ way: 'fear' }))]], ['resurrection', cle('resurrection'), [cast('resurrection', 7, paid({ way: 'old' }))]], ['clone', wiz('clone'), [cast('clone', 8, paid())]],
  ['simulacrum', wiz('simulacrum'), [cast('simulacrum', 7, paid())]], ['create-magen', wiz('create-magen'), [cast('create-magen', 7, paid({ way: 'demos' }))]], ['sequester', wiz('sequester'), [cast('sequester', 7, paid())]],
  ['mordenkainens-magnificent-mansion', wiz('mordenkainens-magnificent-mansion'), [cast('mordenkainens-magnificent-mansion', 7, paid())]], ['demiplane', wiz('demiplane'), [cast('demiplane', 8)]], ['temple-of-the-gods', cle('temple-of-the-gods'), [cast('temple-of-the-gods', 7, paid())]],
  ['antipathy-sympathy', wiz('antipathy-sympathy'), [cast('antipathy-sympathy', 8)]], ['glibness', bard('glibness'), [cast('glibness', 8)]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));
const use = (/** @type {string} */ act) => [{ t: 'use', act }];
const magen = (/** @type {string} */ way) => /** @type {[string, any]} */ ([`create-magen-${way}`, ['tile.deed', wiz('create-magen'), 'fight', [cast('create-magen', 7, paid({ way }))], use(`create-magen-${way}`)]]);

testPart({
  name: 'заклинания 7 и 8 круга', mats, jobs: 3,
  scenes: { HOLDS: scenes.HOLDS, WAYS: far(scenes.WAYS) },
  casts: [
    ['mordenkainens-sword', wiz('mordenkainens-sword'), 7, paid()], ['project-image', wiz('project-image'), 7, paid()], ['conjure-celestial', cle('conjure-celestial'), 7, { opts: { creature: 'pegasus' } }], ['tether-essence', wiz('tether-essence'), 7, paid()],
    ['dominate-monster', wiz('dominate-monster'), 8], ['earthquake', dru('earthquake'), 8], ['incendiary-cloud', wiz('incendiary-cloud'), 8], ['control-weather', dru('control-weather'), 8], ['maddening-darkness', wiz('maddening-darkness'), 8],
    ['tsunami', dru('tsunami'), 8], ['animal-shapes', dru('animal-shapes'), 8, { opts: { self: false } }], ['antimagic-field', wiz('antimagic-field'), 8], ['illusory-dragon', wiz('illusory-dragon'), 8, { opts: { type: 'fire' } }], ['maze', wiz('maze'), 8],
  ],
  uses: [
    ['prismatic-spray', ['tile.deed', wiz('prismatic-spray'), 'fight', [], [cast('prismatic-spray', 7)]]], ['divine-word', ['tile.deed', cle('divine-word'), 'fight', [], [cast('divine-word', 7, { opts: { self: false } })]]],
    ['power-word-stun', ['tile.deed', wiz('power-word-stun'), 'fight', [], [cast('power-word-stun', 8)]]], ['mind-blank', ['tile.deed', wiz('mind-blank'), 'fight', [], [cast('mind-blank', 8, { opts: { self: true } })]]],
    ['project-image-senses', ['tile.deed', wiz('project-image'), 'fight', [cast('project-image', 7, paid())], use('project-image-senses')]], magen('demos'), magen('galvan'), magen('hypnos'),
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 7 и 8 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, cmds, set = []] of DRAWER.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), set, id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, cmds);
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

test('удары этих заклинаний рисуются своей формой, а не общей', () => {
  for (const id of Object.keys(BOOK)) assert.match(COMMON[id][0], /^seven-/, id);
});
