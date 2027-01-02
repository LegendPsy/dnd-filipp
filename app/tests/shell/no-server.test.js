// Из браузера проверок нет дороги к настоящему серверу героев (находка ОБ-1). Герои там настоящие: 2026-12-26 и 2027-01-01
// проверки уже создавали на сервере «Тестовых чародеев». Проверка падает, если дорога открылась.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { SERVER } from '../../engine/store/cloud.js';
import { launchClosed } from '../../tools/closed-browser.js';
import { launch } from '../helpers/browser.js';
import { startServer } from '../../tools/static-server.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));
// такого проекта нет: даже если дорога откроется, проверка ничего никому не запишет
const HOST = 'no-such-hero-server.supabase.co';

test('ни запрос, ни канал звонков не уходят к серверу героев, даже когда в среде задан посредник', async () => {
  /** @type {string[]} */
  const seen = [];
  const proxy = createServer((q, r) => { seen.push(String(q.url)); r.writeHead(403).end(); });
  proxy.on('connect', (q, s) => { seen.push(String(q.url)); s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); });
  await new Promise((ok) => proxy.listen(0, '127.0.0.1', () => ok(0)));
  const at = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (proxy.address()).port}`;
  const names = ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy', 'ALL_PROXY', 'all_proxy'];
  const was = names.map((n) => process.env[n]);
  for (const n of names) process.env[n] = at;
  const server = await startServer();
  /** @type {import('playwright').Browser | undefined} */ let browser;
  try {
    browser = await launch();
    const page = await browser.newPage();
    const ask = () => page.evaluate(async (host) => [
      await fetch(`https://${host}/rest/v1/`).then(() => 'дошёл', () => 'нет дороги'),
      await new Promise((ok) => { const s = new WebSocket(`wss://${host}/realtime/v1/websocket`); s.onopen = () => ok('дошёл'); s.onerror = () => ok('нет дороги'); }),
    ], HOST);
    await page.goto(new URL('tools/phones/eyes.html', server.appUrl).href);
    assert.deepEqual(await ask(), ['нет дороги', 'нет дороги']);
    await page.reload(); // О10 подозревала, что после перезагрузки запрет не держит
    assert.deepEqual(await ask(), ['нет дороги', 'нет дороги']);
    assert.deepEqual(seen, [], 'браузер постучался наружу через посредника');
  } finally {
    names.forEach((n, i) => { if (was[i] === undefined) delete process.env[n]; else process.env[n] = was[i]; });
    await browser?.close();
    await server.close();
    proxy.close();
  }
});

test('имя сервера запрещено самому браузеру: там, где посредника нет (GitHub, компьютер), держит этот запрет', async () => {
  const real = chromium.launch;
  /** @type {any} */ let got;
  chromium.launch = async (o) => { got = o; return /** @type {any} */ ({}); };
  try { await launchClosed({ args: ['--свой-ключ'] }); } finally { chromium.launch = real; }
  const host = new URL(SERVER.url).hostname, rule = /MAP \*(\S+) ~NOTFOUND/.exec(got.args.join('\n'))?.[1];
  assert.ok(rule && host.endsWith(rule), `запрет ${rule} не закрывает ${host}`);
  assert.ok(got.args.includes('--свой-ключ'));
});

test('каждый инструмент и каждая проверка открывают браузер через tools/closed-browser.js', () => {
  const own = ['tools/closed-browser.js', 'tests/shell/no-server.test.js'];
  const bad = ['tools', 'tests'].flatMap((d) => readdirSync(join(APP, d), { recursive: true }).map((f) => join(d, String(f)).replaceAll('\\', '/')))
    .filter((f) => /\.m?js$/.test(f) && !f.startsWith('tests/out/') && !own.includes(f))
    .filter((f) => /\b(chromium|webkit|firefox)\.launch/.test(readFileSync(join(APP, f), 'utf8')));
  assert.deepEqual(bad, [], 'launchClosed() вместо chromium.launch(): иначе проверка может дойти до настоящих героев');
});
