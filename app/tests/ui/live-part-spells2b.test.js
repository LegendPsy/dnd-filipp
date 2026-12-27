// ЧАСТЬ «ЗАКЛИНАНИЯ 2 КРУГА, ВТОРАЯ ТРЕТЬ» (engine/ui/live/parts/spells2b*.js, порция 3.12): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { SORC5 } from '../../samples/sorc5.js';
import * as scenes from '../../engine/ui/live/parts/spells2b.js';
import * as mats from '../../engine/ui/live/parts/spells2b-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/spells2b-rolls.js';

const sorc = (/** @type {string} */ id) => knows(() => SORC5, 0, 'sorcerer-spells', [id, 'shield']);
const druid = (/** @type {string} */ id) => ready(starDruid(), 'druid', [id]);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 2, ...more });
const gm = { opts: { way: 'athletics', comp: 'gm' } };
/** Держат вниманием: заклинание, чьё оно, выбор. @type {[string, (id: string) => () => any, any?][]} */
const HOLDS = [
  ['shadow-blade', sorc], ['spider-climb', sorc, me], ['warp-sense', sorc], ['pass-without-trace', druid], ['spike-growth', druid], ['skywrite', sorc], ['barkskin', druid, me],
  ['heat-metal', druid], ['silence', druid], ['beast-sense', druid], ['healing-spirit', druid], ['summon-beast', druid, { opts: { creature: 'bestial-spirit-land', comp: 'gm' } }],
  ['blur', sorc], ['calm-emotions', sorc], ['dragons-breath', sorc, { opts: { type: 'fire', self: true } }], ['enlarge-reduce', sorc, { opts: { way: 'enlarge', self: true } }], ['flame-blade', druid],
  ['flaming-sphere', druid], ['levitate', sorc], ['maximilians-earthen-grasp', sorc],
];
/** Играют на нажатой плитке в правой шторке: на «Бое» им места нет, а «Смена обличья» меняет сам лист. @type {[string, () => any, any?][]} */
const DRAWER = [['enthrall', sorc('enthrall')], ['borrowed-knowledge', sorc('borrowed-knowledge'), gm], ['find-traps', druid('find-traps')], ['warp-sense', sorc('warp-sense')], ['pass-without-trace', druid('pass-without-trace')], ['beast-sense', druid('beast-sense')]];
const deep = ['enthrall', 'borrowed-knowledge', 'find-traps'];

testPart({
  name: 'заклинания 2 круга, часть 2', mats, jobs: 6,
  scenes: { HOLDS: Object.fromEntries(Object.entries(scenes.HOLDS).filter(([id]) => id !== 'alter-self')), WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => !deep.includes(id))) },
  casts: HOLDS.map(([id, who, more]) => [id, who(id), 2, more]),
  uses: [
    ['protection-from-poison', ['tile.deed', druid('protection-from-poison'), 'fight', [], [cast('protection-from-poison', me)]]],
    ['wither-and-bloom', ['tile.deed', druid('wither-and-bloom'), 'fight', [], [cast('wither-and-bloom')]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false }, 'fight']];
for (const [where, size, tab] of PLACES) test(`заклинания 2 круга из правой шторки, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch(), wide = where === 'компьютер';
  // смена обличья на телефоне меняет сам лист и играет на нём, на компьютере лист рядом и не закрыт
  const list = [...DRAWER, ...(wide ? /** @type {typeof DRAWER} */ ([['alter-self', sorc('alter-self'), { opts: { way: 'aquatic' } }]]) : [])];
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, more] of list.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), tab, size);
        if (!wide) await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.mg-layer .ft-card[data-spell="${id}"]:visible`).first();
        await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(350);
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; if (document.querySelector('.sheet-pane')?.getAnimations().length) document.body.dataset.flip = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, [cast(id, more)]);
        await page.waitForFunction(() => document.body.dataset.seenFx, null, { timeout: 8000 }).catch(() => assert.fail(`${id}: в шторке эффект молчит`));
        await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
        await still(page);
        assert.deepEqual(await page.evaluate(() => ({ left: document.querySelectorAll('.live-fx, .live-twin').length, hid: [...document.querySelectorAll('.ft-card')].filter((n) => /** @type {HTMLElement} */ (n).style.visibility === 'hidden').length })), { left: 0, hid: 0 }, id);
        assert.deepEqual(errors, [], id);
        await ctx.close();
      }
    }));
  } finally { await browser.close(); await server.close(); }
});

test('смена обличья на телефоне играет на самом листе', async () => {
  const server = await startServer(), browser = await launch();
  try {
    const { ctx, page, errors } = await openAt(browser, server, past(sorc('alter-self')(), [], 'alter-self'), 'fight');
    await play(page, [cast('alter-self', { opts: { way: 'weapons' } })]);
    await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 6000 });
    await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
    assert.deepEqual(errors, []);
    await ctx.close();
  } finally { await browser.close(); await server.close(); }
});

test('заклинания 2 круга: у каждого броска есть форма, у разных дел она разная', () => {
  for (const [id, [form]] of Object.entries(BOOK)) assert.ok(FORMS[form] || ['heat', 'grip'].includes(form), id);
  const own = ['shadow-blade-hit', 'flame-blade-hit', 'flaming-sphere-ram', 'healing-spirit-heal', 'dragons-breath-blow', 'wither-and-bloom-heal', 'maximilians-earthen-grasp-crush'].map((id) => BOOK[id][0]);
  assert.equal(new Set(own).size, own.length);
  assert.equal(Object.keys(FORMS).length, own.length);
});
