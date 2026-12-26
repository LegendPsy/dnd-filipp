// ЧАСТЬ «ЗАГОВОРЫ» (engine/ui/live/parts/cantrips.js, cantrips-mats.js, cantrips-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, testPart } from '../helpers/live-part.js';
import { channelHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { SORC5 } from '../../samples/sorc5.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { apply } from '../../engine/core/apply.js';
import * as scenes from '../../engine/ui/live/parts/cantrips.js';
import * as mats from '../../engine/ui/live/parts/cantrips-mats.js';

const rules = makeRules(rules2014());
const sorc = (/** @type {string} */ id) => knows(() => SORC5, 0, 'sorcerer-cantrips', [id, 'fire-bolt', 'ray-of-frost', 'mending']);
const druid = (/** @type {string} */ id) => knows(starDruid, 0, 'druid-cantrips', [id, 'thorn-whip']);
const priest = (/** @type {string} */ id) => knows(channelHero, 0, 'cleric-cantrips', [id, 'sacred-flame', 'light']);
const sage = knows(() => WIZ20, 0, 'wizard-cantrips', ['encode-thoughts', 'fire-bolt', 'light']);
/** Клинку нужно оружие в руке. @param {string} id */
const blade = (id) => () => { const h = sorc(id)(), d = h.bag.items.find((/** @type {any} */ x) => x.id === 'dagger'); d.eq = 'main'; return h; };
/** Заговор первой плиткой «Боя», если ему там есть место. @param {string} id @param {() => any} who */
const first = (id, who) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of ['action', 'bonus', 'reaction']) {
    const x = pl[f].all.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (!x) continue;
    const r = apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 6) }, rules);
    assert.ok(!r.no, `${id}: ${JSON.stringify(r.no)}`);
    return r.hero;
  }
  return null;
};
/** @type {[string, () => any, any?][]} */
const USES = [
  ['blade-ward', sorc('blade-ward'), me], ['booming-blade', blade('booming-blade')], ['green-flame-blade', blade('green-flame-blade')], ['mage-hand', sorc('mage-hand')],
  ['produce-flame', druid('produce-flame'), { opts: { way: 'hold' } }], ['magic-stone', druid('magic-stone')], ['shillelagh', druid('shillelagh')],
];
/** На «Бое» этим заговорам места нет, они играют в правой шторке. @type {[string, () => any][]} */
const DRAWER = [
  ...['control-flames', 'shape-water', 'mold-earth', 'gust', 'minor-illusion', 'prestidigitation', 'message'].map((id) => /** @type {[string, () => any]} */ ([id, sorc(id)])),
  ['encode-thoughts', sage], ['thaumaturgy', priest('thaumaturgy')], ['spare-the-dying', priest('spare-the-dying')], ['druidcraft', druid('druidcraft')],
];

testPart({
  name: 'заговоры', mats, jobs: 3,
  scenes: { HOLDS: scenes.HOLDS, WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => !DRAWER.some((x) => x[0] === id))) },
  casts: [['create-bonfire', first('create-bonfire', sorc('create-bonfire')), 0], ['dancing-lights', first('dancing-lights', sorc('dancing-lights')), 0]],
  uses: USES.map(([id, who, more]) => [id, ['tile.deed', first(id, who), 'fight', [], [{ t: 'cast', spell: id, ...more }]]]),
});

test('заговоры правой шторки: сцена играет на своей плитке и уходит без следа', async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who] of DRAWER.filter((_, i) => i % 3 === k)) {
        assert.equal(first(id, who)(), null, `${id}: теперь есть и на «Бое», ему место в общей таблице`);
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), 'fight');
        await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.open());
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await play(page, [{ t: 'cast', spell: id }]);
        assert.ok(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.livePanel), `${id}: шторка сцену не взяла`);
        await page.locator('.live-fx.is-panel').waitFor({ state: 'attached' });
        await page.locator('.live-fx').waitFor({ state: 'detached' });
        await still(page);
        assert.deepEqual(await page.evaluate(() => ({ left: document.querySelectorAll('.live-fx, .live-twin').length, hid: [...document.querySelectorAll('.ft-card')].filter((n) => /** @type {HTMLElement} */ (n).style.visibility === 'hidden').length })), { left: 0, hid: 0 }, id);
        assert.deepEqual(errors, [], id);
        await ctx.close();
      }
    }));
  } finally { await browser.close(); await server.close(); }
});
