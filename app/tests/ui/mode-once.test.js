// Преимущество и помеха, выбранные рукой, действуют на один бросок (Алексей 2026-12-23: «когда в окнах выбираешь
// преимущество, то оно само потом на обычную не возвращается после броска, так плохо, надо чтобы возвращалось, как и
// на помехи тоже, если, конечно, это не обусловлено каким-то статусом или что-то наложили, что всегда с помехами или
// преимуществом, пока действует»). Код: engine/ui/sheet.js (ctx.play, advAuto), engine/ui/tabs/parts.js (modeRefresh).
//  — выбрал «Преимущество», бросил — ряд режима сам встал на «Обычный», следующий бросок обычный; с помехой так же;
//  — так во всех окнах, где есть этот ряд: левая шторка, окно броска с листа, карточка атаки;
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

for (const ui of ['', '2']) {
  const name = ui ? 'версия 2.0' : 'нынешний вид';

  test(`левая шторка (${name}): режим, выбранный рукой, после броска сам возвращается на «Обычный»`, async () => {
    const { ctx, page, errors } = await open(`?tab=talk${ui ? '&ui=2' : ''}`);
    await openSide(page);
    // в 2.0 «Обычного» нет (side2.js): не горит ни одна кнопка — бросок обычный
    const row = ui ? '.s2-mode' : '.side-top';
    const on = async () => (ui && !await page.locator(`${row} .mode-b.is-on`).count() ? 'Обычный' : (await page.locator(`${row} .mode-b.is-on`).innerText()).split('\n')[0]);
    const roll = async () => {
      const was = (await lastRoll(page)).n;
      await tapRow(page);
      await page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
      return (await lastRoll(page)).d20;
    };
    assert.equal(await on(), 'Обычный');
    for (const word of ['Преимущество', 'Помеха']) {
      // после броска над шторкой висит плашка с итогом: нажатие отдаётся кнопке режима напрямую
      await page.locator(`${row} .mode-b`, { hasText: word }).evaluate((b) => /** @type {HTMLElement} */ (b).click());
      assert.equal(await on(), word);
      assert.equal(await roll(), 2, `${word}: два к20`);
      assert.equal(await on(), 'Обычный', `${word}: после броска режим сам вернулся`);
      assert.equal(await page.locator(`${row} .mode-b.is-on`).count(), ui ? 0 : 1, 'лишнего не горит');
      assert.equal(await roll(), 1, 'следующий бросок обычный: один к20');
      assert.equal(await on(), 'Обычный');
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('окно броска с листа и карточка атаки: режим на один бросок, слова в шапке окна не отстают', async () => {
  // режим выбран в левой шторке; «Персонаж» → характеристика: шапка окна говорит «с преимуществом»
  let o = await open('?tab=char');
  await openSide(o.page);
  await o.page.locator('.side-top .mode-b', { hasText: 'Преимущество' }).click();
  await closeSide(o.page);
  await o.page.locator('.ch-ab').first().click();
  assert.match(await o.page.locator('.drawer .drawer-sub').last().innerText(), /с преимуществом/);
  let was = (await lastRoll(o.page)).n;
  await o.page.locator('.drawer .roll').first().click();
  await o.page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
  assert.equal((await lastRoll(o.page)).d20, 2);
  assert.doesNotMatch(await o.page.locator('.drawer .drawer-sub').last().innerText(), /с преимуществом/, 'шапка окна не обещает преимущество следующему броску');
  was = (await lastRoll(o.page)).n;
  await o.page.locator('.drawer .roll').first().evaluate((b) => /** @type {HTMLElement} */ (b).click());
  await o.page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
  assert.equal((await lastRoll(o.page)).d20, 1, 'второй бросок обычный');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();

  // карточка атаки: помеха на этот удар, следующая карточка открывается с «Обычный»
  o = await open('?hero=berserk&tab=fight');
  await o.page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await o.page.locator('.drawer .mode-b', { hasText: 'Помеха' }).click();
  was = (await lastRoll(o.page)).n;
  await o.page.locator('.drawer .ft-flow > .use-btn').click();
  await o.page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
  assert.equal((await lastRoll(o.page)).d20, 2, 'удар с помехой: два к20');
  await o.page.locator('.drawer-close').last().click();
  await o.page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await o.page.locator('.ft-fields .ft-card[data-atk]').first().click();
  assert.equal(await o.page.locator('.drawer .mode-b.is-on').innerText(), 'Обычный', 'следующий удар без помехи');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('помеха от состояния держится, пока состояние действует: рукой её никто не выбирал', async () => {
  const { ctx, page, errors } = await open('?tab=char');
  await page.tap('.cond-all');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.cond-apply');
  await page.locator('.drawer-close').last().click().catch(() => {});
  await openSide(page);
  const on = async () => (await page.locator('.side-top .mode-b.is-on').innerText()).split('\n')[0];
  for (const k of [1, 2, 3]) {
    const was = (await lastRoll(page)).n;
    await tapRow(page);
    await page.waitForFunction((was) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > was, was);
    assert.equal((await lastRoll(page)).d20, 2, `бросок ${k}: отравлен — проверка с помехой`);
    assert.equal(await on(), 'Обычный', 'рукой ничего не выбрано');
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
