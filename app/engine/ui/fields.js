// ПОЛЯ — одни на всё приложение (каталог 2026-12-24, ПО-1, ПО-2, ПО-5).
//
//  • textField, textArea — поле, в которое пишут: тёмное, скруглённое, высота 44. Буквы 16 точек: мельче айфон увеличивает
//    весь экран при нажатии.
//  • findBox — поиск: то же поле с лупой.
//  • countRow — сколько штук: одна строка на сумку, «Отдать», запасы партии (ВП-53).
//  • stepRow — счёт: минус и плюс по краям, посередине число и что оно значит.
//
// Экран говорит слова, вида не касается. Вид — kit.css, раздел «ПОЛЯ».
import { el } from './tabs/parts.js';
import { lineIcon } from './icons.js';
import { workRow } from './rows.js';
import { stepBtn } from './kit.js';
import { num } from './words.js';

/** @typedef {{hint?: string, label?: string, value?: string, max?: number, name?: string, cls?: string}} FieldOpts */

/** @template {HTMLInputElement | HTMLTextAreaElement} T @param {T} f @param {FieldOpts} o @returns {T} */
function dress(f, o) {
  if (o.hint) f.placeholder = o.hint;
  if (o.label) f.setAttribute('aria-label', o.label);
  if (o.value !== undefined) f.value = o.value;
  if (o.max) f.maxLength = o.max;
  if (o.name) f.name = o.name;
  return f;
}

/**
 * Строка для текста или числа.
 * @param {FieldOpts & {num?: {min?: number, max?: number, step?: number}}} [o] num — число: цифровая клавиатура, крупные цифры;
 *   label — о чём поле, для чтения с экрана (не нужно, когда над полем есть подпись)
 */
export function textField(o = {}) {
  const f = dress(/** @type {HTMLInputElement} */ (el('input', 'fld' + (o.num ? ' fld-num' : '') + (o.cls ? ' ' + o.cls : ''))), o);
  f.type = o.num ? 'number' : 'text';
  f.autocomplete = 'off';
  if (o.num) {
    f.inputMode = o.num.step ? 'decimal' : 'numeric';
    f.enterKeyHint = 'done';
    f.min = String(o.num.min ?? 0);
    if (o.num.max !== undefined) f.max = String(o.num.max);
    if (o.num.step) f.step = String(o.num.step);
  }
  return f;
}

/** Поле числа: крупное, цифровая клавиатура. @param {string} label */
export function numField(label) {
  const lab = el('label', 'ft-num');
  lab.append(el('span', 'tk-field-n', label));
  const inp = textField({ num: { max: 999 } });
  lab.append(inp);
  return { lab, inp };
}

/** Поле для нескольких строк. @param {FieldOpts & {rows?: number}} [o] */
export function textArea(o = {}) {
  const f = dress(/** @type {HTMLTextAreaElement} */ (el('textarea', 'fld fld-area' + (o.cls ? ' ' + o.cls : ''))), o);
  f.rows = o.rows || 5;
  return f;
}

/**
 * Поиск: поле с лупой.
 * @param {string} hint @param {(q: string) => void} onInput
 * @param {FieldOpts & {boxCls?: string}} [o] cls — класс самого поля, boxCls — места, где оно стоит
 */
export function findBox(hint, onInput, o = {}) {
  const box = el('label', 'fld fld-find' + (o.boxCls ? ' ' + o.boxCls : ''));
  const inp = dress(/** @type {HTMLInputElement} */ (el('input', 'fld-q' + (o.cls ? ' ' + o.cls : ''))), { label: hint, ...o, hint });
  inp.type = 'search';
  inp.autocomplete = 'off';
  inp.addEventListener('input', () => onInput(inp.value));
  box.append(lineIcon('act-search', 'fld-ic'), inp);
  return { el: box, inp };
}

/**
 * Счёт: минус слева, плюс справа, посередине число и слово о нём. Шаги приходят слева направо поровну: [−, +] или
 * [−10, −1, +1, +10].
 * @param {HTMLElement[]} steps кнопки kit.js stepBtn @param {string | Node | null} v число или слова посередине
 * @param {{w?: string | Node, cls?: string}} [o] w — мелкие слова под числом
 */
export function stepRow(steps, v, o = {}) {
  const row = el('div', 'step-r' + (o.cls ? ' ' + o.cls : ''));
  const half = steps.length / 2;
  const side = (/** @type {HTMLElement[]} */ list) => { const b = el('span', 'step-r-b'); b.append(...list); return b; };
  const mid = el('span', 'step-m');
  if (typeof v === 'string') mid.append(el('b', 'step-v', v));
  else if (v) mid.append(v);
  if (o.w) { const w = el('small', 'step-w'); w.append(o.w); mid.append(w); }
  row.append(side(steps.slice(0, half)), mid, side(steps.slice(half)));
  return row;
}

/**
 * Счёт в строке списка: слева слова, справа «− 1 +» («Сколько штук» под «Ещё» у вещи).
 * @param {string} n @param {[HTMLElement, HTMLElement]} steps минус и плюс @param {string} v @param {string} [cls]
 */
export function stepLine(n, steps, v, cls) {
  return workRow(n, '', [steps[0], el('b', 'step-v', v), steps[1]], 'is-step' + (cls ? ' ' + cls : ''));
}

/**
 * СКОЛЬКО ШТУК — одна деталь на все окна, где считают вещи. Много — −10 −1 +1 +10, как у монет; мало — «− 1 +» в строке.
 * С пределом шаг +10 доводит до конца стопки: двадцать стрел это два нажатия.
 * @param {{n: number, set: (n: number) => void, max?: number, many?: boolean, off?: boolean, line?: string, w?: string}} o
 *   max — больше не выбрать; нет его — число правят как есть, и шаг, который не помещается, погашен;
 *   line — слова строки, w — мелкие слова под числом
 */
export function countRow(o) {
  const { n, max } = o, many = o.many ?? (max ?? 0) > 10;
  const by = (/** @type {number} */ d) => {
    const to = max === undefined ? n + d : Math.max(1, Math.min(max, n + d)), word = d < 0 ? 'Меньше' : 'Больше';
    return stepBtn(d, () => o.set(to), { num: many, off: !!o.off || to < 1 || to === n, say: many ? `${word} на ${Math.abs(d)}` : word });
  };
  const of = max === undefined ? '' : ` из ${num(max)}`;
  return many ? stepRow([-10, -1, 1, 10].map(by), num(n), { w: (o.w ?? 'штук') + of, cls: 'bg-count' }) : stepLine((o.line ?? 'Сколько') + (max === 1 ? '' : of), [by(-1), by(1)], num(n), 'bg-count');
}
