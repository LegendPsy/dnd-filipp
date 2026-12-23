// Умения «после промаха» в окне броска (Алексей 2026-12-19): нажали «Мимо» — окно не уходит, в зоне под ним
// стоят умения «после промаха». Мастер дуэлянт (плут-бретёр 17): переброс к20 с преимуществом, итог лотка пересчитывается.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { throwDice } from '../helpers/roll.js';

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


test('«Мимо» в окне броска: окно остаётся, Мастер дуэлянт перебрасывает к20 с преимуществом', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, duelist());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  // кубик честный: выпали 20 или 1 — «Попал / Мимо» не спрашивается (крит решает сам); тогда атака заново с чистого листа
  const miss = page.locator('.r2-foot .r2-step', { hasText: 'Мимо' });
  for (let k = 0; k < 6; k++) {
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=self');
    await waitReady(page);
    await page.locator('.ft-fields .ft-card[data-atk]').first().click();
    await page.locator('.drawer .ft-flow > .use-btn').click();
    await page.locator('.r2-layer.is-open').waitFor();
    await throwDice(page);
    if (await miss.count()) break;
  }
  await miss.click();
  // окно остался, внизу «Готово», умение стоит в зоне
  const item = page.locator('.r2-zone .tb-more-i', { hasText: 'Мастер дуэлянт' });
  await item.waitFor({ timeout: 4000 });
  assert.ok(await page.locator('.r2-layer.is-open').count(), 'окно не ушёл после «Мимо»');
  assert.equal(await page.locator('.r2-done').isVisible(), true, 'есть «Готово»');
    await page.screenshot({ path: join(OUT_DIR, 'roll-miss-1.png') });
  await item.click();
  assert.match(await page.locator('.r2-zone .tb-desc-h').innerText(), /преимуществом/);
  await page.locator('.r2-zone .tb-apply').click();
  // новый к20 берёт рука: ждём подпись «Бросьте новый к20»
  await page.locator('.r2-zone .tb-calm', { hasText: 'Бросьте новый' }).waitFor({ timeout: 8000 });
  await throwDice(page);
  // в счёт идёт новый к20 (лучший из двух, его берёт ядро), прежний помнится
  const e = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1));
  assert.equal(e.re, 1, 'к20 переброшен');
  assert.ok(e.dice[0].was >= 1, 'прежнее число помнится');
  const d = (await page.locator('.r2-sum').first().innerText()).replace(/\u00a0/g, ' ');
  assert.match(d, new RegExp(`^${e.dice[0].v} \\+ .*= ${e.total}$`), d);
  await page.screenshot({ path: join(OUT_DIR, 'roll-miss-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
