// ПЕРЕКЛЮЧАТЕЛЬ РЕЖИМА — одна деталь на всё приложение (Алексей 2026-12-23, окно «Скимитар»: «ударить вблизи,
// бросить, использовать: что они такие… создаётся впечатление, что использовать это третья кнопка»).
//
// Режим и дело не должны быть похожи. Режим — желобок с пластинкой: части утоплены в одну общую щель, своей рамки
// у них нет, выбранную держит пластинка. Дело — отдельная зелёная кнопка ниже (parts.js useBtn), и на ней написано,
// что случится от нажатия («Ударить», «Бросить»). Переключатель ничего не начинает, он меняет только то, что
// написано в карточке. Слова частей отвечают на вопрос подписи («Как бить: вблизи / броском»), а не приказывают.
//
// Что происходит от нажатия: палец толкает пластинку, она едет по желобку до упора в край и останавливается с
// коротким отскоком. Желобок неподвижен, больше ничего не движется.
//
// Стили: modes.css. Проверка: tests/ui/modes.test.js.

import { el, btn } from './tabs/parts.js';

/**
 * Часть переключателя: v — значение, n — слово, by — мелко под словом, чьё умение включило режим, cls — свой цвет
 * (is-adv, is-dis).
 * @typedef {{v: any, n: string, by?: string, cls?: string}} ModePart
 */

/**
 * @param {ModePart[]} parts @param {any} now выбранное значение; нет такого среди частей — не выбрано ничего
 * @param {(v: any) => void} set зовётся после того, как пластинка тронулась; второе нажатие при o.off даёт undefined
 * @param {{label: string, hide?: boolean, off?: boolean, key?: string}} o label — что выбирают; hide — подпись только
 *   для чтения с экрана; off — повторное нажатие снимает выбор; key — имя для проверок (data-modes)
 */
export function modeSwitch(parts, now, set, o) {
  const wrap = el('div', 'mode-sw');
  // выбор режима — часть карточки, в полосу дел шторки не поднимается (drawer.js STAY)
  wrap.dataset.stay = '';
  if (o.key) wrap.dataset.modes = o.key;
  if (!o.hide) wrap.append(el('span', 'mode-sw-t', o.label));
  const row = el('div', 'mode-sw-r');
  row.setAttribute('role', o.off ? 'group' : 'radiogroup');
  row.setAttribute('aria-label', o.label);
  row.style.setProperty('--n', String(parts.length));
  const plate = el('i', 'mode-sw-k');
  row.append(plate);
  let cur = now;
  /** @type {HTMLElement[]} */
  const bs = parts.map((p) => {
    const b = btn('mode-sw-b', () => {
      const next = cur === p.v ? (o.off ? undefined : cur) : p.v;
      if (next === cur) return;
      cur = next;
      show();
      set(cur);
    });
    b.dataset.mode = String(p.v);
    if (!o.off) b.setAttribute('role', 'radio');
    b.append(el('span', 'mode-sw-n', p.n));
    if (p.by) b.append(el('small', 'mode-sw-by', p.by));
    return b;
  });
  row.append(...bs);
  function show() {
    const i = parts.findIndex((p) => p.v === cur);
    bs.forEach((b, j) => {
      b.classList.toggle('is-on', i === j);
      b.setAttribute(o.off ? 'aria-pressed' : 'aria-checked', String(i === j));
    });
    plate.className = ['mode-sw-k', i < 0 ? 'is-none' : '', parts[i]?.cls || ''].filter(Boolean).join(' ');
    if (i >= 0) row.style.setProperty('--i', String(i));
  }
  show();
  wrap.append(row);
  SHOW.set(wrap, (v) => { if (v !== cur) { cur = v; show(); } });
  return wrap;
}

/** @type {WeakMap<HTMLElement, (v: any) => void>} */
const SHOW = new WeakMap();

/** Передвинуть пластинку без нажатия: лист докрутили рукой, и под глазами уже другая часть. @param {HTMLElement} sw @param {any} v */
export const modeShow = (sw, v) => SHOW.get(sw)?.(v);
