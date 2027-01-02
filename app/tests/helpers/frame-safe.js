// Слова и знаки внутри рамы (Алексей 2027-01-01): сканер для tests/ui/frame-safe.test.js, выполняется в странице.
/* eslint-disable */
// @ts-nocheck

/**
 * Каждая деталь открытых слоёв (нет открытых: листа), у которой рама рисунком: насколько её слова и знаки отстоят от края и сколько просит рама
 * (--fx с боков, --fy сверху и снизу; cover.css, «ОТСТУП ОТ КРОМКИ»).
 * @param {number} slack на сколько точек можно ближе: буквы не заполняют свою строку до краёв
 */
export function scanFrames(slack) {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const layers = [...document.querySelectorAll('.r2-layer.is-open, .drawer-layer.is-open, .side-layer.is-open, .mg-layer.is-open, .party-layer.is-open, .lv-layer.is-open')].filter(vis);
  const roots = layers.length ? layers : [document.querySelector('.sheet') || document.body];
  // у половинки раму несёт пластинка под ней
  const framed = (e) => getComputedStyle(e).borderImageSource !== 'none' || e.matches('.mode-sw-b');
  const near = [];
  let seen = 0;
  for (const e of new Set(roots.flatMap((x) => [...x.querySelectorAll('*')]))) {
    // поле «Боя»: медальон нарочно стоит на его углу
    if (e.matches('.ft-cls, .ft-field') || !vis(e) || !framed(e)) continue;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e), fx = parseFloat(cs.getPropertyValue('--fx')) || 0, fy = parseFloat(cs.getPropertyValue('--fy')) || 0;
    if (r.width < 20 || r.height < 16 || (!fx && !fy)) continue;
    seen++;
    const gap = { left: 1e3, right: 1e3, top: 1e3, bottom: 1e3 }, who = {};
    const w = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement;
      let inner = false;
      for (let q = p; q && q !== e; q = q.parentElement) if (framed(q) && q.getBoundingClientRect().width >= 20) inner = true;
      if (inner) continue;
      let boxes;
      if (n.nodeType === 3) {
        if (!n.data.trim() || !vis(p)) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const size = parseFloat(getComputedStyle(p).fontSize);
        boxes = [...range.getClientRects()].map((c) => { const air = (c.height - size * 0.95) / 2; return { left: c.left, right: c.right, top: c.top + air, bottom: c.bottom - air }; });
      } else if (n.matches('svg, img, .pip, .i-b, .prof, .tk-lvl, .ft-conc') && vis(n)) boxes = [n.getBoundingClientRect()];
      else continue;
      const name = n.nodeType === 3 ? n.data.trim().slice(0, 24) : `знак ${n.getAttribute('class') || n.tagName}`;
      for (const c of boxes) for (const [k, v] of [['left', c.left - r.left], ['right', r.right - c.right], ['top', c.top - r.top], ['bottom', r.bottom - c.bottom]]) if (v < gap[k]) { gap[k] = v; who[k] = name; }
    }
    const bad = Object.keys(gap).filter((k) => gap[k] < (/left|right/.test(k) ? fx : fy) - slack);
    if (bad.length) near.push(`.${String(e.className).trim().split(/\s+/).slice(0, 3).join('.')} ${Math.round(r.width)}×${Math.round(r.height)}: ${bad.map((k) => `${k} ${gap[k].toFixed(1)} из ${/left|right/.test(k) ? fx : fy}, «${who[k]}»`).join('; ')}`);
  }
  return { seen, near: [...new Set(near)] };
}

/**
 * ПОСАДКА СЛОВ (Алексей 2027-01-02: «цифры на камне расположены некрасиво… это большая тема»): где середина слов и где середина того, что видно
 * глазу. Рама бывает выше или ниже своей детали (картинка выходит за край неровно), а цифры у каждого шрифта стоят в строке по-своему, поэтому
 * меряется не строка и не коробка, а сам рисунок рамы (по прозрачности картинки) и сами буквы (от верха заглавной до строки, без хвостиков).
 * @returns {Promise<{seen: number, digits: {text: string, ink: number[]}[], seats: {name: string, word: string, w: number, h: number, top: number, bottom: number, dy: number, dx: number, size: number}[]}>} digits: где стоят сами цифры, чтобы сверить с настоящим снимком (tools/phones, команда seat)
 *   dy > 0: слова ниже середины; dx > 0: правее
 */
export async function scanSeats() {
  // far — слово за краем окна тоже считать: иначе у плитки на самом краю пропадала вторая строка и середина уезжала
  const vis = (e, far = false) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || (!far && (r.bottom < 0 || r.top > innerHeight))) return false; for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); if (s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; };
  const layers = [...document.querySelectorAll('.r2-layer.is-open, .drawer-layer.is-open, .side-layer.is-open, .mg-layer.is-open, .party-layer.is-open, .lv-layer.is-open')].filter((e) => vis(e));
  const roots = layers.length ? layers : [document.querySelector('.sheet') || document.body];
  const framed = (e) => getComputedStyle(e).borderImageSource.startsWith('url');
  const pens = (globalThis.__seatPens ||= { img: new Map(), shape: new Map() });
  const load = (src) => { if (!pens.img.has(src)) pens.img.set(src, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; })); return pens.img.get(src); };
  const four = (s) => { const a = s.replace('fill', '').trim().split(/\s+/); return [a[0], a[1] ?? a[0], a[2] ?? a[0], a[3] ?? a[1] ?? a[0]]; };
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  /** Видимый край рамы на средней половине: [слева, сверху, справа, снизу] от края детали. */
  const shape = async (e) => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect(), W = e.offsetWidth || r.width, H = e.offsetHeight || r.height;
    const key = [cs.borderImageSource, cs.borderImageSlice, cs.borderImageWidth, cs.borderImageOutset, cs.borderTopWidth, W, H].join('|');
    if (pens.shape.has(key)) return pens.shape.get(key);
    const img = await load(cs.borderImageSource.slice(5, -2));
    if (!img) return null;
    const bw = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat);
    const out = four(cs.borderImageOutset).map((v, i) => (v.endsWith('px') ? parseFloat(v) : parseFloat(v) * bw[i]));
    const w = W + out[1] + out[3], h = H + out[0] + out[2];
    const sl = four(cs.borderImageSlice).map((v, i) => (v.endsWith('%') ? parseFloat(v) / 100 * (i % 2 ? img.width : img.height) : parseFloat(v)));
    const wd = four(cs.borderImageWidth).map((v, i) => (v === 'auto' ? sl[i] : v.endsWith('px') ? parseFloat(v) : v.endsWith('%') ? parseFloat(v) / 100 * (i % 2 ? w : h) : parseFloat(v) * bw[i]));
    const k = Math.min(1, w / (wd[1] + wd[3] || 1), h / (wd[0] + wd[2] || 1)), d = wd.map((v) => v * k), S = 3;
    pen.canvas.width = Math.ceil(w * S); pen.canvas.height = Math.ceil(h * S); pen.setTransform(S, 0, 0, S, 0, 0);
    const sx = [0, sl[3], img.width - sl[1], img.width], sy = [0, sl[0], img.height - sl[2], img.height], dx = [0, d[3], w - d[1], w], dy = [0, d[0], h - d[2], h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (i === 1 && j === 1 && !/fill/.test(cs.borderImageSlice)) continue;
      const a = sx[i + 1] - sx[i], b = sy[j + 1] - sy[j], c = dx[i + 1] - dx[i], f = dy[j + 1] - dy[j];
      if (a > 0 && b > 0 && c > 0 && f > 0) pen.drawImage(img, sx[i], sy[j], a, b, dx[i], dy[j], c, f);
    }
    const X = pen.canvas.width, Y = pen.canvas.height, px = pen.getImageData(0, 0, X, Y).data, on = (x, y) => px[(y * X + x) * 4 + 3] > 110;
    const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
    const T = [], B = [], L = [], R = [];
    for (let x = X >> 2; x < X * .75; x += 3) { let y = 0; while (y < Y && !on(x, y)) y++; if (y < Y) { T.push(y); y = Y - 1; while (!on(x, y)) y--; B.push(y + 1); } }
    for (let y = Math.floor(Y * .35); y < Y * .65; y += 2) { let x = 0; while (x < X && !on(x, y)) x++; if (x < X) { L.push(x); x = X - 1; while (!on(x, y)) x--; R.push(x + 1); } }
    const got = T.length && L.length ? [mid(L) / S - out[3], mid(T) / S - out[0], mid(R) / S - out[3], mid(B) / S - out[0]] : null;
    // у рамы нарисована только одна сторона (черта снизу, дым): другой край у неё там, где край детали
    if (got) { if (got[1] > H * .15) got[1] = 0; if (got[3] < H * .85) got[3] = H; if (got[0] > W * .15) got[0] = 0; if (got[2] < W * .85) got[2] = W; }
    pens.shape.set(key, got);
    return got;
  };
  /** Буквы строки: верх заглавной и сама строка; у чисел верх и низ цифр. */
  const ink = (p, text) => {
    const cs = getComputedStyle(p), digits = !/\p{L}/u.test(text);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    const font = (k) => { pen.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`; return pen.measureText(digits ? (text.match(/\d+/) || [text])[0] : 'Н'); };
    // строку браузер округляет до целых точек, её берём как есть; буквы нет, а на андроиде замер букв тоже округлён и врал на 2 точки:
    // буквы меряем в двадцать раз крупнее
    const line = font(1), m = font(20);
    return { up: m.actualBoundingBoxAscent / 20, down: digits ? m.actualBoundingBoxDescent / 20 : 0, asc: line.fontBoundingBoxAscent, all: line.fontBoundingBoxAscent + line.fontBoundingBoxDescent };
  };
  const seats = [], digits = [];
  let seen = 0;
  for (const e of new Set(roots.flatMap((x) => [...x.querySelectorAll('*')]))) {
    if (!framed(e) || !vis(e)) continue;
    const r = e.getBoundingClientRect(), k = r.width / (e.offsetWidth || r.width);
    if (r.width < 16 || r.height < 14) continue;
    // табличка на единице нарочно падает набок: у наклонённой детали прямоугольник шире неё самой, середину по нему не узнать
    let turned = false;
    for (let q = e; q && !turned; q = q.parentElement) { const t = getComputedStyle(q).transform; if (t.startsWith('matrix(') && Math.abs(parseFloat(t.split(',')[1])) > .01) turned = true; }
    if (turned) continue;
    const box = { l: 1e5, t: 1e5, r: -1e5, b: -1e5 };
    let word = '', size = 0;
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement;
      let inner = false;
      for (let q = p; q && q !== e; q = q.parentElement) if (framed(q)) inner = true;
      if (inner || !n.data.trim() || !vis(p, true) || getComputedStyle(p).position === 'absolute') continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const i = ink(p, n.data);
      for (const c of range.getClientRects()) {
        if (c.width < 1) continue;
        const q = c.height / i.all, base = c.top + i.asc * q;
        box.l = Math.min(box.l, c.left); box.r = Math.max(box.r, c.right); box.t = Math.min(box.t, base - i.up * q); box.b = Math.max(box.b, base + i.down * q);
        if (c.top >= 0 && c.bottom <= innerHeight && /^\s*[+−-]?\d+\s*$/.test(n.data)) { p.dataset.seat = '1'; digits.push({ text: n.data.trim(), ink: [c.left, base - i.up * q, c.right, base + i.down * q] }); }
      }
      word += (word ? ' ' : '') + n.data.trim(); size = Math.max(size, parseFloat(getComputedStyle(p).fontSize));
    }
    if (!word) continue;
    const s = await shape(e);
    if (!s) continue;
    seen++;
    const top = box.t - (r.top + s[1] * k), bottom = r.top + s[3] * k - box.b, left = box.l - (r.left + s[0] * k), right = r.left + s[2] * k - box.r, n = (v) => +v.toFixed(1);
    seats.push({ name: `.${String(e.className).trim().split(/\s+/).slice(0, 4).join('.')}`, word: word.slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), top: n(top), bottom: n(bottom), left: n(left), right: n(right), dy: n((top - bottom) / 2), dx: n((left - right) / 2), size, frame: n((s[1] + s[3] - r.height / k) / 2) });
  }
  return { seen, seats, digits };
}

/** Одна строка посередине: число, кнопка, плитка с именем. Остальное нарочно стоит не посередине (заголовок сверху, знак над словом). */
const CENTRED = /^\.(ft-card|cond-tile|go|foot-b|num-t|side-r|purse|pk-row|roll|mode-sw-b|tag|k-step|num-b|r2-total|st-node|tk-lvl)(\.|$)/;
/** Кто из измеренных стоит мимо середины; у числа строже, у слов хвостики букв тянут вниз. Одна мерка у проверки и у виртуальных телефонов. */
export const crooked = (seats) => seats.filter((s) => CENTRED.test(s.name) && Math.abs(s.dy) > (/\p{L}/u.test(s.word) ? 2.3 : 1.6))
  .map((s) => `${s.name} ${s.w}×${s.h} «${s.word}»: ${s.dy > 0 ? 'ниже' : 'выше'} середины на ${Math.abs(s.dy)}`);
