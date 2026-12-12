// Окно бросков (3D-лоток, Алексей 2026-12-12): бросок листа открывает лоток, кубики с числами ядра в руке,
// палец смахивает горсть (или нажатие — рука бросает сама), кубики ложатся гранью с числом ядра, итог на табличке.
// Лёгшие кубики пальцем не берутся. Нажатие после итога закрывает окно. Ошибок нет на 4 телефонах.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Открыть шторку бросков и бросить Атлетику. @param {import('playwright').Page} page */
async function rollAthletics(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.side-r[data-skill="athletics"]').click();
}

/** Лоток из окна: кубики, их числа и состояние. @param {import('playwright').Page} page */
const trayDice = (page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY?.dice ?? null);

for (const ph of PHONES) {
  test(`окно бросков: ${ph.name} — горсть в руке, смахнул пальцем, грань = ядру, итог, закрылось`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    await rollAthletics(page);
    await page.locator('.tray-layer.is-open').waitFor();
    // ядро уже бросило: число в строке шторки
    const core = Number((await page.locator('.side-out-v').first().innerText()).match(/\d+/)?.[0]);
    // горсть внесена и висит в руке
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
    const held = await trayDice(page);
    assert.equal(held.length, 1, 'один к20');
    assert.equal(held[0].sides, 20);
    // смахнуть пальцем снизу вверх
    const box = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.tray-cv').boundingBox());
    const cx = box.x + box.width / 2;
    await page.mouse.move(cx, box.y + box.height * 0.82);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) {
      await page.mouse.move(cx + i * 4, box.y + box.height * (0.82 - i * 0.07));
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
    const lay = await trayDice(page);
    assert.ok(lay.every((/** @type {any} */ d) => d.state === 'rest'), 'кубики легли');
    assert.ok(lay.every((/** @type {any} */ d) => d.shown === d.value), 'видна грань с числом ядра: ' + JSON.stringify(lay));
    // число ядра на кубике и в строке шторки: к20 + бонус Атлетики
    assert.equal(lay[0].value + Number((await page.locator('.side-r[data-skill="athletics"] .side-r-v').innerText()).replace('−', '-')), core);
    // грань = числу ядра (оно лежит в кубике), итог на табличке тот же, что в строке шторки
    const sum = Number((await page.locator('.tray-sum-v').first().innerText()).trim());
    assert.equal(sum, core, 'итог на табличке = итог ядра');
    const shot = join(OUT_DIR, `tray-${ph.file}.png`);
    await page.screenshot({ path: shot });
    // лёгший кубик пальцем не берётся: тянем его к середине лотка (палец не выходит за лоток,
    // иначе отпускание придётся на табличку над лотком и нажатия не будет)
    const p = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.screenOf(0));
    const before = (await trayDice(page))[0];
    await page.mouse.move(box.x + p[0], box.y + p[1]);
    await page.mouse.down();
    const tx = box.width / 2 + (p[0] < box.width / 2 ? 30 : -30);
    const ty = box.height / 2 + (p[1] < box.height / 2 ? 30 : -30);
    for (let i = 1; i <= 4; i++) await page.mouse.move(box.x + p[0] + ((tx - p[0]) * i) / 4, box.y + p[1] + ((ty - p[1]) * i) / 4);
    await page.mouse.up();
    // это нажатие по лотку закрывает окно
    await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
    const after = (await trayDice(page))[0];
    assert.equal(after.state, 'rest', 'кубик не взят');
    assert.deepEqual([after.x, after.y, after.shown], [before.x, before.y, before.shown], 'кубик лежит, где лёг');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('окно бросков: нажатие без смахивания — рука бросает сама, грань = ядру; следующее открытие — готовый лоток', async () => {
  const ctx = await browser.newContext({ ...PHONES[2].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  await rollAthletics(page);
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  // подкинутый кубик падает с весом: доска вздрагивает, из-под него выдувает светлую пыль (Алексей 2026-12-12)
  await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    w.seen = { z: 0, shake: 0, dust: 0 };
    const f = () => {
      const t = w.APP_TRAY;
      for (const d of t.dice) w.seen.z = Math.max(w.seen.z, d.z);
      w.seen.shake = Math.min(w.seen.shake, t.shake.peak);
      w.seen.dust = Math.max(w.seen.dust, t.shake.dust);
      requestAnimationFrame(f);
    };
    f();
  });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  const seen = await page.evaluate(() => /** @type {any} */ (window).seen);
  assert.ok(seen.z > 80, 'кубик подпрыгнул: ' + JSON.stringify(seen));
  assert.ok(seen.shake < -1, 'доска вздрогнула: ' + JSON.stringify(seen));
  assert.ok(seen.dust > 0, 'из-под кубика выдуло пыль: ' + JSON.stringify(seen));
  // пыль осела и растаяла, доска стоит на месте
  await page.waitForFunction(() => { const s = /** @type {any} */ (window).APP_TRAY.shake; return s.dust === 0 && s.z === 0; }, null, { timeout: 8000 });
  const lay = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice);
  assert.ok(lay.every((/** @type {any} */ d) => d.state === 'rest' && d.shown === d.value), JSON.stringify(lay));
  // окно закрыто нажатием мимо лотка
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
  // закрылось — лоток сброшен сразу, а не при следующем открытии
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.tray-layer')).hidden);
  assert.equal((await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice)).length, 0, 'лоток пуст после закрытия');
  // следующий бросок: лоток открывается готовым, кубик сразу в руке внизу посередине (не в углу, без уборки старых)
  await page.locator('.side-r[data-skill="acrobatics"]').click();
  const next = await page.evaluate(() => {
    const t = /** @type {any} */ (window).APP_TRAY;
    const c = /** @type {HTMLElement} */ (document.querySelector('.tray-cv')).getBoundingClientRect();
    return { dice: t.dice, w: c.width, h: c.height };
  });
  assert.equal(next.dice.length, 1, 'только новый кубик');
  assert.equal(next.dice[0].state, 'hand', 'сразу в руке');
  assert.ok(Math.abs(next.dice[0].x - next.w / 2) < next.w * 0.15, 'посередине: ' + JSON.stringify(next));
  assert.ok(next.dice[0].y > next.h * 0.6 && next.dice[0].y < next.h * 0.85, 'внизу: ' + JSON.stringify(next));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно бросков: горсть урона (8к6, к100, к4) — каждый кубик ложится гранью ядра, рука уносит прежние', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  await rollAthletics(page);
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  for (const set of [
    [6, 6, 6, 6, 6, 6, 6, 6].map((s, i) => ({ sides: s, value: 1 + (i % 6) })),
    [{ sides: 100, value: 37 }, { sides: 4, value: 4 }, { sides: 20, value: 20 }],
  ]) {
    await page.evaluate((dice) => /** @type {any} */ (window).APP_TRAY.hold({ dice }), set);
    await page.waitForFunction(() => {
      const d = /** @type {any} */ (window).APP_TRAY.dice;
      return d.length && d.every((/** @type {any} */ x) => x.state === 'hand');
    }, null, { timeout: 8000 });
    await page.locator('.tray-cv').click({ position: { x: 60, y: 60 } });
    await page.waitForFunction(() => {
      const t = /** @type {any} */ (window).APP_TRAY;
      return !t.busy && t.dice.every((/** @type {any} */ x) => x.state === 'rest');
    }, null, { timeout: 20000 });
    const lay = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice);
    assert.equal(lay.length, set.length + (set.some((d) => d.sides === 100) ? 1 : 0), 'прежние кубики унесены');
    assert.ok(lay.every((/** @type {any} */ d) => d.shown === d.value), JSON.stringify(lay));
  }
  await page.screenshot({ path: join(OUT_DIR, 'tray-many.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: тяжесть удара по виду кубика — к20 трясёт доску и пылит, к6 без тряски и с меньшей пылью, к4 без всего', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/tray3d/?clock=manual&seed=7');
  await page.waitForFunction(() => /** @type {any} */ (window).tray);
  /** @param {number} sides */
  const toss = (sides) => page.evaluate((n) => {
    const t = /** @type {any} */ (window).tray;
    t.clear();
    t.hold({ dice: [{ sides: n, value: 1 }], ready: true });
    t.advance(50);
    const cv = /** @type {HTMLCanvasElement} */ (document.getElementById('tray'));
    const r = cv.getBoundingClientRect();
    const p = t.screenOf(0);
    const ev = (/** @type {string} */ type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 1, bubbles: true, clientX: r.left + p[0], clientY: r.top + p[1] }));
    ev('pointerdown');
    ev('pointerup');
    let z = 0, peak = 0, dust = 0;
    for (let i = 0; i < 400 && (t.busy || i < 10); i++) {
      t.advance(1000 / 60);
      z = Math.max(z, t.dice[0].z);
      peak = Math.min(peak, t.shake.peak);
      dust = Math.max(dust, t.shake.dust);
    }
    return { z, peak, dust, shown: t.dice[0].shown };
  }, sides);
  const d20 = await toss(20);
  assert.ok(d20.z > 80 && d20.peak < -1 && d20.dust > 0, 'к20: ' + JSON.stringify(d20));
  // к6: подпрыгнул, доска не вздрогнула, пыли меньше, чем у к20
  const d6 = await toss(6);
  assert.ok(d6.z > 60 && d6.peak === 0 && d6.dust > 0 && d6.dust < d20.dust && d6.shown === 1, 'к6: ' + JSON.stringify(d6));
  // к4: подпрыгнул, ни дрожи, ни пыли
  const d4 = await toss(4);
  assert.ok(d4.z > 60 && d4.peak === 0 && d4.dust === 0 && d4.shown === 1, 'к4: ' + JSON.stringify(d4));
  assert.deepEqual(errors, []);
  await ctx.close();
});
