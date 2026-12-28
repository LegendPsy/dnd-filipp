// ПОМОЩНИКИ ЧАСТИ «ЗАКЛИНАНИЯ 6 КРУГА, ПЕРВАЯ ПОЛОВИНА»: предмет, посчитанный один раз, такты, соседи. Рисунки: spells6a-lens.js, сценарии: в шапке spells6a.js.
import { both, clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { cards } from './spells3a-kit.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */
/** @typedef {[number, number]} P */
export const TAU = Math.PI * 2;
/** Поднялось на a…b, держится, опустилось на c…d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hold = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Отклик на удар: качнулось и затихло. @param {number} u мс от удара @param {number} [tau] @param {number} [per] */
export const ring = (u, tau = 130, per = 46) => (u < 0 ? 0 : Math.exp(-u / tau) * Math.cos(u / per));
/** Каждое по разу. @returns {(k: string | number, ok: boolean, f: () => void) => void} */
export const once = () => { const was = new Set(); return (k, ok, f) => { if (ok && !was.has(k)) { was.add(k); f(); } }; };
/** Постоянное «случайное» число по номеру. @param {number} i */
export const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** @type {Map<string, HTMLCanvasElement>} */
const PICS = new Map();
/**
 * Предмет на своём холсте: видеокарта считает его один раз, дальше он кладётся готовым. @param {string} key имя @param {string} src @param {number} w @param {number} h точек листа @param {Record<string, number | number[]>} args @returns {HTMLCanvasElement | null}
 */
export function bake(key, src, w, h, args) {
  const q = Math.min(2, devicePixelRatio || 1), k = `${key}|${Math.round(w)}|${Math.round(h)}|${q}|${Object.values(args).join()}`, had = PICS.get(k); if (had) return had;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const g = /** @type {G} */ (c.getContext('2d')); g.scale(q, q);
  if (!put(g, src, 0, 0, w, h, q, { K: 0, S: 1, TILT: 0, ...args })) return null;
  if (PICS.size > 60) PICS.clear(); PICS.set(k, c); return c;
}
/** Положить готовый предмет серединой в ноль. @param {G} g @param {HTMLCanvasElement | null} c @param {number} w @param {number} h @param {number} [a] */
export const lay = (g, c, w, h, a = 1) => { if (!c || a <= .01) return; const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(c, -w / 2, -h / 2, w, h); g.globalAlpha = was; };
/** Нуль в x, y, повёрнуто и сжато. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} sx @param {number} sy @param {() => void} f */
export const at = (g, x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); f(); g.restore(); };
/** Кусок листа вокруг плитки с запасом, обрезанный полем. @param {World} w @param {{l: number, t: number, w: number, h: number}} p @param {number} l @param {number} u @param {number} r @param {number} d @returns {[number, number, number, number]} */
export const plot = ({ view: v }, p, l, u, r, d) => { const x = Math.max(v.l, p.l - l), y = Math.max(v.t, p.t - u); return [x, y, Math.min(v.l + v.w, p.l + p.w + r) - x, Math.min(v.t + v.h, p.t + p.h + d) - y]; };
/** Плитка в куске с началом x, y: середина и полуразмеры. @param {Tile} p @param {number} x @param {number} y @param {Pose} [q] */
export const boxIn = (p, x, y, q = {}) => [p.x + (q.x || 0) - x, p.y + (q.y || 0) - y, p.w / 2 * (q.sx ?? 1), p.h / 2 * (q.sy ?? 1)];
/** Плитки вокруг, от ближней к дальней, не дальше far. @param {World} w @param {number} n @param {number} [far] */
export const crowd = (w, n, far = 1e4) => cards(w).map((p) => ({ p, d: Math.hypot(p.x - w.me.x, p.y - w.me.y) })).filter((x) => x.d < far * w.k).sort((a, b) => a.d - b.d).slice(0, n).map((x) => x.p);
/** Искры веером. @param {World['F']} F @param {number} x @param {number} y @param {number} a @param {number} wide @param {number} n @param {number} v @param {string} c @param {any} [o] */
export const spray = (F, x, y, a, wide, n, v, c, o) => { for (let i = Math.round(n); i--;) { const b = a + rnd(-wide, wide), k = rnd(.2, 1) * v; F.spark(x, y, Math.cos(b) * k, Math.sin(b) * k, c, { life: rnd(.25, .6), ...o }); } };
/** Клубы веером. @param {World['F']} F @param {string} m @param {number} x @param {number} y @param {number} a @param {number} wide @param {number} n @param {number} v @param {number} r @param {any} [o] */
export const smoke = (F, m, x, y, a, wide, n, v, r, o) => { for (let i = Math.round(n); i--;) { const b = a + rnd(-wide, wide), k = rnd(.25, 1) * v; F.puff(m, x, y, Math.cos(b) * k, Math.sin(b) * k, r * .35, r * rnd(.7, 1.2), rnd(.4, .8), { a: .8, ...o }); } };
/** Обломки. @param {World['F']} F @param {number} x @param {number} y @param {number} n @param {number} v @param {string[]} c @param {number} r @param {any} [o] */
export const chips = (F, x, y, n, v, c, r, o) => { for (let i = n; i--;) { const a = rnd(0, TAU), z = rnd(.25, 1) * v; F.shard(x, y, Math.cos(a) * z, Math.sin(a) * z * .7, rnd(.4, 1) * r, c, { vz: rnd(90, 300), life: rnd(.5, .9), ...o }); } };
/** Втиснуть середину рисунка шириной W и высотой H в поле. @param {World} w @param {number} x @param {number} y @param {number} W @param {number} H @returns {P} */
export const inside = ({ view: v }, x, y, W, H) => [W > v.w - 8 ? v.x : clamp(x, v.l + W / 2 + 4, v.l + v.w - W / 2 - 4), H > v.h - 8 ? v.y : clamp(y, v.t + H / 2 + 4, v.t + v.h - H / 2 - 4)];
