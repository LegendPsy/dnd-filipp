// @ts-check
// Снимок тела в картинку — чтобы осколки были настоящими кусками интерфейса
// (просьба Алексея 2026-12-02: «сама плитка интерфейса разломана на мелкие
// плитки»). Общая основа для всех видов, где ломается сама карточка
// (раскол некротики, дробящий). Черновик — тред W2, доведено здесь.
//
// Рисуем сами, по вычисленным стилям: фон (цвет и градиенты), рамку,
// скругление, светлую кромку (inset-тень), надписи. Не html2canvas и не
// SVG foreignObject: после foreignObject Safari не даёт залить картинку в
// WebGL. Картинки облика (фон и растяжимая рамка) берём готовыми из pics.js.
// Чего не умеем (мягкие тени снаружи), пропускаем: кусок сдвинут и подсвечен,
// мелочи не видны.
//
//   const s = snapBody(body, 3, (el) => el.hasAttribute('data-body'));
//   // { canvas, x, y, w, h } — где тело в сцене без сдвигов
//
// skip — каких потомков не снимать (обычно — другие тела: у каждого тела
// свой снимок и свои осколки, панель не несёт на себе карточки).
// Снимок без сдвигов тела и родителей (мир мог их сдвинуть прошлым ударом):
// на время снимка transform снимается и сразу возвращается, кадр не рисуется.
//
// Обычно снимок берут через overlay (env.snap(b)): там кэш на тело.

import { picOf, urlOf } from './pics.js';

/** @typedef {import('../world.js').Body} Body */

/**
 * @typedef {object} Snap
 * @property {HTMLCanvasElement} canvas  картинка тела (чёткость scale)
 * @property {number} x  левый край тела в координатах сцены (как body.rect)
 * @property {number} y
 * @property {number} w
 * @property {number} h
 */

/**
 * Снять тело в картинку.
 * @param {Body} b @param {number} [scale] точек картинки на точку экрана
 * @param {(el: Element) => boolean} [skip] потомки, которых не снимать (со всем, что внутри)
 * @returns {Snap|null}
 */
export function snapBody(b, scale = Math.min(3, globalThis.devicePixelRatio || 1), skip) {
  const el = /** @type {HTMLElement|null} */ (b.el);
  if (!el) return null;
  /** @type {[HTMLElement, string][]} */
  const saved = [];
  for (let e = /** @type {HTMLElement|null} */ (el); e && e !== document.body; e = e.parentElement) {
    if (e.style.transform) {
      saved.push([e, e.style.transform]);
      e.style.transform = '';
    }
  }
  try {
    const R = el.getBoundingClientRect();
    if (R.width < 2 || R.height < 2) return null;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(R.width * scale);
    cv.height = Math.ceil(R.height * scale);
    const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
    ctx.scale(scale, scale);
    ctx.translate(-R.left, -R.top);
    paintEl(ctx, el, 1, skip ?? null, true);
    return { canvas: cv, x: b.rect.x, y: b.rect.y, w: b.rect.w, h: b.rect.h };
  } finally {
    for (const [e, t] of saved) e.style.transform = t;
  }
}

/** Сторона монетки, которая сейчас отвёрнута от игрока: на экране её нет. Берёт и ui/live/shot.js. @param {Element} el */
export function awayFace(el) {
  const face = el.closest('.ft-face');
  if (!face?.parentElement) return false;
  const turned = new DOMMatrix(getComputedStyle(face.parentElement).transform).multiply(new DOMMatrix(getComputedStyle(face).transform)).m33 < 0;
  return turned && getComputedStyle(face).backfaceVisibility === 'hidden';
}

/**
 * Элемент и всё внутри: коробка, потом надписи и дети по порядку.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLElement} el @param {number} alpha
 * @param {((el: Element) => boolean)|null} skip @param {boolean} [top] само тело (его skip не касается)
 */
function paintEl(ctx, el, alpha, skip, top = false) {
  if (!top && skip && skip(el)) return;
  if (awayFace(el)) return;
  const cs = getComputedStyle(el);
  if (cs.display === 'none') return;
  const a = alpha * (parseFloat(cs.opacity) || 0);
  if (a <= 0.003) return;
  const hidden = cs.visibility === 'hidden';
  const r = el.getBoundingClientRect();
  // вырезан по пути (лист с боковыми закладками): путь считается от угла самой детали
  const cut = cs.clipPath.match(/^path\(["'](.*)["']\)$/)?.[1];
  if (cut) {
    ctx.save();
    const p = new Path2D();
    p.addPath(new Path2D(cut), new DOMMatrix([1, 0, 0, 1, r.left, r.top]));
    ctx.clip(p);
  }
  if (!hidden) paintBox(ctx, cs, r, a);
  if (!hidden && el instanceof HTMLCanvasElement && el.width && el.height) paintCanvas(ctx, el, cs, r, a);
  if (!hidden && el instanceof HTMLImageElement) paintPhoto(ctx, el, cs, r, a);
  for (const n of el.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!hidden) paintText(ctx, /** @type {Text} */ (n), cs, a);
    } else if (n instanceof HTMLElement) paintEl(ctx, n, a, skip);
  }
  if (cut) ctx.restore();
}

/**
 * Холст внутри детали (живой материал действующей плитки): то, что на нём сейчас нарисовано.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLCanvasElement} el @param {CSSStyleDeclaration} cs @param {DOMRect} r @param {number} a
 */
function paintCanvas(ctx, el, cs, r, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.beginPath();
  rr(ctx, r.left, r.top, r.width, r.height, Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2));
  ctx.clip();
  ctx.drawImage(el, r.left, r.top, r.width, r.height);
  ctx.restore();
}

/**
 * Портрет героя: как object-fit: cover. Чужой адрес пропускаем: после него холст не отдать видеокарте.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLImageElement} el @param {CSSStyleDeclaration} cs @param {DOMRect} r @param {number} a
 */
function paintPhoto(ctx, el, cs, r, a) {
  const W = el.naturalWidth;
  const H = el.naturalHeight;
  if (!el.complete || !W || !H || !(/^(data|blob):/.test(el.currentSrc) || el.currentSrc.startsWith(location.origin))) return;
  const k = cs.objectFit === 'cover' ? Math.max(r.width / W, r.height / H) : 0;
  const w = k ? r.width / k : W;
  const h = k ? r.height / k : H;
  const spot = pair(cs.objectPosition);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.beginPath();
  rr(ctx, r.left, r.top, r.width, r.height, Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2));
  ctx.clip();
  ctx.drawImage(el, len(spot[0], W - w), len(spot[1], H - h), w, h, r.left, r.top, r.width, r.height);
  ctx.restore();
}

/**
 * Один слой фона: картинка или переход.
 * @param {CanvasRenderingContext2D} ctx @param {string} css @param {string} size @param {string} spot @param {string} rep @param {DOMRect} r @param {number} bw
 */
function paintLayer(ctx, css, size, spot, rep, r, bw) {
  if (/^url/.test(css)) {
    const pic = picOf(urlOf(css));
    if (!pic) return;
    const q = place(r, bw, size, spot, pic);
    if (/^repeat\b/.test(rep) && (q.width < r.width - 1 || q.height < r.height - 1)) tiled(ctx, pic, r, q);
    else ctx.drawImage(pic, q.left, q.top, q.width, q.height);
    return;
  }
  const q = place(r, bw, size, spot);
  const g = gradient(ctx, css, q);
  if (!g) return;
  ctx.fillStyle = g;
  ctx.fillRect(q.left, q.top, q.width, q.height);
}

/**
 * Фон, светлая кромка, рамка. Берёт и ui/live/shot.js: для вырезанных фигур.
 * @param {CanvasRenderingContext2D} ctx @param {CSSStyleDeclaration} cs @param {DOMRect} r @param {number} a
 */
export function paintBox(ctx, cs, r, a) {
  const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
  const bg = cs.backgroundColor;
  const bi = urlOf(cs.borderImageSource);
  const sizes = splitTop(cs.backgroundSize);
  const spots = splitTop(cs.backgroundPosition);
  const reps = splitTop(cs.backgroundRepeat);
  const clips = splitTop(cs.backgroundClip);
  const layers = splitTop(cs.backgroundImage)
    .map((css, i) => ({ css, size: sizes[i % sizes.length], spot: spots[i % spots.length], rep: reps[i % reps.length], clip: clips[i % clips.length] }))
    .filter((l) => /gradient\(/.test(l.css) || /^url\((["']?)(?!data:)/.test(l.css));
  const bw = parseFloat(cs.borderTopWidth) || 0;
  const bc = cs.borderTopColor;
  const shadow = cs.boxShadow;
  if (!visible(bg) && !layers.length && !(bw && visible(bc)) && !bi && !/inset|0px 0px 0px [\d.]+px/.test(shadow)) return;
  ctx.save();
  ctx.globalAlpha = a;
  // чёткая рамка снаружи (0 0 0 толщина): первая в CSS — верхняя
  for (const sh of splitTop(shadow).reverse()) {
    const m = sh.match(/^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px$/);
    if (!m || !visible(m[1])) continue;
    const w = parseFloat(m[2]);
    ctx.fillStyle = m[1];
    ctx.beginPath();
    rr(ctx, r.left - w, r.top - w, r.width + 2 * w, r.height + 2 * w, rad + w);
    rr(ctx, r.left, r.top, r.width, r.height, rad);
    ctx.fill('evenodd');
  }
  ctx.beginPath();
  rr(ctx, r.left, r.top, r.width, r.height, rad);
  ctx.save();
  ctx.clip();
  // внутри рамки: дно полосы хитов лежит в окантовке и металл не закрывает
  const inner = new DOMRect(r.left + bw, r.top + bw, Math.max(0, r.width - 2 * bw), Math.max(0, r.height - 2 * bw)), inRad = Math.max(0, rad - bw);
  if (visible(bg)) {
    ctx.fillStyle = bg;
    ctx.fillRect(r.left, r.top, r.width, r.height);
  }
  // слои фона: первый в CSS — верхний
  for (let i = layers.length - 1; i >= 0; i--) {
    const { css, size, spot, rep, clip } = layers[i];
    ctx.save();
    if (bw && clip === 'padding-box') { ctx.beginPath(); rr(ctx, inner.left, inner.top, inner.width, inner.height, inRad); ctx.clip(); }
    paintLayer(ctx, css, size, spot, rep, r, bw);
    ctx.restore();
  }
  // светлая кромка внутри (inset 0 1px 0 цвет): полоска сверху
  for (const sh of splitTop(shadow)) {
    if (!/inset/.test(sh)) continue;
    const col = sh.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)?.[0];
    const nums = sh.replace(/rgba?\([^)]*\)/g, '').match(/-?[\d.]+px/g)?.map(parseFloat) ?? [];
    const dy = nums[1] ?? 0;
    if (!col || dy <= 0) continue;
    ctx.save();
    ctx.beginPath();
    rr(ctx, inner.left, inner.top, inner.width, inner.height, inRad);
    ctx.clip();
    ctx.fillStyle = col;
    ctx.beginPath();
    rr(ctx, inner.left, inner.top, inner.width, inner.height, inRad);
    rr(ctx, inner.left, inner.top + dy, inner.width, inner.height, inRad);
    ctx.fill('evenodd');
    ctx.restore();
  }
  ctx.restore();
  const edge = bi && picOf(bi);
  if (edge) stretch(ctx, edge, cs, r);
  else if (bw && visible(bc)) {
    ctx.lineWidth = bw;
    ctx.strokeStyle = bc;
    // новый путь: иначе обводятся и прежние (рамка тела, кромка) — рамка выходит толще
    ctx.beginPath();
    rr(ctx, r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, Math.max(0, rad - bw / 2));
    ctx.stroke();
  }
  ctx.restore();
}

/** @typedef {{left: number, top: number, width: number, height: number, right: number, bottom: number}} Rect */

/** Длина CSS в точках: 40%, 12px, calc(50% - 4px), clamp(0px, 100% - 640px, 57px). @param {string} s @param {number} all @returns {number} */
function len(s, all) {
  const c = s.match(/^clamp\((.*)\)$/)?.[1].split(',').map((v) => len(v, all));
  if (c) return Math.max(c[0], Math.min(c[1], c[2]));
  let v = 0;
  for (const m of s.matchAll(/([+-]?)\s*([\d.]+)(%|px)/g)) v += (m[1] === '-' ? -1 : 1) * (m[3] === '%' ? (parseFloat(m[2]) / 100) * all : parseFloat(m[2]));
  return v;
}
/** Два значения через пробел, calc(…) целиком. @param {string} s */
const pair = (s) => { const p = s.match(/(?:calc|clamp)\([^)]*\)|[^\s]+/g) ?? []; return [p[0] ?? '', p[1] ?? p[0] ?? '']; };

/**
 * Куда ложится слой фона: размер не задан — вся коробка; задана одна сторона картинки — вторая по её же пропорциям.
 * @param {Rect} r @param {number} bw рамка @param {string} size @param {string} spot @param {HTMLImageElement} [pic] @returns {Rect}
 */
export function place(r, bw, size, spot, pic) {
  const W = r.width - 2 * bw;
  const H = r.height - 2 * bw;
  const fit = pic?.naturalWidth && /^(cover|contain)$/.test(size) ? (size === 'cover' ? Math.max : Math.min)(W / pic.naturalWidth, H / pic.naturalHeight) : 0;
  if (fit && pic) size = `${pic.naturalWidth * fit}px ${pic.naturalHeight * fit}px`;
  if (!/\d/.test(size)) return r;
  const [sw, sh] = pair(size);
  const [px, py] = pair(spot);
  const k = pic?.naturalWidth && pic.naturalHeight ? pic.naturalHeight / pic.naturalWidth : 0;
  const one = !/\s/.test(size.replace(/\([^)]*\)/g, '')); // «264px»: вторая сторона auto
  const wide = /\d/.test(sw) ? len(sw, W) : 0;
  const tall = /\d/.test(sh) && !(k && one) ? len(sh, H) : 0;
  const width = wide || (k && tall ? tall / k : W);
  const height = tall || (k && wide ? wide * k : H);
  const left = r.left + bw + len(px, W - width);
  const top = r.top + bw + len(py, H - height);
  return { left, top, width, height, right: left + width, bottom: top + height };
}

/**
 * Повторяющаяся картинка (зерно материала): плитками от своего места по всей коробке.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLImageElement} pic @param {Rect} r @param {Rect} q первая плитка
 */
function tiled(ctx, pic, r, q) {
  const p = q.width > 1 && q.height > 1 ? ctx.createPattern(pic, 'repeat') : null;
  if (!p) return;
  p.setTransform(new DOMMatrix([q.width / pic.naturalWidth, 0, 0, q.height / pic.naturalHeight, q.left, q.top]));
  ctx.fillStyle = p;
  ctx.fillRect(r.left, r.top, r.width, r.height);
}

/** Четыре стороны из записи CSS: одно, два, три или четыре числа. @param {string} s @param {number} unit во сколько раз больше число без px */
function sides(s, unit) {
  const n = [...s.matchAll(/([\d.]+)(px)?/g)].map((m) => parseFloat(m[1]) * (m[2] ? 1 : unit));
  return [n[0] ?? 0, n[1] ?? n[0] ?? 0, n[2] ?? n[0] ?? 0, n[3] ?? n[1] ?? n[0] ?? 0];
}

/**
 * Растяжимая картинка (border-image): углы целые, стороны и середина тянутся; может выходить за край детали.
 * Углов нет (срез 0 fill) — картинка целиком на всю деталь.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLImageElement} pic @param {CSSStyleDeclaration} cs @param {Rect} r
 */
function stretch(ctx, pic, cs, r) {
  const bw = parseFloat(cs.borderTopWidth) || 0;
  const fill = /fill/.test(cs.borderImageSlice);
  const round = /round/.test(cs.borderImageRepeat);
  const s = sides(cs.borderImageSlice, 1);
  const o = sides(cs.borderImageOutset, bw);
  const w = sides(cs.borderImageWidth, bw);
  const L = r.left - o[3];
  const T = r.top - o[0];
  const R = r.right + o[1];
  const B = r.bottom + o[2];
  // не влезают — ужимаются все вместе, как в браузере
  const k = Math.min(1, (R - L) / (w[1] + w[3] || 1), (B - T) / (w[0] + w[2] || 1));
  const W = pic.naturalWidth;
  const H = pic.naturalHeight;
  const X = [0, s[3], W - s[1], W];
  const Y = [0, s[0], H - s[2], H];
  const x = [L, L + w[3] * k, R - w[1] * k, R];
  const y = [T, T + w[0] * k, B - w[2] * k, B];
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
      if (i === 1 && j === 1 && !fill) continue;
      const sw = X[i + 1] - X[i];
      const sh = Y[j + 1] - Y[j];
      const dw = x[i + 1] - x[i], dh = y[j + 1] - y[j];
      if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0) continue;
      // round: сторона не тянется, а повторяется целое число раз (верёвка, нитка)
      const nx = round && i === 1 && j !== 1 ? Math.max(1, Math.round(dw / (sw * dh / sh))) : 1;
      const ny = round && j === 1 && i !== 1 ? Math.max(1, Math.round(dh / (sh * dw / sw))) : 1;
      for (let n = 0; n < nx * ny; n++) ctx.drawImage(pic, X[i], Y[j], sw, sh, x[i] + (nx > 1 ? n * dw / nx : 0), y[j] + (ny > 1 ? n * dh / ny : 0), dw / nx, dh / ny);
    }
  }
}

/**
 * Надпись: по строкам, как её разложил браузер (Range даёт место каждой строки).
 * @param {CanvasRenderingContext2D} ctx @param {Text} node @param {CSSStyleDeclaration} cs @param {number} a
 */
function paintText(ctx, node, cs, a) {
  const raw = node.data;
  if (!raw.trim()) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.fillStyle = cs.color;
  ctx.textBaseline = 'alphabetic';
  const ls = parseFloat(cs.letterSpacing);
  if ('letterSpacing' in ctx && ls) /** @type {any} */ (ctx).letterSpacing = `${ls}px`;
  const tt = cs.textTransform;
  const fix = (/** @type {string} */ t) => (tt === 'uppercase' ? t.toUpperCase() : tt === 'lowercase' ? t.toLowerCase() : t);
  const range = document.createRange();
  // пробелы по краям не рисуются, но место занимают
  range.setStart(node, raw.length - raw.trimStart().length);
  range.setEnd(node, raw.trimEnd().length);
  const rects = range.getClientRects();
  // одна строка — целиком; несколько — по словам (у каждого своё место)
  /** @type {[string, DOMRect][]} */
  const parts = [];
  if (rects.length <= 1) {
    if (rects.length) parts.push([raw.trim(), rects[0]]);
  } else {
    const re = /\S+/g;
    let m;
    while ((m = re.exec(raw))) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const rr0 = range.getBoundingClientRect();
      // слово перенесено по слогам: каждый кусок на своей строке
      if (range.getClientRects().length > 1) {
        let from = m.index;
        for (let i = m.index + 1; i <= m.index + m[0].length; i++) {
          range.setStart(node, from);
          range.setEnd(node, i);
          const over = range.getClientRects().length > 1;
          if (!over && i < m.index + m[0].length) continue;
          if (over) range.setEnd(node, i - 1);
          const r1 = range.getBoundingClientRect();
          if (r1.width) parts.push([raw.slice(from, over ? i - 1 : i), r1]);
          if (over) from = i - 1;
        }
        continue;
      }
      if (rr0.width) parts.push([m[0], rr0]);
    }
  }
  for (const [t, r] of parts) {
    const s = fix(t.replace(/\s+/g, ' '));
    const mt = ctx.measureText(s);
    const asc = mt.fontBoundingBoxAscent ?? mt.actualBoundingBoxAscent;
    const desc = mt.fontBoundingBoxDescent ?? mt.actualBoundingBoxDescent;
    const y = r.top + (r.height - (asc + desc)) / 2 + asc;
    ctx.fillText(s, r.left, y);
  }
  ctx.restore();
}

/**
 * Градиент CSS в градиент холста (linear, radial, conic; повторяющиеся — null).
 * @param {CanvasRenderingContext2D} ctx @param {string} css @param {Rect} r
 * @returns {CanvasGradient|string|null}
 */
function gradient(ctx, css, r) {
  const m = css.match(/^(repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s);
  if (!m || m[1]) return null;
  const args = splitTop(m[3]);
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  /** @type {CanvasGradient|null} */
  let g;
  let one = 1; // сколько точек (у кругового — градусов) в целом градиенте
  if (m[2] === 'linear') {
    let ang = Math.PI; // по умолчанию сверху вниз (180deg)
    const first = args[0];
    if (/^-?[\d.]+(deg|turn|rad)$/.test(first)) {
      const v = parseFloat(first);
      ang = first.endsWith('turn') ? v * 2 * Math.PI : first.endsWith('rad') ? v : (v * Math.PI) / 180;
      args.shift();
    } else if (/^to /.test(first)) {
      const s = first.slice(3);
      const dx = (s.includes('right') ? 1 : 0) - (s.includes('left') ? 1 : 0);
      const dy = (s.includes('bottom') ? 1 : 0) - (s.includes('top') ? 1 : 0);
      ang = Math.atan2(dx * r.height, -dy * r.width);
      args.shift();
    }
    const sx = Math.sin(ang);
    const sy = -Math.cos(ang);
    const L = Math.abs(r.width * sx) + Math.abs(r.height * sy);
    one = L;
    g = ctx.createLinearGradient(cx - (sx * L) / 2, cy - (sy * L) / 2, cx + (sx * L) / 2, cy + (sy * L) / 2);
  } else if (m[2] === 'conic') {
    let from = 0;
    if (/^(from|at)\s/.test(args[0])) from = parseFloat(args.shift()?.match(/from\s+(-?[\d.]+)deg/)?.[1] ?? '0');
    one = 360;
    g = ctx.createConicGradient ? ctx.createConicGradient(((from - 90) * Math.PI) / 180, cx, cy) : null;
  } else {
    let near = false;
    let px = cx;
    let py = cy;
    const first = args[0];
    if (!isColor(first)) {
      const at = first.match(/at\s+(.+)$/);
      if (at) {
        const [x, y] = pair(at[1]);
        px = r.left + len(x, r.width);
        py = r.top + len(y, r.height);
      }
      near = /closest-side/.test(first);
      args.shift();
    }
    // до ближней стороны или до дальнего угла
    const R = near ? Math.min(Math.abs(px - r.left), Math.abs(r.right - px), Math.abs(py - r.top), Math.abs(r.bottom - py)) : Math.max(Math.hypot(px - r.left, py - r.top), Math.hypot(px - r.right, py - r.top), Math.hypot(px - r.left, py - r.bottom), Math.hypot(px - r.right, py - r.bottom));
    one = R;
    g = ctx.createRadialGradient(px, py, 0, px, py, R);
  }
  const stops = args.flatMap((s) => {
    const c = s.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}|[a-z]+/i)?.[0] ?? 'transparent';
    // у краски может быть два места: от и до
    const p = [...s.replace(c, '').matchAll(/(-?[\d.]+)(%|px|deg)/g)].map((v) => parseFloat(v[1]) / (v[2] === '%' ? 100 : one || 1));
    return p.length ? p.map((v) => ({ c, p: v })) : [{ c, p: NaN }];
  });
  if (!stops.length) return null;
  if (!g) return stops[0].c; // старый телефон без кругового градиента: одна краска
  // места без числа — поровну между соседями
  if (isNaN(stops[0].p)) stops[0].p = 0;
  if (isNaN(stops[stops.length - 1].p)) stops[stops.length - 1].p = 1;
  for (let i = 1; i < stops.length - 1; i++) {
    if (!isNaN(stops[i].p)) continue;
    let j = i;
    while (isNaN(stops[j].p)) j++;
    const p0 = stops[i - 1].p;
    for (let k = i; k < j; k++) stops[k].p = p0 + ((stops[j].p - p0) * (k - i + 1)) / (j - i + 1);
  }
  let last = 0;
  for (const s of stops) {
    last = Math.max(last, Math.min(1, Math.max(0, s.p)));
    try {
      g.addColorStop(last, s.c);
    } catch {
      return null;
    }
  }
  return g;
}

/** Разделить по запятым верхнего уровня (не внутри скобок). @param {string} s */
function splitTop(s) {
  /** @type {string[]} */
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** @param {string} s */
function isColor(s) {
  return /^(rgba?\(|#|transparent\b|[a-z]+\s*(\d|$))/i.test(s) && !/^(circle|ellipse|at|closest|farthest)/.test(s);
}

/** Цвет не прозрачный. @param {string} c */
function visible(c) {
  if (!c || c === 'transparent') return false;
  const m = c.match(/rgba\([^)]*,\s*([\d.]+)\)/);
  return !m || parseFloat(m[1]) > 0.003;
}

/**
 * Скруглённый прямоугольник (путь).
 * @param {CanvasRenderingContext2D} ctx @param {number} x @param {number} y @param {number} w @param {number} h @param {number} r
 */
function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
