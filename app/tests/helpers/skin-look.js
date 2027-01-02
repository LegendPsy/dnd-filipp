// Вид скина ЧИСЛАМИ: что на самом деле нарисовано под словом (tests/ui/skin-look.test.js). Стили тут не помогают: заливка
// у скина картинкой, поэтому экран снимается без слов, и цвет слова сверяется с точками под ним.

/** Слова открытых слоёв (нет открытых — листа): где стоят, какого цвета. Выполняется в странице. */
export function words() {
  const vis = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden'; };
  const layers = [...document.querySelectorAll('.r2-layer.is-open, .drawer-layer.is-open, .side-layer.is-open, .mg-layer.is-open, .party-layer.is-open')].filter(vis);
  const roots = layers.length ? layers : [document.querySelector('.sheet') || document.body]; // что под окном, отсеет попадание пальцем ниже
  /** @type {{t: string, on: boolean, off: boolean, big: boolean, ink: number[], at: string, x: number, y: number, w: number, h: number}[]} */ const out = [];
  const texts = /** @type {Set<Text>} */ (new Set());
  for (const root of roots) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) texts.add(/** @type {Text} */ (w.currentNode)); }
  for (const n of texts) {
    const p = n.parentElement;
    if (!p || !n.data.trim() || !vis(p)) continue;
    const s = getComputedStyle(p), c = (s.color.match(/[\d.]+/g) || []).map(Number), k = s.color.startsWith('color(') ? 255 : 1;
    let alpha = c[3] ?? 1;
    for (let e = /** @type {Element | null} */ (p); e; e = e.parentElement) alpha *= +getComputedStyle(e).opacity;
    if (alpha < .05) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const b = p.closest('button, [role="button"], .tag, .ft-card, .num-t');
    for (const r of range.getClientRects()) {
      const air = (r.height - parseFloat(s.fontSize) * .8) / 2, box = { x: r.left, y: r.top + Math.max(0, air), w: r.width, h: r.height - 2 * Math.max(0, air) };
      if (box.w < 4 || box.x < 0 || box.y < 0 || box.x + box.w > innerWidth || box.y + box.h > innerHeight) continue;
      // прокручено под шапку или закрыто соседом: этого слова не видно
      const hit = document.elementFromPoint(box.x + box.w / 2, box.y + box.h / 2);
      if (!hit || !(hit.contains(p) || p.contains(hit) || b?.contains(hit))) continue;
      out.push({ t: n.data.trim().slice(0, 30), on: !!b?.matches('.is-on, .is-pick, .is-picked, .has-on, .is-rolled, [aria-pressed="true"], [aria-selected="true"], [aria-checked="true"]'), off: alpha < .75 || !!b?.matches(':disabled, [aria-disabled="true"]'),
        big: parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700), ink: [c[0] * k, c[1] * k, c[2] * k, alpha], at: `.${[...(b || p).classList].slice(0, 3).join('.')}`, ...box });
    }
  }
  return out;
}

/** Снимок без слов, числа по каждому слову. @param {import('playwright').Page} page */
export async function readWords(page) {
  const list = await page.evaluate(words);
  const hide = await page.addStyleTag({ content: '*, *::before, *::after { -webkit-text-fill-color: transparent !important; transition: none !important; animation-play-state: paused !important }' });
  const png = (await page.screenshot({ scale: 'css' })).toString('base64');
  await hide.evaluate((e) => /** @type {Element} */ (e).remove());
  return page.evaluate(async ({ png, list }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true }));
    g.drawImage(img, 0, 0);
    const lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lum = (/** @type {number[]} */ c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
    /** OKLab: тон и насыщенность так, как их видит глаз. @param {number[]} c */
    const lab = (c) => {
      const [r, gr, b] = c.map(lin), l = Math.cbrt(.4122 * r + .5363 * gr + .0815 * b), m = Math.cbrt(.2119 * r + .6807 * gr + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * gr + .63 * b);
      return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
    };
    return list.map((o) => {
      const d = g.getImageData(Math.round(o.x), Math.round(o.y), Math.max(1, Math.round(o.w)), Math.max(1, Math.round(o.h))).data, [r, gr, b, a] = o.ink;
      /** @type {number[]} */ const ks = [], mid = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) {
        const bg = [d[i], d[i + 1], d[i + 2]], ink = [r, gr, b].map((v, j) => v * a + bg[j] * (1 - a)), x = lum(ink), y = lum(bg);
        ks.push((Math.max(x, y) + .05) / (Math.min(x, y) + .05));
        bg.forEach((v, j) => { mid[j] += v / (d.length / 4); });
      }
      ks.sort((x, y) => x - y);
      const A = lab([r, gr, b]), B = lab(mid), hue = (/** @type {number[]} */ q) => Math.atan2(q[2], q[1]) * 180 / Math.PI, gap = Math.abs(hue(A) - hue(B)) % 360;
      return { ...o, bgHue: Math.round((hue(B) + 360) % 360), k: +ks[Math.floor(ks.length * .25)].toFixed(2), hue: Math.round(Math.min(gap, 360 - gap)), sat: [Math.hypot(A[1], A[2]), Math.hypot(B[1], B[2])].map((v) => +v.toFixed(3)), bg: mid.map(Math.round) };
    });
  }, { png, list });
}

/** Вещества, по которым смотрим живую плитку: светлое, насыщенное и тёмное. Края и просвет у всех веществ скина общие. */
const MATS = ['mage-armor', 'shield', 'haste'];
const W = 163, H = 51, PAD = 11;

/**
 * Плитка «Боя» в надетом скине. Цена хода: чем рама действия, бонусного и реакции отличается от обычной плитки и друг от друга.
 * Живая плитка: сколько камня видно сквозь вещество. Камень на миг делаем белым, потом чёрным: насколько изменилась
 * точка, настолько она прозрачна, и рисунок камня тут не мешает.
 * @param {import('playwright').Page} page лист открыт на «Бое», движение выключено
 */
export async function readTiles(page) {
  await page.evaluate(async ({ MATS, W, H, PAD }) => {
    const { pane } = await import(new URL('../../engine/ui/live/glass.js', location.href).href), from = /** @type {Element} */ (document.querySelector('.ft-field .ft-card')), box = document.createElement('div');
    box.id = 'look'; box.className = 'fight ft-new';
    box.style.cssText = `position:fixed;inset:0;z-index:99999;background:rgb(20,24,26);padding:${PAD}px;display:grid;grid-template-columns:${W}px ${W}px;gap:${PAD * 2}px;align-content:start;grid-auto-rows:${H}px`;
    const add = (/** @type {string} */ frame, mat = '') => {
      const c = /** @type {HTMLElement} */ (from.cloneNode(false));
      c.className = `ft-card${mat && ' is-lv'}`; c.style.cssText = `width:${W}px;height:${H}px;min-height:0;--pf:var(${frame})`;
      box.append(c);
      if (mat) pane(c, mat);
    };
    for (const f of ['', '-act', '-bon', '-rea']) add(`--p-card${f}`);
    for (const m of MATS) add('--p-card-act', m);
    /** @type {Element} */ (document.querySelector('.sheet')).append(box);
  }, { MATS, W, H, PAD });
  await page.waitForFunction(() => [...document.querySelectorAll('#look canvas')].every((c) => /** @type {any} */ (c).done));
  await page.waitForTimeout(300);
  const shot = async () => (await page.screenshot({ scale: 'css' })).toString('base64');
  const paint = (/** @type {string} */ c) => page.evaluate((c) => { for (const n of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#look .is-lv'))) n.style.setProperty('border-image', c && `linear-gradient(${c}, ${c}) 1 fill / 1px / 0`, 'important'); }, c);
  const plain = await shot();
  await paint('#fff'); const white = await shot();
  await paint('#000'); const black = await shot();
  await page.evaluate(() => document.getElementById('look')?.remove());
  return page.evaluate(async ({ plain, white, black, MATS, W, H, PAD }) => {
    const load = async (/** @type {string} */ b) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b}`;
      await img.decode();
      const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true }));
      g.drawImage(img, 0, 0);
      return (/** @type {number} */ i, /** @type {number} */ out = 0) => g.getImageData(PAD + (i % 2) * (W + PAD * 2) - out, PAD + (i >> 1) * (H + PAD * 2) - out, W + out * 2, H + out * 2).data;
    };
    const [p, w, b] = await Promise.all([plain, white, black].map(load));
    const lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lab = (/** @type {Uint8ClampedArray} */ d, /** @type {number} */ i) => {
      const r = lin(d[i]), g = lin(d[i + 1]), u = lin(d[i + 2]), l = Math.cbrt(.4122 * r + .5363 * g + .0815 * u), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * g + .63 * u);
      return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
    };
    /** Разница двух рам: светлота и цвет самой заметной десятой части точек, в сотых. @param {number} x @param {number} y */
    const gap = (x, y) => {
      const A = p(x, PAD - 1), B = p(y, PAD - 1), all = /** @type {{d: number, c: number}[]} */ ([]);
      for (let i = 0; i < A.length; i += 4) { const a = lab(A, i), c = lab(B, i), h = Math.hypot(a[1] - c[1], a[2] - c[2]); all.push({ d: Math.hypot(a[0] - c[0], h) * 100, c: h * 100 }); }
      const top = (/** @type {'d' | 'c'} */ k) => { const v = all.map((o) => o[k]).sort((m, n) => n - m).slice(0, Math.ceil(all.length / 10)); return +(v.reduce((m, n) => m + n, 0) / v.length).toFixed(1); };
      return { all: top('d'), color: top('c') };
    };
    const live = MATS.map((mat, k) => {
      const a = w(4 + k), c = b(4 + k), see = (/** @type {number} */ x, /** @type {number} */ y) => { const i = (y * W + x) * 4; return (a[i] + a[i + 1] + a[i + 2] - c[i] - c[i + 1] - c[i + 2]) / 765; };
      const mean = (/** @type {number} */ x0, /** @type {number} */ x1, /** @type {number} */ y0, /** @type {number} */ y1) => { let s = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s += see(x, y); return +(s / (x1 - x0) / (y1 - y0)).toFixed(2); };
      return { mat, mid: mean(40, W - 40, 16, H - 16), left: Array.from({ length: 30 }, (_, x) => mean(x, x + 1, 16, H - 16)), top: Array.from({ length: 24 }, (_, y) => mean(40, W - 40, y, y + 1)) };
    });
    return { act: gap(1, 0), bon: gap(2, 0), rea: gap(3, 0), actBon: gap(1, 2), actRea: gap(1, 3), bonRea: gap(2, 3), live };
  }, { plain, white, black, MATS, W, H, PAD });
}

/**
 * Состояния, которые игрок обязан различать, и ДВА СОСТОЯНИЯ СРАЗУ: [что, вкладка, деталь, что уже надето, что добавилось].
 * Новое состояние у детали — новая строка, и вместе с каждым, с которым оно может встретиться.
 * @type {[string, string, string, string, string][]}
 */
export const STATES = [
  ['вкладка «Бой» закрыта: мир или бой', 'char', '.tab[data-tab="fight"]', '', 'is-war'],
  ['вкладка «Бой» открыта: мир или бой', 'fight', '.tab[data-tab="fight"]', 'is-on', 'is-war'],
  ['идёт бой: вкладка закрыта или открыта', 'fight', '.tab[data-tab="fight"]', 'is-war', 'is-on'],
  ['вкладка закрыта или открыта', 'fight', '.tab[data-tab="bag"]', '', 'is-on'],
  ['«Состояния»: нет или есть', 'fight', '.foot-cond', '', 'has-on'],
  ['плитка «Боя»: готова или потрачена', 'fight', '.ft-field .ft-card', '', 'is-spent'],
  ['монета хода: есть или потрачена', 'fight', '.ft-gem', '', 'is-spent'],
  ['характеристика: обычная или выбрана', 'char', '.num-t.is-ab', '', 'is-on'],
  ['число: обычное или выбрано', 'char', '.num-t:not(.is-ab)', '', 'is-on'],
];

/** Насколько видна разница каждой пары. @param {import('playwright').Page} page @param {string} tab какая вкладка открыта */
export async function readStates(page, tab) {
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important }' });
  /** @type {Record<string, number>} */ const out = {};
  for (const [name, where, sel, base, more] of STATES) {
    if (where !== tab) continue;
    const box = await page.evaluate(({ sel, base, more }) => {
      const n = /** @type {HTMLElement | undefined} */ ([...document.querySelectorAll(sel)].find((e) => e.getClientRects().length));
      if (!n) return null;
      document.querySelector('[data-look]')?.removeAttribute('data-look');
      n.dataset.look = '1';
      n.dataset.was = n.className;
      n.classList.remove('is-on', 'is-war', 'has-on', 'is-spent');
      if (base) n.classList.add(base);
      const r = n.getBoundingClientRect();
      return { x: Math.max(0, r.x - 4), y: Math.max(0, r.y - 4), width: Math.min(innerWidth, r.right + 4) - Math.max(0, r.x - 4), height: Math.min(innerHeight, r.bottom + 4) - Math.max(0, r.y - 4), more };
    }, { sel, base, more });
    if (!box) { out[name] = -1; continue; }
    const { more: _, ...clip } = box, one = (await page.screenshot({ scale: 'css', clip })).toString('base64');
    await page.evaluate((c) => document.querySelector('[data-look]')?.classList.add(c), more);
    const two = (await page.screenshot({ scale: 'css', clip })).toString('base64');
    await page.evaluate(() => { const n = /** @type {HTMLElement} */ (document.querySelector('[data-look]')); n.className = n.dataset.was || ''; n.removeAttribute('data-look'); });
    out[name] = await page.evaluate(async ([a, b]) => {
      const load = async (/** @type {string} */ s) => {
        const img = new Image();
        img.src = `data:image/png;base64,${s}`;
        await img.decode();
        const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d'));
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, img.width, img.height).data;
      };
      const [A, B] = [await load(a), await load(b)], lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      const lab = (/** @type {Uint8ClampedArray} */ d, /** @type {number} */ i) => {
        const r = lin(d[i]), g = lin(d[i + 1]), u = lin(d[i + 2]), l = Math.cbrt(.4122 * r + .5363 * g + .0815 * u), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * g + .63 * u);
        return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
      };
      const all = [];
      for (let i = 0; i < A.length; i += 4) { const x = lab(A, i), y = lab(B, i); all.push(Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100); }
      all.sort((x, y) => y - x);
      const top = all.slice(0, Math.ceil(all.length / 5));
      return +(top.reduce((x, y) => x + y, 0) / top.length).toFixed(1);
    }, [one, two]);
  }
  return out;
}

/**
 * Полоска здоровья сидит в окантовке: между фоном листа и красным со всех сторон есть кромка, непохожая ни на то, ни на другое.
 * Отвечает, насколько кромка видна сверху, снизу и слева (справа сердце). 
 * @param {import('playwright').Page} page снимок страницы втрое крупнее обычного
 */
export async function readBar(page) {
  const box = await page.evaluate(() => {
    const top = /** @type {HTMLElement} */ (document.querySelector('.hero-top')), n = /** @type {HTMLElement} */ (top.querySelector('.hp-bar'));
    for (const t of /** @type {NodeListOf<HTMLElement>} */ (top.querySelectorAll('*'))) { t.style.setProperty('color', 'transparent', 'important'); t.style.setProperty('text-shadow', 'none', 'important'); }
    const r = n.getBoundingClientRect();
    const f = /** @type {HTMLElement} */ (n.querySelector('.hp-fill')).getBoundingClientRect();
    return { clip: { x: r.x - 9, y: r.y - 9, width: 120, height: r.height + 18 }, room: [f.y - r.y, r.bottom - f.bottom, f.x - r.x] };
  });
  const png = (await page.screenshot({ clip: box.clip })).toString('base64');
  return page.evaluate(async ({ png, room }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const { width: W, height: H } = img, g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d'));
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, k = Math.round(W / 120), lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lab = (/** @type {number} */ x, /** @type {number} */ y) => {
      const i = (y * W + x) * 4, r = lin(d[i]), g = lin(d[i + 1]), u = lin(d[i + 2]), l = Math.cbrt(.4122 * r + .5363 * g + .0815 * u), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * g + .63 * u);
      return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
    };
    /** Средний цвет черты вдоль края. @param {(j: number) => [number, number]} at @param {number} from @param {number} to */
    const line = (at, from, to) => { const s = [0, 0, 0]; for (let j = from; j < to; j++) { const c = lab(...at(j)); for (const q of [0, 1, 2]) s[q] += c[q] / (to - from); } return s; };
    const far = (/** @type {number[]} */ a, /** @type {number[]} */ b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;
    /** @param {(i: number, j: number) => [number, number]} at @param {number} from @param {number} to */
    const side = (at, from, to) => {
      const L = Array.from({ length: 18 * k }, (_, i) => line((j) => at(i, j), from, to)), out = L[k], red = L[L.length - 1], v = L.map((c) => Math.min(far(c, out), far(c, red)));
      // кромка не тоньше одной точки экрана: иначе за неё сойдёт размытый стык красного с фоном
      return +Math.max(...v.slice(0, 1 - k).map((_, i) => Math.min(...v.slice(i, i + k)))).toFixed(1);
    };
    /** Красное доходит до самого края — места для кромки нет. */ const at = (/** @type {number} */ i, /** @type {number} */ v) => room[i] < 1.5 ? 0 : v;
    return { сверху: at(0, side((i, j) => [j, i], 30 * k, W)), снизу: at(1, side((i, j) => [j, H - 1 - i], 30 * k, W)), слева: at(2, side((i, j) => [i, j], 15 * k, H - 15 * k)) };
  }, { png, room: box.room });
}

/**
 * Легко ли глазу (Алексей 2027-01-02: «глаз взрывается… всем одинаковым», «взаимодействие фона и интерфейса тяжёлое»).
 * Смотрит «Бой» без слов: из чего сделаны плитка, кнопка и полоса «Действует», насколько они отличаются друг от друга и от страницы,
 * и насколько пёстрая сама страница под плитками. Всё в сотых OKLab.
 * @param {import('playwright').Page} page лист открыт на «Бое», движение выключено
 */
export async function readCalm(page) {
  const box = await page.evaluate(() => {
    /** @param {string} s */
    const at = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
    return { tile: at('.ft-field .ft-card:not(.is-lv, .is-free, .is-on, .is-bad)'), button: at('.foot-b.foot-cond'), now: at('.ft-now'), pane: at('.sheet-pane') };
  });
  const shot = async (/** @type {string} */ css) => { const t = await page.addStyleTag({ content: css }), s = (await page.screenshot({ scale: 'css' })).toString('base64'); await t.evaluate((e) => /** @type {Element} */ (e).remove()); return s; };
  const full = await shot('*, *::before, *::after { -webkit-text-fill-color: transparent !important; transition: none !important; animation: none !important } .sheet svg, .sheet i, .sheet img { visibility: hidden !important }');
  const bare = await shot('.sheet-pane *, .hero-top, .hero-top *, .tabbar, .tabbar * { visibility: hidden !important }');
  return page.evaluate(async ({ full, bare, box }) => {
    const load = async (/** @type {string} */ b) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b}`;
      await img.decode();
      const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d'));
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data, lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      return (/** @type {number} */ x, /** @type {number} */ y) => {
        const i = (Math.round(y) * img.width + Math.round(x)) * 4, r = lin(d[i]), gr = lin(d[i + 1]), u = lin(d[i + 2]), l = Math.cbrt(.4122 * r + .5363 * gr + .0815 * u), m = Math.cbrt(.2119 * r + .6807 * gr + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * gr + .63 * u);
        return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s].map((v) => v * 100);
      };
    };
    const A = await load(full), B = await load(bare);
    /** Средняя краска и пестрота (разброс светлоты) прямоугольника. @param {typeof A} q @param {number[]} r @param {number} ix @param {number} iy */
    const look = (q, [x, y, w, h], ix, iy) => {
      const all = []; for (let j = y + h * iy; j < y + h * (1 - iy); j += 1) for (let i = x + w * ix; i < x + w * (1 - ix); i += 2) all.push(q(i, j));
      const mid = [0, 1, 2].map((k) => all.reduce((s, c) => s + c[k], 0) / all.length);
      return { mid, mix: Math.sqrt(all.reduce((s, c) => s + (c[0] - mid[0]) ** 2, 0) / all.length) };
    };
    const far = (/** @type {number[]} */ a, /** @type {number[]} */ b) => +Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(1);
    const tile = look(A, box.tile[0], .3, .3), button = look(A, box.button[0], .25, .3), now = look(A, box.now[0], .3, .3), page = look(B, box.pane[0], .05, .02);
    // край плиток: самая светлая десятая часть точек рамы, средняя по всем плиткам
    const rims = box.tile.map(([x, y, w, h]) => { const v = []; for (let i = x; i < x + w; i += 2) for (const j of [0, 1, 2, 3, 4, 5]) { v.push(A(i, y + j)[0]); v.push(A(i, y + h - 1 - j)[0]); } v.sort((a, b) => b - a); return v.slice(0, v.length / 10).reduce((s, c) => s + c, 0) / Math.floor(v.length / 10); });
    return { tileButton: far(tile.mid, button.mid), tilePage: far(tile.mid, page.mid), tileNow: far(tile.mid, now.mid), pageMix: +page.mix.toFixed(1), tileMix: +tile.mix.toFixed(1), glare: +(rims.reduce((s, c) => s + c, 0) / rims.length - tile.mid[0]).toFixed(1) };
  }, { full, bare, box });
}
