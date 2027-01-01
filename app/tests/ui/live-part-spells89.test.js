// ЧАСТЬ «ЗАКЛИНАНИЯ 8 И 9 КРУГА» (engine/ui/live/parts/spells89.js, spells89-mats.js, spells89-rolls.js): таблица своих дел.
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
import * as scenes from '../../engine/ui/live/parts/spells89.js';
import * as mats from '../../engine/ui/live/parts/spells89-mats.js';
import { BOOK as COMMON } from '../../engine/ui/roll-fx/book.js';
import { BOOK } from '../../engine/ui/live/parts/spells89-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {() => any} who @param {string} id */
const first = (who, id) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
/** До 17 уровня: на нём появляется ячейка 9 круга. @param {any} h @param {string} cls */
const up = (h, cls) => { const lv = h.build.lv; while (lv.length < 17) lv.push({ cls, hp: 'avg', picks: {} }); return h; };
/** Волшебник 17 уровня: заклинание в книге и подготовлено. @param {string} id */
const wiz = (id) => { const h = up(structuredClone(omenHero(16)), 'wizard'); h.state.book.wizard = [id, ...h.state.book.wizard]; return first(ready(h, 'wizard', [id]), id); };
const dru = (/** @type {string} */ id) => first(ready(up(structuredClone(starDruid(16)), 'druid'), 'druid', [id]), id);
/** Жрица 17 уровня. @param {string} id */
const cle = (id) => { const h = up(structuredClone(channelHero()), 'cleric'); return first(ready(h, 'cleric', [id]), id); };
/** Бард 17 уровня: заклинание среди известных. @param {string} id */
const bard = (id) => first(() => { const h = up(structuredClone(bardHero(16, 'lore')), 'bard'), l = h.build.lv[14]; l.picks = { ...l.picks, 'bard-spells': [id] }; return h; }, id);
const cast = (/** @type {string} */ spell, /** @type {number} */ slot, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot, ...more });
/** Дорогой компонент разрешил мастер. @param {any} [o] */
const paid = (o) => ({ opts: { comp: 'gm', ...o } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[], any[]?][]} */
const DRAWER = [
  ['mighty-fortress', wiz('mighty-fortress'), [cast('mighty-fortress', 8, paid())]], ['telepathy', wiz('telepathy'), [cast('telepathy', 8)]], ['power-word-kill', wiz('power-word-kill'), [cast('power-word-kill', 9)]],
  ['power-word-heal', bard('power-word-heal'), [cast('power-word-heal', 9, { opts: { self: false } })]], ['time-stop', wiz('time-stop'), [cast('time-stop', 9)]], ['wish', wiz('wish'), [cast('wish', 9, { opts: { way: 'other' } })]],
  ['astral-projection', wiz('astral-projection'), [cast('astral-projection', 9, paid())]], ['imprisonment', wiz('imprisonment'), [cast('imprisonment', 9, paid({ self: false }))]], ['true-resurrection', cle('true-resurrection'), [cast('true-resurrection', 9, paid())]],
  ['mass-heal', cle('mass-heal'), [cast('mass-heal', 9, { opts: { self: false } })]], ['gate', wiz('gate'), [cast('gate', 9, paid())]], ['mass-polymorph', wiz('mass-polymorph'), [cast('mass-polymorph', 9, paid({ self: false }))]],
  ['true-polymorph', wiz('true-polymorph'), [cast('true-polymorph', 9, { opts: { self: false } })]], ['foresight', wiz('foresight'), [cast('foresight', 9, { opts: { self: true } })]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));
const use = (/** @type {string} */ act) => [{ t: 'use', act }];
const deed = (/** @type {string} */ id, /** @type {any} */ who, /** @type {any[]} */ cmds, /** @type {any[]} */ set = []) => /** @type {[string, any]} */ ([id, ['tile.deed', who(id), 'fight', set, cmds]]);

testPart({
  name: 'заклинания 8 и 9 круга', mats, jobs: 3,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    ['holy-aura', cle('holy-aura'), 8, paid()], ['dark-star', wiz('dark-star'), 8, paid()], ['reality-break', wiz('reality-break'), 8, paid()], ['blade-of-disaster', wiz('blade-of-disaster'), 9], ['storm-of-vengeance', dru('storm-of-vengeance'), 9],
    ['invulnerability', wiz('invulnerability'), 9, paid()], ['weird', wiz('weird'), 9], ['ravenous-void', wiz('ravenous-void'), 9],
  ],
  uses: [
    deed('prismatic-wall', wiz, [cast('prismatic-wall', 9)]), deed('time-ravage', wiz, [cast('time-ravage', 9, paid())]),
    ['reality-break-roll', ['tile.deed', wiz('reality-break'), 'fight', [cast('reality-break', 8, paid())], use('reality-break-roll')]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 8 и 9 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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
  for (const id of Object.keys(BOOK)) assert.match(COMMON[id][0], /^nine-/, id);
});
