// ЧАСТЬ «ЗАКЛИНАНИЯ 5 КРУГА, ПОЛОВИНА ВТОРАЯ» (engine/ui/live/parts/spells5b.js, spells5b-mats.js, spells5b-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { knows, ready, testPart } from '../helpers/live-part.js';
import { channelHero, handsHero, omenHero, stalkerHero, starDruid } from '../helpers/feature-heroes.js';
import { past, play, openAt } from '../helpers/live.js';
import { press } from '../helpers/live-press.js';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { bleeds, deedOf } from '../../engine/ui/live/panel.js';
import { leadDmg } from '../../engine/ui/roll-fx/lead.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/spells5b.js';
import * as mats from '../../engine/ui/live/parts/spells5b-mats.js';
import { BOOK } from '../../engine/ui/live/parts/spells5b-rolls.js';

const rules = standRules();
/** Плитка заклинания первой на своём поле «Боя». @param {() => any} who @param {string} id */
const first = (who, id) => () => {
  const h = who(), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules));
  for (const f of Object.keys(pl)) { const x = pl[f].all?.find((/** @type {any} */ y) => y.key === `spell:${id}` || y.key === `atk:${id}`); if (x) return /** @type {any} */ (apply(h, { t: 'fight.pick', field: f, list: [x.key, ...pl[f].all.map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 5) }, rules)).hero; }
  return h;
};
/** Герой, доросший до нужного уровня: у него есть ячейка пятого круга. @param {any} hero @param {number} n */
const grown = (hero, n) => { const h = structuredClone(hero); while (h.build.lv.length < n) h.build.lv.push({ cls: h.build.lv[0].cls, hp: 'avg', picks: {} }); return h; };
const wiz = (/** @type {string} */ id) => first(ready(omenHero(10), 'wizard', [id]), id);
/** Безумие бьёт на 6к6, а у прорицателя проверок 30 хитов: редкий бросок валил его в ноль, и вместо сцены играло падение. */
const tough = first(() => { const h = ready(omenHero(10), 'wizard', ['contact-other-plane'])(); h.state.hp = { cur: 60, temp: 0 }; return h; }, 'contact-other-plane');
const pri = (/** @type {string} */ id) => first(ready(grown(channelHero(), 10), 'cleric', [id]), id);
const dru = (/** @type {string} */ id) => first(ready(starDruid(10), 'druid', [id]), id);
const pal = (/** @type {string} */ id) => first(ready(grown(handsHero(), 17), 'paladin', [id]), id);
const ran = (/** @type {string} */ id) => first(knows(() => stalkerHero(17), 16, 'ranger-spells', [id]), id);
const cast = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'cast', spell, slot: 5, ...more });
/** Дорогой компонент разрешил мастер. */
const paid = { opts: { comp: 'gm' } };
const gm = (/** @type {string} */ creature) => ({ opts: { comp: 'gm', creature } });
const deals = (/** @type {string} */ way) => cast('transmute-rock', { opts: { way } });

/** На «Бое» им места нет, играют в правой шторке. @type {[string, () => any, any[], any[]?][]} */
const DRAWER = [
  ['hallow', pri('hallow'), [cast('hallow', paid)]], ['passwall', wiz('passwall'), [cast('passwall')]], ['raise-dead', pri('raise-dead'), [cast('raise-dead', paid)]], ['reincarnate', dru('reincarnate'), [cast('reincarnate', paid)]],
  ['create-spelljamming-helm', wiz('create-spelljamming-helm'), [cast('create-spelljamming-helm', paid)]], ['legend-lore', wiz('legend-lore'), [cast('legend-lore', paid)]], ['contact-other-plane', wiz('contact-other-plane'), [cast('contact-other-plane')]], ['contact-other-plane-mad', tough, [{ t: 'use', act: 'contact-other-plane-mad' }], [cast('contact-other-plane')]],
  ['modify-memory', wiz('modify-memory'), [cast('modify-memory')]], ['rarys-telepathic-bond', wiz('rarys-telepathic-bond'), [cast('rarys-telepathic-bond')]], ['commune', pri('commune'), [cast('commune')]],
];
const far = (/** @type {Record<string, any>} */ l) => Object.fromEntries(Object.entries(l).filter(([id]) => !DRAWER.some((x) => x[0] === id) && !scenes.AFTER.includes(id)));

testPart({
  name: 'заклинания 5 круга, часть 2', mats, jobs: 3,
  scenes: { HOLDS: far(scenes.HOLDS), WAYS: far(scenes.WAYS) },
  casts: [
    ['antilife-shell', dru('antilife-shell'), 5], ['circle-of-power', pal('circle-of-power'), 5], ['dawn', pri('dawn'), 5, paid], ['maelstrom', dru('maelstrom'), 5], ['dispel-evil-and-good', pri('dispel-evil-and-good'), 5],
    ['conjure-elemental', wiz('conjure-elemental'), 5, { opts: { creature: 'water-elemental' } }], ['danse-macabre', wiz('danse-macabre'), 5, { opts: { creature: 'zombie' } }], ['infernal-calling', wiz('infernal-calling'), 5, gm('bearded-devil')],
    ['bigbys-hand', wiz('bigbys-hand'), 5], ['summon-celestial', pri('summon-celestial'), 5, gm('celestial-spirit-defender')], ['swift-quiver', ran('swift-quiver'), 5], ['holy-weapon', pri('holy-weapon'), 5, { opts: { uid: 'c1' } }], ['banishing-smite', pal('banishing-smite'), 5],
  ],
  uses: [
    ['transmute-rock', ['tile.deed', dru('transmute-rock'), 'fight', [], [deals('mud')]]],
    ['temporal-shunt', ['tile.deed', wiz('temporal-shunt'), 'fight', [], [cast('temporal-shunt')]]],
  ],
});

/** @type {[string, any, string][]} */
const PLACES = [['телефон', {}, 'fight'], ['компьютер', { viewport: { width: 1440, height: 900 }, isMobile: false }, 'gear']];
for (const [where, size, tab] of PLACES) test(`заклинания 5 круга из умений, ${where}: сцена играет на нажатой плитке и уходит без следа`, async () => {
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

/** Касание без урона: «Попал» играет сцену, когда окно закрылось, «Мимо» её не играет. @type {[string, boolean, boolean][]} */
const TOUCH = [['на «Бое», попал', false, true], ['на «Бое», мимо', false, false], ['из шторки, попал', true, true]];
test('«Заражение»: сцена играет после окна броска, а после «Мимо» молчит', async () => {
  const server = await startServer(), browser = await launch({ tray: true });
  try {
    const bad = await Promise.all(TOUCH.map(async ([where, inner, hit]) => {
      const { ctx, page, errors } = await openAt(browser, server, past(pri('contagion')(), [], 'contagion'), 'fight&roll=auto', { viewport: { width: 402, height: 778 } });
      if (inner) await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
      const seen = await press(page, page.locator(inner ? '.is-open .ft-card[data-spell="contagion"]' : '.sheet-pane .ft-card[data-atk="contagion"]').first(), [hit ? 'Попал' : 'Мимо', 'Готово', 'Бросить', 'Использовать']).catch((e) => [String(e).slice(0, 200)]);
      await ctx.close();
      return [...(seen.some((x) => x === 'шторка' || x === 'tile.deed') === hit ? [] : [`${where}: ${seen.join(', ') || 'тишина'}`]), ...errors];
    }));
    assert.deepEqual(bad.flat(), []);
  } finally { await browser.close(); await server.close(); }
});

test('удары этих заклинаний рисуются своей формой, а не общей искрой', () => {
  for (const id of ['transmute-rock-fall', 'arcane-hand-fist', 'arcane-hand-crush', 'holy-weapon-burst', 'banishing-smite-hit', 'contact-other-plane-mad']) assert.match(BOOK[id][0], /^spells5b-/, id);
});

test('сцена знает, кого позвали; безумие от чужого разума — дело умения, не рана', () => {
  const h = wiz('conjure-elemental')(), cmd = cast('conjure-elemental', { opts: { creature: 'water-elemental' } }), after = /** @type {any} */ (apply(h, cmd, rules, {})).hero;
  const face = (/** @type {any} */ hero) => /** @type {any} */ ({ hero, sheet: derive(hero, rules), tab: 'fight' });
  assert.deepEqual(deedOf(face(h), face(after), cmd)?.opts?.creature, ['water-elemental']);
  assert.equal(bleeds({ t: 'use', act: 'contact-other-plane-mad' }, rules), true);
  assert.equal(bleeds(cast('contact-other-plane'), rules), false);
});

test('кара-заклинание важнее прибавки, которая есть у каждого удара', () => {
  const e = (/** @type {string} */ of) => ({ kind: 'dmg', of }), rolls = ['longsword', 'improved-divine-smite', 'banishing-smite-hit'].map(e), plays = leadDmg(rolls, {}, (of) => !!rules.acts.get(of)?.a?.next);
  assert.deepEqual(rolls.map(plays), [true, false, true]);
});
