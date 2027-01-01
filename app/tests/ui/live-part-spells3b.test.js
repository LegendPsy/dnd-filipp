// ЧАСТЬ «ЗАКЛИНАНИЯ 3 КРУГА, ПОЛОВИНА ВТОРАЯ» (engine/ui/live/parts/spells3b.js, spells3b-mats.js, spells3b-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { channelHero, handsHero, stalkerHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { bleeds, deedOf } from '../../engine/ui/live/panel.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/spells3b.js';
import * as mats from '../../engine/ui/live/parts/spells3b-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells3b-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {() => any} who @param {string} id */
const first = (who, id) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
const mag = (/** @type {string} */ id) => first(ready(WIZ20, 'wizard', [id]), id);
const pri = (/** @type {string} */ id) => first(ready(channelHero(), 'cleric', [id]), id);
const dru = (/** @type {string} */ id) => first(ready(starDruid(), 'druid', [id]), id);
/** Паладину до третьего круга нужен девятый уровень. */
const knight = () => { const h = structuredClone(/** @type {any} */ (handsHero())); while (h.build.lv.length < 10) h.build.lv.push({ cls: h.build.lv[0].cls, hp: 'avg', picks: {} }); return h; };
const pal = (/** @type {string} */ id) => first(ready(knight(), 'paladin', [id]), id);
const ran = (/** @type {string} */ id) => first(knows(() => stalkerHero(11), 8, 'ranger-spells', [id]), id);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 3, ...more });
/** Дорогой компонент разрешил мастер. */
const paid = { opts: { comp: 'gm' } };
const act = (/** @type {string} */ id) => [{ t: 'use', act: id }];
const gm = (/** @type {string} */ creature) => ({ opts: { comp: 'gm', creature } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[], any[]?][]} */
const DRAWER = [
  ['speak-with-dead', pri('speak-with-dead'), [cast('speak-with-dead')]], ['fast-friends', mag('fast-friends'), [cast('fast-friends')]], ['remove-curse', pri('remove-curse'), [cast('remove-curse')]],
  ['motivational-speech', pri('motivational-speech'), [cast('motivational-speech', me)]], ['motivational-speech-anger', pri('motivational-speech'), act('motivational-speech-anger'), [cast('motivational-speech', me)]],
  ['linked-glyphs', mag('linked-glyphs'), [cast('linked-glyphs', paid)]], ['revivify', pri('revivify'), [cast('revivify', paid)]], ['galders-tower', mag('galders-tower'), [cast('galders-tower')]],
  ['life-transference', mag('life-transference'), [cast('life-transference')]], ['create-food-and-water', pri('create-food-and-water'), [cast('create-food-and-water')]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));

testPart({
  name: 'заклинания 3 круга, часть 2', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    ['slow', mag('slow'), 3], ['vampiric-touch', mag('vampiric-touch'), 3], ['bestow-curse', mag('bestow-curse'), 3, { opts: { way: 'str' } }], ['call-lightning', dru('call-lightning'), 3], ['lightning-arrow', ran('lightning-arrow'), 3],
    ['blinding-smite', pal('blinding-smite'), 3], ['wall-of-sand', mag('wall-of-sand'), 3], ['elemental-weapon', pal('elemental-weapon'), 3, { opts: { type: 'fire', uid: 'other' } }], ['spirit-guardians', pri('spirit-guardians'), 3, { opts: { type: 'rad' } }],
    ['spirit-shroud', mag('spirit-shroud'), 3, { opts: { type: 'cold' } }], ['summon-lesser-demons', mag('summon-lesser-demons'), 3], ['summon-shadowspawn', mag('summon-shadowspawn'), 3, gm('shadow-spirit-fear')], ['summon-undead', mag('summon-undead'), 3, gm('undead-spirit-ghostly')],
    ['aura-of-vitality', pal('aura-of-vitality'), 3], ['beacon-of-hope', pri('beacon-of-hope'), 3, { opts: { self: true } }], ['crusaders-mantle', pal('crusaders-mantle'), 3],
  ],
  uses: [
    ...['glyph-of-warding', 'magic-circle'].map((id) => /** @type {[string, any]} */ ([id, ['tile.deed', pri(id), 'fight', [], [cast(id, paid)]]])),
    ...['leomunds-tiny-hut', 'phantom-steed', 'tiny-servant'].map((id) => /** @type {[string, any]} */ ([id, ['tile.deed', mag(id), 'fight', [], [cast(id)]]])),
    ['meld-into-stone', ['tile.deed', dru('meld-into-stone'), 'fight', [], [cast('meld-into-stone')]]],
    ['animate-dead', ['tile.deed', pri('animate-dead'), 'fight', [], [cast('animate-dead', { opts: { creature: 'zombie' } })]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 3 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, cmds, set = []] of DRAWER.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), set, id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card:is([data-spell="${id}"], [data-act="${id}"])`).first();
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

test('удары этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['bestow-curse-necro', 'glyph-of-warding-blast', 'spirit-shroud-hit', 'lightning-arrow-hit', 'aura-of-vitality-heal', 'blinding-smite-hit']) assert.match(BOOK[id][0], /^spells3b-/, id);
});

test('сцена знает, кого позвали, а отданные хиты — дело заклинания, не рана', () => {
  const h = mag('summon-shadowspawn')(), cmd = cast('summon-shadowspawn', gm('shadow-spirit-fear')), after = /** @type {any} */ (apply(h, cmd, rules, {})).hero;
  const face = (/** @type {any} */ hero) => /** @type {any} */ ({ hero, sheet: derive(hero, rules), tab: 'fight' });
  assert.deepEqual(deedOf(face(h), face(after), cmd)?.opts?.creature, ['shadow-spirit-fear']);
  assert.equal(bleeds(cast('life-transference'), rules), true);
  assert.equal(bleeds(cast('slow'), rules), false);
});
