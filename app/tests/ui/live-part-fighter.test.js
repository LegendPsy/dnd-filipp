// Часть «Умения воина» (заход 3, порция 5.2): сцены engine/ui/live/parts/fighter.js и fighter-gifts.js, материалы fighter-mats.js,
// броски fighter-rolls.js. Нажатия настоящие: удар, который даёт умение, и окно броска ждут друг друга, и рвалось именно там.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt } from '../helpers/live.js';
import { fighterHero } from '../helpers/fighters.js';
import * as scenes from '../../engine/ui/live/parts/fighter.js';
import * as mats from '../../engine/ui/live/parts/fighter-mats.js';
import { BOOK, FORMS, LESS } from '../../engine/ui/live/parts/fighter-rolls.js';

/** @param {string} sub @param {any} [o] */
const hero = (sub, o) => () => fighterHero(sub, o);
/** Плитка стоит на листе, кубиков нет. @param {string} id @param {string} sub @param {any} [o] @param {any} [opts] @param {any[]} [set] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, o, opts, set = []) => [id, ['tile.deed', hero(sub, o), 'fight', set, [{ t: 'use', act: id, ...(opts && { opts }) }]]];
const E17 = { n: 17 }, ECHO = [{ t: 'use', act: 'manifest-echo' }];
/** Умения самого эха: стоят на листе «Призванные». @param {string} id @returns {[string, import('../helpers/live.js').Play]} */
const echo = (id) => [id, ['tile.deed', hero('echo-knight', E17), 'summon', ECHO, [{ t: 'use', act: id }]]];
const TILES = [
  use('action-surge', 'battle-master', {}, null, [{ t: 'fight.start' }, { t: 'turn.start' }]), use('weapon-bond-summon', 'eldritch-knight'), use('fighting-spirit', 'samurai'), use('manifest-echo', 'echo-knight', E17), echo('echo-swap'), echo('echo-avatar'), echo('shadow-martyr'),
  use('psi-powered-leap', 'psi-warrior'), use('bulwark-of-force', 'psi-warrior', {}, { self: true }), use('giants-might', 'rune-knight'),
];
const USE = '^Использовать', ROLL = '^Бросить', HIT = ['^Выбрать', '^Длинный меч', '^Бросить', '^Попал', '^Бросить', '^Готово'];
/** Нажать в правой шторке: умение, архетип, кнопки окна, герой. @type {[string, string, string[], any?][]} */
const PRESS = [
  ['know-your-enemy', 'battle-master', [USE]], ['weapon-bond-ritual', 'eldritch-knight', [USE]], ['curving-shot', 'arcane-archer', [USE]], ['unwavering-strike', 'cavalier', HIT], ['warding-maneuver', 'cavalier', [ROLL, '^Готово']],
  ['strength-before-death', 'samurai', [USE], { state: { hp: { cur: 0, temp: 0 } } }], ['reclaim-potential', 'echo-knight', [ROLL, '^Готово'], E17], ['psi-replenish', 'psi-warrior', [USE], { state: { res: { 'psionic-energy': 4 } } }],
  ['guarded-mind', 'psi-warrior', [USE], { state: { cond: [{ id: 'frightened' }] } }], ['runic-shield', 'rune-knight', [USE]], ['protection', 'battle-master', [USE], { style: 'protection' }], ['interception', 'battle-master', [ROLL, '^Готово'], { style: 'interception' }],
];
/** Отдельные проверки ниже: предвидение живёт, пока руна разбужена, натиск применяют внутри удара. */
const APART = ['storm-rune-fate', 'ferocious-charger'];

testPart({ name: 'умения воина', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения воина: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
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
/** Лист, где кубик не ложится на 20 или 1: иначе окно не спросит «Попал / Мимо». @param {any} who @param {any} [o] */
async function open(who, o) {
  const x = await openAt(browser, server, who, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Своя сцена началась и кончилась сама; общий рисунок («действие кончилось») не годится. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live="tile.deed"]', { state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
/** Нажать плитку в правой шторке и пройти окно. @param {[string, string, string[], any?]} x @param {any} o @param {string} [wide] */
async function press([id, sub, keys, who], o, wide) {
  const { ctx, page, errors } = await open(fighterHero(sub, who), o);
  if (wide) await page.waitForSelector(`.sheet[data-wide="${wide}"]`);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor();
  await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  await tile.click();
  for (const k of keys) await tap(page, k);
  return { ctx, page, errors };
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o, wide] of /** @type {[string, any, string?][]} */ ([['телефоне', PHONE], ['компьютере', DESK, 'desk']])) for (let i = 0; i < 3; i++) test(`умения воина: нажатые в правой шторке играют на ${say} (${i + 1} из 3)`, async () => {
  for (const x of PRESS.filter((_, k) => k % 3 === i)) { const { ctx, page, errors } = await press(x, o, wide); await plays(page, x[0]); assert.deepEqual(errors, [], x[0]); await ctx.close(); }
});

// умение только даёт удар и само ничем не действует: сцена терялась на первом же кубике (12-27)
test('умения воина: «Удар по метке» с «Боя» попал — копьё бьёт, промахнулся — не бьёт', async () => {
  for (const hit of [true, false]) {
    const { ctx, page, errors } = await open(fighterHero('cavalier'), PHONE);
    await page.locator('.sheet-pane .ft-card[data-act="unwavering-strike"]').click();
    for (const k of hit ? HIT : [...HIT.slice(0, 3), '^Мимо']) await tap(page, k);
    if (hit) await plays(page, 'unwavering-strike');
    else { await page.waitForTimeout(1500); assert.equal(await page.locator('.live-fx').count(), 0); }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('умения воина: «Свирепый натиск» применили внутри удара, разбегается оружие', async () => {
  const { ctx, page, errors } = await open(fighterHero('cavalier'), PHONE);
  await page.locator('.sheet-pane .ft-card[data-atk="w1"]:visible').first().click();
  for (const k of ['^Бросить', '^Попал', '^Свирепый', '^Применить', '^Бросить', '^Готово']) await tap(page, k);
  await plays(page, 'ferocious-charger');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения воина: предвидение играет, пока руна бури разбужена', async () => {
  const { ctx, page, errors } = await press(['storm-rune', 'rune-knight', [USE]], PHONE);
  await page.waitForSelector('.live-fx', { state: 'attached' });
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  await page.locator('.mg-layer .ft-card[data-act="storm-rune-fate"]:visible').first().click();
  await tap(page, USE);
  await plays(page, 'storm-rune-fate');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения воина: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
  assert.deepEqual(LESS, ['protective-field']);
});
