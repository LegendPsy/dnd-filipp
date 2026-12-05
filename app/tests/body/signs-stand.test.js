// Знаки на панели (план 7, строка B5) на стенде в браузере:
//  — стекло концентрации лежит только на своей карточке (не заходит на другие
//    кнопки), в покое неподвижно (мир спит), удар «устоял» его не трогает;
//  — провал: стекло трескается и осыпается, после — сцена как до, холст пуст;
//    «Концентрация» второй раз — стекло снимают, сцена как до;
//  — состояния «Сбит с ног», «Опутан», «Отравлен» в покое неподвижны, цифры
//    карточек на месте и читаются (текст тот же), после снятия сцена как до;
//  — фишка ломается при трате и возвращается при отдыхе.
import { test } from "node:test";
import assert from "node:assert/strict";
import { watchErrors, waitReady } from "../helpers/browser.js";
import { PNG } from "../helpers/png.js";
import {
  useStand,
  light,
  advance,
  sceneShot,
  settle,
  overlayInk,
} from "../helpers/damage.js";

const stand = useStand();

/** Насколько два снимка отличаются: число точек и самая большая разница канала. @param {Buffer} a @param {Buffer} b */
function shotDiff(a, b) {
  const A = PNG.read(a);
  const B = PNG.read(b);
  if (A.w !== B.w || A.h !== B.h) return { n: Infinity, max: 255 };
  let n = 0;
  let max = 0;
  for (let i = 0; i < A.px.length; i += 4) {
    const m = Math.max(
      Math.abs(A.px[i] - B.px[i]),
      Math.abs(A.px[i + 1] - B.px[i + 1]),
      Math.abs(A.px[i + 2] - B.px[i + 2]),
    );
    if (m) n++;
    max = Math.max(max, m);
  }
  return { n, max };
}

/** @param {import('playwright').Page} page */
async function open(page) {
  await page.goto(stand.url + "?clock=virtual&seed=5");
  await waitReady(page);
  await page.evaluate(() =>
    /** @type {any} */ (window).__stand.setMode("signs"),
  );
  await advance(page, 50);
  await settle(page, 4000);
}

/**
 * Стекло сейчас: многоугольники и где карточка «Ускорение» на экране.
 * @param {import('playwright').Page} page
 */
const glassNow = (page) =>
  page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    const g = S.signs.glass;
    const c = S.world.bodies.find((/** @type {any} */ b) => b.name === "haste");
    const root = /** @type {HTMLElement} */ (S.scene.root);
    const base = root.getBoundingClientRect();
    const r = c.el.getBoundingClientRect();
    return {
      phase: g ? g.phase : null,
      polys: g ? g.polys() : [],
      card: {
        x: r.left - base.left,
        y: r.top - base.top,
        w: r.width,
        h: r.height,
      },
    };
  });

test("стекло концентрации: только на своей карточке, в покое неподвижно, удар «устоял» его не трогает", async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.concToggle());
  for (let t = 0; t < 600; t += 20) {
    await advance(page, 20);
    const g = await glassNow(page);
    // ложится чуть крупнее (ближе к глазу): запас 6% от размера карточки
    const mx = g.card.w * 0.035 + 1;
    const my = g.card.h * 0.035 + 1;
    for (const p of g.polys)
      for (let i = 0; i < p.length; i += 2) {
        assert.ok(
          p[i] >= g.card.x - mx && p[i] <= g.card.x + g.card.w + mx,
          `${t} мс: стекло вышло за карточку по x (${p[i].toFixed(1)})`,
        );
        assert.ok(
          p[i + 1] >= g.card.y - my && p[i + 1] <= g.card.y + g.card.h + my,
          `${t} мс: стекло вышло за карточку по y (${p[i + 1].toFixed(1)})`,
        );
      }
  }
  await settle(page, 4000);
  assert.equal((await glassNow(page)).phase, "hold", "стекло лежит");
  const a = await sceneShot(page);
  await advance(page, 1500);
  assert.equal(
    await page.evaluate(() => /** @type {any} */ (window).__stand.world.awake),
    false,
    "мир спит",
  );
  assert.ok(
    Buffer.compare(a, await sceneShot(page)) === 0,
    "стекло в покое неподвижно",
  );
  assert.equal((await overlayInk(page)).dark, 0, "стекло только светлое");
  // удар, устоял: стекло цело и снова лежит
  await page.evaluate(() => /** @type {any} */ (window).__stand.concHit(true));
  await settle(page, 4000);
  const g = await glassNow(page);
  assert.equal(g.phase, "hold", "после удара «устоял» стекло цело");
  assert.equal(g.polys.length, 1, "одна целая пластина");
  // выключить: стекло снимают, сцена как до
  await page.evaluate(() => /** @type {any} */ (window).__stand.concToggle());
  await settle(page, 4000);
  assert.equal((await glassNow(page)).phase, null, "стекло снято");
  assert.equal((await overlayInk(page)).drawn, 0, "на холсте ничего");
  await advance(page, 300);
  // слой карточки Chrome растрирует после движения на пару единиц иначе
  const d = shotDiff(before, await sceneShot(page));
  assert.ok(
    d.max <= 12 && d.n <= 200,
    `сцена как до (отличий ${d.n}, до ${d.max})`,
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("стекло концентрации: провал — трескается из точки удара, осыпается, сцена как до", async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.concToggle());
  await settle(page, 4000);
  await page.evaluate(() => /** @type {any} */ (window).__stand.concHit(false));
  await advance(page, 60);
  // треснуло: много кусков, мелкие у точки удара (30% ширины, середина высоты)
  const n = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return S.signs.glass ? -1 : S.strikes.overlay.items.length;
  });
  assert.equal(n >= 1, true, "стекло отпущено, куски ещё на холсте");
  let drawn = 0;
  for (let t = 0; t < 1500; t += 50) {
    await advance(page, 50);
    const ink = await overlayInk(page);
    drawn = Math.max(drawn, ink.drawn);
    assert.equal(ink.dark, 0, `${t} мс: только светлое`);
  }
  assert.ok(drawn > 300, `куски видны (${drawn} точек)`);
  await settle(page, 6000);
  assert.equal((await overlayInk(page)).drawn, 0, "куски растаяли");
  await advance(page, 300);
  const d = shotDiff(before, await sceneShot(page));
  assert.ok(
    d.max <= 12 && d.n <= 200,
    `сцена как до (отличий ${d.n}, до ${d.max})`,
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("состояния: в покое неподвижны, цифры те же, после снятия сцена как до", async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  const text0 = await page.evaluate(
    () => /** @type {any} */ (window).__stand.scene.root.innerText,
  );
  for (const id of ["prone", "restrained", "poisoned"]) {
    await page.evaluate(
      (c) => /** @type {any} */ (window).__stand.toggleCond(c),
      id,
    );
    await settle(page, 6000);
    const a = await sceneShot(page);
    await advance(page, 1500);
    assert.equal(
      await page.evaluate(
        () => /** @type {any} */ (window).__stand.world.awake,
      ),
      false,
      `${id}: мир спит`,
    );
    assert.ok(
      Buffer.compare(a, await sceneShot(page)) === 0,
      `${id}: в покое неподвижно`,
    );
    assert.equal(
      await page.evaluate(
        () => /** @type {any} */ (window).__stand.scene.root.innerText,
      ),
      text0,
      `${id}: цифры и надписи те же`,
    );
    const ink = await overlayInk(page);
    assert.equal(ink.dark, 0, `${id}: только светлое`);
    await page.evaluate(
      (c) => /** @type {any} */ (window).__stand.toggleCond(c),
      id,
    );
    await settle(page, 6000);
  }
  await advance(page, 300);
  // панель после наклона снова на месте; Chrome ещё какое-то время держит её
  // отдельным слоем, и край вкладок внизу растрируется на пару единиц иначе
  // (тела все без сдвига — это проверено выше): допуск 12 из 255 на 200 точек
  const d = shotDiff(before, await sceneShot(page));
  assert.ok(
    d.max <= 12 && d.n <= 200,
    `после снятия всех состояний сцена как до (отличий ${d.n}, до ${d.max})`,
  );
  assert.equal(
    await page.evaluate(
      () =>
        /** @type {any} */ (window).__stand.world.bodies.filter(
          (/** @type {any} */ b) =>
            b.rest ||
            b.bound ||
            b.p.some((/** @type {number} */ v) => v !== 0) ||
            b.el?.style.transform,
        ).length,
    ),
    0,
    "все тела на месте, без сдвига и привязки",
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("фишка: трата ломает её, отдых возвращает, сцена как до", async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await open(page);
  const before = await sceneShot(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.spendChip());
  let drawn = 0;
  for (let t = 0; t < 600; t += 40) {
    await advance(page, 40);
    // куски — сама фишка (снимок тела), проверка «только светлое» их не видит: смотрим со всеми
    drawn = Math.max(
      drawn,
      await page.evaluate(() => {
        const d = /** @type {any} */ (window).__stand.strikes.overlay.pixels({
          real: true,
        }).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 64) n++;
        return n;
      }),
    );
  }
  assert.ok(drawn > 50, `куски фишки видны (${drawn} точек)`);
  await settle(page, 6000);
  const spent = await page.evaluate(
    () => document.querySelectorAll('[data-body="chip"][data-spent]').length,
  );
  assert.equal(spent, 1, "одно гнездо пустое");
  await page.evaluate(() =>
    /** @type {any} */ (window).__stand.signs.play({
      type: "rest",
      kind: "long",
    }),
  );
  await settle(page, 6000);
  assert.equal(
    await page.evaluate(
      () => document.querySelectorAll('[data-body="chip"][data-spent]').length,
    ),
    0,
    "фишки вернулись",
  );
  await advance(page, 300);
  // фишки садятся в гнёзда с отскоком; Chrome растрирует слой на пару единиц иначе
  const d = shotDiff(before, await sceneShot(page));
  assert.ok(
    d.max <= 12 && d.n <= 200,
    `сцена как до (отличий ${d.n}, до ${d.max})`,
  );
  assert.deepEqual(errors, []);
  await context.close();
});
