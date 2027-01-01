// Замены на новом уровне нажатиями (окно engine/ui/level.js, ступень engine/ui/path.js). Механика: tests/create/level-swaps.test.js.
//  1. Уровень уже взят (чародей 4 уровня, мастер разрешил замены позже): «Путь героя» → ступень → «Заменить выбранное раньше».
//  2. При взятии уровня: строка «Мастер разрешает замены?» открывает замены тут же; «одно из двух» сказано словами.
//  3. Сменил дар договора: окно само ведёт к воззванию, которое больше не подходит.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { levelAt, openLevel, walkLevel, lookAt } from '../helpers/level.js';
import { leveler } from '../../engine/create/levelup.js';
import { C, grownHero } from '../helpers/new-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const L = leveler(C.rules);

before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} sub @param {number} lvl */
function heroAt(sub, lvl) {
  const h = structuredClone(grownHero(L, /** @type {any} */ (C.rules.subclasses.get(sub)), lvl));
  h.who = { name: 'Проба' };
  delete h.house;
  return h;
}
/** @param {any} hero @param {string} [tab] */
async function stand(hero, tab = 'char') {
  const ctx = await browser.newContext({ viewport: { width: 428, height: 926 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(6000);
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @returns {Promise<any>} */
const heroNow = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
/** @param {import('playwright').Page} page @param {string} name */
const shot = (page, name) => page.screenshot({ path: join(OUT_DIR, `swaps-${name}.png`) });
/** @param {import('playwright').Page} page */
const allow = (page) => page.locator('.lv-page [data-allow="swaps"]');

test('уровень уже взят: метамагию меняют на ступени «Пути героя», хиты и прочее стоят', async () => {
  const hero = heroAt('wild-magic', 4);
  const { ctx, page, errors } = await stand(hero);
  await page.locator('.hero-top .who-name').click();
  await page.locator('.pt-row[data-lvl="4"]').click();
  await page.locator('[data-swapat="4"]').waitFor();
  await page.waitForTimeout(350);
  await shot(page, '1-step');
  await page.locator('[data-swapat="4"]').click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.match(await page.locator('.lv-title h2').innerText(), /Замены на 4 уровне/);
  await shot(page, '2-off');
  assert.equal(await page.locator('[data-swap="swap:metamagic"]').count(), 0);
  await allow(page).click();
  const row = page.locator('[data-swap="swap:metamagic"]');
  assert.match(await row.innerText(), /Заменить метамагию/);
  assert.equal(await allow(page).count(), 0);
  await shot(page, '3-on');
  await lookAt(page);
  await row.click();
  await shot(page, '4-out');
  await page.locator('.lv-page [data-id]').first().click();
  await shot(page, '5-in');
  await page.locator('.lv-page [data-id]:not(:disabled)').first().click();
  await page.locator('.lv-acts .go', { hasText: 'Готово' }).click();
  assert.match(await row.innerText(), /→/);
  assert.match(await page.locator('[data-swap="swap:sorcerer-cantrips"]').innerText(), /что-то одно/);
  await shot(page, '6-done');
  await page.locator('.lv-dock .lv-go', { hasText: 'Заменить' }).click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  const now = await heroNow(page);
  assert.equal(now.build.lv.length, 4);
  assert.equal(now.build.lv[3].swap[0].c, 'metamagic');
  assert.equal(now.state.hp.cur, hero.state.hp.cur);
  await page.waitForTimeout(400);
  await shot(page, '7-after');
  assert.match(await page.locator('.drawer').innerText(), /→/, 'вернулись туда, откуда пришли, и замена видна');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('берём уровень: разрешение мастера открывает замены на том же листе', async () => {
  const { ctx, page, errors } = await stand(heroAt('wild-magic', 3));
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: 'end' })).no, '');
  await allow(page).scrollIntoViewIfNeeded();
  await shot(page, '8-take');
  await allow(page).click();
  assert.equal((await levelAt(page)).kind, 'end', 'ответы на месте');
  await page.locator('[data-swap="swap:metamagic"]').click();
  await page.locator('.lv-page [data-id]').first().click();
  await page.locator('.lv-page [data-id]:not(:disabled)').first().click();
  await page.locator('.lv-acts .go', { hasText: 'Готово' }).click();
  await page.locator('.lv-dock .lv-go').click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  const now = await heroNow(page);
  assert.equal(now.build.lv[3].swap[0].c, 'metamagic');
  assert.equal(now.house.opt.swaps, true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('колдун сменил дар договора: воззвание не по нему окно требует заменить', async () => {
  const h = heroAt('fiend', 11);
  const inner = new Set(C.rules.options.get(h.build.lv[2].picks['pact-boon']).choose?.map((/** @type {any} */ c) => c.id));
  for (const e of h.build.lv) for (const k of Object.keys(e.picks || {})) if (inner.has(k)) delete e.picks[k];
  h.build.lv[2].picks['pact-boon'] = 'pact-of-the-blade';
  h.build.lv[4].picks.invocations = 'thirsting-blade';
  h.house = { opt: { swaps: true } };
  const { ctx, page, errors } = await stand(h);
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: 'end' })).no, '');
  await page.locator('[data-swap="swap:pact-boon"]').click();
  await page.locator('.lv-page [data-id]').first().click();
  await page.locator('.lv-page [data-id="pact-of-the-chain"]').click();
  await page.locator('.lv-acts .go', { hasText: 'Готово' }).click();
  const must = page.locator('[data-swap="swap:invocations@thirsting-blade"]');
  assert.match(await must.innerText(), /больше не подходит/);
  await must.scrollIntoViewIfNeeded();
  await shot(page, '9-must');
  await page.locator('.lv-dock .lv-go').click();
  assert.equal((await levelAt(page)).kind, 'swap', 'кнопка ведёт к тому, что осталось');
  await shot(page, '10-must-in');
  await page.locator('.lv-page [data-id]:not(:disabled)').first().click();
  await page.locator('.lv-acts .go', { hasText: 'Готово' }).click();
  await walkLevel(page);
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  const now = await heroNow(page);
  assert.deepEqual(now.build.lv[11].swap.map((/** @type {any} */ s) => s.c), ['pact-boon', 'invocations']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
