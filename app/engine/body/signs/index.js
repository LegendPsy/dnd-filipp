// @ts-check
// Знаки на живой панели (B5, план 4.6 пункты 4–6): состояния, стекло
// концентрации, фишки ресурсов. Это понятность, а не украшение: игрок видит
// на самой панели, что с героем, без слов (завет 6).
//
// Знаки слушают события ядра (dict.EVENTS): conc.start, conc.check,
// conc.break, cond.on, cond.off, slot.spend, slot.gain, res.spend, res.gain,
// rest. Экран (этап C) отдаёт их сюда: signs.play(ev, where).
// В покое любой знак — неподвижная картинка: кадров нет (мир спит).

import { createGlass } from "./glass.js";
import { createConditions } from "./conditions.js";
import { createChips } from "./chips.js";

/** @typedef {import('../world.js').Body} Body */

/**
 * @param {{scene: any, overlay: ReturnType<typeof import('../overlay.js').createOverlay>}} ctx
 */
export function createSigns(ctx) {
  const { scene, overlay } = ctx;
  const world = scene.world;
  /** Стекло на карточке заклинания под концентрацией. @type {ReturnType<typeof createGlass>|null} */
  let glass = null;
  let seed = 1;
  /** Знаки состояний: «Сбит с ног», «Опутан», «Отравлен». */
  const cond = createConditions(ctx);
  /** Фишки ресурсов. */
  const chips = createChips(ctx);

  /**
   * Строки текста на сцене в покое (координаты сцены): нить их не пересекает.
   * @returns {import('../world.js').Rect[]}
   */
  function texts() {
    const root = /** @type {HTMLElement} */ (scene.root);
    const base = root.getBoundingClientRect();
    /** @type {import('../world.js').Rect[]} */
    const out = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    // transform тел на время замера снимаем: нужна вёрстка в покое
    const saved = [];
    for (const b of world.bodies) {
      const el = /** @type {HTMLElement|null} */ (b.el);
      if (el && el.style.transform) {
        saved.push([el, el.style.transform]);
        el.style.transform = "";
      }
    }
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const el = n.parentElement;
      if (el && el.closest('[aria-hidden="true"]')) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 1 || r.height < 1) continue;
        out.push({
          x: r.left - base.left,
          y: r.top - base.top,
          w: r.width,
          h: r.height,
        });
      }
    }
    for (const [el, t] of saved)
      /** @type {HTMLElement} */ (el).style.transform = /** @type {string} */ (
        t
      );
    return out;
  }

  const signs = {
    cond,
    chips,
    /** Стекло концентрации сейчас (или null). */
    get glass() {
      return glass;
    },
    texts,
    /**
     * Началась концентрация на заклинании этой карточки: её покрывает стекло.
     * @param {Body} card @param {{quick?: boolean}} [o]
     */
    concStart(card, o = {}) {
      // новая концентрация прерывает старую (правила 2014): старое стекло снимают
      if (glass) glass.lift();
      const me = createGlass({ scene, overlay }, card, {
        seed: seed++,
        quick: o.quick,
      });
      glass = me;
      me.onGone = () => {
        if (glass === me) glass = null;
      };
      return true;
    },
    /**
     * Проверка концентрации после урона. at — точка удара (сцена, в покое).
     * @param {boolean} ok @param {{x: number, y: number}} [at]
     */
    concCheck(ok, at) {
      if (!glass) return;
      glass.check(ok, at);
      if (!ok) glass = null;
    },
    /** Концентрация кончилась сама (по своей воле, время вышло). */
    concEnd() {
      if (!glass) return;
      glass.lift();
      glass = null;
    },
    /**
     * Событие ядра (dict.EVENTS). where: где на экране то, о чём событие:
     * card — карточка заклинания (conc.start), chip — фишка (slot.*, res.*).
     * @param {{type: string, [k: string]: any}} ev
     * @param {{card?: Body, chip?: Body, chips?: Body[], at?: {x: number, y: number}}} [where]
     */
    play(ev, where = {}) {
      switch (ev.type) {
        case "conc.start":
          if (where.card) signs.concStart(where.card);
          break;
        case "conc.check":
          signs.concCheck(!!ev.ok, where.at);
          break;
        case "conc.break":
          // после проваленной проверки стекло уже осыпается; иначе — конец по своей воле
          if (glass) signs.concEnd();
          break;
        case "cond.on":
          cond.on(ev.id);
          break;
        case "cond.off":
          cond.off(ev.id);
          break;
        case "slot.spend":
        case "res.spend":
          if (where.chip) chips.spend(where.chip);
          break;
        case "slot.gain":
        case "res.gain":
          if (where.chip) chips.gain(where.chip);
          break;
        case "rest":
          chips.rest(where.chips);
          break;
      }
    },
    /** Смена экрана: всё убрать сразу. */
    clear() {
      glass = null;
      cond.clear();
      chips.clear();
      overlay.clear();
    },
  };
  return signs;
}
