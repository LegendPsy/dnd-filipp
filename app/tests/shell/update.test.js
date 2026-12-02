// Обновление целиком: новая версия ставится, только если скачались ВСЕ файлы
// с правильными отпечатками, и включается при следующем открытии.
// Чужие хранилища на том же адресе не трогаются. Без сервера приложение открывается.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, appendFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, waitWorker } from '../helpers/browser.js';
import { APP_DIR } from '../../tools/files.js';
import { build } from '../../tools/stamp.js';

const ROOT = mkdtempSync(join(tmpdir(), 'app-update-'));
const COPY = join(ROOT, 'app');

/** «Выложить» новую версию в копию: пересобрать штамп. */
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

/**
 * Попросить браузер проверить обновление и дождаться, чем кончилась установка.
 * @param {import('playwright').Page} page
 */
const checkUpdate = (page) =>
  page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return 'нет регистрации';
    await reg.update().catch(() => {});
    const w = reg.installing || reg.waiting;
    if (!w) return 'нет новой версии';
    if (w.state === 'installed') return 'installed';
    return new Promise((resolve) => {
      const done = () => {
        if (w.state === 'installed' || w.state === 'redundant') resolve(w.state);
      };
      w.addEventListener('statechange', done);
      done();
    });
  });

test('новая версия приходит целиком, битая не ставится, чужое не трогается', async () => {
  const v1 = deploy();
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = watchErrors(page);

  await page.goto(server.appUrl);
  await waitReady(page);
  await waitWorker(page);
  assert.equal(await shownVersion(page), v1);
  // Хранилище «чужого» сайта на том же адресе (как будто старого листа).
  await page.evaluate(async () => {
    await caches.open('foreign-cache');
    localStorage.setItem('foreign-key', '1');
  });

  // 1. Выкладываем v2.
  appendFileSync(join(COPY, 'skins/base/skin.css'), '\n/* v2 */\n');
  const v2 = deploy();
  assert.notEqual(v1, v2);
  assert.equal(await checkUpdate(page), 'installed', 'v2 не установилась');
  // Пока приложение открыто, ничего не меняется посреди игры.
  assert.equal(await shownVersion(page), v1);
  // Следующее открытие: сразу v2.
  await page.reload();
  await page.waitForFunction((v) => document.querySelector('.version')?.textContent === 'сборка ' + v, v2, { timeout: 15000 });
  const css = await page.evaluate(() => fetch('../app/skins/base/skin.css').then((r) => r.text()));
  assert.ok(css.includes('/* v2 */'), 'стиль остался старым');

  // 2. Сервер отдаёт файл не той версии (как CDN, который ещё не обновился): v3 не ставится.
  appendFileSync(join(COPY, 'engine/ui/home.js'), '\n// v3\n');
  deploy();
  appendFileSync(join(COPY, 'engine/ui/home.js'), '// не тот файл\n');
  assert.equal(await checkUpdate(page), 'redundant', 'битая версия не должна ставиться');
  await page.reload();
  await waitReady(page);
  assert.equal(await shownVersion(page), v2, 'после битой выкладки должна остаться v2');

  // 3. Свои старые хранилища удалены, чужие на месте. Ждём до 10 с: браузер сам повторяет
  //    попытку поставить битую версию при каждом открытии, и её недокачанное хранилище
  //    живёт, пока попытка не провалится.
  await page.evaluate(async (v) => {
    for (let i = 0; i < 50; i++) {
      if ((await caches.keys()).filter((n) => n.startsWith('app-')).join() === 'app-' + v) return;
      await new Promise((r) => setTimeout(r, 200));
    }
  }, v2);
  const state = await page.evaluate(async () => ({ caches: await caches.keys(), ls: localStorage.getItem('foreign-key') }));
  assert.deepEqual(state.caches.filter((n) => n.startsWith('app-')), ['app-' + v2]);
  assert.ok(state.caches.includes('foreign-cache'), 'удалено чужое хранилище');
  assert.equal(state.ls, '1');

  // 4. Сервер выключен совсем: приложение открывается с телефона.
  await server.close();
  await page.reload();
  assert.equal(await waitReady(page), '1');
  assert.equal(await shownVersion(page), v2);

  assert.deepEqual(errors, [], 'ошибки на странице');
  await context.close();
});
