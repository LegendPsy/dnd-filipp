// СОЗВЕЗДИЕ-ЛОГОТИП: то же лицо, что у остальных знаков неба (draw), а внутри видеокарта (logo-gl.js), приветствие (logo-acts.js) и искры.
// Искры не живут отдельно: где искра сейчас, считается от начала движения, поэтому ничего не копится и не забывается.
import { logoStage } from './logo-gl.js';
import { LOGO_ACTS } from './logo-acts.js';

const rnd = (/** @type {number} */ i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** @type {ReturnType<typeof logoStage> | undefined} */ let stage;
/** @type {HTMLCanvasElement | null} */ let dot = null;
const spark = () => { if (dot) return dot; dot = document.createElement('canvas'); dot.width = dot.height = 32; const g = /** @type {CanvasRenderingContext2D} */ (dot.getContext('2d')), f = g.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, '#fff'); f.addColorStop(.2, '#fff'); f.addColorStop(.45, 'rgba(255,255,255,.28)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 32, 32); return dot; };

/** @param {string} cls @param {string} src картинка знака @param {number} size сторона холста @param {{rgb: string}} o */
export function logo(cls, src, size, { rgb }) {
  if (stage === undefined || stage?.dead) stage = logoStage(size);
  const S = stage, act = LOGO_ACTS[cls]; if (!S || !act) return null;
  const pic = S.load(src);
  return {
    ms: act.ms,
    /** Картинка ещё едет. */ get wait() { return !pic.t && !pic.bad; },
    /** @param {CanvasRenderingContext2D} g @param {{line: number, u: number, n: number}} o u — миллисекунды приветствия, −1 = покой; n — который раз */
    draw(g, { line, u, n }) {
      if (!pic.t) return;
      const going = u >= 0; S.draw(pic.t, rgb, going ? act.pose(u, n) : act.pose(act.ms, n - 1), line);
      g.drawImage(S.cv, 0, 0);
      if (!going || !act.dust) return;
      g.save(); g.globalCompositeOperation = 'lighter'; const d = spark();
      act.dust.forEach((b, k) => {
        for (let i = 0; i < b.n; i++) {
          const q = k * 100 + i * 7, s = (u - b.t) / 1000, life = (b.ms || 1200) / 1000 * (.45 + .55 * rnd(q + 1)); if (s < 0 || s > life) continue;
          const a = b.dir + (rnd(q + 2) - .5) * b.wide, v = b.v * (.25 + .75 * rnd(q + 3)), go = (1 - Math.exp(-s * 2.2)) / 2.2, w = b.area || .035, r0 = Math.sqrt(rnd(q + 4)) * w, a0 = rnd(q + 5) * 6.283;
          const x = (b.at[0] + Math.cos(a0) * r0 + Math.cos(a) * v * go + .5) * size, y = (b.at[1] + Math.sin(a0) * r0 + Math.sin(a) * v * go + (b.fall || 0) * s * s * .5 + .5) * size;
          const f = 1 - s / life, r = (2.2 + 5 * rnd(q + 6) ** 3) * (.6 + .4 * f), e = Math.min(1, x / 40, y / 40, (size - x) / 40, (size - y) / 40); if (e <= 0) continue;
          g.globalAlpha = Math.min(1, f * 1.6) * Math.min(1, s * 12) * e; g.drawImage(d, x - r, y - r, r * 2, r * 2);
        }
      });
      g.restore();
    },
  };
}
