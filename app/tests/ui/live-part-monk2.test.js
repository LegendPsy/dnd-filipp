// Часть «Умения монаха, часть вторая, и дисциплины стихий» (заход 3, порция 5.10): сцены engine/ui/live/parts/monk2.js, материалы
// monk2-mats.js, броски monk2-rolls.js. Нажатия в полосе астрального тела, в шторке и в окне броска настоящие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt } from '../helpers/live.js';
import { monk2Hero } from '../helpers/monks2.js';
import * as scenes from '../../engine/ui/live/parts/monk2.js';
import * as mats from '../../engine/ui/live/parts/monk2-mats.js';
import { BOOK, FORMS, LESS } from '../../engine/ui/live/parts/monk2-rolls.js';

const K = 'way-of-the-kensei', S = 'way-of-the-sun-soul', M = 'way-of-mercy', A = 'way-of-the-astral-self', D = 'way-of-the-ascendant-dragon', E = 'way-of-the-four-elements';
/** Поставить умение на «Бой»: в поле класса помещаются не все. @param {string} id */
const pin = (id) => ({ t: 'fight.pick', field: 'cls', list: [`act:${id}`] });
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @param {any} [opts] @param {any[]} [set] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, opts, set = []) => [id, ['tile.deed', () => monk2Hero(sub), 'fight', set, [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const TILES = [
  use('sharpen-the-blade', K, { n: 2 }, [pin('sharpen-the-blade')]), use('awakened-astral-self', A), use('draconic-strike', D, { way: 'cold' }),
  use('wings-unfurled', D, undefined, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'use', act: 'step-of-the-wind-dash' }]),
  use('aspect-of-the-wyrm-fear', D, undefined, [pin('aspect-of-the-wyrm-fear')]), use('wyrm-frighten', D, undefined, [{ t: 'use', act: 'aspect-of-the-wyrm-fear' }]), use('aspect-of-the-wyrm-resist', D, { way: 'acid' }, [pin('aspect-of-the-wyrm-resist')]),
  use('fangs-of-the-fire-snake', E), use('shape-the-flowing-river', E),
];
/** Эти проверены ниже настоящим нажатием: реакция живёт в правой шторке, руки сначала бросают. */
const APART = ['sun-shield', 'arms-of-the-astral-self'];

testPart({ name: 'умения монаха, часть вторая', mats, jobs: 6, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('монах, часть вторая: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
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
/** Лист, где кубик не ложится на 20 или 1: тогда исход известен сам. @param {any} hero @param {any} [o] @param {string} [at] */
async function open(hero, o, at = 'fight') {
  const x = await openAt(browser, server, hero, at, o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
const PHONE = {}, PAD = { viewport: { width: 1180, height: 820 }, isMobile: false }, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
const SCREENS = /** @type {[string, any][]} */ ([['телефоне', PHONE], ['планшете', PAD], ['компьютере', DESK]]);
/** Открыть умения там, где они живут на этом экране. @param {Page} page */
const magic = (page) => page.evaluate(() => { const a = /** @type {any} */ (window).APP_SHEET; if (innerWidth === 1180) a.ctx.go('magic'); else if (!a.magic.isOpen) a.magic.open(); });

for (const [say, o] of SCREENS) test(`монах, часть вторая: солнечный щит и пробуждение из умений играют на ${say}`, async () => {
  for (const [id, sub, keys] of /** @type {[string, string, string[]][]} */ ([['sun-shield', S, ['^Использовать']], ['arms-of-the-astral-self', A, ['^Целиком', '^Пробудить целиком']]])) {
    const { ctx, page, errors } = await open(monk2Hero(sub), o);
    await magic(page);
    const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
    await tile.waitFor();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    await tile.click();
    for (const k of keys) await tap(page, k);
    // урон щита — число без кубиков: окно ждёт, пока его назовут мастеру, и закрывается крестиком
    if (id === 'sun-shield') await page.locator('.drawer-layer.is-open .drawer-close').last().click();
    await plays(page, id);
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

for (const [say, o] of SCREENS) test(`монах, часть вторая: полоса «Астральное тело» на «Бое» отвечает на ${say}`, async () => {
  const { ctx, page, errors } = await open(monk2Hero(A), o);
  await page.locator('.sheet-pane .ps-bar[data-act="arms-of-the-astral-self"]').click();
  await tap(page, '^Призвать руки');
  await tap(page, '^Бросить');
  await tap(page, '^Готово');
  await plays(page, 'руки');
  assert.equal(await page.locator('.sheet-pane .ps-bar.is-lv').count(), 1, 'в полосе живёт материал');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('монах, часть вторая: у каждого броска своя форма, у луча их две', () => {
  const own = Object.entries(BOOK).map(([id, [form]]) => (id === 'radiant-sun-bolt-bonus' ? `${form}+` : form));
  for (const [form] of Object.values(BOOK)) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
  assert.deepEqual(LESS, ['deflect-energy']);
});
