// ИЗМЕРИТЕЛЬ РЫВКОВ: что стоит кадр эффекта. Запуск и чтение чисел: tools/fx-cost.js.
//
// ПОЧЕМУ ТАК. Браузер проверок плавность айфона не показывает: рисование на холсте он, как и айфон, делает не внутри кода страницы, а потом,
// в другом процессе. Код говорит «нарисуй», отвечает мгновенно, и по часам страницы всё ровно, а кадр не успевает. Поэтому считаем сами:
//  • draw — сколько на самом деле рисовались холсты этого кадра: после кадра просим у каждого холста одну точку, и он обязан дорисовать всё сразу;
//  • js — сколько работал код;
//  • что именно просили: вырезания по контуру (clip), тени с размытием (shadow), закрашенные точки, новые холсты. Эти числа от машины не зависят.
// Часы сцены ведёт измеритель: каждый кадр ровно 1/30 секунды (норма Алексея: энергосбережение), сколько бы он ни рисовался. Случайность одна и та же.

/** @typedef {{t: number, js: number, draw: number, clip: number, shadow: number, px: number, ops: number, cv: number, read: number, gl: number, glms: number, prog: number}} Frame */

/** Точек на экране айфона втрое больше по каждой стороне, холсты сцен держат вдвое (kit.js): замер идёт при одной. */
const PHONE = 4;
/** Что стоила сцена: кадр, тяжелее которого один из двадцати; первый (само нажатие) отдельно. @param {Frame[]} frames */
export function sumOf(frames) {
  const rest = frames.slice(1), q = (/** @type {(f: Frame) => number} */ f) => { const l = rest.map(f).sort((a, b) => a - b); return l[Math.min(l.length - 1, Math.floor(l.length * .95))] || 0; }, r = (/** @type {number} */ x) => +x.toFixed(1);
  return { n: rest.length, start: Math.round(frames[0]?.js || 0), clip: q((f) => f.clip), shadow: q((f) => f.shadow), px: r(q((f) => f.px) * PHONE / 1e6), ops: q((f) => f.ops), js: r(q((f) => f.js)), draw: r(q((f) => f.draw)), prog: frames.reduce((s, f) => s + f.prog, 0) };
}

/**
 * Больше за один кадр айфон не успевает. Меры: «Дух дракона», который дёргался у Алексея (2026-12-29), просил 1416 вырезаний и 97 миллионов точек;
 * ровные на его же телефоне сцены (12-26) укладываются в 15 вырезаний и 7 миллионов. Предел посередине, ближе к ровным.
 */
export const LIMIT = { clip: 120, shadow: 24, px: 30, ops: 6000 };
/** Что в сцене телефону не по силам; пусто: всё хорошо. @param {Frame[]} frames */
export function heavy(frames) {
  const s = sumOf(frames), say = { clip: 'вырезаний по контуру', shadow: 'теней с размытием', px: 'миллионов закрашенных точек', ops: 'рисований' };
  return /** @type {(keyof typeof LIMIT)[]} */ (Object.keys(LIMIT)).filter((k) => s[k] > LIMIT[k]).map((k) => `${s[k]} ${say[k]} за кадр, предел ${LIMIT[k]}`);
}

/** Ставится в страницу до её кода. Сам себя не меряет, пока не позвали FX_COST.start(). */
export function probe() {
  const w = /** @type {any} */ (window), P = CanvasRenderingContext2D.prototype, now = performance.now.bind(performance);
  const real = window.requestAnimationFrame.bind(window), read = P.getImageData;
  /** @typedef {import('./fx-cost.js').Frame} Frame */
  /** @type {Frame[]} */ let frames = [];
  /** Шаг часов, мс. */ const STEP = 1000 / 30;
  const blank = () => ({ t: 0, js: 0, draw: 0, clip: 0, shadow: 0, px: 0, ops: 0, cv: 0, read: 0, gl: 0, glms: 0, prog: 0 });
  /** Рисунки видеокарты, которые собирали прямо во время сцены. @type {string[]} */ let cold = []; let text = '';
  /** Какими рисунками видеокарты сцена рисовала. @type {Set<string>} */ let looks = new Set();
  /** @type {WeakMap<object, string>} */ const from = new WeakMap();
  let on = false, watching = false, cur = blank(), vt = now(), own = false;
  /** @type {Set<CanvasRenderingContext2D>} */ const used = new Set();
  /** Площадь на холсте, точек: прямоугольник через нынешнее преобразование, не больше холста. */
  const area = (/** @type {CanvasRenderingContext2D} */ g, /** @type {number} */ wd, /** @type {number} */ h) => { const m = g.getTransform(); return Math.min(g.canvas.width * g.canvas.height, Math.abs(wd * h * (m.a * m.d - m.b * m.c))); };
  const shade = (/** @type {CanvasRenderingContext2D} */ g) => g.shadowBlur > 0 && !/, 0\)$|^#0{8}$/.test(g.shadowColor);
  /** @type {WeakSet<object>} */ const bent = new WeakSet();
  for (const k of ['moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo']) { const f = /** @type {any} */ (P)[k]; /** @type {any} */ (P)[k] = function (/** @type {any[]} */ ...a) { if (on) bent.add(this); return f.apply(this, a); }; }
  const begin = P.beginPath; P.beginPath = function () { bent.delete(this); return begin.call(this); };
  const clip = P.clip; P.clip = /** @type {any} */ (function (/** @type {any} */ ...a) { if (on && !own && (bent.has(this) || a[0] instanceof Path2D)) cur.clip++; return /** @type {any} */ (clip).apply(this, a); });
  /** @param {string} k @param {(g: CanvasRenderingContext2D, a: any[]) => number} size */
  const draws = (k, size) => { const f = /** @type {any} */ (P)[k]; /** @type {any} */ (P)[k] = function (/** @type {any[]} */ ...a) { if (on && !own) { cur.ops++; used.add(this); const s = size(this, a); cur.px += s; if (shade(this)) cur.shadow++; if (a[0] instanceof HTMLCanvasElement && lit.has(a[0])) { const t = now(); f.apply(this, a); cur.glms += now() - t; return undefined; } } return f.apply(this, a); }; };
  // видеокарта здесь программная, в сотни раз медленнее настоящей: её время считаем отдельно и в счёт кадра не берём
  /** @type {WeakSet<HTMLCanvasElement>} */ const lit = new WeakSet(), ctxOf = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = /** @type {any} */ (function (/** @type {any[]} */ ...a) { if (/^webgl/.test(a[0])) lit.add(this); return /** @type {any} */ (ctxOf).apply(this, a); });
  draws('fillRect', (g, a) => area(g, a[2], a[3])); draws('strokeRect', () => 0); draws('fill', () => 0); draws('stroke', () => 0); draws('fillText', () => 0); draws('strokeText', () => 0); draws('clearRect', () => 0);
  draws('drawImage', (g, a) => (a.length === 9 ? area(g, a[7], a[8]) : a.length === 5 ? area(g, a[3], a[4]) : area(g, a[0].naturalWidth || a[0].width, a[0].naturalHeight || a[0].height)));
  P.getImageData = function (...a) { if (on && !own) cur.read += a[2] * a[3]; return read.apply(this, a); };
  const wd = /** @type {PropertyDescriptor} */ (Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height'));
  Object.defineProperty(HTMLCanvasElement.prototype, 'height', { ...wd, set(v) { /** @type {any} */ (wd.set).call(this, v); if (on) cur.cv += this.width * this.height; } });
  for (const G of [w.WebGLRenderingContext, w.WebGL2RenderingContext]) if (G) {
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const f = G.prototype[k]; if (f) G.prototype[k] = function (/** @type {any[]} */ ...a) { if (on) { cur.gl++; if (w.FX_COST.count) return undefined; } return f.apply(this, a); }; }
    const l = G.prototype.linkProgram; G.prototype.linkProgram = function (/** @type {any} */ p) { from.set(p, text); if (on) { cur.prog++; cold.push(text); } return l.call(this, p); };
    const use = G.prototype.useProgram; G.prototype.useProgram = function (/** @type {any} */ p) { if (on && p) looks.add(from.get(p) || ''); return use.call(this, p); };
    const src = G.prototype.shaderSource; G.prototype.shaderSource = function (/** @type {any} */ x, /** @type {string} */ t) { text = t; return src.call(this, x, t); };
  }
  /** Дорисовать холсты: ждать нельзя, после кадра браузер отдаст рисунок другому процессу и времени не скажет. */
  const flush = () => { if (w.FX_COST.count) { used.clear(); return; } own = true; const a = now(); for (const g of used) if (g.canvas.width && g.canvas.height) read.call(g, 0, 0, 1, 1); cur.draw += now() - a; used.clear(); own = false; };
  const close = () => { cur.t = vt; frames.push(cur); cur = blank(); };
  // пока меряем, кадры идут один за другим, не дожидаясь экрана: сцена в три секунды проходит за одну
  /** @type {Map<number, FrameRequestCallback>} */ let queue = new Map();
  const ch = new MessageChannel(), stopReal = window.cancelAnimationFrame.bind(window); let ids = 1e9, going = false;
  const pump = () => { going = false; if (!queue.size) return; const list = queue; queue = new Map(); vt += STEP; for (const [id, f] of list) { if (gone.delete(id)) continue; const a = now(); try { f(vt); } catch (e) { reportError(e); } cur.js += now() - a; } cur.js = Math.max(0, cur.js - cur.glms); flush(); close(); go(); };
  const go = () => { if (queue.size && !going) { going = true; ch.port2.postMessage(0); } };
  /** @type {Set<number>} */ const gone = new Set();
  ch.port1.onmessage = pump;
  window.requestAnimationFrame = (f) => { if (watching) return real((t) => { if (t !== cur.t) { if (cur.t) frames.push(cur); cur = blank(); cur.t = t; } f(t); }); if (!on) return real((t) => f(Math.max(t, t + w.FX_COST.skew))); queue.set(++ids, f); go(); return ids; };
  window.cancelAnimationFrame = (id) => { if (id > 1e9) { if (!queue.delete(id)) gone.add(id); } else stopReal(id); };
  let seed = 1; const rnd = Math.random;
  w.FX_COST = {
    skew: 0,
    /** true: времени не мерить, только считать, что просят; видеокарта при этом не красит. Сторожу (fx-cost.test.js) хватает, и вдвое быстрее. */
    count: false,
    /** Только считать, что просят у холстов, а часы и ход сцены не трогать: сторож в каждой проверке эффекта (live.js). */
    watch() { frames = []; cold = []; looks = new Set(); cur = blank(); used.clear(); on = watching = true; },
    seen() { on = watching = false; used.clear(); return { frames: [...frames, cur], cold }; },
    /** Сделать дело и мерить, что оно стоит само и каждый его кадр. @param {() => void} act */
    start(act) { frames = []; cold = []; looks = new Set(); cur = blank(); used.clear(); vt = now(); on = true; seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const a = now(); act(); cur.js = now() - a; flush(); close(); },
    stop() { on = false; w.FX_COST.skew = Math.max(0, vt - now()); for (const f of queue.values()) window.requestAnimationFrame(f); queue.clear(); Math.random = rnd; return { frames, cold, looks: [...looks] }; },
  };
}
