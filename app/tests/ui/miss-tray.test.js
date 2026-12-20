// Умения «после промаха» в лотке (Алексей 2026-12-19): нажали «Мимо» в лотке — лоток не уходит, в зоне под ним
// стоят умения «после промаха». Мастер дуэлянт (плут-бретёр 17): переброс к20 с преимуществом, итог лотка пересчитывается.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, leave: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const duelist = () => ({
  fmt: 1, id: 'stand-duelist', edition: '2014', books: 'all', who: { name: 'Вэл' },
  build: {
    gen: 'array', base: { str: 10, dex: 15, con: 13, int: 12, wis: 8, cha: 14 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: 17 }, (_, i) => ({ cls: 'rogue', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'swashbuckler' } : {}), picks: {} })),
  },
  state: { hp: { cur: 80, temp: 0 } }, bag: { items: [{ uid: 's1', id: 'rapier', eq: 'main' }] },
});

/** Горсть в руке — нажать по лотку, дождаться итога. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.length && /** @type {any} */ (window).APP_TRAY.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click({ position: { x: 60, y: 60 } });
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
}

test('«Мимо» в лотке: лоток остаётся, Мастер дуэлянт перебрасывает к20 с преимуществом', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, duelist());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  // кубик честный: выпали 20 или 1 — «Попал / Мимо» не спрашивается (крит решает сам); тогда атака заново с чистого листа
  const miss = page.locator('.tray-foot-ask .tray-foot-b', { hasText: 'Мимо' });
  for (let k = 0; k < 6; k++) {
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.locator('.ft-fields .ft-card[data-atk]').first().click();
    await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).click();
    await page.locator('.tray-layer.is-open').waitFor();
    await throwDice(page);
    if (await miss.count()) break;
  }
  await miss.click();
  // лоток остался, внизу светлое «Закрыть», умение стоит в зоне
  const item = page.locator('.tray-zone .tb-more-i', { hasText: 'Мастер дуэлянт' });
  await item.waitFor({ timeout: 4000 });
  assert.ok(await page.locator('.tray-layer.is-open').count(), 'лоток не ушёл после «Мимо»');
  assert.equal(await page.locator('.tray-foot > .tray-foot-b').isVisible(), true, 'есть «Закрыть»');
  assert.match(await item.innerText(), /преимуществом/);
  await page.screenshot({ path: join(OUT_DIR, 'miss-tray-1.png') });
  await item.click();
  await page.locator('.tray-zone .tb-apply').click();
  // новый к20 берёт рука: ждём подпись «Бросьте новый к20»
  await page.locator('.tray-zone .tb-calm', { hasText: 'Бросьте новый' }).waitFor({ timeout: 8000 });
  await throwDice(page);
  const d = (await page.locator('.tray-sum-d').first().innerText()).replace(/\u00a0/g, ' ');
  assert.match(d, /к20/, d);
  await page.screenshot({ path: join(OUT_DIR, 'miss-tray-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
