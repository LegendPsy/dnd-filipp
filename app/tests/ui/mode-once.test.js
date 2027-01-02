// Преимущество и помеха, выбранные рукой, действуют на один бросок (Алексей 2026-12-23: «когда в окнах выбираешь
// преимущество, то оно само потом на обычную не возвращается после броска, так плохо, надо чтобы возвращалось, как и
// на помехи тоже, если, конечно, это не обусловлено каким-то статусом или что-то наложили, что всегда с помехами или
// преимуществом, пока действует»). Код: engine/ui/sheet.js (ctx.play, advAuto), engine/ui/tabs/parts.js (modeRefresh).
//  — выбрал «Преимущество», бросил — ряд режима сам встал на «Обычный», следующий бросок обычный; с помехой так же;
//  — так во всех окнах, где есть этот ряд: левая шторка, окно броска с листа, карточка атаки;
//  — выбрали и закрыли окно, не бросив, — выбора больше нет: на броски из других окон он не переходит (Алексей
//    2027-01-02: «Помеха» из «Огненного снаряда» осталась и стояла «с помехой» у Харизмы);
//  — окно характеристики называет причину: «Отравленный: помеха. Летят два кубика…» («Да, ставить» 2027-01-02);
//  — помеха от состояния (отравлен) держится, пока состояние действует: это считает ядро, рука тут ни при чём.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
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

/**
 * Нажать строку «Атлетика» в левой шторке. После броска над списком может всплыть плашка «Провалили? … перебросить» —
 * она здесь не при чём, поэтому нажатие отдаётся строке напрямую.
 * @param {import('playwright').Page} page
 */
const tapRow = (page) => page.locator('.side-r[data-skill="athletics"]').evaluate((b) => /** @type {HTMLElement} */ (b).click());

/** Закрыть левую шторку смахиванием влево. @param {import('playwright').Page} page */
async function closeSide(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(200, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(260)], changedTouches: [at(260)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(30)] }));
  });
  await page.waitForFunction(() => !document.querySelector('.side-layer.is-open'));
}

/** Сколько к20 было в последнем броске героя и с каким режимом он шёл. @param {import('playwright').Page} page */
const lastRoll = (page) => page.evaluate(() => {
  const log = /** @type {any} */ (window).APP_SHEET.journal.hero.log || [];
  const e = log[log.length - 1];
  return { d20: (e?.dice || []).filter((/** @type {any} */ d) => d.d === 20).length, n: log.length };
});

/** Страница листа. @param {string} q */
async function open(q) {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/' + q);
  await waitReady(page);
  return { ctx, page, errors };
}

test('левая шторка: режим, выбранный рукой, после броска сам возвращается на «Обычный»', async () => {
  const { ctx, page, errors } = await open('?tab=talk');
  await openSide(page);
  // «Обычного» нет (side2.js): не горит ни одна кнопка — бросок обычный
  const row = '.s2-top';
  const on = async () => (!await page.locator(`${row} .mode-sw-b.is-on`).count() ? 'Обычный' : (await page.locator(`${row} .mode-sw-b.is-on`).innerText()).split('\n')[0]);
  const roll = async () => {
    const was = (await lastRoll(page)).n;
    await tapRow(page);
    await page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
    return (await lastRoll(page)).d20;
  };
  assert.equal(await on(), 'Обычный');
  for (const word of ['Преимущество', 'Помеха']) {
    // после броска над шторкой висит плашка с итогом: нажатие отдаётся кнопке режима напрямую
    await page.locator(`${row} .mode-sw-b`, { hasText: word }).evaluate((b) => /** @type {HTMLElement} */ (b).click());
    assert.equal(await on(), word);
    assert.equal(await roll(), 2, `${word}: два к20`);
    assert.equal(await on(), 'Обычный', `${word}: после броска режим сам вернулся`);
    assert.equal(await page.locator(`${row} .mode-sw-b.is-on`).count(), 0, 'лишнего не горит');
    assert.equal(await roll(), 1, 'следующий бросок обычный: один к20');
    assert.equal(await on(), 'Обычный');
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('карточка атаки: режим на один бросок', async () => {
  let o;
  let was;
  // карточка атаки: помеха на этот удар, следующая карточка открывается с «Обычный»
  o = await open('?hero=berserk&tab=fight');
  await o.page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b', { hasText: 'Помеха' }).click();
  was = (await lastRoll(o.page)).n;
  await o.page.locator('.drawer .ft-flow .r3-go').click();
  await o.page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
  assert.equal((await lastRoll(o.page)).d20, 2, 'удар с помехой: два к20');
  await o.page.locator('.drawer-close').last().click();
  await o.page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await o.page.locator('.ft-fields .ft-card[data-atk]').first().click();
  assert.equal(await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b.is-on').count(), 0, 'следующий удар без помехи');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('помеха от состояния держится, пока состояние действует: рукой её никто не выбирал', async () => {
  const { ctx, page, errors } = await open('?tab=char');
  await page.tap('.foot-cond');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.cond-apply');
  await page.locator('.drawer-close').last().click().catch(() => {});
  await openSide(page);
  for (const k of [1, 2, 3]) {
    const was = (await lastRoll(page)).n;
    await tapRow(page);
    await page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
    assert.equal((await lastRoll(page)).d20, 2, `бросок ${k}: отравлен — проверка с помехой`);
    assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0, 'рукой ничего не выбрано');
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Закрыть карточку крестиком. @param {import('playwright').Page} page */
async function closeCard(page) {
  await page.locator('.drawer-close').last().click();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
}
/** Харизма на «Персонаже»: окно без «с помехой», к20 один. @param {import('playwright').Page} page @param {string} say */
async function plainCheck(page, say) {
  await page.locator('.p2-abs .p2-cell').last().click();
  assert.doesNotMatch(await page.locator('.drawer .drawer-sub').last().innerText(), /помехой|преимуществом/, `${say}: окно характеристики`);
  const was = (await lastRoll(page)).n;
  await page.locator('.drawer .roll').first().click();
  await page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
  assert.equal((await lastRoll(page)).d20, 1, `${say}: проверка обычным броском`);
}

test('выбрали и закрыли, не бросив: выбор не переходит на другие броски', async () => {
  for (const word of ['Помеха', 'Преимущество']) {
    // карточка атаки на «Бое» → характеристика на «Персонаже»
    const o = await open('?hero=berserk&tab=fight');
    const card = o.page.locator('.ft-fields .ft-card[data-atk]').first();
    await card.click();
    await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b', { hasText: word }).click();
    assert.equal(await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b.is-on').count(), 1, 'в своей карточке выбор горит');
    await closeCard(o.page);
    await card.click();
    assert.equal(await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b.is-on').count(), 0, 'та же карточка открыта заново: обычный бросок');
    await o.page.locator('.drawer [data-modes="adv"] .mode-sw-b', { hasText: word }).click();
    await closeCard(o.page);
    await o.page.locator('.tabbar button', { hasText: 'Персонаж' }).click();
    await plainCheck(o.page, `${word} из карточки атаки`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
  // левая шторка → характеристика; сама шторка открывается снова без выбора
  const o = await open('?tab=char');
  await openSide(o.page);
  await o.page.locator('.s2-top .mode-sw-b', { hasText: 'Помеха' }).click();
  await closeSide(o.page);
  await openSide(o.page);
  assert.equal(await o.page.locator('.s2-top .mode-sw-b.is-on').count(), 0);
  await o.page.locator('.s2-top .mode-sw-b', { hasText: 'Помеха' }).click();
  await closeSide(o.page);
  await plainCheck(o.page, 'Помеха из левой шторки');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

/** Строки окна, откуда помеха или преимущество. @param {import('playwright').Page} page */
const why = (page) => page.locator('.drawer .say-line[data-say="mode"]').allInnerTexts();

test('окно характеристики говорит, откуда помеха и сколько летит кубиков', async () => {
  const { ctx, page, errors } = await open('?tab=char');
  const cha = page.locator('.p2-abs .p2-cell').last();
  await cha.click();
  assert.deepEqual(await why(page), [], 'обычный бросок: строки нет');
  await closeCard(page);
  await page.tap('.foot-cond');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.cond-tile[data-cond="frightened"]');
  await page.tap('.cond-apply');
  await page.locator('.drawer-close').last().click({ timeout: 2000 }).catch(() => {});
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await cha.click();
  assert.deepEqual(await why(page), ['Испуганный, Отравленный: помеха. Летят два кубика, считается меньший.'], 'причин две, строка одна: помеха не складывается');
  // имя причины открывает её описание
  await page.locator('.drawer .say-line[data-say="mode"] .desc-link, .drawer .say-line[data-say="mode"] button, .drawer .say-line[data-say="mode"] [role="button"]').first().click();
  await page.waitForFunction(() => /отравлен/i.test([...document.querySelectorAll('.drawer-title, .hint, .d-hint, .word-hint, [role="dialog"], [role="tooltip"]')].map((n) => n.textContent).join(' ')));
  await ctx.close();
  assert.deepEqual(errors, []);
});
