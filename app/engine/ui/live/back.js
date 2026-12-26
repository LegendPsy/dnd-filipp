// «ОТМЕНИТЬ» ПОКАЗЫВАЕТ, ЧТО ВЕРНУЛОСЬ. Алексей 2026-12-26: «на старом листе Филиппа и Арадии… было понятно, какие
// конкретно места вернулись в прежнее состояние… сейчас эта линия проходит по всему экрану, ты не успеваешь понять, что
// конкретно он вернул… какой-то синтез и того, и другого». Стрелка часов осталась, искры и счёт чисел назад — со старых листов.
//
// СЦЕНАРИЙ (причина, носитель, контакт, материал, последствие, возврат)
//  Стрелка кнопки чуть заводится вперёд и раскручивается назад; от неё, как от оси часов, по листу идёт длинная стрелка.
//  Где менять нечего, она проходит быстро. Изменённое место ей мешает: она в него упирается и тащит за собой, а золотые
//  крошки, что разлетелись отсюда, слетаются обратно к его краю. Стрелка продавила — место срывается и встаёт прежним:
//  плитка качнулась, число отщёлкивает назад, соседи вздрогнули. Крошки легли по краю горячим ободком; он сматывается
//  против часовой стрелки и остывает, когда стрелка уже ушла: по ободкам и видно, что вернулось.
//  Чего до шага не было, то стрелка срывает с листа, и кнопка втягивает его обратно в себя; соседи съезжаются на его место.
//  Облик или почти весь лист другой — ободков нет: стрелка стирает прежний лист, за ней лежит нынешний.
//  Вернулось то, чего на этой вкладке не видно (вещь в сумку), — крошки слетаются к знаку той вкладки.
//
// Изменённое ищется сравнением прежнего листа с новым, деталь с деталью: новой плитке или числу ничего вписывать не надо.

import { stage, clamp, part, mix, inn, out, both, rnd, shove, press, warm, seen, TILES } from './kit.js';
import { shot, place } from './shot.js';

/** @typedef {import('./kit.js').Spot} Spot */
/** @typedef {{n: HTMLElement | null, was: Spot | null, now: Spot | null, r: number, ring: Spot | null, nums: {t: Text, o: string, z: string}[], bits: Element[], at: number, a: number, hit: boolean, show: () => void}} Place изменённое место: n — деталь листа (нет — её до шага не было), was и now — где стояла и где стоит, ring — где лечь ободку, at — миг, когда стрелка её сорвёт */

/** Не сравнивать: сама кнопка, строка «Отменено» (на её месте стояло «Ничего не действует»), служебное. */
const SKIP = '.ft-undo, .ft-round, .ft-now.is-empty, .live-old, .live-fx';
/** Вид детали без размеров и служебных меток. @param {Element} n */
const faceOf = (n) => n.outerHTML.replace(/ (style|aria-[a-z]+|data-(fit|mk))="[^"]*"/g, '').replace(/(id="|#)[a-z]+\d+/g, '');
/** Классы без тех, что ставит подбор места. @param {Element} n */
const lookOf = (n) => (n.getAttribute('class') || '').split(/\s+/).filter((c) => c && !/^is-(tight|roomy|fit|long|two|sm|xs|press)/.test(c)).sort().join(' ');
/** @param {Element} n */
const wordsOf = (n) => [...n.childNodes].filter((x) => x.nodeType === 3 && x.nodeValue?.trim());

/** Дети по именам: чья плитка, а без имени — который по счёту такой. @param {Element} n @returns {Map<string, Element>} */
function kids(n) {
  /** @type {Record<string, number>} */
  const nth = {};
  const m = new Map();
  for (const c of n.children) {
    if (c.matches(SKIP)) continue;
    const d = /** @type {HTMLElement} */ (c).dataset || {}, base = `${c.tagName}|${c.classList[0] || ''}|${d.k || d.act || d.spell || d.atk || d.item || d.basic || d.lvl || d.res || d.field || ''}`;
    nth[base] = (nth[base] ?? -1) + 1;
    m.set(`${base}|${nth[base]}`, c);
  }
  return m;
}

/**
 * Чем лист «после» отличается от листа «до». Идёт вглубь, пока отличие не станет самой мелкой деталью.
 * @param {Element} a прежний @param {Element} b новый @param {{both: [Element, Element][], born: Element[], gone: Element[]}} [o]
 */
export function differ(a, b, o = { both: [], born: [], gone: [] }) {
  if (a === b || faceOf(a) === faceOf(b)) return o;
  if (b.tagName === 'svg' || lookOf(a) !== lookOf(b) || wordsOf(a).map((x) => x.nodeValue).join('|') !== wordsOf(b).map((x) => x.nodeValue).join('|')) o.both.push([a, b]);
  if (b.tagName === 'svg') return o;
  const A = kids(a), B = kids(b);
  for (const [k, n] of B) { const w = A.get(k); if (w) differ(w, n, o); else o.born.push(n); }
  for (const [k, n] of A) if (!B.has(k)) o.gone.push(n);
  return o;
}

/**
 * Что просто переехало: сдвиг прежнего места от нового. Берётся самая крупная деталь, что едет целиком.
 * @param {Element} a @param {Element} b @param {(n: Element) => Spot | undefined} from @param {(n: Element) => Spot} to @param {number} [px] @param {number} [py] сдвиг родителя
 * @param {{n: Element, dx: number, dy: number, was: Spot}[]} [o]
 */
function moved(a, b, from, to, px = 0, py = 0, o = []) {
  const p = from(a), q = b.getClientRects().length ? to(b) : null;
  let x = px, y = py;
  if (p && q) {
    x = p.l - q.l; y = p.t - q.t;
    if (Math.abs(x - px) + Math.abs(y - py) > 1.5) o.push({ n: b, dx: x - px, dy: y - py, was: p }); else { x = px; y = py; }
    if (faceOf(a) === faceOf(b) && Math.abs(p.h - q.h) < 1 && Math.abs(p.w - q.w) < 1) return o;
  }
  if (b.tagName === 'svg') return o;
  const A = kids(a);
  for (const [k, n] of kids(b)) { const w = A.get(k); if (w) moved(w, n, from, to, x, y, o); }
  return o;
}

const same = (/** @type {any} */ x, /** @type {any} */ y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
/** Вкладка, на которой лежит вернувшееся, если на открытой его не видно. @param {any} a @param {any} b @param {string} tab @param {boolean} none на открытой не видно ничего */
function elsewhere(a, b, tab, none) {
  if (!same(a.bag, b.bag) && !['bag', 'gear'].includes(tab)) return 'bag';
  if (!none) return '';
  if (!same(a.state?.sum, b.state?.sum) && tab !== 'summon') return 'summon';
  if (!same(a.state, b.state) && tab !== 'fight') return 'fight';
  if (!same(a.build, b.build) && tab !== 'char') return 'char';
  return '';
}

/** Число между прежним и новым: меняются только цифры. @param {string} o @param {string} z @param {number} q */
function roll(o, z, q) {
  const N = /\d+/g, a = o.match(N), b = z.match(N);
  if (!a || !b || a.length !== b.length || o.replace(N, '#') !== z.replace(N, '#')) return q > 0 ? z : o;
  let i = 0;
  return o.replace(N, () => { const v = Math.round(mix(+a[i], +b[i], q)); i++; return String(v); });
}

/** Место, что накрывает оба: сердце хитов выступает над своей плиткой. @param {Spot} a @param {Spot} b @returns {Spot} */
function hull(a, b) {
  const l = Math.min(a.l, b.l), t = Math.min(a.t, b.t), w = Math.max(a.l + a.w, b.l + b.w) - l, h = Math.max(a.t + a.h, b.t + b.h) - t;
  return { l, t, w, h, x: a.x, y: a.y };
}

/** Скруглённый край от верхней середины ПРОТИВ часовой стрелки. @param {CanvasRenderingContext2D} g @param {Spot} p @param {number} r0 */
function rim(g, p, r0) {
  const d = 1.5, l = p.l - d, t = p.t - d, w = p.w + d * 2, h = p.h + d * 2, r = Math.min(r0 + d, w / 2, h / 2);
  g.beginPath(); g.moveTo(l + w / 2, t);
  g.arcTo(l, t, l, t + h, r); g.arcTo(l, t + h, l + w, t + h, r); g.arcTo(l + w, t + h, l + w, t, r); g.arcTo(l + w, t, l, t, r);
  g.closePath();
  return 2 * (w + h) - (8 - 2 * Math.PI) * r;
}
/** Точка на краю. @param {Spot} p */
function edge(p) {
  const s = rnd(0, 2 * (p.w + p.h));
  if (s < p.w) return { x: p.l + s, y: p.t };
  if (s < p.w * 2) return { x: p.l + s - p.w, y: p.t + p.h };
  return { x: s < p.w * 2 + p.h ? p.l : p.l + p.w, y: p.t + (s - p.w * 2) % p.h };
}

const WIND = 130, A0 = 1.75, A1 = -1.75, SWEEP = 420, GRIP = 130, COUNT = 300, COOL = 950, MANY = 16;

/** Ход стрелки: миг для каждого угла. Пустое проходит быстро, в изменённое упирается. @param {number[]} stops углы @returns {{at: (a: number) => number, angle: (t: number) => number, end: number}} */
function course(stops) {
  const near = [...stops].sort((x, y) => y - x).filter((a, i, l) => !i || l[i - 1] - a > .1);
  const N = 240, W = .07, grip = GRIP * Math.min(1, 4 / (near.length || 1)), T = [WIND];
  for (let i = 1; i <= N; i++) {
    const q = (i - .5) / N, a = mix(A0, A1, q);
    let cost = SWEEP * (.8 + 1.4 * Math.exp(-((q / .08) ** 2)) + 1.4 * Math.exp(-(((1 - q) / .08) ** 2)));
    // упирается перед местом, а не после: сорвалось — и стрелка снова летит
    for (const s of near) if (a >= s) cost += grip * (A0 - A1) / (W * .886) * Math.exp(-(((a - s) / W) ** 2));
    T.push(T[i - 1] + cost / N);
  }
  const angle = (/** @type {number} */ t) => {
    if (t <= WIND) return A0;
    let i = 1;
    while (i < N && T[i] < t) i++;
    return mix(A0, A1, clamp((i - 1 + part(t, T[i - 1], T[i])) / N));
  };
  return { angle, at: (a) => { const f = clamp((A0 - a) / (A0 - A1)) * N, i = Math.min(N - 1, Math.floor(f)); return mix(T[i], T[i + 1], f - i); }, end: T[N] };
}

/** @type {import('./live.js').Effect} */
export const back = {
  id: 'ties.undo', undo: true, look: true,
  when: ({ a, b }) => a.tab === b.tab,
  pre: ({ app }) => {
    const pane = /** @type {HTMLElement | null} */ (app.querySelector('.sheet-pane')), s = pane && shot(pane);
    if (!pane || !s) return null;
    // прежние детали уйдут с листа, но не пропадут: запомнить, где стояли
    const o = app.getBoundingClientRect(), spots = new Map(), old = document.createElement('div');
    for (const n of pane.querySelectorAll('*:not(svg *)')) { const r = n.getBoundingClientRect(); if (r.width && r.height) spots.set(n, { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }); }
    return { s, spots, old, top: [...pane.children] };
  },
  post: ({ app, a: A, b: B }, _d, was) => {
    if (!was) return null;
    const { s, spots, old, top } = was, o = app.getBoundingClientRect(), c = /** @type {HTMLCanvasElement} */ (s.canvas), shape = (A.sheet.look?.key || '') !== (B.sheet.look?.key || '');
    if (!old.childNodes.length) old.append(...top.filter((/** @type {Element} */ n) => !n.isConnected));
    c.className = 'live-old';
    c.style.cssText = `left:${s.l - o.left}px;top:${s.t - o.top}px;width:${s.w}px;height:${s.h}px`;
    app.append(c);
    const off = () => c.remove();
    return { drop: off, go: () => {
      const pane = /** @type {HTMLElement} */ (app.querySelector('.sheet-pane'));
      const S = stage(app, { end: off }), g = S.g, p = place(app, s), btn = seen(app, '.ft-undo'), u = btn ? S.at(btn) : { x: 28, y: 88 };
      const far = Math.hypot(S.w, S.h) + 40, list = places();

      /** Изменённые места, готовые к приходу стрелки. */
      function places() {
        const d = differ(old, pane), big = p.w * p.h * .4;
        const inPane = (/** @type {Spot | null | undefined} */ r) => !!r && r.x > p.l && r.x < p.l + p.w && r.y > p.t && r.y < p.t + p.h && r.w * r.h < big;
        /** @type {Map<Element, Place>} */
        const by = new Map();
        /** Плитка, кнопка или строка, в которой это случилось. @param {Element} n @param {Element} [w] прежняя такая же */
        const take = (n, w) => {
          const own = /** @type {HTMLElement} */ (n.closest('.vit-ac') || n.closest(TILES) || n.closest('button, [role="button"]') || (n.closest('svg')?.parentElement) || n);
          let x = by.get(own);
          if (!x) {
            const now = own.getClientRects().length ? S.at(own) : null;
            if (!inPane(now)) return null;
            // хиты — сердце на полосе: ободок ложится по полосе, сердце он бы перечеркнул
            const rail = own.querySelector('.hp-bar') || own, seal = own.querySelector('.hp-seal'), ring = S.at(rail);
            if (seal && rail !== own) ring.w = S.at(seal).l + 5 - ring.l;
            by.set(own, x = { n: own, was: null, now, ring, r: parseFloat(getComputedStyle(rail).borderTopLeftRadius) || 8, nums: [], bits: [], at: 0, a: 0, hit: false, show: () => {} });
          }
          // прежняя плитка стояла столькими же шагами выше прежней детали
          if (w && !x.was) { let e = /** @type {Element | null} */ (w); for (let m = /** @type {Element | null} */ (n); m && m !== own; m = m.parentElement) e = e?.parentElement || null; const r = e && spots.get(e), h = e?.matches('.vit-hp') && spots.get(e.querySelector('.hp-seal')); if (inPane(r)) x.was = h ? hull(r, h) : r; }
          return x;
        };
        for (const [w, n] of d.both) {
          const x = take(n, w);
          if (!x) continue;
          const o1 = wordsOf(w), z1 = wordsOf(n);
          if (o1.length === 1 && z1.length === 1 && o1[0].nodeValue !== z1[0].nodeValue) x.nums.push({ t: /** @type {Text} */ (z1[0]), o: o1[0].nodeValue || '', z: z1[0].nodeValue || '' });
          if (n !== x.n) x.bits.push(n);
        }
        for (const n of d.born) { const x = take(n); if (x && n !== x.n) x.bits.push(n); }
        // внутри большого места уже есть своё, меньшее: показывать меньшее
        const all = [...by.values()].filter((x) => ![...by.keys()].some((n) => n !== x.n && x.n?.contains(n)));
        for (const n of d.gone) {
          const r = spots.get(n);
          // пропала деталь плитки, а сама плитка на месте: это её перемена
          if (inPane(r) && !n.parentElement?.closest(TILES) && r.w > 16 && r.h > 12) all.push({ n: null, was: r, now: null, ring: null, r: 10, nums: [], bits: [], at: 0, a: 0, hit: false, show: () => {} });
        }
        return all;
      }

      const tab = elsewhere(A.hero, B.hero, B.tab, !list.length), door = tab ? /** @type {HTMLElement | null} */ (app.querySelector(`.tabbar [data-tab="${tab}"]`)) : null;
      const whole = shape || list.length > MANY;
      for (const x of list) { const q = /** @type {Spot} */ (x.was || x.now); x.a = clamp(Math.atan2(q.y - u.y, q.x - u.x), A1 + .04, A0 - .04); }
      S.layer.dataset.back = [...(whole ? ['whole'] : list.map((x) => (x.n ? [...x.n.classList].join('.') : 'gone'))), ...(tab ? [`tab-${tab}`] : [])].join(' '); // что нашлось: по этому смотрят проверки
      const way = course(whole ? [] : list.map((x) => x.a));
      for (const x of list) x.at = way.at(x.a);
      const gate = door?.getClientRects().length ? { n: door, p: S.at(door), at: Math.max(way.at(clamp(Math.atan2(S.at(door).y - u.y, S.at(door).x - u.x), A1, A0)), 420), hit: false } : null;

      for (const x of list) {
        // прозрачное, а не спрятанное: нажатие посреди эффекта должно попасть в свою кнопку
        const veil = whole ? null : S.move(x.n, [{ opacity: 0 }, { opacity: 0 }], { duration: 9000 });
        x.show = () => veil?.cancel();
        for (const k of x.nums) { k.t.nodeValue = whole ? k.z : k.o; S.back(() => { k.t.nodeValue = k.z; }); }
      }

      // переехавшее ждёт на прежнем месте и съезжает на своё, когда стрелка прошла и место свободно
      const clear = Math.max(0, ...list.filter((x) => !x.n).map((x) => x.at));
      if (!whole) for (const m of moved(old, pane, (n) => spots.get(n), (n) => S.at(n))) {
        if (list.some((x) => x.n && (x.n === m.n || x.n.contains(m.n)))) continue;
        S.move(m.n, [{ transform: `translate(${m.dx.toFixed(1)}px, ${m.dy.toFixed(1)}px)` }, { transform: 'none' }], { duration: 260, delay: Math.max(clear, way.at(clamp(Math.atan2(m.was.y - u.y, m.was.x - u.x), A1, A0))) + 60, fill: 'backwards', easing: 'cubic-bezier(.3, .6, .3, 1)' });
      }

      /** Крошки, что слетаются обратно. @type {{x: number, y: number, a: number, d: number, sw: number, t0: number, t1: number, r: number}[]} */
      const home = [];
      const call = (/** @type {Spot} */ q, /** @type {number} */ at, /** @type {number} */ n) => { for (let i = 0; i < n; i++) { const e = edge(q), t1 = at + rnd(-50, 40); home.push({ ...e, a: Math.atan2(e.y - q.y, e.x - q.x) + rnd(-.7, .7), d: rnd(40, 130), sw: rnd(.5, 1.2), t0: Math.max(0, t1 - rnd(210, 400)), t1, r: .6 + Math.random() ** 2 * 1.3 }); } };
      if (!whole) for (const x of list) if (x.ring) call(x.ring, x.at, Math.round(clamp((x.ring.w + x.ring.h) / 9, 4, 70 / list.length + 4)));
      if (gate) call(gate.p, gate.at, 18);

      const spin = btn?.querySelector('svg');
      S.move(spin, [{ transform: 'rotate(0)' }, { transform: 'rotate(34deg)', offset: WIND / way.end, easing: 'cubic-bezier(.3, .1, .3, 1)' }, { transform: 'rotate(-374deg)', offset: .92 }, { transform: 'rotate(-360deg)' }], { duration: way.end, easing: 'ease-out' });

      /** Прежний вид места, со снимка. @param {Spot} q @param {number} r @param {number} [dx] @param {number} [dy] */
      const cut = (q, r, dx = 0, dy = 0) => { const k = c.width / p.w; g.save(); g.beginPath(); g.roundRect(q.l + dx - .5, q.t + dy - .5, q.w + 1, q.h + 1, r); g.clip(); g.drawImage(c, (q.l - p.l - 1) * k, (q.t - p.t - 1) * k, (q.w + 2) * k, (q.h + 2) * k, q.l - 1 + dx, q.t - 1 + dy, q.w + 2, q.h + 2); g.restore(); };
      /** Куда стрелка тащит: против часовой. @param {Place} x @param {number} f */
      const tug = (x, f) => [Math.sin(x.a) * f, -Math.cos(x.a) * f];

      /** @param {Place} x */
      const snap = (x) => {
        x.hit = true;
        x.show();
        if (!x.n || !x.now) return;
        const [dx, dy] = tug(x, 6);
        if (whole) { press(S, x.n, .4); return; }
        S.move(x.n, x.was
          ? [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${-dx * .5}px, ${-dy * .5}px)`, offset: .34 }, { transform: `translate(${dx * .18}px, ${dy * .18}px)`, offset: .66 }, { transform: 'none' }]
          : [{ transform: 'scale(1.16)', opacity: 0 }, { transform: 'scale(.96)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' });
        // сердце хитов от общего накала белеет целиком: оно вместо этого стукает
        const seal = x.n.querySelector('.hp-seal');
        if (seal) S.move(seal, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .3 }, { transform: 'scale(.96)', offset: .65 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); else warm(S, x.n);
        for (const b of x.bits.slice(0, 8)) if (b.isConnected) S.move(b, [{ transform: 'scale(1.5)' }, { transform: 'scale(.92)', offset: .5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
        shove(S, x.now, { push: 4, far: 70, ms: 240, skip: (n) => list.some((y) => y.n && (y.n === n || y.n.contains(n) || n.contains(y.n))) });
      };

      const last = Math.max(way.end, ...(whole ? [] : list.map((x) => x.at + (x.n ? COOL : 340))), gate ? gate.at + COOL : 0);
      let first = true;
      S.run((t) => {
        // снимок листа уходит вместе с первым кадром сцены, иначе на миг видны пустые места
        if (first) { first = false; off(); }
        const a = way.angle(t);
        for (const x of list) if (!x.hit && t >= x.at) snap(x);
        if (gate && !gate.hit && t >= gate.at) { gate.hit = true; press(S, gate.n, .8); warm(S, gate.n); }

        // почти всё другое: где стрелка ещё не прошла, лежит то, что отменяют
        if (whole && t < way.end) {
          g.save(); g.beginPath(); g.moveTo(u.x, u.y); g.arc(u.x, u.y, far, A1 - .2, a); g.closePath(); g.clip();
          g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 18); g.clip();
          g.drawImage(c, p.l, p.t, p.w, p.h);
          g.restore();
        }
        if (!whole) for (const x of list) {
          if (!x.was) continue;
          if (!x.hit) { const [dx, dy] = tug(x, 6 * inn(part(t, x.at - GRIP, x.at))); cut(x.was, x.n?.matches('.vit-hp') ? 0 : x.r, dx, dy); } else if (!x.n) {
            // сорвано со своего места: кнопка втягивает его обратно
            const q = inn(part(t, x.at, x.at + 320), 1.8);
            if (q < 1) { const m = 1 - q * .92, X = mix(x.was.x, u.x, q), Y = mix(x.was.y, u.y, q) - Math.sin(q * Math.PI) * 22; g.save(); g.translate(X, Y); g.rotate(-q * .9); g.scale(m, m); g.translate(-x.was.x, -x.was.y); g.globalAlpha = 1 - inn(q, 6); cut(x.was, x.r); g.restore(); }
          }
        }

        if (!whole) for (const x of list) if (x.hit) for (const k of x.nums) { const q = part(t, x.at + 40, x.at + 40 + COUNT), v = q >= 1 ? k.z : roll(k.o, k.z, out(q, 1.6)); if (k.t.nodeValue !== v) k.t.nodeValue = v; }

        // сама стрелка
        if (t > WIND && t < way.end) {
          const f = clamp(Math.min(t - WIND, way.end - t) / 70);
          g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 18); g.clip(); g.translate(u.x, u.y); g.rotate(a);
          for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * .022); g.fillStyle = `rgba(246, 220, 163, ${(.15 * (1 - i / 9) * f).toFixed(3)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(far, 0); g.lineTo(far * Math.cos(.03), far * Math.sin(.03)); g.fill(); g.restore(); }
          g.strokeStyle = '#f6dca3'; g.lineWidth = 2; g.globalAlpha = f; g.beginPath(); g.moveTo(16, 0); g.lineTo(far, 0); g.stroke();
          g.restore();
        }

        // ободок: лёг от крошек, сматывается назад и остывает
        const hoop = (/** @type {Spot} */ q, /** @type {number} */ r, /** @type {number} */ at) => {
          const e = t - at;
          if (e < 0 || e > COOL) return;
          g.save();
          const L = rim(g, q, r), left = 1 - both(part(e, 260, COOL)), hot = 1 - part(e, 0, 420);
          g.lineCap = 'round'; g.setLineDash([Math.max(.1, L * left), L * 2]);
          g.globalAlpha = 1 - part(e, COOL - 120, COOL);
          g.strokeStyle = 'rgba(18, 13, 21, .55)'; g.lineWidth = 5; g.stroke();
          g.strokeStyle = hot > .6 ? '#fff8e4' : hot > 0 ? '#f6d391' : '#d9a352'; g.lineWidth = mix(2.2, 3.2, hot); g.stroke();
          g.restore();
        };
        for (const x of list) if (x.ring && !whole) hoop(x.ring, x.r, x.at);
        if (gate) hoop(gate.p, 12, gate.at);

        g.lineCap = 'round';
        for (const h of home) {
          if (t < h.t0 || t > h.t1) continue;
          const at = (/** @type {number} */ q) => { const k = 1 - inn(q, 1.7), f = h.a + h.sw * k; return [h.x + Math.cos(f) * h.d * k, h.y + Math.sin(f) * h.d * k]; };
          const q = part(t, h.t0, h.t1), [x, y] = at(q), [x2, y2] = at(Math.max(0, q - .07));
          g.globalAlpha = clamp(q * 5); g.strokeStyle = q > .7 ? '#fff8e4' : q > .35 ? '#f6d391' : '#c98f3e'; g.lineWidth = h.r * 2;
          g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke();
        }
        g.globalAlpha = 1;
        return t < last;
      });
    } };
  },
};
