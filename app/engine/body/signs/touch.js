// @ts-check
// Вес касания (B5, план 4.6 пункт 7): палец лёг на карточку — она
// проминается под ним и держится вдавленной, пока палец лежит; соседи
// чувствуют нажим; потянул — карточка нехотя едет за пальцем (тяжёлая,
// ход ограничен); отпустил — уходит по инерции туда, куда вёл палец, и
// пружиной встаёт на место.
//
// Сценарий (шесть звеньев): причина — палец; носитель — сам палец; контакт —
// точка касания на карточке (одна, с первого кадра); материал — карточка на
// пружине: вдавливается, наклоняется краем под пальцем, не гнётся; последствие —
// соседи по панели чуть вздрагивают от нажима, после отпускания карточку
// уносит инерцией пальца; возврат — одна пружина домой, без второго рывка.

import { CH } from "../kinds.js";
import { nudge } from "../forces.js";

/** @typedef {import('../world.js').Body} Body */

/** Сколько хода карточки отдаёт палец (тянуть тяжело). */
const DRAG = 0.35;
/** Какая доля проминания под пальцем. */
const PRESS = 0.75;

/**
 * Положить палец в точку. Возвращает ручку пальца или null (под пальцем нет тела).
 * @param {import('../world.js').World} world
 * @param {{x: number, y: number}} at
 */
export function touch(world, at) {
  world.prepare();
  const b = world.bodyAt(at.x, at.y);
  if (!b || b.k.fixed || b.kind === "panel") return null;
  const r = b.rect;
  const k = b.k;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  // край под пальцем уходит вниз: наклон к точке касания
  const ux = Math.max(-1, Math.min(1, (at.x - cx) / (r.w / 2)));
  const uy = Math.max(-1, Math.min(1, (at.y - cy) / (r.h / 2)));
  const tilt = { tx: -uy * k.tilt * 0.45, ty: ux * k.tilt * 0.45 };
  let dx = 0;
  let dy = 0;
  const pose = () => {
    const lim = k.move * 0.7;
    const l = Math.hypot(dx, dy);
    const s = l > lim ? lim / l : 1;
    world.pose(b, { x: dx * s, y: dy * s, ...tilt, s: -k.press * PRESS });
  };
  world.tune(b, { f: 1.4, z: 1.3, ms: 120 });
  pose();
  // соседи чувствуют нажим: слабый толчок волной от карточки
  for (const q of world.bodies) {
    if (q === b || q.parent !== b.parent || q.k.fixed) continue;
    const d = Math.hypot(
      q.rect.x + q.rect.w / 2 - cx,
      q.rect.y + q.rect.h / 2 - cy,
    );
    const reach = Math.max(r.w, r.h) * 1.6;
    if (d > reach) continue;
    const f = 1 - d / reach;
    nudge(
      world,
      q,
      {
        s: -0.12 * f,
        x: ((q.rect.x - r.x) / (d || 1)) * 0.04 * f,
        y: ((q.rect.y - r.y) / (d || 1)) * 0.04 * f,
      },
      d * 0.4,
    );
  }
  let lx = at.x;
  let ly = at.y;
  let lt = world.time;
  let vx = 0;
  let vy = 0;
  return {
    body: b,
    /** Палец поехал. @param {number} x @param {number} y */
    move(x, y) {
      dx = (x - at.x) * DRAG;
      dy = (y - at.y) * DRAG;
      const dt = Math.max(1, world.time - lt);
      vx = vx * 0.5 + ((x - lx) / dt) * 0.5;
      vy = vy * 0.5 + ((y - ly) / dt) * 0.5;
      lx = x;
      ly = y;
      lt = world.time;
      pose();
    },
    /** Палец поднят: инерция пальца, потом пружина домой. */
    end() {
      world.pose(b, null);
      // скорость пальца (точек за мс) карточке, с её тяжестью
      const m = 0.45 / Math.max(1, k.m);
      b.v[CH.X] += Math.max(-1, Math.min(1, vx)) * m;
      b.v[CH.Y] += Math.max(-1, Math.min(1, vy)) * m;
      b.moving = true;
      world.wake();
    },
  };
}
