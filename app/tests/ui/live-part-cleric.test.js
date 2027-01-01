// Часть «Умения жреца» (заход 3, порция 5.6): сцены engine/ui/live/parts/cleric.js и cleric-domains.js, материалы cleric-mats.js,
// броски cleric-rolls.js, лист лопуха в окне «Меня ранили». Нажатия в шторке и в окне броска настоящие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { clericHero } from '../helpers/clerics.js';
import * as scenes from '../../engine/ui/live/parts/cleric.js';
import * as mats from '../../engine/ui/live/parts/cleric-mats.js';
import { BOOK, FORMS, GIFTS, REDO } from '../../engine/ui/live/parts/cleric-rolls.js';

/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} dom @param {any} [opts] @param {number} [n] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, dom, opts, n = 10) => [id, ['tile.deed', () => clericHero(dom, { n }), 'fight', [], [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const FAIL = { saves: { f1: 'fail' } };
const TILES = [
  use('harness-divine-power', 'life', { slot: 1 }), use('divine-intervention-sure', 'life', undefined, 20), use('knowledge-of-the-ages', 'knowledge', { way: 'arcana' }),
  use('read-thoughts', 'knowledge', FAIL), use('preserve-life', 'life', { self: false }), use('charm-animals-and-plants', 'nature', FAIL), use('blessing-of-the-trickster', 'trickery'),
  use('cloak-of-shadows', 'trickery'), use('arcane-abjuration', 'arcana', FAIL), use('blessing-of-the-forge', 'forge', { uid: 'c1' }),
  use('blessing-of-the-forge-armor', 'forge', { self: true }), use('artisans-blessing', 'forge'),
];
const USE = '^Использовать';
/** Нажимают в правой шторке: дело, домен, уровень, кнопки. У канала одна плитка на все его дела. @type {[string, string, number, string[]][]} */
const PRESS = [
  ['warding-flare', 'light', 10, [USE]], ['improved-flare', 'light', 10, [USE]], ['dampen-elements', 'nature', 10, [USE]], ['visions-of-the-past', 'knowledge', 17, [USE]],
  ['invoke-duplicity', 'trickery', 10, ['^Призыв двойника', USE]], ['preserve-life', 'life', 10, ['^Сохранение жизни', '^Выбрать, на кого', '^Только другие', '×']],
];
/** Отдельно: вмешательство сначала бросает к100, а паладинское обуздание нажимают у паладина той же сценой. */
const APART = ['divine-intervention', 'paladin-harness-divine-power'];

testPart({ name: 'умения жреца', mats, jobs: 6, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения жреца: каждая сцена где-нибудь проверена', () => {
  const all = new Set([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART]);
  assert.deepEqual([...all].sort(), [...Object.keys(scenes.WAYS), ...Object.keys(scenes.HOLDS)].sort());
  assert.equal(scenes.WAYS['paladin-harness-divine-power'][0], scenes.WAYS['harness-divine-power'][0]);
  assert.deepEqual(Object.keys(scenes.GUARDS), ['dampen-elements']);
});

test('умения жреца: у каждого броска своя форма, у «Благословенных ударов» она одна на все домены', () => {
  for (const [id, [form]] of Object.entries(BOOK)) assert.ok(FORMS[form], id);
  assert.deepEqual(Object.keys(FORMS).sort(), [...new Set(Object.values(BOOK).map(([f]) => f))].sort());
  const strikes = Object.entries(BOOK).filter(([id]) => id.endsWith('-divine-strike')).map(([id, [f, o]]) => [id, f + (o ? JSON.stringify(o) : '')]);
  assert.equal(new Set(strikes.map((x) => x[1])).size, strikes.length, 'два домена бьют одинаково');
  assert.deepEqual([Object.keys(GIFTS), Object.keys(REDO)], [['touch-of-death'], ['destructive-wrath']]);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  // «×»: слова для мастера держат окно открытым, закрывает его игрок
  if (re === '×') { await page.locator('.drawer-layer.is-open .drawer-close').last().click(); return; }
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1: тогда исход известен сам, и окно не спрашивает «Попал / Мимо». @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 9000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`умения жреца: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, dom, n, keys] of PRESS.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(clericHero(dom, { n }), o);
      await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
      const tile = page.locator('.mg-layer .ft-card:visible').and(page.locator(keys.length > 1 ? ':has-text("Божественный канал")' : `[data-act="${id}"]`)).first();
      await tile.waitFor();
      await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(400);
      await tile.click();
      for (const k of keys) await tap(page, k);
      await plays(page, id);
      assert.deepEqual(errors, [], id);
      await ctx.close();
    }
  }));
});

test('умения жреца: вмешательство бросает к100, а сцена ждёт ответа', async () => {
  const { ctx, page, errors } = await open(clericHero('life'), PHONE);
  await play(page, [{ t: 'use', act: 'divine-intervention' }]);
  await tap(page, '^Бросить');
  await tap(page, '^Готово');
  await plays(page, 'divine-intervention');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения жреца: лопух встаёт перед раной, лист возвращается целым', async () => {
  const { ctx, page, errors } = await open(clericHero('nature'), PHONE);
  assert.equal(await play(page, [{ t: 'hp.damage', n: 14, type: 'fire', dodge: true, by: 'dampen-elements' }]), 'body.hurt');
  await plays(page, 'dampen-elements');
  assert.equal(await page.locator('.live-old, .live-nest').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения жреца: домен Природы выбирает холод, огонь или электричество до броска урона', async () => {
  const { ctx, page, errors } = await open(clericHero('nature', { n: 14 }), PHONE);
  await page.locator('.sheet-pane .ft-card', { hasText: 'Булава' }).first().click();
  for (const k of ['^Бросить', '^Попал']) await tap(page, k);
  await page.locator('.r3-card :is(button, .ft-card)', { hasText: 'Божественный удар' }).first().waitFor();
  const names = (await page.locator('.r3-card :is(button, .ft-card)', { hasText: 'Божественный удар' }).allInnerTexts()).map((x) => x.replace(/\u00ad/g, '').replace(/\s+/g, ' '));
  assert.deepEqual(names.map((x) => x.match(/холод|огонь|электричество/)?.[0]), ['холод', 'огонь', 'электричество']);
  for (const k of ['Божественный удар: огонь', '^Применить', '^Бросить урон']) await tap(page, k);
  await page.locator('.r3-card button', { hasText: 'Готово' }).waitFor();
  const last = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.log.filter((/** @type {any} */ e) => e.of === 'nature-divine-strike').at(-1));
  assert.deepEqual([last?.tags?.[0], last?.dice?.length], ['fire', 2]);
  assert.deepEqual(errors, []);
  await ctx.close();
});
