// Лоток у любого своего к20, не только у проверки и спасброска (Алексей 2026-12-20: «он не всё показывает… перед броском,
// во время, после»). Волшебник 20 (Везунчик, Знамение):
//  • инициатива: до броска — Знамение каждым числом; после — «Можно ещё»: Везунчик (раньше у инициативы не было ничего);
//  • спасбросок от смерти: «Мастер сказал: Преимущество» даёт второй к20 (раньше ядро отвечало отказом), после броска —
//    Везунчик, и он пересчитывает счёт успехов и провалов;
//  • спасбросок концентрации после «Меня ранили»: до броска та же зона, что у любого спасброска (вдохновение, Знамение,
//    Везунчик до броска); Знамение встаёт вместо к20;
//  • бросок призванного (изобретатель 20 с волком): после броска — Проблеск гениальности (по книге к броску существа
//    в 30 футах), а Везунчика нет (только к своему броску).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Открыть левую шторку бросков. @param {import('playwright').Page} page */
async function openSide(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
}

/** Бросить кубики в лотке нажатием и дождаться, пока лягут. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
}

const inHand = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length);

test('лоток: инициатива — Знамение числом до броска, Везунчик после', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, structuredClone(WIZ20));
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  await openSide(page);
  await page.locator('.side-r.is-init').first().click();
  await page.locator('.tray-layer.is-open').waitFor();
  const zone = page.locator('.tray-zone');
  const names = await zone.locator('.tb-list .ft-card-nm').allInnerTexts();
  // общая плитка: имя умения «Знамение», число — в словах плитки («17 · к20 станет 17»)
  const cards = await zone.locator('.tb-list .tb-item').allInnerTexts();
  for (const v of WIZ20.state.dice.portent) assert.ok(cards.some((c) => c.includes('Знамение') && c.includes(`к20 станет ${v}`)), `Знамение ${v}: ${cards.join(' | ')}`);
  assert.ok((await zone.locator('.tb-after').innerText()).includes('Везунчик') || names.includes('Везунчик'), 'Везунчик назван');
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-init-1.png') });
  await throwDice(page);
  const more = zone.locator('.tb-more');
  await more.waitFor();
  assert.ok((await more.locator('.ft-card-nm').allInnerTexts()).some((n) => /Везунчик/.test(n)), 'Везунчик после инициативы');
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-init-2.png') });
  await more.locator('.tb-more-i', { hasText: 'Везунчик' }).click();
  await zone.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  assert.equal(await inHand(page), 1, 'в руке один новый к20');
  await throwDice(page);
  assert.match((await page.locator('.tray-sum-d').first().innerText()).replace(/\u00a0/g, ' '), /не в счёт/);
  // Везунчик по книге: к20 выбирает игрок. Лист взял больший; другой берётся пунктом «Взять к20: N»
  const dice = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.findLast((/** @type {any} */ x) => x.kind === 'init').dice);
  const take = more.locator('.tb-more-i', { hasText: 'Взять к20' });
  assert.equal(dice.length, 2);
  if (dice[0].v !== dice[1].v) {
    const low = Math.min(dice[0].v, dice[1].v);
    await take.first().click();
    await zone.locator('.tb-apply').click();
    await page.waitForFunction((v) => /** @type {any} */ (window).APP_SHEET.journal.hero.log.findLast((/** @type {any} */ x) => x.kind === 'init').nat === v, low, { timeout: 8000 });
    await page.screenshot({ path: join(OUT_DIR, 'tray-any-init-3.png') });
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: спасбросок от смерти — «Преимущество» даёт второй к20, после броска Везунчик', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(WIZ20);
  h.state.hp = { ...h.state.hp, cur: 0 };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.getByRole('button', { name: /вы без сознания/ }).first().click();
  await page.locator('.drawer-layer button.go', { hasText: 'Спасбросок от смерти' }).first().click();
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.some((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  assert.equal(await inHand(page), 1);
  await page.locator('.tb-mode-b.is-adv').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length === 2, null, { timeout: 8000 });
  assert.equal(await page.locator('.tray-zone .tb-no').innerText(), '', 'без отказа');
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-death-1.png') });
  await throwDice(page);
  const more = page.locator('.tray-zone .tb-more');
  await more.waitFor();
  assert.ok((await more.locator('.ft-card-nm').allInnerTexts()).some((n) => /Везунчик/.test(n)), 'Везунчик после спасброска от смерти');
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-death-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: спасбросок концентрации после урона — зона до броска, Знамение встаёт вместо к20', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(WIZ20);
  h.state = { ...h.state, insp: 1, conc: { id: 'detect-magic', slot: 1 } };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.vit-hp').click();
  await page.fill('.drawer .ft-input-n', '4');
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  await page.locator('.tray-layer.is-open').waitFor();
  const zone = page.locator('.tray-zone');
  await zone.locator('.tb-list').first().waitFor();
  const names = await zone.locator('.tb-list .ft-card-nm').allInnerTexts();
  assert.ok(names.includes('Вдохновение'), `вдохновение до броска концентрации: ${names.join(', ')}`);
  // общая плитка: имя «Знамение», число — в словах плитки
  const cards = await zone.locator('.tb-list .tb-item').allInnerTexts();
  for (const v of WIZ20.state.dice.portent) assert.ok(cards.some((c) => c.includes('Знамение') && c.includes(`к20 станет ${v}`)), `Знамение ${v}: ${cards.join(' | ')}`);
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-conc-1.png') });
  const v = WIZ20.state.dice.portent[0];
  await zone.locator('.tb-item', { hasText: `к20 станет ${v}` }).first().click();
  await zone.locator('.tb-apply').click();
  await throwDice(page);
  assert.match((await page.locator('.tray-sum-d').first().innerText()).replace(/\u00a0/g, ' '), new RegExp(`\\b${v}\\b`), 'к20 — число знамения');
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-conc-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: бросок призванного — Проблеск гениальности есть, Везунчика нет', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(ART20);
  h.state = { ...h.state, sum: [{ uid: 's1', id: 'wolf', via: 'conjure-animals', slot: 3, hp: { cur: 11, temp: 0 } }] };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=summon');
  await waitReady(page);
  await page.locator('.sm-card', { hasText: 'Волк' }).first().click();
  await page.locator('.drawer .mode-b[data-mode="roll"]').click();
  await page.locator('.drawer .sm-roll[data-save="wis"]').click();
  await page.locator('.tray-layer.is-open').waitFor();
  await throwDice(page);
  const more = page.locator('.tray-zone .tb-more');
  await more.waitFor();
  const got = await more.locator('.ft-card-nm').allInnerTexts();
  assert.ok(got.some((n) => /Проблеск гениальности/.test(n)), `Проблеск гениальности: ${got.join(', ')}`);
  assert.ok(!got.some((n) => /Везунчик/.test(n)), `Везунчик к броску призванного не идёт: ${got.join(', ')}`);
  await page.screenshot({ path: join(OUT_DIR, 'tray-any-summon.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
