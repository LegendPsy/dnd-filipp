// @ts-check
// Знаки на живой панели (B5, план 4.6 пункты 4–6): состояния, нить
// концентрации, фишки ресурсов. Это понятность, а не украшение: игрок видит
// на самой панели, что с героем, без слов (завет 6).
//
// Знаки слушают события ядра (dict.EVENTS): conc.start, conc.check,
// conc.break, cond.on, cond.off, slot.spend, slot.gain, res.spend, res.gain,
// rest. Экран (этап C) отдаёт их сюда: signs.play(ev, where).
// В покое любой знак — неподвижная картинка: кадров нет (мир спит).

import { anchorFor, createThread } from "./thread.js";
import { createConditions } from "./conditions.js";
import { createChips } from "./chips.js";

/** @typedef {import('../world.js').Body} Body */
/** @typedef {import('./thread.js').Anchor} Anchor */

/**
 * @param {{scene: any, overlay: ReturnType<typeof import('../overlay.js').createOverlay>}} ctx
 * @param {{anchor?: Anchor}} [opts]  как привязана нить концентрации (выбирает Алексей на стенде)
 */
export function createSigns(ctx, opts = {}) {
  const { scene, overlay } = ctx;
  const world = scene.world;
  /** Привязка нити: край рамы, шов между карточками, узелок на карточке. @type {Anchor} */
  let anchor = opts.anchor ?? "frame";
  /** @type {ReturnType<typeof createThread>|null} */
  let thread = null;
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
    /** Привязка нити. Новая привязка — для следующей нити (и сразу для текущей: перевязываем). */
    get anchor() {
      return anchor;
    },
    set anchor(a) {
      anchor = a;
      if (thread && thread.phase === "hold") {
        const card = thread.card;
        thread.drop();
        thread = null;
        signs.concStart(card, { quick: true });
      }
    },
    cond,
    chips,
    /** Нить сейчас (или null). */
    get thread() {
      return thread;
    },
    texts,
    /**
     * Началась концентрация на заклинании этой карточки: из неё выходит нить.
     * @param {Body} card @param {{quick?: boolean}} [o]
     * @returns {boolean} получилось ли привязать (нет места без кнопок и текста — false)
     */
    concStart(card, o = {}) {
      if (thread) {
        // новая концентрация прерывает старую (правила 2014): старая нить развязывается
        thread.untie();
        thread = null;
      }
      const T = texts();
      // нужная привязка; если её здесь не положить без кнопок и текста — следующая по порядку
      const order = /** @type {Anchor[]} */ ([
        anchor,
        .../** @type {Anchor[]} */ (["frame", "seam", "knot"]).filter(
          (a) => a !== anchor,
        ),
      ]);
      for (const a of order) {
        const at = anchorFor(world, card, a, T);
        if (!at) continue;
        const me = createThread({ overlay, world }, card, at, {
          seed: seed++,
          quick: o.quick,
        });
        thread = me;
        me.onGone = () => {
          if (thread === me) thread = null;
        };
        return true;
      }
      return false;
    },
    /** Проверка концентрации после урона. @param {boolean} ok */
    concCheck(ok) {
      if (!thread) return;
      const me = thread;
      me.check(ok);
      if (!ok) thread = null;
    },
    /** Концентрация кончилась сама (по своей воле, время вышло). */
    concEnd() {
      if (!thread) return;
      thread.untie();
      thread = null;
    },
    /**
     * Событие ядра (dict.EVENTS). where: где на экране то, о чём событие:
     * card — карточка заклинания (conc.start), chip — фишка (slot.*, res.*).
     * @param {{type: string, [k: string]: any}} ev
     * @param {{card?: Body, chip?: Body, chips?: Body[]}} [where]
     */
    play(ev, where = {}) {
      switch (ev.type) {
        case "conc.start":
          if (where.card) signs.concStart(where.card);
          break;
        case "conc.check":
          signs.concCheck(!!ev.ok);
          break;
        case "conc.break":
          // после проваленной проверки нить уже рвётся; иначе — конец по своей воле
          if (thread) signs.concEnd();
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
      thread = null;
      cond.clear();
      chips.clear();
      overlay.clear();
    },
  };
  return signs;
}
