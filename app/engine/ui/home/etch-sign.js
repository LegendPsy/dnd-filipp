// СОЗВЕЗДИЕ ИЗ ГРАВЮРЫ. Герб класса с нашей гравюры разобран на звёзды (сборщик: главное-меню/созвездия/etch.py): где гравюра светлее,
// пыль гуще, край выложен цепочкой звёзд, на изгибах большие звёзды, между ними нити.
// Рождается так: пыль слетается с неба и ложится в рисунок. Потом изредка её колышет ветер, и она снова оседает.
const TAU = Math.PI * 2, clamp = (/** @type {number} */ v) => Math.min(1, Math.max(0, v)), soft = (/** @type {number} */ v) => { const x = clamp(v); return x * x * (3 - 2 * x); };

/** @typedef {{p: string, s: [number, number][], l: [number, number][]}} Etch p: точки по 4 байта (x и y по 12 бит, яркость) */
/** @param {Etch} e @param {number} size @param {{rgb: string}} o */
export function etch(e, size, { rgb }) {
  const raw = atob(e.p), n = raw.length / 4, P = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const a = raw.charCodeAt(i * 4) << 16 | raw.charCodeAt(i * 4 + 1) << 8 | raw.charCodeAt(i * 4 + 2), r = (i * .754877) % 1, k = (i * .569840) % 1;
    P.set([(a >> 12) / 4095 - .5, (a & 4095) / 4095 - .5, raw.charCodeAt(i * 4 + 3) / 255, r * TAU, .12 + .5 * k, r * .45], i * 6);
  }
  const dot = document.createElement('canvas'); dot.width = dot.height = 16; const d = /** @type {CanvasRenderingContext2D} */ (dot.getContext('2d')), f = d.createRadialGradient(8, 8, 0, 8, 8, 8);
  f.addColorStop(0, '#fff'); f.addColorStop(.28, '#fff'); f.addColorStop(.42, `rgba(${rgb}, .55)`); f.addColorStop(1, `rgba(${rgb}, 0)`); d.fillStyle = f; d.fillRect(0, 0, 16, 16);
  return {
    /** line: сколько пыли слетелось; sky и link: большие звёзды и нити; blow: ветер качнул пыль (−1…1); x, y: середина. @param {CanvasRenderingContext2D} g @param {{x: number, y: number, z?: number, line?: number, sky?: number, link?: number, blow?: number, ph?: number}} o */
    draw(g, { x, y, z = 1, line = 1, sky = 1, link = 1, blow = 0, ph = 0 }) {
      const S = size * z, at = (/** @type {number} */ u, /** @type {number} */ v) => { const w = blow * (.012 + .010 * Math.sin(v * 7 + ph) + .006 * Math.sin(u * 13 - ph * 1.7)); return [x + (u + w) * S, y + (v - w * .35) * S]; };
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const j = i * 6, q = soft((line - P[j + 5]) / .55); if (q <= 0) continue;
        const a = P[j + 3] + (1 - q) * 1.6, far = (1 - q) * P[j + 4], b = P[j + 2], r = (1.5 + 2.1 * b) * (size / 460), [X, Y] = at(P[j] + Math.cos(a) * far, P[j + 1] + Math.sin(a) * far);
        g.globalAlpha = q * (.30 + .70 * b); g.drawImage(dot, X - r, Y - r, r * 2, r * 2);
      }
      const st = e.s.map(([u, v]) => at(u - .5, v - .5)), L = e.l.length;
      g.strokeStyle = `rgba(${rgb}, .75)`; g.lineWidth = 1.1; g.globalAlpha = 1; g.beginPath();
      e.l.forEach(([a, b], i) => { const v = clamp(link * L - i); if (v <= 0) return; g.moveTo(st[a][0], st[a][1]); g.lineTo(st[a][0] + (st[b][0] - st[a][0]) * v, st[a][1] + (st[b][1] - st[a][1]) * v); }); g.stroke();
      st.forEach(([X, Y], i) => {
        const v = clamp(sky * st.length - i); if (v <= 0) return; const R = (i % 3 ? 11 : 17) * v * (size / 460);
        g.globalAlpha = .9 * v; g.drawImage(dot, X - R * .75, Y - R * .75, R * 1.5, R * 1.5); g.fillStyle = '#fff'; g.beginPath();
        for (let k = 0; k < 8; k++) { const c = k * Math.PI / 4, q = k % 2 ? R * .10 : R; g.lineTo(X + Math.sin(c) * q, Y - Math.cos(c) * q); } g.fill();
      });
      g.restore();
    },
  };
}
