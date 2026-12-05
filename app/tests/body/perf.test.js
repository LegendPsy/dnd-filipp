// Измеритель скорости (engine/body/PERF.md): счётчики кадра и замер по слоям.
// Главное правило измерителя: он ничего не меняет. Картинка с ним и без него
// одна и та же, а без ?perf его файл стенда даже не грузится.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { useStand, light, advance, dexPoint } from '../helpers/damage.js';
import { triInside, edgeGuard, innerOct, cutPoly, polyArea, polyInside } from '../../engine/body/gl/layer.js';

const stand = useStand();

test('площадь треугольника в границах холста: целиком внутри, обрезан краем, снаружи', () => {
  assert.equal(triInside(0, 0, 10, 0, 0, 10, 100, 100), 50);
  // левая половина за краем: остаётся треугольник (0,0) (10,0) (0,10)
  assert.equal(triInside(-10, 0, 10, 0, -10, 20, 100, 100), 50);
  // касается холста одной точкой
  assert.equal(triInside(-5, -5, 5, -5, -5, 5, 100, 100), 0);
  assert.equal(triInside(200, 200, 300, 200, 200, 300, 100, 100), 0);
  // накрывает холст с запасом: от холста остаётся половина под диагональю
  assert.equal(triInside(-50, -50, 150, -50, -50, 150, 100, 100), 5000);
  // порядок вершин не важен
  assert.equal(triInside(0, 10, 10, 0, 0, 0, 100, 100), 50);
});

/** Расстояние до края скруглённого прямоугольника, как в шейдере (rrect): внутри меньше нуля. */
const rrect = (/** @type {number} */ x, /** @type {number} */ y, /** @type {{x: number, y: number, w: number, h: number}} */ r, /** @type {number} */ rad) => {
  const qx = Math.abs(x - (r.x + r.w / 2)) - (r.w / 2 - rad);
  const qy = Math.abs(y - (r.y + r.h / 2)) - (r.h / 2 - rad);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
};

test('запас у края: за ним обрезка в шейдере даёт ровно 0 или ровно 1', () => {
  for (const dpr of [0.75, 1, 2, 3]) {
    for (const s of [0.5, 1, 1.2]) {
      const e = edgeGuard(dpr, [s, 0, 0, s, 10, 20]);
      // край в шейдере: половина точки экрана по каждую сторону; сверх неё запас не меньше 3/4 точки экрана
      assert.ok(e - 0.5 / dpr >= 0.25 - 1e-12, `запас в единицах тела: ${e}`);
      assert.ok((e - 0.5 / dpr) * dpr * s >= 0.75 - 1e-12, `запас в точках экрана: ${(e - 0.5 / dpr) * dpr * s}`);
    }
  }
  // поворот тела запас не меняет
  const a = 0.3;
  assert.ok(Math.abs(edgeGuard(2, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]) - edgeGuard(2, [1, 0, 0, 1, 0, 0])) < 1e-12);
});

test('фигура «под ребёнком»: каждая её точка глубже запаса от скруглённого края', () => {
  const cases = [
    { rect: { x: 10, y: 20, w: 170, h: 64 }, r: 12, e: 0.67 },
    { rect: { x: 0, y: 0, w: 40, h: 40 }, r: 20, e: 0.5 }, // круг
    { rect: { x: -5, y: 3, w: 120, h: 30 }, r: 15, e: 1.25 }, // пилюля
    { rect: { x: 0, y: 0, w: 90, h: 50 }, r: 0, e: 0.75 }, // без скругления
    { rect: { x: 0, y: 0, w: 90, h: 50 }, r: 0.3, e: 0.75 }, // скругление меньше запаса
  ];
  for (const { rect, r, e } of cases) {
    const oct = /** @type {number[]} */ (innerOct(rect, r, e));
    assert.ok(oct && oct.length === 16, 'нет фигуры');
    // вершины, середины сторон и точки внутри: все глубже e
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      pts.push([oct[i * 2], oct[i * 2 + 1]]);
      for (const t of [0.25, 0.5, 0.75]) pts.push([oct[i * 2] + (oct[j * 2] - oct[i * 2]) * t, oct[i * 2 + 1] + (oct[j * 2 + 1] - oct[i * 2 + 1]) * t]);
    }
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    for (const [x, y] of [...pts]) pts.push([cx + (x - cx) * 0.6, cy + (y - cy) * 0.6]);
    for (const [x, y] of pts) assert.ok(rrect(x, y, rect, r) <= -e + 1e-9, `точка ${x},${y} ближе запаса: ${rrect(x, y, rect, r)} при запасе ${e}`);
    // и фигура почти вся: теряется только запас и уголки
    const lost = rect.w * rect.h - polyArea(oct);
    assert.ok(lost <= 2 * e * (rect.w + rect.h) + 2.2 * r * r + 1e-9, `фигура слишком мала: потеряно ${lost}`);
  }
  assert.equal(innerOct({ x: 0, y: 0, w: 1, h: 30 }, 0.5, 0.75), null, 'узкое тело: фигуры нет');
  assert.equal(innerOct({ x: 0, y: 0, w: 30, h: 30 }, 40, 0.75), null, 'скругление больше тела: фигуры нет');
});

test('площадь части многоугольника: по прямой и внутри другого', () => {
  const sq = [0, 0, 10, 0, 10, 10, 0, 10];
  assert.equal(polyArea(sq), 100);
  assert.equal(polyArea(cutPoly(sq, 1, 0, -4)), 60); // x ≥ 4
  assert.equal(polyArea(cutPoly(sq, -1, 0, 4)), 40); // x ≤ 4
  assert.equal(cutPoly(sq, 1, 0, -20).length, 0); // вся по другую сторону
  // внутри другого: обход в любую сторону
  const hole = [5, 5, 20, 5, 20, 20, 5, 20];
  assert.equal(polyArea(polyInside(sq, hole)), 25);
  assert.equal(polyArea(polyInside(sq, [5, 20, 20, 20, 20, 5, 5, 5])), 25);
  assert.equal(polyArea(polyInside(sq, [50, 50, 60, 50, 60, 60, 50, 60])), 0);
  assert.equal(polyArea(polyInside([0, 0, 10, 0, 0, 10], hole)), 0);
  // треугольник x + y ≤ 20 и квадрат от 5: остаётся треугольник (5,5) (15,5) (5,15)
  assert.equal(polyArea(polyInside([0, 0, 20, 0, 0, 20], hole)), 50);
});

/** Где на панели щель между первой и второй карточкой (под ударом сама панель). @param {import('playwright').Page} page */
const panelPoint = (page) =>
  page.evaluate(() => {
    const find = (/** @type {string} */ name) => /** @type {any} */ (window).__stand.world.bodies.find((/** @type {any} */ x) => x.name === name);
    const card = find('dex');
    const panel = find('panel');
    const str = find('str');
    return { x: (str.rect.x + str.rect.w + card.rect.x) / 2, y: panel.rect.y + (str.rect.y - panel.rect.y) / 2 + str.rect.h * 0.5 };
  });

/** Отпечаток того, что сейчас на холстах «над» (со всеми кусками). @param {import('playwright').Page} page */
const inkHash = async (page) => {
  const data = await page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels({ real: true, still: true }).data;
    let s = '';
    for (let i = 0; i < px.length; i += 8192) s += String.fromCharCode(...px.subarray(i, i + 8192));
    return btoa(s);
  });
  return createHash('sha256').update(data).digest('hex');
};

test('измеритель считает кадр и не меняет картинку; замер по слоям возвращает кадр как был', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=3');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  const at = await dexPoint(page);
  // кислота: её рисунки считаются от времени рисунка, повторная перерисовка кадра их не двигает
  await page.evaluate((at) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'acid', x: at.x, y: at.y, power: 3 }), at);
  await advance(page, 600);
  const off = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.last);
  assert.equal(off.calls, 0, 'измеритель выключен, а счётчики идут');
  const before = await inkHash(page);

  const on = await page.evaluate(() => {
    const o = /** @type {any} */ (window).__stand.strikes.overlay;
    o.meter.on = true;
    o.pixels();
    return o.meter.last;
  });
  assert.ok(on.calls > 0 && on.verts >= on.calls * 3, `вызовы ${on.calls}, вершины ${on.verts}`);
  assert.ok(on.px > 1000 && on.px < on.w * on.h * 20, `закрашено точек: ${on.px}`);
  const sum = (/** @type {Record<string, number>} */ o) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum(on.mats) - on.px) < 1 && Math.abs(sum(on.tags) - on.px) < 1, 'точки по материалам и по рисункам не сходятся с общим числом');
  assert.ok(on.mats.acidPool > 0 && on.tags.acid > 0, `нет кислоты в счётчиках: ${JSON.stringify(on.mats)}`);
  assert.equal(await inkHash(page), before, 'с включённым измерителем картинка другая');

  const prof = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.profile({ ms: 2 }));
  // вызовов рисования не меньше, чем проходов: покрытие тела с детьми рисуется двумя вызовами, плюс трафарет
  assert.ok(prof.frame > 0 && prof.unit > 0 && prof.runs.length > 0 && prof.runs.length <= on.calls, `кадр ${prof.frame} мс, заливка ${prof.unit} мс, проходов ${prof.runs.length}, вызовов ${on.calls}`);
  assert.ok(prof.runs.every((/** @type {any} */ r) => r.ms >= 0 && r.px >= 0 && r.tag && r.prog), 'у прохода нет времени, площади или имени');
  assert.equal(await inkHash(page), before, 'после замера по слоям картинка другая');
  assert.deepEqual(errors, []);
  await context.close();
});

test('ускорения движка не меняют ни одной точки: кадр с ними и без них один и тот же, а закрашено меньше', async () => {
  // плотность 2: край обрезки тоньше точки сцены, округления заметнее, чем на плотности 1
  const context = await stand.browser.newContext({ ...light(), deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = watchErrors(page);
  /** Перерисовать кадр с такими выключателями: отпечаток картинки и счётчики. @param {string[]} on */
  const shot = async (on) => {
    await page.evaluate((on) => {
      const o = /** @type {any} */ (window).__stand.strikes.overlay;
      for (const k of ['scissor', 'kids', 'split', 'cache', 'force']) o.meter.tune[k] = on.includes(k);
      // real — считать видеокарту настоящей: трафарет детей включается сам там, где окупается
      o.meter.tune.soft = on.includes('real') ? false : null;
      o.meter.on = true;
    }, on);
    const hash = await inkHash(page);
    const m = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.last);
    return { hash, px: m.px, calls: m.calls, masks: m.masks };
  };
  // как включено по умолчанию; force — трафарет детей и там, где он сам бы не включился
  // (в браузере проверок видеокарта программная: на ней он не окупается)
  const DEFAULT = ['scissor', 'kids', 'cache'];
  const VARIANTS = [['scissor'], ['cache'], ['kids', 'force'], ['scissor', 'kids', 'force'], ['kids', 'split', 'force'], ['scissor', 'kids', 'split', 'cache', 'force']];
  /** Где трафарет детей включился сам (как на настоящей видеокарте). @type {string[]} */
  const gate = [];
  // удар по карточке и удар по самой панели (покрытие под 13 карточками)
  for (const [kind, where, power] of /** @type {[string, 'card'|'panel', number][]} */ ([['blunt', 'card', 3], ['acid', 'panel', 5], ['pierce', 'card', 3]])) {
    await page.goto(stand.url + '?clock=virtual&seed=3');
    await waitReady(page);
    await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
    assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.soft), true, 'браузер проверок рисует процессором: видеокарта должна считаться программной');
    const at = where === 'card' ? await dexPoint(page) : await panelPoint(page);
    await page.evaluate(({ kind, at, power }) => /** @type {any} */ (window).__stand.strikeAt({ kind, x: at.x, y: at.y, power }), { kind, at, power });
    let was = 0;
    for (const t of [250, 900]) {
      await advance(page, t - was);
      was = t;
      const off = await shot([]);
      const def = await shot(DEFAULT);
      assert.equal(def.hash, off.hash, `${kind}, ${t} мс: с ускорениями картинка другая`);
      assert.ok(def.px <= off.px, `${kind}, ${t} мс: с ускорениями закрашено больше: ${def.px} против ${off.px}`);
      assert.equal(def.masks, 0, `${kind}, ${t} мс: на программной видеокарте трафарет детей включился сам`);
      for (const on of VARIANTS) {
        const v = await shot(on);
        assert.equal(v.hash, off.hash, `${kind}, ${t} мс: с ускорениями ${on.join('+')} картинка другая`);
        assert.ok(v.px <= off.px + 1, `${kind}, ${t} мс: с ускорениями ${on.join('+')} закрашено больше: ${v.px} против ${off.px}`);
        if (on.includes('force') && kind !== 'pierce') assert.ok(v.masks >= 1, `${kind}, ${t} мс, ${on.join('+')}: детей в трафарете не отметили`);
      }
      if (kind === 'blunt') assert.ok(def.px < off.px * 0.6, `дробящий, ${t} мс: за краем тел закрашено почти столько же: ${def.px} против ${off.px}`);
      // на настоящей видеокарте трафарет детей включается сам, только когда покрытия большие и плотные
      const real = await shot([...DEFAULT, 'real']);
      assert.equal(real.hash, off.hash, `${kind}, ${t} мс: как на настоящей видеокарте картинка другая`);
      gate.push(`${kind}/${where}/${t}: ${real.masks}`);
      if (where === 'panel') {
        const cut = await shot(['kids', 'force']);
        assert.ok(cut.px < off.px, `${kind} по панели, ${t} мс: под карточками закрашено столько же: ${cut.px} против ${off.px}`);
      }
    }
  }
  // дробящий: пыль во всю панель — окупается; укол в одну карточку (маленький, и детей у карточки нет) — нет
  assert.ok(gate.some((g) => g.startsWith('blunt/') && !g.endsWith(': 0')), `дробящий: трафарет детей сам не включился: ${gate.join(', ')}`);
  assert.ok(gate.filter((g) => g.startsWith('pierce/')).every((g) => g.endsWith(': 0')), `колющий по карточке: трафарет детей включился зря: ${gate.join(', ')}`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('стенд: ?off=… выключает ускорения движка, ?on=… включает', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=3&off=kids,cache,nope');
  await waitReady(page);
  const tune = await page.evaluate(() => ({ .../** @type {any} */ (window).__stand.strikes.overlay.meter.tune }));
  assert.deepEqual(tune, { scissor: true, kids: false, split: false, cache: false, force: false, soft: null });
  await page.goto(stand.url + '?clock=virtual&seed=3&on=split,nope');
  await waitReady(page);
  const on = await page.evaluate(() => ({ .../** @type {any} */ (window).__stand.strikes.overlay.meter.tune }));
  assert.deepEqual(on, { scissor: true, kids: true, split: true, cache: true, force: false, soft: null });
  assert.deepEqual(errors, []);
  await context.close();
});

test('стенд: ?perf=1 показывает счётчики и кнопку «Замер»; без него файл измерителя не грузится', async () => {
  const context = await stand.browser.newContext(light());
  const page = await context.newPage();
  const errors = watchErrors(page);
  /** @type {string[]} */
  const loaded = [];
  page.on('request', (q) => loaded.push(q.url()));
  await page.goto(stand.url + '?clock=virtual&seed=3');
  await waitReady(page);
  await advance(page, 100);
  assert.ok(!loaded.some((u) => u.includes('perf.js')), 'файл измерителя загрузился без ?perf');
  assert.equal(await page.locator('button', { hasText: 'Замер' }).count(), 0);

  await page.goto(stand.url + '?clock=virtual&seed=3&perf=1');
  await waitReady(page);
  await page.waitForFunction(() => /** @type {any} */ (window).__stand.perf);
  assert.equal(await page.locator('button', { hasText: 'Замер' }).count(), 1, 'нет кнопки «Замер»');
  const k = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return S.perf.profileKind(S, 'fire', { ms: 1 });
  });
  assert.ok(k.frames > 30 && k.mpx[1] > 0 && k.calls[1] > 0 && k.heavy && k.heavy.top.length, JSON.stringify(k));
  assert.ok(k.scale.length >= 1 && k.curve.length >= 3, 'нет кривой времени или замера по чёткости');
  // начало удара по частям: первый удар, повтор, после смены карточки — по восемь первых кадров
  assert.deepEqual([k.start.length, k.again.length, k.fresh.length], [8, 8, 8], `начало удара: ${JSON.stringify([k.start, k.again, k.fresh])}`);
  const idle = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return { awake: S.world.awake, busy: S.strikes.busy };
  });
  assert.deepEqual(idle, { awake: false, busy: false }, 'после замера мир не уснул');
  assert.deepEqual(errors, []);
  await context.close();
});

test('прогрев: материалы прорисованы на загрузке, карточки сняты заранее, картинка та же точка в точку', async () => {
  // С3 (PERF.md, «Начало удара»): с ?warm=1 каждый материал уже рисовал во всех сочетаниях,
  // и первый удар не заставляет видеокарту его достраивать. Картинка от прогрева не зависит.
  const KINDS = ['blunt', 'necro', 'acid', 'cold', 'force'];
  /** @param {string} warm */
  const run = async (warm) => {
    const context = await stand.browser.newContext(light());
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(stand.url + `?clock=virtual&seed=3&warm=${warm}`);
    await waitReady(page);
    await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
    const at = await dexPoint(page);
    /** @type {{firsts: number, hash: string}[]} */
    const out = [];
    for (const kind of KINDS) {
      const firsts = await page.evaluate(
        ({ kind, at }) => {
          const S = /** @type {any} */ (window).__stand;
          const M = S.strikes.overlay.meter;
          M.on = true;
          S.strikeAt({ kind, x: at.x, y: at.y, power: 3 });
          let n = 0;
          for (let f = 0; f < 12; f++) {
            S.clock.advance(1000 / 60);
            n += M.last.firsts;
          }
          M.on = false;
          return n;
        },
        { kind, at },
      );
      out.push({ firsts, hash: await inkHash(page) });
      await page.evaluate(() => {
        const S = /** @type {any} */ (window).__stand;
        S.strikes.clear();
        for (let i = 0; i < 900 && (S.world.awake || S.strikes.busy); i++) S.clock.advance(1000 / 60);
      });
    }
    const snapped = await page.evaluate(() => /** @type {any} */ (window).__stand.strikes.overlay.meter.presnapping);
    assert.deepEqual(errors, []);
    await context.close();
    return { out, snapped };
  };
  const cold = await run('0');
  const warm = await run('1');
  assert.equal(cold.snapped, false, 'без прогрева страница не должна снимать карточки сама');
  assert.equal(warm.snapped, true, 'с прогревом страница снимает карточки заранее');
  assert.ok(cold.out.every((k) => k.firsts > 0), `без прогрева первый удар должен достраивать материал: ${JSON.stringify(cold.out.map((k) => k.firsts))}`);
  assert.deepEqual(
    warm.out.map((k) => k.firsts),
    KINDS.map(() => 0),
    'с прогревом первый удар не должен рисовать материалом впервые',
  );
  assert.deepEqual(
    warm.out.map((k) => k.hash),
    cold.out.map((k) => k.hash),
    'прогрев изменил картинку',
  );
});
