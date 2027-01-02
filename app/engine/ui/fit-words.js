// СЛОВА В РАМЕ (Алексей 2027-01-01: «если используем не прямые углы, отступ больше делать… а если не влазит текст и не
// красиво переносить, то сокращать»). Отступ от кромки даёт скин (cover.css, --fx и --fy), места словам от этого меньше.
// Порядок один везде: 1) чуть мельче; 2) уходит украшение («›», знак); 3) ещё мельче, до 11; 4) принятое сокращение
// (SHORT_WORDS ниже). Полное слово остаётся для чтения вслух и возвращается само, когда места снова хватает.
// Файл ничего не подключает: им пользуются кнопки (buttons.js), а их берёт и главная страница.

/** Принятые сокращения слов на кнопках и бросках, от длинного к короткому: начало слова целиком, чтобы глаз узнал его сразу. @type {Record<string, string[]>} */
const SHORT_WORDS = {
  'Уход за животными': ['Уход за жив.', 'Животные'],
  Проницательность: ['Проницат.'],
  Телосложение: ['Телослож.', 'Телосл.'],
  'Ловкость рук': ['Ловк. рук'],
  Выступление: ['Выступл.'],
  Запугивание: ['Запугив.'],
  Состояния: ['Состоян.', 'Сост.'],
  'Общие действия': ['Действия'],
  Преимущество: ['Преимущ.'],
  Временные: ['Времен.'],
};

/** Вернуть полное слово. @param {HTMLElement} t */
function fullWord(t) {
  if (t.dataset.full === undefined) return;
  t.textContent = t.dataset.full;
  delete t.dataset.full;
  t.removeAttribute('title');
}

/**
 * Слово внутри рамы: мельче, не вошло — сокращение; ни одно не вошло — полное слово мелко, переносом.
 * @param {HTMLElement} t @param {() => boolean} cut не входит ли сейчас @param {number} [min] мельче этого шрифта нельзя
 * @param {boolean} [short] можно ли сокращать @returns {boolean} вошло ли
 */
export function fitWord(t, cut, min = 11, short = true) {
  fullWord(t);
  const shrink = () => {
    t.style.removeProperty('font-size');
    let px = parseFloat(getComputedStyle(t).fontSize) || 12;
    while (cut() && px - 0.5 >= min) { px -= 0.5; t.style.fontSize = `${px}px`; }
    return !cut();
  };
  if (shrink()) return true;
  const full = t.textContent || '', clean = full.replace(/\u00AD/g, '');
  for (const s of (short && SHORT_WORDS[clean]) || []) {
    t.textContent = s;
    if (shrink()) { t.dataset.full = full; t.title = clean; return true; }
  }
  t.textContent = full;
  return shrink();
}

/** Переход (buttons.js footBtn): слова внутри рамы. @param {HTMLElement} b */
function fitFoot(b) {
  const box = /** @type {HTMLElement | null} */ (b.querySelector('.foot-t')), n = /** @type {HTMLElement | null} */ (b.querySelector('.foot-n'));
  if (!box || !n || !b.clientWidth) return;
  const words = !n.firstElementChild; // «Усиления · 4 / К броскам» состоит из двух частей, их не трогать
  b.classList.remove('is-tight', 'is-tighter');
  const cut = () => box.scrollWidth > box.clientWidth + 0.5 || box.offsetHeight > b.clientHeight;
  if (words) fullWord(n);
  n.style.removeProperty('font-size');
  if (!cut()) return;
  if (words && fitWord(n, cut, 12, false)) return;
  b.classList.add('is-tight');
  if (!cut() || (words && fitWord(n, cut, 11, false))) return;
  b.classList.add('is-tighter');
  if (cut() && words) fitWord(n, cut);
}

/** Плитка числа (nums.js): слово над числом. Броски шторки ровняет kit.js fitRolls: у них один размер на весь лист. @param {HTMLElement} b */
function fitNum(b) {
  const t = /** @type {HTMLElement | null} */ (b.querySelector('.num-l > .num-lt'));
  if (!t || t.firstElementChild || !b.clientWidth) return;
  fitWord(t, () => t.scrollWidth > t.clientWidth + 0.5);
}

/** Один наблюдатель на все: сработает, когда деталь встала на экран, сменила ширину или скин сменил раму. */
const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((list) => {
  for (const e of list) { const b = /** @type {HTMLElement | null} */ (e.target.closest('.foot-b')); if (b) fitFoot(b); else fitNum(/** @type {HTMLElement} */ (e.target)); }
});

/** Слова сменились, а ширина та же (сцена вернула детали новое нутро): уместить ещё раз. @param {HTMLElement} b */
export const refit = (b) => (b.matches('.foot-b') ? fitFoot(b) : fitNum(b));

/** @template {HTMLElement} T @param {T} b @returns {T} */
export function keepFit(b) {
  watch?.observe(b);
  return b;
}
