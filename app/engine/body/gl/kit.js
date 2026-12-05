// @ts-check
// Мелочи для рисунков WebGL: плавности, смешение цветов, случайность.

export const TAU = Math.PI * 2;

/** Самый тёмный допустимый канал: ниже — это уже тёмное пятно (правило Алексея, завет 5). */
export const LIGHT_MIN = 150;

/** Сколько четвёрок чисел материал может передать массивом (пятна, лучи, клубы). */
export const MAX_SPOTS = 16;
/** Ширина картинки чисел uSeg (точек RGBA в строке), см. Uniforms.seg в layer.js. */
export const SEG_W = 256;

/** @param {number} v */
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Быстро в начале, мягко в конце. @param {number} t */
export const ease = (t) => 1 - Math.pow(1 - clamp01(t), 3);

/** Мягко в начале и в конце. @param {number} t */
export const smooth = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};

/** Перелёт и возврат (как пружина): к 1 с выбросом. @param {number} t */
export const back = (t) => {
  t = clamp01(t);
  const s = 1.7;
  return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};

/**
 * @param {[number, number, number]} a @param {[number, number, number]} b @param {number} t
 * @returns {[number, number, number]}
 */
export const mix = (a, b, t) => {
  t = clamp01(t);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};

/** Гладкий шум одного числа (для мерцания без таймера: от времени рисунка). @param {number} x */
export function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const h = (/** @type {number} */ n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}
