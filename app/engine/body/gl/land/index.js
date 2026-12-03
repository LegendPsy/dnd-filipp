// @ts-check
// След удара кубика урона (просьба Алексея 2026-12-03, раскадровка одобрена):
// при первом сильном ударе кубика о панель с него осыпается своё по виду
// урона (угольки, брызги кислоты, ледяная пыль…) и остаётся небольшой
// светлый след; перекаты после него оставляют такой же след, но маленький и
// бледный. Дробящему, некротике и психической энергии своего следа не нужно: их
// эффект самодостаточный (слова Алексея 2026-12-03). Излучению тоже: его
// вспышка встаёт ровно в точку касания кубика (gl/radiance.js, rays).
//
// Каждый вид нарисован отдельно (файл на вид), общая только физика полёта
// крошек (kit.js). Рисунки в WebGL; на 2D-холсте (запасной) — простая
// светлая пыль в месте удара.

import { LAND_FIRE } from './fire.js';
import { LAND_COLD } from './cold.js';
import { LAND_ELEC } from './elec.js';
import { LAND_SOUND } from './sound.js';
import { LAND_ACID } from './acid.js';
import { LAND_POISON } from './poison.js';
import { LAND_FORCE, LAND_FORCE_MATS } from './force.js';
import { LAND_PIERCE } from './pierce.js';
import { LAND_SLASH } from './slash.js';
import { bit, fly, rgba } from './kit.js';
import { TAU } from '../kit.js';

/** Рисунок следа по виду урона. */
export const LAND = /** @type {Record<string, string>} */ ({
  pierce: 'landPierce',
  slash: 'landSlash',
  fire: 'landFire',
  cold: 'landCold',
  elec: 'landElec',
  snd: 'landSnd',
  acid: 'landAcid',
  poi: 'landPoi',
  force: 'landForce',
});

/** Свои материалы (шейдеры) рисунков следа. */
export const LAND_MATS = { ...LAND_FORCE_MATS };

/** Рисунки WebGL по имени. */
export const LAND_GL = { ...LAND_FIRE, ...LAND_COLD, ...LAND_ELEC, ...LAND_SOUND, ...LAND_ACID, ...LAND_POISON, ...LAND_FORCE, ...LAND_PIERCE, ...LAND_SLASH };

/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */

/**
 * Запасной 2D-рисунок (нет WebGL2): светлая пыль цвета вида в месте удара.
 * @type {import('../../paint.js').Painter}
 */
const FALLBACK = {
  life: 1200,
  init(it, env) {
    const { x, y, first } = it.o;
    const rnd = it.rand;
    const bits = [];
    const n = Math.round((first ? 8 : 2) * (env.low ? 0.5 : 1));
    for (let i = 0; i < n; i++) bits.push({ ...bit(rnd, { x, y }, rnd() * TAU, 40 + 80 * rnd(), 50 + 80 * rnd()), sz: 0.7 + 0.8 * rnd() });
    it.life = first ? 1200 : 700;
    it.data = { bits };
  },
  draw(ctx, it, env) {
    const { K, x, y, s, r } = it.o;
    const k = env.still ? 0.3 : it.t / it.life;
    const a = Math.pow(1 - k, 1.4) * Math.min(1, s);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * Math.min(1, s));
    g.addColorStop(0, rgba(K.glow, 0.3 * a));
    g.addColorStop(1, rgba(K.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * Math.min(1, s), 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba(K.core, a);
    for (const b of it.data.bits) {
      const p = fly(b, env.still ? 300 : it.t);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, b.sz, 0, TAU);
      ctx.fill();
    }
  },
};

/** 2D-рисунки (запасные) под теми же именами. */
export const LAND_2D = /** @type {Record<string, import('../../paint.js').Painter>} */ (Object.fromEntries(Object.values(LAND).map((n) => [n, FALLBACK])));
