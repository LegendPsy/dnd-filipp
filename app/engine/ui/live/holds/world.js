// ЗАКЛИНАНИЕ, КОТОРОЕ ДЕРЖАТ: сцена. Алексей 2026-12-26: «если ты накладываешь паутину, то ты видишь, что… включилась вот
// эта паутина… обидно получается, что у всех какие-то свои уникальные эффекты, а у концентраций эффект на всех один».
//
// ПОРЯДОК. Сначала случается само заклинание: оно падает на лист и что-то делает с его плитками. Потом внимание его ловит:
// три кольца сходятся в знак «Держу», а наколдованное втягивается в них, ближнее раньше и быстрее. Держат то, что есть.
//
// ЗАКОНЫ
//  • Мир заклинания — сам лист: плитки это предметы на нём. Нити липнут к их углам, лозы лезут из щелей между ними, снег
//    ложится на их верхний край. В шторке то же самое происходит с плитками шторки.
//  • Заклинание на себя случается с плиткой, которой его наложили, где бы она ни стояла; на другого — с соседней.
//  • me — где случается, c — где живёт знак «держу»: на листе это разные места, в шторке одно. Сцена обязана работать в обоих.
//  • Последний кадр равен листу. Что втянулось, то втянулось; что растаяло, растаяло на месте.

import { part, inn, mix, clamp } from '../kit.js';
import { shot } from '../shot.js';
import { wide } from '../../wide-mode.js';
import { fxStage } from '../../roll-fx/stage.js';

/** @typedef {import('../kit.js').Stage} Stage */
/** @typedef {import('../kit.js').Spot} Spot */
/** @typedef {Spot & {el: HTMLElement}} Tile */
/**
 * @typedef {{S: Stage, F: import('../../roll-fx/stage.js').Fx, lo: CanvasRenderingContext2D, hi: CanvasRenderingContext2D, view: Spot, list: Tile[], from: Spot, me: Tile, c: {x: number, y: number}, k: number, f: number,
 *   pull: (x: number, y: number, out: number) => [number, number, number], gaps: (g: CanvasRenderingContext2D, f: () => void) => void, near: (x: number, y: number, skip?: Tile[]) => Tile | undefined, opts?: any, next?: number}} World
 *   lo, hi — холсты под кольцами: нижний и верхний; from — откуда вылетело; me — с кем случается заклинание на себя; c — куда сойдутся
 *   кольца; k — во сколько раз крупнее рисовать; f — во сколько раз поле шире телефона (на телефоне 1): на столько же больше частиц и быстрее ветер, чтобы сцена за то же время дошла до края; pull — где точка, когда её втягивает (out — мс с начала втягивания; третье число — доля пути); opts — что выбрали, накладывая (вид стихии); next — сцена метамагии: сколько мс продлится заклинание после неё
 */
/** @typedef {{ms: number, end?: number, begin?: () => void, step: (t: number, out: number) => void}} Play end — сколько жить сцене умения, если способы у него разной длины; begin — первый миг: до него лист не тронут (в шторке сперва летит ячейка); ms — когда кольца пойдут ловить; out меньше нуля — ещё не ловят */
/** @typedef {(w: World) => Play} Scene */

/** Последняя крошка втянута через столько мс после начала. */
export const PULL = 540;

/**
 * @param {Stage} S @param {{view: Spot, page?: Spot | null, els: HTMLElement[], from: Element | null | undefined, me: HTMLElement, c: {x: number, y: number}}} o
 *   view — где живёт сцена; page — где видны плитки, если меньше: у шторки есть заголовок и вкладки @returns {World}
 */
export function world(S, { view, page, els, from, me, c }) {
  const pad = document.createElement('canvas');
  pad.className = 'r2-fx';
  S.layer.prepend(pad);
  const F = fxStage(S.layer, () => pad, () => null);
  F.run(() => false); // холсты встают по местам сразу
  S.back(() => F.clear());
  // плитка видна хотя бы наполовину: под прокруткой играть не с чем
  const v = page || view, list = els.map((el) => ({ el, ...S.at(el) })).filter((p) => p.w > 20 && p.h > 14 && p.y > v.t && p.y < v.t + v.h && p.x > v.l && p.x < v.l + v.w);
  return {
    S, F, lo: F.lo, hi: F.hi, view, list, me: { el: me, ...S.at(me) }, from: from ? S.at(from) : S.at(me), c, k: clamp(view.w / 400, .8, 1.5), f: Math.max(1, view.w / 430),
    pull(x, y, out) {
      const at = Math.min(200, Math.hypot(x - c.x, y - c.y) * .3), q = out <= 0 ? 0 : inn(part(out, at, at + 300), 2.2);
      return [mix(x, c.x, q), mix(y, c.y, q), q];
    },
    // между плитками и под ними: сами плитки вырезаны
    gaps(g, f) {
      g.save();
      g.beginPath();
      g.rect(view.l, view.t, view.w, view.h);
      for (const p of list) g.roundRect(p.l, p.t, p.w, p.h, 9);
      g.clip('evenodd');
      f();
      g.restore();
    },
    near: (x, y, skip = []) => list.filter((p) => !skip.includes(p)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0],
  };
}

/**
 * Поле сцены на листе. На телефоне это весь лист; на планшете и компьютере страниц рядом несколько, и заклинание случается
 * на той, где лежит плитка, а не между страницами. @param {Stage} S @param {HTMLElement} tile @returns {Spot}
 */
export function field(S, tile) {
  const page = wide() && tile.closest('.sheet-pane, .side-layer, .w-right');
  return page ? S.at(page) : { l: 0, t: 0, w: S.w, h: S.h, x: S.w / 2, y: S.h / 2 };
}

/** Пустить сцену через from мс: она рисует на своих холстах, внутри их кадра. @param {World} w @param {Play} play @param {number} from */
export function start(w, play, from) {
  const { S, F } = w, end = from + play.ms + PULL;
  let on = false;
  F.run(() => {
    if (!S.live) return false;
    const t = S.now - from;
    if (t > 0 && !on) { on = true; play.begin?.(); }
    if (t > 0) play.step(t, t - play.ms);
    return S.now < end;
  });
  return end;
}

/**
 * Снимок плитки на слое сцены: летит он, а сама деталь ждёт на месте. Плитка одета стилями своего места, и копия
 * разметки вне её разваливается, поэтому снимок. @param {{S: Stage}} w @param {Tile} p @param {number} [n] сколько копий @returns {HTMLElement[]}
 */
export function ghosts(w, p, n = 1) {
  const s = shot(p.el);
  if (!s) return [];
  return Array.from({ length: n }, (_, i) => {
    const box = document.createElement('div');
    box.className = 'live-twin';
    box.style.cssText = `position:absolute;left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;transform-origin:50% 50%`;
    let c = s.canvas;
    if (i) { c = document.createElement('canvas'); c.width = s.canvas.width; c.height = s.canvas.height; const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); g.drawImage(s.canvas, 0, 0); setTimeout(() => { g.clearRect(0, 0, c.width, c.height); g.drawImage(s.canvas, 0, 0); }, 60); } // значки ложатся на снимок мигом позже
    c.style.cssText = 'width:100%;height:100%;display:block';
    box.append(c);
    w.S.layer.append(box);
    w.S.back(() => box.remove());
    return box;
  });
}

/** Плитка дёрнулась туда и вернулась. @param {Stage} S @param {Element} el @param {number} x @param {number} y @param {number} [ms] @param {number} [turn] */
export const tug = (S, el, x, y, ms = 260, turn = 0) => S.move(el, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn}deg)`, offset: .25 }, { transform: `translate(${(-x * .3).toFixed(1)}px, ${(-y * .3).toFixed(1)}px) rotate(${-turn * .3}deg)`, offset: .6 }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });

/** Всё, что летает (частицы), пусть втянется в знак. @param {World} w @param {import('../../roll-fx/stage.js').Dot[]} dots @param {number} [k] */
export function gather(w, dots, k = 60) {
  for (const d of dots) { if (d.t >= d.life) continue; d.to = { x: w.c.x, y: w.c.y, k }; d.drag = 5; d.fall = 0; d.len = Math.min(d.len, .01); d.life = d.t + .62; }
}
