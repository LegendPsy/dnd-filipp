// СПОКОЙНЫЙ ХОД СЦЕНЫ. «Слишком быстро, не успеваю понять»: сцену растягивают целиком, на главном она задерживается, а сам удар идёт в
// полную силу. Сцена остаётся написанной в своих мс, их и называют куски; лист и плитки растягиваются вместе с холстом.

/** @typedef {import('../ways.js').Way} Way */

/**
 * Пара для WAYS: сцена спокойным ходом и её новая длина.
 * @param {Way} make @param {number} end длина сцены в её мс
 * @param {number} k во сколько раз медленнее @param {[number, number, number][]} [parts] куски по порядку: с какого мс, по какое, во сколько раз
 * @returns {[Way, number]}
 */
export function calm(make, end, k, parts = []) {
  /** Изломы хода: мс сцены, мс на часах, растяжка дальше. @type {[number, number, number][]} */
  const line = [[0, 0, k]], add = (/** @type {number} */ s, /** @type {number} */ to) => { const [a, r, z] = line[line.length - 1]; if (s === a) line.pop(); line.push([s, r + (s - a) * z, to]); };
  for (const [a, b, z] of parts) { add(a, z); add(b, k); }
  const pick = (/** @type {number} */ v, /** @type {0 | 1} */ i) => { let l = line[0]; for (const x of line) if (x[i] <= v) l = x; return l; };
  const real = (/** @type {number} */ s) => { const [a, r, z] = pick(s, 0); return r + (s - a) * z; }, scene = (/** @type {number} */ t) => { const [a, r, z] = pick(t, 1); return a + (t - r) / z; };
  /** Движение плитки, заданное до начала сцены: те же места в те же мс сцены. @param {any} S */
  const slow = (S) => (/** @type {any} */ n, /** @type {Keyframe[]} */ kf, /** @type {KeyframeAnimationOptions} */ op) => {
    const T = +(op.delay || 0), D = +(op.duration || 0), R = real(T), L = real(T + D) - R, at = kf.map((f, i) => f.offset ?? (i ? (i === kf.length - 1 ? 1 : null) : 0));
    for (let i = 1; i < at.length; i++) if (at[i] === null) { let j = i; while (at[j] === null) j++; const a = /** @type {number} */ (at[i - 1]), b = /** @type {number} */ (at[j]); for (let m = i; m < j; m++) at[m] = a + (b - a) * (m - i + 1) / (j - i + 1); }
    return S.move(n, kf.map((f, i) => ({ ...f, offset: L ? Math.min(1, (real(T + D * /** @type {number} */ (at[i])) - R) / L) : at[i] })), { ...op, delay: R, duration: L });
  };
  return [(w) => {
    let live = false; const S = Object.create(w.S), was = slow(w.S);
    // что толкнул удар внутри сцены, идёт своим обычным ходом
    S.move = (/** @type {any} */ n, /** @type {any} */ kf, /** @type {any} */ op) => (live ? w.S.move(n, kf, op) : was(n, kf, op));
    const p = make({ ...w, S }), step = p.step, ms = p.ms;
    return { ...p, ms: ms === undefined ? ms : real(ms), step(t, o) { live = true; return step.call(p, scene(t), o); } };
  }, Math.round(real(end))];
}
