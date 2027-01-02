// Часть «Умения паладина» (заход 3, порция 5.5): сцены engine/ui/live/parts/paladin.js и paladin-oaths.js, материалы paladin-mats.js,
// броски paladin-rolls.js, «Неумирающий часовой» paladin-hurt.js. Нажатия в шторке и в окне броска настоящие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { paladinHero } from '../helpers/paladins.js';
import * as scenes from '../../engine/ui/live/parts/paladin.js';
import * as mats from '../../engine/ui/live/parts/paladin-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/paladin-rolls.js';

/** @param {string} sub @param {any} [state] */
const paladin = (sub, state) => () => paladinHero(sub, 20, state);
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} [sub] @param {any} [opts] @param {any} [state] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub = 'oath-of-devotion', opts, state) => [id, ['tile.deed', paladin(sub, state), 'fight', [], [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const TILES = [
  use('divine-sense'), use('lay-on-hands-heal', undefined, { n: 20, self: true }, { hp: { cur: 40, temp: 0 } }), use('lay-on-hands-cure', undefined, { n: 5, self: true }), use('cleansing-touch'),
  use('sacred-weapon'), use('holy-nimbus'), use('natures-wrath', 'oath-of-the-ancients'), use('elder-champion', 'oath-of-the-ancients'),
  use('abjure-enemy', 'oath-of-vengeance'), use('vow-of-enmity', 'oath-of-vengeance'), use('avenging-angel', 'oath-of-vengeance'),
  use('control-undead', 'oathbreaker'), use('dreadful-aspect', 'oathbreaker'), use('dread-lord', 'oathbreaker'),
  use('champion-challenge', 'oath-of-the-crown'), use('exalted-champion', 'oath-of-the-crown'), use('conquering-presence', 'oath-of-conquest'), use('invincible-conqueror', 'oath-of-conquest'),
  use('emissary-of-peace', 'oath-of-redemption'), use('peerless-athlete', 'oath-of-glory'), use('living-legend', 'oath-of-glory'),
  use('watchers-will', 'oath-of-the-watchers', { self: true }), use('abjure-the-extraplanar', 'oath-of-the-watchers'), use('mortal-bulwark', 'oath-of-the-watchers'),
];
const USE = '^Использовать';
/** Чужой урон на себя: окно спрашивает, сколько приняли. */
const TOOK = ['^Выбрать, сколько', '10$', '^Дальше'];
/** Реакции нажимают в правой шторке: умение, клятва, кнопки. «Упрёк» живёт в плитке общего запаса. @type {[string, string, string[]][]} */
const PRESS = [['divine-allegiance', 'oath-of-the-crown', TOOK], ['rebuke-the-violent', 'oath-of-redemption', ['^Упрёк жестоким', USE]], ['aura-of-the-guardian', 'oath-of-redemption', TOOK]];
/** Отдельная проверка ниже: сначала кубики, потом сцена. */
const APART = ['inspiring-smite'];

testPart({ name: 'умения паладина', mats, jobs: 6, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения паладина: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer, .app-notice-card) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1: тогда исход известен сам, и окно не спрашивает «Попал / Мимо». @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say @param {string} [by] */
async function plays(page, say, by = '[data-live-panel], [data-live]:not([data-live^="over."])') {
  await page.waitForSelector(by, { state: 'attached', timeout: 9000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`умения паладина: реакции из правой шторки играют на ${say}`, async () => {
  for (const [id, sub, keys] of PRESS) {
    const { ctx, page, errors } = await open(paladinHero(sub), o);
    await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
    const tile = page.locator('.mg-layer .ft-card:visible').and(page.locator(keys !== TOOK && keys.length > 1 ? ':has-text("Божественный канал")' : `[data-act="${id}"]`)).first();
    await tile.waitFor();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    await tile.click();
    for (const k of keys) await tap(page, k);
    // принял чужой урон: играет своя сцена в нажатой плитке, а не общая рана на листе (на компьютере он стоит рядом)
    await plays(page, id, keys === TOOK ? '[data-live-panel]' : undefined);
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('умения паладина: наложение рук играет из своего окна, себе, другому и от яда', async () => {
  for (const [say, keys] of /** @type {[string, string[]][]} */ ([['себе', ['^Вылечить себя']], ['другому', ['^Другого', '^Вылечить на']], ['яд другого', ['^Снять яд', '^Другого', '^Снять (яд|болезнь|у|за)(?!, болезнь$)']]])) {
    const { ctx, page, errors } = await open(paladinHero(), PHONE);
    await page.locator('.sheet-pane .ft-card[data-act="lay-on-hands"]:visible').first().click();
    for (const k of keys) await tap(page, k);
    await plays(page, `наложение рук, ${say}`);
    assert.deepEqual(errors, [], say);
    await ctx.close();
  }
});

test('умения паладина: вдохновляющая кара сначала бросает, позолота льётся после окна', async () => {
  const { ctx, page, errors } = await open(paladinHero('oath-of-glory'), PHONE);
  await play(page, [{ t: 'use', act: 'inspiring-smite', opts: { self: false } }]);
  await tap(page, '^Бросить');
  await tap(page, '^Готово');
  await plays(page, 'inspiring-smite');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения паладина: часовой ставит полосу хитов обратно, а обычный удар остаётся раной', async () => {
  for (const [n, fx, left] of /** @type {[number, string, number][]} */ ([[5, 'body.sentinel', 1], [2, 'body.hurt', 3]])) {
    const { ctx, page, errors } = await open(paladinHero('oath-of-the-ancients', 20, { hp: { cur: 5, temp: 0 } }), PHONE);
    assert.equal(await play(page, [{ t: 'hp.damage', n, type: 'slash', crit: false, spell: false }]), fx);
    await plays(page, fx);
    assert.match(await page.locator('.hp-bar').first().innerText(), new RegExp(`(^|\\D)${left}\\s*/`));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('умения паладина: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
});
