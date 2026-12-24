// СТРОКА — полоска во всю ширину, одна на всё приложение (каталог 2026-12-24, СТ-1). Нужна там, где словам тесно в плитке:
// умение с описанием, запись, раса и класс в «Пути героя», герой на главной, компонент заклинания.
//
// Слева может стоять портрет, справа слово состояния и уголок: уголок значит «откроется окно». Экран говорит слова, вида не
// касается. Вид — kit.css, раздел «СТРОКА».
import { el, btn } from './tabs/parts.js';

/** Слова: строка, узел (название со справкой, знак цены) или несколько подряд. @typedef {string | Node | (string | Node)[]} Said */

/** Имя и то, что под ним: каждая строка слов своим рядом. @param {Said} n @param {Said} [s] */
function words(n, s) {
  const t = el('span', 'pk-row-t');
  const b = el('b', '');
  b.append(.../** @type {(string | Node)[]} */ ([]).concat(n));
  t.append(b);
  for (const x of /** @type {(string | Node)[]} */ ([]).concat(s || [])) t.append(typeof x === 'string' ? el('span', '', x) : x);
  return t;
}

/**
 * @param {Said} n имя @param {Said} s под ним, мелко @param {((e: MouseEvent) => void) | null} onTap
 * @param {{cls?: string, side?: string, go?: boolean, pic?: Element, href?: string, one?: boolean}} [o]
 *   side — слово справа; go — откроется окно (уголок); pic — портрет слева; href — строка-ссылка; one — описание в одну
 *   строку с «…», когда целиком оно за нажатием
 */
export function pickRow(n, s, onTap, o = {}) {
  const cls = 'pk-row' + (o.go || o.href ? ' is-go' : '') + (o.one ? ' is-one' : '') + (o.cls ? ' ' + o.cls : '');
  /** @type {HTMLElement} */
  let b;
  if (o.href) {
    b = el('a', cls);
    /** @type {HTMLAnchorElement} */ (b).href = o.href;
    b.dataset.press = '';
  } else b = btn(cls, onTap || (() => {}));
  if (o.pic) { o.pic.classList.add('pk-row-p'); b.append(o.pic); }
  b.append(words(n, s));
  if (o.side) b.append(el('span', 'pk-row-s', o.side));
  return b;
}

/**
 * Строка, в которой дело делают кнопки справа: «К этому урону можно… Сделать», «Против заклинания? Да | Нет», «− 1 +».
 * @param {Said} n @param {Said} s @param {Element[]} acts @param {string} [cls]
 */
export function workRow(n, s, acts, cls) {
  const row = el('div', 'pk-row is-work' + (cls ? ' ' + cls : ''));
  row.append(words(n, s), ...acts);
  return row;
}

/** Строки столбиком. @param {Node[]} [rows] */
export function rowList(rows = []) {
  const box = el('div', 'pk-rows');
  box.append(...rows);
  return box;
}

/**
 * Портрет: рисунок, а нет его — знак или первая буква имени. Один на строку героя, «Настройки», соратников и окно портрета.
 * Размер задаёт место.
 * @param {string | undefined} src @param {string} name @param {string} [sign] знак класса (svg, свои данные class-signs.js)
 */
export function facePic(src, name, sign) {
  const p = el('span', 'face' + (!src && sign ? ' is-sign' : ''));
  if (src) {
    const img = /** @type {HTMLImageElement} */ (el('img'));
    img.src = src;
    img.alt = '';
    p.append(img);
  } else if (sign) p.innerHTML = sign;
  else p.textContent = (name || '?').trim().charAt(0).toUpperCase();
  return p;
}
