// Стенд живой панели в браузере (план 4.8):
//  — открывается на четырёх телефонах без прокрутки и ошибок, три раза подряд;
//  — палец: нажатие = удар, свайп = толчок, удержание = притяжение;
//  — отдача: панель ≥ 2 px к 80 мс, к 700 мс всё ровно на месте (снимок совпадает попиксельно);
//  — покой: 3 секунды без действия — ни одного кадра и ни одного изменённого пикселя;
//  — скорость: слабый Android (процессор ×4) — не больше 5% кадров дольше 20 мс;
//  — без движения (prefers-reduced-motion): ничего не двигается.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let standUrl;

before(async () => {
  server = await startServer();
  browser = await launch();
  standUrl = server.appUrl + 'stand/';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const iphone = () => PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

/**
 * Сдвиг тела из его transform (translate3d), px.
 * @param {import('playwright').Page} page
 * @param {string} name
 */
const shiftOf = (page, name) =>
  page.evaluate((n) => {
    const el = /** @type {HTMLElement} */ (document.querySelector(`[data-name="${n}"]`));
    const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(el.style.transform);
    return m ? Math.hypot(Number(m[1]), Number(m[2])) : 0;
  }, name);

/** Сколько тел сейчас с transform. @param {import('playwright').Page} page */
const moved = (page) => page.evaluate(() => [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length);

/** Прожить ms виртуального времени. @param {import('playwright').Page} page @param {number} ms */
const advance = (page, ms) => page.evaluate((d) => /** @type {any} */ (window).__stand.clock.advance(d), ms);

/** Снимок только сцены (строка состояния пульта меняется, это нормально). @param {import('playwright').Page} page */
const sceneShot = (page) => page.locator('#scene').screenshot();

/** Середина элемента на экране. @param {import('playwright').Page} page @param {string} sel */
async function centerOf(page, sel) {
  const box = await page.locator(sel).boundingBox();
  assert.ok(box, `нет ${sel}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

for (const phone of PHONES) {
  test(`${phone.name}: стенд открывается без прокрутки и ошибок, три раза подряд`, async () => {
    const context = await browser.newContext(phone.options);
    const page = await context.newPage();
    const errors = watchErrors(page);
    for (let i = 1; i <= 3; i++) {
      if (i === 1) await page.goto(standUrl);
      else await page.reload();
      assert.equal(await waitReady(page), '1', `открытие ${i}: стенд не показан`);
      const l = await page.evaluate(() => {
        const el = document.scrollingElement || document.documentElement;
        const deck = document.querySelector('.deck')?.getBoundingClientRect();
        const bodies = [...document.querySelectorAll('[data-body]')].map((e) => e.getBoundingClientRect());
        return {
          scrollH: el.scrollHeight,
          scrollW: el.scrollWidth,
          h: innerHeight,
          w: innerWidth,
          deckInside: !!deck && deck.bottom <= innerHeight + 0.5,
          bodiesInside: bodies.every((r) => r.top >= -0.5 && r.left >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5),
          count: bodies.length,
          tabsFit: [...document.querySelectorAll('.mode')].every((e) => e.scrollWidth <= e.clientWidth + 1),
        };
      });
      // вкладка «Виды урона»: 13 кнопок и «Все» на месте кубиков, без прокрутки
      await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
      const k = await page.evaluate(() => {
        const el = document.scrollingElement || document.documentElement;
        const btns = [...document.querySelectorAll('.kind')].map((e) => e.getBoundingClientRect());
        return {
          n: btns.length,
          scrollH: el.scrollHeight,
          inside: btns.every((r) => r.top >= -0.5 && r.left >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5),
          big: btns.every((r) => r.width >= 36 && r.height >= 34),
          apart: btns.every((a, i) => btns.every((b, j) => i === j || a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5)),
        };
      });
      await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dice'));
      assert.equal(k.n, 14, 'на вкладке не 13 видов и «Все»');
      assert.ok(k.scrollH <= l.h, `вкладка «Виды урона»: прокрутка по высоте (${k.scrollH} > ${l.h})`);
      assert.ok(k.inside, 'кнопка вида урона вылезла за экран');
      assert.ok(k.big, 'кнопка вида урона меньше пальца');
      assert.ok(k.apart, 'кнопки видов урона налезают друг на друга');
      assert.ok(l.scrollH <= l.h, `открытие ${i}: прокрутка по высоте (${l.scrollH} > ${l.h})`);
      assert.ok(l.scrollW <= l.w, `открытие ${i}: прокрутка вбок`);
      assert.ok(l.deckInside, 'пульт вылез за экран');
      assert.ok(l.bodiesInside, 'тело вылезло за экран');
      assert.ok(l.tabsFit, 'надпись вкладки не помещается');
      // + 12 плиток дна лотка (вкладка «В лотке», спрятаны до неё)
      assert.equal(l.count, 1 + 1 + 1 + 1 + 6 + 7 + 4 + 12, 'не все тела на месте');
    }
    await page.screenshot({ path: join(OUT_DIR, `stand-${phone.file}.png`) });
    assert.deepEqual(errors, [], 'ошибки на странице');
    await context.close();
  });
}

test('отдача: нажатие на карточку — панель ≥ 2 px к 80 мс, к 700 мс всё ровно на месте до пикселя', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  const before = await sceneShot(page);

  const c = await centerOf(page, '[data-name="wis"]');
  await page.touchscreen.tap(c.x + c.box.width * 0.25, c.y - c.box.height * 0.2);
  let maxPanel = 0;
  for (let t = 0; t < 80; t += 1000 / 60) {
    await advance(page, 1000 / 60);
    maxPanel = Math.max(maxPanel, await shiftOf(page, 'panel'));
  }
  assert.ok(maxPanel >= 2, `панель сдвинулась только на ${maxPanel.toFixed(2)} px`);
  assert.ok((await moved(page)) > 10, 'волна не дошла до соседей');

  await advance(page, 700 - 80);
  assert.equal(await moved(page), 0, 'к 700 мс не все тела вернулись на место');
  const after = await sceneShot(page);
  assert.ok(before.equals(after), 'после удара сцена не совпала попиксельно с исходной');
  assert.match((await page.textContent('#status')) ?? '', /Встало на место/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('палец: свайп толкает по направлению, удержание тянет к пальцу, отпустил — всё на месте', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=9');
  await waitReady(page);
  const before = await sceneShot(page);

  // свайп вправо по верхнему ряду
  const a = await centerOf(page, '[data-name="str"]');
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 60, a.y, { steps: 3 });
  await page.mouse.move(a.x + 140, a.y, { steps: 3 });
  await page.mouse.up();
  await advance(page, 120);
  const dx = await page.evaluate(() => {
    const el = /** @type {HTMLElement} */ (document.querySelector('[data-name="dex"]'));
    const m = /translate3d\(([-\d.]+)px/.exec(el.style.transform);
    return m ? Number(m[1]) : 0;
  });
  assert.ok(dx > 0.5, `после свайпа вправо карточка соседа не поехала вправо (${dx})`);
  await advance(page, 1000);
  assert.equal(await moved(page), 0, 'после свайпа не всё вернулось');

  // удержание у правого края: карточки тянутся вправо, пока палец держит
  const h = await centerOf(page, '[data-name="cha"]');
  await page.mouse.move(h.x + h.box.width / 2 - 4, h.y);
  await page.mouse.down();
  await page.waitForTimeout(450); // удержание считается настоящим временем
  await advance(page, 400);
  const pulled = await page.evaluate(() => {
    const el = /** @type {HTMLElement} */ (document.querySelector('[data-name="wis"]'));
    const m = /translate3d\(([-\d.]+)px/.exec(el.style.transform);
    return m ? Number(m[1]) : 0;
  });
  assert.ok(pulled > 0.5, `соседняя карточка не потянулась к пальцу (${pulled})`);
  await page.mouse.up();
  await advance(page, 1200);
  assert.equal(await moved(page), 0, 'после удержания не всё вернулось');
  assert.ok(before.equals(await sceneShot(page)), 'после свайпа и удержания сцена не совпала с исходной');
  assert.deepEqual(errors, []);
  await context.close();
});

test('покой: 3 секунды без действия — ни одного кадра и ни одного изменённого пикселя', async () => {
  const context = await browser.newContext(iphone().options);
  // считаем все просьбы о кадре на странице
  await context.addInitScript(() => {
    const w = /** @type {any} */ (window);
    w.__raf = 0;
    const orig = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      w.__raf++;
      return orig(cb);
    };
  });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl);
  await waitReady(page);
  await page.waitForTimeout(300);

  // сначала ударить по-настоящему и дождаться, пока мир уснёт
  const c = await centerOf(page, '[data-name="int"]');
  await page.touchscreen.tap(c.x, c.y);
  await page.waitForFunction(() => !(/** @type {any} */ (window).__stand.world.awake), null, { timeout: 3000 });
  await page.waitForTimeout(100);

  const shotA = await page.screenshot();
  const rafA = await page.evaluate(() => /** @type {any} */ (window).__raf);
  await page.waitForTimeout(3000);
  const rafB = await page.evaluate(() => /** @type {any} */ (window).__raf);
  const shotB = await page.screenshot();
  assert.equal(rafB - rafA, 0, `в покое страница просила кадры ${rafB - rafA} раз`);
  assert.ok(shotA.equals(shotB), 'в покое изменились пиксели');
  assert.equal(await moved(page), 0);
  assert.deepEqual(errors, []);
  await context.close();
});

test('скорость: слабый Android (процессор ×4) — не больше 5% кадров дольше 20 мс', async () => {
  const phone = PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];
  const context = await browser.newContext(phone.options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?seed=3');
  await waitReady(page);
  await page.waitForTimeout(300);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  // 4 секунды подряд: удары, толчки, встряски каждые 0,3 с — мир не успевает уснуть
  const res = await page.evaluate(async () => {
    const { scene, world } = /** @type {any} */ (window).__stand;
    /** @type {number[]} */
    const gaps = [];
    /** @type {number[]} */
    const work = [];
    let last = -1;
    world.on('wake', () => (last = -1));
    world.on('frame', () => {
      const now = performance.now();
      if (last >= 0) gaps.push(now - last);
      last = now;
    });
    const F = world.frame;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const t0 = performance.now();
    let i = 0;
    while (performance.now() - t0 < 4000) {
      const kind = i++ % 4;
      const x = rnd() * F.w;
      const y = rnd() * F.h;
      if (kind === 0 || kind === 2) scene.hit({ x, y, power: 3 + 2 * rnd() });
      if (kind === 1) scene.push({ x, y, dir: { x: rnd() - 0.5, y: rnd() - 0.5 }, power: 4 });
      if (kind === 3) scene.quake({ power: 4 });
      await new Promise((r) => setTimeout(r, 300));
      work.push(world.stats.maxWork);
    }
    await new Promise((r) => setTimeout(r, 1200));
    return { gaps, maxWork: Math.max(...work), awake: world.awake };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  const slow = res.gaps.filter((g) => g > 20).length;
  const share = slow / Math.max(1, res.gaps.length);
  const msg = `кадров ${res.gaps.length}, дольше 20 мс: ${slow} (${(share * 100).toFixed(1)}%), работа мира за кадр до ${res.maxWork.toFixed(1)} мс`;
  console.log('скорость при процессоре ×4:', msg);
  assert.ok(res.gaps.length > 150, `слишком мало кадров: ${msg}`);
  assert.ok(share <= 0.05, msg);
  assert.equal(res.awake, false, 'после бури мир не уснул');
  assert.deepEqual(errors, []);
  await context.close();
});

test('без движения (prefers-reduced-motion): удар не двигает ни одно тело', async () => {
  const context = await browser.newContext({ ...iphone().options, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(standUrl + '?clock=virtual');
  await waitReady(page);
  const c = await centerOf(page, '[data-name="con"]');
  await page.touchscreen.tap(c.x, c.y);
  for (let i = 0; i < 10; i++) {
    await advance(page, 20);
    assert.equal(await moved(page), 0, 'при выключенной анимации тело сдвинулось');
  }
  await context.close();
});
