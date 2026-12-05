// Мир живой панели без браузера: отдача, возврат на место, сон, волна, вес,
// упоры, стены, столкновения, честное повторение с зерном (план 4.4 и 4.8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standWorld, standWorldOn, gapClock } from './layout.js';
import { hit, push, quake, pull, hold, WAVE_SPEED } from '../../engine/body/forces.js';
import { virtualClock } from '../../engine/body/clock.js';
import { KINDS } from '../../engine/body/kinds.js';
import { rectGap } from '../../engine/body/world.js';

/** @param {ReturnType<typeof standWorld>['world']} world @param {string} name */
const body = (world, name) => {
  const b = world.bodies.find((x) => x.name === name);
  if (!b) throw new Error('нет тела ' + name);
  return b;
};

/** Все тела стоят ровно на месте, мир спит, кадров никто не просит. */
function assertRest({ world, clock }, msg = '') {
  for (const b of world.bodies) {
    assert.equal(b.moving, false, `${msg}${b.name} ещё движется`);
    for (let i = 0; i < b.p.length; i++) {
      assert.equal(b.p[i], 0, `${msg}${b.name}: канал ${i} не вернулся в ноль (${b.p[i]})`);
      assert.equal(b.v[i], 0, `${msg}${b.name}: скорость канала ${i} не ноль`);
    }
  }
  assert.equal(world.awake, false, `${msg}мир не уснул`);
  assert.equal(clock.pending(), 0, `${msg}мир всё ещё просит кадры`);
}

test('отдача: удар силы 3 — панель сдвинулась ≥ 2 px к 80 мс и вернулась в ноль к 700 мс', () => {
  const w = standWorld();
  const panel = body(w.world, 'panel');
  const card = body(w.world, 'card4');
  hit(w.world, { x: card.rect.x + card.rect.w * 0.7, y: card.rect.y + card.rect.h * 0.4, power: 3 });
  let maxBy80 = 0;
  for (let t = 0; t < 80; t += w.clock.frameMs) {
    w.clock.advance(w.clock.frameMs);
    maxBy80 = Math.max(maxBy80, Math.hypot(panel.p[0], panel.p[1]));
  }
  assert.ok(maxBy80 >= 2, `панель сдвинулась только на ${maxBy80.toFixed(2)} px`);
  w.clock.advance(700 - 80);
  assertRest(w, 'к 700 мс: ');
});

test('мир спит: без воздействий кадров нет; после удара засыпает сам и сообщает', () => {
  const w = standWorld();
  assert.equal(w.clock.pending(), 0);
  w.clock.advance(3000);
  assert.equal(w.clock.pending(), 0, 'в покое мир не должен просить кадры');
  let wakes = 0;
  /** @type {any[]} */
  const sleeps = [];
  w.world.on('wake', () => wakes++);
  w.world.on('sleep', (s) => sleeps.push(s));
  hit(w.world, { x: 185, y: 200, power: 4 });
  w.clock.runUntilIdle(2000);
  assert.equal(wakes, 1);
  assert.equal(sleeps.length, 1);
  assert.ok(sleeps[0].frames > 5 && sleeps[0].ms < 1000, `проснулся на ${sleeps[0].ms} мс`);
  assertRest(w);
});

test('волна: дальнее тело начинает двигаться позже ближнего, по скорости волны', () => {
  const w = standWorld();
  const near = body(w.world, 'card1');
  const far = body(w.world, 'tab3');
  /** @type {Map<string, number>} */
  const reached = new Map();
  w.world.on('reach', (b) => {
    if (!reached.has(b.name)) reached.set(b.name, w.world.time);
  });
  const x = 30;
  const y = 100;
  hit(w.world, { x, y, power: 3 });
  w.clock.runUntilIdle();
  const dFar = Math.hypot(far.rect.x - x, far.rect.y - y);
  assert.ok((reached.get(near.name) ?? 0) < (reached.get(far.name) ?? 0), 'дальнее тело дёрнулось раньше ближнего');
  assert.ok((reached.get(far.name) ?? 0) >= dFar / WAVE_SPEED - 20, 'волна дошла до дальнего тела слишком быстро');
  assert.equal(reached.size, w.world.bodies.filter((b) => !b.k.fixed).length, 'волна дошла не до всех тел');
});

test('вес: от одного толчка лёгкая фишка летит дальше карточки, карточка дальше панели', () => {
  const w = standWorld();
  /** @type {Record<string, number>} */
  const peak = {};
  push(w.world, { dir: { x: 1, y: 0 }, power: 2, x: 0, y: 250 });
  for (let i = 0; i < 60; i++) {
    w.clock.advance(w.clock.frameMs);
    for (const b of w.world.bodies) peak[b.name] = Math.max(peak[b.name] ?? 0, Math.hypot(b.p[0], b.p[1]));
  }
  const avg = (/** @type {string} */ kind) => {
    const bs = w.world.bodies.filter((b) => b.kind === kind);
    return bs.reduce((s, b) => s + peak[b.name], 0) / bs.length;
  };
  assert.ok(avg('chip') > avg('card'), `фишки ${avg('chip').toFixed(1)} не дальше карточек ${avg('card').toFixed(1)}`);
  assert.ok(avg('card') > avg('panel'), `карточки ${avg('card').toFixed(1)} не дальше панели ${avg('panel').toFixed(1)}`);
});

test('направление: толчок вправо двигает всё вправо, втягивание — к точке', () => {
  const w = standWorld();
  push(w.world, { dir: { x: 1, y: 0 }, power: 3 });
  /** @type {Record<string, {max: number, min: number}>} */
  const ext = {};
  for (let i = 0; i < 40; i++) {
    w.clock.advance(w.clock.frameMs);
    for (const b of w.world.bodies) {
      const e = (ext[b.name] ??= { max: 0, min: 0 });
      e.max = Math.max(e.max, b.p[0]);
      e.min = Math.min(e.min, b.p[0]);
    }
  }
  for (const b of w.world.bodies) {
    if (b.k.fixed) continue;
    const e = ext[b.name];
    assert.ok(e.max > 0.3 && e.max > -e.min, `${b.name} поехало не вправо (${e.max.toFixed(2)} / ${e.min.toFixed(2)})`);
  }
  w.clock.runUntilIdle();
  assertRest(w, 'после толчка: ');

  const card = body(w.world, 'card2');
  const cx = card.rect.x + card.rect.w / 2;
  const cy = card.rect.y + card.rect.h / 2;
  pull(w.world, { x: 30, y: cy, power: 4 });
  // волна втягивания доходит до карточки за ~85 мс, ещё ~40 мс на разгон
  w.clock.advance(130);
  assert.ok(card.p[0] < 0, 'карточка справа не потянулась влево к точке');
  assert.ok(Math.abs(card.p[1]) < Math.abs(card.p[0]) + 1, `тянет не туда (x ${card.p[0]}, y ${card.p[1]}, центр ${cx},${cy})`);
  w.clock.runUntilIdle();
  assertRest(w, 'после втягивания: ');
});

test('упоры, стены и соседи: при сильных ударах тела не выходят за свой ход, раму и друг в друга', () => {
  const w = standWorld({ seed: 11 });
  const rnd = mulberry(5);
  const F = w.world.frame;
  const pairs = [];
  const bs = w.world.bodies.filter((b) => b.collide);
  for (let i = 0; i < bs.length; i++)
    for (let j = i + 1; j < bs.length; j++)
      if (bs[i].parent === bs[j].parent && rectGap(bs[i].rect, bs[j].rect) >= 0.5) pairs.push([bs[i], bs[j]]);

  for (let n = 0; n < 60; n++) {
    const kind = n % 4;
    const P = 3 + 2 * rnd();
    if (kind === 0) hit(w.world, { x: rnd() * F.w, y: rnd() * F.h, power: P });
    if (kind === 1) push(w.world, { dir: { x: rnd() - 0.5, y: rnd() - 0.5 }, power: P, x: rnd() * F.w, y: rnd() * F.h });
    if (kind === 2) quake(w.world, { power: P });
    if (kind === 3) hit(w.world, { x: rnd() * F.w, y: rnd() * F.h, power: 5, dir: { x: rnd() - 0.5, y: 1 } });
    for (let f = 0; f < 8; f++) {
      w.clock.advance(w.clock.frameMs);
      for (const b of w.world.bodies) {
        if (b.k.fixed) continue;
        const k = b.k;
        for (const v of b.p) assert.ok(Number.isFinite(v), `${b.name}: число сломалось`);
        assert.ok(Math.hypot(b.p[0], b.p[1]) <= k.move + 0.01, `${b.name} уехало за упор`);
        assert.ok(Math.abs(b.p[2]) <= k.rot + 0.01, `${b.name} повернулось за упор`);
        assert.ok(Math.abs(b.p[3]) <= k.tilt + 0.01 && Math.abs(b.p[4]) <= k.tilt + 0.01, `${b.name} наклонилось за упор`);
        if (b.wall) {
          const o = w.world.offset(b);
          const r = b.rect;
          assert.ok(r.x + o.x >= F.x - 0.6 && r.x + r.w + o.x <= F.x + F.w + 0.6, `${b.name} вылезло за раму сбоку`);
          assert.ok(r.y + o.y >= F.y - 0.6 && r.y + r.h + o.y <= F.y + F.h + 0.6, `${b.name} вылезло за раму сверху или снизу`);
        }
      }
      for (const [a, b] of pairs) {
        const ra = { ...a.rect, x: a.rect.x + a.p[0], y: a.rect.y + a.p[1] };
        const rb = { ...b.rect, x: b.rect.x + b.p[0], y: b.rect.y + b.p[1] };
        assert.ok(rectGap(ra, rb) > -1.5, `${a.name} и ${b.name} вошли друг в друга на ${(-rectGap(ra, rb)).toFixed(1)} px`);
      }
    }
  }
  w.clock.advance(1500);
  assertRest(w, 'после бури: ');
});

test('кинды: самый большой ход как в плане (панель 6, карточка 14, фишка 24)', () => {
  assert.equal(KINDS.panel.move, 6);
  assert.equal(KINDS.card.move, 14);
  assert.equal(KINDS.chip.move, 24);
});

test('с зерном мир повторяется кадр в кадр', () => {
  const run = () => {
    const w = standWorld({ seed: 42 });
    hit(w.world, { x: 120, y: 160, power: 4 });
    quake(w.world, { power: 2 });
    const out = [];
    for (let i = 0; i < 30; i++) {
      w.clock.advance(w.clock.frameMs);
      out.push(w.world.bodies.map((b) => [...b.p].map((v) => v.toFixed(6)).join(',')).join('|'));
    }
    return out;
  };
  assert.deepEqual(run(), run());
});

test('без движения (prefers-reduced-motion): тела стоят, но мир знает, куда пришёл удар', () => {
  const w = standWorld({ still: true });
  let reached = 0;
  w.world.on('reach', () => reached++);
  hit(w.world, { x: 185, y: 200, power: 5 });
  quake(w.world, { power: 5 });
  w.clock.runUntilIdle();
  assert.ok(reached > 20, 'события «волна дошла» должны приходить и без движения');
  assertRest(w);
});

test('держать: тела тянутся к пальцу и стоят под натяжением; отпустил — пружинят назад и мир засыпает', () => {
  const w = standWorld();
  const card = body(w.world, 'card0');
  const x = card.rect.x + card.rect.w + 40;
  const y = card.rect.y + card.rect.h / 2;
  const h = hold(w.world, { x, y, power: 4 });
  w.clock.advance(400);
  assert.ok(card.p[0] > 1, `карточка не потянулась к пальцу (${card.p[0].toFixed(2)})`);
  const before = card.p[0];
  w.clock.advance(400);
  assert.ok(Math.abs(card.p[0] - before) < 0.6, 'под пальцем тело должно стоять, а не качаться');
  assert.ok(w.clock.pending() > 0, 'пока держат, мир не спит');
  h.end();
  w.clock.advance(60);
  assert.ok(card.p[0] < before, 'отпустили — тело не пошло назад');
  w.clock.runUntilIdle(2000);
  assertRest(w, 'после отпускания: ');
});

test('виртуальные часы: кадры ровно через 1/60 с, остаток копится', () => {
  const c = virtualClock();
  /** @type {number[]} */
  const ts = [];
  const loop = (/** @type {number} */ t) => {
    ts.push(t);
    if (ts.length < 10) c.frame(loop);
  };
  c.frame(loop);
  c.advance(10);
  assert.equal(ts.length, 0);
  c.advance(10);
  assert.equal(ts.length, 1);
  c.advance(1000);
  for (let i = 1; i < ts.length; i++) assert.ok(Math.abs(ts[i] - ts[i - 1] - 1000 / 60) < 1e-6);
  assert.equal(c.pending(), 0);
});

test('после любого воздействия всё встаёт на место за 1 секунду', () => {
  for (const act of ['hit', 'push', 'quake', 'pull', 'dirhit']) {
    for (const P of [1, 3, 5]) {
      const w = standWorld({ seed: P * 13 });
      if (act === 'hit') hit(w.world, { x: 60, y: 120, power: P });
      if (act === 'dirhit') hit(w.world, { x: 300, y: 300, power: P, dir: { x: -1, y: 0.3 } });
      if (act === 'push') push(w.world, { dir: { x: 0.3, y: 1 }, power: P });
      if (act === 'quake') quake(w.world, { power: P });
      if (act === 'pull') pull(w.world, { x: 185, y: 250, power: P });
      w.clock.advance(1000);
      assertRest(w, `${act} силы ${P}: `);
    }
  }
});

/** @param {number} seed */
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('экономия батареи (30 кадров в секунду) — не слабый телефон: качество остаётся высоким', () => {
  const w = standWorld({ frameMs: 1000 / 30 });
  hit(w.world, { x: 185, y: 200, power: 4 });
  for (let i = 0; i < 40; i++) {
    w.clock.advance(w.clock.frameMs);
    assert.equal(w.world.quality, 'high', `кадр ${i}: ровные 33 мс сочтены слабым телефоном`);
  }
  assert.ok(Math.abs(w.world.frameStep - 1000 / 30) < 0.01, `шаг экрана ${w.world.frameStep}`);
  assert.ok(w.world.slowLimit > 45, `предел долгого кадра ${w.world.slowLimit} — должен быть от шага экрана`);
});

// Замер с айфона Алексея 2026-12-04: в Safari после опоздавшего кадра следующий
// приходит раньше срока («шаг экрана» в отчёте вышел 5 и 7 мс). Один такой кадр
// не должен становиться шагом экрана: иначе предел долгого кадра падает до 20 мс,
// и телефон в режиме экономии батареи (каждый кадр 33 мс) признаётся слабым.
test('экономия батареи: опоздавший кадр и догоняющий за ним не делают телефон слабым', () => {
  const clock = gapClock();
  const w = standWorldOn(clock);
  const step = 1000 / 30;
  hit(w.world, { x: 185, y: 200, power: 4 });
  // кадр опоздал (60 мс вместо 33), следующий пришёл раньше срока: вместе ровно два шага
  const gaps = [...Array(8).fill(step), 60, 2 * step - 60, ...Array(30).fill(step)];
  gaps.forEach((gap, i) => {
    hit(w.world, { x: 185, y: 200, power: 1 });
    clock.step(gap);
    assert.equal(w.world.quality, 'high', `кадр ${i} (${gap.toFixed(1)} мс): телефон сочтён слабым`);
  });
  assert.ok(Math.abs(w.world.frameStep - step) < 0.5, `шаг экрана ${w.world.frameStep}: догоняющий кадр принят за шаг экрана`);
  assert.ok(w.world.slowLimit > 45, `предел долгого кадра ${w.world.slowLimit}`);
});

test('шаг экрана: одинокий короткий кадр не в счёт, восемь ровных коротких — новый шаг', () => {
  const clock = gapClock();
  const w = standWorldOn(clock);
  const run = (/** @type {number[]} */ gaps) => {
    for (const gap of gaps) {
      hit(w.world, { x: 185, y: 200, power: 1 });
      clock.step(gap);
    }
  };
  // экран 60 Гц: кадр опоздал (28 мс), следующий догнал (5,3 мс) — вместе два шага
  run([...Array(6).fill(1000 / 60), 28, 5.33, ...Array(6).fill(1000 / 60)]);
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `шаг экрана ${w.world.frameStep}`);
  assert.ok(Math.abs(w.world.slowLimit - (1000 / 60) * 1.45) < 0.01, `предел долгого кадра ${w.world.slowLimit}`);
  // экран и правда стал быстрее (120 Гц): восемь ровных коротких кадров — шаг новый
  run(Array(8).fill(1000 / 120));
  assert.ok(Math.abs(w.world.frameStep - 1000 / 120) < 0.01, `шаг экрана ${w.world.frameStep} после перехода на 120 Гц`);
  assert.equal(w.world.slowLimit, 20, 'на быстром экране предел долгого кадра 20 мс');
});

test('шаг экрана: пара кадров через сон мира не считается ровной', () => {
  const clock = gapClock();
  const w = standWorldOn(clock);
  hit(w.world, { x: 185, y: 200, power: 1 });
  for (let i = 0; i < 6; i++) clock.step(1000 / 60);
  const before = w.world.frameStep;
  assert.ok(Math.abs(before - 1000 / 60) < 0.01, `шаг экрана ${before}`);
  // до сна кадры идут неровно (6 и 10 мс по очереди: парой не становятся)
  let last = 0;
  for (let i = 0; i < 2000 && w.world.awake; i++) {
    last = i % 2 ? 10 : 6;
    clock.step(last);
  }
  assert.equal(w.world.awake, false, 'мир не уснул');
  assert.equal(w.world.frameStep, before, 'неровные кадры стали шагом экрана');
  // после сна первый же промежуток совпал с последним до сна: это не два кадра подряд
  hit(w.world, { x: 185, y: 200, power: 1 });
  clock.step(1000 / 60);
  clock.step(last);
  clock.step(1000 / 60);
  assert.equal(w.world.frameStep, before, 'кадр до сна и кадр после сна сочтены ровной парой');
});

// ───── С12: шаг экрана умеет расти (экономия батареи посреди игры) ─────

/**
 * Мир с пробой шага экрана на часах с заданными промежутками.
 * Возвращает мир, часы и помощники: удар с кадрами по gap мс, сон по gap мс.
 */
function probeWorld() {
  const clock = gapClock();
  const w = standWorldOn(clock, { stepProbe: true });
  // проба при запуске: экран 60 Гц, страница в покое
  for (let i = 0; i < 12 && clock.pending(); i++) clock.step(1000 / 60);
  /** Удар и n кадров по gap мс (каждый кадр с работой). */
  const work = (/** @type {number} */ gap, n = 20) => {
    hit(w.world, { x: 185, y: 200, power: 2 });
    for (let i = 0; i < n; i++) {
      hit(w.world, { x: 185, y: 200, power: 1 });
      clock.step(gap);
    }
  };
  /** Дать миру уснуть: кадры по gap мс, пока он просит. Сколько кадров попросил. */
  const rest = (/** @type {number} */ gap) => {
    let n = 0;
    for (; n < 3000 && clock.pending(); n++) clock.step(gap);
    assert.equal(w.world.awake, false, 'мир не уснул');
    return n;
  };
  return { ...w, clock, work, rest };
}

test('С12: экономию батареи включили посреди игры — шаг экрана вырос в покое, предел долгого кадра от 33 мс', () => {
  const w = probeWorld();
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `при запуске шаг экрана ${w.world.frameStep}`);
  assert.equal(w.world.stepSure, true, 'шаг экрана при запуске не подтверждён');
  let ups = 0;
  w.world.on('stepup', () => ups++);
  // два удара при 60 Гц
  for (let k = 0; k < 2; k++) {
    w.work(1000 / 60);
    w.rest(1000 / 60);
  }
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `шаг экрана ${w.world.frameStep}`);
  assert.equal(ups, 0);
  // включили экономию батареи: экран отдаёт 30 кадров в секунду
  w.work(1000 / 30);
  assert.ok(w.world.slowLimit < 30, 'до пробы в покое предел ещё от 60 Гц (кадры с работой шаг не поднимают)');
  w.rest(1000 / 30);
  assert.ok(Math.abs(w.world.frameStep - 1000 / 30) < 0.01, `после пробы в покое шаг экрана ${w.world.frameStep}, ждали 33,3`);
  assert.ok(w.world.slowLimit > 45, `предел долгого кадра ${w.world.slowLimit}`);
  assert.equal(ups, 1, 'событие «шаг вырос» должно прийти один раз');
  // следующие удары при 30 Гц: ни одного долгого кадра, и пробы больше нет
  w.work(1000 / 30);
  assert.equal(w.world._longs, 0, 'кадры по 33 мс при экране 30 Гц сочтены долгими');
  const n = w.rest(1000 / 30);
  assert.ok(n < 120, `сон занял ${n} кадров`);
  assert.equal(ups, 1);
  // экономию выключили: кадры с работой опускают шаг обратно сами
  w.work(1000 / 60);
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `шаг экрана ${w.world.frameStep} после выхода из экономии`);
});

test('С12: удар без долгих кадров — без пробы, мир засыпает сразу', () => {
  const a = probeWorld();
  a.work(1000 / 60);
  const withProbe = a.rest(1000 / 60);
  // тот же удар на мире без пробы
  const clock = gapClock();
  const b = standWorldOn(clock, { stepProbe: false });
  hit(b.world, { x: 185, y: 200, power: 2 });
  for (let i = 0; i < 20; i++) {
    hit(b.world, { x: 185, y: 200, power: 1 });
    clock.step(1000 / 60);
  }
  let n = 0;
  for (; n < 3000 && clock.pending(); n++) clock.step(1000 / 60);
  assert.equal(withProbe, n, 'после удара без долгих кадров мир просил лишние кадры');
});

test('С12: слабый телефон (экран 60 Гц, кадры с работой по 33 мс) — проба в покое шаг не поднимает', () => {
  const w = probeWorld();
  let ups = 0;
  w.world.on('stepup', () => ups++);
  for (let k = 0; k < 3; k++) {
    w.work(1000 / 30);
    w.rest(1000 / 60); // в покое телефон успевает за экраном
  }
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `шаг экрана ${w.world.frameStep}`);
  assert.ok(w.world.slowLimit < 30, `предел долгого кадра ${w.world.slowLimit}`);
  assert.equal(ups, 0, 'слабый телефон принят за экран 30 Гц');
});

test('С12: новый удар посреди пробы — проба брошена, шаг прежний, удар идёт с чистого листа', () => {
  const w = probeWorld();
  w.work(1000 / 30); // долгие кадры: после них будет проба
  // мир доделал удар и начал пробу; ждём, пока он перестанет двигаться
  let i = 0;
  for (; i < 3000 && !w.world._probing; i++) w.clock.step(1000 / 60);
  assert.equal(w.world._probing, true, 'проба не началась');
  w.clock.step(1000 / 30);
  w.clock.step(1000 / 30);
  let sleeps = 0;
  w.world.on('sleep', () => sleeps++);
  hit(w.world, { x: 185, y: 200, power: 2 });
  assert.equal(w.world._probing, false, 'проба не брошена');
  assert.equal(sleeps, 1, 'прошлый удар не закрылся сном');
  assert.equal(w.world.awake, true);
  assert.equal(w.clock.pending(), 1, 'просьб о кадре должно быть ровно одна');
  assert.ok(Math.abs(w.world.frameStep - 1000 / 60) < 0.01, `шаг экрана ${w.world.frameStep}`);
  w.rest(1000 / 60);
});

test('С12: короткие кадры Safari (21, 14, 14, 14, 16) не становятся шагом экрана', () => {
  const clock = gapClock();
  const w = standWorldOn(clock);
  const run = (/** @type {number[]} */ gaps) => {
    for (const gap of gaps) {
      hit(w.world, { x: 185, y: 200, power: 1 });
      clock.step(gap);
    }
  };
  const f = 1000 / 60;
  run(Array(10).fill(f));
  // из второго замера с айфона Алексея (2026-12-05): шаг выходил 14–15 мс
  run([21, 14, 14, 14, 16, f, f, f, 21, 14, 14, 15, f, f]);
  // середина восьми может чуть опуститься (16,4), но не до 14: так было с правилом двух кадров
  assert.ok(w.world.frameStep > 15.5 && w.world.frameStep <= f + 0.01, `шаг экрана ${w.world.frameStep}, экран 16,7`);
});

// Замер Алексея из Safari в энергосбережении (2026-12-05): шаг записан 33 мс по
// первым кадрам, а экран перешёл на 42 (24 кадра в секунду). Долгих кадров нет
// (предел 48), но запас всего 6 мс: пара коротких кадров опустила бы предел.
test('С12: экран перешёл с 33 на 42 мс без долгих кадров — шаг перемерен в покое, предел от 42', () => {
  const clock = gapClock();
  const w = standWorldOn(clock, { stepProbe: true });
  for (let i = 0; i < 12 && clock.pending(); i++) clock.step(1000 / 30);
  assert.ok(Math.abs(w.world.frameStep - 1000 / 30) < 0.01, `при запуске шаг экрана ${w.world.frameStep}`);
  hit(w.world, { x: 185, y: 200, power: 2 });
  for (let i = 0; i < 20; i++) {
    hit(w.world, { x: 185, y: 200, power: 1 });
    clock.step(42);
  }
  assert.equal(w.world._longs, 0, 'кадры по 42 мс при пределе 48 не долгие');
  for (let n = 0; n < 3000 && clock.pending(); n++) clock.step(42);
  assert.equal(w.world.awake, false);
  assert.ok(Math.abs(w.world.frameStep - 42) < 0.01, `шаг экрана ${w.world.frameStep}, ждали 42`);
  assert.ok(w.world.slowLimit > 60, `предел долгого кадра ${w.world.slowLimit}`);
});
