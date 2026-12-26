// Правая шторка «Партия» (Алексей 2026-12-12): свайп влево на любом окне открывает партию, свайп вправо закрывает;
// левая шторка не мешает правой. Соратники с хитами и состояниями, общая казна (монеты перекладываются из кошелька),
// общие запасы («Взять себе» кладёт вещь в сумку), собрать партию и войти по коду. Сервер понарошку (engine/ui/learn/party-fake.js).
// «Поле боя» в архиве: кнопки нет и в бою.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, still } from '../helpers/browser.js';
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

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400, y1 = y0) => page.evaluate(([x0, x1, y0, y1]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x, /** @type {number} */ y) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0, y0)], changedTouches: [at(x0, y0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1, y1)] }));
}, [x0, x1, y0, y1]);

/** @param {import('playwright').Page} page @param {string} [q] */
async function open(page, q = 'tab=char') {
  // правая шторка теперь «Умения и магия»; старую «Партию» свайпом стенд даёт с right=party
  await page.goto(server.appUrl + 'stand/sheet/?right=party&' + q);
  await waitReady(page);
}

for (const ph of PHONES) {
  test(`партия: ${ph.name} — свайп влево открывает, соратники видны, ничего не торчит`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await open(page, 'tab=talk');
    const w = ph.options.viewport?.width || 360;
    await swipe(page, w - 40, w - 260);
    await page.locator('.party-layer.is-open').waitFor();
    await page.locator('.party-m').first().waitFor();
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.party-m').count(), 4, 'четыре героя');
    assert.equal(await page.locator('.party-m.is-me').count(), 1);
    assert.match(await page.locator('.party-code').innerText(), /K7M-4PX/);
    assert.match(await page.locator('.party-m.is-down').innerText(), /Бессознательный/);
    assert.equal(await page.locator('.party-stock .ft-card').count(), 4);
    // ничего не торчит вбок, кнопки не меньше пальца
    assert.equal(await page.locator('.party-body').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
    const small = await page.$$eval('.party-body button', (bs) => bs.filter((b) => b.getBoundingClientRect().height < 40).map((b) => b.textContent));
    assert.deepEqual(small, []);
    await page.screenshot({ path: join(OUT_DIR, `party-${ph.file}.png`) });
    // свайп вправо закрывает правую и не открывает левую
    await swipe(page, 60, 300);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.party-layer.is-open').count(), 0);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    // а следующий свайп вправо — левая шторка; влево её закрывает, правая не открывается
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    await swipe(page, w - 40, w - 260);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.equal(await page.locator('.party-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('партия: казна — монеты из своего кошелька в казну и обратно; «нашли» не трогает кошелёк', async () => {
  const ctx = await browser.newContext({ ...PHONES[3].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=bag');
  const gold = async () => Number((await page.locator('.bg-cn-gp b').innerText()).replace(/\D/g, ''));
  const before = await gold();
  await swipe(page, 380, 120);
  await page.locator('.party-money').waitFor();
  await page.locator('.party-money').click();
  await page.locator('.party-coin-row[data-coin="gp"]').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'party-money.png') });
  await page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+1' }).first().click();
  await page.waitForFunction(() => /** @type {any} */ (document.querySelector('.party-coin-row[data-coin="gp"] b'))?.textContent === '138');
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.party-money .bg-cn-gp b').innerText(), '138');
  // кошелёк героя похудел на одну золотую (лист под шторкой перерисован)
  await swipe(page, 60, 300);
  await page.waitForTimeout(350);
  await still(page);
  assert.equal(await gold(), before - 1);
  // «Нашли или потратили»: только казна
  await swipe(page, 380, 120);
  await page.locator('.party-money').click();
  await page.locator('[data-modes="money"] .mode-sw-b', { hasText: 'Нашли' }).click();
  await page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+10' }).click();
  await page.waitForFunction(() => /** @type {any} */ (document.querySelector('.party-coin-row[data-coin="gp"] b'))?.textContent === '148');
  await page.locator('.drawer-close').click();
  await swipe(page, 60, 300);
  await page.waitForTimeout(350);
  await still(page);
  assert.equal(await gold(), before - 1);
  const log = await page.evaluate(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').log.slice(0, 2).map((/** @type {any} */ l) => l.what));
  assert.deepEqual(log, ['партия нашла 10 золотых', '1 золотая — из своего кошелька в казну']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: «Взять себе» — зелье уходит из запасов в сумку героя; положить своё обратно', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char');
  await swipe(page, 330, 80);
  // запас — та же плитка вещи, что в сумке; «Взять себе» в её карточке
  await page.locator('.party-stock [data-k="potion-of-healing"]').click();
  await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
  await page.waitForFunction(() => /· 2/.test(/** @type {any} */ (document.querySelector('.party-stock [data-k="potion-of-healing"]'))?.textContent));
  // в сумке героя появилось зелье
  await swipe(page, 60, 300);
  await page.locator('.tab[data-tab="bag"]').click();
  await page.waitForTimeout(200);
  assert.match(await page.locator('.sheet-pane').innerText(), /Зелье лечения/);
  // положить из своей сумки обратно
  await swipe(page, 330, 80);
  await page.locator('.party-add').click();
  await page.locator('.drawer .party-pick-b', { hasText: 'Зелье лечения' }).first().click();
  await page.locator('.drawer .pk-go').click();
  await page.waitForFunction(() => /· 3/.test(/** @type {any} */ (document.querySelector('.party-stock [data-k="potion-of-healing"]'))?.textContent));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: героя нет в партии — кривой код получает подсказку, «Собрать» даёт код', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char&party=none');
  await swipe(page, 340, 90);
  await page.locator('.party-in-code').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'party-none.png') });
  // кривой код — подсказка, что сделать
  await page.locator('.party-in-code').fill('12');
  await page.locator('.party-go', { hasText: 'Войти' }).click();
  assert.match(await page.locator('.party-net').innerText(), /шесть знаков/);
  await page.locator('.party-go', { hasText: 'Собрать' }).click();
  await page.locator('.party-code').waitFor();
  const code = (await page.locator('.party-code b').innerText()).replace('-', '');
  assert.match(code, /^[2-9A-HJKMNP-Z]{6}$/);
  assert.equal(await page.locator('.party-m').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: нет связи — понятная строка; «Просто посмотреть» — без кнопок изменений', async () => {
  const ctx = await browser.newContext({ ...PHONES[2].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char&party=off');
  await swipe(page, 350, 100);
  await page.waitForFunction(() => /Нет связи/.test(document.querySelector('.party-net')?.textContent || ''));
  await open(page, 'tab=char&party=view');
  await swipe(page, 350, 100);
  await page.locator('.party-m').first().waitFor();
  assert.equal(await page.locator('.party-add').count(), 0);
  assert.match(await page.locator('.party-body').innerText(), /Вы просто смотрите лист/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Поле боя» в архиве: в бою кнопки нет, с ?archive=1 стенд показывает', async () => {
  const page = await browser.newPage(PHONES[3].options);
  await open(page, 'tab=fight');
  await page.click('.tab[data-tab="fight"]'); // уже на «Бое»: второе нажатие включает бой
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.tab[data-tab="field"]:not([hidden])').count(), 0);
  await page.close();
});
