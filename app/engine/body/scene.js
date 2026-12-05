// @ts-check
// Сцена: мир живой панели, привязанный к странице.
//
// Всё видимое, что должно иметь вес, помечается в вёрстке атрибутом
// data-body="вид" (panel, card, chip, shelf; корень сцены — frame).
// Вложенность берётся из вёрстки: карточка внутри панели едет вместе с панелью.
//
// ДОГОВОР: свойство transform у элемента с data-body принадлежит живой панели.
// Своё смещение, поворот или масштаб такому элементу не задавать — повесить
// на внутренний элемент. В покое transform пустой: вёрстка ровно как была.

import { World } from "./world.js";
import { CH } from "./kinds.js";
import { realClock } from "./clock.js";
import { freshSeed } from "./rand.js";
import * as forces from "./forces.js";

/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./world.js').Vec} Vec */

/**
 * @typedef {object} SceneOptions
 * @property {import('./clock.js').Clock} [clock]
 * @property {number} [seed]
 * @property {boolean} [still]     без движения; по умолчанию как в настройках телефона
 * @property {boolean} [vibrate]   вибрация на удар (по желанию игрока)
 */

/**
 * @typedef {ReturnType<typeof createScene>} Scene
 */

/**
 * @param {HTMLElement} root  корень сцены (рама). Его край — стена.
 * @param {SceneOptions} [opts]
 */
export function createScene(root, opts = {}) {
  const clock = opts.clock ?? realClock();
  const still =
    opts.still ??
    (typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches);

  const world = new World({
    clock,
    seed: opts.seed ?? freshSeed(),
    still,
    adapter: {
      write(b) {
        const el = /** @type {HTMLElement|null} */ (b.el);
        if (!el) return;
        if (!b.moving && !b.rest) {
          if (b._t) {
            el.style.transform = "";
            b._t = "";
          }
          return;
        }
        const t = transformOf(b);
        if (t !== b._t) {
          el.style.transform = t;
          b._t = t;
        }
      },
      measure,
    },
  });

  const scene = {
    world,
    clock,
    root,
    /** Вибрация на удар: включает игрок. */
    vibrate: !!opts.vibrate,
    /** Перечитать тела из вёрстки (после смены экрана). */
    scan,
    /**
     * Точка экрана (clientX/Y) → координаты сцены.
     * @param {number} cx
     * @param {number} cy
     * @returns {Vec}
     */
    toLocal(cx, cy) {
      const r = root.getBoundingClientRect();
      return { x: cx - r.left, y: cy - r.top };
    },
    /** @param {Parameters<typeof forces.hit>[1]} o */
    hit(o) {
      buzz(8 + 5 * (o.power ?? 3));
      forces.hit(world, o);
    },
    /** @param {Parameters<typeof forces.push>[1]} o */
    push(o) {
      buzz(6 + 3 * (o.power ?? 3));
      forces.push(world, o);
    },
    /** @param {Parameters<typeof forces.quake>[1]} [o] */
    quake(o = {}) {
      const P = Math.round(o.power ?? 3);
      buzz([18, 30, 14, 34, 10, 38, 8].slice(0, 1 + 2 * Math.min(3, P)));
      forces.quake(world, o);
    },
    /** @param {Parameters<typeof forces.pull>[1]} o */
    pull(o) {
      buzz(12);
      forces.pull(world, o);
    },
    /** @param {Parameters<typeof forces.hold>[1]} o */
    hold(o) {
      buzz(6);
      return forces.hold(world, o);
    },
    /** Убрать сцену: снять transform со всех тел, отписаться. */
    destroy() {
      ro?.disconnect();
      removeEventListener("resize", onResize);
      for (const b of world.bodies) {
        const el = /** @type {HTMLElement|null} */ (b.el);
        if (el) el.style.transform = "";
      }
    },
  };

  /** @param {number|number[]} pattern */
  function buzz(pattern) {
    if (!scene.vibrate || world.still) return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      /* телефон не умеет — молча */
    }
  }

  /** Найти все тела в вёрстке. */
  function scan() {
    for (const b of [...world.bodies]) world.remove(b);
    /** @type {Map<Element, Body>} */
    const byEl = new Map();
    const els = [root, ...root.querySelectorAll("[data-body]")];
    for (const el of els) {
      const kind = /** @type {HTMLElement} */ (el).dataset.body || "frame";
      let parent = null;
      for (
        let a = el.parentElement;
        a && a !== root.parentElement;
        a = a.parentElement
      ) {
        const pb = byEl.get(a);
        if (pb) {
          parent = pb.k.fixed ? null : pb;
          break;
        }
      }
      const h = /** @type {HTMLElement} */ (el);
      const b = world.add(el === root ? "frame" : kind, {
        el,
        parent,
        name: h.dataset.name || h.id || undefined,
      });
      byEl.set(el, b);
    }
    world.dirty = true;
    world.prepare();
  }

  /** Измерить место всех тел из вёрстки (transform на время снимается). */
  function measure() {
    /** @type {[HTMLElement, string][]} */
    const saved = [];
    for (const b of world.bodies) {
      const el = /** @type {HTMLElement|null} */ (b.el);
      if (el && el.style.transform) {
        saved.push([el, el.style.transform]);
        el.style.transform = "";
      }
    }
    const R = root.getBoundingClientRect();
    // стена — внутренний край рамы
    world.frame = {
      x: root.clientLeft,
      y: root.clientTop,
      w: root.clientWidth,
      h: root.clientHeight,
    };
    for (const b of world.bodies) {
      const el = /** @type {HTMLElement|null} */ (b.el);
      if (!el || b.k.fixed) continue;
      const r = el.getBoundingClientRect();
      world.setRect(b, {
        x: r.left - R.left,
        y: r.top - R.top,
        w: r.width,
        h: r.height,
      });
      b.persp = Math.max(520, 2.6 * Math.max(r.width, r.height));
    }
    for (const [el, t] of saved) el.style.transform = t;
  }

  function onResize() {
    world.dirty = true;
  }

  /** @type {ResizeObserver|null} */
  let ro = null;
  if (typeof ResizeObserver === "function") {
    ro = new ResizeObserver(onResize);
    ro.observe(root);
  }
  addEventListener("resize", onResize);
  document.fonts?.ready.then(onResize);

  scan();
  return scene;
}

/** @param {number} v @param {number} d */
const fx = (v, d) => (Math.abs(v) < 1e-6 ? "0" : v.toFixed(d));

/**
 * Сдвиг тела строкой transform.
 * @param {Body} b
 */
export function transformOf(b) {
  const p = b.p;
  return (
    `translate3d(${fx(p[CH.X], 2)}px,${fx(p[CH.Y], 2)}px,0) ` +
    `perspective(${Math.round(b.persp ?? 600)}px) ` +
    `rotateX(${fx(p[CH.TX], 2)}deg) rotateY(${fx(p[CH.TY], 2)}deg) ` +
    `rotate(${fx(p[CH.R], 2)}deg) scale(${(1 + p[CH.S]).toFixed(4)})`
  );
}
