// Самое первое открытие (Алексей 2026-12-27): «сначала должна быть загрузка полностью всего приложения… а потом уже отображение».
//  — экран загрузки не уходит, пока на телефоне не лежат ВСЕ файлы; дальше сеть не нужна;
//  — связь оборвалась: написано, что случилось, скачанное цело, «Продолжить» идёт с того же места;
//  — сервер посреди обновления (файл не той версии): не запираем, приложение открывается как есть.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, waitReady, OUT_DIR } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {http.Server} */ let line;
/** Провод между телефоном и сервером. cut — после скольких файлов воркера рвётся связь, spoil — какой файл подменён. */
const wire = { cut: Infinity, spoil: '-', got: /** @type {string[]} */ ([]) };
let url = '';

before(async () => {
  server = await startServer();
  const to = new URL(server.appUrl);
  line = http.createServer((req, res) => {
    const path = String(req.url).replace(/^.*?\/app\//, '');
    if (wire.got.length >= wire.cut) { req.socket.destroy(); return; }
    // воркер качает мимо памяти браузера (cache: 'reload'), страница берёт как обычно
    if (/no-cache/.test(req.headers['cache-control'] || '')) wire.got.push(path);
    http.get({ host: to.hostname, port: to.port, path: req.url, headers: { ...req.headers, host: to.host } }, (r) => {
      res.writeHead(r.statusCode || 500, path === wire.spoil ? { 'content-type': 'text/plain' } : r.headers);
      if (path === wire.spoil) { r.resume(); res.end('не тот файл'); } else r.pipe(res);
    }).on('error', () => req.socket.destroy());
  });
  await new Promise((ok) => line.listen(0, '127.0.0.1', () => ok(0)));
  url = `http://127.0.0.1:${/** @type {any} */ (line.address()).port}${to.pathname}`;
  browser = await launch({ whole: true });
});
after(async () => { await browser?.close(); line?.close(); line?.closeAllConnections(); await server?.close(); });

/** Сколько файлов лежит на телефоне и сколько должно. @param {import('playwright').Page} page */
const onPhone = (page) => page.evaluate(async () => {
  let have = 0;
  for (const n of await caches.keys()) if (n.startsWith('app-')) have += (await (await caches.open(n)).keys()).length;
  const src = await fetch('./sw.js').then((r) => r.text(), () => '');
  const m = /const FILES = (\{[\s\S]*?\n\});/.exec(src);
  return { have, all: m ? Object.keys(JSON.parse(m[1])).length : 0 };
});

test('первое открытие: экран уходит, когда приложение на телефоне целиком, второй раз из сети не качается', async () => {
  Object.assign(wire, { cut: Infinity, spoil: '-', got: [] });
  const context = await browser.newContext({ viewport: { width: 390, height: 760 } });
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => /Скачиваю приложение: [1-9]\d?%/.test(document.querySelector('.boot-line')?.textContent || ''), null, { timeout: 30000 });
  assert.equal(await page.getAttribute('html', 'data-ready'), null, 'меню показано раньше, чем всё скачалось');
  await page.screenshot({ path: join(OUT_DIR, 'whole-load.png') });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 60000 });
  const { have, all } = await onPhone(page);
  assert.ok(all > 500);
  assert.ok(have >= all, `на телефоне ${have} из ${all}`);
  const twice = wire.got.filter((p, i) => p && wire.got.indexOf(p) !== i && !/sw\.js/.test(p));
  assert.deepEqual(twice, [], 'скачано дважды');
  // сети больше нет: приложение открывается с телефона
  wire.cut = 0;
  await page.reload();
  assert.equal(await waitReady(page), '1');
  await context.close();
});

test('связь оборвалась: скачанное цело, «Продолжить» докачивает остальное', async () => {
  Object.assign(wire, { cut: 200, spoil: '-', got: [] });
  const context = await browser.newContext({ viewport: { width: 390, height: 760 } });
  const page = await context.newPage();
  await page.goto(url);
  const go = page.locator('#boot .boot-again', { hasText: 'Продолжить' });
  await go.waitFor({ state: 'visible', timeout: 40000 });
  assert.match((await page.textContent('#boot .boot-line')) ?? '', /Связь оборвалась\. Всё, что скачалось, сохранено\./);
  await page.screenshot({ path: join(OUT_DIR, 'whole-cut.png') });
  const kept = (await onPhone(page)).have;
  assert.ok(kept > 100, `сохранилось только ${kept}`);
  const before = new Set(wire.got);
  Object.assign(wire, { cut: Infinity, got: [] });
  await go.click();
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 60000 });
  const { have, all } = await onPhone(page);
  assert.ok(have >= all, `на телефоне ${have} из ${all}`);
  const again = wire.got.filter((p) => p && before.has(p) && !/sw\.js/.test(p));
  assert.ok(again.length <= 16, `заново скачано ${again.length}`);
  await context.close();
});

test('сервер посреди обновления: приложение открывается, а не запирается', async () => {
  Object.assign(wire, { cut: Infinity, spoil: 'icons/icon-192.png', got: [] });
  const context = await browser.newContext({ viewport: { width: 390, height: 760 } });
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 60000 });
  await page.waitForFunction(() => !document.getElementById('boot'), null, { timeout: 10000 });
  await context.close();
});

for (const late of [500, 2000]) test(`причина отказа опоздала на ${late} мс: это не обрыв связи, приложение открывается`, async () => {
  Object.assign(wire, { cut: Infinity, spoil: 'icons/icon-192.png', got: [] });
  const context = await browser.newContext({ viewport: { width: 390, height: 760 } });
  const page = await context.newPage();
  // занятый телефон: сообщения воркера доходят позже (ночной выпуск 2027-01-01, раз из нескольких прогонов)
  await page.addInitScript((late) => {
    const sw = navigator.serviceWorker, add = sw.addEventListener.bind(sw);
    sw.addEventListener = (/** @type {string} */ n, /** @type {any} */ f, /** @type {any} */ o) => add(n, n === 'message' ? (/** @type {any} */ e) => setTimeout(() => f(e), late) : f, o);
  }, late);
  await page.goto(url);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1' || !!/** @type {HTMLElement | null} */ (document.querySelector('#boot .boot-again'))?.offsetParent, null, { timeout: 60000 });
  assert.equal(await page.getAttribute('html', 'data-ready'), '1', 'заперто на «Связь оборвалась»');
  await context.close();
});
