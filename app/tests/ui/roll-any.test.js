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
import { inHand, throwDice } from '../helpers/roll.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  // «Бросить» жмут сами проверки: решают до броска здесь же, в окне
  browser = await launch({ tray: true, hold: true });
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


const held = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length);

test('окно броска: инициатива — Знамение числом до броска, Везунчик после', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (window).APP_STAND_HERO = h; }, structuredClone(WIZ20));
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  await openSide(page);
  await page.locator('.side-r.is-init').first().click();
  await page.locator('.r2-layer.is-open').waitFor();
  const zone = page.locator('.r2-zone');
  const names = await zone.locator('.tb-list .ft-card-nm').allInnerTexts();
  // общая плитка: имя умения «Знамение», число — в словах плитки («17 · к20 станет 17»)
  const cards = await zone.locator('.tb-list .tb-item').allInnerTexts();
  for (const v of WIZ20.state.dice.portent) assert.ok(cards.some((c) => c.includes('Знамение') && c.includes(`к20 станет ${v}`)), `Знамение ${v}: ${cards.join(' | ')}`);
  assert.ok(names.includes('Везунчик') || (await zone.locator('.tb-after').innerText()).includes('Везунчик'), 'Везунчик назван');
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-init-1.png') });
  await throwDice(page);
  const more = zone;
  await more.locator('.tb-list').first().waitFor();
  assert.ok((await more.locator('.tb-list .ft-card-nm').allInnerTexts()).some((n) => /Везунчик/.test(n)), 'Везунчик после инициативы');
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-init-2.png') });
  await more.locator('.tb-list .tb-item', { hasText: 'Везунчик' }).click();
  await zone.locator('.tb-apply').click();
  await inHand(page);
  assert.equal(await held(page), 1, 'в руке один новый к20');
  await throwDice(page);
  assert.match((await page.locator('.r2-sum-d').first().innerText()).replace(/\u00a0/g, ' '), /к20: \d+ и \d+ · Везунчик, в счёт/);
  // Везунчик по книге: к20 выбирает игрок. Лист взял больший; другой берётся пунктом «Взять к20: N»
  const dice = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.findLast((/** @type {any} */ x) => x.kind === 'init').dice);
  const take = more.locator('.tb-list .tb-item', { hasText: 'Взять к20' });
  assert.equal(dice.length, 2);
  if (dice[0].v !== dice[1].v) {
    const low = Math.min(dice[0].v, dice[1].v);
    await take.first().click();
    await zone.locator('.tb-apply').click();
    await page.waitForFunction((v) => /** @type {any} */ (window).APP_SHEET.journal.hero.log.findLast((/** @type {any} */ x) => x.kind === 'init').nat === v, low, { timeout: 8000 });
    await page.screenshot({ path: join(OUT_DIR, 'roll-any-init-3.png') });
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: спасбросок от смерти — «Преимущество» даёт второй к20, после броска Везунчик', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(WIZ20);
  h.state.hp = { ...h.state.hp, cur: 0 };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  // кубик всегда 7: на 20 герой сразу приходит в себя, перебрасывать нечего, и с живым кубиком проверка падала раз из десяти
  await ctx.addInitScript(() => { crypto.getRandomValues = (/** @type {any} */ a) => a.fill(6); });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=self');
  await waitReady(page);
  await page.getByRole('button', { name: /вы без сознания/ }).first().click();
  await page.locator('.drawer-layer button.go', { hasText: 'Спасбросок от смерти' }).first().click();
  await page.locator('.r2-layer.is-open').waitFor();
  const go = page.locator('.r2-foot .r3-go');
  assert.match(await go.innerText(), /^Бросить 1к20/);
  await page.locator('.r2-layer .mode-sw-b[data-mode="1"]').click();
  assert.match(await go.innerText(), /^Бросить 2к20[\s\S]*в счёт больший/, 'без отказа');
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-death-1.png') });
  await inHand(page, 2);
  await throwDice(page);
  const more = page.locator('.r2-zone');
  await more.locator('.tb-list').first().waitFor();
  assert.ok((await more.locator('.tb-list .ft-card-nm').allInnerTexts()).some((n) => /Везунчик/.test(n)), 'Везунчик после спасброска от смерти');
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-death-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: спасбросок концентрации после урона — зона до броска, Знамение встаёт вместо к20', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(WIZ20);
  h.state = { ...h.state, insp: 1, conc: { id: 'detect-magic', slot: 1 } };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=self');
  await waitReady(page);
  await page.locator('.vit-hp').click();
  await page.fill('.drawer .fld-num', '4');
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  await page.locator('.r2-layer.is-open').waitFor();
  const zone = page.locator('.r2-zone');
  await zone.locator('.tb-list').first().waitFor();
  const names = await zone.locator('.tb-list .ft-card-nm').allInnerTexts();
  // «Боевой заклинатель» уже даёт преимущество на концентрацию: вдохновение потратилось бы зря (SRD 5.1)
  assert.ok(!names.includes('Вдохновение'), `второе преимущество не предлагается: ${names.join(', ')}`);
  // общая плитка: имя «Знамение», число — в словах плитки
  const cards = await zone.locator('.tb-list .tb-item').allInnerTexts();
  for (const v of WIZ20.state.dice.portent) assert.ok(cards.some((c) => c.includes('Знамение') && c.includes(`к20 станет ${v}`)), `Знамение ${v}: ${cards.join(' | ')}`);
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-conc-1.png') });
  const v = WIZ20.state.dice.portent[0];
  await zone.locator('.tb-item', { hasText: `к20 станет ${v}` }).first().click();
  await zone.locator('.tb-apply').click();
  await throwDice(page);
  assert.match((await page.locator('.r2-sum-l').first().innerText()).replace(/\u00a0/g, ' '), new RegExp(`\\b${v}\\b`), 'к20 — число знамения');
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-conc-2.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: бросок призванного — Проблеск гениальности есть, Везунчика нет', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const h = structuredClone(ART20);
  h.state = { ...h.state, sum: [{ uid: 's1', id: 'wolf', via: 'conjure-animals', slot: 3, hp: { cur: 11, temp: 0 } }] };
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=summon&roll=self');
  await waitReady(page);
  await page.locator('.sm2 button', { hasText: 'Броски' }).click();
  await page.locator('.drawer .side-r[data-save="wis"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
  await throwDice(page);
  const more = page.locator('.r2-zone');
  await more.locator('.tb-list').first().waitFor();
  const got = await more.locator('.tb-list .ft-card-nm').allInnerTexts();
  assert.ok(got.some((n) => /Проблеск гениальности/.test(n)), `Проблеск гениальности: ${got.join(', ')}`);
  assert.ok(!got.some((n) => /Везунчик/.test(n)), `Везунчик к броску призванного не идёт: ${got.join(', ')}`);
  await page.screenshot({ path: join(OUT_DIR, 'roll-any-summon.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
