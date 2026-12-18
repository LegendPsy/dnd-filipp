// Бросок короче (проверка 2026-12-18, шаг 3): атака оружием без «Закрыть» и без лишнего «Бросить урон».
// Карточка → «Бросить атаку» → бросок в лотке → лоток уходит сам, число переезжает в шторку → «Попал» →
// урон сразу в лотке → лоток уходит сам, урон в шторке. Под числом в лотке — что оно значит.
// Спасбросок от смерти: под числом «Успех, 1 из 3», без вопроса «Против: очарование?».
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

/** к20 без 1 и 20: крит и промах «сами» здесь не проверяются. @param {import('playwright').BrowserContext} ctx */
const midDice = (ctx) => ctx.addInitScript(() => {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = 10 + (k++ % 7);
    return a;
  };
});

/** Горсть в руке — нажать по лотку (рука бросает сама), дождаться итога. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.length && /** @type {any} */ (window).APP_TRAY.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click({ position: { x: 60, y: 60 } });
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
}

/** Лоток ушёл сам (без нажатия) и спрятан. @param {import('playwright').Page} page */
const gone = (page) => page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.tray-layer')).hidden, null, { timeout: 8000 });

for (const ph of [PHONES[0], PHONES[2]]) {
  test(`атака оружием в 5 касаний (2 из них — бросок пальцем), ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    await midDice(ctx);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight');
    await waitReady(page);
    let taps = 0;
    // 1: карточка оружия
    const card = page.locator('.ft-fields .ft-card[data-atk]').first();
    await card.click(); taps++;
    // 2: «Бросить атаку»
    await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).click(); taps++;
    // пока кубик в руке, число в шторке под лотком спрятано (раньше читалось под затемнением до броска)
    await page.locator('.tray-layer.is-open').waitFor();
    assert.equal(await page.locator('.drawer .ft-roll-v').evaluate((n) => getComputedStyle(n).visibility), 'hidden');
    // 3: бросок в лотке; под числом — что оно значит
    await throwDice(page); taps++;
    assert.match(await page.locator('.tray-sum-m').first().innerText(), /мастеру/);
    const inTray = (await page.locator('.tray-sum-v').first().innerText()).trim();
    await page.screenshot({ path: join(OUT_DIR, `attack-quick-tray-${ph.file}.png`) });
    // лоток уходит сам: число переезжает на своё место в шторке
    await page.waitForSelector('.tray-fly', { state: 'attached', timeout: 8000 });
    await gone(page);
    await page.waitForSelector('.tray-fly', { state: 'detached' });
    const v = page.locator('.drawer .ft-roll-v');
    assert.equal((await v.innerText()).trim(), inTray, 'в шторке то же число');
    assert.equal(await v.evaluate((n) => getComputedStyle(n).visibility), 'visible', 'число на месте видно');
    // 4: «Попал» — урон бросается сразу, без «Бросить урон»
    await page.locator('.drawer .go', { hasText: 'Попал' }).click(); taps++;
    // 5: бросок урона
    await throwDice(page); taps++;
    assert.match(await page.locator('.tray-sum-m').last().innerText(), /урон мастеру/);
    await gone(page);
    assert.match(await page.locator('.drawer').innerText(), /Назовите урон мастеру/);
    assert.ok(Number(await page.locator('.drawer .ft-roll-v').innerText()) > 0, 'урон в шторке');
    assert.equal(taps, 5, 'было 8: карточка, атака, лоток, «Закрыть», «Попал», «Бросить урон», лоток, «Закрыть»');
    await page.screenshot({ path: join(OUT_DIR, `attack-quick-done-${ph.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('лоток не уходит, пока палец на нём; нажатие закрывает сразу', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight');
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).click();
  await throwDice(page);
  // палец лёг на лоток и держит
  const box = /** @type {any} */ (await page.locator('.tray-cv').boundingBox());
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.waitForTimeout(3500);
  assert.ok(await page.locator('.tray-layer.is-open').count(), 'держит — лоток на месте');
  await page.mouse.up();
  // отпустил по лотку — это нажатие и закрывает окно
  await gone(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('спасбросок от смерти: смысл под числом, без вопроса «Против: очарование?»', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight');
  await waitReady(page);
  // ранили ровно до нуля (не больше: урон сверх максимума убивает сразу)
  const hp = (await page.locator('.vit-hp .tile-v b').innerText()).trim();
  await page.locator('.vit-hp').click();
  await page.fill('.drawer .ft-input-n', hp);
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  await page.locator('.drawer .go', { hasText: 'Спасбросок от смерти' }).click();
  await page.locator('.tray-layer.is-open').waitFor();
  assert.equal(await page.locator('.tray-zone .tb-ask').count(), 0, 'вопросов «против…» у спасброска от смерти нет');
  await throwDice(page);
  // к20 с подменой: 10–16, всё успех
  assert.match(await page.locator('.tray-sum-m').innerText(), /^Успех, 1 из 3$/);
  await page.screenshot({ path: join(OUT_DIR, 'attack-quick-death.png') });
  await gone(page);
  assert.match(await page.locator('.drawer .ft-note').first().innerText(), /успех, 1 из 3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
