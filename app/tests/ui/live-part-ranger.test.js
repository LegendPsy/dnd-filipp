// ЧАСТЬ «УМЕНИЯ СЛЕДОПЫТА» (engine/ui/live/parts/ranger.js, ranger-mats.js, ranger-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { press } from '../helpers/live-press.js';
import { rangerHero } from '../helpers/rangers.js';
import { drakeCall } from '../helpers/feature-heroes.js';
import { past, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { lineOf } from '../../engine/ui/roll-fx/book.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import * as scenes from '../../engine/ui/live/parts/ranger.js';
import * as mats from '../../engine/ui/live/parts/ranger-mats.js';

const T = { tasha: true }, E = { tasha: true, n: 20 };
/** Что случилось раньше: вернуть можно только погибшего спутника. @type {Record<string, any[]>} */
const BEFORE = { 'primal-companion-revive': [{ t: 'use', act: 'primal-companion-call', opts: { creature: 'beast-of-the-sky' } }, (/** @type {any} */ h) => ({ t: 'summon.hurt', uid: h.state.sum[0].uid, n: 200 })] };
/** Дело, архетип, какой герой. @typedef {[string, string, any?]} Row */
/** Плитка стоит на «Бое». @type {Row[]} */
const TILES = [
  ['tireless', 'hunter', T], ['primeval-awareness', 'hunter'], ['natures-veil', 'hunter', T], ['vanish', 'hunter'],
  ['primal-companion-call', 'beast-master', T], ['primal-companion-revive', 'beast-master', T], ['detect-portal', 'horizon-walker'], ['planar-warrior', 'horizon-walker'],
  ['hunters-sense', 'monster-slayer'], ['slayers-prey', 'monster-slayer'], ['writhing-tide', 'swarmkeeper'], ['drake-companion', 'drakewarden'],
];
/** На «Бое» им места нет: правая шторка, на компьютере страница «Умения». @type {Row[]} */
const DRAWER = [
  ['rangers-companion-call', 'beast-master'],
  ['favored-foe', 'hunter', T], ['hide-in-plain-sight', 'hunter'], ['foe-slayer', 'hunter', E], ['foe-slayer-dmg', 'hunter', E], ['stand-against-the-tide', 'hunter'],
  ['dread-ambusher', 'gloom-stalker'], ['stalkers-flurry', 'gloom-stalker'], ['shadowy-dodge', 'gloom-stalker'], ['magic-users-nemesis', 'monster-slayer'],
  ['beguiling-twist', 'fey-wanderer'], ['gathered-swarm-push', 'swarmkeeper'], ['gathered-swarm-move', 'swarmkeeper', { n: 10 }], ['gathered-swarm-cover', 'swarmkeeper'],
];
/** Реакции из окна «Меня ранили»: сцена у полосы хитов. @type {[string, string, any[]][]} */
const GUARDS = [['spectral-defense', 'horizon-walker', []], ['swarming-dispersal', 'swarmkeeper', []], ['reflexive-resistance', 'drakewarden', [drakeCall(15, 'fire')]]];

test('умения следопыта: каждая сцена стоит в таблице проверок', () => {
  const all = [...TILES, ...DRAWER].map((x) => x[0]);
  assert.deepEqual([...Object.keys(scenes.HOLDS), ...Object.keys(scenes.WAYS)].sort(), [...all, 'reflexive-resistance'].sort());
  assert.deepEqual(Object.keys(scenes.GUARDS).sort(), GUARDS.map((x) => x[0]).sort());
});
testPart({ name: 'умения следопыта', mats });

test('дыхание дрейка: вид урона назван — он и есть, не назван — тот, что у дрейка', () => {
  const rules = makeRules(rules2014()), of = 'drakes-breath', m = (/** @type {string[] | undefined} */ tags, /** @type {string[]} */ on = []) => lineOf({ kind: 'dmg', of, tags }, rules, '', on).m;
  assert.deepEqual([m(['cold'], ['drake15-poi']), m(undefined, ['x', 'drake15-poi']), m(undefined)], ['cold', 'poi', 'fire']);
});

/** Рисунок в окне броска: дыхание бросает само, угроза из засады сразу ведёт к атаке. */
const ROLLED = ['drakes-breath', 'dread-ambusher'];
const STEPS = ['Попал', 'Готово', 'Бросить', '1:Огонь', '1:Очарован', '1:Волк', '1:Земной зверь', '1:I круг', 'Использовать', '1:Длинный лук', 'Призвать дрейка', 'Выбрать'];
/** @type {[string, any, boolean][]} */
const PLACES = [['телефон', { viewport: { width: 402, height: 778 } }, false], ['компьютер', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false }, true]];
for (const [where, size, wide] of PLACES) test(`умения следопыта, ${where}: настоящие нажатия, у каждого дела своя сцена`, async () => {
  const server = await startServer(), browser = await launch({ tray: true });
  /** @type {[string, string, any, boolean][]} */
  const all = [...TILES.map((x) => /** @type {any} */ ([x[0], x[1], x[2], true])), ...DRAWER.map((x) => /** @type {any} */ ([x[0], x[1], x[2], false])), /** @type {any} */ (['drakes-breath', 'drakewarden', undefined, true])];
  try {
    const bad = /** @type {string[]} */ ([]);
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, sub, who, onFight] of all.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(rangerHero(sub, who), BEFORE[id] || [], id), !onFight && wide ? 'magic' : 'fight&roll=auto', size);
        if (!onFight) await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const seen = await press(page, page.locator(`${onFight ? '.sheet-pane' : '.is-open'} .ft-card[data-act="${id}"]`).first(), STEPS).catch((e) => [String(e).slice(0, 200)]);
        if (!seen.some((x) => (ROLLED.includes(id) ? x === 'кубики' : x === 'шторка' || x === 'tile.deed' || x === 'ties.focus'))) bad.push(`${id}: ${seen.join(', ') || 'тишина'}`);
        if (errors.length) bad.push(`${id}: ${errors.join('; ')}`);
        await ctx.close();
      }
    }));
    assert.deepEqual(bad, []);
  } finally { await browser.close(); await server.close(); }
});

test('«Меня ранили» с реакцией следопыта: сначала встаёт защита, потом бьёт рана, лист возвращается', async () => {
  const server = await startServer(), browser = await launch({ tray: true });
  try {
    for (const [by, sub, set] of GUARDS) for (const type of ['slash', 'elec', undefined]) {
      const { ctx, page, errors } = await openAt(browser, server, past(rangerHero(sub), set, by), 'fight');
      const seen = await page.evaluate(async ([by, type]) => {
        const w = /** @type {any} */ (window), A = w.APP_SHEET, o = /** @type {any} */ ({}), t0 = performance.now(); A.ctx.play({ t: 'hp.damage', n: 14, type, dodge: true, by }); A.redraw?.();
        while (performance.now() - t0 < 9000) { await new Promise((r) => requestAnimationFrame(r)); const on = !!document.querySelector('.live-fx'); if (on) o.on = /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.live; else if (o.on) { o.left = document.querySelectorAll('.live-old, .live-nest').length; break; } }
        return o;
      }, /** @type {[string, string | undefined]} */ ([by, type]));
      assert.deepEqual([by, type, seen, errors], [by, type, { on: 'body.hurt', left: 0 }, []]);
      await ctx.close();
    }
  } finally { await browser.close(); await server.close(); }
});
