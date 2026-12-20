// Подсказки под итогом броска урона (проверка механик, пункт 4) на стенде: жрица Бури накладывает «Волну грома»,
// под уроном — «Разрушительный гнев»; нажатие тратит Божественный канал, итог становится наибольшим (2к8 → 16);
// второй раз к тому же броску менять нечего. Телефон 390 и маленький 360: карточка и кнопка видны целиком.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openUse, NOTICE } from '../helpers/notice.js';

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

for (const [w, h] of [[390, 844], [360, 640]]) {
  test(`Разрушительный гнев под уроном «Волны грома», экран ${w}×${h}`, async () => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=storm&tab=fight');
    await waitReady(page);
    await page.locator('.ft-card', { hasText: 'Волна грома' }).first().click();
    await openUse(page);
    await page.locator(`${NOTICE} .slot-tile[data-lvl="1"]`).click();
    const sec = page.locator('.drawer .ft-after[data-after="my-dmg"]');
    await sec.waitFor({ state: 'attached' });
    const card = sec.locator('.ft-offer[data-act="destructive-wrath"]');
    // на костях уже 8 и 8 (1 из 64): менять нечего, подсказки нет
    if (await page.locator('.drawer .ft-roll-v').first().textContent() === '16') { assert.equal(await card.count(), 0); await page.close(); return; }
    await card.waitFor();
    const go = card.locator('.ft-chip-go', { hasText: 'Сделать' });
    await go.scrollIntoViewIfNeeded();
    const box = await go.boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= w + 1, 'кнопка «Сделать» целиком на экране');
    assert.ok((box?.height ?? 0) >= 36, 'кнопку легко нажать пальцем');
    await go.click();
    const done = sec.locator('.ft-after-done');
    await done.waitFor();
    assert.match(await done.textContent() || '', /Разрушительный гнев: было \d+, стало 16/);
    // крупное число итога стало новым; к тому же броску больше не предлагается
    assert.equal(await page.locator('.drawer .ft-roll-v').first().textContent(), '16');
    assert.equal(await sec.locator('.ft-offer[data-act="destructive-wrath"]').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
  });
}
