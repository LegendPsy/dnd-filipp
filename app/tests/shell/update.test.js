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
    // битая версия падает быстро: на медленной машине её установка успевала кончиться раньше, чем проверка на неё смотрела,
    // поэтому запоминаем её в миг появления
    /** @type {ServiceWorker | null} */ let born = null;
    reg.addEventListener('updatefound', () => { born = reg.installing; }, { once: true });
    await reg.update().catch(() => {});
    const w = born || reg.installing || reg.waiting;
    if (!w) return 'нет новой версии';
    if (w.state === 'installed' || w.state === 'redundant') return w.state;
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
  // герой ?h= спрашивает сервер: в проверке сервер отключён
  await context.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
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
  // Открыта только главная (игры нет): новая версия включается сама, главная перезагружается и показывает v2.
  // проверка обновления без ожидания: страница сама перезагрузится посреди неё
  await page.evaluate(() => { navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {}); });
  await page.waitForFunction((v) => document.querySelector('.version')?.textContent === 'сборка ' + v, v2, { timeout: 20000 });
  const css = await page.evaluate(() => fetch('../app/skins/base/skin.css').then((r) => r.text()));
  assert.ok(css.includes('/* v2 */'), 'стиль остался старым');

  // 2. Сервер отдаёт файл не той версии (как CDN, который ещё не обновился): v3 не ставится.
  appendFileSync(join(COPY, 'engine/ui/home.js'), '\n// v3\n');
  const v3 = deploy();
  appendFileSync(join(COPY, 'engine/ui/home.js'), '// не тот файл\n');
  assert.equal(await checkUpdate(page), 'redundant', 'битая версия не должна ставиться');
  await page.reload();
  await waitReady(page);
  assert.equal(await shownVersion(page), v2, 'после битой выкладки должна остаться v2');

  // 3. Своё старое хранилище (v1) удалено, рабочее (v2) на месте, чужие целы.
  //    Недокачанное хранилище битой версии может временно существовать: браузер сам
  //    повторяет попытку при открытиях; его убирает следующая удачная установка.
  const state = await page.evaluate(async () => ({ caches: await caches.keys(), ls: localStorage.getItem('foreign-key') }));
  const own = state.caches.filter((n) => n.startsWith('app-'));
  assert.ok(own.includes('app-' + v2), 'нет рабочего хранилища');
  assert.deepEqual(own.filter((n) => n !== 'app-' + v2 && n !== 'app-' + v3), [], 'осталось старое хранилище');
  assert.ok(state.caches.includes('foreign-cache'), 'удалено чужое хранилище');
  assert.equal(state.ls, '1');

  // 4. Открыт герой (?h=): посреди игры ничего не меняется, новая версия ждёт следующего открытия.
  //    Герой настоящий (тестовый Тембель): без него по ссылке открылась бы главная, а она обновляется сама.
  await page.goto(server.appUrl + '?sample=tembel');
  await page.waitForURL(/\?h=/);
  await waitReady(page);
  const running = () => page.evaluate(async () => (await import(/** @type {any} */ ('./engine/shell/version.js'))).VERSION);
  appendFileSync(join(COPY, 'skins/base/skin.css'), '\n/* v4 */\n');
  const v4 = deploy();
  // Браузер может сам повторять установку битой v3 (шаг 2) как раз при открытии героя: такая попытка
  // кончается 'redundant'. Тогда просим проверить ещё раз: нужна именно установка v4.
  let v4state = await checkUpdate(page);
  for (let i = 0; i < 2 && v4state === 'redundant'; i++) v4state = await checkUpdate(page);
  assert.equal(v4state, 'installed', 'v4 не установилась');
  await page.waitForTimeout(1500);
  assert.equal(await running(), v2, 'посреди игры версия не должна меняться');
  await page.goto(server.appUrl);
  await page.waitForFunction((v) => document.querySelector('.version')?.textContent === 'сборка ' + v, v4, { timeout: 15000 });

  // 5. Сервер выключен совсем: приложение открывается с телефона.
  await server.close();
  await page.reload();
  assert.equal(await waitReady(page), '1');
  assert.equal(await shownVersion(page), v4);

  assert.deepEqual(errors, [], 'ошибки на странице');
  await context.close();
});

test('скин приходит на телефон, когда его надели: дальше он есть без интернета и обновляется вместе с приложением', async () => {
  server = await startServer({ root: ROOT });
  const wizard = 'skins/wizard/skin.css', shield = 'skins/wizard/img/shield.webp';
  deploy();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(server.appUrl);
  await waitReady(page);
  await waitWorker(page);
  /** Что из скинов классов лежит на телефоне. */
  const own = () => page.evaluate(async () => {
    /** @type {string[]} */ const out = [];
    for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) if (/skins\/(?!base|cut|fonts)/.test(r.url)) out.push(r.url.replace(/^.*\/app\//, ''));
    return [...new Set(out)].sort();
  });
  /** @param {string} p */
  const take = (p) => page.evaluate((u) => fetch(u).then((r) => (r.ok ? r.text() : ''), () => ''), server.appUrl + p);
  assert.deepEqual(await own(), [], 'скины скачались заранее');

  assert.ok(await take(wizard));
  assert.ok(await take(shield));
  assert.deepEqual(await own(), [shield, wizard]);

  // новая версия: свой скин обновился, чужих не прибавилось
  appendFileSync(join(COPY, wizard), '\n/* новый волшебник */\n');
  const v = deploy();
  await page.evaluate(() => { navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {}); });
  await page.waitForFunction((x) => document.querySelector('.version')?.textContent === 'сборка ' + x, v, { timeout: 20000 });
  await page.waitForFunction(() => caches.keys().then((l) => l.filter((n) => n.startsWith('app-')).length === 1));
  assert.deepEqual(await own(), [shield, wizard]);

  await server.close();
  assert.match(await take(wizard), /новый волшебник/, 'без интернета надетый скин должен быть на телефоне');
  assert.ok(await take(shield));
  assert.equal(await take('skins/bard/skin.css'), '');
  await context.close();
});
