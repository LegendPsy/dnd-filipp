// Наклон телефона катает кубик по лотку (lean.js, Алексей 2026-12-13): физика переката и скольжения по коже.
// к20 почти шар — заваливается через ребро уже при ~21–30°; к6 раньше съезжает по коже, чем перевернётся (45°);
// слабый наклон кубик держит трением; у борта кубик останавливается и не уходит сквозь него.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLean } from '../../engine/body/dice/lean.js';
import { quatToMat, downFace } from '../../engine/body/dice/sim.js';
import { shapeFor } from '../../engine/body/dice/shapes.js';

const A = { x0: 0, y0: 0, x1: 1000, y1: 600 };
const q = [0.3, 0.5, 0.2, 0.8].map((x) => x / Math.hypot(0.3, 0.5, 0.2, 0.8));
/** @param {number} sides @param {number} deg @param {number} [secs] */
function run(sides, deg, secs = 1.5) {
  const L = createLean(A);
  const b = L.add({ shape: shapeFor(sides), r: 30, x: 300, y: 300, z: 40, M: quatToMat(q) }, false);
  const face0 = b.face;
  const a = (deg * Math.PI) / 180;
  for (let t = 0; t < secs; t += 1 / 60) L.step(1 / 60, [5200 * Math.sin(a), 0, -5200 * Math.cos(a)]);
  return { b, face0, moved: b.x - 300 };
}

test('слабый наклон: кубик лежит, трение кожи держит', () => {
  for (const s of [4, 6, 8, 10, 12, 20]) {
    const r = run(s, 12);
    assert.equal(Math.round(r.moved), 0, `к${s}`);
    assert.equal(r.b.face, r.face0);
  }
});

test('к20 при крутом наклоне перекатывается через рёбра (меняет грань), к6 съезжает той же гранью', () => {
  const d20 = run(20, 32);
  assert.ok(d20.moved > 30, 'к20 покатился');
  assert.notEqual(downFace(d20.b.shape, d20.b.M).face, d20.face0, 'к20 лёг другой гранью');
  const d6 = run(6, 32);
  assert.ok(d6.moved > 30, 'к6 съехал');
  assert.equal(downFace(d6.b.shape, d6.b.M).face, d6.face0, 'к6 не перевернулся');
});

test('у борта кубик останавливается внутри лотка', () => {
  for (const s of [6, 20]) {
    const r = run(s, 40, 4);
    assert.ok(r.b.x <= A.x1 - 20, `к${s} не ушёл в борт: ${r.b.x}`);
    assert.ok(r.b.z > 5, 'лежит на дне, не провалился');
  }
});

test('рука опускает кубик: он падает на ближнюю грань и ложится ровно', () => {
  const L = createLean(A);
  const b = L.add({ shape: shapeFor(20), r: 30, x: 300, y: 300, z: 80, M: quatToMat(q) }, true);
  assert.equal(b.mode, 'fall');
  for (let t = 0; t < 0.5; t += 1 / 60) L.step(1 / 60, [0, 0, -5200]);
  assert.equal(b.mode, 'rest');
  assert.ok(downFace(b.shape, b.M).cos < -0.999, 'грань ровно на дне');
});
