// Метание на «Бое» (Алексей 2026-12-18, игра Тембель): ручной топор наготове — «Ударить вблизи / Метнуть»,
// после броска топор лежит («Поднять»), второй топор — второй рукой бонусным действием; секиру можно бросить как
// подручный предмет; «Оружие наготове» на «Экипировке». Тембель открывается как тестовый герой (?sample=tembel).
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
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

for (const file of ['iphone-se', 'iphone-15']) {
  test(`Тембель метает топоры и секиру (${file})`, async () => {
    const phone = PHONES.find((p) => p.file === file) ?? PHONES[0];
    const ctx = await browser.newContext(phone.options);
    await ctx.route(/supabase\.co/, (r) => r.abort());
    // к20 без 1 и 20: всегда есть «Попал» и «Мимо»
    await ctx.addInitScript(() => {
      let k = 0;
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (/** @type {any} */ a) => {
        if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
        a[0] = 10 + (k++ % 7);
        return a;
      };
    });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + '?sample=tembel');
    await page.waitForURL(/\?h=[0-9a-f]{32}$/);
    await waitReady(page);
    await page.locator('.who-name').waitFor();
    const shot = (/** @type {string} */ n) => page.screenshot({ path: join(OUT_DIR, `throw-${file}-${n}.png`) });
    const close = async () => {
      await page.click('.drawer-close');
      await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
    };
    /** Лоток мог остаться поверх шторки: убрать его нажатием «Закрыть», если он есть. */
    const tray = async () => {
      const b = page.locator('.tray .go:has-text("Закрыть"), .tray button:has-text("Закрыть")');
      if (await b.count()) await b.first().click().catch(() => {});
    };

    // «Экипировка»: оружие наготове — секира, два топора, четыре копья
    await page.click('.tab[data-tab="gear"]');
    await page.waitForSelector('.gq-ready');
    assert.match(await page.textContent('.gq-ready .gq-title') || '', /Наготове к бою · 3/);
    assert.equal(await page.locator('.gq-ready .gq-row').count(), 3);
    await page.click('.gr-rdy');
    await page.waitForSelector('.gr-rdy-r');
    await shot('1-nagotove');
    assert.equal(await page.locator('.gr-rdy-r.is-on').count(), 3);
    await close();

    // «Бой»: карточки всего оружия наготове, бой — вторым нажатием на вкладку
    await page.click('.tab[data-tab="fight"]');
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
    await page.tap('.tab[data-tab="fight"]');
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
    for (const uid of ['g1', 'g2', 'g4']) assert.equal(await page.locator(`.ft-card[data-atk="${uid}"]`).count(), 1, `карточка ${uid}`);

    // ручной топор: «Метнуть» — дальность 20/60 и прибавка Силы
    await page.tap('.ft-card[data-atk="g2"]');
    await page.waitForSelector('.drawer .ft-how');
    await page.tap('.drawer .ft-how [data-how="throw"]');
    const body = await page.textContent('.drawer-body') || '';
    assert.match(body, /20 футов, до 60 футов с помехой/);
    assert.match(body, /лежит там, куда упало/);
    await shot('2-metnut');
    await page.tap('.drawer .go:has-text("Бросить атаку")');
    await tray();
    await page.tap('.drawer .go:has-text("Мимо")');
    await tray();
    // второй топор — второй рукой, бонусным действием
    const twf = page.locator('.drawer [data-twf]');
    await twf.first().waitFor();
    await shot('3-vtoroj-rukoj');
    await twf.first().tap();
    await page.waitForSelector('.drawer .ft-how');
    assert.match(await page.textContent('.drawer-body') || '', /без прибавки характеристики/);
    await close();
    // брошенный топор лежит: нажатие — «Поднять»
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
    assert.match(await page.textContent('.ft-card[data-atk="g2"]') || '', /лежит/);
    await page.tap('.ft-card[data-atk="g2"]');
    await page.waitForSelector('.drawer .fix-go');
    await shot('4-podnyat');
    await page.tap('.drawer .fix-go');
    await page.waitForSelector('.drawer .ft-how');
    await close();

    // секира: бросить как подручный предмет — 1к4, без бонуса мастерства
    await page.tap('.ft-card[data-atk="g1"]');
    await page.waitForSelector('.drawer .ft-how');
    await page.tap('.drawer .ft-how [data-how="throw"]');
    const big = await page.textContent('.drawer-body') || '';
    assert.match(big, /нет свойства «метательное»/);
    assert.match(big, /1к4/);
    await shot('5-sekira');
    await close();
    assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []);
    await ctx.close();
  });
}
