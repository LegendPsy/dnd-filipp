// СНИМОК ЛИСТА: картинка того, что сейчас на экране, чтобы рвать, сворачивать и втягивать сам лист, а не картинку поверх.
// Текст, рамки и цвета рисует snapBody (движок тел, body/gl/snap.js); значки, маски и вырезанные фигуры он не умеет, они
// дорисовываются одним общим SVG. Снимок только показывают, точки из него не читают.

import { snapBody, paintBox, awayFace, place as layerAt } from '../../body/gl/snap.js';
import { picOf, urlOf } from '../../body/gl/pics.js';

const NS = 'http://www.w3.org/2000/svg';
const COLOR = /rgba?\([^)]*\)/;
/** @param {CSSStyleDeclaration} cs */
const maskOf = (cs) => { const m = cs.maskImage || /** @type {any} */ (cs).webkitMaskImage || 'none'; return m === 'none' ? '' : m; };
/** Кольцо внутри края: inset 0 0 0 толщина. @param {CSSStyleDeclaration} cs */
const ringOf = (cs) => { const m = cs.boxShadow.match(/((?:rgba?|color)\([^)]*\)) 0px 0px 0px ([\d.]+)px inset/); return m && { c: m[1], w: parseFloat(m[2]) }; };
/** Непрозрачность вместе с родителями. @param {Element} n @param {Element} top */
const fade = (n, top) => { let a = 1; for (let e = /** @type {Element | null} */ (n); e && e !== top; e = e.parentElement) a *= parseFloat(getComputedStyle(e).opacity); return a; };
/** Скруглённый контур по радиусам стиля, отступив внутрь на d. @param {CSSStyleDeclaration} cs @param {number} w @param {number} h @param {number} d */
function outline(cs, w, h, d) {
  const c = /** @type {const} */ (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']).map((k) => {
    const v = cs[k].split(' '), n = (/** @type {string} */ x, /** @type {number} */ all) => (x.endsWith('%') ? parseFloat(x) / 100 * all : parseFloat(x));
    return [Math.max(0, Math.min(w / 2, n(v[0], w)) - d), Math.max(0, Math.min(h / 2, n(v[1] || v[0], h)) - d)];
  });
  const r = w - d, b = h - d;
  return `M${d + c[0][0]} ${d}L${r - c[1][0]} ${d}A${c[1]} 0 0 1 ${r} ${d + c[1][1]}L${r} ${b - c[2][1]}A${c[2]} 0 0 1 ${r - c[2][0]} ${b}L${d + c[3][0]} ${b}A${c[3]} 0 0 1 ${d} ${b - c[3][1]}L${d} ${d + c[0][1]}A${c[0]} 0 0 1 ${d + c[0][0]} ${d}Z`;
}

/** Рисунок маски: сам svg. @param {string} mask */
const maskSvg = (mask) => decodeURIComponent(mask.slice(mask.indexOf(',') + 1).replace(/["')]*$/, ''));
/** Точки или путь вырезанной фигуры. @param {CSSStyleDeclaration} cs @param {DOMRect} b */
const clipOf = (cs, b) => {
  const pts = cs.clipPath.match(/^polygon\((.*)\)$/)?.[1].split(',').map((p) => p.trim().split(/\s+/).slice(-2).map((v, i) => (v.endsWith('%') ? parseFloat(v) / 100 * (i ? b.height : b.width) : parseFloat(v))).join(' '));
  return cs.clipPath.match(/^path\(["'](.*)["']\)$/)?.[1] || (pts && `M${pts.join('L')}Z`) || '';
};
/**
 * Фигура, по которой вырезана деталь, на своём месте экрана: клип или маска из одних путей; line — толщина обводки маски.
 * @param {CSSStyleDeclaration} cs @param {DOMRect} b @returns {{path: Path2D, line: number} | null}
 */
function formOf(cs, b) {
  const out = new Path2D(), mask = maskOf(cs);
  if (!/^url/.test(mask)) {
    const d = clipOf(cs, b);
    if (!d) return null;
    out.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, b.left, b.top]));
    return { path: out, line: 0 };
  }
  const svg = new DOMParser().parseFromString(maskSvg(mask), 'image/svg+xml').documentElement, all = [...svg.querySelectorAll('*')];
  if (!all.length || all.some((e) => e.tagName !== 'path' || e.hasAttribute('transform') || e.hasAttribute('stroke') || e.hasAttribute('fill-rule') || e.hasAttribute('fill-opacity') || (e.getAttribute('fill') || svg.getAttribute('fill')) === 'none')) return null;
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 24 24').split(' ').map(Number), k = Math.min(b.width / w, b.height / h);
  for (const p of all) out.addPath(new Path2D(p.getAttribute('d') || ''), new DOMMatrix([k, 0, 0, k, b.left + (b.width - w * k) / 2 - x * k, b.top + (b.height - h * k) / 2 - y * k]));
  return { path: out, line: svg.hasAttribute('stroke') ? k * parseFloat(svg.getAttribute('stroke-width') || '1') : 0 };
}

/** Не выпуклая рамка, а вырезанная фигура или маска. Сам лист с закладками (.sd-page) лежит под всем: его кладёт snapBody. @param {Element} n */
const special = (n) => { if (n.matches('.sd-page')) return false; const cs = getComputedStyle(n); return /^url/.test(maskOf(cs)) || /^(polygon|path)/.test(cs.clipPath) || cs.clipPath === 'inset(50%)' || cs.clip.startsWith('rect('); };

/**
 * @param {HTMLElement} pane @param {number} [scale]
 * @returns {{canvas: HTMLCanvasElement, l: number, t: number, w: number, h: number} | null} место — от левого верхнего угла окна
 */
export function shot(pane, scale = Math.min(2, devicePixelRatio || 1)) {
  const r = pane.getBoundingClientRect();
  const s = snapBody(/** @type {any} */ ({ el: pane, rect: { x: r.left, y: r.top, w: r.width, h: r.height } }), scale, special);
  if (!s) return null;
  // сама деталь вырезана по маске (сердце хитов): прямоугольник под ней не нужен
  const cut = special(pane);
  if (cut) { const g = /** @type {CanvasRenderingContext2D} */ (s.canvas.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s.canvas.width, s.canvas.height); }
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('xmlns', NS);
  svg.setAttribute('width', String(r.width));
  svg.setAttribute('height', String(r.height));
  let made = 0;
  /** Рисунки облика поверх значков (::after): грани сердца магической защиты. @type {(() => void)[]} */
  const late = [];
  const pen = () => { const g = /** @type {CanvasRenderingContext2D} */ (s.canvas.getContext('2d')), k = s.canvas.width / r.width; g.setTransform(k, 0, 0, k, -r.left * k, -r.top * k); return g; };
  for (const n of [...(cut ? [pane] : []), ...pane.querySelectorAll('*')]) {
    if (n.closest('svg') !== (n.tagName === 'svg' ? n : null) || !n.getClientRects().length) continue;
    const cs = getComputedStyle(n);
    if (cs.visibility === 'hidden' || cs.opacity === '0' || awayFace(n)) continue;
    const b = n.getBoundingClientRect();
    /** @type {SVGElement | null} */
    let one = null;
    if (n.matches('.ward-pic, .ft-row-i')) {
      const a = getComputedStyle(n, '::after'), pic = a.content !== 'none' && /^url/.test(a.backgroundImage) && picOf(urlOf(a.backgroundImage));
      if (pic) late.push(() => { const g = pen(); g.globalAlpha = fade(n, pane); g.drawImage(pic, b.left, b.top, b.width, b.height); g.globalAlpha = 1; });
    }
    if (n.matches('.party-ac b')) { // щиток соратника кладётся поверх слов: число на нём пишем последним
      const w = n.textContent || '';
      late.push(() => { const g = pen(); g.font = cs.font; g.fillStyle = cs.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, b.left + b.width / 2, b.top + b.height / 2 + .5); });
    }
    // знак скина (звезда вдохновения, луна отдыха) лежит под своим svg
    if (n.tagName === 'svg' && /^url/.test(cs.backgroundImage)) { const g = pen(); paintBox(g, cs, b, fade(n, pane)); }
    if (n.tagName === 'svg') {
      one = /** @type {SVGElement} */ (n.cloneNode(true));
      const from = [n, ...n.querySelectorAll('*')], to = [one, ...one.querySelectorAll('*')];
      for (let i = 0; i < from.length; i++) {
        // краски перехода названы именами облика, а картинка их не знает: кладём готовые
        if (from[i].tagName === 'stop') { const c = getComputedStyle(from[i]), st = /** @type {SVGElement} */ (to[i]).style; st.stopColor = c.stopColor; st.stopOpacity = c.stopOpacity; }
        if (from[i].closest('defs')) continue;
        const c = getComputedStyle(from[i]), st = /** @type {SVGElement} */ (to[i]).style;
        // у обёртки цвет, у фигур — заливка и линия: наследование внутри картинки то же
        st.color = c.color;
        if (i) st.opacity = c.opacity; // спрятанная часть знака (золотая сторона ромба уровня) остаётся спрятанной
        for (const k of /** @type {const} */ (['fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'fillOpacity', 'strokeOpacity', 'strokeDasharray', 'display'])) st[k] = c[k];
      }
    } else if (special(n)) {
      // камень с гранями или рисунок облика: краски настоящие, форма вырезана
      const form = /^url|conic-gradient|^linear-gradient\((?!to )/.test(cs.backgroundImage) && formOf(cs, b);
      if (form) {
        const g = pen();
        g.save();
        if (form.line) {
          // у маски есть обводка (сердце хитов): по пути не обрезать, вырезаем на своём листке
          const [c, m] = [0, 1].map(() => { const x = document.createElement('canvas'); x.width = s.canvas.width; x.height = s.canvas.height; const y = /** @type {CanvasRenderingContext2D} */ (x.getContext('2d')); y.setTransform(g.getTransform()); return y; });
          paintBox(c, cs, b, fade(n, pane));
          m.fill(form.path); m.lineWidth = form.line; m.lineJoin = 'round'; m.stroke(form.path);
          c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(m.canvas, 0, 0);
          g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0);
        } else {
          g.clip(form.path);
          paintBox(g, cs, b, fade(n, pane));
        }
        g.restore();
        continue;
      }
      const col = (cs.backgroundImage.match(COLOR) || [cs.backgroundColor])[0], mask = maskOf(cs);
      // объём знака запаса (облик, --m-res-relief): рисунок тут одной краской, свет и тень ложатся на него сверху
      const carved = /^url\((["']?)(?!data:)/.test(cs.backgroundImage) && picOf(urlOf(cs.backgroundImage.split('), ')[0].replace(/\)?$/, ')')));
      if (carved) {
        const q = layerAt(b, 0, cs.backgroundSize.split(', ')[0], cs.backgroundPosition.split(', ')[0]), a = fade(n, pane);
        late.push(() => { const g = pen(); g.save(); g.globalAlpha = a; g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip(); g.drawImage(carved, q.left, q.top, q.width, q.height); g.restore(); });
      }
      if (/^url/.test(mask)) {
        // уровень в сердце хитов: заливка снизу до своей доли
        const lv = cs.backgroundImage.match(/^linear-gradient\(to top, (rgba?\([^)]*\)) ([\d.]+)%, (rgba?\([^)]*\)) [\d.]+%\)$/), id = `sg${made}`, paint = lv ? `url(#${id})` : col;
        // имена внутри рисунка (вырез руны) свои у каждого знака: в общем svg одинаковые взяли бы вырез первого
        const src = maskSvg(mask).replace(/\bid=(["'])([^"']+)\1/g, `id=$1$2-${made}$1`).replace(/url\(#([^)"']+)\)/g, `url(#$1-${made})`);
        const d = new DOMParser().parseFromString(src, 'image/svg+xml').documentElement;
        // у маски важна только форма: любая её краска на листе это краска знака (внутренний вырез <mask> не трогаем)
        for (const e of [d, ...d.querySelectorAll('*')]) if (!e.closest('mask')) for (const k of ['fill', 'stroke']) if (e.hasAttribute(k) && e.getAttribute(k) !== 'none') e.setAttribute(k, paint);
        if (!d.hasAttribute('fill')) d.setAttribute('fill', paint);
        if (lv && d.tagName === 'svg') {
          const vb = (d.getAttribute('viewBox') || '0 0 24 24').split(' ').map(Number), g = document.createElementNS(NS, 'linearGradient');
          for (const [k, v] of Object.entries({ id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: vb[3], y2: 0 })) g.setAttribute(k, String(v));
          for (const [c, o] of [[lv[1], 0], [lv[1], +lv[2] / 100], [lv[3], +lv[2] / 100], [lv[3], 1]]) { const st = document.createElementNS(NS, 'stop'); st.setAttribute('offset', String(o)); st.setAttribute('stop-color', String(c)); g.append(st); }
          d.prepend(g);
        }
        if (d.tagName === 'svg') one = /** @type {any} */ (document.importNode(d, true));
      } else {
        const path = clipOf(cs, b);
        if (path) {
          one = document.createElementNS(NS, 'svg');
          one.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', path);
          p.setAttribute('fill', col);
          one.append(p);
        }
      }
    }
    const flat = /color\(/.test(cs.backgroundImage) && cs.backgroundImage.match(COLOR)?.[0], ring = ringOf(cs);
    if (!one && (flat || ring)) {
      // заливку новыми цветами и кольцо по краю snapBody тоже не знает
      one = document.createElementNS(NS, 'svg');
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', outline(cs, b.width, b.height, ring ? ring.w / 2 : 0));
      p.setAttribute('fill', flat || 'none');
      if (ring) { p.setAttribute('stroke', ring.c); p.setAttribute('stroke-width', String(ring.w)); }
      one.append(p);
    }
    if (!one) continue;
    one.setAttribute('opacity', fade(n, pane).toFixed(3));
    for (const [k, v] of /** @type {[string, number][]} */ ([['x', b.left - r.left], ['y', b.top - r.top], ['width', b.width], ['height', b.height]])) one.setAttribute(k, v.toFixed(2));
    one.style.overflow = 'visible';
    svg.append(one);
    made++;
  }
  if (made) {
    const img = new Image();
    img.onload = () => {
      const g = /** @type {CanvasRenderingContext2D} */ (s.canvas.getContext('2d'));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(img, 0, 0, s.canvas.width, s.canvas.height);
      late.forEach((f) => f());
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }
  return { canvas: s.canvas, l: r.left, t: r.top, w: r.width, h: r.height };
}

/**
 * Прежний лист лежит поверх нового, пока эффект не начнётся. @param {HTMLElement} app @param {ReturnType<typeof shot>} s
 * @returns {() => void} убрать
 */
export function cover(app, s) {
  if (!s) return () => {};
  const o = app.getBoundingClientRect(), c = s.canvas;
  c.className = 'live-old';
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = `left:${s.l - o.left}px;top:${s.t - o.top}px;width:${s.w}px;height:${s.h}px`;
  app.append(c);
  return () => c.remove();
}
/** Место снимка на листе. @param {HTMLElement} app @param {NonNullable<ReturnType<typeof shot>>} s */
export const place = (app, s) => { const o = app.getBoundingClientRect(); return { l: s.l - o.left, t: s.t - o.top, w: s.w, h: s.h }; };
