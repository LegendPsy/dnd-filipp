// ЗВЕРЬ ПРИХОДИТ ЗНАКОМ: общее для обликов (form.js) и призывов (parts/signs.js). Кто он и как ходит: star-kin.js, gaits.js; сам знак: star-sign.js.
//
// ПОРЯДОК ОДИН, А ЖИЗНЬ РАЗНАЯ: линия рисует зверя, он делает своё (воет, хихикает, спускается на нити), потом уходит своей дорогой.
import { both, clamp, mix, part } from './kit.js';
import { GAITS, route } from './gaits.js';
import { kinOf } from './star-kin.js';
import { sign } from './star-sign.js';

/** @typedef {import('./holds/world.js').World} World */
/** @typedef {import('./star-sign.js').Pose} Pose */
/** @typedef {ReturnType<typeof import('./parts/trace.js').visit>} Visit */
/** @typedef {{x: number, y: number}} Pt */

/** Рост знака на листе: крыса меньше слона, но обоих видно. @param {World} w @param {number} big @param {number} [room] самая большая сторона */
export const sizeOf = (w, big, room = clamp(Math.min(w.view.w * .6, w.view.h * .36), 150, 330)) => room * clamp(big ** .62, .72, 1.24);

/**
 * Один зверь: знак, его дело и дорога. @param {World} w @param {string} id @param {{at: (W: number, H: number) => Pt, to: Pt, size: number, call: number, go: number, ms?: number, small?: number, n?: number, side?: number, still?: boolean}} o
 *   at — где стоит; to — куда уходит; call, go — когда начинает дело и дорогу; ms — сколько идёт (иначе как велит походка); small — во сколько раз меньше станет в конце; still — не звучит (в стае голос подаёт первый)
 */
export function guest(w, id, { at, to, size, call, go, ms, small = .16, n = 0, side = 1, still }) {
  const K = /** @type {import('./star-kin.js').Kin} */ (kinOf(id)), G = GAITS[K.gait], z0 = sign(K.sign, size), { x, y } = at(z0.W, z0.H), f = to.x < x ? -1 : 1, Z = sign(K.sign, size, { f, rgb: K.rgb, k: w.k * clamp(size / 260, .7, 1.1) }), D = Math.hypot(to.x - x, to.y - y) || 1;
  const T = ms || G.go, end = go + T, road = route(G, { x, y }, to, Z.H, side), body = { x, y, W: Z.W, H: Z.H, k: w.k, f, n, rgb: K.rgb, heavy: clamp(K.big, .6, 1.5) }, ux = (to.x - x) / D, uy = (to.y - y) / D;
  /** @param {number} t @returns {Pose} */
  const pose = (t) => {
    const u = part(t, go, end), m = t >= call && t < call + G.call ? G.act(t - call, body) : t >= go ? G.run(G.ease ? G.ease(u) : u, t - go) : {}, p = t >= go ? road(u) : { x, y, q: 0 };
    const idle = t < go ? 1 - (t >= call && t < call + G.call ? 1 : 0) : 0, back = (G.back || 0) * both(part(t, go - 240, go - 20)) * (1 - part(t, go, go + 60)) * Z.H, { x: dx = 0, y: dy = 0, eyes, ...rest } = m;
    return { ...rest, x: p.x + dx * Z.H * f - ux * back, y: p.y + dy * Z.H - uy * back + Math.sin(t / 240 + n * 1.7) * 1.6 * w.k * idle, z: (m.z ?? 1) * mix(1, small, p.q), a: small < .5 ? 1 - part(u, .94, 1) : 1, eyes: Math.max(eyes || 0, Math.sin(part(t, call - 260, call + 160) * Math.PI) * .8) };
  };
  /** Лист чувствует зверя: голос, шаги, конец дороги. @param {Visit} V @param {{x: number, y: number}[]} [ground] сюда сложить места, куда он наступил */
  const feel = (V, ground) => {
    if (!still) G.fx?.(V, call, body, w);
    for (const q of G.step || []) { const p = road(inverse(G, q)), t = go + inverse(G, q) * T, pow = (G.hit || .3) * body.heavy; ground?.push(p); if (q < 1) { V.wave(t, p, 13 * pow, [], 150); if (pow > .25) V.at(t, () => V.dust(p.x, p.y + Z.H * .4 * mix(1, small, p.q), Z.W * .6, Math.round(8 * pow) + 3)); } }
  };
  return { id, K, G, Z, x, y, f, end, pose, road, feel, body };
}
/** Когда зверь прошёл долю q своей дороги. @param {import('./gaits.js').Gait} G @param {number} q */
function inverse(G, q) { const e = G.ease || ((/** @type {number} */ v) => both(v) ** 1.1); let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (e(m) < q) a = m; else b = m; } return b; }
