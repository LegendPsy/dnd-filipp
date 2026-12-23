// Ритуалы (Алексей 2026-12-23: «в книге волшебника их можно почитать, а вот применить ритуалом нельзя»): запись книги с
// пометкой «ритуал» открывается окном заклинания с «Использовать», окошко говорит, сколько это займёт, и ритуал
// проводится без ячейки. Держали концентрацию — сначала вопрос. Идёт бой — что сделать, с кнопкой. Оба вида приложения.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { NOTICE } from '../helpers/notice.js';
import { PHONES } from '../helpers/phones.js';
import { WIZARD } from '../../stand/sheet/wizard.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {Record<string, import('playwright').Browser>} */ const browsers = {};
before(async () => {
  server = await startServer();
  for (const ui of ['1', '2']) browsers[ui] = await launch({ ui });
});
after(async () => { for (const b of Object.values(browsers)) await b.close(); await server?.close(); });

/** Волшебник: в книге ритуалы, ни один не подготовлен. @param {any} state */
const wizard = (state = {}) => {
  const h = structuredClone(/** @type {any} */ (WIZARD));
  h.state = { ...h.state, book: { wizard: ['alarm', 'unseen-servant', 'detect-magic', 'shield', 'web'] }, prep: { wizard: ['shield', 'web'] }, ...state };
  return h;
};

/** Открыть книгу в правой шторке и нажать запись. @param {string} ui @param {any} hero @param {string} spell */
async function openBook(ui, hero, spell) {
  const ctx = await browsers[ui].newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  if (ui === '2') await page.locator('.ft-foot .ft-allmg').click();
  else {
    await page.evaluate(() => {
      const t = /** @type {Element} */ (document.elementFromPoint(335, 400));
      const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
      t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(335)], changedTouches: [at(335)] }));
      t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(115)] }));
    });
  }
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(400);
  const row = page.locator(`${ui === '2' ? '.m2-bk' : '.mg-bk'}[data-spell="${spell}"]`);
  if (ui === '2') await row.scrollIntoViewIfNeeded();
  if (process.env.SHOTS && !hero.state.turn) await page.screenshot({ path: join(OUT_DIR, `ritual-${ui}-book.png`) });
  // прежняя шторка — листы стопкой: нужный ещё за краем, нажимаем саму строку
  if (ui === '2') await row.click(); else await row.evaluate((e) => /** @type {HTMLElement} */ (e).click());
  await page.locator('.drawer .tk-cast').waitFor();
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @param {string} n */
const shot = async (page, n) => { if (process.env.SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: join(OUT_DIR, `ritual-${n}.png`) }); } };

for (const ui of ['1', '2']) {
  test(`вид ${ui}: ритуал из книги проводится, ячейка цела`, async () => {
    const { ctx, page, errors } = await openBook(ui, wizard(), 'unseen-servant');
    await shot(page, `${ui}-card`);
    await page.locator('.drawer .tk-cast > .go').click();
    assert.match(await page.locator(`${NOTICE} .app-notice-q`).innerText(), /^Провести ритуал «Невидимый слуга»\?$/);
    assert.match(await page.locator(NOTICE).innerText(), /Займёт 10 минут\. Ячейка не тратится/);
    assert.equal(await page.locator(`${NOTICE} .ft-with`).count(), 0, 'умения не к этому заклинанию не предлагаются');
    await shot(page, `${ui}-ask`);
    await page.locator(`${NOTICE} .go`, { hasText: 'Провести ритуал' }).click();
    await page.locator('.app-notice').waitFor({ state: 'detached' });
    assert.match(await page.locator('.drawer .ft-flow').innerText(), /ритуал проведён за 10 минут, ячейка не потрачена/);
    await shot(page, `${ui}-done`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`вид ${ui}: держали концентрацию — сначала вопрос; отказ ничего не меняет`, async () => {
    const { ctx, page, errors } = await openBook(ui, wizard({ conc: { id: 'web', slot: 2 }, act: [{ id: 'web', src: 'spell', slot: 2, left: '1 h', conc: true }] }), 'alarm');
    await page.locator('.drawer .tk-cast > .go').click();
    assert.match(await page.locator(NOTICE).innerText(), /Займёт 11 минут/);
    await page.locator(`${NOTICE} .go`, { hasText: 'Провести ритуал' }).click();
    await page.locator(`${NOTICE} .app-notice-q`, { hasText: 'Отпустить «Паутина»?' }).waitFor();
    await shot(page, `${ui}-conc`);
    await page.locator(`${NOTICE} .go-2`).click();
    await page.locator('.app-notice').waitFor({ state: 'detached' });
    assert.equal(await page.locator('.drawer .tk-cast > .go').count(), 1, 'кнопка на месте, ритуал не проведён');
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`вид ${ui}: идёт бой — что сделать; бой закончили тут же — «Использовать»`, async () => {
    const { ctx, page, errors } = await openBook(ui, wizard({ turn: { me: true, round: 1, used: {} } }), 'detect-magic');
    const lack = page.locator('.drawer .ft-lack');
    assert.match(await lack.innerText(), /в бою не успеть/);
    await shot(page, `${ui}-fight`);
    await lack.locator('button').click();
    await page.locator('.drawer .tk-cast > .go.use-btn').waitFor();
    assert.equal(await page.locator('.drawer .ft-lack').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
