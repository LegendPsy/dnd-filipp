// ОСНОВА ЖИВЫХ ЭФФЕКТОВ ИНТЕРФЕЙСА: сцена поверх листа, часы, крошки, толчки. Сами эффекты — рядом, по файлу на событие.
//
// ЗАКОНЫ (скилл physical-truth-effects и слова Алексея 2026-12-24: «очень логичные… физически… это самые главные критерии»)
//  • Двигается сама вещь листа, а не картинка поверх: знак вылетает из своей кнопки и ложится на своё место.
//  • У события одна причина и одна точка удара; последний кадр равен листу, каким его рисует приложение.
//  • Нажатие пропускает остаток. «Меньше движения» в системе — эффекта нет, лист просто уже новый.
//  • Все времена идут от одного кадра (run), без setTimeout: так сцену можно остановить, пропустить и снять по кадрам.

import { el } from '../tabs/parts.js';
import { settle } from '../picks.js';
import { refit } from '../fit-words.js';
import { wholeWords } from '../place.js';
import { kick } from './glass.js';

export const can = () => typeof document.body.animate === 'function' && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
/** @param {number} x @param {number} [a] @param {number} [b] */
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Доля пути между a и b, от 0 до 1. @param {number} t @param {number} a @param {number} b */
export const part = (t, a, b) => clamp((t - a) / (b - a));
/** @param {number} a @param {number} b @param {number} q */
export const mix = (a, b, q) => a + (b - a) * q;
/** Разгон, торможение, то и другое. @param {number} q @param {number} [n] */
export const inn = (q, n = 2) => q ** n;
/** @param {number} q @param {number} [n] */
export const out = (q, n = 2) => 1 - (1 - q) ** n;
/** @param {number} q */
export const both = (q) => q * q * (3 - 2 * q);
/** Случайное между a и b. @param {number} a @param {number} b */
export const rnd = (a, b) => a + Math.random() * (b - a);

/** Место элемента на листе. @typedef {{x: number, y: number, l: number, t: number, w: number, h: number}} Spot */

/**
 * Ряд цветов остывания: доли жизни и цвет. @typedef {[number, string][]} Ramp
 */
/** @type {Record<string, Ramp>} */
export const RAMP = {
  gold: [[.2, '#fff8e4'], [.52, '#f6d391'], [.8, '#c98f3e'], [1, '#8f6430']],
  steel: [[.16, '#ffffff'], [.4, '#ffe9b8'], [.72, '#ffb45c'], [1, '#c8642c']],
  blood: [[.5, '#ff8a78'], [.8, '#d9574c'], [1, '#a5413c']],
  heal: [[.3, '#ffffff'], [.65, '#ffd9c8'], [1, '#e7a29a']],
  mana: [[.25, '#f2feff'], [.6, '#8fe9ff'], [1, '#3fa9d8']],
  ice: [[.3, '#ffffff'], [.7, '#cfe6ff'], [1, '#86aee0']],
  pink: [[.25, '#ffffff'], [.6, '#ff9bd8'], [1, '#c34f9a']],
  paper: [[1, '#cdbfa6']],
};
/** @param {Ramp} r @param {number} q */
const tint = (r, q) => (r.find(([to]) => q <= to) || r[r.length - 1])[1];

/**
 * @typedef {{x: number, y: number, vx: number, vy: number, r: number, t: number, life: number, ramp: Ramp, fall: number, drag: number, len: number, die?: (c: Crumb) => void}} Crumb
 */

/** Сцена, что идёт сейчас. @type {{end: () => void, back: (f: () => void) => void} | null} */
let cur = null;

/**
 * Сцена эффекта: слой с холстом поверх листа, свои часы и уборка за собой.
 * @param {HTMLElement} app лист (.sheet) @param {{bare?: boolean, steady?: boolean, end?: () => void}} [o] bare — без холста; steady — запинка останавливает часы сцены
 */
export function stage(app, o = {}) {
  cur?.end(); // сцена на листе одна: новое событие убирает недоигранное
  const box = app.getBoundingClientRect();
  const layer = el('div', 'live-fx');
  layer.setAttribute('aria-hidden', 'true');
  const k = Math.min(2, devicePixelRatio || 1);
  const cv = document.createElement('canvas');
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
  if (!o.bare) {
    cv.width = Math.round(box.width * k);
    cv.height = Math.round(box.height * k);
    layer.append(cv);
  }
  app.append(layer);

  let live = true;
  /** @type {(() => void)[]} */
  const undo = [];
  /** @type {{at: number, f: () => void}[]} */
  let later = [];
  /** @type {Crumb[]} */
  const crumbs = [];
  let now = 0;

  // нажатие пропускает остаток. От касания до самого нажатия лист менять нельзя: айфон тогда теряет нажатие
  const skip = () => { setTimeout(() => S.end(), 60); };
  const S = {
    app, layer, cv, g, k, w: box.width, h: box.height,
    get now() { return now; },
    get live() { return live; },
    crumbs,
    /** Место элемента. @param {Element} n @returns {Spot} */
    at(n) { const r = n.getBoundingClientRect(); return { l: r.left - box.left, t: r.top - box.top, w: r.width, h: r.height, x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }; },
    /** Что вернуть, когда сцена кончится (или её пропустят). @param {() => void} f */
    back(f) { undo.push(f); },
    /** Спрятать элемент до своего часа; вернётся сам. @param {Element | null | undefined} n @returns {() => void} показать сейчас */
    hide(n) {
      if (!n) return () => {};
      const st = /** @type {HTMLElement} */ (n).style, was = st.visibility;
      st.visibility = 'hidden';
      const show = () => { st.visibility = was; };
      undo.push(show);
      return show;
    },
    /** Движение элемента листа; сцена кончилась — снимается. @param {Element | null | undefined} n @param {Keyframe[]} kf @param {KeyframeAnimationOptions} op */
    move(n, kf, op) {
      if (!n) return null;
      const a = n.animate(kf, op);
      undo.push(() => a.cancel());
      return a;
    },
    /** Сделать один раз, когда часы сцены дойдут до ms. @param {number} ms @param {() => void} f */
    when(ms, f) { later.push({ at: ms, f }); },
    /** Крошка. @param {number} x @param {number} y @param {number} vx @param {number} vy @param {Partial<Crumb>} [p] */
    crumb(x, y, vx, vy, p = {}) {
      crumbs.push({ x, y, vx, vy, t: now, r: .5 + Math.random() ** 2.4 * 1.3, life: rnd(.32, .72), ramp: RAMP.gold, fall: 1100, drag: 1.6, len: .016, ...p });
    },
    /** Мягкий свет на листе. @param {number} x @param {number} y @param {number} r @param {number} a @param {string} [rgb] */
    light(x, y, r, a, rgb = '255, 222, 150') {
      if (a <= .004 || r <= 0) return;
      const l = g.createRadialGradient(x, y, 0, x, y, r);
      l.addColorStop(0, `rgba(${rgb}, ${a})`);
      l.addColorStop(.4, `rgba(${rgb}, ${a * .42})`);
      l.addColorStop(1, `rgba(${rgb}, 0)`);
      g.fillStyle = l;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    },
    /**
     * Пустить часы. step возвращает false, когда его часть кончилась; сцена ждёт ещё последних крошек.
     * @param {(t: number, dt: number) => boolean | void} step
     */
    run(step) {
      let t0 = 0, last = 0;
      const tick = (/** @type {number} */ t) => {
        if (!live) return;
        if (!layer.isConnected) { S.end(); return; }
        if (!t0) t0 = last = t;
        // steady: запинка останавливает сцену, а не съедает её кусок
        now = o.steady ? now + Math.min(40, t - last) : t - t0;
        const dt = Math.min(.034, (t - last) / 1000);
        last = t;
        requestAnimationFrame(tick);
        const go = later.filter((x) => x.at <= now);
        if (go.length) {
          later = later.filter((x) => x.at > now);
          for (const x of go) if (live) x.f();
        }
        if (!live) return;
        if (!o.bare) {
          g.setTransform(k, 0, 0, k, 0, 0);
          g.globalAlpha = 1;
          g.globalCompositeOperation = 'source-over';
          g.clearRect(0, 0, box.width, box.height);
        }
        const more = step(now, dt) !== false;
        if (!live) return;
        S.dust(dt);
        if (!more && !crumbs.length && !later.length) S.end();
      };
      requestAnimationFrame(tick);
    },
    /** Крошки: летят, падают, остывают. @param {number} dt */
    dust(dt) {
      g.lineCap = 'round';
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const d = crumbs[i], q = (now - d.t) / 1000 / d.life;
        if (q >= 1) { crumbs.splice(i, 1); d.die?.(d); continue; }
        if (q < 0) continue;
        d.vx *= 1 - d.drag * dt;
        d.vy = d.vy * (1 - d.drag * dt) + d.fall * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        g.strokeStyle = tint(d.ramp, q);
        g.globalAlpha = q > .8 ? (1 - q) / .2 : 1;
        g.lineWidth = d.r * 2;
        g.beginPath();
        g.moveTo(d.x - d.vx * d.len, d.y - d.vy * d.len);
        g.lineTo(d.x, d.y);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    /** Конец: всё, что держали, вернуть; слой убрать. */
    end() {
      if (!live) return;
      live = false;
      if (cur === S) cur = null;
      app.removeEventListener('click', S.end, true);
      app.removeEventListener('pointerup', skip, true);
      app.removeEventListener('pointercancel', S.end, true);
      for (const f of undo.reverse()) f();
      layer.remove();
      o.end?.();
    },
  };
  app.addEventListener('click', S.end, true);
  app.addEventListener('pointerup', skip, true);
  app.addEventListener('pointercancel', S.end, true);
  cur = S;
  return S;
}
/** Сцена, что идёт сейчас: к её концу можно привязать своё (back). */
export const playing = () => cur;
/** @typedef {ReturnType<typeof stage>} Stage */

/** Плитки и кнопки листа, которые отзываются на удар. */
export const TILES = '.sheet-pane :is(.ft-card, .ps-bar, .num-t, .ft-start, .ft-turn-coin, .ft-now, .ft-basic, .ft-slotbar, .foot-b, .cond-tile, .p2-st, .insp-star, .rest-moon, .b2-money, .b2-load, .p2-cell, .fld, .go-add, .ft-gem, .vit-hp, .ch-pic)';
/** Видимые плитки. @param {HTMLElement} app */
export const tiles = (app) => /** @type {HTMLElement[]} */ ([...app.querySelectorAll(TILES)]).filter((n) => n.getClientRects().length && !n.parentElement?.closest(TILES));

/**
 * Удар по листу: соседи разом подаются от точки и возвращаются, ближние сильнее, дальние чуть позже (волна идёт по листу).
 * @param {Stage} S @param {{x: number, y: number}} c @param {{far?: number, push?: number, ms?: number, speed?: number, skip?: (n: Element) => boolean, list?: HTMLElement[]}} [o] list — чьи соседи, если удар не по листу
 */
export function shove(S, c, { far = 230, push = 13, ms = 300, speed = 2.6, skip, list } = {}) {
  for (const n of list || tiles(S.app)) {
    if (skip?.(n)) continue;
    const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
    const f = push * Math.exp(-d / far);
    if (f < .5) continue;
    const x = dx / d * f, y = dy / d * f;
    S.move(n, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: .2 }, { transform: `translate(${(-x * .22).toFixed(1)}px, ${(-y * .22).toFixed(1)}px)`, offset: .58 }, { transform: 'none' }],
      { duration: ms, delay: d / speed / 2, easing: 'ease-out' });
  }
}

/** Осесть под тем, что легло: вдавило, вернуло. @param {Stage} S @param {Element | null | undefined} n @param {number} [k] сила */
export const press = (S, n, k = 1) => S.move(n, [{ transform: `scale(${1 - .14 * k})` }, { transform: `scale(${1 + .04 * k})`, offset: .55 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });

/** Теплеет и остывает: число или плитка сменились. @param {Stage} S @param {Element | null | undefined} n @param {number} [delay] */
export const warm = (S, n, delay = 0) => S.move(n, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.75) sepia(.3)', offset: .12 }, { filter: 'brightness(1.25) sepia(.12)', offset: .45 }, { filter: 'brightness(1)' }], { duration: 760, delay, easing: 'ease-out' });

/**
 * Детали самого листа. Такие же плитки стоят и в шторках, и в окнах: их эффект листа не трогает. Когда эффект играет в
 * шторке (panel.js), app — сама шторка, и детали берутся из неё.
 * @param {HTMLElement} app @param {string} q @returns {HTMLElement[]}
 */
const onSheet = (app, q) => /** @type {HTMLElement[]} */ ([...app.querySelectorAll(q)]).filter((n) => { const l = n.closest('.drawer-layer, .side-layer, .mg-layer, .r2-layer, .party-layer, .app-notice'); return !l || l.contains(app); });
/** Первый видимый элемент. @param {HTMLElement} app @param {string} q @returns {HTMLElement | null} */
export const seen = (app, q) => onSheet(app, q).find((n) => n.getClientRects().length) || (STAND[q] ? seen(app, STAND[q]) : null);
/**
 * Компьютер: пока «Запасы», «Общие действия» и «Состояния» лежат открытыми (desk-open.js), их кнопок на экране нет. Кто ищет
 * кнопку, получает то, что стоит на её месте: включённое состояние, плитку подготовки, плашку запаса.
 * @type {Record<string, string>}
 */
const STAND = {
  '.foot-cond': '.op-b[data-open="conds"] .cond-tile.is-on',
  '.foot-stocks': '.op-b[data-open="stocks"] .p2-st',
  '.ft-basic': '.op-b[data-open="basics"] [data-basic="ready"]',
};

/** Где лист говорит «Действует»: строка .ft-now на «Бое», одна на телефоне, планшете и компьютере. На других вкладках её нет, и дело играет в нажатой плитке. */
export const NOW = '.ft-now';
/** @param {HTMLElement} app @returns {HTMLElement | null} */
export const nowRow = (app) => seen(app, NOW);

/** @param {Element} n @param {number} i */
const keyOf = (n, i) => { const d = /** @type {HTMLElement} */ (n).dataset || {}; return `${n.classList[0]}|${d.k || d.act || d.spell || d.atk || d.item || d.basic || d.lvl || d.res || `#${i}`}`; };
/** Вид детали без размеров и служебных меток: по нему видно, сменилась ли она. @param {Element} n */
const faceOf = (n) => n.outerHTML.replace(/<canvas class="lv-gl"[^>]*><\/canvas>/g, '').replace(/ (style|data-(fit|mk))="[^"]*"/g, '').replace(/(id="|#)[a-z]+\d+/g, '');
/** Запомнить детали листа до перерисовки. @param {HTMLElement} app @param {string} q @returns {Map<string, Element>} */
export function oldParts(app, q) {
  /** @type {Record<string, number>} */
  const nth = {};
  const m = new Map();
  for (const n of onSheet(app, q)) { const c = n.classList[0]; nth[c] = (nth[c] ?? -1) + 1; if (n.getClientRects().length) m.set(keyOf(n, nth[c]), n); }
  return m;
}
/**
 * После перерисовки вернуть на лист прежние детали там, где они сменились; каждая ждёт своего turn().
 * @param {HTMLElement} app @param {Map<string, Element>} was @param {string} q
 */
export function holdParts(app, was, q) {
  /** @typedef {{key: string, n: HTMLElement, old: HTMLElement, from: Element, on: boolean, keep: ChildNode[], look: string, mine: ChildNode[], cls: string, turn: () => void}} Held */
  /** @type {Held[]} */
  const list = [];
  /** @param {(n: HTMLElement, key: string) => void} f */
  const each = (f) => {
    /** @type {Record<string, number>} */
    const nth = {};
    for (const n of onSheet(app, q)) { const c = n.classList[0]; nth[c] = (nth[c] ?? -1) + 1; f(n, keyOf(n, nth[c])); }
  };
  // сама деталь остаётся на месте (её ряд мог бы разложить плитки заново), меняется её нутро и вид
  const dress = (/** @type {Held} */ x, /** @type {HTMLElement} */ n) => { x.n = n; x.mine = [...n.childNodes]; x.cls = n.className; n.replaceChildren(...x.keep); n.className = x.look; };
  each((n, key) => {
    const old = was.get(key);
    if (!old || old === n || faceOf(old) === faceOf(n)) return;
    // подписи в лотке и на плитках листа подбирают по месту, а подбирали их, пока на плитке стояло прежнее: turn() подбирает ещё раз
    /** @type {Held} */
    const x = { key, n, get old() { return x.n; }, from: old, on: false, keep: [...old.childNodes], look: old.className, mine: [], cls: '', turn() { if (x.on) return; x.on = true; kick(); x.from.replaceChildren(...x.keep); x.n.replaceChildren(...x.mine); x.n.className = x.cls; const box = /** @type {HTMLElement | null} */ (x.n.closest('.pk-tray, .is-roomy') || x.n.querySelector('.nw-groups')); if (box) settle(box); else if (x.n.matches('.ft-card') && x.n.closest('.sheet-pane')) wholeWords(x.n); else if (x.n.matches('.foot-b, .num-t')) refit(x.n); } };
    dress(x, n);
    list.push(x);
  });
  // ряд плиток раскладывают ещё раз (шрифты, ширина): новая плитка на том же месте тоже ждёт своей минуты
  const eye = new MutationObserver(() => {
    const lost = list.filter((x) => !x.on && !x.n.isConnected);
    if (lost.length) each((n, key) => { const x = lost.find((y) => y.key === key && !y.n.isConnected); if (x) dress(x, n); });
  });
  if (list.length) eye.observe(app, { childList: true, subtree: true });
  return { list, drop() { eye.disconnect(); for (const x of list) x.turn(); } };
}

/** Хиты, как они сейчас показаны. @param {HTMLElement} app */
export function hpLook(app) {
  const b = seen(app, '.vit-hp');
  const n = b?.querySelector('.tile-v b');
  return b && n ? { cur: parseFloat(n.textContent || '0'), fill: parseFloat(/** @type {HTMLElement} */ (b.querySelector('.hp-fill'))?.style.width) || 0 } : null;
}
/**
 * Придержать прежние хиты и вести их к новым. @param {HTMLElement} app @param {ReturnType<typeof hpLook>} was
 * @returns {{b: HTMLElement, seal: HTMLElement, bar: HTMLElement, fill: HTMLElement, a: {cur: number, fill: number}, z: {cur: number, fill: number}, put: (q: number) => void} | null}
 */
export function hpHold(app, was) {
  const z = hpLook(app), b = seen(app, '.vit-hp');
  if (!was || !z || !b) return null;
  const n = /** @type {HTMLElement} */ (b.querySelector('.tile-v b')), seal = /** @type {HTMLElement} */ (b.querySelector('.hp-seal'));
  const fill = /** @type {HTMLElement} */ (b.querySelector('.hp-fill')), bar = /** @type {HTMLElement} */ (b.querySelector('.hp-bar'));
  const put = (/** @type {number} */ q) => {
    const f = mix(was.fill, z.fill, q);
    fill.style.width = `${f}%`;
    seal?.style.setProperty('--hp-fill', `${Math.round(f)}%`);
    n.textContent = `${Math.round(mix(was.cur, z.cur, q))}`;
  };
  return { b, seal, bar, fill, a: was, z, put };
}

/**
 * Сделать вкладку внизу уже: q 0 — её ещё нет, 1 — во всю ширину; соседи занимают остальное сами.
 * @param {HTMLElement} tab @returns {{w: number, put: (q: number) => void, free: () => void}}
 */
export function tabGap(tab) {
  const w = tab.getBoundingClientRect().width, st = tab.style;
  return {
    w,
    put(q) { st.flex = `0 0 ${(w * q).toFixed(1)}px`; st.minWidth = '0'; st.padding = '0'; st.overflow = q > .9 ? 'visible' : 'hidden'; },
    free() { st.flex = st.minWidth = st.padding = st.overflow = ''; },
  };
}
