// «Крупно и под палец» (отчёт проверки 2026-12-18, шаг 5): текст не мельче 11 точек, нажимаемое не меньше 44 точек.
// Сканер выполняется в странице и отдаёт нарушителей. Исключения для того, что мелким задумано
// (значки-метки, декоративное), помечаются атрибутом data-small с причиной.
// Заодно третий закон: всё нажимаемое и все поля собраны из деталей каталога (engine/ui/parts-list.js).

import { PARTS } from '../../engine/ui/parts-list.js';

const MIN_FONT = 11;
const MIN_TAP = 44;
/** Что передать сканеру; parts — классы каталога: нажимаемое и поле без такого класса сделано мимо общей детали. */
export const SCAN = { minFont: MIN_FONT, minTap: MIN_TAP, parts: Object.keys(PARTS) };

/** Выполняется в странице. @returns {{ kind: 'font'|'tap'|'мимо каталога', sel: string, text: string, v: string }[]} */
export function scanTouch(/** @type {typeof SCAN} */ o) {
  const vis = (/** @type {Element} */ e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert], [data-small]');
  };
  const name = (/** @type {Element} */ e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''}`;
  /** @type {{ kind: 'font'|'tap'|'мимо каталога', sel: string, text: string, v: string }[]} */
  const out = [];
  const seen = new Set();
  const root = document.body;
  // текст: у элемента есть собственный видимый текст
  for (const e of root.querySelectorAll('*')) {
    if (!vis(e)) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && /\S/.test(n.textContent || ''));
    if (!own) continue;
    if (/^(SCRIPT|STYLE|SVG|CANVAS)$/i.test(e.tagName)) continue;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs > 0 && fs < o.minFont - 0.01) {
      const k = 'f' + name(e) + fs.toFixed(1);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ kind: 'font', sel: name(e), text: (e.textContent || '').trim().slice(0, 28), v: fs.toFixed(2) });
    }
  }
  // нажимаемое: палец попадает в кнопку, если в 44-точечной зоне вокруг её середины нажатие достаётся ей самой
  // (зону можно расширить невидимой подкладкой ::after, но не за счёт соседней кнопки)
  const TAP = 'button, a[href], [role=button], [role=tab], input:not([type=hidden]):not([type=range]), select, textarea, summary, [tabindex="0"]';
  /** Ближайшая прокрутка по высоте, в которой лежит кнопка. */
  const scroller = (/** @type {Element} */ e) => {
    for (let p = e.parentElement; p && p !== root; p = p.parentElement) {
      if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
    }
    return null;
  };
  const hit = (/** @type {Element} */ e, /** @type {number} */ x, /** @type {number} */ y) => {
    if (x < 0 || y < 0 || x > innerWidth - 1 || y > innerHeight - 1) return true; // за краем экрана не проверить
    // край прокрутки срезает кнопку, пока её не долистали: та же граница, что край экрана (только с той стороны, куда ещё есть куда листать)
    const box = scroller(e);
    if (box) {
      const b = box.getBoundingClientRect();
      if (y >= b.bottom - 1 && box.scrollTop + box.clientHeight < box.scrollHeight - 1) return true;
      if (y <= b.top && box.scrollTop > 0) return true;
    }
    const h = document.elementFromPoint(x, y);
    return !!h && (e === h || e.contains(h));
  };
  for (const e of root.querySelectorAll(TAP)) {
    if (!vis(e)) continue;
    if (!o.parts.some((c) => e.classList.contains(c)) && !seen.has('c' + name(e))) {
      seen.add('c' + name(e));
      out.push({ kind: 'мимо каталога', sel: name(e), text: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24), v: 'возьмите готовую деталь: engine/ui/parts-list.js' });
    }
    const r = e.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!hit(e, cx, cy)) continue; // закрыта другой деталью (шторкой, окном): сейчас не нажимается
    // ссылка внутри строки текста (тег a или нажимаемое слово описания): по правилам доступности размер ей не нужен
    if (getComputedStyle(e).display === 'inline' && (e.tagName === 'A' || e.tagName === 'SPAN')) continue;
    // как далеко от каждого края нажатие ещё достаётся кнопке (шаг 1 точка, не дальше 44)
    const reach = (/** @type {number} */ dx, /** @type {number} */ dy, /** @type {number} */ x0, /** @type {number} */ y0) => {
      let d = 0;
      while (d < o.minTap && hit(e, x0 + dx * (d + 1), y0 + dy * (d + 1))) d += 1;
      return d;
    };
    const w = r.width + reach(-1, 0, r.left, cy) + reach(1, 0, r.right, cy);
    const h = r.height + reach(0, -1, cx, r.top) + reach(0, 1, cx, r.bottom);
    if (w >= o.minTap - 0.5 && h >= o.minTap - 0.5) continue;
    const k = 't' + name(e) + Math.round(r.width) + 'x' + Math.round(r.height);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ kind: 'tap', sel: name(e), text: (e.textContent || /** @type {HTMLInputElement} */ (e).placeholder || e.getAttribute('aria-label') || '').trim().slice(0, 24), v: `${Math.round(r.width)}×${Math.round(r.height)}` });
  }
  return out;
}

/** @param {import('playwright').Page} page */
export const badTouch = (page) => page.evaluate(scanTouch, SCAN);
