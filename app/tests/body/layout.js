// @ts-check
// Вёрстка стенда числами: мир проверяется в node без браузера.
// Размеры как у стенда на телефоне 390 px шириной.
import { World } from '../../engine/body/world.js';
import { virtualClock } from '../../engine/body/clock.js';

/**
 * @param {{seed?: number, still?: boolean, frameMs?: number}} [o]
 */
export function standWorld(o = {}) {
  return standWorldOn(virtualClock({ frameMs: o.frameMs }), o);
}

/**
 * Часы, где каждый кадр приходит через свой промежуток: опоздавший кадр,
 * догоняющий за ним, смена шага экрана. Мир считает их виртуальными (время
 * двигает проверка).
 */
export function gapClock() {
  let t = 0;
  let nextId = 1;
  /** @type {Map<number, (t: number) => void>} */
  let queue = new Map();
  return {
    virtual: true,
    now: () => t,
    /** @param {(t: number) => void} cb */
    frame(cb) {
      const id = nextId++;
      queue.set(id, cb);
      return id;
    },
    /** @param {number} id */
    cancel(id) {
      queue.delete(id);
    },
    /** Следующий кадр через gap миллисекунд. @param {number} gap */
    step(gap) {
      t += gap;
      const run = queue;
      queue = new Map();
      for (const cb of run.values()) cb(t);
    },
    pending: () => queue.size,
  };
}

/**
 * Тот же мир на своих часах.
 * @template {import('../../engine/body/clock.js').Clock} C
 * @param {C} clock
 * @param {{seed?: number, still?: boolean, stepProbe?: boolean}} [o]
 */
export function standWorldOn(clock, o = {}) {
  /** @type {Map<string, any>} */
  const writes = new Map();
  const world = new World({
    clock,
    seed: o.seed ?? 7,
    still: o.still,
    stepProbe: o.stepProbe,
    adapter: { write: (b) => writes.set(b.name, b.moving) },
  });
  world.frame = { x: 0, y: 0, w: 370, h: 520 };
  const header = world.add('shelf', { name: 'header', rect: { x: 10, y: 10, w: 350, h: 56 } });
  world.add('shelf', { name: 'hp', parent: header, rect: { x: 260, y: 18, w: 92, h: 40 } });
  const panel = world.add('panel', { name: 'panel', rect: { x: 10, y: 76, w: 350, h: 360 } });
  const cw = 106;
  const ch = 120;
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    world.add('card', { name: `card${i}`, parent: panel, rect: { x: 22 + col * (cw + 10), y: 88 + row * (ch + 10), w: cw, h: ch } });
  }
  for (let i = 0; i < 7; i++) {
    world.add('chip', { name: `chip${i}`, parent: panel, rect: { x: 26 + i * 46, y: 370, w: 34, h: 34 } });
  }
  for (let i = 0; i < 4; i++) {
    world.add('shelf', { name: `tab${i}`, rect: { x: 10 + i * 89, y: 448, w: 81, h: 60 } });
  }
  world.dirty = false;
  return { world, clock };
}
