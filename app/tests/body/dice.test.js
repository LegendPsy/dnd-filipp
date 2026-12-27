// Кубики без браузера (план 3.2 и 7, строка B2):
//  — формы к4…к20 и к100 собраны правильно: грани, подписи, противоположные
//    грани в сумме n + 1, повороты-симметрии;
//  — ядро честное: лишние случайные числа отбрасываются, 20 000 бросков
//    каждого кубика ложатся ровно (хи-квадрат);
//  — ЧЕСТНОСТЬ: 20 000 бросков, значение даёт ядро, и кубик всегда ложится
//    гранью с этим значением; подписи нового кубика не меняются в полёте;
//  — видимый кубик (переброс, бросок из пальцев) ложится нужной гранью,
//    не меняя подписей на глазах; первый кадр совпадает с тем, как он лежал;
//  — кубик не вылетает за стол и ложится не дольше 5 секунд.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, SIDES, shapeFor, splitD100, joinD100, rot, vec } from '../../engine/body/dice/shapes.js';
import { plan, simulate, poseAt, downFace, matToQuat, matMul, axisAngle, alignMat } from '../../engine/body/dice/sim.js';
import { uniform, rollDie, rollDice, cryptoSource } from '../../engine/core/dice.js';
import { seeded } from '../../engine/body/rand.js';

/** @typedef {import('../../engine/body/dice/shapes.js').Shape} Shape */

const ARENA = { x0: 20, y0: 80, x1: 370, y1: 400 };
const R = 30;
/** Сколько кадров записи в секунду (120). */
const FPS = 120;

/**
 * Хи-квадрат: насколько счёт по граням далёк от ровного.
 * @param {number[]} counts
 */
function chi2(counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  const e = n / counts.length;
  return counts.reduce((s, c) => s + ((c - e) * (c - e)) / e, 0);
}

/**
 * Порог хи-квадрата, который честный кубик превышает реже раза на миллион
 * (приближение Уилсона — Хилферти, z = 4,75).
 * @param {number} k  степеней свободы
 */
function chi2Limit(k) {
  const a = 2 / (9 * k);
  return k * (1 - a + 4.75 * Math.sqrt(a)) ** 3;
}

/** Что видно на кубике: значение нижней грани по подписям. @param {Shape} s @param {ArrayLike<number>} M */
function shown(s, M) {
  const d = downFace(s, M);
  return { value: s.valueOfDown[d.face], cos: d.cos };
}

/**
 * Начало броска, как из-под пальца: снизу стола вверх, со случайным вращением.
 * @param {() => number} rnd @param {Shape} shape @param {number} [x] @param {number} [y]
 */
function throwInit(rnd, shape, x = 195, y = 370) {
  const a = -Math.PI / 2 + (rnd() - 0.5) * 1.2;
  const sp = 420 + 300 * rnd();
  const ax = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
  const l = Math.hypot(ax[0], ax[1], ax[2]);
  const wm = 12 + 14 * rnd();
  return {
    shape,
    r: R * shape.size,
    x: /** @type {[number, number, number]} */ ([x, y, 44 + 10 * rnd()]),
    v: /** @type {[number, number, number]} */ ([Math.cos(a) * sp, Math.sin(a) * sp, 170 + 170 * rnd()]),
    q: /** @type {[number, number, number, number]} */ ([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]),
    w: /** @type {[number, number, number]} */ ([(ax[0] / l) * wm, (ax[1] / l) * wm, (ax[2] / l) * wm]),
  };
}

// ───────────── формы ─────────────

/** Кубики, у которых каждое число стоит один раз. К3 это шестигранный с двумя кругами чисел, у него своя проверка. */
const SOLID = Object.entries(SHAPES).filter(([id]) => id !== 'd3');

test('к3: шестигранный, на нём 1, 2 и 3 стоят дважды, и лежит он той стороной, что выпала', () => {
  const s = shapeFor(3);
  assert.deepEqual([1, 2, 3].map((v) => s.valueOfDown[s.downFor[v]]), [1, 2, 3]);
  assert.deepEqual([...s.valueOfDown].sort(), [1, 1, 2, 2, 3, 3]);
  for (const l of s.labels) assert.equal(Number(l.text), s.valueOfDown[s.faces[l.face].opp], 'цифра на грани и то, что читают, сошлись');
});

test('формы: у каждого кубика столько граней, сколько значений, и каждое значение есть ровно на одной грани', () => {
  for (const [id, s] of SOLID) {
    const n = s.sides;
    assert.equal(s.faces.length, n, `${id}: граней ${s.faces.length}, а должно быть ${n}`);
    for (let v = 1; v <= n; v++) {
      const f = s.downFor[v];
      assert.ok(f >= 0 && f < n, `${id}: нет грани для ${v}`);
      assert.equal(s.valueOfDown[f], v, `${id}: грань ${f} не читается как ${v}`);
    }
    assert.equal(new Set(s.downFor.slice(1)).size, n, `${id}: два значения на одной грани`);
  }
  assert.deepEqual(Object.keys(SIDES).map((k) => shapeFor(SIDES[/** @type {keyof typeof SIDES} */ (k)]).id), ['d3', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20']);
});

test('формы: цифра наверху — та, что выпала; противоположные грани в сумме n + 1', () => {
  for (const [id, s] of SOLID) {
    for (let v = 1; v <= s.sides; v++) {
      const down = s.downFor[v];
      if (s.id === 'd4') {
        // у к4 цифра результата стоит у верхней вершины на всех трёх видимых гранях
        const marks = s.labels.filter((l) => l.text === String(v));
        assert.equal(marks.length, 3, `к4: цифра ${v} должна быть трижды`);
        for (const l of marks) assert.notEqual(l.face, down, `к4: цифра ${v} на нижней грани`);
        continue;
      }
      const top = s.faces[down].opp;
      assert.ok(top >= 0, `${id}: у грани нет противоположной`);
      const lab = s.labels.filter((l) => l.face === top);
      assert.equal(lab.length, 1, `${id}: на верхней грани не одна подпись`);
      assert.equal(lab[0].text, s.text(v), `${id}: выпало ${v}, а наверху «${lab[0].text}»`);
      assert.equal(s.valueOfDown[top] + v, s.sides + 1, `${id}: противоположные грани ${v} и ${s.valueOfDown[top]}`);
    }
  }
});

test('формы: симметрии переводят кубик сам в себя (к4 — 12, к6 и к8 — 24, к10 — 10, к12 и к20 — 60)', () => {
  const want = { d4: 12, d6: 24, d8: 24, d10: 10, d12: 60, d20: 60, d10t: 10, d10u: 10 };
  for (const [id, s] of SOLID) {
    assert.equal(s.sym.length, want[/** @type {keyof typeof want} */ (id)], `${id}: симметрий ${s.sym.length}`);
    s.sym.forEach((m, g) => {
      for (const p of s.v) {
        const q = rot(m, p);
        assert.ok(
          s.v.some((o) => vec.len(vec.sub(o, q)) < 1e-6),
          `${id}: поворот ${g} уводит вершину мимо вершин`,
        );
      }
      s.faces.forEach((f, i) => {
        const n = rot(m, f.n);
        const j = s.symFace[g][i];
        assert.ok(vec.len(vec.sub(n, s.faces[j].n)) < 1e-6, `${id}: поворот ${g} переводит грань ${i} не туда`);
      });
    });
  }
});

test('к100: два к10 (десятки и единицы), 00 и 0 — это 100', () => {
  for (let v = 1; v <= 100; v++) {
    const [t, u] = splitD100(v);
    assert.ok(t >= 1 && t <= 10 && u >= 1 && u <= 10);
    assert.equal(joinD100(t, u), v);
  }
  assert.deepEqual(splitD100(100), [1, 1]);
  assert.equal(SHAPES.d10t.text(1), '00');
  assert.equal(SHAPES.d10t.text(10), '90');
  assert.equal(SHAPES.d10u.text(1), '0');
  assert.equal(SHAPES.d10u.text(10), '9');
});

// ───────────── ядро ─────────────

test('ядро: лишние случайные числа отбрасываются (нет перекоса к малым значениям)', () => {
  for (const n of [2, 4, 8]) {
    // степени двойки делят 2³² поровну: выбрасывать нечего
    assert.equal(2 ** 32 % n, 0);
  }
  for (const n of [3, 6, 10, 12, 20, 100]) {
    const limit = 2 ** 32 - (2 ** 32 % n);
    assert.equal(limit % n, 0, `к${n}: остатки не поровну`);
    assert.ok(limit < 2 ** 32);
    // сначала числа из «хвоста» (их надо выбросить), потом обычное
    const seq = [limit, 2 ** 32 - 1, limit + ((2 ** 32 - limit) >> 1), 7 * n + 3];
    let i = 0;
    const src = () => seq[i++];
    assert.equal(uniform(n, src), 3 % n, `к${n}: число из хвоста не выброшено`);
    assert.equal(i, 4);
  }
  assert.throws(() => rollDie(0));
  assert.throws(() => rollDie(2.5));
  const many = rollDice(50, 6);
  assert.equal(many.length, 50);
  assert.ok(many.every((x) => Number.isInteger(x) && x >= 1 && x <= 6));
  assert.ok(Number.isInteger(cryptoSource()));
});

test('ядро: 20 000 бросков каждого кубика (к4…к100) ложатся ровно — хи-квадрат', () => {
  for (const n of [4, 6, 8, 10, 12, 20, 100]) {
    const counts = new Array(n).fill(0);
    for (let k = 0; k < 20000; k++) {
      const v = rollDie(n);
      assert.ok(v >= 1 && v <= n);
      counts[v - 1]++;
    }
    const x = chi2(counts);
    assert.ok(x < chi2Limit(n - 1), `к${n}: хи-квадрат ${x.toFixed(1)} больше ${chi2Limit(n - 1).toFixed(1)}`);
  }
});

// ───────────── честность броска ─────────────

test('ЧЕСТНОСТЬ: 20 000 бросков — кубик всегда ложится гранью со значением ядра', () => {
  const rnd = seeded(2024);
  const kinds = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];
  /** @type {Record<string, number[]>} */
  const counts = {};
  let bad = 0;
  let relabeled = 0;
  let maxTilt = 0;
  let maxT = 0;
  let sumT = 0;
  let out = 0;
  /** @type {number[]} */
  const times = [];
  const N = 20000;
  const P12 = new Float64Array(12);
  for (let k = 0; k < N; k++) {
    const kind = kinds[k % kinds.length];
    const sides = kind === 'd100' ? 100 : SHAPES[kind].sides;
    const value = rollDie(sides);
    (counts[kind] ??= new Array(sides).fill(0))[value - 1]++;
    /** @type {[Shape, number][]} */
    const parts = kind === 'd100' ? [[SHAPES.d10t, splitD100(value)[0]], [SHAPES.d10u, splitD100(value)[1]]] : [[SHAPES[kind], value]];
    const p = plan({
      arena: ARENA,
      dice: parts.map(([s, v], i) => ({ init: throwInit(rnd, s, 175 + i * 40), want: s.downFor[v], visible: false })),
    });
    const got = parts.map(([s], i) => {
      // подписи нового кубика выбраны до броска и в полёте не меняются
      if (p.switchAt[i] !== 0) relabeled++;
      const M = poseAt(p, i, p.sim.frames - 1).subarray(3);
      const r = shown(s, M);
      maxTilt = Math.max(maxTilt, Math.acos(Math.min(1, -r.cos)));
      return r.value;
    });
    const total = kind === 'd100' ? joinD100(got[0], got[1]) : got[0];
    if (total !== value) bad++;
    for (let i = 0; i < parts.length; i++) {
      const T = p.sim.doneAt[i] / FPS;
      maxT = Math.max(maxT, T);
      sumT += T;
      times.push(T);
      // все углы в каждом кадре над столом и внутри рамы
      const s = parts[i][0];
      const r = s.size * R;
      for (let f = 0; f < p.sim.frames; f++) {
        poseAt(p, i, f, P12);
        let bad = false;
        for (const v of s.v) {
          const x = P12[0] + (P12[3] * v[0] + P12[4] * v[1] + P12[5] * v[2]) * r;
          const y = P12[1] + (P12[6] * v[0] + P12[7] * v[1] + P12[8] * v[2]) * r;
          const z = P12[2] + (P12[9] * v[0] + P12[10] * v[1] + P12[11] * v[2]) * r;
          if (x < ARENA.x0 - 0.01 || x > ARENA.x1 + 0.01 || y < ARENA.y0 - 0.01 || y > ARENA.y1 + 0.01 || z < -1) bad = true;
        }
        if (bad) {
          out++;
          break;
        }
      }
    }
  }
  const dieCount = times.length;
  times.sort((a, b) => a - b);
  console.log(
    `честность: ${N} бросков, не та грань ${bad}, ложится в среднем за ${(sumT / dieCount).toFixed(2)} с (у 99% до ${times[Math.floor(dieCount * 0.99)].toFixed(2)} с, самое долгое ${maxT.toFixed(2)} с), наклон лёгшего до ${((maxTilt * 180) / Math.PI).toFixed(3)}°, вылетов ${out}`,
  );
  assert.equal(bad, 0, `кубик лёг не той гранью ${bad} раз из ${N}`);
  assert.equal(relabeled, 0, 'у нового кубика подписи сменились в полёте');
  assert.equal(out, 0, `кубик вылетел за стол ${out} раз`);
  assert.ok(maxTilt < 0.01, 'кубик лёг не ровно на грань');
  assert.ok(maxT <= 5.05, `кубик катился ${maxT.toFixed(2)} с`);
  assert.ok(sumT / dieCount < 2.2, 'кубики ложатся слишком долго');
  // показанные значения — это значения ядра, поэтому и они ровные
  for (const [kind, c] of Object.entries(counts)) {
    assert.ok(chi2(c) < chi2Limit(c.length - 1), `${kind}: показанные значения легли неровно`);
  }
});

test('ЧЕСТНОСТЬ: восемь к6 одним броском — каждый лёг своей гранью, кубики не прошли друг сквозь друга', () => {
  const rnd = seeded(77);
  let bad = 0;
  let overlap = 0;
  for (let k = 0; k < 150; k++) {
    const values = rollDice(8, 6);
    const p = plan({
      arena: ARENA,
      dice: values.map((v, i) => {
        const a = i * 2.4;
        const rr = R * 0.72 * 0.95 * Math.sqrt(i);
        const init = throwInit(rnd, SHAPES.d6, 195 + Math.cos(a) * rr, 330 + Math.sin(a) * rr);
        init.r = R * 0.72 * SHAPES.d6.size;
        init.x[2] = 44 + (i % 3) * 7;
        return { init, want: SHAPES.d6.downFor[v], visible: false };
      }),
    });
    values.forEach((v, i) => {
      if (shown(SHAPES.d6, poseAt(p, i, p.sim.frames - 1).subarray(3)).value !== v) bad++;
    });
    // в конце кубики лежат не друг в друге
    const end = values.map((_, i) => poseAt(p, i, p.sim.frames - 1));
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        const d = Math.hypot(end[i][0] - end[j][0], end[i][1] - end[j][1]);
        if (d < 2 * R * 0.72 * SHAPES.d6.size * SHAPES.d6.rCol * 0.8) overlap++;
      }
    }
  }
  assert.equal(bad, 0, `не та грань ${bad} раз`);
  assert.equal(overlap, 0, `кубики легли друг в друге ${overlap} раз`);
});

test('ЧЕСТНОСТЬ: видимый кубик (переброс) ложится нужной гранью, подписи на глазах не меняются', () => {
  const rnd = seeded(31);
  let bad = 0;
  let fallbacks = 0;
  let lateSwitch = 0;
  /** @type {number[]} */
  const trials = [];
  const N = 700;
  const ids = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];
  for (let k = 0; k < N; k++) {
    const s = SHAPES[ids[k % ids.length]];
    const r = R * s.size;
    // лежит случайной гранью
    const face = Math.floor(rnd() * s.sides);
    const Rm = matMul(axisAngle(0, 0, 1, rnd() * 6.28), alignMat(s.faces[face].n, [0, 0, -1]));
    const q = matToQuat(Rm);
    const z = s.faces[face].rest * r + 46;
    const value = rollDie(s.sides);
    const mk = () => {
      const ax = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
      const l = Math.hypot(ax[0], ax[1], ax[2]);
      const wm = 15 + 13 * rnd();
      const ang = rnd() * Math.PI * 2;
      const sp = 140 + 220 * rnd();
      return {
        shape: s,
        r,
        x: /** @type {[number, number, number]} */ ([195, 240, z]),
        v: /** @type {[number, number, number]} */ ([Math.cos(ang) * sp, Math.sin(ang) * sp, 330 + 140 * rnd()]),
        q,
        w: /** @type {[number, number, number]} */ ([(ax[0] / l) * wm, (ax[1] / l) * wm, (ax[2] / l) * wm]),
      };
    };
    const p = plan({ arena: ARENA, dice: [{ init: mk(), want: s.downFor[value], visible: true }], vary: () => mk(), budget: Infinity, maxTrials: 400 });
    trials.push(p.trials);
    // первый кадр: кубик ровно такой, каким лежал (те же цифры на тех же местах)
    const M0 = poseAt(p, 0, 0).subarray(3);
    for (let i = 0; i < 9; i++) assert.ok(Math.abs(M0[i] - Rm[i]) < 1e-6, 'в первом кадре кубик повернулся');
    if (p.switchAt[0] > 0) {
      fallbacks++;
      // если подписи пришлось сменить, то в воздухе на самом быстром вращении, а не в конце
      if (p.switchAt[0] > p.sim.doneAt[0] - 0.25 * FPS) lateSwitch++;
    }
    if (shown(s, poseAt(p, 0, p.sim.frames - 1).subarray(3)).value !== value) bad++;
  }
  trials.sort((a, b) => a - b);
  console.log(`переброс: ${N} раз, попыток в середине ${trials[N >> 1]}, у 95% не больше ${trials[Math.floor(N * 0.95)]}, подмен в воздухе ${fallbacks}`);
  assert.equal(bad, 0, `видимый кубик лёг не той гранью ${bad} раз`);
  assert.equal(lateSwitch, 0, 'подписи сменились в конце полёта');
  assert.ok(fallbacks <= N * 0.01, `подмен в воздухе слишком много: ${fallbacks}`);
});

test('полёт: удары о стол и стенки записаны для панели, кубик о кубик тоже', () => {
  const rnd = seeded(5);
  let table = 0;
  let wall = 0;
  let die = 0;
  for (let k = 0; k < 60; k++) {
    const res = simulate(ARENA, [throwInit(rnd, SHAPES.d20, 170), throwInit(rnd, SHAPES.d20, 220)]);
    for (const im of res.impacts) {
      assert.ok(im.j > 0 && Number.isFinite(im.x) && Number.isFinite(im.y));
      if (im.kind === 'table') table++;
      if (im.kind === 'wall') {
        wall++;
        assert.ok(Math.hypot(im.nx, im.ny) > 0.5, 'у удара о стенку нет направления');
      }
      if (im.kind === 'die') die++;
    }
  }
  assert.ok(table > 60, 'удары о стол не записаны');
  assert.ok(wall > 0, 'удары о стенки не записаны');
  assert.ok(die > 0, 'удары кубиков друг о друга не записаны');
});
