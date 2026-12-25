// Ритуалы (Алексей 2026-12-23: «в книге волшебника их можно почитать, а вот применить ритуалом нельзя»): запись книги с
// пометкой «ритуал» открывается окном заклинания с «Использовать», окошко говорит, сколько это займёт, и ритуал
// проводится без ячейки. Держали концентрацию — сначала вопрос. Идёт бой — что сделать, с кнопкой.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { openSpellBook } from '../helpers/magic.js';
import { NOTICE } from '../helpers/notice.js';
import { PHONES } from '../helpers/phones.js';
import { WIZARD } from '../../stand/sheet/wizard.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => { await browser?.close(); await server?.close(); });

/** Волшебник: в книге ритуалы, ни один не подготовлен. @param {any} state */
const wizard = (state = {}) => {
  const h = structuredClone(/** @type {any} */ (WIZARD));
  h.state = { ...h.state, book: { wizard: ['alarm', 'unseen-servant', 'detect-magic', 'shield', 'web'] }, prep: { wizard: ['shield', 'web'] }, ...state };
  return h;
};

/** Открыть книгу заклинаний и нажать запись (все первого круга). @param {any} hero @param {string} spell */
async function openBook(hero, spell) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await openSpellBook(page, 1);
  const row = page.locator(`.drawer .bk-ln[data-spell="${spell}"]`);
  // толстую книгу листают, пока запись не покажется
  for (let i = 0; i < 9 && !(await row.count()); i++) await page.locator('.drawer .bk-turn').last().click();
  await row.scrollIntoViewIfNeeded();
  if (process.env.SHOTS && !hero.state.turn) await page.screenshot({ path: join(OUT_DIR, `ritual-book.png`) });
  await row.click();
  await page.locator('.drawer .tk-cast').waitFor();
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @param {string} n */
const shot = async (page, n) => { if (process.env.SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: join(OUT_DIR, `ritual-${n}.png`) }); } };

test('ритуал из книги проводится, ячейка цела', async () => {
  const { ctx, page, errors } = await openBook(wizard(), 'unseen-servant');
  await shot(page, 'card');
  await page.locator('.drawer .tk-cast > .go').click();
  assert.match(await page.locator(`${NOTICE} .app-notice-q`).innerText(), /^Провести ритуал «Невидимый слуга»\?$/);
  assert.match(await page.locator(NOTICE).innerText(), /Займёт 10 минут\. Ячейка не тратится/);
  assert.equal(await page.locator(`${NOTICE} .ft-with`).count(), 0, 'умения не к этому заклинанию не предлагаются');
  await shot(page, 'ask');
  await page.locator(`${NOTICE} .go`, { hasText: 'Провести ритуал' }).click();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  // провели — карточка закрылась сама (Алексей 2026-12-23), слуга призван, ячейки целы
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  const st = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  assert.equal(st.sum?.length, 1);
  assert.deepEqual(Object.values(st.slots || {}).filter(Boolean), []);
  await shot(page, 'done');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('держали концентрацию — сначала вопрос; отказ ничего не меняет', async () => {
  const { ctx, page, errors } = await openBook(wizard({ conc: { id: 'web', slot: 2 }, act: [{ id: 'web', src: 'spell', slot: 2, left: '1 h', conc: true }] }), 'alarm');
  await page.locator('.drawer .tk-cast > .go').click();
  assert.match(await page.locator(NOTICE).innerText(), /Займёт 11 минут/);
  await page.locator(`${NOTICE} .go`, { hasText: 'Провести ритуал' }).click();
  await page.locator(`${NOTICE} .app-notice-q`, { hasText: 'Отпустить «Паутина»?' }).waitFor();
  await shot(page, 'conc');
  await page.locator(`${NOTICE} .go-soft`).click();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.drawer .tk-cast > .go').count(), 1, 'кнопка на месте, ритуал не проведён');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('идёт бой — что сделать; бой закончили тут же — «Использовать»', async () => {
  const { ctx, page, errors } = await openBook(wizard({ turn: { me: true, round: 1, used: {} } }), 'detect-magic');
  const lack = page.locator('.drawer .ft-lack');
  assert.match(await lack.innerText(), /в бою не успеть/);
  await shot(page, 'fight');
  await lack.locator('button').click();
  await page.locator('.drawer .tk-cast > .go.use-btn').waitFor();
  assert.equal(await page.locator('.drawer .ft-lack').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
