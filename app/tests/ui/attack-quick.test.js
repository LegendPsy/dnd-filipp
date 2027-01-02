// Атака оружием короткая (проверка 2026-12-18; окно применения 2026-12-23): карточка → «Бросить 1к20 + 8» → «Попал» → «Готово»,
// всё в одном окне; добавки к урону (кара, Скрытая атака) выбираются там же.
// Спасбросок от смерти: под числом «Успех, 1 из 3», без вопроса «Против: очарование?».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, closedItself, still, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { throwDice, rollGone } from '../helpers/roll.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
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

/** Итог нового броска под кубиком. @param {import('playwright').Page} page @param {number} was */
const landed = (page, was) => page.waitForFunction((was) => {
  const w = /** @type {any} */ (window);
  return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
}, was, { timeout: 30000 });
const lands = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);

for (const ph of [PHONES[0], PHONES[2]]) {
  test(`атака оружием в 4 касания, ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    await midDice(ctx);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=auto');
    await waitReady(page);
    let taps = 0;
    let n = await lands(page);
    // 1: карточка оружия, 2: «Бросить 1к20 + …» — кубик летит из руки на лист
    await page.locator('.ft-fields .ft-card[data-atk]').first().click(); taps++;
    await page.locator('.drawer .ft-flow .r3-go').click(); taps++;
    await landed(page, n);
    assert.match(await page.locator('.r2-mean').innerText(), /мастеру/);
    // 3: «Попал» — кубики урона летят в том же окне
    n = await lands(page);
    await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click(); taps++;
    await landed(page, n);
    assert.match(await page.locator('.r2-mean').innerText(), /урон/i);
    // урон ждёт нажатия (Алексей 2026-12-19: «ждут нажатия»), сам не уходит
    await page.waitForTimeout(2500);
    assert.ok(await page.locator('.r2-layer.is-open').count(), 'без нажатия окно стоит');
    // 4: «Готово» — и окно, и карточка закрыты
    await page.locator('.r2-done').click(); taps++;
    await rollGone(page);
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    assert.equal(taps, 4, 'карточка, «Бросить», «Попал», «Готово»');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«Бросаю сам»: Скрытая атака добавляется к урону, пока кубики в руке; без ответа окно ждёт', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=fight&roll=self');
  await waitReady(page);
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow .r3-go').click();
  await throwDice(page);
  await page.waitForTimeout(2500);
  assert.ok(await page.locator('.r2-layer.is-open').count(), 'ждёт ответа — окно на месте');
  await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click();
  // урон готовится в том же окне: что кидается и что можно добавить, с ценой
  const go = page.locator('.r2-foot .r3-go');
  await go.waitFor();
  assert.match(await go.innerText(), /^Бросить урон 1к8\s\+\s\d/);
  await page.locator('.r2-zone .tb-item', { hasText: 'Скрытая атака' }).click();
  assert.match(await page.locator('.r2-zone .tb-desc-c').innerText(), /Тратит/);
  await page.locator('.r2-zone .tb-apply').click();
  await page.locator('.r2-zone .tb-item.is-on', { hasText: 'Скрытая атака' }).waitFor();
  assert.match(await go.innerText(), /^Бросить урон 1к8\s\+\s\d+к6/, 'кнопка назвала и кости Скрытой атаки');
  await throwDice(page);
  // два броска урона: общий итог — его называть мастеру
  assert.equal(await page.locator('.r2-row').count(), 2);
  assert.match(await page.locator('.r2-res').innerText(), /Всего\s+\d+/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('спасбросок от смерти: смысл под числом, без вопроса «Против: очарование?»', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=self');
  await waitReady(page);
  // ранили ровно до нуля (не больше: урон сверх максимума убивает сразу)
  const hp = (await page.locator('.vit-hp .tile-v b').innerText()).trim();
  await page.locator('.vit-hp').click();
  await page.fill('.drawer .fld-num', hp);
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  // урон записан, окно ушло само; спасбросок бросают в свой ход, он ждёт в том же сердце
  await closedItself(page);
  await still(page);
  await page.locator('.vit-hp').click();
  await page.locator('.drawer .go', { hasText: 'Спасбросок от смерти' }).click();
  await page.locator('.r2-layer.is-open').waitFor();
  assert.equal(await page.locator('.r2-zone .tb-ask').count(), 0, 'вопросов «против…» у спасброска от смерти нет');
  await throwDice(page);
  // к20 с подменой: 10–16, всё успех
  assert.match(await page.locator('.r2-mean').innerText(), /^Успех, 1 из 3$/);
  await page.screenshot({ path: join(OUT_DIR, 'attack-quick-death.png') });
  await page.waitForTimeout(2000);
  assert.ok(await page.locator('.r2-layer.is-open').count(), 'ждёт нажатия');
  await page.locator('.r2-done').click();
  await rollGone(page);
  await closedItself(page);
  assert.equal(await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.death?.ok), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('экран 320 («Увеличенный» дисплей): крестик окна броска целиком на экране (ВП-42)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 693 }, hasTouch: true });
  await midDice(ctx);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=auto');
  await waitReady(page);
  const n = await lands(page);
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow .r3-go').click();
  await landed(page, n);
  const head = await page.evaluate(() => [...document.querySelectorAll('.r2-head > *')].filter((e) => /** @type {HTMLElement} */ (e).offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }));
  assert.ok(head.length >= 3 && head.every(([l, r], i) => l >= 0 && r <= 320 && (!i || l >= head[i - 1][1])), `плитка, шаги и крестик в ряд: ${JSON.stringify(head)}`);
  await ctx.close();
});
