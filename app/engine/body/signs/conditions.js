// @ts-check
// Знаки состояний на самой панели (B5, план 4.6 пункт 4; завет 6: показать,
// а не объяснить). Первые три по плану: «Сбит с ног», «Опутан», «Отравлен».
// Остальные двенадцать — после того, как Алексей одобрит эти три (скилл
// «Физическая правда эффектов»: один образец, потом семья).
//
// Правило для всех: в покое знак неподвижен (кадров нет), цифры читаются
// так же, как без состояния; знак ложится только на края, щели и углы.
//
// ── Сбит с ног (prone) ──
//  Причина: героя сбили с ног (cond.on prone). Носителя не видно: удар
//  получил сам герой, а панель — это он. Контакт: нижний край панели о пол
//  (полка вкладок под ней). Материал: панель тяжёлая плита. Последствие:
//  панель тяжело заваливается на бок (поворот вокруг нижнего угла, оседает
//  вниз, чуть дальше от глаз), в миг касания пола вкладки под ней
//  вздрагивают, карточки внутри по инерции досылаются вниз и пружинят.
//  Лежит под наклоном, неподвижно. Возврат (cond.off, встал): панель
//  медленно, с усилием, поднимается без отскока и встаёт ровно в вёрстку.
//
// ── Опутан (restrained) ──
//  Причина: героя опутали (сеть, паутина, лозы; cond.on restrained).
//  Носитель: липкие нити. Они выстреливают из щелей и цепляются за углы
//  карточек. Контакт: углы карточек и узлы, где сходятся щели. Материал:
//  нить липкая и почти не тянется. Последствие: на каждом перекрёстке щелей
//  паутинный узел (нити от углов к узлу и между соседними углами); карточки
//  связаны: удар едва сдвигает их, нити натягиваются и держат. Возврат
//  (cond.off, вырвался): нити лопаются одна за другой, обрывки повисают и
//  распускаются там, где висят; карточки отпускает.
//
// ── Отравлен (poisoned) ──
//  Причина: яд внутри героя (cond.on poisoned). Носителя не видно: яд
//  проступает изнутри. Контакт: по всему краю панели сразу. Материал:
//  вязкая светло-зелёная маслянистая плёнка (тот же яд, что у урона ядом).
//  Последствие: плёнка наползает по краю панели от середин сторон к углам и
//  застывает; панель один раз медленно мутит (покачивание), потом стоит.
//  Карточки плёнка не закрывает. Возврат (cond.off): плёнка редеет и
//  впитывается в край, откуда проступила.

import { createThread } from "./thread.js";
import { nudge } from "../forces.js";
import { DAMAGE } from "../react.js";
import { clamp01, ease } from "../gl/kit.js";

/** @typedef {import('../world.js').Body} Body */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {import('./thread.js').Look} Look */

/** Паутина: серебристо-белая липкая нить, своего света нет. @type {Look} */
const SILK = {
  ink: [236, 238, 244],
  hot: [255, 255, 255],
  w: 0.95,
  glow: 0,
  knot: 1.2,
  pin: 1.2,
  pinRing: false,
};

/** Как лежит сбитая с ног панель: поворот, осела вниз, чуть дальше от глаз. */
export const PRONE_POSE = { r: 1.3, y: 2, s: -0.012 };

/**
 * @param {{scene: any, overlay: ReturnType<typeof import('../overlay.js').createOverlay>}} ctx
 */
export function createConditions(ctx) {
  const { scene, overlay } = ctx;
  const world = scene.world;
  /** Что сейчас наложено: id → как снять. @type {Map<string, () => void>} */
  const on = new Map();

  /** Панель экрана (самое крупное тело вида panel). */
  const panel = () => {
    /** @type {Body|null} */
    let best = null;
    for (const b of world.bodies)
      if (
        b.kind === "panel" &&
        (!best || b.rect.w * b.rect.h > best.rect.w * best.rect.h)
      )
        best = b;
    return best;
  };

  // ── Сбит с ног ──
  function prone() {
    const P = panel();
    if (!P) return () => {};
    const r = P.rect;
    // заваливается тяжело: пружина мягче, перелёт — это удар о пол
    world.tune(P, { f: 0.62, z: 0.8, ms: 900 });
    world.pose(P, PRONE_POSE);
    // миг касания пола: вкладки под панелью вздрагивают, карточки досылает вниз
    world.after(world.still ? 0 : 190, () => {
      for (const b of world.bodies) {
        if (b.k.fixed || b === P) continue;
        if (b.parent === P) nudge(world, b, { y: 0.32, r: 0.08 });
        else if (b.rect.y >= r.y + r.h - 1)
          nudge(world, b, { y: 0.4, tx: -0.2 });
      }
      if (scene.vibrate) navigator.vibrate?.(22);
    });
    return () => {
      // встаёт медленно, с усилием, без отскока
      world.tune(P, { f: 0.5, z: 1.25, ms: 1400 });
      world.pose(P, null);
    };
  }

  // ── Опутан ──
  function restrained() {
    const P = panel();
    if (!P) return () => {};
    const cards = world.bodies.filter(
      (b) => b.kind === "card" && b.parent === P,
    );
    /** Углы карточек (точка на скруглении под 45°). */
    const corners = [];
    for (const c of cards) {
      const r = c.rect;
      const rad = Math.min(overlay.radius(c), r.w / 2, r.h / 2);
      const k = rad * (1 - Math.SQRT1_2);
      corners.push(
        { c, x: r.x + k, y: r.y + k, sx: -1, sy: -1 },
        { c, x: r.x + r.w - k, y: r.y + k, sx: 1, sy: -1 },
        { c, x: r.x + k, y: r.y + r.h - k, sx: -1, sy: 1 },
        { c, x: r.x + r.w - k, y: r.y + r.h - k, sx: 1, sy: 1 },
      );
    }
    // перекрёстки щелей: углы разных карточек, которые смотрят друг на друга и рядом
    const near = 34;
    /** @type {typeof corners[]} */
    const hubs = [];
    const used = new Set();
    for (const a of corners) {
      if (used.has(a)) continue;
      const grp = [a];
      for (const b of corners) {
        if (
          b === a ||
          used.has(b) ||
          b.c === a.c ||
          grp.some((g) => g.c === b.c)
        )
          continue;
        if (Math.hypot(b.x - a.x, b.y - a.y) > near) continue;
        // смотрят друг на друга: угол b лежит в сторону, куда «смотрит» угол a
        if ((b.x - a.x) * a.sx < -2 && (b.y - a.y) * a.sy < -2) continue;
        grp.push(b);
      }
      if (grp.length < 2) continue;
      for (const g of grp) used.add(g);
      hubs.push(grp);
    }
    /** @type {ReturnType<typeof createThread>[]} */
    const strands = [];
    // липкая нить провисает только поперёк тяжести: стоячая (сверху вниз)
    // натянута, иначе её излишек сминается у нижнего конца в комок
    const sag = (
      /** @type {number} */ s,
      /** @type {number} */ ax,
      /** @type {number} */ ay,
      /** @type {number} */ bx,
      /** @type {number} */ by,
    ) =>
      s *
      Math.max(
        0.08,
        Math.abs(bx - ax) / Math.max(1e-6, Math.hypot(bx - ax, by - ay)),
      );
    let n = 0;
    for (const grp of hubs) {
      const hx = grp.reduce((s, g) => s + g.x, 0) / grp.length;
      const hy = grp.reduce((s, g) => s + g.y, 0) / grp.length;
      // узел паутины: нить от каждого угла к узлу, вокруг — от угла к соседнему углу
      const ring = [...grp].sort(
        (p, q) =>
          Math.atan2(p.y - hy, p.x - hx) - Math.atan2(q.y - hy, q.x - hx),
      );
      for (const g of ring) {
        strands.push(
          createThread(
            { overlay, world },
            g.c,
            {
              kind: "seam",
              knot: { x: g.x, y: g.y },
              pin: { x: hx, y: hy, body: P },
              tail: 0,
              side: "web",
            },
            {
              look: SILK,
              slack: sag(0.1, g.x, g.y, hx, hy),
              delay: 24 * n++,
              seed: n,
            },
          ),
        );
      }
    }
    // щели между соседними карточками: нити перекинуты поперёк, вкось, с провисом —
    // карточки «сшиты» липкой паутиной по краям (на края, а не на надписи)
    let z = 7;
    const rnd = () => {
      z = (z * 16807) % 2147483647;
      return z / 2147483647;
    };
    for (let i = 0; i < cards.length; i++) {
      for (let j = 0; j < cards.length; j++) {
        if (i === j) continue;
        const A = cards[i].rect;
        const B = cards[j].rect;
        const gx = B.x - (A.x + A.w);
        const gy = B.y - (A.y + A.h);
        const oy0 = Math.max(A.y, B.y);
        const oy1 = Math.min(A.y + A.h, B.y + B.h);
        const ox0 = Math.max(A.x, B.x);
        const ox1 = Math.min(A.x + A.w, B.x + B.w);
        /** @type {{ax: number, ay: number, bx: number, by: number}[]} */
        const lace = [];
        if (gx > 2 && gx < 26 && oy1 - oy0 > 40) {
          // шов по вертикали: нити поперёк, концы на боковых краях
          for (const u of [
            0.12 + 0.1 * rnd(),
            0.42 + 0.16 * rnd(),
            0.78 + 0.1 * rnd(),
          ]) {
            const y = oy0 + 14 + (oy1 - oy0 - 28) * u;
            const off = (rnd() - 0.5) * 18;
            lace.push({
              ax: A.x + A.w - 0.8,
              ay: y,
              bx: B.x + 0.8,
              by: Math.min(oy1 - 12, Math.max(oy0 + 12, y + off)),
            });
          }
        } else if (gy > 2 && gy < 26 && ox1 - ox0 > 40) {
          // шов по горизонтали: нити поперёк, концы на нижнем и верхнем краях
          for (const u of [
            0.12 + 0.1 * rnd(),
            0.45 + 0.12 * rnd(),
            0.8 + 0.08 * rnd(),
          ]) {
            const x = ox0 + 14 + (ox1 - ox0 - 28) * u;
            const off = (rnd() - 0.5) * 22;
            lace.push({
              ax: x,
              ay: A.y + A.h - 0.8,
              bx: Math.min(ox1 - 12, Math.max(ox0 + 12, x + off)),
              by: B.y + 0.8,
            });
          }
        }
        for (const l of lace) {
          strands.push(
            createThread(
              { overlay, world },
              cards[i],
              {
                kind: "seam",
                knot: { x: l.ax, y: l.ay },
                pin: { x: l.bx, y: l.by, body: cards[j] },
                tail: 0,
                side: "web",
              },
              {
                look: SILK,
                slack: sag(0.12 + 0.18 * rnd(), l.ax, l.ay, l.bx, l.by),
                delay: 24 * n++,
                seed: n,
              },
            ),
          );
        }
      }
    }
    // карточки связаны: пружина жёсткая и вязкая; связало — дёрнуло к узлам
    world.after(world.still ? 0 : 260, () => {
      for (const c of cards) {
        world.bind(c, { f: 2.3, z: 1.8 });
        nudge(world, c, { s: -0.25 });
      }
    });
    return () => {
      strands.forEach((s, i) =>
        world.after(world.still ? 0 : 35 * i, () => s.check(false)),
      );
      for (const c of cards) world.bind(c, null);
    };
  }

  // ── Отравлен ──
  function poisoned() {
    const P = panel();
    if (!P) return () => {};
    const K = DAMAGE.poi;
    const GROW = 900;
    const GONE = 1100;
    let t = 0;
    /** −1 — уходит (впитывается), иначе наползает и стоит. */
    let leaving = -1;
    const item = overlay.coat(
      P,
      "own",
      {
        tick: (
          /** @type {Item} */ it,
          /** @type {Env} */ env,
          /** @type {number} */ ms,
        ) => {
          t += env.still ? 1e6 : ms;
          if (leaving >= 0) {
            leaving += env.still ? 1e6 : ms;
            if (leaving >= GONE) {
              it.stay = false;
              it.life = it.t;
            }
          }
        },
        busy: () => t < GROW || leaving >= 0,
        gl: (
          /** @type {import('../gl/layer.js').Pen} */ g,
          /** @type {Item} */ it,
          /** @type {Env} */ env,
        ) => {
          const r = P.rect;
          const grow = ease(t / GROW);
          const go = leaving >= 0 ? ease(leaving / GONE) : 0;
          const R = Math.hypot(r.w, r.h) * 0.75 * grow;
          // толщина плёнки: наползает до 9, уходя, редеет к самому краю
          const th = 9 * (1 - go);
          g.over();
          g.mat("poisonFilm", r.x - 1, r.y - 1, r.w + 2, r.h + 2, {
            // время плёнки стоит: застывшие разводы, без течения (знак неподвижен)
            a: [0.95 * (1 - go * 0.6), Math.max(3, R), 3.7, 11.3],
            b: [
              r.x + r.w / 2,
              r.y + r.h / 2,
              env.low ? 1 : 0,
              Math.max(0.5, th),
            ],
            k1: K.glow,
            k2: K.core,
          });
          void it;
        },
        draw2d: (/** @type {CanvasRenderingContext2D} */ c2) => {
          const r = P.rect;
          const a =
            clamp01(t / GROW) *
            (leaving >= 0 ? 1 - clamp01(leaving / GONE) : 1);
          c2.strokeStyle = `rgba(${K.glow.join(",")},${0.35 * a})`;
          c2.lineWidth = 6;
          c2.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
        },
      },
      { stay: true },
    );
    // панель один раз мутит: медленное покачивание, потом стоит
    world.tune(P, { f: 0.45, z: 0.45, ms: 1600 });
    nudge(world, P, { r: 0.5, x: 0.15 }, 120);
    return () => {
      leaving = 0;
      void item;
      overlay.stir();
    };
  }

  /** @type {Record<string, () => () => void>} */
  const MAKE = { prone, restrained, poisoned };

  return {
    /** Какие состояния панель умеет показывать сейчас. */
    known: Object.keys(MAKE),
    /** Что наложено. */
    get active() {
      return [...on.keys()];
    },
    /** @param {string} id */
    on(id) {
      if (on.has(id) || !MAKE[id]) return;
      on.set(id, MAKE[id]());
    },
    /** @param {string} id */
    off(id) {
      const end = on.get(id);
      if (!end) return;
      on.delete(id);
      end();
    },
    /** Смена экрана: снять всё сразу, без анимации. */
    clear() {
      for (const id of [...on.keys()]) {
        const P = panel();
        if (id === "prone" && P) {
          world.pose(P, null);
        }
      }
      on.clear();
      for (const b of world.bodies) if (b.bound) world.bind(b, null);
    },
  };
}
