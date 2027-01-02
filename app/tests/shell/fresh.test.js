// Свежая версия без ожидания (Алексей 2026-12-19): айфон будит приложение с экрана «Домой» из памяти,
// поэтому новую версию спрашиваем при каждом возвращении. Включаем её, только когда это никого не собьёт:
// свернули приложение или вернулись и ещё ничего не нажали. На главной видна строка версии и «Обновить».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { cpSync, mkdtempSync, readFileSync, rmSync, appendFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, waitWorker } from '../helpers/browser.js';
import { APP_DIR } from '../../tools/files.js';
import { build } from '../../tools/stamp.js';
import { freshText, when } from '../../engine/shell/fresh.js';

const ROOT = mkdtempSync(join(tmpdir(), 'app-fresh-'));
const COPY = join(ROOT, 'app');

function deploy() {
  const res = build(COPY);
  for (const [p, text] of Object.entries(res.outputs)) writeFileSync(join(COPY, p), text);
  return res.version;
}

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  cpSync(APP_DIR, COPY, {
    recursive: true,
    filter: (src) => !/[\\/](node_modules|tests|\.git)([\\/]|$)/.test(src.slice(APP_DIR.length)),
  });
  server = await startServer({ root: ROOT });
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
  rmSync(ROOT, { recursive: true, force: true });
});

/** @param {import('playwright').Page} page */
const shownVersion = (page) => page.evaluate(() => document.querySelector('.version')?.textContent?.replace('сборка ', ''));

/** Притвориться, что приложение свернули или снова открыли. @param {import('playwright').Page} page @param {'hidden' | 'visible'} v */
const setVisible = (page, v) =>
  page.evaluate((v) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
    document.dispatchEvent(new Event('visibilitychange'));
  }, v);

/** Дождаться, пока новая версия скачается и ждёт. @param {import('playwright').Page} page */
const waitDownloaded = (page) =>
  page.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting, null, { timeout: 20000, polling: 200 });

test('слова строки версии', () => {
  assert.equal(freshText('a', null).state, 'offline');
  assert.equal(freshText('a', { version: 'b', at: null }).state, 'old');
  const f = freshText('a', { version: 'a', at: new Date(2026, 11, 19, 9, 5) });
  assert.equal(f.state, 'fresh');
  assert.equal(f.text, 'У вас последняя версия, от 19 декабря, 09:05.');
  assert.equal(when(new Date(2026, 0, 2, 23, 59)), '2 января, 23:59');
});

test('герой открыт: новая версия приходит при возвращении, но не сбивает посреди дела', async () => {
  const v1 = deploy();
  const context = await browser.newContext();
  await context.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const page = await context.newPage();
  const errors = watchErrors(page);

  // главная: строка версии говорит, что версия последняя
  await page.goto(server.appUrl);
  await waitReady(page);
  await waitWorker(page);
  await page.waitForFunction(() => /последняя версия/.test(document.querySelector('.fresh-t')?.textContent || ''), null, { timeout: 10000 });

  // настоящий герой (тестовый Тембель): игра открыта, воркер сам не перезагружает
  await page.goto(server.appUrl + '?sample=tembel');
  await page.waitForURL(/\?h=/);
  await waitReady(page);
  /** Метка на странице: пропала — значит, страница перезагрузилась. */
  const mark = () => page.evaluate(() => { /** @type {any} */ (window).__old = 1; });
  const reloaded = () => page.waitForFunction(() => !(/** @type {any} */ (window).__old) && document.documentElement.dataset.ready === '1', null, { timeout: 25000 });
  const running = () => page.evaluate(async () => (await import(/** @type {any} */ ('./engine/shell/version.js'))).VERSION);
  assert.equal(await running(), v1);

  // 1. Выложили v2, игрок вернулся в приложение и ничего не нажимал: открывается v2.
  appendFileSync(join(COPY, 'skins/base/skin.css'), '\n/* v2 */\n');
  const v2 = deploy();
  await page.waitForTimeout(5200); // проверка не чаще раза в 5 с
  await mark();
  await setVisible(page, 'hidden');
  await setVisible(page, 'visible');
  await reloaded();
  assert.equal(await running(), v2);
  assert.match(page.url(), /\?h=/, 'герой должен остаться открытым');

  // 2. Выложили v3, игрок вернулся и сразу нажал: страница не перезагружается, новая ждёт.
  await page.waitForTimeout(31000); // защита от вечной перезагрузки: не чаще раза в полминуты
  appendFileSync(join(COPY, 'skins/base/skin.css'), '\n/* v3 */\n');
  const v3 = deploy();
  await mark();
  // вернулся и сразу нажал (нажатие без последствий: в углу листа могут быть кнопки)
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  });
  await waitDownloaded(page);
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__old), 1, 'посреди дела страница не должна перезагружаться');

  // 3. Свернул посреди вопроса или броска: окно дожидается его, новая версия ждёт (СД-15).
  await page.evaluate(() => { const x = document.createElement('div'); x.className = 'app-notice'; x.id = 'ask'; document.body.append(x); });
  await setVisible(page, 'hidden');
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__old), 1, 'под открытым вопросом страница не перезагружается');
  await page.evaluate(() => document.getElementById('ask')?.remove());

  // 4. Свернул приложение: новая включается, пока он не смотрит.
  await setVisible(page, 'hidden');
  await reloaded();
  assert.equal(await running(), v3);

  assert.deepEqual(errors, [], 'ошибки на странице');
  await context.close();
});

test('кнопка «Обновить» на главной подтягивает новую версию', async () => {
  const v1 = deploy();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(server.appUrl);
  await waitReady(page);
  await waitWorker(page);
  assert.equal(await shownVersion(page), v1);
  await page.waitForFunction(() => document.querySelector('.fresh-b')?.getAttribute('data-state') === 'fresh', null, { timeout: 10000 });

  appendFileSync(join(COPY, 'skins/base/skin.css'), '\n/* v5 */\n');
  const v5 = deploy();
  await page.click('.fresh-b');
  await page.waitForFunction((v) => document.querySelector('.version')?.textContent === 'сборка ' + v, v5, { timeout: 25000 });
  await context.close();
});

test('сервер ещё выкладывает: главная догружает и открывает новую версию сама, без второго нажатия', async () => {
  const v1 = deploy();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(server.appUrl);
  await waitReady(page);
  await waitWorker(page);
  assert.equal(await shownVersion(page), v1);
  await page.waitForFunction(() => document.querySelector('.fresh-b')?.getAttribute('data-state') === 'fresh', null, { timeout: 10000 });

  // список файлов уже новый, а один файл ещё прежний
  const css = join(COPY, 'skins/base/skin.css'), was = readFileSync(css);
  appendFileSync(css, '\n/* v6 */\n');
  const now = readFileSync(css), v6 = deploy();
  writeFileSync(css, was);
  await page.click('.fresh-b');
  await page.waitForFunction(() => /Продолжаю загрузку/.test(document.querySelector('.fresh-t')?.textContent || ''), null, { timeout: 20000, polling: 50 });
  assert.equal(await shownVersion(page), v1);
  writeFileSync(css, now);
  await page.waitForFunction((v) => document.querySelector('.version')?.textContent === 'сборка ' + v, v6, { timeout: 30000 });
  await context.close();
});

// Айфон не отдаёт страниц, пока новый воркер включается. Воркер ждал перезагрузку главной, а она ждала его:
// «Новая версия…» висела вечно (Алексей 2027-01-01). Chrome так не зависает, поэтому проверяем сам закон.
test('включение новой версии не ждёт перезагрузки страницы', async () => {
  /** @type {Record<string, (e: any) => void>} */ const on = {};
  /** @type {string[]} */ const said = [];
  const tab = { id: '1', url: 'https://x/app/', postMessage: (/** @type {any} */ m) => said.push(m), navigate: () => new Promise(() => {}) };
  const self = {
    registration: { scope: 'https://x/app/', active: {} },
    addEventListener: (/** @type {string} */ n, /** @type {any} */ f) => { on[n] = f; },
    skipWaiting: async () => {},
    clients: { matchAll: async () => [tab], claim: async () => {}, get: async () => tab },
  };
  const caches = { open: async () => ({}), keys: async () => [], delete: async () => true };
  vm.runInNewContext("const VERSION = 'a', FILES = {}, LATER = {};" + readFileSync(join(APP_DIR, 'engine/shell/sw-src.js'), 'utf8'), { self, caches, URL, setTimeout, crypto });
  const run = (/** @type {string} */ name) => new Promise((ok, no) => on[name]({ waitUntil: (/** @type {Promise<any>} */ p) => p.then(() => ok(1), no) }));
  await run('install');
  const quick = await Promise.race([run('activate'), new Promise((r) => setTimeout(() => r(0), 1000))]);
  assert.equal(quick, 1, 'включение ждёт страницу, а страница ждёт включения');
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(said.includes('reload'), 'главной не сказали перезагрузиться');
});
