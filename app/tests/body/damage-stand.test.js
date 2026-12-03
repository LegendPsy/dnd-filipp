// 13 видов урона на стенде в браузере (план 4.8, строка B3):
//  — каждый вид: удар по карточке рисует свой ответ, все нарисованные точки
//    светлые; потом холст спрятан, тени текста сняты, тела на месте, мир
//    спит, сцена совпадает с исходной до пикселя;
//  — только светлое на экране: без движения (рисунки видны, тела стоят)
//    ни один тёмный пиксель сцены не потемнел ни от одного вида;
//  — кубик: после удара каждым видом грань та же, что выдало ядро;
//  — лёд на кубике: корка держится картинкой без кадров, на перебросе
//    лопается, и грань = новому значению ядра;
//  — скорость: слабый Android (процессор ×4), «Все» — не больше 5% долгих кадров.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { PNG } from '../helpers/png.js';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let standUrl;
/** @type {string[]} */ let ORDER;

before(async () => {
  server = await startServer();
  browser = await launch();
  standUrl = server.appUrl + 'stand/';
  ORDER = [...(await import('../../engine/body/react.js')).DAMAGE_ORDER];
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const iphone = () => PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];
/**
 * Экран айфона, но плотность 1: для длинных серий ударов. Программный WebGL
 * в проверках на плотности 3 рисует кадр в 9 раз дольше, а здесь важно не
 * качество картинки, а что она не тускнеет и чёткость не падает.
 */
const light = () => ({ viewport: iphone().options.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });

/** @param {import('playwright').Page} page @param {number} ms */
const advance = (page, ms) => page.evaluate((d) => /** @type {any} */ (window).__stand.clock.advance(d), ms);

/** @param {import('playwright').Page} page */
const sceneShot = (page) => page.locator('#scene').screenshot();

/**
 * Прожить время, пока мир не уснёт и холст не угаснет.
 * @param {import('playwright').Page} page
 */
async function settle(page, max = 6000) {
  for (let t = 0; t <= max; t += 100) {
    await advance(page, 100);
    const done = await page.evaluate(() => {
      const s = /** @type {any} */ (window).__stand;
      return !s.world.awake && !s.strikes.busy && !s.dice.busy;
    });
    if (done) return t + 100;
  }
  throw new Error(`не успокоилось за ${max} мс`);
}

/**
 * Что сейчас на холстах «над» (2D и WebGL): сколько точек нарисовано и
 * сколько из них тёмные. overlay.pixels() отдаёт цвет без премультипликации
 * (WebGL поверх 2D): светлость считаем по самому яркому каналу, только у
 * заметных точек (прозрачность больше 25%).
 * @param {import('playwright').Page} page
 */
const overlayInk = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let drawn = 0;
    let dark = 0;
    let worst = 255;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 64) continue;
      drawn++;
      const m = Math.max(px[i], px[i + 1], px[i + 2]);
      if (m < 140) dark++;
      worst = Math.min(worst, m);
    }
    return { drawn, dark, worst };
  });

/** Оба холста «над» спрятаны. @param {import('playwright').Page} page */
const canvasesHidden = (page) =>
  page.evaluate(() => [...document.querySelectorAll('.fx-over, .fx-over-gl')].every((c) => /** @type {HTMLElement} */ (c).style.visibility === 'hidden'));

/** Где карточка «Ловкость» в мире (точка удара). @param {import('playwright').Page} page */
const dexPoint = (page) =>
  page.evaluate(() => {
    const b = /** @type {any} */ (window).__stand.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
    return { x: b.rect.x + b.rect.w * 0.55, y: b.rect.y + b.rect.h * 0.4 };
  });

test('некротика: след метеора рвёт саму карточку под ударом (снимок), панель цела, всё добавленное светлое, потом всё на месте до пикселя', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  await page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  await advance(page, 60);
  // ломается только карточка под ударом: у неё свой снимок, воронка и крошка; панель цела
  const parts = await page.evaluate(() => {
    const o = /** @type {any} */ (window).__stand.strikes.overlay;
    /** @type {Record<string, {tiles: number, pieces: number, crumbs: number, snap: boolean, w: number, bw: number}>} */
    const by = {};
    for (const it of o.items) {
      if (it.paint !== 'rift') continue;
      const D = it.data.rift;
      by[it.body.name] = { tiles: D.tiles.length, pieces: D.pieces.length, crumbs: D.crumbs.length, snap: !!D.snap, w: D.snap?.canvas.width ?? 0, bw: it.body.rect.w };
    }
    return { by, fog: o.items.filter((/** @type {any} */ i) => i.paint === 'riftFog').length };
  });
  assert.equal(parts.fog, 1, 'нет могильного тумана');
  const dex = parts.by.dex;
  assert.ok(dex && dex.tiles > 8 && dex.pieces >= 6 && dex.crumbs >= 18, `на карточке под ударом нет воронки: ${JSON.stringify(dex)}`);
  for (const [name, v] of Object.entries(parts.by)) if (name !== 'dex') assert.equal(v.tiles + v.pieces + v.crumbs, 0, `сломалось не то тело: ${name}`);
  assert.ok(dex.snap && Math.abs(dex.w / dex.bw - 3) < 0.05, `снимок карточки не в чёткости экрана: ${JSON.stringify(dex)}`);
  let drawn = 0;
  let real = 0;
  let prev = 60;
  for (const t of [150, 350, 700, 1200, 1500, 1650]) {
    await advance(page, t - prev);
    prev = t;
    const ink = await overlayInk(page);
    drawn = Math.max(drawn, ink.drawn);
    assert.equal(ink.dark, 0, `след метеора, ${t} мс: эффект нарисовал ${ink.dark} тёмных точек (самая тёмная ${ink.worst})`);
    // со всеми кусками: настоящий материал карточки своими (тёмными) цветами
    const all = await page.evaluate(() => {
      const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels({ real: true }).data;
      let dark = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200 && Math.max(px[i], px[i + 1], px[i + 2]) < 110) dark++;
      return dark;
    });
    real = Math.max(real, all);
  }
  assert.ok(drawn > 2000, `след метеора: почти ничего не нарисовано (${drawn} точек)`);
  assert.ok(real > 2000, `карточка не рвётся сама: тёмных точек карточки на холсте ${real}`);
  const ms = await settle(page);
  assert.ok(ms <= 4000, `след метеора: успокаивался ${ms} мс`);
  assert.ok(await canvasesHidden(page), 'след метеора: холст не спрятан');
  assert.ok(rest.equals(await sceneShot(page)), 'след метеора: сцена не совпала с исходной');
  assert.deepEqual(errors, []);
  await context.close();
});

/**
 * Яркость нарисованного сейчас: сколько ярких точек (самый яркий канал > 200, заметные).
 * @param {import('playwright').Page} page
 */
const overlayHot = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let hot = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 150 && Math.max(px[i], px[i + 1], px[i + 2]) > 200) hot++;
    return hot;
  });

/**
 * Сколько света нарисовано сейчас: сумма яркости (самый яркий канал) с прозрачностью.
 * Устойчивее числа ярких точек: у яда и кислоты их мало, и они скачут от удара к удару.
 * @param {import('playwright').Page} page
 */
const overlayLight = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let e = 0;
    for (let i = 0; i < px.length; i += 4) e += (Math.max(px[i], px[i + 1], px[i + 2]) * px[i + 3]) / 65025;
    return Math.round(e);
  });

test('некротика: жмут много раз подряд — каждый удар такой же яркий и чёткий, как первый; следы не копятся стопкой', async () => {
  const context = await browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  const hit = () => page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  /** Следы на карточке под ударом: сколько живут полным ходом (не затягиваются от нового удара). */
  const full = () =>
    page.evaluate(() => {
      const items = /** @type {any} */ (window).__stand.strikes.overlay.items;
      return items.filter((/** @type {any} */ i) => i.paint === 'rift' && i.data.rift?.tiles.length && !i.data.rift.plan.cut).length;
    });
  // эталон: один удар по спокойной панели
  await hit();
  await advance(page, 400);
  const one = await overlayHot(page);
  assert.ok(one > 150, `один удар: почти нет ярких углей (${one})`);
  await settle(page);
  // 10 ударов подряд по той же карточке, раз в 250 мс
  let most = 0;
  for (let i = 0; i < 10; i++) {
    await hit();
    await advance(page, 250);
    most = Math.max(most, await full());
  }
  assert.ok(most <= 1, `следы копятся стопкой: полным ходом одновременно ${most}`);
  await advance(page, 150);
  const last = await overlayHot(page);
  assert.ok(last >= one * 0.85, `после 10 ударов подряд удар тусклее первого: ярких точек ${last}, у первого ${one}`);
  const o = await page.evaluate(() => ({ slow: /** @type {any} */ (window).__stand.strikes.overlay.slow, dpr: /** @type {any} */ (window).__stand.strikes.overlay.dpr }));
  assert.deepEqual(o, { slow: false, dpr: 1 }, 'после частых ударов холст ушёл в упрощённый вид');
  const ms = await settle(page);
  assert.ok(ms <= 4500, `после частых ударов успокаивался ${ms} мс`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('все 13 видов: удар после серии ударов подряд такой же яркий, как первый, чёткость не падает', async () => {
  const context = await browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  for (const kind of ORDER) {
    const hit = () => page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    await hit();
    await advance(page, 200);
    const first = await overlayLight(page);
    await settle(page);
    for (let i = 0; i < 3; i++) {
      await hit();
      await advance(page, 250);
    }
    await settle(page);
    await hit();
    await advance(page, 200);
    const after = await overlayLight(page);
    const o = await page.evaluate(() => ({ slow: /** @type {any} */ (window).__stand.strikes.overlay.slow, dpr: /** @type {any} */ (window).__stand.strikes.overlay.dpr }));
    assert.ok(after >= first * 0.9, `${kind}: после серии удар тусклее первого (света ${after}, у первого ${first})`);
    assert.deepEqual(o, { slow: false, dpr: 1 }, `${kind}: после серии холст ушёл в упрощённый вид`);
    await settle(page);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('перегрузка: начатый удар не тускнеет посреди жизни; когда холст опустел, случайная перегрузка прощается — снова полная чёткость', async () => {
  const context = await browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const at = await dexPoint(page);
  const hit = () => page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'necro', ...at, power: 3 }), at);
  /** Все кадры будто долгие (телефон не успевает). @param {boolean} on */
  const overload = (on) =>
    page.evaluate((on) => {
      const w = /** @type {any} */ (window).__stand.world;
      if (on) Object.defineProperty(w, 'slowLimit', { value: 1, configurable: true });
      else delete w.slowLimit;
    }, on);
  const state = () =>
    page.evaluate(() => {
      const o = /** @type {any} */ (window).__stand.strikes.overlay;
      return { slow: o.slow, dpr: o.dpr, low: o.items.filter((/** @type {any} */ i) => i.paint === 'rift').map((/** @type {any} */ i) => i.low) };
    });
  // начало удара всегда тяжёлое (снимок карточки, картинка в WebGL): по нему не судим
  await hit();
  await overload(true);
  await advance(page, 67);
  await overload(false);
  await advance(page, 400);
  const start = await state();
  assert.deepEqual([start.slow, start.dpr], [false, 1], `телефон признан слабым по тяжёлому началу удара: ${JSON.stringify(start)}`);
  await settle(page);
  await hit();
  await advance(page, 100);
  await overload(true);
  await advance(page, 300);
  const mid = await state();
  assert.equal(mid.slow, true, 'перегрузку не заметили');
  assert.ok(mid.low.length && mid.low.every((l) => l === false), `удар, начатый полным, посреди жизни стал простым: ${JSON.stringify(mid)}`);
  await overload(false);
  await settle(page);
  const calm = await state();
  assert.deepEqual([calm.slow, calm.dpr], [false, 1], `первая перегрузка не прощена: ${JSON.stringify(calm)}`);
  await hit();
  await advance(page, 60);
  const again = await state();
  assert.ok(again.low.every((l) => l === false), `после прощения удар простой: ${JSON.stringify(again)}`);
  // вторая тоже прощается; третья — телефон и правда слабый, решение навсегда
  for (const n of [2, 3]) {
    await hit();
    await advance(page, 120);
    await overload(true);
    await advance(page, 300);
    await overload(false);
    await settle(page);
    const st = await state();
    if (n === 2) assert.deepEqual([st.slow, st.dpr], [false, 1], `вторая перегрузка не прощена: ${JSON.stringify(st)}`);
    else assert.deepEqual([st.slow, st.dpr], [true, 0.75], `третья перегрузка прощена, а телефон слабый: ${JSON.stringify(st)}`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('WebGL: все 13 видов на холсте WebGL в полной чёткости экрана, 2D-холст спрятан; ?gl=0 — запасной 2D', async () => {
  for (const gl of [true, false]) {
    const context = await browser.newContext(iphone().options);
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(standUrl + '?clock=virtual&seed=5' + (gl ? '' : '&gl=0'));
    await waitReady(page);
    await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
    await advance(page, 50);
    const at = await dexPoint(page);
    for (const kind of ORDER) {
      await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
      await advance(page, 160);
      const st = await page.evaluate(() => {
        const o = /** @type {any} */ (window).__stand.strikes.overlay;
        return {
          webgl: o.webgl,
          onGL: o.items.filter((/** @type {any} */ i) => i.gl).length,
          on2D: o.items.filter((/** @type {any} */ i) => !i.gl).length,
          glShown: o.glCanvas ? o.glCanvas.style.visibility !== 'hidden' : false,
          twoShown: o.canvas.style.visibility !== 'hidden',
          glW: o.glCanvas ? o.glCanvas.width : 0,
          cssW: o.canvas.getBoundingClientRect().width,
          dpr: o.dpr,
          dev: devicePixelRatio,
        };
      });
      if (gl) {
        assert.equal(st.webgl, true, 'WebGL2 не поднялся');
        assert.ok(st.onGL > 0 && st.glShown, `${kind}: не рисуется в WebGL (${JSON.stringify(st)})`);
        assert.equal(st.on2D, 0, `${kind}: часть рисунков осталась на 2D`);
        assert.equal(st.twoShown, false, `${kind}: 2D-холст виден, хотя всё рисует WebGL`);
        assert.equal(st.dpr, Math.min(3, st.dev), `${kind}: чёткость ${st.dpr} при экране ${st.dev}`);
        assert.ok(Math.abs(st.glW - st.cssW * st.dpr) <= 2, `${kind}: холст WebGL ${st.glW} точек на ${st.cssW} css`);
      } else {
        assert.equal(st.onGL, 0, `${kind}: ?gl=0, а рисует WebGL`);
        assert.ok(st.on2D > 0, `${kind}: ?gl=0 — 2D не рисует`);
      }
      await settle(page);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test('каждый вид: свой рисунок, только светлые точки, потом всё на месте до пикселя', async () => {
  const context = await browser.newContext(iphone().options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  for (const kind of ORDER) {
    await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    let drawn = 0;
    let prev = 0;
    for (const t of [40, 80, 120, 200, 300]) {
      await advance(page, t - prev);
      prev = t;
      const ink = await overlayInk(page);
      drawn = Math.max(drawn, ink.drawn);
      assert.equal(ink.dark, 0, `${kind}, ${t} мс: на холсте ${ink.dark} тёмных точек (самая тёмная ${ink.worst})`);
    }
    assert.ok(drawn > 200, `${kind}: почти ничего не нарисовано (${drawn} точек)`);
    if (kind === 'cold' || kind === 'fire') await page.locator('#scene').screenshot({ path: join(OUT_DIR, `damage-${kind}.png`) });
    const ms = await settle(page);
    const left = await page.evaluate(() => ({
      moved: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length,
      shadow: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.textShadow).length,
      items: /** @type {any} */ (window).__stand.strikes.overlay.items.length,
    }));
    assert.ok(await canvasesHidden(page), `${kind}: холст не спрятан после ${ms} мс`);
    assert.equal(left.items, 0, `${kind}: на холсте остались рисунки`);
    assert.equal(left.moved, 0, `${kind}: тела не вернулись`);
    assert.equal(left.shadow, 0, `${kind}: тень текста не снята`);
    assert.ok(ms <= 4000, `${kind}: успокаивался ${ms} мс`);
    assert.ok(rest.equals(await sceneShot(page)), `${kind}: сцена не совпала с исходной`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('жмут как сумасшедшие: много ударов подряд внахлёст — потом всё как было, ничего не залипло', async () => {
  // жалоба Алексея 2026-12-02: после частых нажатий цифры панели так и остались двоиться.
  // Чёткость 1 и время двигаем внутри страницы: здесь важно, что всё вернулось, а не красота.
  const context = await browser.newContext({ ...iphone().options, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  /** Удары подряд через gap мс, потом время, пока всё не стихнет. @param {string[]} kinds @param {number} gap */
  const burst = (kinds, gap) =>
    page.evaluate(
      async ({ kinds, gap, at }) => {
        const s = /** @type {any} */ (window).__stand;
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        for (let i = 0; i < kinds.length; i++) {
          s.strikeAt({ kind: kinds[i], x: at.x + ((i * 37) % 23) - 11, y: at.y + ((i * 53) % 17) - 8, power: 3 });
          s.clock.advance(gap);
          await frame();
        }
        for (let t = 0; t < 12000; t += 100) {
          s.clock.advance(100);
          await frame();
          if (!s.world.awake && !s.strikes.busy && !s.dice.busy) return t;
        }
        return -1;
      },
      { kinds, gap, at },
    );
  const check = async (/** @type {string} */ what, /** @type {number} */ ms) => {
    assert.ok(ms >= 0, `${what}: не успокоилось за 12 с`);
    const left = await page.evaluate(() => ({
      moved: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length,
      shadow: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.textShadow).length,
      items: /** @type {any} */ (window).__stand.strikes.overlay.items.length,
    }));
    assert.ok(await canvasesHidden(page), `${what}: холст не спрятан после ${ms} мс`);
    assert.equal(left.items, 0, `${what}: на холсте остались рисунки`);
    assert.equal(left.moved, 0, `${what}: тела не вернулись`);
    assert.equal(left.shadow, 0, `${what}: тень текста не снята (цифры двоятся)`);
    // На глаз то же самое. Допуск только на сглаживание краёв: после десятков толчков браузер
    // может по-другому сгладить край плитки (разница до 10 из 255 в паре десятков точек),
    // а залипший эффект меняет сотни точек сильно.
    const now = await sceneShot(page);
    const A = PNG.read(rest);
    const B = PNG.read(now);
    let off = 0;
    let worst = 0;
    for (let i = 0; i < A.px.length; i++) {
      const d = Math.abs(A.px[i] - B.px[i]);
      if (d > 0) off++;
      worst = Math.max(worst, d);
    }
    if (worst > 10 || off > 200) {
      writeFileSync(join(OUT_DIR, `crazy-${what}-before.png`), rest);
      writeFileSync(join(OUT_DIR, `crazy-${what}-after.png`), now);
    }
    assert.ok(worst <= 10 && off <= 200, `${what}: сцена не вернулась (${off} отличий, самое сильное ${worst}; снимки crazy-${what}-*.png)`);
  };
  // каждый вид по 6 раз, раз в 40 мс
  for (const kind of ORDER) await check(kind, await burst(Array(6).fill(kind), 40));
  // все виды вперемешку, быстрее, туда и обратно
  await check('вперемешку', await burst([...ORDER, ...ORDER.slice().reverse()], 25));
  assert.deepEqual(errors, []);
  await context.close();
});

test('только светлое на экране: без движения ни один тёмный пиксель не потемнел ни от одного вида', async () => {
  const context = await browser.newContext({ ...iphone().options, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const A = PNG.read(await sceneShot(page));
  const at = await dexPoint(page);
  /** @param {Uint8Array} p @param {number} i */
  const lum = (p, i) => 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
  for (const kind of ORDER) {
    await page.evaluate(({ kind, at }) => /** @type {any} */ (window).__stand.strikeAt({ kind, ...at, power: 3 }), { kind, at });
    let changed = 0;
    for (const step of [30, 150, 400]) {
      await advance(page, step);
      const B = PNG.read(await sceneShot(page));
      assert.equal(B.w, A.w);
      let darker = 0;
      let worst = 0;
      for (let i = 0; i < A.px.length; i += 4) {
        const a = lum(A.px, i);
        const b = lum(B.px, i);
        if (Math.abs(a - b) > 2) changed++;
        // тёмный фон и карточки: светлое покрытие может только осветлить их
        if (a < 150 && b < a - 3) {
          darker++;
          worst = Math.max(worst, a - b);
        }
      }
      assert.equal(darker, 0, `${kind}, ${step} мс: потемнело ${darker} точек (до ${worst.toFixed(0)})`);
    }
    assert.ok(changed > 0 || kind === 'force', `${kind}: без движения ничего не видно`);
    await settle(page);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('кубик: после удара каждым видом грань = значению ядра; лёд держится картинкой и лопается на перебросе', async () => {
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
  await page.goto(standUrl + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.click('[data-roll="20"]');
  await settle(page, 9000);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  const face = () =>
    page.evaluate(() => {
      const { dice, last } = /** @type {any} */ (window).__stand;
      const d = last.dice[0];
      return { shown: dice.read(d), want: last.values[0], state: d.state, x: d.x, y: d.y, coats: Object.keys(d.coats) };
    });
  for (const kind of ORDER) {
    const f = await face();
    await page.evaluate(({ kind, f }) => /** @type {any} */ (window).__stand.strikeAt({ kind, x: f.x + 3, y: f.y + 3, power: 3 }), { kind, f });
    await settle(page, 9000);
    const g = await face();
    assert.equal(g.state, 'rest', `${kind}: кубик не лёг`);
    assert.equal(g.shown, g.want, `${kind}: грань ${g.shown}, а ядро выдало ${g.want}`);
  }

  // лёд: корка держится, кадров нет; переброс — лопается, грань новая и честная
  const f = await face();
  await page.evaluate((f) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'cold', x: f.x + 3, y: f.y + 3, power: 4 }), f);
  await settle(page, 9000);
  const iced = await face();
  assert.ok(iced.coats.includes('ice'), 'на кубике нет льда');
  const shotA = await sceneShot(page);
  const rafA = await page.evaluate(() => /** @type {any} */ (window).__raf);
  await advance(page, 3000);
  const rafB = await page.evaluate(() => /** @type {any} */ (window).__raf);
  assert.equal(rafB - rafA, 0, `лёд лежит, а страница просила кадры ${rafB - rafA} раз`);
  assert.ok(shotA.equals(await sceneShot(page)), 'лёд лежит, а пиксели меняются');
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dice'));
  await page.click('#reroll');
  await advance(page, 60);
  const cracked = await face();
  assert.ok(!cracked.coats.includes('ice'), 'на перебросе лёд не лопнул');
  await settle(page, 9000);
  const end = await face();
  assert.equal(end.shown, end.want, `после переброса грань ${end.shown}, а ядро выдало ${end.want}`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('скорость: слабый Android (процессор ×4), «Все» 13 видов — не больше 5% кадров дольше 20 мс', async () => {
  const phone = PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];
  const context = await browser.newContext(phone.options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(standUrl + '?seed=3');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await page.waitForTimeout(300);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const res = await page.evaluate(async () => {
    const { world, strikes } = /** @type {any} */ (window).__stand;
    /** Долгие кадры по рисункам, что были на холсте (для разбора, где тяжело). @type {Record<string, number>} */
    const where = {};
    // промежутки берём по отметкам самих кадров (время начала кадра), а не по
    // часам после работы: иначе кадр с рисунком и кадр без него выглядят
    // как «поздний» и «ранний», хотя оба успели к своему обновлению экрана
    /** @type {number[]} */
    const gaps = [];
    let first = true;
    world.on('wake', () => (first = true));
    world.on('frame', (/** @type {number} */ dt) => {
      if (!first) {
        gaps.push(dt);
        if (dt > 20) for (const p of new Set(strikes.overlay.items.map((/** @type {any} */ i) => i.paint))) where[p] = (where[p] ?? 0) + 1;
      }
      first = false;
    });
    /** @type {HTMLButtonElement} */ (document.getElementById('all')).click();
    await new Promise((r) => setTimeout(r, 13 * 1250 + 3500));
    return { gaps, awake: world.awake, where, slowPhone: strikes.overlay.slow, dpr: strikes.overlay.dpr };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const slow = res.gaps.filter((g) => g > 20).length;
  const share = slow / Math.max(1, res.gaps.length);
  const msg = `кадров ${res.gaps.length}, дольше 20 мс: ${slow} (${(share * 100).toFixed(1)}%)`;
  console.log('виды урона при процессоре ×4:', msg);
  console.log(`  слабый телефон признан: ${res.slowPhone}, чёткость ${res.dpr}; долгие кадры по рисункам:`, JSON.stringify(res.where));
  assert.ok(res.gaps.length > 300, `слишком мало кадров: ${msg}`);
  assert.ok(share <= 0.05, msg);
  assert.equal(res.awake, false, 'после «Все» мир не уснул');
  assert.deepEqual(errors, []);
  await context.close();
});
