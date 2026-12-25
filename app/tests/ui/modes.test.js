// Окна с режимами (Алексей 2026-12-23, снимок «Скимитара»: «от того, что ты нажмёшь ударить вблизи, он не начнёт тут же
// бить… чтобы стало более понятно, что это просто переключение между режимами, и вот выбор использовать этот выбранный»).
// Код: engine/ui/modes.js. Правило: режим — переключатель из половинок сверху, он меняет только числа; дело делает одна
// кнопка внизу, и на ней написано само дело: у броска это то, что полетит («Бросить 1к20 + 8», 2026-12-25).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { DRUID14 } from '../../samples/druid14.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} ph @param {any} [own] герой целиком вместо чародея стенда */
async function sheet(ph, own) {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  if (own) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, own);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  return { ctx, page, errors };
}

for (const ph of [PHONES[0], PHONES[1]]) {
  test(`скимитар: переключатель меняет числа, кнопка одна и называет дело — ${ph.name}`, async () => {
    const { ctx, page, errors } = await sheet(ph, DRUID14);
    await page.locator('.ft-card[data-tile="atk"], .ft-card[data-atk]', { hasText: 'Скимитар' }).first().click();
    const sw = page.locator('.drawer .mode-sw[data-modes="how"]');
    await sw.waitFor();
    await page.waitForTimeout(400);
    const go = page.locator('.drawer .use-btn');
    const damage = async () => (await page.locator('.drawer .tk-facts, .drawer .atk-info').first().innerText()).replace(/\s+/g, ' ');
    const journal = () => page.evaluate(() => document.querySelectorAll('.drawer .ft-note').length);

    assert.equal(await go.count(), 1, 'дело делает одна кнопка');
    assert.match(await go.innerText(), /^Бросить 1к20\s\+\s\d+$/);
    assert.match(await damage(), /1к6 \+ 3/, 'скимитар: 1к6 + Ловкость');
    const h0 = await journal();
    await sw.locator('[data-mode="throw"]').click();
    assert.match(await go.innerText(), /^Бросить 1к20\s\+\s\d+$/);
    assert.equal(await go.count(), 1, 'кнопка по-прежнему одна');
    assert.match(await damage(), /1к4/);
    assert.equal(await journal(), h0, 'переключение ничего не бросило');
    assert.equal(await page.locator('.drawer-layer.is-open').count(), 1, 'и карточку не закрыло');

    const m = await page.evaluate(() => {
      const box = (/** @type {Element|null} */ e) => /** @type {Element} */ (e).getBoundingClientRect();
      const d = /** @type {Element} */ (document.querySelector('.drawer.is-in'));
      const own = /** @type {Element} */ (d.querySelector('.mode-sw[data-modes="how"]'));
      const on = own.querySelectorAll('.mode-sw-b[aria-checked="true"]');
      return {
        on: on.length, sw: box(own).bottom, go: box(d.querySelector('.use-btn')).top,
        taps: [...own.querySelectorAll('.mode-sw-b')].map((b) => ({ h: box(b).height, w: box(b).width, cut: b.scrollWidth > b.clientWidth + 1, font: parseFloat(getComputedStyle(b).fontSize) })),
      };
    });
    assert.equal(m.on, 1);
    assert.ok(m.sw < m.go, 'переключатель выше кнопки дела');
    for (const t of m.taps) assert.ok(t.h >= 44 && t.w >= 44 && !t.cut && t.font >= 11, JSON.stringify(t));
    assert.ok(Math.abs(m.taps[0].w - m.taps[1].w) <= 1, 'половинки одной ширины');

    // дальше выбранный режим и применяется; к20 честный, но здесь всегда 12: на 20 и на 1 «Мимо» не спрашивают
    await page.evaluate(() => {
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (/** @type {any} */ a) => { real(a); if (a instanceof Uint32Array) a.fill(11); return a; };
    });
    await go.click();
    await page.locator('.drawer .go', { hasText: 'Мимо' }).first().waitFor();
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
