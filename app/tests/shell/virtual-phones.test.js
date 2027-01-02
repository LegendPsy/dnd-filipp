// Пульт виртуальных телефонов (tools/phones/): разбор команд и «глаза» внутри страницы.
// Сами телефоны живут на машинах GitHub, здесь вместо пальца системы касание Chromium.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchClosed } from '../../tools/closed-browser.js';
import { DEVICES, pickDevices } from '../../tools/phones/devices.js';
import { makeSteps, point, words } from '../../tools/phones/steps.js';
import { cutServer, NOWHERE } from '../../tools/phones/lock.js';
import { nextMove, PATIENCE } from '../../tools/phones/queue.js';
import { SERVER } from '../../engine/store/cloud.js';
import { startServer } from '../../tools/static-server.js';

/** @type {import('playwright').Browser} */ let browser;
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
before(async () => { browser = await launchClosed(); server = await startServer(); });
after(async () => { await browser.close(); await server.close(); });

/** Снимок в точки: вместо sharp, который стоит только на машине телефона. @param {Buffer} png */
async function decode(png) {
  const p = await browser.newPage();
  try {
    const r = await p.evaluate(async (b64) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const x = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); x.drawImage(i, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data; let s = '';
      for (let k = 0; k < d.length; k += 8192) s += String.fromCharCode(...d.subarray(k, k + 8192));
      return { s: btoa(s), width: c.width, height: c.height };
    }, png.toString('base64'));
    return { data: Buffer.from(r.s, 'base64'), width: r.width, height: r.height, channels: 4 };
  } finally { await p.close(); }
}

/** Телефон понарошку: страница Chromium, начинается на 50 точек ниже края экрана (как под строкой Safari). */
async function fake(top = 50) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort()); // сервер героев не трогаем
  const page = await ctx.newPage();
  /** @type {Buffer} */ let png = Buffer.alloc(0);
  /** @type {(() => Promise<any>)|undefined} */ let onShot;
  const phone = {
    kind: 'android',
    size: async () => ({ w: 390, h: 700 + top * 2 }),
    open: async (/** @type {string} */ u) => { await page.goto(u); },
    js: (/** @type {string} */ fn, /** @type {any[]} */ ...args) => page.evaluate(`(${fn}).apply(null, ${JSON.stringify(args)})`),
    tap: (/** @type {number} */ x, /** @type {number} */ y) => page.touchscreen.tap(x, y - top),
    // настоящий телефон снимает экран своей командой, здесь его играет Chromium. После тяжёлой проверки зрения (WebGL без видеокарты) он
    // иногда отвечает «Unable to capture»: кадра ещё нет. Это его ответ, а не то, что проверяем: ждём кадр и снимаем снова, не больше трёх раз
    shot: async () => {
      await onShot?.();
      for (let n = 1; ; n++) {
        try { png = await page.screenshot(); return; } catch (e) { if (n === 3 || !/Unable to capture screenshot/.test(String(e))) throw e; }
        await page.evaluate(() => new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); }));
      }
    },
    pixels: async () => { const i = await decode(png), line = i.width * 4; return { ...i, data: Buffer.concat([Buffer.alloc(line * top), i.data, Buffer.alloc(line * top)]), height: i.height + top * 2 }; },
    logs: async () => [],
  };
  const steps = makeSteps(phone, { base: server.appUrl, dir: '/tmp', log: () => {}, net: async () => {} });
  return { page, steps, close: () => ctx.close(), before: (/** @type {() => Promise<any>} */ f) => { onShot = f; } };
}

test('команды: слова, кавычки, точки, телефоны', () => {
  assert.deepEqual(words('tap "Меня ранили" 2'), ['tap', 'Меня ранили', '2']);
  assert.deepEqual(words('tap «Бросить»'), ['tap', 'Бросить']);
  assert.deepEqual(point('120,300.5'), [120, 300.5]);
  assert.equal(point('Бой'), null);
  assert.deepEqual(pickDevices('main'), ['iphone', 'android']);
  assert.deepEqual(pickDevices('all'), Object.keys(DEVICES));
  assert.throws(() => pickDevices('нокия'), /Нет такого телефона/);
});

test('палец: попал, промолчала, закрыта, прицел', async () => {
  const f = await fake();
  await f.page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>button{position:absolute;left:20px;width:200px;height:48px}</style>
    <button id="ok" style="top:20px" onclick="this.textContent='Готово'">Бросить</button>
    <button id="mute" style="top:100px" ontouchend="event.preventDefault()">Молчу</button>
    <button id="under" style="top:180px">Спрятана</button><div style="position:absolute;left:0;top:170px;width:390px;height:80px;background:#ccc"></div>
    <button style="top:300px;left:300px">За краем</button>`);
  await f.page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<button id="mid" style="top:300px;left:100px;height:100px" onclick="this.remove()">Середина</button>'); });
  assert.match(await f.steps.calibrate(), /0,50/);
  assert.equal(await f.page.locator('#mid').count(), 1, 'прицел не должен ничего нажимать в самом приложении');
  assert.match(await f.steps.one('tap Бросить'), /палец на button#ok.*нажалось.*экран ответил/);
  await f.page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:560px">Попали или нет?</p>');
    setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<button style="top:600px" id="hit">Попал</button>'), 1200);
  });
  assert.match(await f.steps.one('tap Попал'), /ждал кнопку.*button#hit/, 'ждёт кнопку, а не жмёт на похожее слово в тексте');
  assert.match(await f.steps.one('tap Молчу'), /КНОПКА ПРОМОЛЧАЛА.*НИЧЕГО НЕ ИЗМЕНИЛОСЬ/);
  assert.match(await f.steps.one('tap Спрятана'), /закрыт сверху: div/);
  assert.match(await f.steps.one('tap Нету'), /на экране такого нет/);
  const look = await f.steps.one('look');
  assert.match(look, /Готово/);
  assert.doesNotMatch(look, /Спрятана/);
  assert.match(await f.steps.one('audit'), /вылезает за край сбоку: button «За краем»/);
  await f.close();
});

test('палец в настоящем приложении: герой открылся, вкладка нажалась', async () => {
  const f = await fake();
  assert.match(await f.steps.one('hero sorc5'), /: 1\|/);
  assert.match(await f.steps.calibrate(), /начинается на 0,50/);
  const out = await f.steps.one('tap Предметы');
  assert.match(out, /нажалось.*экран ответил/);
  assert.match(await f.steps.one('shot бой'), /снимок 001-бой/);
  assert.equal(await f.steps.one('errors'), 'ошибок нет');
  await f.close();
});

test('зрение: честный телефон проходит, слепой называет, что рисует неверно', async () => {
  const f = await fake(0);
  assert.match(await f.steps.one('eyes'), /зрение: все \d\d способов рисования верны/);
  f.before(() => f.page.evaluate(() => { document.querySelectorAll('canvas').forEach((c) => { c.style.visibility = 'hidden'; }); }));
  const bad = await f.steps.one('eyes');
  assert.match(bad, /НЕВЕРНО рисует/);
  assert.match(bad, /WebGL/);
  assert.doesNotMatch(bad, /картинка/);
  await f.close();
});

test('снимок: кнопка есть на странице, а на экране пусто', async () => {
  const f = await fake(0);
  const put = () => f.page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><button style="margin:40px;font-size:20px">Создать героя</button><button style="font-size:20px">Все герои</button>');
  await put();
  assert.match(await f.steps.one('shot'), /все 2 подписей кнопок на месте/);
  f.before(() => f.page.addStyleTag({ content: 'button:first-of-type{color:transparent;background:#eee;border-color:#eee}' }));
  assert.match(await f.steps.one('shot'), /НЕ ВИДНО: «Создать героя» \(зрение телефона не проверено/);
  await f.close();
});

test('очередь: машину не дали — просим снова, главному айфону ищем запасного', () => {
  const s = (/** @type {number} */ times, instead = {}) => ({ devices: ['iphone'], instead, asked: { iphone: { at: 0, times }, 'iphone-18': { at: 0, times } } });
  const none = { status: 'completed', runner_name: '' }, queued = { status: 'queued', runner_name: null };
  assert.equal(nextMove('iphone', queued, s(1), 60000), 'wait');
  assert.equal(nextMove('iphone', queued, s(1), PATIENCE + 1), 'spare');
  assert.equal(nextMove('iphone', queued, s(1, { iphone: 'iphone-17' }), PATIENCE + 1), 'wait');
  assert.equal(nextMove('iphone-18', queued, s(1), PATIENCE + 1), 'wait', 'без запасного просто ждём');
  assert.equal(nextMove('iphone', none, s(1), 1e6), 'again');
  assert.equal(nextMove('iphone', none, s(3), 1e6), 'dead');
  assert.equal(nextMove('iphone', none, s(2), 20000), 'wait', 'новая просьба ещё не видна в списке работ');
  assert.equal(nextMove('iphone', { status: 'in_progress', runner_name: 'GitHub Actions 1' }, s(1), 1e6), 'wait');
  assert.equal(nextMove('iphone', { status: 'completed', runner_name: 'GitHub Actions 1' }, s(1), 1e6), 'dead');
  for (const d of Object.values(DEVICES)) if (d.spare) assert.ok(DEVICES[d.spare] && !DEVICES[d.spare].spare);
});

test('снимок ждёт, пока экран догонит страницу', async () => {
  const f = await fake(0);
  await f.page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><button style="margin:40px;font-size:20px">Бросить</button>');
  let n = 0;
  // экран отстаёт: первые два снимка ещё без отметки
  f.before(() => f.page.evaluate((late) => { const x = document.getElementById('phone-flag'); if (x) x.style.visibility = late ? 'hidden' : 'visible'; }, n++ < 2));
  assert.match(await f.steps.one('shot'), /все 1 подписей/);
  assert.equal(n, 3);
  assert.equal(await f.page.locator('#phone-flag').count(), 0, 'отметка за собой убирается');
  await f.close();
});

test('до проверки, что сервер героев закрыт, приложение не открывается', async () => {
  const opened = /** @type {string[]} */ ([]);
  const phone = (/** @type {string} */ own, /** @type {string} */ far) => ({
    kind: 'android', size: async () => ({ w: 390, h: 800 }), open: async (/** @type {string} */ u) => { opened.push(u); },
    js: async (/** @type {string} */ fn) => (/__reach;/.test(fn) ? { own, far } : /dataset/.test(fn) ? (opened.at(-1)?.endsWith('eyes.html') ? 'eyes|' : '1|') : /location.href; }$/.test(fn) ? '' : { inset: [] }), shot: async () => {}, logs: async () => [],
  });
  const o = { base: 'http://127.0.0.1:1/app/', dir: '/tmp', log: () => {}, net: async () => {} };
  for (const [own, far] of [['да', 'да'], ['нет', 'нет']]) assert.match(await makeSteps(phone(own, far), o).one('hero sorc5'), /СЕРВЕР ГЕРОЕВ НЕ ЗАКРЫТ/);
  assert.ok(opened.every((u) => u.endsWith('eyes.html')), opened.join());
  await makeSteps(phone('да', 'нет'), o).one('hero sorc5');
  assert.match(opened[opened.length - 1], /sample=sorc5/);
});

test('телефону раздаётся код без адреса настоящего сервера', async () => {
  const host = new URL(SERVER.url).hostname, s = await startServer({ hide: host });
  try {
    const text = await (await fetch(s.appUrl + 'engine/store/cloud.js')).text();
    assert.ok(text.includes('127.0.0.1:9') && !text.includes(host));
  } finally { await s.close(); }
});

test('посадка: цифры посередине плиток; съехавшую называет, а расчёту без снимка не верит', async () => {
  const f = await fake();
  await f.steps.one('open stand/sheet/?tab=char&skin=druid');
  await f.page.waitForTimeout(800);
  const good = await f.steps.one('seat');
  assert.match(good, /всё посередине; сверено со снимком чисел: [1-9]\d*$/, good);
  await f.page.addStyleTag({ content: '.num-t .num-v { position: relative; top: 7px }' });
  assert.match(await f.steps.one('seat'), /МИМО СЕРЕДИНЫ/);
  // экран показывает не то, что посчитала страница
  f.before(() => f.page.addStyleTag({ content: '.sheet { transform: translateY(5px) }' }));
  assert.match(await f.steps.one('seat'), /НЕ СОШЛОСЬ|НЕ СВЕРЕНА/);
  await f.close();
});

test('замок сервера героев: адрес уходит из файлов до сборки, чужое не тронуто', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lock-')), host = new URL(SERVER.url).hostname;
  try {
    for (const d of ['engine', 'tools']) mkdirSync(join(dir, d));
    writeFileSync(join(dir, 'engine/cloud.js'), `export const url = 'https://${host}', live = 'wss://${host}/x';`);
    writeFileSync(join(dir, 'engine/other.js'), 'export const a = 1;');
    writeFileSync(join(dir, 'tools/browser.js'), `// ${host}`);
    assert.deepEqual(cutServer(dir, host), [join(dir, 'engine/cloud.js')]);
    assert.equal(readFileSync(join(dir, 'engine/cloud.js'), 'utf8'), `export const url = 'https://${NOWHERE}', live = 'wss://${NOWHERE}/x';`);
    assert.equal(readFileSync(join(dir, 'engine/other.js'), 'utf8'), 'export const a = 1;');
  } finally { rmSync(dir, { recursive: true }); }
  // вырезать на лету мало: подпись сборки не сойдётся, и приложение не сохранится на телефоне
  const runner = readFileSync(new URL('../../tools/phones/runner.js', import.meta.url), 'utf8');
  assert.match(runner, /cutServer\(app\(''\), host\); await stamp\(\)/);
});
