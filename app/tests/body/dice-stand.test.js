// Кубики на стенде в браузере (план 4.8, строка B2):
//  — на четырёх телефонах ряд кубиков помещается, бросок без ошибок;
//  — грань = значению ядра: каждый вид кубика, 8к6, преимущество, помеха,
//    переброс (и к100 целиком), бросок кубика пальцем;
//  — бросок из-под пальца: кубик вылетает от нажатой кнопки;
//  — отдача: удар кубика о стол качает панель;
//  — лежащий кубик подпрыгивает от удара по столу, грань та же;
//  — только светлое: вокруг лёгшего кубика не темнеет ни один пиксель;
//  — покой: кубик лёг — ни одного кадра и ни одного изменённого пикселя;
//  — скорость: слабый Android (процессор ×4) с бросками — не больше 5% долгих кадров;
//  — без движения (prefers-reduced-motion): кубик сразу лежит результатом.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { PNG } from '../helpers/png.js';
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

/** Прожить ms виртуального времени. @param {import('playwright').Page} page @param {number} ms */
const advance = (page, ms) => page.evaluate((d) => /** @type {any} */ (window).__stand.clock.advance(d), ms);

/**
 * Прожить время, пока кубики не лягут и мир не уснёт.
 * @param {import('playwright').Page} page
 * @returns {Promise<number>} сколько мс прошло
 */
async function settle(page, max = 9000) {
  for (let t = 0; t <= max; t += 100) {
    await advance(page, 100);
    const done = await page.evaluate(() => {
      const s = /** @type {any} */ (window).__stand;
      return !s.world.awake && !s.dice.busy;
    });
    if (done) return t + 100;
  }
  throw new Error(`кубики не легли за ${max} мс`);
}

/**
 * Что показывают кубики последнего броска и что выдало ядро.
 * @param {import('playwright').Page} page
 */
const readLast = (page) =>
  page.evaluate(() => {
    const { dice, last } = /** @type {any} */ (window).__stand;
    /** @type {{shown: number, want: number, state: string, dim: boolean}[]} */
    const out = [];
    last.dice.forEach((/** @type {any} */ d, /** @type {number} */ i) => {
      if (d.pair && d.shape.id === 'd10u') return;
      let want = last.values[i];
      if (d.pair) {
        const v = (last.values[i] - 1) * 10 + (last.values[i + 1] - 1);
        want = v === 0 ? 100 : v;
      }
      out.push({ shown: dice.read(d), want, state: d.state, dim: d.dim });
    });
    return out;
  });

/**
 * Грань каждого кубика = значение ядра, все лежат.
 * @param {import('playwright').Page} page @param {string} what
 */
async function assertHonest(page, what) {
  const r = await readLast(page);
  assert.ok(r.length > 0, `${what}: кубиков нет`);
  for (const d of r) {
    assert.equal(d.state, 'rest', `${what}: кубик не лёг`);
    assert.equal(d.shown, d.want, `${what}: ядро выдало ${d.want}, а кубик показывает ${d.shown}`);
  }
  return r;
}

/** Сдвиг тела из его transform, px. @param {import('playwright').Page} page @param {string} name */
const shiftOf = (page, name) =>
  page.evaluate((n) => {
    const el = /** @type {HTMLElement} */ (document.querySelector(`[data-name="${n}"]`));
    const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(el.style.transform);
    return m ? Math.hypot(Number(m[1]), Number(m[2])) : 0;
  }, name);

/** Сколько тел сейчас с transform. @param {import('playwright').Page} page */
const moved = (page) => page.evaluate(() => [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length);

/**
 * Где лежат кубики на экране: середина холста и радиус кубика, css px.
 * @param {import('playwright').Page} page
 */
const diceOnScreen = (page) =>
  page.evaluate(() => {
    const { dice } = /** @type {any} */ (window).__stand;
    return dice.dice
      .filter((/** @type {any} */ d) => d.el)
      .map((/** @type {any} */ d) => {
        const r = d.el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: d.r, z: d.z, zRest: d.zRest, state: d.state, opacity: d.opacity };
      });
  });

for (const phone of PHONES) {
  test(`${phone.name}: ряд кубиков помещается, к20 и 8к6 ложатся гранью ядра, кубики на столе`, async () => {
    const context = await browser.newContext(phone.options);
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(standUrl + '?clock=virtual&seed=4');
    assert.equal(await waitReady(page), '1');
    const l = await page.evaluate(() => {
      const el = document.scrollingElement || document.documentElement;
      const btns = [...document.querySelectorAll('.die-btn, #adv, #dis, #reroll')].map((b) => {
        const r = b.getBoundingClientRect();
        return { inside: r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, fits: b.scrollWidth <= b.clientWidth + 1, h: r.height, text: b.textContent };
      });
      return { scrollH: el.scrollHeight, h: innerHeight, scrollW: el.scrollWidth, w: innerWidth, btns };
    });
    assert.ok(l.scrollH <= l.h && l.scrollW <= l.w, 'появилась прокрутка');
    assert.equal(l.btns.length, 11, 'не все кнопки кубиков на месте');
    for (const b of l.btns) {
      assert.ok(b.inside, `кнопка «${b.text}» вылезла за экран`);
      assert.ok(b.fits, `надпись «${b.text}» не помещается в кнопку`);
      assert.ok(b.h >= 34, `кнопка «${b.text}» ниже 34 px — пальцем не попасть`);
    }
    for (const sel of ['[data-roll="20"]', '[data-roll="6x8"]']) {
      await page.click(sel);
      await settle(page);
      await assertHonest(page, `${phone.name} ${sel}`);
      const board = await page.locator('.board').boundingBox();
      assert.ok(board);
      for (const d of await diceOnScreen(page)) {
        if (d.state === 'gone') continue;
        assert.ok(d.x > board.x && d.x < board.x + board.width && d.y > board.y && d.y < board.y + board.height, 'кубик лёг мимо стола');
      }
    }
    await page.screenshot({ path: join(OUT_DIR, `dice-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await context.close();
  });
}

test('грань = значению ядра: все кубики, 8к6, преимущество, помеха, переброс, бросок пальцем', async () => {
  const context = await browser.newContext({ ...iphone().options, hasTouch: false, isMobile: false });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=12');
  await waitReady(page);

  for (const roll of ['4', '6', '8', '10', '12', '20', '100', '6x8']) {
    for (let k = 0; k < 2; k++) {
      await page.click(`[data-roll="${roll}"]`);
      await settle(page);
      const r = await assertHonest(page, `к${roll}`);
      assert.equal(r.length, roll === '6x8' ? 8 : 1);
    }
  }
  const status = async () => (await page.textContent('#status')) ?? '';

  // преимущество и помеха: два к20, лишний угасает, но видно, что на нём
  for (const [sel, pick] of /** @type {const} */ ([
    ['#adv', Math.max],
    ['#dis', Math.min],
  ])) {
    await page.click(sel);
    await settle(page);
    const r = await assertHonest(page, sel);
    assert.equal(r.length, 2);
    const keep = pick(r[0].shown, r[1].shown);
    const kept = r.filter((d) => !d.dim);
    assert.equal(kept.length, 1, `${sel}: должен угаснуть ровно один кубик`);
    assert.equal(kept[0].shown, keep, `${sel}: угас не тот кубик`);
    assert.match(await status(), new RegExp(`→ ${keep}`));
  }

  // переброс: самый слабый кубик поднимается и бросается снова; к100 — целиком
  for (const roll of ['20', '6x8', '100']) {
    await page.click(`[data-roll="${roll}"]`);
    await settle(page);
    for (let k = 0; k < 3; k++) {
      await page.click('#reroll');
      // подъём: кубик поднялся над столом
      await advance(page, 120);
      const up = (await diceOnScreen(page)).some((d) => d.state === 'lift' || d.z > d.zRest + 10);
      assert.ok(up, `переброс ${roll}: кубик не поднялся`);
      await settle(page);
      await assertHonest(page, `переброс ${roll}`);
      assert.match(await status(), /Переброс: \d+ → \d+/);
    }
  }

  // бросок пальцем: взять лежащий кубик, протащить и отпустить с размаху
  await page.click('[data-roll="12"]');
  await settle(page);
  for (let k = 0; k < 4; k++) {
    const [d] = (await diceOnScreen(page)).filter((x) => x.state === 'rest');
    assert.ok(d, 'нет лежащего кубика');
    await page.mouse.move(d.x, d.y);
    await page.mouse.down();
    await advance(page, 50);
    const inHand = await page.evaluate(() => /** @type {any} */ (window).__stand.dice.dice.some((/** @type {any} */ x) => x.state === 'hand'));
    assert.ok(inHand, 'кубик не взялся пальцем');
    for (let i = 1; i <= 4; i++) {
      await page.mouse.move(d.x + i * 12, d.y - i * 22);
      await advance(page, 16);
    }
    await page.mouse.up();
    await settle(page);
    await assertHonest(page, 'бросок пальцем');
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('из-под пальца и отдача: кубик вылетает от нажатой кнопки, удар о стол качает панель', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=21');
  await waitReady(page);
  for (const roll of ['4', '100']) {
    const btn = await page.locator(`[data-roll="${roll}"]`).boundingBox();
    assert.ok(btn);
    await page.click(`[data-roll="${roll}"]`);
    // полёт считается кусками настоящего времени (tray.js, SLICE): на занятой машине расчёт не всегда успевает в первый
    // кадр, и кубик честно ждёт в точке вылета. Поэтому идём по кадру до самого вылета и смотрим именно его первый кадр
    let ds = [];
    for (let i = 0; i < 60 && !ds.length; i++) {
      await advance(page, 17);
      ds = (await diceOnScreen(page)).filter((d) => d.state === 'fly');
    }
    assert.ok(ds.length > 0, 'кубик не полетел');
    const near = ds.some((d) => Math.abs(d.x - (btn.x + btn.width / 2)) < d.r * 2.5);
    assert.ok(near, `к${roll}: кубик вылетел не от кнопки`);
    let maxPanel = 0;
    for (let t = 0; t < 1500; t += 1000 / 60) {
      await advance(page, 1000 / 60);
      maxPanel = Math.max(maxPanel, await shiftOf(page, 'panel'));
    }
    assert.ok(maxPanel >= 1, `удар кубика о стол не качнул панель (${maxPanel.toFixed(2)} px)`);
    await settle(page);
    assert.equal(await moved(page), 0, 'после броска не всё вернулось на место');
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('лежащий кубик подпрыгивает от удара по столу, грань та же', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=8');
  await waitReady(page);
  await page.click('[data-roll="20"]');
  await settle(page);
  const before = await assertHonest(page, 'к20');
  for (let k = 0; k < 6; k++) {
    const [d] = await diceOnScreen(page);
    // удар по столу рядом с кубиком (не по самому кубику: его бы взяли)
    await page.evaluate(
      ({ x, y }) => {
        const s = /** @type {any} */ (window).__stand;
        const p = s.scene.toLocal(x, y);
        s.scene.hit({ x: p.x, y: p.y, power: 5 });
      },
      { x: d.x + d.r * 2.2, y: d.y },
    );
    let maxUp = 0;
    for (let t = 0; t < 300; t += 1000 / 60) {
      await advance(page, 1000 / 60);
      for (const x of await diceOnScreen(page)) maxUp = Math.max(maxUp, x.z - x.zRest);
    }
    assert.ok(maxUp > 1, `кубик не подпрыгнул от удара (${maxUp.toFixed(2)} px)`);
    await settle(page);
    const after = await assertHonest(page, 'после удара по столу');
    assert.equal(after[0].shown, before[0].shown, 'от удара по столу кубик сменил грань');
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('только светлое: вокруг лёгших кубиков не изменился ни один пиксель, в полёте ничего не рисуется вокруг кубика', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=17');
  await waitReady(page);
  const scene = page.locator('#scene');
  const box = await scene.boundingBox();
  assert.ok(box);
  const dpr = iphone().options.deviceScaleFactor ?? 1;
  const before = PNG.read(await scene.screenshot());

  for (const roll of ['20', '6x8', '100', '4']) {
    await page.click(`[data-roll="${roll}"]`);
    // в полёте: на холсте кубика нет ничего дальше его углов (ни тени, ни пятна)
    for (let t = 0; t < 1200; t += 150) {
      await advance(page, 150);
      const far = await page.evaluate(() => {
        const { dice } = /** @type {any} */ (window).__stand;
        let worst = 0;
        for (const d of dice.dice) {
          if (!d.ctx || d.state === 'wait') continue;
          const c = d.el;
          const img = d.ctx.getImageData(0, 0, c.width, c.height).data;
          const k = c.width / d.box;
          const sc = Math.min(1.45, 1 + Math.max(0, d.z - d.zRest) / 320);
          // дальше угла кубика: радиус · масштаб · √(1 + наклон²) и толщина ребра
          const lim = (d.r * sc * 1.06 + 2) * k;
          for (let y = 0; y < c.height; y += 2) {
            for (let x = 0; x < c.width; x += 2) {
              if (img[(y * c.width + x) * 4 + 3] > 6) worst = Math.max(worst, Math.hypot(x - c.width / 2, y - c.height / 2) / lim);
            }
          }
        }
        return worst;
      });
      assert.ok(far <= 1, `вокруг кубика что-то нарисовано (дальше углов в ${far.toFixed(2)} раза)`);
    }
    await settle(page);
    // лёг: сцена совпадает с исходной везде, кроме самих кубиков
    const shot = PNG.read(await scene.screenshot());
    const ds = (await diceOnScreen(page)).filter((d) => d.state !== 'gone');
    let bad = 0;
    for (let y = 0; y < shot.h; y++) {
      for (let x = 0; x < shot.w; x++) {
        const i = (y * shot.w + x) * 4;
        if (shot.px[i] === before.px[i] && shot.px[i + 1] === before.px[i + 1] && shot.px[i + 2] === before.px[i + 2]) continue;
        const cx = box.x + x / dpr;
        const cy = box.y + y / dpr;
        const inDie = ds.some((d) => Math.hypot(cx - d.x, cy - d.y) <= d.r * 1.06 + 2);
        if (!inDie) bad++;
      }
    }
    assert.equal(bad, 0, `после броска ${roll} изменились пиксели вне кубиков: ${bad}`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('покой: кубик лёг — 3 секунды ни одного кадра и ни одного изменённого пикселя', async () => {
  const context = await browser.newContext(iphone().options);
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
  await page.click('[data-roll="6x8"]');
  await page.waitForFunction(() => {
    const s = /** @type {any} */ (window).__stand;
    return s.last && s.last.dice.every((/** @type {any} */ d) => d.state === 'rest') && !s.world.awake;
  }, null, { timeout: 12000 });
  await page.waitForTimeout(100);
  const shotA = await page.screenshot();
  const rafA = await page.evaluate(() => /** @type {any} */ (window).__raf);
  await page.waitForTimeout(3000);
  const rafB = await page.evaluate(() => /** @type {any} */ (window).__raf);
  const shotB = await page.screenshot();
  assert.equal(rafB - rafA, 0, `кубики легли, а страница просила кадры ${rafB - rafA} раз`);
  assert.ok(shotA.equals(shotB), 'кубики легли, а пиксели меняются');
  assert.match((await page.textContent('#status')) ?? '', /8к6: \d+ \(/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('скорость: слабый Android (процессор ×4), броски кубиков — не больше 5% кадров дольше 20 мс', async () => {
  const phone = PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];
  const context = await browser.newContext(phone.options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?seed=6');
  await waitReady(page);
  await page.waitForTimeout(300);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  const res = await page.evaluate(async () => {
    const { world } = /** @type {any} */ (window).__stand;
    /** @type {number[]} */
    const gaps = [];
    let last = -1;
    world.on('wake', () => (last = -1));
    world.on('frame', () => {
      const now = performance.now();
      if (last >= 0) gaps.push(now - last);
      last = now;
    });
    /** @param {string} sel */
    const press = (sel) => /** @type {HTMLElement} */ (document.querySelector(sel)).click();
    /** @param {number} ms */
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    press('[data-roll="20"]');
    await wait(1400);
    press('[data-roll="6x8"]');
    await wait(2200);
    press('#reroll');
    await wait(1400);
    press('#adv');
    await wait(1400);
    press('[data-roll="100"]');
    await wait(2500);
    return { gaps, awake: world.awake };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const slow = res.gaps.filter((g) => g > 20).length;
  const share = slow / Math.max(1, res.gaps.length);
  const msg = `кадров ${res.gaps.length}, дольше 20 мс: ${slow} (${(share * 100).toFixed(1)}%)`;
  console.log('кубики при процессоре ×4:', msg);
  assert.ok(res.gaps.length > 150, `слишком мало кадров: ${msg}`);
  assert.ok(share <= 0.05, msg);
  assert.deepEqual(errors, []);
  await context.close();
});

test('без движения (prefers-reduced-motion): кубик сразу лежит гранью ядра, ничего не качается', async () => {
  const context = await browser.newContext({ ...iphone().options, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual');
  await waitReady(page);
  for (const roll of ['20', '100', '6x8']) {
    await page.click(`[data-roll="${roll}"]`);
    await advance(page, 20);
    await assertHonest(page, `без движения к${roll}`);
    for (let i = 0; i < 5; i++) {
      await advance(page, 40);
      assert.equal(await moved(page), 0, 'при выключенной анимации тело сдвинулось');
    }
  }
  await page.click('#reroll');
  await advance(page, 20);
  await assertHonest(page, 'без движения переброс');
  assert.deepEqual(errors, []);
  await context.close();
});
