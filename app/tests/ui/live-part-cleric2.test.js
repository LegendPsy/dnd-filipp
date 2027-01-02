// Часть «Жрец, часть вторая, и волшебник, начало» (заход 3, порция 5.7): сцены engine/ui/live/parts/cleric2.js и cleric2-mage.js,
// материалы cleric2-mats.js, броски cleric2-rolls.js. Нажатия настоящие: у половины умений плитка стоит только в правой шторке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt } from '../helpers/live.js';
import { OMENS, domainHero, schoolHero } from '../helpers/cleric2.js';
import * as scenes from '../../engine/ui/live/parts/cleric2.js';
import * as mats from '../../engine/ui/live/parts/cleric2-mats.js';
import { BOOK, DEED, FORMS, META } from '../../engine/ui/live/parts/cleric2-rolls.js';

const FAIL = { saves: { f1: 'fail' } };
/** Плитка стоит на листе, кубиков нет. @param {string} id @param {() => any} who @param {any} [opts] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, who, opts) => [id, ['tile.deed', who, 'fight', [], [{ t: 'use', act: id, ...(opts && { opts }) }]]];
/** @param {any} dom @param {any} [o] */
const D = (dom, o) => () => domainHero(dom, o);
/** @param {any} sch @param {any} [o] */
const W = (sch, o) => () => schoolHero(sch, o);
const TILES = [
  use('eyes-of-the-grave', D('grave')), use('path-to-the-grave', D('grave')), use('orders-demand', D('order'), FAIL), use('emboldening-bond', D('peace'), { self: true }),
  use('eyes-of-night', D('twilight')), use('twilight-sanctuary', D('twilight')),
  use('minor-conjuration', W('conjuration')), use('the-third-eye', W('divination'), { way: 'read' }), use('hypnotic-gaze', W('enchantment'), FAIL), use('alter-memories', W('enchantment'), FAIL), use('malleable-illusions', W('illusion')),
];
const USE = '^Использовать', LOW = { hp: { cur: 30, temp: 0 } };
/** Нажать в правой шторке: умение, плитка, герой, кнопки окна, вкладка под шторкой. @type {[string, string, () => any, string[], string?][]} */
const PRESS = [
  ['sentinel-at-deaths-door', 'sentinel-at-deaths-door', D('grave'), [USE]], ['keeper-of-souls', 'keeper-of-souls', D('grave', { state: LOW }), ['^Выбрать, на кого', '^Другого', '^Дальше', '×']], ['protective-bond', 'protective-bond', D('peace'), ['^Выбрать, сколько урона', '10$', '^Дальше']],
  ['projected-ward', 'projected-ward', W('abjuration', { state: { res: { 'arcane-ward': 1, 'ward-hp': 0 } } }), ['+9', '^Укрыть']], ['instinctive-charm', 'instinctive-charm', W('enchantment'), ['^Выбрать цель', '^Провалила']], ['vigilant-blessing', 'vigilant-blessing', D('twilight'), ['^Выбрать, на кого', '^На другое']],
  ['portent-self', 'portent-self', W('divination', { state: OMENS }), ['^17', '^Поставить'], 'char'], ['portent', 'portent-self', W('divination', { state: OMENS }), ['Чужой', '^4', '^Отдать'], 'char'],
];
/** Отдельные проверки ниже. */
const APART = ['orders-wrath', 'mm-embodiment-of-the-law', 'hypnotic-gaze-hold'];

testPart({ name: 'жрец-2 и волшебник', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('жрец-2 и волшебник: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом; «+9» вписать число. @param {Page} page @param {string} re */
async function tap(page, re) {
  // «×»: слова для мастера держат окно открытым, закрывает его игрок
  if (re === '×') { await page.locator('.drawer-layer.is-open .drawer-close').last().click(); return; }
  if (re[0] === '+') { await page.locator('.drawer-layer input:visible').last().fill(re.slice(1)); return; }
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer, .app-notice-card) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`нет кнопки ${re}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1: иначе окно не спросит «Попал / Мимо». @param {any} who @param {any} [o] @param {string} [tab] */
async function open(who, o, tab = 'fight') {
  const x = await openAt(browser, server, who, tab, o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Своя сцена началась и кончилась сама. @param {Page} page @param {string} say @param {string} [by] */
async function plays(page, say, by = '[data-live-panel], [data-live="tile.deed"]') {
  await page.waitForSelector(by, { state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o, wide] of /** @type {[string, any, string?][]} */ ([['телефоне', PHONE], ['компьютере', DESK, 'desk']])) for (let i = 0; i < 2; i++) test(`жрец-2 и волшебник: нажатые в правой шторке играют на ${say} (${i + 1} из 2)`, async () => {
  for (const [id, key, who, keys, tab] of PRESS.filter((_, k) => k % 2 === i)) {
    const { ctx, page, errors } = await open(who(), o, tab);
    if (wide) await page.waitForSelector(`.sheet[data-wide="${wide}"]`);
    await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
    const tile = page.locator(`.mg-layer .ft-card[data-act="${key}"]:visible`).first();
    await tile.waitFor();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    await tile.click();
    for (const k of keys) await tap(page, k);
    await plays(page, id, '[data-live-panel]');
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('жрец-2 и волшебник: «Гнев порядка» применили внутри удара, колодки сходятся после урона', async () => {
  const { ctx, page, errors } = await open(domainHero('order'), PHONE);
  await page.locator('.sheet-pane .ft-card[data-atk="c1"]:visible').first().click();
  for (const k of ['^Бросить', '^Попал', '^Боже', '^Применить', '^Гнев', '^Применить', '^Бросить', '^Готово']) await tap(page, k);
  await plays(page, 'orders-wrath');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('жрец-2 и волшебник: молоток «Воплощения закона» бьёт раньше заклинания', async () => {
  /** @param {string[]} way */
  const long = async (way) => {
    const { ctx, page, errors } = await open(domainHero('order'), PHONE);
    const ms = await page.evaluate(async (w) => {
      const app = /** @type {any} */ (window).APP_SHEET, see = (/** @type {boolean} */ on) => new Promise((r) => { const f = () => (!!document.querySelector('.live-fx') === on ? r(0) : requestAnimationFrame(f)); f(); });
      app.ctx.play({ t: 'cast', spell: 'hold-person', slot: 2, opts: { saves: { f1: 'fail' }, ...(w.length && { with: w }) } }); app.redraw();
      await see(true); const t = performance.now(); await see(false); return performance.now() - t;
    }, way);
    assert.deepEqual(errors, []);
    await ctx.close();
    return ms;
  };
  const [plain, law] = [await long([]), await long(['embodiment-of-the-law'])];
  assert.ok(law > plain + 250, `с молотком ${Math.round(law)} мс, без него ${Math.round(plain)} мс`);
});

// плитка «Удержать взгляд» после нажатия уходит с «Боя»: сцена молчала, пока её не отдали плитке самого взгляда (12-27)
test('жрец-2 и волшебник: «Удержать взгляд» играет на плитке «Гипнотический взгляд»', async () => {
  const { ctx, page, errors } = await open(schoolHero('enchantment'), PHONE);
  await page.evaluate((opts) => { const app = /** @type {any} */ (window).APP_SHEET; for (const c of [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'use', act: 'hypnotic-gaze', opts }, { t: 'turn.end' }, { t: 'turn.start' }]) app.ctx.play(c); app.redraw(); }, FAIL);
  await page.waitForTimeout(3500);
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
  await page.locator('.sheet-pane .ft-card[data-act="hypnotic-gaze-hold"]:visible').first().click();
  await tap(page, USE);
  await plays(page, 'hypnotic-gaze-hold', '[data-live="tile.deed"]');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('жрец-2 и волшебник: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
  assert.deepEqual(DEED, ['portent-roll']);
  assert.ok(META.overchannel);
});
