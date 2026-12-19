// Стенд после обновления сайта (жалоба Алексея: «кубики не вылетают»).
// GitHub Pages разрешает браузеру 10 минут держать файлы у себя. Без
// сервис-воркера телефон после обновления мог взять новую страницу (с
// кнопками кубиков), но старый код из своей памяти — кнопки молчали.
//  — стенд сам включает сервис-воркер приложения, и тот отдаёт стенд
//    «сначала из сети»: после обновления и страница, и код свежие;
//  — если файл не загрузился или код упал, это видно в строке внизу стенда.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { STAND_PAGES } from '../../tools/stand-pages.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));

/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser?.close();
});

const iphone = () => PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

test('после обновления сайта стенд берёт и новую страницу, и новый код (не из памяти телефона)', async () => {
  // копия приложения, которую «обновим» посреди проверки
  const root = mkdtempSync(join(tmpdir(), 'stand-fresh-'));
  cpSync(APP, join(root, 'app'), { recursive: true, filter: (src) => !/[/\\](node_modules|tests)([/\\]|$)/.test(src) });
  const server = await startServer({ root });
  const url = server.appUrl + 'stand/';
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  try {
    await page.goto(url);
    await waitReady(page);
    // стенд сам включил сервис-воркер; он берёт страницу под себя
    await page.evaluate(() => navigator.serviceWorker.ready);
    if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) {
      await page.reload();
      await waitReady(page);
    }
    assert.ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'стенд не под сервис-воркером');

    // «вышло обновление»: меняются и страница, и код стенда (страница стенда есть только у сервера проверок,
    // новая версия кладётся файлом, а файл на диске сервер отдаёт первым)
    const html = join(root, 'app/stand/index.html');
    const js = join(root, 'app/stand/stand.js');
    writeFileSync(html, STAND_PAGES['stand/index.html'].replace('<main class="stand">', '<main class="stand" data-v="2">'));
    writeFileSync(js, readFileSync(js, 'utf8') + '\nwindow.__v = 2;\n');

    // открыть стенд снова, как с телефона (в пределах тех же 10 минут)
    await page.goto(url);
    await waitReady(page);
    const v = await page.evaluate(() => ({ html: document.querySelector('main')?.dataset.v, js: /** @type {any} */ (window).__v }));
    assert.equal(v.html, '2', 'страница стенда взята из памяти, а не с сайта');
    assert.equal(v.js, 2, 'код стенда взят из памяти, а не с сайта: кнопки кубиков молчали бы');

    // и кубик после этого летит
    await page.click('[data-roll="20"]');
    await page.waitForFunction(() => {
      const s = /** @type {any} */ (window).__stand;
      return s.last && s.last.dice.every((/** @type {any} */ d) => d.state === 'rest') && !s.world.awake;
    }, null, { timeout: 10000 });
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
    await server.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('если файл стенда не загрузился, это написано в строке внизу (на телефоне нет консоли)', async () => {
  const server = await startServer();
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  try {
    await page.route('**/engine/body/dice/tray.js', (r) => r.fulfill({ status: 404, body: '404' }));
    await page.goto(server.appUrl + 'stand/');
    await page.waitForFunction(() => /Ошибка/.test(document.getElementById('status')?.textContent ?? ''), null, { timeout: 10000 });
    const text = (await page.textContent('#status')) ?? '';
    assert.match(text, /Ошибка: /);
  } finally {
    await context.close();
    await server.close();
  }
});
