// Знаки на панели (план 7, строка B5) на стенде в браузере:
//  — нить концентрации в каждой из трёх привязок ни в один кадр не ложится
//    поверх кнопки (другого тела) и строки текста: ни когда выходит, ни когда
//    звенит от удара, ни когда натягивается и лопается;
//  — нить держится в покое: мир спит, кадров нет, картинка неподвижна;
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
 * Пересекает ли сейчас нить живые (с текущим сдвигом тел) строки текста и
 * другие тела. Отдаёт первое пересечение или null.
 * @param {import('playwright').Page} page
 */
const crossing = (page) =>
  page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    const th = S.signs.thread;
    if (!th) return null;
    const root = /** @type {HTMLElement} */ (S.scene.root);
    const base = root.getBoundingClientRect();
    const rel = (/** @type {DOMRect} */ r) => ({
      x: r.left - base.left,
      y: r.top - base.top,
      w: r.width,
      h: r.height,
    });
    /** @type {{x:number,y:number,w:number,h:number,what:string}[]} */
    const rects = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const el = n.parentElement;
      if (el && el.closest('[aria-hidden="true"]')) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        if (r.width >= 1 && r.height >= 1)
          rects.push({
            ...rel(r),
            what: "текст «" + n.textContent.trim().slice(0, 20) + "»",
          });
    }
    const card = th.card;
    /** @param {any} b */
    const isAnc = (b) => {
      for (let p = card.parent; p; p = p.parent) if (p === b) return true;
      return false;
    };
    for (const b of S.world.bodies) {
      if (b === card || b.k.fixed || isAnc(b) || !b.el) continue;
      rects.push({
        ...rel(b.el.getBoundingClientRect()),
        what: "тело " + b.name,
      });
    }
    // строгая проверка с зазором в полточки внутрь: касание края не считаем
    const hit = (
      /** @type {number} */ x0,
      /** @type {number} */ y0,
      /** @type {number} */ x1,
      /** @type {number} */ y1,
      /** @type {any} */ r,
    ) => {
      const ax = r.x + 0.5;
      const ay = r.y + 0.5;
      const bx = r.x + r.w - 0.5;
      const by = r.y + r.h - 0.5;
      if (bx <= ax || by <= ay) return false;
      // отсечение Лианга — Барски
      let t0 = 0;
      let t1 = 1;
      const dx = x1 - x0;
      const dy = y1 - y0;
      for (const [p, q] of [
        [-dx, x0 - ax],
        [dx, bx - x0],
        [-dy, y0 - ay],
        [dy, by - y0],
      ]) {
        if (p === 0) {
          if (q < 0) return false;
        } else {
          const t = q / p;
          if (p < 0) t0 = Math.max(t0, t);
          else t1 = Math.min(t1, t);
          if (t0 > t1) return false;
        }
      }
      return true;
    };
    for (const piece of th.path()) {
      for (let i = 1; i < piece.length; i++) {
        const a = piece[i - 1];
        const b = piece[i];
        for (const r of rects)
          if (hit(a.x, a.y, b.x, b.y, r))
            return `${r.what} (${a.x.toFixed(1)},${a.y.toFixed(1)}→${b.x.toFixed(1)},${b.y.toFixed(1)})`;
      }
    }
    return null;
  });

for (const anchor of ["frame", "seam", "knot"]) {
  test(`нить «${anchor}»: ни в один кадр не поверх кнопки и текста, в покое мир спит`, async () => {
    const context = await stand.browser.newContext(light());
    const page = await context.newPage();
    const errors = watchErrors(page);
    await open(page);
    await page.evaluate((a) => {
      const S = /** @type {any} */ (window).__stand;
      S.signs.anchor = a;
      S.signs.concStart(
        S.world.bodies.find((/** @type {any} */ b) => b.name === "haste"),
      );
    }, anchor);
    const got = await page.evaluate(
      () => /** @type {any} */ (window).__stand.signs.thread?.at?.kind,
    );
    assert.equal(got, anchor, "нить привязана выбранным способом");
    // выход нити
    for (let t = 0; t < 700; t += 20) {
      await advance(page, 20);
      const c = await crossing(page);
      assert.equal(c, null, `выход, ${t} мс: ${c}`);
    }
    // покой: мир спит, картинка неподвижна
    await settle(page, 4000);
    const a = await sceneShot(page);
    await advance(page, 1500);
    assert.equal(
      await page.evaluate(
        () => /** @type {any} */ (window).__stand.world.awake,
      ),
      false,
      "мир спит",
    );
    assert.ok(
      Buffer.compare(a, await sceneShot(page)) === 0,
      "нить в покое неподвижна",
    );
    // удар, устоял
    await page.evaluate(() =>
      /** @type {any} */ (window).__stand.concHit(true),
    );
    for (let t = 0; t < 900; t += 20) {
      await advance(page, 20);
      const c = await crossing(page);
      assert.equal(c, null, `звенит, ${t} мс: ${c}`);
    }
    await settle(page, 4000);
    // удар, провал: пока нить цела и натягивается
    await page.evaluate(() =>
      /** @type {any} */ (window).__stand.concHit(false),
    );
    for (let t = 0; t < 2000; t += 20) {
      await advance(page, 20);
      const c = await crossing(page);
      assert.equal(c, null, `провал, ${t} мс: ${c}`);
    }
    await settle(page, 6000);
    assert.equal(
      await page.evaluate(
        () => /** @type {any} */ (window).__stand.signs.thread,
      ),
      null,
      "нить ушла",
    );
    const ink = await overlayInk(page);
    assert.equal(ink.drawn, 0, "после провала на холсте ничего");
    assert.deepEqual(errors, []);
    await context.close();
  });
}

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
  assert.ok(
    Buffer.compare(before, await sceneShot(page)) === 0,
    "сцена до пикселя как до",
  );
  assert.deepEqual(errors, []);
  await context.close();
});
