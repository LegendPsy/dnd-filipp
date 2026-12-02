// Общий ответ мира на 13 видов урона без браузера (план 4.8, строка B3):
//  — таблица: все 13 видов по порядку, у каждого своё имя, движение, рисунок
//    и ответ кубика; рисунки и покрытия кубика существуют;
//  — только светлое: все цвета таблицы и покрытий кубика светлые, тёмный
//    цвет рисовать нельзя (col бросает ошибку);
//  — нет близнецов: ни у двух видов не совпадает рисунок, движение панели
//    у каждого пары видов заметно разное;
//  — каждый вид двигает тела, после всех продолжений всё ровно на месте,
//    мир спит, кадров никто не просит;
//  — лёд сковывает: тело под ударом холода стоит на месте до трещины;
//  — без движения (prefers-reduced-motion) ни одно тело не двигается;
//  — с одним зерном удар повторяется точь-в-точь.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standWorld } from './layout.js';
import { DAMAGE, DAMAGE_ORDER, damageKinds } from '../../engine/body/react.js';
import { strikeMotion, lockTimes } from '../../engine/body/damage.js';
import { PAINT, LIGHT_MIN, col } from '../../engine/body/paint.js';
import { COAT } from '../../engine/body/dice/draw.js';
import { CH } from '../../engine/body/kinds.js';

/** @param {ReturnType<typeof standWorld>['world']} world @param {string} name */
const body = (world, name) => {
  const b = world.bodies.find((x) => x.name === name);
  if (!b) throw new Error('нет тела ' + name);
  return b;
};

/** Точка удара: середина левой верхней карточки. */
const AT = { x: 22 + 53, y: 88 + 60 };

/** @param {ReturnType<typeof standWorld>} w @param {string} msg */
function assertRest({ world, clock }, msg) {
  for (const b of world.bodies) {
    assert.equal(b.moving, false, `${msg}: ${b.name} ещё движется`);
    for (let i = 0; i < b.p.length; i++) assert.equal(b.p[i], 0, `${msg}: ${b.name}, канал ${i} не в нуле (${b.p[i]})`);
  }
  assert.equal(world.awake, false, `${msg}: мир не уснул`);
  assert.equal(clock.pending(), 0, `${msg}: мир всё ещё просит кадры`);
}

test('таблица: 13 видов по порядку, у каждого имя, движение, рисунок и ответ кубика', () => {
  assert.deepEqual([...DAMAGE_ORDER].sort(), Object.keys(DAMAGE).sort(), 'порядок и таблица не совпадают');
  assert.equal(DAMAGE_ORDER.length, 13);
  assert.deepEqual(
    damageKinds().map((k) => k.id),
    [...DAMAGE_ORDER],
  );
  const names = new Set();
  for (const id of DAMAGE_ORDER) {
    const K = DAMAGE[id];
    assert.equal(K.id, id);
    assert.ok(K.name.length >= 2 && !K.name.includes('.'), `${id}: имя без сокращений`);
    names.add(K.name);
    assert.ok(K.say.length > 10, `${id}: нет описания`);
    assert.ok(K.move.act === 'hit' || K.move.act === 'cut', `${id}: непонятное движение`);
    if (K.look.coat) assert.ok(PAINT[K.look.coat], `${id}: нет покрытия ${K.look.coat}`);
    for (const n of K.look.burst) assert.ok(PAINT[n], `${id}: нет рисунка ${n}`);
    for (const n of K.die.around) assert.ok(PAINT[n], `${id}: нет рисунка у кубика ${n}`);
    if (K.die.coat) assert.ok(COAT[K.die.coat.ch], `${id}: нет покрытия кубика ${K.die.coat.ch}`);
    assert.ok(K.look.burst.length || K.look.coat, `${id}: на теле ничего не видно`);
  }
  assert.equal(names.size, 13, 'имена видов повторяются');
});

test('только светлое: все цвета таблицы и покрытий кубика светлые, тёмное рисовать нельзя', () => {
  /** @param {number[]} c @param {string} what */
  const light = (c, what) => assert.ok(Math.max(...c) >= LIGHT_MIN, `${what}: тёмный цвет ${c.join(',')}`);
  for (const id of DAMAGE_ORDER) {
    light(DAMAGE[id].glow, `${id}.glow`);
    light(DAMAGE[id].core, `${id}.core`);
  }
  for (const [ch, c] of Object.entries(COAT)) {
    light(c.lo, `кубик ${ch}.lo`);
    light(c.hi, `кубик ${ch}.hi`);
    light(c.edge, `кубик ${ch}.edge`);
  }
  assert.throws(() => col([40, 30, 50], 1), 'тёмный цвет прошёл проверку');
  assert.throws(() => col([0, 0, 0], 0.4), 'чёрный цвет прошёл проверку');
  assert.match(col([255, 240, 200], 0.5), /^rgba\(/);
});

test('нет близнецов: у каждого вида свой рисунок', () => {
  const seen = new Map();
  for (const id of DAMAGE_ORDER) {
    const K = DAMAGE[id];
    const key = JSON.stringify([K.look.coat, K.look.burst, K.die.coat?.ch ?? null, K.die.around]);
    assert.ok(!seen.has(key), `${id} рисуется так же, как ${seen.get(key)}`);
    seen.set(key, id);
  }
});

/**
 * Удар видом урона по карточке; след движения: насколько далеко ушли тела
 * (доли их пределов) и сколько раз карточка меняла направление.
 * @param {string} kind
 */
function motion(kind, o = {}) {
  const w = standWorld({ seed: 3, ...o });
  const names = ['card0', 'card1', 'card4', 'panel', 'chip0'];
  const bs = names.map((n) => body(w.world, n));
  const tr = names.map(() => [0, 0, 0, 0]);
  let slept = /** @type {any} */ (null);
  w.world.on('sleep', (/** @type {any} */ s) => (slept = s));
  strikeMotion(w.world, { kind, ...AT, power: 3 });
  let turns = 0;
  let prev = 0;
  for (let t = 0; t < 4000 && !slept; t += 16) {
    w.clock.advance(16);
    bs.forEach((b, i) => {
      const m = tr[i];
      m[0] = Math.max(m[0], Math.hypot(b.p[CH.X], b.p[CH.Y]) / (b.k.move || 1));
      m[1] = Math.max(m[1], Math.abs(b.p[CH.R]) / (b.k.rot || 1));
      m[2] = Math.max(m[2], Math.abs(b.p[CH.S]) / (b.k.press || 1));
      m[3] = Math.max(m[3], (Math.abs(b.p[CH.TX]) + Math.abs(b.p[CH.TY])) / (b.k.tilt || 1));
    });
    const x = bs[0].p[CH.X];
    if (Math.abs(x) > 0.05 && Math.sign(x) !== Math.sign(prev)) {
      turns++;
      prev = x;
    }
  }
  return { w, slept, sig: tr.flat().concat([turns / 10]) };
}

test('каждый вид двигает тела, потом всё ровно на месте и мир спит (до 2,5 с)', () => {
  for (const id of DAMAGE_ORDER) {
    const { w, slept, sig } = motion(id);
    assert.ok(Math.max(...sig) > 0.05, `${id}: тела не шелохнулись`);
    assert.ok(slept, `${id}: мир не уснул за 4 с`);
    assert.ok(slept.ms < 2500, `${id}: засыпал ${slept.ms | 0} мс`);
    w.clock.advance(500);
    assertRest(w, id);
  }
});

test('нет близнецов: движение у каждой пары видов заметно разное', () => {
  const sigs = DAMAGE_ORDER.map((id) => ({ id, sig: motion(id).sig }));
  for (let i = 0; i < sigs.length; i++) {
    for (let j = i + 1; j < sigs.length; j++) {
      const a = sigs[i].sig;
      const b = sigs[j].sig;
      const d = Math.sqrt(a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0));
      assert.ok(d > 0.15, `${sigs[i].id} и ${sigs[j].id} двигаются почти одинаково (${d.toFixed(3)})`);
    }
  }
});

test('лёд сковывает: карточка под холодом стоит на месте до трещины, потом вздрагивает', () => {
  const w = standWorld({ seed: 3 });
  const card = body(w.world, 'card0');
  strikeMotion(w.world, { kind: 'cold', ...AT, power: 3 });
  const L = lockTimes(DAMAGE.cold, 3);
  assert.ok(L, 'у холода нет сковывания');
  w.clock.advance(L.start + 20);
  const p0 = [...card.p];
  let moved = 0;
  for (let t = L.start + 20; t < L.crack - 20; t += 16) {
    w.clock.advance(16);
    moved = Math.max(moved, ...card.p.map((v, i) => Math.abs(v - p0[i])));
  }
  assert.ok(moved < 1e-9, `скованная карточка сдвинулась на ${moved}`);
  let after = 0;
  for (let t = 0; t < 200; t += 16) {
    w.clock.advance(16);
    after = Math.max(after, ...card.p.map((v, i) => Math.abs(v - p0[i])));
  }
  assert.ok(after > 0.05, 'лёд треснул, а карточка не вздрогнула');
  w.clock.runUntilIdle(4000);
  assertRest(w, 'после льда');
});

test('без движения (prefers-reduced-motion): ни один вид не двигает тела', () => {
  for (const id of DAMAGE_ORDER) {
    const { sig, w } = motion(id, { still: true });
    assert.ok(Math.max(...sig) === 0, `${id}: тело двинулось без движения`);
    w.clock.advance(3000);
    assertRest(w, `${id}, без движения`);
  }
});

test('с одним зерном удар повторяется точь-в-точь', () => {
  for (const id of ['slash', 'elec', 'poi']) {
    const a = motion(id).sig;
    const b = motion(id).sig;
    assert.deepEqual(a, b, `${id}: повтор не совпал`);
  }
});
