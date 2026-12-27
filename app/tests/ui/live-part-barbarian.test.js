// Часть «Умения варвара» (заход 3, порция 5.4): сцены engine/ui/live/parts/barbarian*.js, материалы barbarian-mats.js, броски barbarian-rolls.js,
// последний хит barbarian-hurt.js, предки после удара barbarian-auto.js. Удар, спасбросок и правая шторка нажимаются по-настоящему.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { barbarianHero } from '../helpers/barbarians.js';
import * as scenes from '../../engine/ui/live/parts/barbarian.js';
import * as mats from '../../engine/ui/live/parts/barbarian-mats.js';
import { matOf, pickMat } from '../../engine/ui/live/glass-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/barbarian-rolls.js';

/** @param {string} sub @param {any} [o] */
const hero = (sub, o) => () => barbarianHero(sub, o);
const storm = (/** @type {string} */ e) => ({ picks: { 3: { 'storm-env': [e] } } });
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @param {any} [o] @param {any} [opts] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, o, opts) => [id, ['tile.deed', hero(sub, o), 'fight', [], [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const TILES = [
  use('reckless-attack', 'berserker'), use('frenzy', 'berserker'), use('intimidating-presence', 'berserker'), use('eagle-dash', 'totem-warrior'),
  use('battlerager-charge', 'battlerager'), use('storm-aura-desert', 'storm-herald', storm('storm-desert')), use('storm-aura-tundra', 'storm-herald', storm('storm-tundra')),
  use('storm-desert-ignite', 'storm-herald', storm('storm-desert')), use('storm-tundra-freeze', 'storm-herald', storm('storm-tundra')), use('zealous-presence', 'zealot'),
  use('beast-bite', 'beast'), use('beast-claws', 'beast'), use('beast-tail', 'beast'), use('call-the-hunt', 'beast', undefined, { n: 2 }),
  use('elemental-cleaver', 'giant', undefined, { way: 'cold' }), use('mighty-impel', 'giant'),
];
const USE = '^Использовать';
/** Нажать в правой шторке: умение, путь, кнопки окна, что поменять в герое. @type {[string, string, string[], any?][]} */
const PRESS = [['wolf-takedown', 'totem-warrior', [USE]], ['raging-storm-desert', 'storm-herald', [USE, '.drawer .drawer-close'], storm('storm-desert')], ['raging-storm-sea', 'storm-herald', [USE], storm('storm-sea')]];
/** Отдельные проверки ниже: после безрассудной атаки, внутри удара. */
const APART = ['reckless-abandon', 'bite-heal', 'ancestral-protectors'];

testPart({ name: 'умения варвара', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения варвара: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  if (re[0] === '.') { await page.locator(`${re}:visible`).last().click(); return; }
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Кубик не ложится на 20 или 1: тогда исход известен сам, и окно не спрашивает «Попал / Мимо». @param {any} who @param {any} [o] */
async function open(who, o) {
  const x = await openAt(browser, server, who, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена началась и кончилась сама. @param {Page} page @param {string} say @param {string} [id] какая именно */
async function plays(page, say, id) {
  await page.waitForSelector(id ? `[data-live="${id}"]` : '[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o, wide] of /** @type {[string, any, string?][]} */ ([['телефоне', PHONE], ['компьютере', DESK, 'desk']])) test(`умения варвара: нажатые в правой шторке играют на ${say}`, async () => {
  for (const [id, sub, keys, more] of PRESS) {
    const { ctx, page, errors } = await open(barbarianHero(sub, more), o);
    if (wide) await page.waitForSelector(`.sheet[data-wide="${wide}"]`);
    await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
    const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
    await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
    for (const k of keys) await tap(page, k);
    await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
  }
});

test('умения варвара: полное безрассудство играет после безрассудной атаки', async () => {
  const { ctx, page, errors } = await open(barbarianHero('battlerager'));
  await play(page, [{ t: 'use', act: 'reckless-attack' }]); await plays(page, 'reckless-attack');
  assert.equal(await play(page, [{ t: 'use', act: 'reckless-abandon' }]), 'tile.deed'); await plays(page, 'reckless-abandon');
  assert.deepEqual(errors, []); await ctx.close();
});

const BITE = { state: { hp: { cur: 30, temp: 0 }, act: [{ id: 'rage', src: 'act', left: '1 min' }, { id: 'beast-bite', src: 'act', left: '1 min', with: 'rage' }] } };
test('умения варвара: укус лечит внутри удара, а не общим «прибавилось»', async () => {
  const { ctx, page, errors } = await open(barbarianHero('beast', BITE));
  await page.locator('.sheet-pane .ft-card[data-atk="bite"]:visible').first().click();
  for (const k of ['^Бросить', '^Попал', '^Укус лечит', '^Применить', '^Бросить урон', '^Готово']) await tap(page, k);
  await plays(page, 'bite-heal', 'tile.deed');
  assert.deepEqual(errors, []); await ctx.close();
});

test('умения варвара: предки обступают врага после попадания, а после промаха их нет', async () => {
  for (const [keys, want] of /** @type {[string[], boolean][]} */ ([[['^Бросить', '^Попал', '^Готово'], true], [['^Бросить', '^Мимо'], false]])) {
    const { ctx, page, errors } = await open(barbarianHero('ancestral-guardian'));
    await page.locator('.sheet-pane .ft-card[data-atk="a1"]:visible').first().click();
    for (const k of keys) await tap(page, k);
    if (want) await plays(page, 'ancestral-protectors', 'kin.guard');
    else { await page.waitForTimeout(1300); assert.notEqual(await page.evaluate(() => document.querySelector('.sheet')?.getAttribute('data-live')), 'kin.guard'); }
    assert.deepEqual(errors, []); await ctx.close();
  }
});

test('умения варвара: непреклонная ярость оставляет один хит со своей сценой', async () => {
  const { ctx, page, errors } = await open(barbarianHero('berserker', { state: { hp: { cur: 7, temp: 0 } } }));
  await play(page, [{ t: 'hp.damage', n: 14, type: 'slash' }]);
  for (const k of ['^Бросить', '^Готово']) await tap(page, k);
  await plays(page, 'relentless-rage', 'body.relentless');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.state.hp.cur), 1);
  assert.deepEqual(errors, []); await ctx.close();
});

test('умения варвара: у тесака вещество своё на каждую стихию', () => {
  const ways = ['fire', 'cold', 'acid', 'snd', 'elec'], got = ways.map((w) => { pickMat('elemental-cleaver', w); return matOf('elemental-cleaver'); });
  assert.equal(new Set(got).size, ways.length); assert.ok(!got.includes(mats.MATS['elemental-cleaver']));
  pickMat('elemental-cleaver', '');
});

test('умения варвара: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
});
