// @ts-check
// Стенд B4 (в приложение не входит): снаряд вдоль стены — кусочек мела,
// брошенный пальцем. Проверка инструмента: снаряд летит, бьёт по телам и
// раме, рикошетит, каждый удар толкает то, во что попал; с мела сыплется
// крошка, она падает на верхние края карточек и фишек, садится и
// скатывается, если опора наклонилась.
//
// Физический сценарий:
//  1. Причина. Палец бросает мел взмахом: направление и сила от взмаха.
//  2. Носитель. Кусочек мела: светлый, неровный, кувыркается в полёте.
//  3. Контакт. Каждый удар — одна точка на краю тела или рамы, в один миг.
//  4. Материал. Мел мягкий: от каждого удара с него откалывается крошка
//     (чем сильнее удар, тем больше). Тело, по которому попали, толкает
//     по ходу мела; рама — стена, она только отдаёт.
//  5. Последствие. Мел отскакивает, теряя скорость, крошка летит из точки
//     удара (со скоростью мела плюс разлёт), падает, ложится на края.
//  6. Возврат. Мел ложится на край и раскалывается на крошку; крошка,
//     полежав, рассыпается светлой пылью там, где лежит.

import { DEAD } from '../../engine/body/motes.js';

/** @typedef {import('../../engine/body/motes.js').Mote} Mote */
/** @typedef {import('../../engine/body/motes.js').Motes} Motes */
/** @typedef {import('../../engine/body/gl/layer.js').Pen} Pen */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const CHALK = [250, 246, 236];
/** @type {RGB} */
const DUST = [242, 236, 224];
const TAU = Math.PI * 2;

/**
 * @param {{scene: import('../../engine/body/scene.js').Scene, motes: Motes, rnd: () => number}} w
 * @param {{from: {x: number, y: number}, v: {x: number, y: number}}} o  скорость, точек/с
 */
export function throwChalk(w, o) {
  const { scene, motes, rnd } = w;
  const sides = [];
  for (let i = 0; i < 7; i++) sides.push(0.75 + 0.4 * rnd());
  const shot = motes.shoot(
    {
      from: o.from,
      v: o.v,
      r: 4.5,
      e: 0.55,
      mu: 0.3,
      air: 0.25,
      k: { role: 'chalk', sides, spin: (rnd() - 0.5) * 24 },
      onHit: (m, h) => {
        const into = h.into;
        if (into < 40) return 'bounce';
        // удар толкает то, во что попал (рама — стена, её не толкаем)
        const power = Math.min(4, 0.6 + into / 260);
        if (h.body) scene.hit({ x: h.at.x, y: h.at.y, power, dir: h.dir });
        crumbs(w, h.at, { x: m.vx, y: m.vy }, h.n, Math.round(Math.min(7, 1 + into / 140)));
        m.k.spin = -m.k.spin * 0.7 + (rnd() - 0.5) * 10;
        return 'bounce';
      },
      onRest: (m) => {
        // лёг: раскалывается на крошку
        m.fadeAt = m.age;
        m.fadeMs = 140;
        crumbs(w, { x: m.x, y: m.y }, { x: 0, y: -40 }, { x: 0, y: -1 }, 7);
      },
    },
    LOOK,
  );
  return shot;
}

/**
 * Крошка мела из точки удара: скорость мела (доля) плюс разлёт от поверхности.
 * @param {{motes: Motes, rnd: () => number}} w
 * @param {{x: number, y: number}} at @param {{x: number, y: number}} v @param {{x: number, y: number}} n @param {number} count
 */
function crumbs(w, at, v, n, count) {
  const { motes, rnd } = w;
  /** @type {Partial<Mote>[]} */
  const list = [];
  for (let i = 0; i < count; i++) {
    const a = Math.atan2(n.y, n.x) + (rnd() - 0.5) * 2.4;
    const sp = 40 + 120 * rnd();
    list.push({
      x: at.x + n.x * 2,
      y: at.y + n.y * 2,
      vx: v.x * 0.25 + Math.cos(a) * sp,
      vy: v.y * 0.25 + Math.sin(a) * sp,
      r: 0.9 + 0.9 * rnd(),
      e: 0.3,
      mu: 0.35,
      air: 0.8,
      fadeAfter: 500 + 500 * rnd(),
      fadeMs: 420,
      life: 4500,
      seed: rnd(),
      k: { role: 'crumb', c: CHALK, rot: rnd() * TAU },
    });
  }
  motes.spawn(list, LOOK);
}

const LOOK = {
  /** @param {Pen} g @param {Mote[]} ms */
  gl(g, ms) {
    g.over();
    for (const m of ms) {
      if (m.mode === DEAD || m.age < 0) continue;
      const gone = m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
      if (m.k.role === 'chalk') {
        const a = 1 - gone;
        const rot = (m.age / 1000) * m.k.spin;
        /** @type {number[]} */
        const pts = m.k.pts ?? (m.k.pts = new Array(m.k.sides.length * 2).fill(0));
        for (let i = 0; i < m.k.sides.length; i++) {
          const t = rot + (i / m.k.sides.length) * TAU;
          pts[i * 2] = m.x + Math.cos(t) * m.r * 1.25 * m.k.sides[i];
          pts[i * 2 + 1] = m.y + Math.sin(t) * m.r * 0.95 * m.k.sides[i];
        }
        g.fan(m.x, m.y, pts, (u) => [u < 0.8 ? CHALK : DUST, a], [0.8, 1]);
        continue;
      }
      // крошка: светлая, рассыпается пылью там, где лежит
      const a = 1 - gone;
      g.disc(m.x, m.y, m.r * (1 + 0.6 * gone), CHALK, 0.95 * a, 0.7, m.r * 0.8 * (1 + 0.6 * gone), m.k.rot);
      if (gone > 0) g.disc(m.x, m.y - gone * 3, m.r * 2 + gone * 4, DUST, 0.3 * (1 - gone), 0);
    }
  },
};
