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
/** Сами на «Бой» не встают, но игрок может их туда поставить (быстрые): играют и плиткой «Боя», и в правой шторке. @type {[string, () => any][]} */
const DRAWER = [
  ...['control-flames', 'shape-water', 'mold-earth', 'gust', 'minor-illusion', 'prestidigitation', 'message'].map((id) => /** @type {[string, () => any]} */ ([id, sorc(id)])),
  ['encode-thoughts', sage], ['thaumaturgy', priest('thaumaturgy')], ['spare-the-dying', priest('spare-the-dying')], ['druidcraft', druid('druidcraft')],
];

/** Что именно делает заговор: вопрос приложения, без ответа он не накладывается. @type {Record<string, any>} */
const WAY = Object.fromEntries(Object.entries({ 'control-flames': 'shape', 'shape-water': 'shape', 'mold-earth': 'draw', prestidigitation: 'mark', thaumaturgy: 'voice' }).map(([id, way]) => [id, { opts: { way } }]));

testPart({
  name: 'заговоры', mats, jobs: 4,
  scenes,
  casts: [['create-bonfire', first('create-bonfire', sorc('create-bonfire')), 0], ['dancing-lights', first('dancing-lights', sorc('dancing-lights')), 0]],
  uses: [...USES, ...DRAWER].map(([id, who, more]) => [id, ['tile.deed', first(id, who), 'fight', [], [{ t: 'cast', spell: id, ...WAY[id], ...more }]]]),
});

/** Телефон: правая шторка. Компьютер: страница «Умения», рядом с ней всегда открыта колонка бросков. @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заговоры умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who] of DRAWER.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        // короткая сцена под нагрузкой успевает кончиться раньше взгляда: след о том, что холст был, остаётся на листе
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.live-fx.is-panel')) document.body.dataset.seenFx = '1'; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
        // нажали плитку: окно заклинания здесь не нужно
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, [{ t: 'cast', spell: id, ...WAY[id] }]);
        assert.ok(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.livePanel), `${id}: эффект молчит`);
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
