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
    // ядро уже бросило: число в строке шторки (пока кубик в лотке, оно спрятано — берём текст, а не видимое)
    const core = Number((await page.locator('.side-out-v').first().textContent())?.match(/\d+/)?.[0]);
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
    // итог виден, рука раскладывает кубики к их строкам: ждём, пока все лягут на места
    await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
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
  // итог виден, рука раскладывает кубики к их строкам: ждём, пока все лягут на места
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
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

test('лоток: каждый кубик ложится слева от своей строки итога (4 атаки, урон 4к6); строка не ломается по словам', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  const A = (/** @type {number} */ v) => ({ t: 'roll', kind: 'attack', total: v + 7, mod: 7, dice: [{ d: 20, v }] });
  const D = (/** @type {number[]} */ vs) => ({ t: 'roll', kind: 'dmg', total: vs.reduce((a, b) => a + b, 0), mod: 0, dice: vs.map((v) => ({ d: 6, v })) });
  for (const events of [[A(20), A(12), A(12), A(10)], [D([1, 1, 4, 2]), D([1, 1]), D([2, 4]), D([6, 6, 5, 4, 3, 2, 1, 6])]]) {
    await page.evaluate((ev) => /** @type {any} */ (window).APP_TRAY_WIN.show(ev), events);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
    await page.locator('.tray-cv').click();
    await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
    const got = await page.evaluate(() => {
      const t = /** @type {any} */ (window).APP_TRAY;
      const cv = /** @type {HTMLElement} */ (document.querySelector('.tray-cv')).getBoundingClientRect();
      const rows = [...document.querySelectorAll('.tray-sum-r')].map((r) => {
        const b = r.getBoundingClientRect();
        const v = /** @type {HTMLElement} */ (r.querySelector('.tray-sum-v')).getBoundingClientRect();
        return { x: b.left - cv.left, y0: b.top - cv.top, y1: b.bottom - cv.top, vh: v.height, right: b.right - cv.left };
      });
      return { rows, dice: t.dice.map((/** @type {any} */ d, /** @type {number} */ i) => ({ ...d, s: t.screenOf(i) })), w: cv.width };
    });
    let k = 0;
    events.forEach((e, i) => {
      const row = got.rows[i];
      for (let n = 0; n < e.dice.length; n++, k++) {
        const d = got.dice[k];
        assert.equal(d.shown, d.value, 'грань та же: ' + JSON.stringify(d));
        assert.ok(d.s[0] < row.x, `кубик ${k} слева от строки ${i}: ${JSON.stringify([d.s, row])}`);
        assert.ok(d.s[0] > row.x - got.w * 0.6, `кубик ${k} рядом со строкой ${i}`);
      }
      // строки одной высоты по рядам кубиков; число и подпись не уходят за борт
      assert.ok(row.right <= got.w, 'строка в лотке: ' + JSON.stringify(row));
    });
    // кубики одной строки стоят между её соседками по высоте
    k = 0;
    events.forEach((e, i) => {
      const ys = got.dice.slice(k, k + e.dice.length).map((/** @type {any} */ d) => d.s[1]);
      k += e.dice.length;
      const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
      const rc = (got.rows[i].y0 + got.rows[i].y1) / 2;
      assert.ok(Math.abs(mid - rc) < 30, `кубики строки ${i} на её высоте: ${mid} / ${rc}`);
    });
    // подпись «к20: 20 + 7» одной строкой
    const lines = await page.evaluate(() => [...document.querySelectorAll('.tray-sum-d')].map((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '16'))));
    assert.ok(lines.slice(0, 3).every((n) => n <= 1), 'подпись не ломается: ' + lines);
    await page.screenshot({ path: join(OUT_DIR, `tray-rows-${events.length}-${k}.png`) });
    await page.mouse.click(5, 5);
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.tray-layer')).hidden);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: горсть, прижатая пальцем к борту, сбивается кучкой — кубики не входят друг в друга', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  const vs = [1, 2, 3, 4, 5, 6, 1, 2, 3, 4];
  await page.evaluate((v) => /** @type {any} */ (window).APP_TRAY_WIN.show([{ t: 'roll', kind: 'dmg', total: 31, mod: 0, dice: v.map((x) => ({ d: 6, v: x })) }]), vs);
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  const box = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.tray-cv').boundingBox());
  const sx = box.x + box.width / 2;
  const sy = box.y + box.height * 0.74;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  let worst = Infinity;
  for (let i = 1; i <= 30; i++) {
    await page.mouse.move(sx - i * 12, sy + i * 6);
    await page.waitForTimeout(30);
    const gap = await page.evaluate(() => {
      const d = /** @type {any} */ (window).APP_TRAY.dice;
      let m = Infinity;
      for (let a = 0; a < d.length; a++) for (let b = a + 1; b < d.length; b++) m = Math.min(m, Math.hypot(d[a].x - d[b].x, d[a].y - d[b].y));
      return m;
    });
    worst = Math.min(worst, gap);
  }
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'tray-pile.png') });
  await page.mouse.up();
  // к6 здесь ≈ 25 px мира в радиусе: центры ближе 20 px — кубики вошли друг в друга (так было до правки)
  assert.ok(worst > 20, 'кубики не вошли друг в друга: ближе всего ' + worst.toFixed(1));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: кубик, унесённый к строке итога, лотка не касается — ни дрожи доски, ни пыли (все виды и горсть)', async () => {
  // Алексей 2026-12-14: «после перемещения он как будто бы снова ударяется о лоток, и снова тряска… это всё уже в воздухе»
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/tray3d/?clock=manual&seed=11');
  await page.waitForFunction(() => /** @type {any} */ (window).tray);
  const sets = [[20], [20, 20], [20, 12, 10, 8, 6, 4, 100]];
  for (const set of sets) {
    const res = await page.evaluate(async (sides) => {
      const t = /** @type {any} */ (window).tray;
      t.clear();
      let got = /** @type {any[]|null} */ (null);
      t.throw({ dice: sides.map((n, i) => ({ sides: n, value: 1 + ((i * 3 + 5) % n) })) }).done.then((/** @type {any[]} */ g) => (got = g));
      for (let i = 0; i < 150 && !got; i++) { t.advance(100); await null; }
      // дрожь от броска улеглась, пыль осела: дальше доска должна стоять
      for (let i = 0; i < 100 && (t.shake.z !== 0 || t.shake.dust !== 0); i++) t.advance(100);
      const before = t.dice.map((/** @type {any} */ d) => d.shown);
      const cv = /** @type {HTMLCanvasElement} */ (document.getElementById('tray'));
      const w = cv.getBoundingClientRect().width;
      // места у «строк» в верхней части лотка, подальше от того, где легли
      const spots = (got ?? []).map((d, i) => ({ die: d, sx: w * 0.25 + (i % 4) * 34, sy: 70 + Math.floor(i / 4) * 34 }));
      let done = false;
      t.place(spots).then(() => (done = true));
      let maxZ = 0, moved = false, dust = 0, high = 0;
      for (let i = 0; i < 300 && !done; i++) {
        t.advance(1000 / 30);
        await null;
        maxZ = Math.max(maxZ, Math.abs(t.shake.z), Math.abs(t.shake.x), Math.abs(t.shake.y));
        dust = Math.max(dust, t.shake.dust);
        if (t.dice.some((/** @type {any} */ d) => d.state === 'move')) moved = true;
        for (const d of t.dice) high = Math.max(high, d.z);
      }
      for (let i = 0; i < 10; i++) {
        t.advance(1000 / 30);
        maxZ = Math.max(maxZ, Math.abs(t.shake.z));
        dust = Math.max(dust, t.shake.dust);
      }
      return { done, moved, maxZ, dust, high, before, after: t.dice.map((/** @type {any} */ d) => d.shown), rest: t.dice.every((/** @type {any} */ d) => d.state === 'rest') };
    }, set);
    const name = set.map((n) => 'к' + n).join('+');
    assert.ok(res.done && res.moved && res.rest, name + ': кубики унесены и легли ' + JSON.stringify(res));
    assert.equal(res.maxZ, 0, name + ': доска не дрогнула ' + JSON.stringify(res));
    assert.equal(res.dust, 0, name + ': пыли нет ' + JSON.stringify(res));
    assert.deepEqual(res.after, res.before, name + ': грани те же');
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: под ним «Откуда число» — кубики, каждая прибавка с именем, сложение = итогу; история бросков то же', async () => {
  // Алексей 2026-12-19: «выпало 9, а 3 не в счёт — почему? Плюс 17 — а откуда эти 17?»
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  await rollAthletics(page);
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy), null, { timeout: 8000 });
  const why = await page.locator('.tray-zone .tray-why').innerText();
  const total = (await page.locator('.tray-sum-v').first().innerText()).trim();
  assert.match(why, /^Откуда \d+/);
  assert.match(why, /к20: выпало \d+/);
  assert.match(why, /модификатор Силы/, why);
  assert.match(why.replace(/\u00a0/g, ' '), new RegExp(`Итого: .+ = ${total}$`, 'm'), why);
  // строки видны целиком: зона их не обрезает по ширине
  const wide = await page.evaluate(() => [...document.querySelectorAll('.tray-why-l')].every((e) => e.scrollWidth <= e.clientWidth + 1));
  assert.ok(wide, 'строки переносятся, а не уходят за край');
  await page.screenshot({ path: join(OUT_DIR, 'tray-why.png') });
  // история бросков: то же объяснение у броска
  await page.locator('.tray-hist').click();
  await page.locator('.hist-r').first().waitFor();
  const hist = await page.locator('.hist-r').first().innerText();
  assert.match(hist, /модификатор Силы/, hist);
  assert.match(hist.replace(/\u00a0/g, ' '), /Итого: .+ = \d+/, hist);
  assert.deepEqual(errors, []);
  await ctx.close();
});
