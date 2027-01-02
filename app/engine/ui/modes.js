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
// ПОЛОВИНКИ ВЕЗДЕ (каталог 2026-12-24, ВК-2): та же деталь стоит всюду, где выбирают одно из нескольких — в «Настройках»,
// у вида урона, у категории записи, у «Прошло время». Много вариантов — тот же желобок в несколько рядов. Можно отметить
// несколько (состояния на враге, цели заклинания) — manySwitch: желобок тот же, пластинка своя у каждой отмеченной части.
// Сколько частей в ряду, решает замер: слова не входят — буквы чуть мельче, не входят и так — частей в ряду меньше.
//
// Стили: modes.css. Проверка: tests/ui/modes.test.js.

import { el, btn } from './tabs/parts.js';
import { fitWord } from './fit-words.js';

/**
 * Часть переключателя: v — значение, n — слово, by — мелко под словом, чьё умение включило режим, cls — свой цвет
 * (is-adv, is-dis), ic — значок перед словом, data — пометки для проверок и справки, on — отмечена (manySwitch),
 * fix — отмечена всегда, не нажимается (manySwitch).
 * @typedef {{v: any, n: string | HTMLElement, by?: string, cls?: string, ic?: Element | null, data?: Record<string, string>, on?: boolean, fix?: boolean}} ModePart
 */

/**
 * @param {ModePart[]} parts @param {any} now выбранное значение; нет такого среди частей — не выбрано ничего
 * @param {(v: any) => void} set зовётся после того, как пластинка тронулась; второе нажатие при o.off даёт undefined
 * @param {{label: string, hide?: boolean, off?: boolean, again?: boolean, key?: string, cols?: number}} o label — что выбирают;
 *   hide — подпись только для чтения с экрана; off — повторное нажатие снимает выбор; again — повторное нажатие тоже дело
 *   («прошло ещё 10 минут»); key — имя для проверок (data-modes); cols — частей в ряду, если их много
 */
export function modeSwitch(parts, now, set, o) {
  const { wrap, row, bs, place } = groove(parts, o, (p) => {
    const next = cur === p.v ? (o.off ? undefined : cur) : p.v;
    if (next === cur && !o.again) return;
    cur = next;
    show();
    set(cur);
  });
  row.setAttribute('role', o.off ? 'group' : 'radiogroup');
  const plate = el('i', 'mode-sw-k');
  row.prepend(plate);
  let cur = now;
  function show() {
    const i = parts.findIndex((p) => p.v === cur);
    bs.forEach((b, j) => {
      b.classList.toggle('is-on', i === j);
      if (!o.off) b.setAttribute('role', 'radio');
      b.setAttribute(o.off ? 'aria-pressed' : 'aria-checked', String(i === j));
    });
    plate.className = ['mode-sw-k', i < 0 ? 'is-none' : '', parts[i]?.cls || ''].filter(Boolean).join(' ');
    place(i);
  }
  show();
  SHOW.set(wrap, (v) => { if (v !== cur) { cur = v; show(); } });
  return wrap;
}

/**
 * Отметить можно несколько. Что отмечено, помнит сам переключатель (part.on) и говорит экрану про каждое нажатие.
 * @param {ModePart[]} parts @param {(v: any, on: boolean) => void} set
 * @param {{label: string, hide?: boolean, key?: string, cols?: number}} o
 */
export function manySwitch(parts, set, o) {
  const have = new Set(parts.filter((p) => p.on || p.fix).map((p) => p.v));
  const { wrap, row, bs } = groove(parts, o, (p) => {
    if (p.fix) return;
    if (!have.delete(p.v)) have.add(p.v);
    show();
    set(p.v, have.has(p.v));
  });
  row.classList.add('is-many');
  row.setAttribute('role', 'group');
  function show() {
    bs.forEach((b, j) => { const on = have.has(parts[j].v); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
  }
  parts.forEach((p, j) => { if (p.fix) /** @type {HTMLButtonElement} */ (bs[j]).disabled = true; });
  show();
  SHOW.set(wrap, (/** @type {Iterable<any>} */ vs) => { have.clear(); for (const v of vs) have.add(v); show(); });
  return wrap;
}

/**
 * Желобок с частями: подпись, ряд, кнопки. Общий для «одно из нескольких» и «отметить несколько».
 * @param {ModePart[]} parts @param {{label: string, hide?: boolean, key?: string, cols?: number}} o @param {(p: ModePart) => void} tap
 */
function groove(parts, o, tap) {
  const wrap = el('div', 'mode-sw');
  // выбор режима — часть карточки, в полосу дел шторки не поднимается (drawer.js STAY)
  wrap.dataset.stay = '';
  if (o.key) wrap.dataset.modes = o.key;
  if (!o.hide) wrap.append(el('span', 'mode-sw-t', o.label));
  const row = el('div', 'mode-sw-r');
  row.setAttribute('aria-label', o.label);
  /** @type {HTMLElement[]} */
  const bs = parts.map((p) => {
    const b = btn('mode-sw-b', () => tap(p));
    b.dataset.mode = String(p.v);
    Object.assign(b.dataset, p.data || {});
    const n = typeof p.n === 'string' ? el('span', 'mode-sw-n', p.n) : p.n;
    if (p.ic) n.prepend(p.ic);
    b.append(n);
    if (p.by) b.append(el('small', 'mode-sw-by', p.by));
    return b;
  });
  row.append(...bs);
  wrap.append(row);
  const want = Math.min(parts.length, o.cols || (parts.length > 5 ? 3 : parts.length));
  let at = 0, per = want;
  /** Где стоит пластинка: ряд и место в нём. @param {number} i */
  const place = (i) => {
    if (i >= 0) at = i;
    row.style.setProperty('--i', String(at % per));
    row.style.setProperty('--r', String(Math.floor(at / per)));
  };
  const cols = (/** @type {number} */ n) => {
    per = n;
    row.style.setProperty('--n', String(n));
    row.style.setProperty('--rows', String(Math.ceil(parts.length / n)));
    row.classList.toggle('is-rows', parts.length > n);
    place(-1);
  };
  cols(want);
  if (parts.length > 1) fitOn(row, bs, want, cols);
  return { wrap, row, bs, place };
}

/** Слово части: целое, а не входит — сокращение. @param {HTMLElement} b @param {() => boolean} cut */
function wordIn(b, cut) {
  const n = /** @type {HTMLElement | null} */ (b.querySelector('.mode-sw-n'));
  if (n && !n.firstElementChild) fitWord(n, cut);
}

/**
 * Слова не входят в часть: сначала буквы мельче, потом сокращение (fit-words.js), потом частей в ряду меньше. Мерка — до первого кадра и при смене ширины.
 * @param {HTMLElement} row @param {HTMLElement[]} bs @param {number} want @param {(n: number) => void} cols
 */
function fitOn(row, bs, want, cols) {
  const wide = (/** @type {HTMLElement} */ b) => b.scrollWidth > b.clientWidth + 1, over = () => bs.some(wide);
  let was = '';
  const size = new ResizeObserver(() => {
    // ширина ряда и кромка рамы: скин сменили, места словам стало другое
    const w = row.clientWidth && `${row.clientWidth} ${getComputedStyle(row).getPropertyValue('--safe-x-half')}`;
    if (!w || w === was) return;
    was = w;
    for (let n = want; n >= 1; n--) {
      // одна часть сиротой на втором ряду хуже, чем два ровных ряда
      if (n > 2 && n < want && bs.length === n + 1) continue;
      cols(n);
      row.classList.remove('is-tight');
      for (const b of bs) { b.classList.remove('is-long'); wordIn(b, () => false); }
      if (!over()) return;
      row.classList.add('is-tight');
      for (const b of bs) b.classList.toggle('is-long', wide(b));
      if (!over()) return;
      for (const b of bs) wordIn(b, () => wide(b));
      if (!over()) return;
    }
  });
  size.observe(row);
  // часть желобка меняет поле вместе со скином, сам желобок нет
  size.observe(bs[0]);
}

/** @type {WeakMap<HTMLElement, (v: any) => void>} */
const SHOW = new WeakMap();

/** Передвинуть пластинку без нажатия: лист докрутили рукой, и под глазами уже другая часть. У manySwitch — перечень отмеченных. @param {HTMLElement} sw @param {any} v */
export const modeShow = (sw, v) => SHOW.get(sw)?.(v);
