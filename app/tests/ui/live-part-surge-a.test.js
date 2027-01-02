// ВОЛНА ДИКОЙ МАГИИ, первая половина таблицы (заход 1, порция 3.3): у каждой строки свой рисунок того, что случилось с героем.
//  — строка играет, отменяется, прерывается и не оставляет следов, хоть с портретом, хоть с буквой;
//  — пока открыта карточка с итогом, рисунок ждёт: текст читают;
//  — на компьютере новая строка «Действует сейчас» ложится в свой столбец, когда до неё дошла волна;
//  — «Разрушительные заклинания»: новая кость вылетает из той, где максимум.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still, waitReady, watchErrors } from '../helpers/browser.js';
import { face, fresh, openAt, play, playAll } from '../helpers/live.js';
import { testPart } from '../helpers/live-part.js';
import { SORC5 } from '../../samples/sorc5.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/surge-a.js';
import { GROW } from '../../engine/ui/live/parts/surge-a-rolls.js';

/** @typedef {import('../helpers/live.js').Play} Play */
const PIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#a63"/></svg>');
/** Чародей, у которого уже выпала эта строка. @param {number} n @param {boolean} [pic] */
const wild = (n, pic) => () => { const h = /** @type {any} */ (structuredClone(SORC5)); if (pic) h.who.portrait = PIC; h.state.surge = { table: 'wild-surge', rolls: [n] }; h.state.hp.cur = 12; return h; };
const pick = (/** @type {number} */ n) => ({ t: 'surge.pick', roll: n });
const ids = Object.keys(scenes.ROWS), lines = ids.filter((id) => /-\d+$/.test(id)).map((id) => Number(id.split('-')[1]));
/** Гости таблицы 2024 года: кто пришёл, решает второй бросок (к4). @type {[string, number][]} */
const GUESTS = [['surge-duodrone', 1], ['surge-flumph', 2], ['surge-monodrone', 3]];

testPart({ name: 'волна, первая половина', scenes, uses: [['surge-blink', ['tile.deed', wild(43), 'fight', [pick(43)], [{ t: 'use', act: 'surge-blink' }]]]] });

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('волна: рисунок есть у каждой строки первой половины, кроме заклинаний', () => {
  const rows = /** @type {any} */ (standRules().tables.get('wild-surge')).t.rows;
  // заклинания рисует само заклинание: 7, 9, 13, 19, 45
  assert.deepEqual(lines, rows.map((/** @type {any} */ r) => r.lo).filter((/** @type {number} */ n) => n < 50 && ![7, 9, 13, 19, 45].includes(n)));
  for (const n of lines) assert.ok(rows.some((/** @type {any} */ r) => r.id === `surge-${String(n).padStart(2, '0')}`), `нет строки ${n}`);
  assert.deepEqual(Object.keys(GROW), ['spell-bombardment']);
});
for (const i of [0, 1, 2, 3]) test(`волна: строки играют, прерываются и не оставляют следов (${i + 1} из 4)`, () => playAll(browser, server, lines.filter((_, k) => k % 4 === i).map((n, k) => /** @type {Play} */ (['surge.row', wild(n, k % 2 === 0), 'fight', [], [pick(n)]]))));

test('волна 2024 года: гость со второго броска приходит своим рисунком и не оставляет следов', async () => {
  const mix = { house: { mix: { 'sub:wild-magic': '2024' } } };
  const rows = /** @type {any} */ (standRules(mix).tables.get('wild-surge')).t.rows.find((/** @type {any} */ r) => r.id === 'surge-guest').sub.rows;
  assert.deepEqual(ids.filter((id) => !/-\d+$/.test(id)).sort(), GUESTS.map(([id]) => id).sort());
  await Promise.all(GUESTS.map(async ([id, die]) => {
    assert.equal(rows.find((/** @type {any} */ r) => r.lo === die).id, id);
    const { ctx, page, errors } = await openAt(browser, server, { ...wild(5, true)(), ...mix }, 'fight');
    await page.evaluate((n) => { crypto.getRandomValues = (/** @type {any} */ a) => { a[0] = n - 1; return a; }; }, die);
    assert.equal(await play(page, [pick(5)]), 'surge.row', id);
    await page.locator('.live-fx').waitFor({ state: 'attached' });
    await still(page);
    const end = await face(page);
    assert.equal(end.left, 0, id);
    assert.deepEqual(end, await fresh(page), id);
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }));
});

test('волна на компьютере: новое встаёт в строку «Действует», следов нет', async () => {
  const { ctx, page, errors } = await openAt(browser, server, wild(23, true)(), 'fight', { viewport: { width: 1366, height: 800 }, hasTouch: false, isMobile: false });
  assert.equal(await play(page, [pick(23)]), 'surge.row');
  await page.locator('.live-fx').waitFor({ state: 'attached' });
  await still(page);
  const now = page.locator('.sheet-pane .ft-now', { hasText: 'Синяя кожа' });
  assert.equal(await now.evaluate((n) => getComputedStyle(n).visibility), 'visible');
  const end = await face(page);
  assert.equal(end.left, 0);
  assert.deepEqual(end, await fresh(page));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волна: пока читают карточку с итогом, рисунок ждёт', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript((h) => {
    const w = /** @type {any} */ (globalThis);
    w.APP_STAND_HERO = h;
    // к100 ложится на 23: синяя кожа
    crypto.getRandomValues = (/** @type {any} */ a) => { a[0] = 22; return a; };
    // был ли рисунок, пока карточка с итогом на экране
    setInterval(() => { const n = document.querySelector('.drawer.is-in .sgn'); if (n && document.querySelector('.live-fx')) w.OVER = true; }, 30);
  }, structuredClone(SORC5));
  const page = await ctx.newPage(), errors = watchErrors(page);
  page.setDefaultTimeout(15000);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  await page.click('.foot-stocks');
  await page.click('.drawer-layer .p2-st[data-res="own-surge"]');
  await page.locator('.drawer.is-in button', { hasText: 'Сразу 1к100' }).click();
  await page.locator('.sgn').waitFor();
  assert.match(await page.locator('.sgn').innerText(), /синя|синей|синяя/i);
  await page.waitForTimeout(900);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).OVER), undefined, 'рисунок поверх карточки');
  assert.equal(await page.locator('.live-fx').count(), 0);
  for (let i = 0; i < 4 && await page.locator('.drawer.is-in .drawer-close').count(); i++) { await page.locator('.drawer.is-in .drawer-close').last().click().catch(() => {}); await page.waitForTimeout(120); }
  await page.locator('.live-fx').waitFor({ state: 'attached', timeout: 8000 });
  await still(page);
  assert.equal((await face(page)).left, 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Разрушительные заклинания»: кость с максимумом бросает вторую, итог сходится', async () => {
  const own = await launch({ tray: true });
  const hero = /** @type {any} */ (structuredClone(SORC5));
  while (hero.build.lv.length < 18) hero.build.lv.push({ cls: 'sorcerer', hp: 'avg', picks: {} });
  hero.state.hp.cur = 90;
  const ctx = await own.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; crypto.getRandomValues = (/** @type {any} */ a) => { a[0] = 9; return a; }; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  page.setDefaultTimeout(15000);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  const lands = () => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
  const landed = (/** @type {number} */ n) => page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy; }, n);
  await page.locator('.ft-fields .ft-card[data-atk="hellish-rebuke"]').first().click();
  let n = await lands();
  await page.locator('.drawer .r3-go:visible').first().click();
  await landed(n);
  const count = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.length), was = await count();
  n = await lands();
  await page.locator('[data-act="spell-bombardment"] .go, .ft-offer:has-text("Разрушительные заклинания") button:has-text("Сделать")').first().click();
  await landed(n);
  assert.equal(await count(), was + 1, 'новая кость на столе');
  await page.waitForFunction((want) => document.querySelector('.r2-res')?.textContent?.includes(String(want)), (was + 1) * 10);
  assert.deepEqual(errors, []);
  await own.close();
});
