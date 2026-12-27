// «ОТМЕНИТЬ» ПОКАЗЫВАЕТ, ЧТО ВЕРНУЛОСЬ. Алексей 2026-12-26: «на старом листе Филиппа и Арадии… было понятно, какие
// конкретно места вернулись в прежнее состояние»; про длинную стрелку через весь лист: «надо сделать просто без этой
// стирающей линии, да и все. Какое-то оно неприятное ощущение вызывает». По листу ничего не едет, отзываются только места.
//
// СЦЕНАРИЙ (причина, носитель, контакт, материал, последствие, возврат)
//  Стрелка на кнопке чуть заводится вперёд и раскручивается назад: она тянет сделанное к себе. Изменённое место подаётся
//  к кнопке и упирается, а золотые крошки, что разлетелись отсюда, слетаются обратно к его краю. Крошки сели — место
//  срывается и встаёт прежним: плитка качнулась, число отщёлкивает назад, соседи вздрогнули. По краю остаётся горячий
//  ободок; он стоит целым, пока глаз его найдёт, и остывает: по ободкам и видно, что вернулось.
//  Мест несколько — отзываются почти разом, ближние к кнопке чуть раньше.
//  Чего до шага не было, то кнопка срывает с листа и втягивает обратно в себя; соседи съезжаются на его место.
//  Вернулось то, чего на этой вкладке не видно (вещь в сумку), — крошки слетаются к знаку той вкладки.
//  Тело зверя — другая сторона листа: он переворачивается обратно сам (turn-over.js), здесь этого нет. Облик своего тела
//  (звёзды, дракон) меняет несколько мест на том же листе — показываются места.
//
// Изменённое ищется сравнением прежнего листа с новым, деталь с деталью: новой плитке или числу ничего вписывать не надо.

import { stage, clamp, part, mix, inn, out, rnd, shove, press, warm, seen, TILES } from './kit.js';
import { shot, place } from './shot.js';
import { still } from './glass.js';

/** @typedef {import('./kit.js').Spot} Spot */
/** @typedef {{n: HTMLElement | null, was: Spot | null, now: Spot | null, r: number, ring: Spot | null, nums: {t: Text, o: string, z: string}[], bits: Element[], at: number, hit: boolean, show: () => void}} Place изменённое место: n — деталь листа (нет — её до шага не было), was и now — где стояла и где стоит, ring — где лечь ободку, at — миг, когда она сорвётся */

/** Не сравнивать: сама кнопка, «Ничего не действует», служебное. */
const SKIP = '.ft-undo, .ft-now.is-empty, .live-old, .live-fx';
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

/** Чужое тело вместо своего. @param {any} s */
const alien = (s) => (s.sheet.look?.own ? '' : s.sheet.look?.key || '');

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

/** Точка на краю. @param {Spot} p */
function edge(p) {
  const s = rnd(0, 2 * (p.w + p.h));
  if (s < p.w) return { x: p.l + s, y: p.t };
  if (s < p.w * 2) return { x: p.l + s - p.w, y: p.t + p.h };
  return { x: s < p.w * 2 + p.h ? p.l : p.l + p.w, y: p.t + (s - p.w * 2) % p.h };
}

/** Первое место срывается через START, последнее не позже чем ещё через SPREAD; ободок цел HOLD и гаснет к COOL. */
const START = 340, SPREAD = 260, GRIP = 170, COUNT = 300, HOLD = 520, COOL = 1050, SPIN = 620;

/** @type {import('./live.js').Effect} */
export const back = {
  id: 'ties.undo', undo: true, look: true,
  // here: отменили в самом окне и видят всё там же (обмен монет): окно не закрываем
  when: ({ a, b, cmds }) => !cmds.some((/** @type {any} */ c) => c.here) && a.tab === b.tab && alien(a) === alien(b),
  pre: ({ app }) => {
    const pane = /** @type {HTMLElement | null} */ (app.querySelector('.sheet-pane')), s = pane && shot(pane);
    if (!pane || !s) return null;
    // прежние детали уйдут с листа, но не пропадут: запомнить, где стояли
    const o = app.getBoundingClientRect(), spots = new Map(), old = document.createElement('div');
    for (const n of pane.querySelectorAll('*:not(svg *)')) { const r = n.getBoundingClientRect(); if (r.width && r.height) spots.set(n, { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }); }
    // пока сцена не началась, поверх нового лежит слепок прежнего листа: на снимке значки проступают кадром позже, и лист мигал бы
    const skin = /** @type {HTMLElement} */ (pane.cloneNode(true)), rolled = [...pane.querySelectorAll('*')].map((e, i) => [i, e.scrollTop, e.scrollLeft]).filter((x) => x[1] || x[2]);
    still(pane, skin);
    skin.classList.add('is-old-side', 'live-old');
    skin.inert = true;
    skin.setAttribute('aria-hidden', 'true');
    return { s, spots, old, skin, rolled, top: [...pane.children] };
  },
  post: ({ app, a: A, b: B }, _d, was) => {
    if (!was) return null;
    const { s, spots, old, top, skin, rolled } = was, o = app.getBoundingClientRect(), c = /** @type {HTMLCanvasElement} */ (s.canvas);
    if (!old.childNodes.length) old.append(...top.filter((/** @type {Element} */ n) => !n.isConnected));
    app.querySelector('.sheet-pane')?.after(skin);
    const inside = skin.querySelectorAll('*'), off = () => skin.remove();
    for (const [i, y, x] of rolled) { inside[i].scrollTop = y; inside[i].scrollLeft = x; }
    // в слепке движения начались бы заново (монета хода крутнулась бы ещё раз): сразу к концу
    for (const m of skin.getAnimations({ subtree: true })) if (Number.isFinite(m.effect?.getComputedTiming().endTime)) m.finish();
    return { drop: off, go: () => {
      const pane = /** @type {HTMLElement} */ (app.querySelector('.sheet-pane'));
      const S = stage(app, { end: off }), g = S.g, p = place(app, s), btn = seen(app, '.ft-undo'), u = btn ? S.at(btn) : { x: 28, y: 88 };
      const list = places(), reach = (/** @type {Place} */ x) => { const q = /** @type {Spot} */ (x.was || x.now); return Math.hypot(q.x - u.x, q.y - u.y); };

      /** Изменённые места, готовые сорваться. */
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
            by.set(own, x = { n: own, was: null, now, ring, r: parseFloat(getComputedStyle(rail).borderTopLeftRadius) || 8, nums: [], bits: [], at: 0, hit: false, show: () => {} });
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
          if (inPane(r) && !n.parentElement?.closest(TILES) && r.w > 16 && r.h > 12) all.push({ n: null, was: r, now: null, ring: null, r: 10, nums: [], bits: [], at: 0, hit: false, show: () => {} });
        }
        return all;
      }

      const tab = elsewhere(A.hero, B.hero, B.tab, !list.length), door = tab ? /** @type {HTMLElement | null} */ (app.querySelector(`.tabbar [data-tab="${tab}"]`)) : null;
      S.layer.dataset.back = [...list.map((x) => (x.n ? [...x.n.classList].join('.') : 'gone')), ...(tab ? [`tab-${tab}`] : [])].join(' '); // что нашлось: по этому смотрят проверки
      list.sort((x, y) => reach(x) - reach(y)).forEach((x, i) => { x.at = START + i * Math.min(70, SPREAD / Math.max(1, list.length - 1)); });
      const gate = door?.getClientRects().length ? { n: door, p: S.at(door), at: Math.max(START, ...list.map((x) => x.at + 60)), hit: false } : null;

      for (const x of list) {
        // прозрачное, а не спрятанное: нажатие посреди эффекта должно попасть в свою кнопку
        const veil = S.move(x.n, [{ opacity: 0 }, { opacity: 0 }], { duration: 9000 });
        x.show = () => veil?.cancel();
        for (const k of x.nums) { k.t.nodeValue = k.o; S.back(() => { k.t.nodeValue = k.z; }); }
      }

      // переехавшее ждёт на прежнем месте и съезжает на своё, когда место освободилось
      const clear = Math.max(START, ...list.filter((x) => !x.n).map((x) => x.at));
      for (const m of moved(old, pane, (n) => spots.get(n), (n) => S.at(n))) {
        if (list.some((x) => x.n && (x.n === m.n || x.n.contains(m.n)))) continue;
        S.move(m.n, [{ transform: `translate(${m.dx.toFixed(1)}px, ${m.dy.toFixed(1)}px)` }, { transform: 'none' }], { duration: 260, delay: clear + 60, fill: 'backwards', easing: 'cubic-bezier(.3, .6, .3, 1)' });
      }

      /** Крошки, что слетаются обратно. @type {{x: number, y: number, a: number, d: number, sw: number, t0: number, t1: number, r: number}[]} */
      const home = [];
      const call = (/** @type {Spot} */ q, /** @type {number} */ at, /** @type {number} */ n) => { for (let i = 0; i < n; i++) { const e = edge(q), t1 = at + rnd(-50, 40); home.push({ ...e, a: Math.atan2(e.y - q.y, e.x - q.x) + rnd(-.7, .7), d: rnd(40, 130), sw: rnd(.5, 1.2), t0: Math.max(0, t1 - rnd(210, 400)), t1, r: .6 + Math.random() ** 2 * 1.3 }); } };
      for (const x of list) if (x.ring) call(x.ring, x.at, Math.round(clamp((x.ring.w + x.ring.h) / 9, 4, 70 / list.length + 4)));
      if (gate) call(gate.p, gate.at, 18);

      const spin = btn?.querySelector('svg');
      S.move(spin, [{ transform: 'rotate(0)' }, { transform: 'rotate(34deg)', offset: .21, easing: 'cubic-bezier(.3, .1, .3, 1)' }, { transform: 'rotate(-374deg)', offset: .92 }, { transform: 'rotate(-360deg)' }], { duration: SPIN, easing: 'ease-out' });

      /** Прежний вид места, со снимка. @param {Spot} q @param {number} r @param {number} [dx] @param {number} [dy] */
      const cut = (q, r, dx = 0, dy = 0) => { const k = c.width / p.w; g.save(); g.beginPath(); g.roundRect(q.l + dx - .5, q.t + dy - .5, q.w + 1, q.h + 1, r); g.clip(); g.drawImage(c, (q.l - p.l - 1) * k, (q.t - p.t - 1) * k, (q.w + 2) * k, (q.h + 2) * k, q.l - 1 + dx, q.t - 1 + dy, q.w + 2, q.h + 2); g.restore(); };
      /** Куда тянет: к кнопке. @param {Place} x @param {number} f */
      const tug = (x, f) => { const q = /** @type {Spot} */ (x.was || x.now), d = reach(x) || 1; return [(u.x - q.x) / d * f, (u.y - q.y) / d * f]; };

      /** @param {Place} x */
      const snap = (x) => {
        x.hit = true;
        x.show();
        if (!x.n || !x.now) return;
        const [dx, dy] = tug(x, 6);
        S.move(x.n, x.was
          ? [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${-dx * .5}px, ${-dy * .5}px)`, offset: .34 }, { transform: `translate(${dx * .18}px, ${dy * .18}px)`, offset: .66 }, { transform: 'none' }]
          : [{ transform: 'scale(1.16)', opacity: 0 }, { transform: 'scale(.96)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' });
        // сердце хитов от общего накала белеет целиком: оно вместо этого стукает
        const seal = x.n.querySelector('.hp-seal');
        if (seal) S.move(seal, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .3 }, { transform: 'scale(.96)', offset: .65 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); else warm(S, x.n);
        for (const b of x.bits.slice(0, 8)) if (b.isConnected) S.move(b, [{ transform: 'scale(1.5)' }, { transform: 'scale(.92)', offset: .5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
        if (list.length < 9) shove(S, x.now, { push: 4, far: 70, ms: 240, skip: (n) => list.some((y) => y.n && (y.n === n || y.n.contains(n) || n.contains(y.n))) });
      };

      const last = Math.max(SPIN, ...list.map((x) => x.at + (x.n ? COOL : 340)), gate ? gate.at + COOL : 0);
      let first = true;
      S.run((t) => {
        // слепок листа уходит вместе с первым кадром сцены, иначе на миг видны пустые места
        if (first) { first = false; off(); }
        for (const x of list) if (!x.hit && t >= x.at) snap(x);
        if (gate && !gate.hit && t >= gate.at) { gate.hit = true; press(S, gate.n, .8); warm(S, gate.n); }

        for (const x of list) {
          if (!x.was) continue;
          if (!x.hit) { const [dx, dy] = tug(x, 6 * inn(part(t, x.at - GRIP, x.at))); cut(x.was, x.n?.matches('.vit-hp') ? 0 : x.r, dx, dy); } else if (!x.n) {
            // сорвано со своего места: кнопка втягивает его обратно
            const q = inn(part(t, x.at, x.at + 320), 1.8);
            if (q < 1) { const m = 1 - q * .92, X = mix(x.was.x, u.x, q), Y = mix(x.was.y, u.y, q) - Math.sin(q * Math.PI) * 22; g.save(); g.translate(X, Y); g.rotate(-q * .9); g.scale(m, m); g.translate(-x.was.x, -x.was.y); g.globalAlpha = 1 - inn(q, 6); cut(x.was, x.r); g.restore(); }
          }
        }

        for (const x of list) if (x.hit) for (const k of x.nums) { const q = part(t, x.at + 40, x.at + 40 + COUNT), v = q >= 1 ? k.z : roll(k.o, k.z, out(q, 1.6)); if (k.t.nodeValue !== v) k.t.nodeValue = v; }

        // ободок: лёг от крошек, стоит целым и остывает
        const hoop = (/** @type {Spot} */ q, /** @type {number} */ r, /** @type {number} */ at) => {
          const e = t - at;
          if (e < 0 || e > COOL) return;
          g.save(); g.beginPath(); g.roundRect(q.l - 1.5, q.t - 1.5, q.w + 3, q.h + 3, r + 1.5);
          const hot = 1 - part(e, 0, 420);
          g.globalAlpha = 1 - part(e, HOLD, COOL);
          g.strokeStyle = 'rgba(18, 13, 21, .55)'; g.lineWidth = 5; g.stroke();
          g.strokeStyle = hot > .6 ? '#fff8e4' : hot > 0 ? '#f6d391' : '#d9a352'; g.lineWidth = mix(2.2, 3.2, hot); g.stroke();
          g.restore();
        };
        for (const x of list) if (x.ring) hoop(x.ring, x.r, x.at);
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
