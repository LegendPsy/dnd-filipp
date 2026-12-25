// Режимы «Новичок» и «Про» (Алексей 2026-12-25): монетка на правом верхнем углу портрета, на месте прежнего «?».
//  — «Новичок»: слова у монет «Боя», описание сразу целиком; «Про»: слов у монет нет, в карточке числа и дело,
//    текст за «Читать целиком»; плитки, числа и вкладка от режима не меняются;
//  — выбор помнит устройство.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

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

const TILE = '.ft-field[data-field="action"] .ft-card';
/** Плитки «Боя» и где они стоят. @param {import('playwright').Page} page */
const tiles = (page) => page.$$eval('.fight .ft-card', (cs) => cs.map((c) => { const r = c.getBoundingClientRect(); return `${c.textContent} ${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}`; }));

test('монетка режима: что меняется, что остаётся, что помнит телефон', async () => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
    const page = await (await browser.newContext({ viewport, hasTouch: true })).newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
    await waitReady(page);
    const coin = page.locator('.hero-top .ft-skill');
    const at = `${viewport.width}`;
    assert.equal(await coin.getAttribute('data-skill'), 'novice', `${at}: сначала «Новичок»`);
    assert.equal(await page.locator('.ft-fsay').count(), 3, `${at}: слова у трёх монет`);
    const cut = await page.$$eval('.ft-fsay', (ss) => ss.filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.textContent));
    assert.deepEqual(cut, [], `${at}: слова у монет целиком`);
    await page.waitForTimeout(400);
    const was = await tiles(page);

    // карточка новичка: текст целиком
    await page.locator(TILE).nth(2).click();
    await page.locator('.drawer.is-in .use-btn').waitFor();
    assert.ok(await page.locator('.drawer p.drawer-text').first().isVisible(), `${at}: описание видно`);
    assert.ok(await page.locator('.drawer .drawer-more').isHidden(), `${at}: «Читать целиком» не нужно`);
    await page.click('.drawer-close');
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

    // «Про»: вкладка и плитки те же, слов у монет нет
    await coin.click();
    assert.equal(await coin.getAttribute('data-skill'), 'pro');
    assert.equal(await page.locator('.ft-fsay').count(), 0, `${at}: в «Про» слов у монет нет`);
    await page.waitForTimeout(500);
    assert.deepEqual(await tiles(page), was, `${at}: плитки не сдвинулись`);
    await page.locator(TILE).nth(2).click();
    await page.locator('.drawer.is-in .use-btn').waitFor();
    assert.ok(await page.locator('.drawer p.drawer-text').first().isHidden(), `${at}: текст свёрнут`);
    assert.ok(await page.locator('.drawer .fact').first().isVisible(), `${at}: числа видны`);
    const [more, facts] = await Promise.all(['.drawer-more', 'dl.tk-facts'].map((q) => page.locator(`.drawer ${q}`).first().boundingBox()));
    assert.ok(more && facts && more.y >= facts.y + facts.height - 11, `${at}: «Читать целиком» не на числах`);
    await page.click('.drawer .drawer-more');
    assert.ok(await page.locator('.drawer p.drawer-text').first().isVisible(), `${at}: текст раскрылся`);

    // помнит устройство
    await page.reload();
    await waitReady(page);
    assert.equal(await coin.getAttribute('data-skill'), 'pro', `${at}: выбор помнится`);
    assert.deepEqual(errors, []);
    await page.context().close();
  }
});
