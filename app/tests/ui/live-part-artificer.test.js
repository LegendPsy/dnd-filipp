// Часть «Умения изобретателя» (заход 3, порция 5.11): сцены engine/ui/live/parts/artificer.js и artificer-gifts.js, материалы
// artificer-mats.js, броски artificer-rolls.js. Здесь же плитки-двери «Вливания» и «Эликсиры»: живут тем, что лежит в их окне.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { artificerHero, on } from '../helpers/artificers.js';
import { matOf } from '../../engine/ui/live/glass-mats.js';
import * as scenes from '../../engine/ui/live/parts/artificer.js';
import * as mats from '../../engine/ui/live/parts/artificer-mats.js';
import { BOOK, FORMS, GIFTS } from '../../engine/ui/live/parts/artificer-rolls.js';

/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @param {any} [h] @param {any} [opts] @param {any[]} [set] что сделано до проверки @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, h, opts, set = []) => [id, ['tile.deed', () => artificerHero(sub, h), 'fight', set, [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const INF = (/** @type {string[]} */ ...inf) => ({ inf });
/** Защитника собрали, и он погиб: оживлять можно только погибшего. */
const FALLEN = [{ t: 'use', act: 'steel-defender' }, (/** @type {any} */ h) => ({ t: 'summon.hurt', uid: h.state.sum[0].uid, n: 200 })];
/** Поставить плитку на «Бой» первой. @param {string} field @param {string} id */
const first = (field, id) => [{ t: 'fight.pick', field, list: [`act:${id}`] }];
const TILES = [
  ...['tinker-message', 'tinker-scent', 'tinker-picture'].map((id) => use(id, 'alchemist', {}, undefined, first('action', id))), use('defensive-field', 'armorer', { model: 'guardian' }),
  use('steel-defender-revive', 'battle-smith', {}, { slot: 1 }, FALLEN), use('winding-path-step', 'battle-smith', INF('boots-of-the-winding-path'), undefined, first('cls', 'winding-path-step')), use('radiant-weapon-light', 'battle-smith', INF('radiant-weapon'), undefined, first('cls', 'radiant-weapon-light')),
];
const USE = '^Использовать';
/** Нажимают в правой шторке. @type {[string, string, any][]} */
const PRESS = [
  ['the-right-tool-for-the-job', 'alchemist', {}], ['soul-of-artifice', 'battle-smith', { n: 20, inf: ['enhanced-weapon'], state: { hp: { cur: 0, temp: 0 } } }], ['steel-defender', 'battle-smith', {}],
  ['magical-strength-stand', 'battle-smith', INF('armor-of-magical-strength')], ['radiant-weapon-flash', 'battle-smith', INF('radiant-weapon')], ['repulsion-shield-push', 'battle-smith', INF('repulsion-shield')],
];
/** Отдельно: эликсир сначала бросают, а куб варит, когда окно закрыли. */
const APART = ['experimental-elixir'];

testPart({ name: 'умения изобретателя', mats, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения изобретателя: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual(Object.values(BOOK).map(([f]) => f).sort(), Object.keys(FORMS).sort());
  assert.deepEqual(Object.keys(GIFTS), ['magical-strength-boost', 'mind-sharpener']);
  assert.equal(matOf('infuse-enhanced-weapon'), mats.MATS['infuse-item']);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Правая шторка, плитка посередине. @param {Page} page @param {string} id */
async function drawer(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor();
  await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  return tile;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 9000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`умения изобретателя: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, sub, h] of PRESS.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await openAt(browser, server, artificerHero(sub, h), 'fight', o);
      await (await drawer(page, id)).click();
      await tap(page, USE);
      await plays(page, id);
      assert.deepEqual(errors, [], id);
      await ctx.close();
    }
  }));
});

test('умения изобретателя: эликсир бросают в окне, а куб варит, когда окно закрыли', async () => {
  const { ctx, page, errors } = await openAt(browser, server, artificerHero('alchemist'), 'fight', PHONE);
  await (await drawer(page, 'experimental-elixir')).click();
  for (const k of ['^Сварить на сегодня', '^Бросить', '^Готово']) await tap(page, k);
  await page.locator('.drawer-layer [aria-label="Закрыть"]:visible').last().click();
  await plays(page, 'experimental-elixir');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения изобретателя: «Вливания» и «Эликсиры» живут тем, что лежит в их окне', async () => {
  const look = async (/** @type {any} */ hero, /** @type {string} */ id) => {
    const { ctx, page, errors } = await openAt(browser, server, hero, 'fight', PHONE), t = await drawer(page, id);
    const got = await t.evaluate((n) => [n.classList.contains('is-lv'), n.dataset.mat]);
    assert.deepEqual(errors, []);
    await ctx.close();
    return got;
  };
  assert.equal((await look(artificerHero('alchemist'), 'infuse-item'))[0], false);
  assert.deepEqual(await look(artificerHero('alchemist', INF('enhanced-weapon', 'repulsion-shield')), 'infuse-item'), [true, 'infuse-repulsion-shield']);
  const shelf = on('experimental-elixir', { rows: ['elixir-flight'] });
  assert.deepEqual(await look(artificerHero('alchemist', { act: [shelf] }), 'experimental-elixir'), [true, 'experimental-elixir']);
  assert.deepEqual(await look(artificerHero('alchemist', { act: [shelf, on('elixir-boldness')] }), 'experimental-elixir'), [true, 'elixir-boldness']);
});
