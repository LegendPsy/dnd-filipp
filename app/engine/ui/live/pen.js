// ПЕРО: рисунок с листа (камень руны, склянка, доспех, пушка) той же рукой, только на холсте: крупно, под любым углом и по
// частям. Линии и цвета читаются у самого рисунка, поэтому в воздухе та же вещь, что стояла на полосе.

import { el } from '../tabs/parts.js';
import { mix, seen } from './kit.js';

/** @typedef {import('./kit.js').Stage} Stage */
/** @typedef {{d: Path2D | null, txt: string, font: string, tx: number, ty: number, fill: string, stroke: string, lw: number, dash: number[], a: number, c: string, len: number, x: number, y: number}} Line одна часть: x, y — её середина, len — длина линии */
/** @typedef {{dx?: number, dy?: number, a?: number, sx?: number, sy?: number, alpha?: number, fill?: string, stroke?: string, grow?: number, glow?: string}} Turn как часть сдвинута; grow 0–1 — сколько линии уже проведено */
/** @typedef {{a?: number, sx?: number, sy?: number, alpha?: number, rim?: boolean, each?: (p: Line, i: number) => Turn | null | void}} Way */
/** @typedef {{w: number, h: number, parts: Line[], draw: (g: CanvasRenderingContext2D, x: number, y: number, w: number, o?: Way) => void}} Pen */

/**
 * Рисунок в перо. @param {SVGElement} svg @param {HTMLElement} [host] где подержать рисунок, которого на листе нет: цвета берутся из стилей листа
 * @returns {Pen}
 */
export function trace(svg, host) {
  let tmp = null;
  if (!svg.isConnected && host) { tmp = el('div'); tmp.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none'; tmp.append(svg); host.append(tmp); }
  const vb = /** @type {any} */ (svg).viewBox.baseVal, W = vb.width, H = vb.height;
  /** @type {Line[]} */
  const parts = [];
  for (const n of /** @type {SVGGraphicsElement[]} */ ([...svg.querySelectorAll('path, circle, ellipse, text')])) {
    const cs = getComputedStyle(n), num = (/** @type {string} */ k) => parseFloat(n.getAttribute(k) || '0');
    if (cs.display === 'none') continue;
    const b = n.getBBox(), t = n.tagName;
    /** @type {Path2D | null} */
    let d = null;
    if (t === 'path') d = new Path2D(n.getAttribute('d') || '');
    else if (t !== 'text') { d = new Path2D(); d.ellipse(num('cx'), num('cy'), num('r') || num('rx'), num('r') || num('ry'), 0, 0, 6.2832); }
    const paint = (/** @type {string} */ c, /** @type {string} */ o) => (c === 'none' ? '' : c.replace(/^rgb\((.*)\)$/, `rgba($1, ${o || 1})`));
    parts.push({ d, txt: t === 'text' ? n.textContent || '' : '', font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, tx: num('x'), ty: num('y'),
      fill: paint(cs.fill, cs.fillOpacity), stroke: paint(cs.stroke, cs.strokeOpacity), lw: parseFloat(cs.strokeWidth) || 1, dash: cs.strokeDasharray === 'none' ? [] : cs.strokeDasharray.split(/[ ,]+/).map(parseFloat),
      a: parseFloat(cs.opacity), c: n.getAttribute('class') || '', len: d && 'getTotalLength' in n ? /** @type {SVGPathElement} */ (n).getTotalLength() : 0, x: b.x + b.width / 2, y: b.y + b.height / 2 });
  }
  tmp?.remove();
  return {
    w: W, h: H, parts,
    draw(g, x, y, w, o = {}) {
      const k = w / W;
      if (k <= .01) return;
      g.save();
      g.translate(x, y);
      g.rotate(o.a || 0);
      g.scale(k * (o.sx ?? 1), k * (o.sy ?? 1));
      g.translate(-W / 2, -H / 2);
      g.lineJoin = g.lineCap = 'round';
      const base = g.globalAlpha * (o.alpha ?? 1);
      const all = parts.map((p, i) => /** @type {[Line, Turn | null | void]} */ ([p, o.each?.(p, i)]));
      const put = (/** @type {Line} */ p, /** @type {Turn | null | void} */ u, /** @type {() => void} */ f) => {
        g.save();
        if (u) { g.translate(p.x + (u.dx || 0), p.y + (u.dy || 0)); g.rotate(u.a || 0); g.scale(u.sx ?? 1, u.sy ?? 1); g.translate(-p.x, -p.y); }
        g.globalAlpha = base * p.a * (u?.alpha ?? 1);
        f();
        g.restore();
      };
      // тёмная кромка держит вещь на пёстром листе
      if (o.rim !== false) for (const [p, u] of all) if (p.d && p.fill && u !== null) put(p, u, () => { g.strokeStyle = 'rgba(18, 13, 21, .6)'; g.lineWidth = p.lw + 3 / Math.max(.4, k); g.stroke(/** @type {Path2D} */ (p.d)); });
      for (const [p, u] of all) {
        if (u === null) continue;
        put(p, u, () => {
          if (p.txt) { g.font = p.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = u?.fill || p.fill; g.fillText(p.txt, p.tx, p.ty); return; }
          const d = /** @type {Path2D} */ (p.d), fill = u?.fill || p.fill, stroke = u?.stroke || p.stroke;
          if (fill) { g.fillStyle = fill; g.fill(d); }
          if (stroke && (u?.grow ?? 1) > 0) {
            if (u?.grow !== undefined && u.grow < 1) g.setLineDash([p.len * u.grow, p.len * 2]); else if (p.dash.length) g.setLineDash(p.dash);
            if (u?.glow) { g.strokeStyle = u.glow; g.lineWidth = p.lw * 3.2; g.stroke(d); }
            g.strokeStyle = stroke; g.lineWidth = p.lw; g.stroke(d);
          }
        });
      }
      g.restore();
    },
  };
}

/** Детали листа, что меняются у своих механик. */
export const OWN = '.ps-bar, .ft-now, .vit-ac, .tk-slot, .sheet-pane .ft-card';
/** Полоса механики, на которой стоит такой рисунок. @param {HTMLElement} app @param {string} q @returns {HTMLElement | null} */
export const barOf = (app, q) => /** @type {HTMLElement | null} */ (seen(app, `.ps-bar ${q}`)?.closest('.ps-bar') || null);
/** Место детали; её нет — запасное. @param {Stage} S @param {Element | null | undefined} n @param {number} x @param {number} y */
export const spot = (S, n, x, y) => (n && n.getClientRects().length ? S.at(n) : { x, y, l: x - 24, t: y - 24, w: 48, h: 48 });
/** Место рисунка внутри полосы: полоса может ещё подвинуться, рисунок в ней стоит там же. @param {Element | null | undefined} bar @param {Element | null | undefined} n */
export function inside(bar, n) {
  if (!bar || !n) return null;
  const a = bar.getBoundingClientRect(), b = n.getBoundingClientRect();
  return { dx: b.left - a.left + b.width / 2, dy: b.top - a.top + b.height / 2, w: b.width, h: b.height };
}
/** @param {Stage} S @param {Element | null | undefined} bar @param {ReturnType<typeof inside>} p */
export const spotIn = (S, bar, p) => { const b = spot(S, bar, S.w / 2, S.h * .7); return p ? { x: b.l + p.dx, y: b.t + p.dy, w: p.w, h: p.h } : { x: b.x, y: b.y, w: 28, h: 28 }; };

/** Дуга: q от 0 до 1, подъём посередине up точек. @param {{x: number, y: number}} a @param {{x: number, y: number}} b @param {number} q @param {number} up */
export const arc = (a, b, q, up) => ({ x: mix(a.x, b.x, q), y: mix(a.y, b.y, q) - Math.sin(q * Math.PI) * up });
/** Темнее вокруг. @param {Stage} S @param {number} a @param {string} [rgb] */
export function dusk(S, a, rgb = '9, 11, 30') { if (a <= .004) return; S.g.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`; S.g.fillRect(0, 0, S.w, S.h); }
/** Включилось то, чего не было. @param {import('./live.js').News} n @param {RegExp} id */
export const began = ({ a, b }, id) => { const was = new Set((a.hero.state?.act || []).map((/** @type {any} */ x) => x.id)); return (b.hero.state?.act || []).find((/** @type {any} */ x) => id.test(x.id) && !was.has(x.id)) || null; };
/** Кончилось. @param {import('./live.js').News} n @param {RegExp} id */
export const over = ({ a, b }, id) => began({ a: b, b: a, cmds: [], app: /** @type {any} */ (null), rules: null }, id);
/** Применили умение. @param {import('./live.js').News} n @param {RegExp} id */
export const used = ({ cmds }, id) => cmds.find((c) => c.t === 'use' && id.test(c.act || '')) || null;
/** Плитка вещи на открытой вкладке: в «Экипировке» и «Предметах» сама вещь, на «Бое» удар ею. @param {HTMLElement} app @param {string} uid */
export const tileOfItem = (app, uid) => (uid ? seen(app, `.sheet-pane .ft-card:is([data-uid="${uid}"], [data-atk="${uid}"])`) : null);
/** Мягкая искра-комок света. @param {Stage} S @param {number} x @param {number} y @param {number} r @param {string} rgb @param {number} [a] */
export function glow(S, x, y, r, rgb, a = 1) { S.light(x, y, r * 3.6, .5 * a, rgb); S.g.globalAlpha = a; S.g.fillStyle = `rgb(${rgb})`; S.g.beginPath(); S.g.arc(x, y, r, 0, 6.29); S.g.fill(); S.g.fillStyle = '#fff'; S.g.beginPath(); S.g.arc(x, y, r * .5, 0, 6.29); S.g.fill(); S.g.globalAlpha = 1; }
/** Значок вещи с её плитки пером: на листе он маска из стилей облика. @param {Stage} S @param {string} ic @returns {Pen | null} */
export function iconPen(S, ic) {
  const n = el('i', `bg-ic it-${ic}`);
  S.layer.append(n);
  const cs = getComputedStyle(n), m = [cs.maskImage, /** @type {any} */ (cs).webkitMaskImage, cs.getPropertyValue('--ic-m')].find((x) => x?.includes('svg+xml')) || ''; // облик рисует знак картинкой: форма линий остаётся в --ic-m
  n.remove();
  if (!m.includes('svg+xml')) return null;
  const d = new DOMParser().parseFromString(decodeURIComponent(m.slice(m.indexOf(',') + 1).replace(/["')]*$/, '').replace(/\\"/g, '"')), 'image/svg+xml').documentElement;
  return d.tagName === 'svg' ? trace(/** @type {any} */ (document.importNode(d, true)), S.layer) : null;
}
