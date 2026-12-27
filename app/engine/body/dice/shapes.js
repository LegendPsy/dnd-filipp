// @ts-check
// Формы кубиков: к4, к6, к8, к10, к12, к20; к100 бросается двумя к10
// (десятки «00…90» и единицы «0…9»).
//
// Геометрия задана в теле кубика: радиус описанной сферы 1, центр в нуле.
// Грани находятся сами (выпуклая оболочка вершин), подписи по правилу
// настоящих кубиков: противоположные грани в сумме дают n + 1.
//
// Симметрии нужны для честности: кубик «знает», какой гранью он должен лечь,
// и путь полёта подбирается так, чтобы он лёг именно ею (см. sim.js).

const PHI = (1 + Math.sqrt(5)) / 2;
const EPS = 1e-6;

/** @typedef {[number, number, number]} V3 */

/**
 * @typedef {object} Face
 * @property {number[]} vi   вершины по кругу
 * @property {V3} n          нормаль наружу
 * @property {V3} c          середина грани
 * @property {number} opp    противоположная (параллельная) грань или -1
 * @property {number} rest   высота центра кубика над столом, когда он лежит этой гранью (доля радиуса)
 */

/**
 * Подпись на грани.
 * @typedef {object} Label
 * @property {number} face
 * @property {string} text
 * @property {V3} at      точка в теле кубика (на грани)
 * @property {V3} up      куда смотрит верх цифры (в плоскости грани)
 * @property {V3} right   куда смотрит правый край цифры: n × up
 * @property {number} size высота цифр, доля радиуса
 * @property {boolean} mark  черта под 6 и 9, чтобы их не путать
 */

/**
 * @typedef {object} Shape
 * @property {string} id         d4, d6, d8, d10, d12, d20, d10t (десятки), d10u (единицы)
 * @property {number} sides
 * @property {V3[]} v
 * @property {Face[]} faces
 * @property {Label[]} labels
 * @property {number[]} downFor  downFor[значение] = грань, которой кубик ляжет на стол
 * @property {number[]} valueOfDown  valueOfDown[грань снизу] = значение
 * @property {Float64Array[]} sym  повороты, переводящие кубик сам в себя (матрицы 3×3 по строкам)
 * @property {Int16Array[]} symFace  symFace[g][f] — в какую грань поворот g переводит грань f
 * @property {number} size       множитель размера на экране (чтобы разные формы выглядели одного роста)
 * @property {number} rCol       радиус для столкновения кубиков между собой (доля радиуса)
 * @property {number} kI         момент инерции: I = kI · m · R²
 * @property {(value: number) => string} text  как значение пишется на грани
 */

// ───────────── векторы ─────────────

/** @param {V3} a @param {V3} b @returns {V3} */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @param {V3} a @param {V3} b @returns {V3} */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** @param {V3} a @param {number} s @returns {V3} */
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
/** @param {V3} a @param {V3} b */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** @param {V3} a @param {V3} b @returns {V3} */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** @param {V3} a */
const len = (a) => Math.hypot(a[0], a[1], a[2]);
/** @param {V3} a @returns {V3} */
const norm = (a) => mul(a, 1 / (len(a) || 1));

export const vec = { sub, add, mul, dot, cross, len, norm };

/**
 * Поворот матрицей 3×3 (по строкам).
 * @param {ArrayLike<number>} m
 * @param {V3} a
 * @returns {V3}
 */
export function rot(m, a) {
  return [
    m[0] * a[0] + m[1] * a[1] + m[2] * a[2],
    m[3] * a[0] + m[4] * a[1] + m[5] * a[2],
    m[6] * a[0] + m[7] * a[1] + m[8] * a[2],
  ];
}

// ───────────── вершины ─────────────

/** @returns {V3[]} */
function tetra() {
  return [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
}

/** @returns {V3[]} */
function cube() {
  /** @type {V3[]} */
  const v = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
  return v;
}

/** @returns {V3[]} */
function octa() {
  return [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
}

/**
 * Пятиугольный трапецоэдр (к10), а при другом n кубик на 2n граней. Кольца вершин на высоте ±h, острия на ±H.
 * Чтобы грани-«воздушные змеи» были плоскими, H = h · (1 + cos 180°/n) / (1 − cos 180°/n).
 * @returns {V3[]}
 */
function trapezo(n = 5) {
  const cos = Math.cos(Math.PI / n);
  const h = n === 5 ? 0.105 : (0.994 * (1 - cos)) / (1 + cos);
  const H = (h * (1 + cos)) / (1 - cos);
  /** @type {V3[]} */
  const v = [
    [0, 0, H],
    [0, 0, -H],
  ];
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n;
    const b = a + Math.PI / n;
    v.push([Math.cos(a), Math.sin(a), h]);
    v.push([Math.cos(b), Math.sin(b), -h]);
  }
  return v;
}

/** @returns {V3[]} */
function dodeca() {
  /** @type {V3[]} */
  const v = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
  const a = 1 / PHI;
  const b = PHI;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      v.push([0, s * a, t * b]);
      v.push([s * a, t * b, 0]);
      v.push([s * b, 0, t * a]);
    }
  return v;
}

/** @returns {V3[]} */
function icosa() {
  /** @type {V3[]} */
  const v = [];
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      v.push([0, s, t * PHI]);
      v.push([s, t * PHI, 0]);
      v.push([s * PHI, 0, t]);
    }
  return v;
}

/**
 * Привести к радиусу описанной сферы 1.
 * @param {V3[]} v
 * @returns {V3[]}
 */
function unitR(v) {
  const r = Math.max(...v.map(len));
  return v.map((p) => mul(p, 1 / r));
}

// ───────────── грани ─────────────

/**
 * Грани выпуклой оболочки: плоскость через три вершины, если все остальные по одну сторону.
 * @param {V3[]} v
 * @returns {Face[]}
 */
function hull(v) {
  /** @type {{n: V3, d: number}[]} */
  const planes = [];
  for (let i = 0; i < v.length; i++)
    for (let j = i + 1; j < v.length; j++)
      for (let k = j + 1; k < v.length; k++) {
        let n = cross(sub(v[j], v[i]), sub(v[k], v[i]));
        if (len(n) < 1e-9) continue;
        n = norm(n);
        let d = dot(n, v[i]);
        let above = 0;
        let below = 0;
        for (const p of v) {
          const s = dot(n, p) - d;
          if (s > 1e-7) above++;
          else if (s < -1e-7) below++;
        }
        if (above && below) continue;
        if (above) {
          n = mul(n, -1);
          d = -d;
        }
        if (!planes.some((p) => dot(p.n, n) > 1 - 1e-7 && Math.abs(p.d - d) < 1e-7)) planes.push({ n, d });
      }
  return planes.map(({ n, d }) => {
    const on = [];
    for (let i = 0; i < v.length; i++) if (Math.abs(dot(n, v[i]) - d) < 1e-7) on.push(i);
    /** @type {V3} */
    let c = [0, 0, 0];
    for (const i of on) c = add(c, v[i]);
    c = mul(c, 1 / on.length);
    const ref = norm(sub(v[on[0]], c));
    const side = cross(n, ref);
    on.sort((a, b) => {
      const pa = sub(v[a], c);
      const pb = sub(v[b], c);
      return Math.atan2(dot(pa, side), dot(pa, ref)) - Math.atan2(dot(pb, side), dot(pb, ref));
    });
    return { vi: on, n, c, opp: -1, rest: d };
  });
}

// ───────────── симметрии ─────────────

/**
 * Все повороты, переводящие вершины кубика в вершины (группа вращений).
 * Строим по парам «грань, вершина грани» → «грань, вершина грани».
 * @param {V3[]} v
 * @param {Face[]} faces
 */
function symmetries(v, faces) {
  /**
   * Правая тройка (по строкам): нормаль грани, направление на её вершину, третья ось.
   * @param {Face} f @param {number} vi
   */
  const frame = (f, vi) => {
    const e = norm(sub(v[vi], f.c));
    const s = cross(f.n, e);
    return [f.n, e, s];
  };
  const f0 = faces[0];
  const A = frame(f0, f0.vi[0]);
  /** @type {Float64Array[]} */
  const out = [];
  for (const f of faces) {
    if (f.vi.length !== f0.vi.length) continue;
    for (const vi of f.vi) {
      const B = frame(f, vi);
      // R = Bᵀ·A: переводит тройку A в тройку B
      const m = new Float64Array(9);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) m[r * 3 + c] = B[0][r] * A[0][c] + B[1][r] * A[1][c] + B[2][r] * A[2][c];
      // настоящий поворот только тот, что переводит все вершины в вершины
      const ok = v.every((p) => {
        const q = rot(m, p);
        return v.some((w) => len(sub(q, w)) < 1e-6);
      });
      if (!ok) continue;
      if (out.some((o) => o.every((x, i) => Math.abs(x - m[i]) < 1e-6))) continue;
      out.push(m);
    }
  }
  return out;
}

// ───────────── сборка формы ─────────────

/**
 * @param {object} o
 * @param {string} o.id
 * @param {V3[]} o.v
 * @param {number} o.size
 * @param {number} o.kI
 * @param {number} o.label   высота цифр, доля радиуса вписанной в грань окружности
 * @param {(f: Face, v: V3[]) => V3} o.up  куда смотрит верх цифры на грани
 * @param {(value: number) => string} [o.text]
 * @param {number} [o.shift]  сдвиг цифры от центра грани к её верху (доля), для к10
 * @returns {Shape}
 */
function build(o) {
  const v = unitR(o.v);
  const faces = hull(v);
  for (const f of faces) {
    const j = faces.findIndex((g) => dot(g.n, f.n) < -1 + 1e-6);
    f.opp = j;
  }
  const sym = symmetries(v, faces);
  const symFace = sym.map((m) => {
    const map = new Int16Array(faces.length);
    faces.forEach((f, i) => {
      const n = rot(m, f.n);
      map[i] = faces.findIndex((g) => dot(g.n, n) > 1 - 1e-6);
    });
    return map;
  });
  const text = o.text ?? ((/** @type {number} */ x) => String(x));
  const sides = faces.length;
  // подписи: пары противоположных граней получают k и n + 1 − k
  /** @type {number[]} */
  const valueOfFace = new Array(sides).fill(0);
  let k = 1;
  for (let i = 0; i < sides; i++) {
    if (valueOfFace[i]) continue;
    valueOfFace[i] = k;
    valueOfFace[faces[i].opp] = sides + 1 - k;
    k++;
  }
  /** @type {Label[]} */
  const labels = faces.map((f, i) => {
    const up = norm(o.up(f, v));
    // ближайшая к центру грани сторона: от неё зависит, какого роста цифры влезают
    let inr = Infinity;
    for (let a = 0; a < f.vi.length; a++) {
      const p = v[f.vi[a]];
      const q = v[f.vi[(a + 1) % f.vi.length]];
      const e = norm(sub(q, p));
      const w = sub(f.c, p);
      inr = Math.min(inr, len(sub(w, mul(e, dot(w, e)))));
    }
    const t = text(valueOfFace[i]);
    return {
      face: i,
      text: t,
      at: add(f.c, mul(up, inr * (o.shift ?? 0))),
      up,
      right: cross(f.n, up),
      size: inr * o.label,
      mark: t === '6' || t === '9',
    };
  });
  /** @type {number[]} */
  const downFor = new Array(sides + 1).fill(-1);
  /** @type {number[]} */
  const valueOfDown = new Array(sides).fill(0);
  faces.forEach((f, i) => {
    // значение читается с верхней грани; лежит кубик противоположной
    valueOfDown[f.opp] = valueOfFace[i];
    downFor[valueOfFace[i]] = f.opp;
  });
  return {
    id: o.id,
    sides,
    v,
    faces,
    labels,
    downFor,
    valueOfDown,
    sym,
    symFace,
    size: o.size,
    rCol: 0,
    kI: o.kI,
    text,
  };
}

/** Цифра к4 стоит у вершины: значение = вершина, которая смотрит вверх. */
function buildD4() {
  const v = unitR(tetra());
  const faces = hull(v);
  for (const f of faces) f.opp = -1;
  const sym = symmetries(v, faces);
  const symFace = sym.map((m) => {
    const map = new Int16Array(faces.length);
    faces.forEach((f, i) => {
      const n = rot(m, f.n);
      map[i] = faces.findIndex((g) => dot(g.n, n) > 1 - 1e-6);
    });
    return map;
  });
  /** @type {Label[]} */
  const labels = [];
  faces.forEach((f, i) => {
    for (const vi of f.vi) {
      const up = norm(sub(v[vi], f.c));
      const d = len(sub(v[vi], f.c));
      const t = String(vi + 1);
      labels.push({ face: i, text: t, at: add(f.c, mul(up, d * 0.52)), up, right: cross(f.n, up), size: d * 0.42, mark: false });
    }
  });
  /** @type {number[]} */
  const downFor = new Array(5).fill(-1);
  /** @type {number[]} */
  const valueOfDown = new Array(4).fill(0);
  faces.forEach((f, i) => {
    // вершина, которой нет на нижней грани, смотрит вверх
    const top = [0, 1, 2, 3].find((x) => !f.vi.includes(x)) ?? 0;
    valueOfDown[i] = top + 1;
    downFor[top + 1] = i;
  });
  return /** @type {Shape} */ ({
    id: 'd4',
    sides: 4,
    v,
    faces,
    labels,
    downFor,
    valueOfDown,
    sym,
    symFace,
    size: 1.18,
    rCol: 0,
    kI: 0.2,
    text: String,
  });
}

/** Верх цифры: к первой вершине грани. @param {Face} f @param {V3[]} v */
const toVertex = (f, v) => sub(v[f.vi[0]], f.c);
/** Верх цифры: к середине первой стороны (квадрат к6). @param {Face} f @param {V3[]} v */
const toEdge = (f, v) => sub(mul(add(v[f.vi[0]], v[f.vi[1]]), 0.5), f.c);
/** Верх цифры к10: к острию (вершина грани, самая далёкая от «пояса»). @param {Face} f @param {V3[]} v */
const toApex = (f, v) => {
  let best = f.vi[0];
  for (const i of f.vi) if (Math.abs(v[i][2]) > Math.abs(v[best][2])) best = i;
  return sub(v[best], f.c);
};

/**
 * Радиус столкновения кубиков между собой: середина между вписанной и описанной сферой.
 * @param {Shape} s
 */
function withCol(s) {
  const inr = Math.min(...s.faces.map((f) => f.rest));
  s.rCol = (inr + 1) / 2;
  return s;
}

/** Каждое число на двух гранях: верхняя грань 4…6 читается как 1…3. @param {Shape} s */
function twice(s) {
  const n = s.sides / 2;
  s.valueOfDown = s.valueOfDown.map((v) => (v - 1) % n + 1);
  return s;
}

/** @type {Record<string, Shape>} */
export const SHAPES = {
  d4: withCol(buildD4()),
  d6: withCol(build({ id: 'd6', v: cube(), size: 0.86, kI: 0.22, label: 1.15, up: toEdge })),
  // к3 в жизни бросают шестигранным, на котором 1, 2 и 3 стоят дважды
  d3: twice(withCol(build({ id: 'd3', v: cube(), size: 0.86, kI: 0.22, label: 1.15, up: toEdge, text: (x) => String((x - 1) % 3 + 1) }))),
  d8: withCol(build({ id: 'd8', v: octa(), size: 1.04, kI: 0.2, label: 1.36, up: toVertex })),
  d10: withCol(build({ id: 'd10', v: trapezo(), size: 1.0, kI: 0.26, label: 0.95, up: toApex, shift: -0.25 })),
  d12: withCol(build({ id: 'd12', v: dodeca(), size: 0.98, kI: 0.3, label: 1.0, up: toVertex })),
  d20: withCol(build({ id: 'd20', v: icosa(), size: 1.0, kI: 0.3, label: 1.36, up: toVertex })),
  // к100: десятки и единицы. Значение грани 1…10 означает цифру 0…9.
  d10t: withCol(build({ id: 'd10t', v: trapezo(), size: 1.0, kI: 0.26, label: 0.85, up: toApex, shift: -0.25, text: (x) => (x === 1 ? '00' : String((x - 1) * 10)) })),
  d10u: withCol(build({ id: 'd10u', v: trapezo(), size: 1.0, kI: 0.26, label: 0.95, up: toApex, shift: -0.25, text: (x) => String(x - 1) })),
};

/**
 * Кубики колод карт («Колода чудес» 22 карты, «Колода иллюзий» 34): такие бывают и в жизни, это к10, у которого граней больше.
 * Нужны редко, поэтому строятся при первом броске. @type {Record<number, () => Shape>}
 */
const RARE = {
  22: () => withCol(build({ id: 'd22', v: trapezo(11), size: 1.12, kI: 0.26, label: 0.95, up: toApex, shift: -0.6 })),
  34: () => withCol(build({ id: 'd34', v: trapezo(17), size: 1.2, kI: 0.26, label: 0.95, up: toApex, shift: -0.6 })),
};

/** Сколько граней у кубика каждого вида (для проверок и ядра). */
export const SIDES = { d3: 3, d4: 4, d6: 6, d8: 8, d10: 10, d12: 12, d20: 20 };

/**
 * Какой кубик нарисовать для «к<sides>».
 * @param {number} sides
 */
export function shapeFor(sides) {
  const s = SHAPES['d' + sides] || (RARE[sides] && (SHAPES['d' + sides] = RARE[sides]()));
  if (!s) throw new Error(`Нет кубика к${sides}`);
  return s;
}

/**
 * к100 = два к10. Значение 1…100 → значения граней десятков и единиц (1…10 каждое).
 * 100 читается как «00» и «0».
 * @param {number} value
 * @returns {[number, number]}
 */
export function splitD100(value) {
  const v = value % 100;
  return [Math.floor(v / 10) + 1, (v % 10) + 1];
}

/**
 * Обратно: значения граней десятков и единиц → 1…100.
 * @param {number} tens   1…10
 * @param {number} units  1…10
 */
export function joinD100(tens, units) {
  const v = (tens - 1) * 10 + (units - 1);
  return v === 0 ? 100 : v;
}

export { EPS };
