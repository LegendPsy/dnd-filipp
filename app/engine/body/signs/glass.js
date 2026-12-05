// @ts-check
// Концентрация — стекло на карточке заклинания (B5, решение Алексея
// 2026-12-05 вместо нити: «то заклинание, которое поддерживается
// концентрацией, покрывается чем-то стеклянным»).
//
// ── Начало концентрации (conc.start) ──
//  Причина: чародей начал держать заклинание. Носитель: тонкая прозрачная
//  пластина стекла. Контакт: всё лицо карточки сразу, миг посадки.
//  Материал: стекло — прозрачное, твёрдое, с гранью по краю; свет падает
//  сверху слева: верхняя и левая кромки светлее, по стеклу один косой
//  неподвижный отблеск. Последствие: пластину кладут на карточку — она
//  опускается чуть сверху (ближе к глазу, потому крупнее) и ложится;
//  карточку чуть вдавливает её весом. Дальше стекло лежит неподвижно и
//  едет вместе с карточкой (кадров нет).
//
// ── Удар, концентрация устояла (conc.check ok) ──
//  Карточку трясёт удар, стекло на ней целое и движется с ней: оно часть
//  карточки. Ничего лишнего.
//
// ── Удар, концентрация сорвана (conc.check !ok) ──
//  Причина: урон сбил концентрацию. Контакт: точка удара на карточке.
//  Материал: каленое стекло — трещины разбегаются из точки удара мгновенно,
//  лучами и кольцами (у точки куски мелкие, дальше крупные). Последствие:
//  миг стекло держится в раме трещин, потом куски выпадают: ближние к удару
//  отлетают от него, все падают вниз, кувыркаясь, на дно панели. Возврат:
//  упавший кусок раскалывается в мелкую светлую крошку, и та тает там, где
//  легла. Карточка под стеклом цела.
//
// ── Конец по своей воле (conc.break без провала) ──
//  Пластину снимают: она поднимается (растёт к глазу) и светлеет до нуля.

import { nudge } from "../forces.js";
import { cut, uvOf } from "../gl/shatter.js";
import { clamp01 } from "../gl/kit.js";
import { placeOf } from "../place.js";

/** @typedef {import('../world.js').Body} Body */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** Времена, мс. */
export const GLASS_T = { land: 240, hold: 130, lie: 160, melt: 420, lift: 280 };
/** Тяжесть кусков, точек за мс². */
const G = 0.0017;
/** Светлая крошка. @type {RGB} */
const CRUMB = [236, 244, 255];
/** Кромка стекла. @type {RGB} */
const EDGE = [244, 249, 255];

const ease = (/** @type {number} */ t) => 1 - Math.pow(1 - clamp01(t), 3);

/**
 * Картинка стекла размером с карточку: почти прозрачная, грань светлее
 * сверху слева, один косой отблеск. Только светлое.
 * @param {number} w @param {number} h @param {number} rad
 */
function glassImage(w, h, rad) {
  const k = 2;
  const cv = document.createElement("canvas");
  cv.width = Math.max(2, Math.round(w * k));
  cv.height = Math.max(2, Math.round(h * k));
  const c = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d"));
  c.scale(k, k);
  const rr = (/** @type {number} */ i) => {
    c.beginPath();
    c.roundRect(i, i, w - 2 * i, h - 2 * i, Math.max(0, rad - i));
  };
  // само стекло: едва заметная холодная светлая заливка, к низу прозрачнее
  const body = c.createLinearGradient(0, 0, w * 0.4, h);
  body.addColorStop(0, "rgba(236,244,255,0.13)");
  body.addColorStop(1, "rgba(236,244,255,0.05)");
  rr(0);
  c.fillStyle = body;
  c.fill();
  // косой отблеск: широкая мягкая полоса и узкая рядом
  c.save();
  rr(0);
  c.clip();
  const band = (
    /** @type {number} */ at,
    /** @type {number} */ wd,
    /** @type {number} */ a,
  ) => {
    const g = c.createLinearGradient(0, 0, w, h * 0.55);
    g.addColorStop(clamp01(at - wd), "rgba(255,255,255,0)");
    g.addColorStop(clamp01(at), `rgba(255,255,255,${a})`);
    g.addColorStop(clamp01(at + wd), "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };
  band(0.3, 0.12, 0.16);
  band(0.47, 0.035, 0.14);
  c.restore();
  // грань: свет сверху слева
  const edge = c.createLinearGradient(0, 0, w, h);
  edge.addColorStop(0, "rgba(255,255,255,0.75)");
  edge.addColorStop(0.5, "rgba(255,255,255,0.32)");
  edge.addColorStop(1, "rgba(255,255,255,0.18)");
  rr(0.6);
  c.lineWidth = 1.2;
  c.strokeStyle = edge;
  c.stroke();
  // толщина: вторая тонкая кромка внутри
  rr(2.2);
  c.lineWidth = 0.6;
  c.strokeStyle = "rgba(255,255,255,0.16)";
  c.stroke();
  return cv;
}

/**
 * Скруглённый прямоугольник выпуклым многоугольником (для веера texPoly).
 * @param {import('../world.js').Rect} r @param {number} rad
 */
function roundPoly(r, rad) {
  const R = Math.min(rad, r.w / 2, r.h / 2);
  /** @type {number[]} */
  const xy = [];
  const corners = [
    [r.x + r.w - R, r.y + R, -Math.PI / 2],
    [r.x + r.w - R, r.y + r.h - R, 0],
    [r.x + R, r.y + r.h - R, Math.PI / 2],
    [r.x + R, r.y + R, Math.PI],
  ];
  for (const [cx, cy, a0] of corners)
    for (let i = 0; i <= 5; i++) {
      const a = a0 + (i / 5) * (Math.PI / 2);
      xy.push(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    }
  return xy;
}

/**
 * Светлая кромка многоугольника (трещина, скол).
 * @param {import('../gl/layer.js').Pen} g @param {number[]} xy @param {number} a
 */
function outline(g, xy, a) {
  if (a <= 0.01) return;
  g.line([...xy, xy[0], xy[1]], 0.65, EDGE, a, 0.6);
}

/**
 * Стекло на карточке.
 * @param {{scene: any, overlay: ReturnType<typeof import('../overlay.js').createOverlay>}} ctx
 * @param {Body} card
 * @param {{quick?: boolean, seed?: number}} [o]
 */
export function createGlass(ctx, card, o = {}) {
  const { scene, overlay } = ctx;
  const world = scene.world;
  const r = { ...card.rect };
  const rad = overlay.radius(card);
  const img = glassImage(r.w, r.h, rad);
  const whole = roundPoly(r, rad);
  const wholeUV = uvOf(whole, r);
  /** 'land' ложится, 'hold' лежит, 'crack' треснуло, 'fall' куски падают, 'lift' снимают. */
  let phase = o.quick || world.still ? "hold" : "land";
  let t = 0;
  /** @type {(() => void)|null} */
  let onGone = null;
  /**
   * Куски после удара.
   * @type {{xy: number[], uv: number[], ox: number, oy: number, x: number, y: number, vx: number, vy: number, rot: number, w: number, rest: number, a: number, floor: number}[]}
   */
  let pieces = [];
  /** Трещины: рёбра кусков (координаты карточки в покое). @type {number[][]} */
  let cracks = [];
  let z = ((o.seed ?? 1) * 9301 + 49297) % 233280 || 1;
  const rnd = () => {
    z = (z * 16807) % 2147483647;
    return z / 2147483647;
  };

  /** Точка карточки в покое → где она сейчас. @param {number[]} xy @param {number} [s] сжатие к середине (1 — нет) */
  function place(xy, s = 1) {
    const M = placeOf(card);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    /** @type {number[]} */
    const out = [];
    for (let i = 0; i < xy.length; i += 2) {
      const x = cx + (xy[i] - cx) * s;
      const y = cy + (xy[i + 1] - cy) * s;
      out.push(M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]);
    }
    return out;
  }

  /** Треснуть в точке at (координаты сцены в покое). @param {{x: number, y: number}} at */
  function crack(at) {
    const ax = Math.min(r.x + r.w - 2, Math.max(r.x + 2, at.x));
    const ay = Math.min(r.y + r.h - 2, Math.max(r.y + 2, at.y));
    // зёрна лучами и кольцами: у точки удара мелко, дальше крупно
    /** @type {number[]} */
    const seeds = [];
    const rays = 9;
    const a0 = rnd() * Math.PI * 2;
    const far = Math.hypot(
      Math.max(ax - r.x, r.x + r.w - ax),
      Math.max(ay - r.y, r.y + r.h - ay),
    );
    for (const ringR of [7, 19, 38, 66, 110, 170]) {
      if (ringR > far + 30) break;
      for (let i = 0; i < rays; i++) {
        const a =
          a0 +
          ((i + (ringR % 2 ? 0.5 : 0) + (rnd() - 0.5) * 0.5) / rays) *
            Math.PI *
            2;
        const d = ringR * (0.8 + 0.4 * rnd());
        seeds.push(ax + Math.cos(a) * d, ay + Math.sin(a) * d);
      }
    }
    const shards = cut(r, seeds, [], far + 40);
    // кромку скругления обрезаем: кусок не выходит за край карточки
    const R = Math.min(rad, r.w / 2, r.h / 2);
    const inside = (/** @type {number} */ x, /** @type {number} */ y) => {
      const qx = Math.max(r.x + R - x, 0, x - (r.x + r.w - R));
      const qy = Math.max(r.y + R - y, 0, y - (r.y + r.h - R));
      return qx * qx + qy * qy <= R * R + 0.01;
    };
    const P = card.parent;
    const floor = P
      ? P.rect.y + P.rect.h - 5
      : world.frame.y + world.frame.h - 5;
    cracks = [];
    pieces = shards.map((sh) => {
      // вершины в скруглённом углу тянем к дуге
      const xy = sh.xy.slice();
      for (let i = 0; i < xy.length; i += 2) {
        if (inside(xy[i], xy[i + 1])) continue;
        const cx = Math.min(Math.max(xy[i], r.x + R), r.x + r.w - R);
        const cy = Math.min(Math.max(xy[i + 1], r.y + R), r.y + r.h - R);
        const d = Math.hypot(xy[i] - cx, xy[i + 1] - cy) || 1;
        xy[i] = cx + ((xy[i] - cx) / d) * R;
        xy[i + 1] = cy + ((xy[i + 1] - cy) / d) * R;
      }
      cracks.push(xy);
      const dx = sh.cx - ax;
      const dy = sh.cy - ay;
      const dl = Math.hypot(dx, dy) || 1;
      // ближние к удару отлетают от него сильнее
      const push = 0.07 * Math.exp(-dl / 45);
      return {
        xy,
        uv: uvOf(xy, r),
        ox: sh.cx,
        oy: sh.cy,
        x: sh.cx,
        y: sh.cy,
        vx: (dx / dl) * push + (rnd() - 0.5) * 0.02,
        vy: (dy / dl) * push - 0.02 * rnd(),
        rot: 0,
        w: (rnd() - 0.5) * 0.012,
        rest: -1,
        a: 1,
        floor,
      };
    });
    // где куски сейчас (карточка могла сдвинуться от удара)
    const M = placeOf(card);
    for (const p of pieces) {
      p.x = M[0] * p.ox + M[2] * p.oy + M[4];
      p.y = M[1] * p.ox + M[3] * p.oy + M[5];
      p.rot = Math.atan2(M[1], M[0]);
    }
    phase = "crack";
    t = 0;
    if (scene.vibrate) navigator.vibrate?.(14);
  }

  /** @param {number} ms */
  function fall(ms) {
    const h = 4;
    for (let s = 0; s < ms; s += h) {
      const dt = Math.min(h, ms - s);
      for (const p of pieces) {
        if (p.rest >= 0) continue;
        p.vy += G * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.w * dt;
        if (p.y > p.floor) {
          // упал на дно: кусок колется, дальше лежит крошкой
          p.y = p.floor;
          p.rest = t;
        }
      }
    }
    for (const p of pieces)
      if (p.rest >= 0)
        p.a = 1 - clamp01((t - p.rest - GLASS_T.lie) / GLASS_T.melt);
  }

  /** @type {Item} */
  const item = overlay.sprite(
    "own",
    {
      tick: (
        /** @type {Item} */ it,
        /** @type {Env} */ env,
        /** @type {number} */ ms,
      ) => {
        t += env.still ? 1e6 : ms;
        if (phase === "land" && t >= GLASS_T.land) {
          phase = "hold";
          // пластина легла: карточку чуть вдавило её весом
          nudge(world, card, { s: -0.35 });
        }
        if (phase === "crack" && t >= GLASS_T.hold) {
          phase = "fall";
          t = 0;
          // куски выпадают оттуда, где карточка сейчас
          const M = placeOf(card);
          for (const p of pieces) {
            p.x = M[0] * p.ox + M[2] * p.oy + M[4];
            p.y = M[1] * p.ox + M[3] * p.oy + M[5];
            p.rot = Math.atan2(M[1], M[0]);
          }
        }
        if (phase === "fall") {
          fall(env.still ? 0 : ms);
          if (
            env.still ||
            pieces.every((p) => p.rest >= 0 && p.a <= 0) ||
            t > 4000
          ) {
            it.stay = false;
            it.life = it.t;
          }
        }
        if (phase === "lift" && t >= GLASS_T.lift) {
          it.stay = false;
          it.life = it.t;
        }
      },
      busy: () => phase !== "hold",
      gl: (/** @type {import('../gl/layer.js').Pen} */ g) => {
        g.over();
        if (phase === "land" || phase === "hold" || phase === "lift") {
          const k =
            phase === "land"
              ? ease(t / GLASS_T.land)
              : phase === "lift"
                ? 1 - ease(t / GLASS_T.lift)
                : 1;
          // ближе к глазу — крупнее: ложится с 1,06 до 1
          const s = 1 + 0.06 * (1 - k);
          g.texPoly(img, place(whole, s), wholeUV, k, 0, 0.35, {
            rimTint: EDGE,
            rimW: 1,
          });
          return;
        }
        if (phase === "crack") {
          // стекло ещё в раме трещин: куски на местах, по трещинам светлые волоски
          for (const p of pieces)
            g.texPoly(img, place(p.xy), p.uv, 1, 0, 0.55, {
              rimTint: EDGE,
              rimW: 0.7,
            });
          g.add();
          for (const p of pieces) outline(g, place(p.xy), 0.42);
          g.over();
          return;
        }
        for (const p of pieces) {
          if (p.a <= 0) continue;
          const c = Math.cos(p.rot);
          const s = Math.sin(p.rot);
          const melt = 1 - p.a;
          const sc = p.rest >= 0 ? 1 - 0.5 * melt : 1;
          /** @type {number[]} */
          const pts = [];
          for (let k = 0; k < p.xy.length; k += 2) {
            const lx = (p.xy[k] - p.ox) * sc;
            const ly = (p.xy[k + 1] - p.oy) * sc;
            pts.push(p.x + lx * c - ly * s, p.y + lx * s + ly * c);
          }
          // упавший кусок прижат ко дну: его низ на полу
          if (p.rest >= 0) {
            let low = -Infinity;
            for (let k = 1; k < pts.length; k += 2) low = Math.max(low, pts[k]);
            for (let k = 1; k < pts.length; k += 2) pts[k] += p.floor - low;
          }
          g.over();
          g.texPoly(img, pts, p.uv, p.a, 0, 0.7, { rimTint: EDGE, rimW: 0.8 });
          // скол по краю куска ловит свет
          g.add();
          outline(g, pts, 0.4 * p.a);
          g.over();
          if (p.rest >= 0 && melt > 0) {
            // раскололся о дно: светлая крошка тает там, где легла
            g.add();
            for (let i = 0; i < 5; i++) {
              const an = p.ox * 0.9 + i * 1.3;
              const rr =
                (1 + 5 * melt) *
                (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + p.oy)));
              g.disc(
                p.x + Math.cos(an) * rr,
                p.floor - 1 - Math.abs(Math.sin(an)) * rr * 0.35,
                0.6,
                CRUMB,
                0.8 * Math.sin(Math.PI * melt),
                0.5,
              );
            }
            g.over();
          }
        }
      },
      draw2d: (/** @type {CanvasRenderingContext2D} */ c2) => {
        if (phase === "fall") return;
        const k =
          phase === "land"
            ? ease(t / GLASS_T.land)
            : phase === "lift"
              ? 1 - ease(t / GLASS_T.lift)
              : 1;
        const p = place(whole);
        c2.beginPath();
        c2.moveTo(p[0], p[1]);
        for (let i = 2; i < p.length; i += 2) c2.lineTo(p[i], p[i + 1]);
        c2.closePath();
        c2.fillStyle = `rgba(236,244,255,${0.09 * k})`;
        c2.fill();
        c2.strokeStyle = `rgba(255,255,255,${0.5 * k})`;
        c2.lineWidth = 1;
        c2.stroke();
      },
    },
    { stay: true, end: () => onGone?.() },
  );
  void item;

  const handle = {
    card,
    get phase() {
      return phase;
    },
    /** Многоугольники стекла сейчас (координаты сцены) — для проверок. */
    polys() {
      if (phase === "fall") return [];
      return phase === "crack"
        ? pieces.map((p) => place(p.xy))
        : [place(whole)];
    },
    /**
     * Проверка концентрации после удара: устоял — стекло цело; нет — трескается
     * из точки удара (координаты сцены в покое; нет — середина карточки).
     * @param {boolean} ok @param {{x: number, y: number}} [at]
     */
    check(ok, at) {
      if (ok || phase === "crack" || phase === "fall" || phase === "lift")
        return;
      crack(at ?? { x: r.x + r.w / 2, y: r.y + r.h / 2 });
      overlay.stir();
    },
    /** Концентрация кончилась сама: пластину снимают. */
    lift() {
      if (phase === "crack" || phase === "fall" || phase === "lift") return;
      phase = "lift";
      t = 0;
      overlay.stir();
    },
    set onGone(f) {
      onGone = f;
    },
  };
  return handle;
}
