// Книга волшебника и подготовка заклинаний на стенде (волна 1): волшебник 3 уровня (stand/sheet/wizard.js).
//  — книга в «Предметах»: «Открыть книгу» → «Переписать новое» → выбор → цена кнопкой → заклинание в книге, золото списано;
//  — свиток с заклинанием: «Переписать в книгу» → проверка Магии, свиток уходит при любом исходе;
//  — долгий отдых: шторка подготовки, отметки до предела, выбранное готово на день.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { WIZARD } from '../../stand/sheet/wizard.js';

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

const uidOf = (/** @type {string} */ id) => /** @type {any} */ (WIZARD.bag.items.find((/** @type {any} */ i) => i.id === id)).uid;
/** @param {import('playwright').Page} page @param {string} title */
const drawer = async (page, title) => {
  await page.locator('.drawer-title', { hasText: title }).waitFor();
  await page.waitForTimeout(300);
};

test('книга: переписать заклинание за золото; свиток: переписать с проверкой, свиток уходит', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=wizard&tab=bag');
  await waitReady(page);

  await page.click(`.b2-it[data-uid="${uidOf('spellbook')}"]`);
  await drawer(page, 'Книга заклинаний');
  await page.click('.drawer .go-soft:has-text("Открыть книгу")');
  await page.locator('.drawer .bk-open').waitFor();
  assert.match(await page.locator('.drawer .drawer-sub').last().innerText(), /^записано 10, /);
  await page.click('.drawer .use-btn:has-text("Переписать новое")');
  await drawer(page, 'Переписать в книгу');
  const go = page.locator('.drawer .use-btn').last();
  assert.match(await go.textContent() || '', /Выберите заклинание/, 'сначала выбрать');
  await page.locator('.bk-copy [data-spell]').first().click();
  assert.match(await go.textContent() || '', /50 зм, 2 часа/);
  await go.click();
  // книга открыта снова, уже с новой записью
  await page.waitForFunction(() => [...document.querySelectorAll('.drawer .drawer-sub')].some((x) => /^записано 11, /.test(x.textContent || '')));
  await page.screenshot({ path: join(OUT_DIR, 'book-1-copied.png') });

  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  await page.click(`.b2-it[data-uid="${uidOf('spell-scroll-1st-level')}"]`);
  await page.locator('.drawer .go:has-text("Переписать в книгу")').click();
  await page.locator('.drawer-title', { hasText: /Переписано|Не вышло/ }).waitFor();
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  assert.equal(await page.locator(`.b2-it[data-uid="${uidOf('spell-scroll-1st-level')}"]`).count(), 0, 'свиток ушёл');
  await page.click(`.b2-it[data-uid="${uidOf('spellbook')}"]`);
  await drawer(page, 'Книга заклинаний');
  await page.click('.drawer .go-soft:has-text("Открыть книгу")');
  assert.match(await page.locator('.drawer .drawer-sub').last().innerText(), /^записано 1[12], /);
  assert.deepEqual(errors, []);
  await page.close();
});

test('долгий отдых: заклинания сменить можно кнопкой, не больше предела; без неё отдых проходит сразу, передумать можно и после', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=wizard');
  await waitReady(page);
  await page.click('.rest-moon');
  await drawer(page, 'Отдых');
  await page.click('.rs-tile[data-rest="long"]');
  await page.click('.rest-kind[data-rest="long"] .rest-prep .nw-b');
  await drawer(page, 'Подготовка заклинаний');
  const head = page.locator('.drawer .drawer-sub').last();
  const m = /(\d+) из (\d+)/.exec(await head.textContent() || '');
  assert.ok(m, 'счётчик');
  const max = Number(m[2]);
  // уже готовые собраны первой группой, а не теряются среди остальных
  assert.equal(await page.locator('.pr-cls [data-sec="top"] .gr-opt.is-on').count(), Number(m[1]));
  assert.equal(await page.locator('.pr-cls .gr-opt.is-on').count(), Number(m[1]));
  // снять всё и отметить больше предела: лишнее не отмечается
  for (const b of await page.locator('.pr-cls .gr-opt.is-on').all()) await b.click();
  const all = page.locator('.pr-cls .gr-opt');
  const n = await all.count();
  for (let i = 0; i < Math.min(n, max + 2); i++) await all.nth(i).click();
  assert.equal(await page.locator('.pr-cls .gr-opt.is-on').count(), Math.min(n, max));
  if (n > max) assert.match(await head.innerText(), /Сначала снимите одно/, 'отказ виден: предел назван словами');
  await page.screenshot({ path: join(OUT_DIR, 'book-2-prep.png') });
  await page.click('.drawer .go:has-text("Отдохнуть с этими заклинаниями")');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'шторка закрылась');
  const prep = () => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.prep.wizard);
  const mine = await prep();

  // отдых без смены: ничего не спрашивает, заклинания прежние
  await page.click('.rest-moon');
  await page.click('.rs-tile[data-rest="long"]');
  await page.click('.rest-kind[data-rest="long"] .go');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'отдых прошёл, окон нет');
  assert.deepEqual(await prep(), mine);
  // передумал: на луне «i», в окне одна кнопка «Сменить»
  assert.equal(await page.locator('.rest-moon > .i-b').count(), 1, 'на луне «i»: есть выбор');
  await page.click('.rest-moon');
  assert.equal(await page.locator('.rest-prep').count(), 1);
  await page.click('.rest-prep .nw-b');
  await drawer(page, 'Подготовка заклинаний');
  await page.locator('.pr-cls .gr-opt.is-on').first().click();
  await page.click('.drawer .go:has-text("Готово")');
  await page.waitForTimeout(400);
  assert.equal((await prep()).length, mine.length - 1);
  assert.deepEqual(errors, []);
  await page.close();
});
