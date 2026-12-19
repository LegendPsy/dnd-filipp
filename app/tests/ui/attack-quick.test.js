// Бросок короче (проверка 2026-12-18, шаг 3): атака оружием без «Закрыть» и без лишнего «Бросить урон».
// Карточка → «Бросить атаку» → бросок в лотке → лоток стоит и спрашивает «Попал / Мимо» (вариант В, выбор Алексея) →
// «Попал» → рука вносит кубики урона в тот же лоток (добавки к урону — кара, Скрытая атака — выбираются там же) →
// бросок → «Закрыть», урон переезжает в шторку.
// Под числом в лотке — что оно значит.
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

/** Лоток ушёл и спрятан. @param {import('playwright').Page} page */
const gone = (page) => page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.tray-layer')).hidden, null, { timeout: 15000 });

for (const ph of [PHONES[0], PHONES[2]]) {
  test(`атака оружием в 6 касаний (2 из них — бросок пальцем), ${ph.name}`, async () => {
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
    // лоток стоит и спрашивает: «Попал» и «Мимо» внизу вместо «Закрыть»
    const ask = page.locator('.tray-foot-ask .tray-foot-b');
    await ask.first().waitFor();
    assert.deepEqual(await ask.allInnerTexts(), ['Попал', 'Мимо']);
    assert.equal(await page.locator('.tray-foot > .tray-foot-b').isVisible(), false, '«Закрыть» нет');
    await page.screenshot({ path: join(OUT_DIR, `attack-quick-tray-${ph.file}.png`) });
    assert.equal(inTray.length > 0, true);
    // 4: «Попал» в лотке — рука вносит кубики урона в тот же лоток
    await ask.first().click(); taps++;
    assert.ok(await page.locator('.tray-layer.is-open').count(), 'лоток не закрывался');
    // перелёты числа в шторку считаем до броска урона: число может улететь раньше, чем проверка дойдёт до ожидания
    const flown = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY_FLOWN || 0);
    const flown0 = await flown();
    // 5: бросок урона
    await throwDice(page); taps++;
    assert.match(await page.locator('.tray-sum-m').last().innerText(), /урон мастеру/);
    // урон — последний бросок: лоток ждёт нажатия (Алексей 2026-12-19: «ждут нажатия»), сам не уходит
    await page.waitForTimeout(2500);
    assert.ok(await page.locator('.tray-layer.is-open').count(), 'без нажатия лоток стоит');
    assert.equal(await flown(), flown0, 'число ещё в лотке');
    // 6: «Закрыть» — число переезжает в шторку. Полёт длится 0,4 с: на загруженной машине
    // проверка не успевала поймать его в DOM (падала 3 раза из 8) — считаем перелёты, а не ловим летящее число
    await page.locator('.tray-foot > .tray-foot-b', { hasText: 'Закрыть' }).click(); taps++;
    await gone(page);
    await page.waitForSelector('.tray-fly', { state: 'detached' });
    assert.equal(await flown(), flown0 + 1, 'число урона переехало в шторку');
    assert.equal(await page.locator('.drawer .ft-roll-v').evaluate((n) => getComputedStyle(n).visibility), 'visible', 'число на месте видно');
    assert.match(await page.locator('.drawer').innerText(), /Назовите урон мастеру/);
    assert.ok(Number(await page.locator('.drawer .ft-roll-v').innerText()) > 0, 'урон в шторке');
    assert.equal(taps, 6, 'было 8: карточка, атака, лоток, «Закрыть», «Попал», «Бросить урон», лоток, «Закрыть»');
    await page.screenshot({ path: join(OUT_DIR, `attack-quick-done-${ph.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('Скрытая атака добавляется к урону в том же лотке: лоток не закрывается после «Попал»', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=fight');
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).click();
  await throwDice(page);
  await page.locator('.tray-foot-ask .tray-foot-b', { hasText: 'Попал' }).click();
  // урон готовится в лотке: что кидается и что можно добавить, с ценой
  await page.locator('.tray-zone .tb-dmg-what').waitFor();
  assert.ok(await page.locator('.tray-layer.is-open').count(), 'лоток не закрывался');
  assert.match(await page.locator('.tray-zone .tb-dmg-what').innerText(), /1к8 \+ \d колющий/);
  const sneak = page.locator('.tray-zone .tb-item', { hasText: 'Скрытая атака' });
  assert.match(await sneak.innerText(), /тратит/);
  await sneak.click();
  await page.locator('.tray-zone .tb-apply').click();
  await page.locator('.tray-zone .tb-item.is-on', { hasText: 'Скрытая атака' }).waitFor();
  assert.match(await page.locator('.tray-zone .tb-dmg-what').innerText(), /к6/);
  await throwDice(page);
  // два броска урона: общий итог — его называть мастеру
  assert.match(await page.locator('.tray-sum-all').innerText(), /Всего\s+\d+[\s\S]*мастеру/);
  const all = Number(await page.locator('.tray-sum-all .tray-sum-v').innerText());
  await page.locator('.tray-foot > .tray-foot-b', { hasText: 'Закрыть' }).click();
  await gone(page);
  // числа ещё могут лететь в шторку (место спрятано до посадки): читаем после посадки
  await page.waitForSelector('.tray-fly', { state: 'detached' });
  assert.equal(Number(await page.locator('.drawer .ft-roll-v').textContent()), all, 'в шторке тот же итог');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Мимо» в лотке: лоток уходит, в шторке «Мимо.»; пока не ответил — лоток ждёт', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight');
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).click();
  await throwDice(page);
  await page.waitForTimeout(3500);
  assert.ok(await page.locator('.tray-layer.is-open').count(), 'ждёт ответа — лоток на месте');
  await page.locator('.tray-foot-ask .tray-foot-b', { hasText: 'Мимо' }).click();
  await gone(page);
  assert.match(await page.locator('.drawer').innerText(), /Мимо\./);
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
  await page.waitForTimeout(2000);
  assert.ok(await page.locator('.tray-layer.is-open').count(), 'ждёт нажатия');
  await page.locator('.tray-foot > .tray-foot-b', { hasText: 'Закрыть' }).click();
  await gone(page);
  assert.match(await page.locator('.drawer .ft-note').first().innerText(), /успех, 1 из 3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
