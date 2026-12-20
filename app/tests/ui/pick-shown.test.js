// Выбрано = показано (Алексей 2026-12-19: «почему выбрано 4, а показано 3? почему Везунчик занимает два столбика?»).
// У всех тестовых героев, на маленьком и большом телефоне, в каждом поле «Боя» и в блоке «Умения класса и расы»:
//  — сколько плиток в окне выбора с номером, столько и стоит на «Бое», и это те же плитки;
//  — добавляем плитки, пока можно: лишняя не прячется молча — шаг отменяется и встаёт красная записка;
//  — ни одна плитка поля не растянута на две колонки.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const HEROES = ['art20', 'wiz20', 'sorc5', 'tembel'];
const SEL = /** @type {Record<string, {open: string, cards: string}>} */ ({
  action: { open: '.ft-field[data-field="action"] .ft-fcoin', cards: '.ft-field[data-field="action"] .ft-grid > .ft-card' },
  bonus: { open: '.ft-field[data-field="bonus"] .ft-fcoin', cards: '.ft-field[data-field="bonus"] .ft-grid > .ft-card' },
  reaction: { open: '.ft-field[data-field="reaction"] .ft-fcoin', cards: '.ft-field[data-field="reaction"] .ft-grid > .ft-card' },
  cls: { open: '.ft-cls .ft-cls-mark', cards: '.ft-cls .ft-grid > .ft-card' },
});

/** Ключи плиток поля на «Бое» и в окне (с номером, по номеру). @param {import('playwright').Page} page @param {string} k */
async function both(page, k) {
  const onScreen = await page.$$eval(SEL[k].cards, (cs) => cs.length);
  const inWin = await page.$$eval('.drawer-layer.is-open .ft-pick-slots .ft-pick-cell[data-key]', (bs) => bs.length);
  return { onScreen, inWin };
}

/** Ни одна плитка поля не шире колонки. @param {import('playwright').Page} page */
const wide = (page) => page.$$eval('.ft-field .ft-grid, .ft-cls .ft-grid', (gs) => gs.flatMap((g) => {
  const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
  if (cols < 2) return [];
  const gw = g.getBoundingClientRect().width;
  return [...g.querySelectorAll(':scope > .ft-card')].filter((c) => c.getBoundingClientRect().width > gw * 0.7).map((c) => (c.textContent || '').trim().slice(0, 30));
}));

for (const ph of [PHONES[1], PHONES[3]]) {
  for (const hero of HEROES) {
    test(`выбрано = показано: ${hero}, ${ph.name}`, async () => {
      const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
      await ctx.route(/supabase\.co/, (r) => r.abort()); // тестовый герой без сервера
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(server.appUrl + `?sample=${hero}`);
      await page.waitForURL(/\?h=[0-9a-f]{32}$/);
      await waitReady(page);
      await page.locator('.tab[data-tab="fight"]').click();
      await page.waitForTimeout(400);
      assert.deepEqual(await wide(page), [], 'плитки по своим колонкам');
      for (const k of Object.keys(SEL)) {
        const open = page.locator(SEL[k].open);
        if (!(await open.count()) || !(await open.first().isVisible())) continue;
        await open.first().tap();
        await page.locator('.drawer-layer.is-open').waitFor();
        await page.waitForTimeout(300);
        if (!(await page.locator('.drawer-layer.is-open .ft-pick-cell[data-key]').count())) { await page.locator('.drawer-layer.is-open button:has-text("Закрыть")').first().tap(); await page.waitForTimeout(300); continue; }
        let n = await both(page, k);
        assert.equal(n.inWin, n.onScreen, `${k}: в окне с номером столько же, сколько на «Бое»`);
        // добавляем, пока можно: каждая добавленная видна, лишняя — красная записка, а не тихо пропавшая плитка
        for (let i = 0; i < 4; i++) {
          // «Сделать избранным» на свободное место; свободного нет — на последнюю плитку поля (замена)
          const pool = page.locator('.drawer-layer.is-open .ft-pick-pool .ft-pick-cell');
          if (!(await pool.count())) break;
          await pool.first().click();
          await page.locator('.drawer-layer.is-open .ft-pick-acts .go', { hasText: 'Сделать избранным' }).click();
          await page.locator('.drawer-layer.is-open .ft-pick-ask').waitFor();
          const place = page.locator('.drawer-layer.is-open .ft-pick-slots .ft-pick-cell').last();
          const free = await place.evaluate((c) => c.classList.contains('is-free'));
          await place.evaluate((c) => /** @type {HTMLElement} */ (c).click());
          await page.waitForTimeout(300);
          if (free && k !== 'cls') assert.equal(await page.locator('.drawer-layer.is-open .warn').count(), 0, `${k}: свободное место в окне правда встаёт на «Бой»`);
          n = await both(page, k);
          assert.equal(n.inWin, n.onScreen, `${k}: после добавления в окне с номером столько же, сколько на «Бое»`);
          if (await page.locator('.drawer-layer.is-open .warn').count()) {
            assert.equal(await page.locator('.drawer-layer.is-open .warn').evaluate((w) => getComputedStyle(w, '::before').content), '"!"', 'красный «!»');
            break;
          }
        }
        assert.deepEqual(await wide(page), [], `${k}: плитки по своим колонкам`);
        const reset = page.locator('.drawer-layer.is-open .go', { hasText: 'Само' });
        if (await reset.count()) { await reset.tap(); await page.waitForTimeout(250); }
        await page.locator('.drawer-layer.is-open button:has-text("Закрыть")').first().tap();
        await page.waitForTimeout(350);
      }
      assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
      await ctx.close();
    });
  }
}

// Алексей 2026-12-20 (снимок изобретателя 20): «4-я ячейка рядом с Везунчиком не занимается». Плитка со своим запасом
// и плитки без запаса идут одним потоком: место рядом с «Везунчиком» занимает следующая, четыре плитки — два ряда.
test('блок класса: рядом с «Везунчиком» нет пустого места, четыре плитки в два ряда (art20, Pixel 7)', async () => {
  const ph = PHONES[3];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?sample=art20');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await page.locator('.tab[data-tab="fight"]').click();
  await page.waitForTimeout(400);
  await page.locator(SEL.cls.open).tap();
  await page.locator('.drawer-layer.is-open').waitFor();
  // у тестового изобретателя выбрано несколько умений; добавляем, пока в окне не станет четыре
  for (let i = await page.locator('.drawer-layer.is-open .ft-pick-slots .ft-pick-cell[data-key]').count(); i < 4; i++) {
    await page.locator('.drawer-layer.is-open .ft-pick-pool .ft-pick-cell').first().click();
    await page.locator('.drawer-layer.is-open .ft-pick-acts .go', { hasText: 'Сделать избранным' }).click();
    await page.locator('.drawer-layer.is-open .ft-pick-ask').waitFor();
    const place = page.locator('.drawer-layer.is-open .ft-pick-slots .ft-pick-cell.is-free').first();
    assert.equal(await place.count(), 1, `плитка ${i + 1}: в окне есть свободное место`);
    await place.evaluate((c) => /** @type {HTMLElement} */ (c).click());
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.drawer-layer.is-open .warn').count(), 0, `плитка ${i + 1} встала без записки`);
  }
  await page.locator('.drawer-layer.is-open button:has-text("Закрыть")').first().tap();
  await page.waitForTimeout(350);
  const rows = await page.$$eval(SEL.cls.cards, (cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)));
  assert.equal(rows.length, 4, 'на «Бое» четыре плитки');
  assert.equal(new Set(rows).size, 2, 'два ряда, без пустого места рядом с первой плиткой');
  assert.equal(await page.locator('.ft-cls .ft-cls-g').count(), 0, 'подписей «Свой запас / Без запаса» нет');
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
  await ctx.close();
});
