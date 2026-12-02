// Нарезка тела на осколки (gl/shatter.js) и план раскола некротики
// (gl/necro.js) без браузера:
//  — ячейки Вороного: каждая содержит своё зерно, точка тела лежит в ячейке
//    ближайшего зерна, осколки покрывают тело без дыр и наложений;
//  — ограда режет соседей, но своих осколков не даёт;
//  — uv — доли тела (0…1);
//  — зёрна у точки и вдоль пути;
//  — план раскола: один на удар, с тем же номером — тот же, полосы не
//    выходят за панель, плитки колются по мере бега полос.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cells, cut, clipRect, centroid, seedsAround, seedsAlong } from '../../engine/body/gl/shatter.js';
import { riftPlan, RIFT_T } from '../../engine/body/gl/necro.js';
import { seeded } from '../../engine/body/rand.js';

/** Точка внутри выпуклого многоугольника (с допуском). @param {number[]} p @param {number} x @param {number} y */
function inside(p, x, y) {
  const n = p.length >> 1;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const c = (p[j * 2] - p[i * 2]) * (y - p[i * 2 + 1]) - (p[j * 2 + 1] - p[i * 2 + 1]) * (x - p[i * 2]);
    if (Math.abs(c) < 1e-6) continue;
    const s = Math.sign(c);
    if (sign && s !== sign) return false;
    sign = s;
  }
  return true;
}

test('ячейки: своё зерно внутри, точка — в ячейке ближайшего зерна', () => {
  const rnd = seeded(7);
  /** @type {number[]} */
  const seeds = [];
  for (let i = 0; i < 60; i++) seeds.push(rnd() * 80, rnd() * 60);
  const polys = cells(seeds, [], 40);
  for (let i = 0; i < 60; i++) {
    const p = polys[i];
    assert.ok(p, `ячейка ${i} пропала`);
    assert.ok(inside(p, seeds[i * 2], seeds[i * 2 + 1]), `зерно ${i} вне своей ячейки`);
  }
  for (let k = 0; k < 400; k++) {
    const x = 5 + rnd() * 70;
    const y = 5 + rnd() * 50;
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < 60; i++) {
      const d = Math.hypot(x - seeds[i * 2], y - seeds[i * 2 + 1]);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    assert.ok(inside(/** @type {number[]} */ (polys[best]), x, y), `точка ${x.toFixed(1)},${y.toFixed(1)} не в ячейке ближайшего зерна`);
  }
});

test('осколки покрывают тело без дыр и наложений; uv — доли тела', () => {
  const rect = { x: 20, y: 30, w: 105, h: 106 };
  const rnd = seeded(3);
  /** @type {number[]} */
  const seeds = [];
  for (let i = 0; i < 300; i++) seeds.push(rect.x + rnd() * rect.w, rect.y + rnd() * rect.h);
  const shards = cut(rect, seeds, [], 30);
  const sum = shards.reduce((s, q) => s + q.area, 0);
  assert.ok(Math.abs(sum - rect.w * rect.h) < 0.5, `площадь осколков ${sum.toFixed(2)} ≠ площади тела ${rect.w * rect.h}`);
  for (const s of shards) {
    for (let i = 0; i < s.uv.length; i++) {
      assert.ok(s.uv[i] >= -1e-9 && s.uv[i] <= 1 + 1e-9, `uv вне 0…1: ${s.uv[i]}`);
      const v = i % 2 ? rect.y + s.uv[i] * rect.h : rect.x + s.uv[i] * rect.w;
      assert.ok(Math.abs(v - s.xy[i]) < 1e-9, 'uv не соответствует месту');
    }
  }
});

test('ограда режет соседей, но своих осколков не даёт', () => {
  const rect = { x: 0, y: 0, w: 100, h: 100 };
  const { seeds, fence } = seedsAround({ x: 50, y: 50 }, 14, 26, seeded(11));
  const shards = cut(rect, seeds, fence);
  assert.ok(shards.length >= 20 && shards.length <= 26, `осколков ${shards.length}`);
  for (const s of shards) {
    assert.ok(s.i < 26, 'осколок из ограды');
    assert.ok(Math.hypot(s.cx - 50, s.cy - 50) < 14 + 9, 'осколок далеко от точки удара: ограда не сработала');
  }
});

test('зёрна вдоль пути: доля пути у каждого зерна, ограда по краям и у конца', () => {
  /** @type {number[]} */
  const path = [];
  for (let x = 0; x <= 120; x += 2) path.push(x, 50 + 6 * Math.sin(x * 0.05));
  const { seeds, fence, at } = seedsAlong(path, (u) => 10 - 6 * u, 4, seeded(5));
  assert.equal(seeds.length / 2, at.length);
  assert.ok(at.length > 60, `мало зёрен: ${at.length}`);
  for (let i = 1; i < at.length; i++) assert.ok(at[i] >= at[i - 1] - 1e-9 && at[i] <= 1, 'доля пути не по порядку');
  assert.ok(fence.length / 2 > 40, 'нет ограды');
  const p = clipRect([-5, -5, 5, -5, 5, 5, -5, 5], { x: 0, y: 0, w: 10, h: 10 });
  assert.ok(p && Math.abs(centroid(p).area - 25) < 1e-9, 'обрезка по телу');
});

test('план раскола: один на удар, полосы внутри панели, плитки колются по мере бега', () => {
  const panel = { x: 9, y: 67, w: 356, h: 290 };
  const target = { rect: { x: 135, y: 78, w: 105, h: 106 }, parent: { rect: panel, parent: { rect: { x: 0, y: 0, w: 0, h: 0 }, parent: null } } };
  const o = { strike: 4242, t0: 100, at: { x: 193, y: 120 }, P: 3, target };
  const A = riftPlan(o);
  assert.equal(riftPlan({ ...o }), A, 'второе тело того же удара получило другой план');
  assert.ok(A.bands.length >= 4, `полос ${A.bands.length}`);
  for (const b of A.bands) {
    for (let i = 0; i < b.pts.length; i += 2) {
      assert.ok(b.pts[i] >= panel.x && b.pts[i] <= panel.x + panel.w && b.pts[i + 1] >= panel.y && b.pts[i + 1] <= panel.y + panel.h, 'полоса вышла за панель');
    }
  }
  assert.ok(A.shards.length > 150, `плиток ${A.shards.length}`);
  const gone = A.shards.filter((s) => s.gone).length / A.shards.length;
  assert.ok(gone > 0.05 && gone < 0.3, `выбитых плиток ${(gone * 100).toFixed(0)}%`);
  for (const s of A.shards) assert.ok(s.tb >= 0 && s.tb <= RIFT_T.run / 0.9 + 30, `плитка колется в ${s.tb} мс`);
  // ближние к удару колются раньше дальних
  const near = A.shards.filter((s) => Math.hypot(s.cx - 193, s.cy - 120) < 15);
  const far = A.shards.filter((s) => Math.hypot(s.cx - 193, s.cy - 120) > 80);
  const avg = (/** @type {{tb: number}[]} */ a) => a.reduce((x, s) => x + s.tb, 0) / Math.max(1, a.length);
  assert.ok(near.length && far.length && avg(near) < avg(far) - 150, 'раскол не бежит от точки удара');
  assert.ok(A.hairs.length >= A.bands.length * 3, 'нет трещинок');
  const B = riftPlan({ ...o, strike: 4243 });
  assert.notDeepEqual(B.bands.map((b) => b.len), A.bands.map((b) => b.len), 'два удара раскололи одинаково');
});
