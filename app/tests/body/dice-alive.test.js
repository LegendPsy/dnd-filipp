// Живые кубики скинов (engine/body/dice/alive.js): отвечают на поворот, успокаиваются сами, не переполняются.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAlive, SHARDS, ROOTS } from '../../engine/body/dice/alive.js';
import { SHAPES, shapeFor } from '../../engine/body/dice/shapes.js';
import { axisAngle, matMul } from '../../engine/body/dice/sim.js';

/** Видеокарта-заглушка: запоминает, что ей отдали. */
function fake() {
  /** @type {Record<string, any>} */ const got = {};
  const gl = /** @type {any} */ (new Proxy({}, { get: (_, k) => (/^uniform/.test(String(k)) ? (/** @type {any} */ n, /** @type {any} */ v) => { got[n] = typeof v === 'number' ? v : Array.from(v); } : String(k).startsWith('create') ? () => ({}) : () => 0) }));
  const U = /** @type {any} */ (new Proxy({}, { get: (_, k) => String(k) }));
  /** @type {{n: number}[]} */ const made = [];
  const live = createAlive(gl, (data) => { const m = /** @type {any} */ ({ vao: {}, n: data.length / 9, bad: data.some((v) => !Number.isFinite(v)) }); made.push(m); return m; }, () => 0.5);
  return { live, got, U, made };
}
const eye = () => new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
const RARE = [22, 34].map((n) => shapeFor(n));

for (const [name, mat] of /** @type {[string, number][]} */ ([['осколки', SHARDS], ['корни и листья', ROOTS]])) {
  test(`${name}: у каждого кубика есть сетка, покой держится сам, после вращения всё затихает`, () => {
    for (const shape of [...Object.values(SHAPES), ...RARE]) {
      const { live, got, U, made } = fake(), d = { shape }, at = { M: eye(), x: 100, y: 100, z: 40, r: 32 };
      const rest = () => { let n = 0; while ((live.step(d, at, mat, 1 / 60, 1) || live.stepLoose(1 / 60)) && n < 2000) n++; return n; };
      const plain = /** @type {any} */ ({ vao: {}, n: 3 });
      rest();
      assert.equal(live.step(d, at, mat, 1 / 60, 1), false, `${shape.id}: в покое кадры не нужны`);
      live.body(d, at, mat, U, plain, () => {});
      assert.ok(made.length && made.every((m) => m.n > 0 && !(/** @type {any} */ (m).bad)), `${shape.id}: сетка целая`);
      const calm = mat === SHARDS ? Math.hypot(...got.uShift.slice(0, 3)) : 0;
      for (let i = 0; i < 240; i++) { at.M = Float64Array.from(matMul(axisAngle(0, 1, 0, 12 / 60), at.M)); live.step(d, at, mat, 1 / 60, 1); live.stepLoose(1 / 60); }
      live.body(d, at, mat, U, plain, () => {});
      if (mat === SHARDS) assert.ok(Math.hypot(...got.uShift.slice(0, 3)) > calm * 2, `${shape.id}: от вращения куски расходятся`);
      else {
        assert.ok(live.stepLoose(0.001), `${shape.id}: листья срывает`);
        live.gather();
        assert.ok(live.box);
      }
      const n = rest();
      assert.ok(n < 900, `${shape.id}: затихло за ${(n / 60).toFixed(1)} с`);
      live.gather();
      assert.equal(live.box, null, `${shape.id}: летящих листьев не осталось`);
    }
  });
}

test('подмена подписей посреди полёта (скачок поворота) не рвёт листья и не разводит куски', () => {
  const { live } = fake(), d = { shape: SHAPES.d20 }, at = { M: eye(), x: 0, y: 0, z: 0, r: 30 };
  for (let i = 0; i < 5; i++) live.step(d, at, ROOTS, 1 / 60, 1);
  at.M = Float64Array.from(matMul(axisAngle(1, 0, 0, 3), at.M));
  at.x = 500;
  for (let i = 0; i < 30; i++) live.step(d, at, ROOTS, 1 / 60, 1);
  assert.equal(live.stepLoose(0.001), false);
});

test('десять кубиков разом: летящих листьев не больше предела', () => {
  const { live, made } = fake();
  for (let i = 0; i < 10; i++) live.hit({ shape: SHAPES.d20 }, { M: eye(), x: i * 50, y: 50, z: 30, r: 24 }, ROOTS, 1, 1);
  live.gather();
  assert.equal(made[made.length - 1].n, 60 * 48);
});
