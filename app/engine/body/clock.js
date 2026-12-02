// @ts-check
// Часы мира. Мир не знает, настоящее время идёт или виртуальное.
//
// realClock    — кадры браузера (requestAnimationFrame), для людей.
// virtualClock — время двигает проверка: advance(80) = прошло 80 мс.
//                Так автопроверки шагают кадр за кадром и не зависят
//                от скорости машины.

/**
 * @typedef {object} Clock
 * @property {() => number} now              текущее время, мс
 * @property {(cb: (t: number) => void) => number} frame   попросить следующий кадр
 * @property {(id: number) => void} cancel   отменить просьбу
 * @property {boolean} virtual
 */

/** @returns {Clock} */
export function realClock() {
  return {
    virtual: false,
    now: () => performance.now(),
    frame: (cb) => requestAnimationFrame(cb),
    cancel: (id) => cancelAnimationFrame(id),
  };
}

/**
 * @typedef {Clock & {
 *   advance: (ms: number) => number,
 *   runUntilIdle: (maxMs?: number) => number,
 *   pending: () => number,
 *   frameMs: number,
 * }} VirtualClock
 */

/**
 * @param {{frameMs?: number, start?: number}} [opts]
 * @returns {VirtualClock}
 */
export function virtualClock(opts = {}) {
  const frameMs = opts.frameMs ?? 1000 / 60;
  let t = opts.start ?? 0;
  let nextId = 1;
  let debt = 0;
  /** @type {Map<number, (t: number) => void>} */
  let queue = new Map();

  function oneFrame() {
    t += frameMs;
    const run = queue;
    queue = new Map();
    for (const cb of run.values()) cb(t);
  }

  return {
    virtual: true,
    frameMs,
    now: () => t,
    frame(cb) {
      const id = nextId++;
      queue.set(id, cb);
      return id;
    },
    cancel(id) {
      queue.delete(id);
    },
    /**
     * Прожить ms миллисекунд кадрами. Кадры идут ровно через frameMs;
     * остаток меньше кадра копится до следующего вызова.
     * Возвращает число прожитых кадров.
     */
    advance(ms) {
      debt += ms;
      let n = 0;
      while (debt >= frameMs - 1e-6) {
        debt -= frameMs;
        oneFrame();
        n++;
      }
      return n;
    },
    /** Жить, пока кто-то просит кадры (мир не уснул). Возвращает прожитые мс. */
    runUntilIdle(maxMs = 10000) {
      const start = t;
      while (queue.size && t - start < maxMs) oneFrame();
      return t - start;
    },
    pending: () => queue.size,
  };
}
