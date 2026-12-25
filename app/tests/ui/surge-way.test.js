// К20 на волну дикой магии после заклинания (Алексей 2026-12-25: «чтобы можно было выбрать где-то»): выбор стоит на
// карточке волны в «Запасах».
//  — «Нажму сам» (так сначала): после заклинания ничего не появляется;
//  — «Спросить»: заклинание сыграно и окна закрыты — вопрос с той же кнопкой «Бросить 1к20»;
//  — «Летит сам»: к20 летит без нажатия; не единица — число показано и окно ушло само; единица — карточка волны, и по
//    таблице бросает уже игрок;
//  — выбор помнит устройство; к заговору волна не относится.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { castRoll } from '../helpers/notice.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** Лист чародея; способ выбирают на карточке, как игрок. @param {string} way */
async function open(way) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = /** @type {any} */ (window).FEED?.shift?.() ?? 3;
      return a;
    };
  }, structuredClone(FIXTURE.hero));
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  await page.click('.foot-stocks');
  await page.click('.drawer-layer .p2-st[data-res="own-surge"]');
  const sw = page.locator('.drawer .sg-way .mode-sw-b');
  assert.deepEqual(await sw.allInnerTexts(), ['Нажму сам', 'Спросить', 'Летит сам']);
  assert.equal(await page.locator('.drawer .sg-way .mode-sw-b.is-on').innerText(), 'Нажму сам');
  await sw.filter({ hasText: way }).click();
  assert.equal(await page.locator('.drawer .sg-way .mode-sw-b.is-on').innerText(), way);
  await shut(page);
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Закрыть шторки. @param {import('playwright').Page} page */
const shut = async (page) => {
  await page.locator('.drawer.is-in .drawer-close').first().click();
  await page.waitForTimeout(300);
  const again = page.locator('.drawer.is-in .drawer-close').first();
  if (await again.count()) await again.click().catch(() => {});
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
};
/** @param {import('playwright').Page} page @param {number[]} v выпавшее, с единицы */
const feed = (page, v) => page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v.map((n) => n - 1));
const gone = (/** @type {import('playwright').Page} */ page) => page.waitForFunction(() => { const l = /** @type {HTMLElement|null} */ (document.querySelector('.r2-layer')); return !l || l.hidden; });
/** «Снаряд хаоса» мимо: заклинание сыграно, окно ушло. @param {import('playwright').Page} page @param {number[]} then что выпадет на волну */
async function cast(page, then) {
  await page.locator('.ft-card', { hasText: 'Снаряд хаоса' }).first().click();
  await page.locator('.drawer .r3-go').waitFor();
  await feed(page, [8]);
  await castRoll(page, 1);
  await page.locator('.r2-foot .r2-btn', { hasText: /^Мимо$/ }).waitFor();
  await feed(page, then);
  await page.locator('.r2-foot .r2-btn', { hasText: /^Мимо$/ }).click();
}
/** @param {import('playwright').Page} page */
const surges = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => String(e.kind).startsWith('surge')).map((/** @type {any} */ e) => [e.kind, e.total]));

test('«Нажму сам»: после заклинания ничего не появляется', async () => {
  const s = await open('Нажму сам');
  await cast(s.page, []);
  await gone(s.page);
  await s.page.waitForTimeout(1200);
  assert.equal(await s.page.locator('.drawer.is-in').count(), 0);
  assert.deepEqual(await surges(s.page), []);
  await s.done();
});

test('«Спросить»: заклинание сыграно — вопрос с кнопкой «Бросить 1к20»; выбор помнит устройство', async () => {
  const s = await open('Спросить');
  await cast(s.page, []);
  await s.page.locator('.drawer.is-in .sg-own').waitFor();
  assert.match(await s.page.locator('.drawer.is-in .drawer-title').innerText(), /Волна дикой магии/);
  assert.deepEqual(await surges(s.page), [], 'сам кубик не летит');
  await feed(s.page, [7]);
  await s.page.locator('.drawer.is-in .r3-go', { hasText: '1к20' }).click();
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).kind === 'surge');
  assert.equal(await s.page.evaluate(() => localStorage.getItem('app-surge-way')), 'ask');
  await s.done();
});

test('«Летит сам»: не единица — число и окно ушло само; единица — карточка, по таблице бросает игрок', async () => {
  const s = await open('Летит сам');
  await cast(s.page, [7]);
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).kind === 'surge');
  await gone(s.page);
  assert.deepEqual(await surges(s.page), [['surge', 7]]);
  assert.equal(await s.page.locator('.drawer.is-in').count(), 0, 'волны нет — ничего не спрашивают');
  await cast(s.page, [1]);
  await s.page.locator('.drawer.is-in .sg-own', { hasText: 'единица' }).waitFor();
  assert.deepEqual((await surges(s.page)).map((/** @type {any} */ x) => x[1]), [7, 1], 'к100 сам не летит');
  await feed(s.page, [52]);
  await s.page.locator('.drawer.is-in .r3-go', { hasText: '1к100' }).click();
  await s.page.locator('.sgn').waitFor();
  assert.match(await s.page.locator('.sgn').innerText(), /щит/i);
  await s.done();
});

test('заговор волну не зовёт', async () => {
  const s = await open('Летит сам');
  await s.page.locator('.ft-card', { hasText: 'Огненный снаряд' }).first().click();
  await feed(s.page, [8]);
  await castRoll(s.page, 0);
  await s.page.locator('.r2-foot .r2-btn', { hasText: /^Мимо$/ }).click();
  await gone(s.page);
  await s.page.waitForTimeout(1200);
  assert.deepEqual(await surges(s.page), []);
  await s.done();
});
