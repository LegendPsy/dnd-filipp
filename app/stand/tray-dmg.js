// @ts-check
// Проба (просьба Алексея 2026-12-13): одобренные эффекты урона на кубиках
// в настоящем 3D-лотке. Только стенд, в лист приложения не встраивается.
//
// Сценарий (шесть звеньев, скилл physical-truth-effects):
//  • Причина: рука бросает горсть через ближний борт (или палец швыряет кубик).
//  • Носитель: сам кубик. Вид урона лежит на его гранях теми же цветами, что у
//    одобренного плоского «кубика урона» (carry.js): ледяной в инее, огненный
//    раскалён, некротический посерел. Видно в полёте.
//  • Контакт: первый удар кубика о дно — одна точка (там, где он коснулся дна
//    в физике лотка), один миг. Эту точку получают и удар вида, и след.
//  • Материал: гладкое дно лотка одним куском, как в окне бросков приложения
//    (Алексей 2026-12-13: «в лотке ничего нету… как у нас в приложении»). Это
//    настоящий слой страницы под прозрачным дном холста, того же цвета, поэтому
//    его бьёт тот же одобренный ответ мира (strike.js), что и карточки.
//  • Последствие: с кубика осыпается его вид (угольки, капли, осколки льда), на
//    дне остаётся след; вид на гранях гаснет за 0,9 с, лёд лопается. Перекаты
//    после удара дают маленький бледный след (не больше двух).
//  • Возврат: эффекты урона уходят там, где лежат (как на стенде), кубик лежит
//    чистым; новый бросок — рука сгребает старые кубики через ближний борт.
//
// Много кубиков: полный удар вида дают первые CARRY_MAX кубиков броска (как в
// плоском лотке, иначе телефон захлебнётся), остальные только гаснут и сыплют
// свой след. Переключатель «Бьют все» снимает предел — посмотреть, как это.

import { createTray3d } from '../engine/body/dice/box3d.js';
import { rollDie } from '../engine/core/dice.js';
import { DAMAGE_ORDER } from '../engine/body/index.js';

const CARRY_MAX = 3;
const CARRY_OUT = 900;
const LAND_MAX = 2;
const LAND_MIN = 0.3;
const LAND_GAP = 160;

/** @param {number} v @param {number} a @param {number} b */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * @typedef {object} Rec  кубик урона в лотке
 * @property {string} tag @property {string} kind
 * @property {boolean} fired @property {boolean} struck @property {number} lands @property {number} landT
 * @property {{x: number, y: number, offX: number, offY: number, r: number, box: number, el: null, kind: string}} proxy
 *   плоский двойник для рисунков следа (они берут место и размер кубика)
 */

/**
 * @param {{scene: import('../engine/body/scene.js').Scene, root: HTMLElement, board: HTMLElement,
 *   dice: import('../engine/body/dice/tray.js').Dice, manual?: boolean, onDone?: (text: string) => void}} o
 */
export function mountTrayDmg(o) {
  const { scene, root, board, dice: flat } = o;
  const world = scene.world;
  const floor = /** @type {HTMLElement} */ (board.querySelector('.tray-floor'));
  const cv = document.createElement('canvas');
  cv.className = 'tray3d-cv';
  cv.setAttribute('aria-label', 'Лоток: кубик можно взять пальцем и бросить');
  cv.hidden = true;
  root.append(cv);

  /** @type {Map<string, Rec>} */
  const recs = new Map();
  let seq = 0;
  let fired = 0;
  let all = false;
  let shown = false;
  /** @type {ReturnType<typeof createTray3d>|null} */
  let tray = null;
  /** где холст в координатах мира страницы */
  const off = { x: 0, y: 0 };

  function make() {
    if (tray) return tray;
    tray = createTray3d(cv, {
      tilt: 0,
      // облик «Стекло» (как окно бросков листа): дно — гладкий слой страницы, борт простым цветом
      colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] },
      clearFloor: true,
      manual: o.manual,
      onImpact: impact,
    });
    return tray;
  }

  /** Холст ровно над панелью, дно страницы ровно под дном лотка. */
  function place() {
    if (!shown || !tray) return;
    const R = root.getBoundingClientRect();
    const B = board.getBoundingClientRect();
    off.x = B.left - R.left;
    off.y = B.top - R.top;
    Object.assign(cv.style, { left: `${off.x - root.clientLeft}px`, top: `${off.y - root.clientTop}px`, width: `${B.width}px`, height: `${B.height}px` });
    tray.fit();
    const A = tray.arena;
    const a = tray.toScreen([A.x0, A.y0, 0]);
    const b = tray.toScreen([A.x1, A.y1, 0]);
    // ось x камеры отражена: углы могут поменяться местами
    const x0 = Math.min(a[0], b[0]);
    const y0 = Math.min(a[1], b[1]);
    Object.assign(floor.style, { left: `${x0 - board.clientLeft}px`, top: `${y0 - board.clientTop}px`, width: `${Math.abs(b[0] - a[0])}px`, height: `${Math.abs(b[1] - a[1])}px` });
    world.dirty = true;
  }
  new ResizeObserver(() => place()).observe(board);
  // панель под ударом вздрагивает (живая панель двигает её transform): лоток стоит на ней и едет вместе с ней,
  // иначе дно уезжало бы под борта (холст той же величины, что панель, — тот же transform)
  new MutationObserver(() => {
    if (shown) cv.style.transform = board.style.transform;
  }).observe(board, { attributes: true, attributeFilter: ['style'] });

  /** Плоский двойник едет за кубиком: следы и осыпание берут его место. */
  function follow() {
    if (!tray) return false;
    const list = tray.dice;
    let live = false;
    list.forEach((d, i) => {
      const r = d.tag ? recs.get(d.tag) : null;
      if (!r || !tray) return;
      const s = tray.dieScreen(i);
      if (!s) return;
      r.proxy.x = off.x + s.x;
      r.proxy.y = off.y + s.y;
      r.proxy.r = s.r;
      r.proxy.box = s.r * 2;
      if (d.state !== 'rest') live = true;
    });
    return live;
  }
  let raf = 0;
  function loop() {
    raf = 0;
    const live = follow();
    if (live || tray?.busy) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (!raf && !o.manual) raf = requestAnimationFrame(loop);
  }

  /** @param {Rec} r */
  function indexOf(r) {
    return tray ? tray.dice.findIndex((d) => d.tag === r.tag) : -1;
  }

  /**
   * Удар вида урона: в дно под кубиком (strike.js), след и осыпание с кубика,
   * вид на гранях гаснет (лёд лопается).
   * @param {Rec} r @param {number} x @param {number} y @param {number} power @param {{x: number, y: number}|null} dir @param {boolean} hit
   */
  function fire(r, x, y, power, dir, hit) {
    r.fired = true;
    if (hit) {
      flat.onStrike?.(/** @type {any} */ (r.proxy), { kind: r.kind, x, y, power: clamp(1.2 + power * 0.7, 1.2, 4), dir });
      r.struck = true;
      r.lands = 0;
      r.landT = world.time;
      flat.onLand?.(/** @type {any} */ (r.proxy), { kind: r.kind, x, y, s: clamp(0.8 + power * 0.25, 0.8, 1.2), dir, first: true });
    }
    const i = indexOf(r);
    if (i < 0 || !tray) return;
    if (r.kind === 'cold' && !world.still) {
      tray.carry(i, null);
      flat.onCrack?.(/** @type {any} */ (r.proxy));
    } else tray.carry(i, r.kind, world.still ? 1 : CARRY_OUT);
  }

  /** @param {import('../engine/body/dice/box3d.js').Impact3} im */
  function impact(im) {
    const r = im.tag ? recs.get(im.tag) : null;
    if (!r) return;
    follow();
    const x = off.x + im.x;
    const y = off.y + im.y;
    const power = (im.j / 280) * (im.r / 30);
    if (!r.fired) {
      const hit = all || fired < CARRY_MAX;
      if (hit) fired++;
      fire(r, x, y, power, im.dir, hit);
    } else if (r.struck && r.lands < LAND_MAX && power >= LAND_MIN && world.time - r.landT > LAND_GAP) {
      r.lands++;
      r.landT = world.time;
      flat.onLand?.(/** @type {any} */ (r.proxy), { kind: r.kind, x, y, s: clamp(0.22 + power * 0.12, 0.22, 0.42), dir: im.dir, first: false });
    }
  }

  return {
    show() {
      shown = true;
      board.classList.add('in-tray');
      floor.hidden = false;
      cv.hidden = false;
      make();
      place();
    },
    hide() {
      shown = false;
      board.classList.remove('in-tray');
      floor.hidden = true;
      cv.hidden = true;
      tray?.clear();
      world.dirty = true;
    },
    /** @param {boolean} v */
    set all(v) {
      all = v;
    },
    /**
     * Бросить горсть: n кубиков с гранями sides, каждый несёт вид урона kind ('mix' — все виды по кругу).
     * @param {string} kind @param {number} sides @param {number} n
     * @returns {Promise<string>} что выпало
     */
    async throw(kind, sides, n) {
      const t = make();
      fired = 0;
      // прежние кубики рука сгребает (box3d), их записи больше не нужны
      recs.clear();
      const list = [];
      for (let i = 0; i < n; i++) {
        const k = kind === 'mix' ? DAMAGE_ORDER[(seq + i) % DAMAGE_ORDER.length] : kind;
        const tag = `t${++seq}`;
        recs.set(tag, { tag, kind: k, fired: false, struck: false, lands: 0, landT: 0, proxy: { x: 0, y: 0, offX: 0, offY: 0, r: 20, box: 40, el: null, kind: k } });
        list.push({ sides, value: rollDie(sides), tag });
      }
      const done = t.throw({ dice: list }).done;
      // вид урона на гранях с самого начала: виден в руке и в полёте
      t.dice.forEach((d, i) => {
        const r = d.tag ? recs.get(d.tag) : null;
        if (r) t.carry(i, r.kind);
      });
      kick();
      await done;
      follow();
      // кубик так и не стукнул о дно как следует: отдаёт вид там, где лёг
      t.dice.forEach((d) => {
        const r = d.tag ? recs.get(d.tag) : null;
        if (r && !r.fired) {
          const hit = all || fired < CARRY_MAX;
          if (hit) fired++;
          fire(r, r.proxy.x, r.proxy.y, 0.6, null, hit);
        }
      });
      const vals = t.dice.filter((d) => d.tag && recs.has(d.tag)).map((d) => d.shown);
      return vals.length === 1 ? `${vals[0]}` : `${vals.reduce((a, b) => a + b, 0)} (${vals.join(' ')})`;
    },
    get tray() {
      return tray;
    },
    get recs() {
      return recs;
    },
  };
}
