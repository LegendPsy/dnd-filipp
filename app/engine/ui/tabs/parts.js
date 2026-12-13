// Общие детали вкладок листа: элементы, шторка с бросками, текст с разметкой важного.

import { parseMarkup } from '../../../texts/markup.js';
import { signed } from '../words.js';
import { offers } from '../../core/offers.js';
import { tipRow } from '../tips.js';

/** @param {string} tag @param {string} [cls] @param {string} [text] */
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** @param {string} cls @param {() => void} onTap */
export function btn(cls, onTap) {
  const b = /** @type {HTMLButtonElement} */ (el('button', cls));
  b.type = 'button';
  b.addEventListener('click', onTap);
  return b;
}

/**
 * Перечень значений (языки, владения, состояния…) — каждое значение отдельной меткой, а не сплошной строкой через запятую
 * (Алексей 2026-12-13: белый текст через запятую сливается, глаз не находит). Пусто — тихое «нет».
 * @param {string} cls класс обёртки (рядом ставится общий .vals) @param {string[]} values @param {string} [none]
 */
export function vals(cls, values, none = 'нет') {
  const box = el('span', ('vals ' + cls).trim());
  if (!values.length) { box.classList.add('is-empty'); box.append(el('span', 'val-none', none)); return box; }
  // запятая между значениями невидима глазу, но остаётся для чтения вслух и копирования
  values.forEach((v, i) => { box.append(el('span', 'val', v)); if (i < values.length - 1) box.append(el('span', 'val-sep', ', ')); });
  return box;
}

/** Абзац описания в шторке. @param {HTMLElement} box @param {string} text */
export function say(box, text) {
  for (const p of text.split('\n')) box.append(el('p', 'drawer-text', p));
}

/**
 * Свой текст с разметкой важного (texts/markup.js): урон, лечение и броски выделены, условие окончания — отдельной строкой.
 * @param {HTMLElement} box @param {string} text
 */
export function sayMarked(box, text) {
  for (const para of text.split('\n')) {
    const p = el('p', 'drawer-text');
    /** @type {HTMLElement[]} */
    const ends = [];
    for (const piece of parseMarkup(para)) {
      if (piece.kind === 'text') p.append(piece.text);
      else if (piece.kind === 'e') ends.push(el('p', 'drawer-text mk-e', piece.text));
      else {
        const m = el('span', 'mk-' + piece.kind, piece.text);
        if (piece.type) m.dataset.dmg = piece.type;
        p.append(m);
      }
    }
    if (p.textContent?.trim()) box.append(p);
    box.append(...ends);
  }
}

/**
 * Шторка с бросками: нажал строку — ядро бросает к20 в текущем режиме, итог виден в самой строке.
 * @param {import('../sheet.js').SheetCtx} ctx
 * @param {{title: string, sub?: string, text?: string, rows: any[], foot?: string, mode?: boolean, more?: (box: HTMLElement) => void}} spec
 *   mode — режим броска строкой в шторке; more — что ещё показать под бросками
 */
export function rollSheet(ctx, spec) {
  const mode = [ctx.adv === 1 ? 'с преимуществом' : ctx.adv === -1 ? 'с помехой' : '', ctx.ui.insp && !ctx.hero.house?.rules?.insp_any ? 'с вдохновением' : ''].filter(Boolean).join(', ');
  ctx.drawer.show({
    title: spec.title, sub: [spec.sub, mode].filter(Boolean).join(' · '),
    body: (box) => {
      if (spec.mode) box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
      if (spec.text) say(box, spec.text);
      const list = el('div', 'rolls');
      for (const r of spec.rows) {
        const b = btn('roll', () => {
          // вдохновение по книге (включено в шторке «Вдохновение»): преимущество на проверку или спасбросок, вдохновение уходит
          const insp = ctx.ui.insp && !ctx.hero.house?.rules?.insp_any && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
          const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp });
          if (!res.no && insp.insp) { ctx.ui.insp = false; ctx.redraw(); }
          const ev = res.events.find((e) => e.t === 'roll');
          out.replaceChildren();
          if (res.no) { out.append(el('span', 'roll-no', res.no.n)); return; }
          if (!ev) return;
          out.append(el('b', 'roll-total', String(ev.total)), el('small', 'roll-dice', diceText(ev)));
          b.classList.add('is-rolled');
          if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check') rerollOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
          if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check') addOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
        });
        const n = el('span', 'roll-n');
        if (r.prof !== undefined) n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
        n.append(r.n);
        const out = el('span', 'roll-out');
        b.append(n, el('b', 'roll-v', signed(r.v)), out);
        list.append(b);
      }
      const foot = el('div', 'rr-box');
      box.append(list, foot);
      if (spec.foot) box.append(el('p', 'drawer-foot', spec.foot));
      spec.more?.(box);
      // подсказка правила (идея 2): что такое преимущество и помеха, проверка и спасбросок
      if (spec.mode) tipRow(ctx, box, ['adv', 'd20'], () => rollSheet(ctx, spec));
    },
  });
}

/**
 * Проваленный спасбросок можно перебросить умением (Упорный воина): кнопка под бросками, пока есть использования.
 * Новый бросок берётся всегда (ядро: reroll {roll, via}).
 * @param {any} ctx @param {HTMLElement} box @param {string} roll @param {'fail-save'|'fail-check'} [t]
 */
export function rerollOffer(ctx, box, roll, t = 'fail-save') {
  box.replaceChildren();
  // умения «перебросить проваленный» (Упорный, Алмазная душа, Волшебное указание): цена умения, новый бросок берётся всегда
  const list = offers(ctx.hero, { t, roll }, ctx.rules).list.filter((o) => o.kind === 'act' && o.can && o.cost === 'free' && !o.cmd?.opts?.roll);
  for (const o of list) {
    const left = ctx.sheet.res?.[o.id]?.left;
    const b = btn('cond-b rr-go', () => {
      const r = ctx.play({ t: 'reroll', roll, via: o.id });
      if (r.no) { box.replaceChildren(el('p', 'roll-no', r.no.n)); return; }
      const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
      ctx.redraw();
      box.replaceChildren(el('p', 'gr-note', `${o.n}: новый бросок ${e?.total ?? ''} (${e ? diceText(e) : ''}). Берётся он, даже если хуже.`));
    });
    b.textContent = `Провалили? ${o.n}: перебросить${left !== undefined ? ` (осталось ${left})` : ''}`;
    box.append(b);
  }
}

/**
 * Провалили спасбросок или проверку — кость умения к этому же броску (Любимчик богов, Удача Тёмного): кнопка под бросками.
 * @param {any} ctx @param {HTMLElement} box @param {string} roll @param {'fail-save'|'fail-check'} t
 */
export function addOffer(ctx, box, roll, t) {
  const list = offers(ctx.hero, { t, roll }, ctx.rules).list.filter((o) => o.can && o.cmd?.opts?.roll === roll);
  for (const o of list) {
    const b = btn('cond-b rr-go', () => {
      const r = ctx.play(o.cmd);
      if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
      const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
      ctx.redraw();
      b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${e?.total ?? ''}.`));
    });
    b.textContent = `Провалили? ${o.n}: прибавить кость`;
    box.append(b);
  }
}

/** «к20: 8 (4 не в счёт)» — что выпало на кубиках. @param {any} ev */
export function diceText(ev) {
  const used = ev.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = ev.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  return `к20: ${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}


/**
 * Подписи одним размером во всём наборе: если самая длинная не влезает в своё место, все чуть уменьшаются
 * (слова не режем и не переносим). Множитель пишется в переменную `name` на `box` (0–1), `box.dataset.fit = '1'`,
 * когда подобрано с настоящим шрифтом. Пересчёт при повороте экрана и после загрузки шрифта.
 * @param {HTMLElement} box набор
 * @param {string} sel подписи внутри набора
 * @param {string} name CSS-переменная множителя, например '--ab-fit'
 * @param {(label: HTMLElement) => number} room сколько места у подписи, в точках
 * @returns {() => void} пересчитать заново (набор подписей сменился)
 */
export function fitLabels(box, sel, name, room) {
  const fit = () => {
    if (!box.isConnected) { removeEventListener('resize', fit); document.fonts?.removeEventListener?.('loadingdone', fit); return; }
    box.style.removeProperty(name);
    let k = 1;
    for (const n of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll(sel))) {
      // с запасом в 2 точки на округление
      const r = room(n) - 2;
      if (n.scrollWidth > r) k = Math.min(k, r / n.scrollWidth);
    }
    if (k < 1) box.style.setProperty(name, String(Math.floor(k * 100) / 100));
  };
  requestAnimationFrame(fit);
  const done = () => { fit(); box.dataset.fit = '1'; };
  const first = /** @type {HTMLElement | null} */ (box.querySelector(sel));
  if (document.fonts && first) {
    document.fonts.addEventListener?.('loadingdone', fit);
    document.fonts.load(getComputedStyle(first).font, first.textContent || 'Т')
      .catch(() => {})
      .then(() => requestAnimationFrame(done));
  } else requestAnimationFrame(done);
  addEventListener('resize', fit);
  return fit;
}

/**
 * Режим броска (общий для всего листа): обычный, преимущество, помеха. Ставится в шторке броска.
 * @param {any} ctx @param {() => void} redo перерисовать шторку после выбора
 */
export function modeRow(ctx, redo) {
  const mode = el('div', 'row mode ft-mode');
  mode.setAttribute('role', 'radiogroup');
  // по шкале: хуже — обычно — лучше (образец «Дневника странника»)
  for (const [v, n] of /** @type {[number, string][]} */ ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
    const b = btn('mode-b', () => { ctx.setAdv(v); redo(); });
    b.textContent = n;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(ctx.adv === v));
    if (ctx.adv === v) b.classList.add('is-on');
    mode.append(b);
  }
  return mode;
}

/**
 * Портрет героя для шапки страницы: картинка игрока (who.portrait) или первая буква имени тушью.
 * Отдельный слой: на «Персонаже» на его угол ложится щит класса доспеха.
 * @param {any} ctx
 */
export function heroPic(ctx) {
  const pic = el('div', 'ch-pic');
  const face = ctx.hero.who?.portrait;
  if (face) {
    const img = /** @type {HTMLImageElement} */ (el('img', 'ch-face'));
    img.src = face;
    img.alt = '';
    pic.append(img);
  } else pic.append(el('span', 'ch-mono', (ctx.hero.who?.name || '?').trim().charAt(0).toUpperCase()));
  return pic;
}
