// @ts-check
// Виды тел живой панели и их вес. Одна таблица на всё приложение:
// материал один, универсальный (решение Алексея 2026-12-02, план 4.2).
//
// m     масса: чем тяжелее, тем меньше сдвиг от того же удара
// f     частота пружины, Гц: тяжёлое качается медленнее
// z     затухание (0 звенит долго, 1 без перелёта); около 0.4 = один-два перелёта
// move  самый большой сдвиг в плоскости, px (дальше упор: тело бьётся и отскакивает)
// rot   самый большой поворот, градусы
// tilt  самый большой наклон «в глубину», градусы (нажали на край: край ушёл вниз)
// press самое сильное проминание (доля размера)
// collide  сталкивается с соседями по родителю (карточка о карточку)
// wall     бьётся о раму экрана

/**
 * @typedef {object} Kind
 * @property {boolean} [fixed]   не двигается совсем (рама, стол)
 * @property {number} m
 * @property {number} f
 * @property {number} z
 * @property {number} move
 * @property {number} rot
 * @property {number} tilt
 * @property {number} press
 * @property {boolean} collide
 * @property {boolean} wall
 */

/** @type {Record<string, Kind>} */
export const KINDS = {
  // Рама: край экрана. Не двигается, о неё бьются.
  frame: { fixed: true, m: Infinity, f: 0, z: 1, move: 0, rot: 0, tilt: 0, press: 0, collide: false, wall: false },
  // Панель: экран вкладки целиком. Тяжёлая, ход до 6 px.
  panel: { m: 6, f: 4.2, z: 0.5, move: 6, rot: 0.6, tilt: 1.2, press: 0.012, collide: false, wall: false },
  // Полка: шапка, счётчик хитов, вкладки. Средняя.
  shelf: { m: 3, f: 5.6, z: 0.45, move: 10, rot: 2.5, tilt: 5, press: 0.03, collide: true, wall: true },
  // Карточка: характеристика, заклинание, действие. Средняя, до 14 px.
  card: { m: 2, f: 6.5, z: 0.42, move: 14, rot: 4, tilt: 8, press: 0.05, collide: true, wall: true },
  // Фишка ресурса: ячейка, заряд, сердце. Лёгкая, до 24 px.
  chip: { m: 0.55, f: 8.5, z: 0.33, move: 24, rot: 14, tilt: 16, press: 0.12, collide: true, wall: true },
};

/** Каналы движения тела (номера в массивах p и v). */
export const CH = Object.freeze({ X: 0, Y: 1, R: 2, TX: 3, TY: 4, S: 5 });
export const NCH = 6;
