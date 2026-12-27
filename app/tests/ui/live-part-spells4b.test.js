// ЧАСТЬ «ЗАКЛИНАНИЯ 4 КРУГА, ПОЛОВИНА ВТОРАЯ» (engine/ui/live/parts/spells4b.js, spells4b-mats.js, spells4b-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { channelHero, handsHero, lockHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { inView } from '../../engine/ui/live/panel.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/spells4b.js';
import * as mats from '../../engine/ui/live/parts/spells4b-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells4b-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {any} h @param {string} id */
const first = (h, id) => {
  const pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
/** Герой дорос до уровня, на котором есть четвёртый круг. @param {any} who @param {number} n */
const upTo = (who, n) => { const h = structuredClone(who); while (h.build.lv.length < n) h.build.lv.push({ cls: h.build.lv[0].cls, hp: 'avg', picks: {} }); return h; };
const has = (/** @type {() => any} */ who, /** @type {string} */ cls) => (/** @type {string} */ id) => () => { const h = structuredClone(who()); h.state.prep = { ...h.state.prep, [cls]: [...new Set([id, ...(h.state.prep?.[cls] || [])])] }; return first(h, id); };
const mag = has(() => WIZ20, 'wizard'), pri = has(() => upTo(channelHero(), 9), 'cleric'), dru = has(() => upTo(starDruid(), 9), 'druid'), pal = has(() => upTo(handsHero(), 14), 'paladin');
const loc = (/** @type {string} */ id) => () => { const h = upTo(lockHero(), 8); h.build.lv[6].picks = { ...h.build.lv[6].picks, 'warlock-spells': [id] }; return first(h, id); };
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 4, ...more });
/** Дорогой компонент разрешил мастер. @param {any} [more] */
const gm = (more = {}) => ({ opts: { comp: 'gm', ...more } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[]][]} */
const DRAWER = [
  ['evards-black-tentacles', mag('evards-black-tentacles'), [cast('evards-black-tentacles')]], ['arcane-eye', mag('arcane-eye'), [cast('arcane-eye')]], ['otilukes-resilient-sphere', mag('otilukes-resilient-sphere'), [cast('otilukes-resilient-sphere')]],
  ['mordenkainens-private-sanctum', mag('mordenkainens-private-sanctum'), [cast('mordenkainens-private-sanctum')]], ['galders-speedy-courier', mag('galders-speedy-courier'), [cast('galders-speedy-courier', gm())]],
  ['stone-shape', mag('stone-shape'), [cast('stone-shape')]], ['fabricate', mag('fabricate'), [cast('fabricate')]], ['leomunds-secret-chest', mag('leomunds-secret-chest'), [cast('leomunds-secret-chest', gm())]],
  ['death-ward', pri('death-ward'), [cast('death-ward', { opts: { self: true } })]], ['divination', pri('divination'), [cast('divination', gm())]], ['find-greater-steed', pal('find-greater-steed'), [cast('find-greater-steed', { opts: { creature: 'pegasus', as: 'celestial' } })]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id)));

testPart({
  name: 'заклинания 4 круга, часть 2', mats, jobs: 4,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    ['control-water', dru('control-water'), 4, { opts: { way: 'whirlpool' } }], ['conjure-minor-elementals', dru('conjure-minor-elementals'), 4, { opts: { creature: 'magma-mephit' } }], ['giant-insect', dru('giant-insect'), 4, { opts: { creature: 'giant-spider' } }],
    ['summon-greater-demon', mag('summon-greater-demon'), 4, gm({ creature: 'barlgura' })], ['summon-construct', mag('summon-construct'), 4, gm({ creature: 'construct-spirit-clay' })], ['phantasmal-killer', mag('phantasmal-killer'), 4], ['shadow-of-moil', loc('shadow-of-moil'), 4, gm()],
    ['aura-of-life', pal('aura-of-life'), 4], ['aura-of-purity', pal('aura-of-purity'), 4], ['staggering-smite', pal('staggering-smite'), 4],
  ],
  uses: [
    ['fire-shield', ['tile.deed', mag('fire-shield'), 'fight', [], [cast('fire-shield', { opts: { way: 'fire' } })]]],
    ['mordenkainens-faithful-hound', ['tile.deed', mag('mordenkainens-faithful-hound'), 'fight', [], [cast('mordenkainens-faithful-hound')]]],
    ['guardian-of-faith', ['tile.deed', pri('guardian-of-faith'), 'fight', [], [cast('guardian-of-faith')]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 4 круга из умений, ${where}: сцена играет на нажатой плитке, плитка видна целиком`, async () => {
  const server = await startServer(), browser = await launch();
  try {
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, who, cmds] of DRAWER.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(who(), [], id), tab, size);
        await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const tile = page.locator(`.is-open .ft-card[data-spell="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        // новая плитка дела в «Умениях» сдвигает список вниз: нажатая не должна уйти под нижние закладки
        await page.evaluate((x) => new MutationObserver(() => {
          if (!document.querySelector('.live-fx.is-panel') || document.body.dataset.seenFx) return;
          const n = /** @type {HTMLElement} */ (document.querySelector(`.is-open .ft-card[data-spell="${x}"]`)), box = /** @type {HTMLElement} */ (n.closest('.mg2-body'));
          document.body.dataset.seenFx = n.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom + 5 ? 'видна' : 'срезана';
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }), id);
        await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
        await play(page, cmds);
        await page.waitForFunction(() => document.body.dataset.seenFx, null, { timeout: 8000 }).catch(() => assert.fail(`${id}: холст эффекта не появился`));
        assert.equal(await page.evaluate(() => document.body.dataset.seenFx), 'видна', id);
        await page.locator('.live-fx').waitFor({ state: 'detached' });
        await still(page);
        assert.deepEqual(await page.evaluate(() => ({ left: document.querySelectorAll('.live-fx, .live-twin').length, hid: [...document.querySelectorAll('.ft-card')].filter((n) => /** @type {HTMLElement} */ (n).style.visibility === 'hidden').length })), { left: 0, hid: 0 }, id);
        assert.deepEqual(errors, [], id);
        await ctx.close();
      }
    }));
  } finally { await browser.close(); await server.close(); }
});

test('плитка под нижними закладками шторки видимой не считается', () => {
  const box = (/** @type {number} */ top, /** @type {number} */ bottom) => ({ getBoundingClientRect: () => ({ top, bottom }) });
  const tile = (/** @type {number} */ top) => /** @type {any} */ ({ ...box(top, top + 51), closest: () => box(100, 716) });
  assert.equal(inView(/** @type {any} */ (box(0, 778)), tile(665)), true);
  assert.equal(inView(/** @type {any} */ (box(0, 778)), tile(721)), false);
});

test('удары этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['control-water-whirl', 'shadow-of-moil-burn', 'fire-shield-burn', 'phantasmal-killer-end', 'staggering-smite-hit']) assert.match(BOOK[id][0], /^spells4b-/, id);
});
