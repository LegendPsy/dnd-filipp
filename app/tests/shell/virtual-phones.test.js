// Пульт виртуальных телефонов (tools/phones/): разбор команд и «глаза» внутри страницы.
// Сами телефоны живут на машинах GitHub, здесь вместо пальца системы касание Chromium.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { DEVICES, pickDevices } from '../../tools/phones/devices.js';
import { makeSteps, point, words } from '../../tools/phones/steps.js';
import { startServer } from '../../tools/static-server.js';

/** @type {import('playwright').Browser} */ let browser;
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
before(async () => { browser = await chromium.launch(); server = await startServer(); });
after(async () => { await browser.close(); await server.close(); });

/** Телефон понарошку: страница Chromium, начинается на 50 точек ниже края экрана (как под строкой Safari). */
async function fake() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort()); // сервер героев не трогаем
  const page = await ctx.newPage();
  const phone = {
    kind: 'android',
    size: async () => ({ w: 390, h: 800 }),
    open: async (/** @type {string} */ u) => { await page.goto(u); },
    js: (/** @type {string} */ fn, /** @type {any[]} */ ...args) => page.evaluate(`(${fn}).apply(null, ${JSON.stringify(args)})`),
    tap: (/** @type {number} */ x, /** @type {number} */ y) => page.touchscreen.tap(x, y - 50),
    shot: async () => {},
    logs: async () => [],
  };
  const steps = makeSteps(phone, { base: server.appUrl, dir: '/tmp', log: () => {}, net: async () => {} });
  return { page, steps, close: () => ctx.close() };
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
