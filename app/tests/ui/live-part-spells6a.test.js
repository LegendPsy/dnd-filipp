// ЧАСТЬ «ЗАКЛИНАНИЯ 6 КРУГА, ПОЛОВИНА ПЕРВАЯ» (engine/ui/live/parts/spells6a.js, spells6a-mats.js, spells6a-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ready, testPart } from '../helpers/live-part.js';
import { omenHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/spells6a.js';
import * as mats from '../../engine/ui/live/parts/spells6a-mats.js';
import { BOOK as COMMON } from '../../engine/ui/roll-fx/book.js';
import { BOOK } from '../../engine/ui/live/parts/spells6a-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {() => any} who @param {string} id */
const first = (who, id) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
/** Волшебник 11 уровня: заклинание в книге и подготовлено. @param {string} id */
const wiz = (id) => { const h = structuredClone(omenHero(11)); h.state.book.wizard = [id, ...h.state.book.wizard]; return first(ready(h, 'wizard', [id]), id); };
const dru = (/** @type {string} */ id) => first(ready(starDruid(11), 'druid', [id]), id);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 6, ...more });
/** Дорогой компонент разрешил мастер. @param {any} [o] */
const paid = (o) => ({ opts: { comp: 'gm', ...o } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[], any[]?][]} */
const DRAWER = [
  ['mass-suggestion', wiz('mass-suggestion'), [cast('mass-suggestion')]], ['true-seeing', wiz('true-seeing'), [cast('true-seeing', paid({ self: true }))]], ['scatter', wiz('scatter'), [cast('scatter')]],
  ['create-undead', wiz('create-undead'), [cast('create-undead', paid({ creature: 'ghoul' }))]], ['guards-and-wards', wiz('guards-and-wards'), [cast('guards-and-wards', paid())]], ['programmed-illusion', wiz('programmed-illusion'), [cast('programmed-illusion', paid())]],
  ['heroes-feast', dru('heroes-feast'), [cast('heroes-feast', paid({ self: true }))]], ['transport-via-plants', dru('transport-via-plants'), [cast('transport-via-plants')]], ['wind-walk', dru('wind-walk'), [cast('wind-walk')]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));
const cage = [cast('soul-cage', paid())];
const use = (/** @type {string} */ act) => [{ t: 'use', act }];

testPart({
  name: 'заклинания 6 круга, часть 1', mats, jobs: 3,
  scenes: { HOLDS: scenes.HOLDS, WAYS: far(scenes.WAYS) },
  casts: [
    ['eyebite', wiz('eyebite'), 6, { opts: { way: 'asleep' } }], ['investiture-of-flame', wiz('investiture-of-flame'), 6], ['investiture-of-ice', wiz('investiture-of-ice'), 6], ['investiture-of-stone', wiz('investiture-of-stone'), 6],
    ['investiture-of-wind', wiz('investiture-of-wind'), 6], ['arcane-gate', wiz('arcane-gate'), 6], ['mental-prison', wiz('mental-prison'), 6], ['move-earth', dru('move-earth'), 6], ['sunbeam', dru('sunbeam'), 6],
    ['tashas-otherworldly-guise', wiz('tashas-otherworldly-guise'), 6, paid({ way: 'upper' })], ['find-the-path', dru('find-the-path'), 6, paid()], ['fizbans-platinum-shield', wiz('fizbans-platinum-shield'), 6, paid({ self: true })],
    ['flesh-to-stone', wiz('flesh-to-stone'), 6], ['globe-of-invulnerability', wiz('globe-of-invulnerability'), 6], ['ottos-irresistible-dance', wiz('ottos-irresistible-dance'), 6],
    ['conjure-fey', dru('conjure-fey'), 6, { opts: { creature: 'dryad' } }],
    ['summon-fiend', wiz('summon-fiend'), 6, paid({ creature: 'fiendish-spirit-demon' })], ['wall-of-thorns', dru('wall-of-thorns'), 6],
  ],
  uses: [
    ['heal', ['tile.deed', dru('heal'), 'fight', [], [cast('heal', { opts: { self: false } })]]], ['bones-of-the-earth', ['tile.deed', dru('bones-of-the-earth'), 'fight', [], [cast('bones-of-the-earth')]]], ['soul-cage', ['tile.deed', wiz('soul-cage'), 'fight', [], cage]],
    ['soul-cage-ask', ['tile.deed', wiz('soul-cage'), 'fight', cage, use('soul-cage-ask')]], ['soul-cage-skill', ['tile.deed', wiz('soul-cage'), 'fight', cage, use('soul-cage-skill')]], ['soul-cage-eyes', ['tile.deed', wiz('soul-cage'), 'fight', cage, use('soul-cage-eyes')]],
    ['wind-walk-cloud', ['tile.deed', dru('wind-walk'), 'fight', [cast('wind-walk')], use('wind-walk-cloud')]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 6 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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
  for (const id of Object.keys(BOOK)) assert.match(COMMON[id][0], /^six-/, id);
});
