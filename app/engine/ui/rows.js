// СТРОКА — полоска во всю ширину, одна на всё приложение (каталог 2026-12-24, СТ-1). Нужна там, где словам тесно в плитке:
// умение с описанием, запись, раса и класс в «Пути героя», герой на главной, компонент заклинания.
//
// Слева может стоять портрет, справа слово состояния и уголок: уголок значит «откроется окно». Экран говорит слова, вида не
// касается. Вид — kit.css, раздел «СТРОКА».
import { el, btn } from './tabs/parts.js';

/**
 * @param {string} n имя @param {string} s под ним, мелко @param {((e: MouseEvent) => void) | null} onTap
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
  const t = el('span', 'pk-row-t');
  t.append(el('b', '', n));
  if (s) t.append(el('span', '', s));
  b.append(t);
  if (o.side) b.append(el('span', 'pk-row-s', o.side));
  return b;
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
