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
  // состояния на кнопке «Состояния»: рядом ещё «+4»
  Ослеплённый: ['Ослеплён', 'Ослепл.', 'Ослеп.', 'Осл.'], Очарованный: ['Очарован', 'Очаров.', 'Очар.', 'Оча.'], Оглохший: ['Оглох', 'Огл.'], Испуганный: ['Испуган', 'Испуг.', 'Исп.'],
  Схваченный: ['Схвачен', 'Схвач.', 'Схв.'], Недееспособный: ['Недееспос.', 'Недеесп.', 'Недеес.', 'Недее.', 'Нед.'], Невидимый: ['Невидим', 'Невид.', 'Нев.'], Парализованный: ['Парализован', 'Парализ.', 'Парал.', 'Пар.'],
  Окаменевший: ['Окаменел', 'Окамен.', 'Окам.', 'Ока.'], Отравленный: ['Отравлен', 'Отравл.', 'Отрав.', 'Отр.'], 'Сбитый с ног': ['Сбит с ног', 'Сбит'], Опутанный: ['Опутан', 'Опут.', 'Опу.'],
  Ошеломлённый: ['Ошеломлён', 'Ошелом.', 'Ошел.', 'Оше.'], Бессознательный: ['Без сознания', 'Бессозн.', 'Бессоз.', 'Бесс.', 'Бес.'], Истощение: ['Истощ.', 'Ист.'],
};

/** Вернуть полное слово. @param {HTMLElement} t */
function fullWord(t) {
  if (t.dataset.full === undefined) return;
  t.textContent = t.dataset.full;
  delete t.dataset.full;
  t.removeAttribute('title');
}

/**
 * Слово внутри рамы: мельче, не вошло — сокращение; ни одно не вошло — полное слово мелко, переносом; не вошло и оно — самое короткое.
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
  const full = t.textContent || '', clean = full.replace(/\u00AD/g, ''), list = (short && SHORT_WORDS[clean]) || [];
  const brief = (/** @type {string} */ s) => { t.textContent = s; return shrink(); };
  const keep = (/** @type {boolean} */ ok) => { t.dataset.full = full; t.title = clean; return ok; };
  for (const s of list) if (brief(s)) return keep(true);
  if (brief(full) || !list.length) return !cut();
  // мешает не только это слово (рядом тесно соседу): остаётся самое короткое, дальше место уступает сосед
  return keep(brief(list[list.length - 1]));
}

/** Переход (buttons.js footBtn): слова внутри рамы. @param {HTMLElement} b */
function fitFoot(b) {
  const box = /** @type {HTMLElement | null} */ (b.querySelector('.foot-t')), n = /** @type {HTMLElement | null} */ (b.querySelector('.foot-n'));
  if (!box || !n || !b.clientWidth) return;
  const words = !n.firstElementChild; // «Усиления · 4 / К броскам» состоит из двух частей, их не трогать
  b.classList.remove('is-tight', 'is-tighter');
  // по высоте место тоже даёт рама: три строки в кнопку с кромкой не входят
  const room = b.clientHeight - 2 * (parseFloat(getComputedStyle(b).getPropertyValue('--fy')) || 0);
  const cut = () => box.scrollWidth > box.clientWidth + 0.5 || box.offsetHeight > room;
  if (words) fullWord(n);
  n.style.removeProperty('font-size');
  const on = /** @type {HTMLElement | null} */ (b.querySelector('.foot-on > span'));
  if (on) { on.parentElement?.classList.remove('is-line'); fullWord(on); }
  if (!cut()) return;
  // под словом стоит включённое: сперва оно, одной строкой и короче («Отравл. +4»), имя кнопки остаётся целым
  if (on) {
    const line = /** @type {HTMLElement} */ (on.parentElement);
    line.classList.add('is-line');
    if (!fitWord(on, () => line.scrollWidth > line.clientWidth + 0.5)) { line.classList.remove('is-line'); fitWord(on, cut); }
    if (!cut()) return;
  }
  if (words && fitWord(n, cut, 12, false)) return;
  b.classList.add('is-tight');
  if (!cut() || (words && fitWord(n, cut, 11, false))) return;
  b.classList.add('is-tighter');
  if (cut() && words) fitWord(n, cut);
}

const spills = (/** @type {HTMLElement} */ t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
/**
 * Названия бросков (kit.js rollTile): одной строкой, чуть мельче, потом сокращение; нет его — по слогам в две.
 * @param {HTMLElement[]} all названия
 */
export function fitRollWords(all) {
  for (const t of all) { t.classList.add('is-line'); t.style.fontSize = ''; }
  // замер всех разом, потом подгонка только тех, кто не вошёл или был сокращён раньше
  const long = all.filter((t) => t.dataset.full !== undefined || spills(t));
  for (const t of long) if (!fitWord(t, () => spills(t))) { t.classList.remove('is-line'); fitWord(t, () => spills(t), 11, false); }
}

/** Плитка числа (nums.js): слово над числом. Броски левой шторки ровняет kit.js fitRolls разом, сразу на весь лист. @param {HTMLElement} b */
function fitNum(b) {
  const t = /** @type {HTMLElement | null} */ (b.querySelector('.num-l > .num-lt'));
  if (!t || t.firstElementChild || !b.clientWidth) return;
  if (b.matches('.side-r')) {
    if (b.closest('.side2')) return;
    fitRollWords([t]);
    // «+3 на зрение»: добавка рядом с числом тоже не заходит на раму
    const v = /** @type {HTMLElement | null} */ (b.querySelector('.num-v')), u = /** @type {HTMLElement | null} */ (v?.querySelector('.num-u')), cs = getComputedStyle(b);
    const room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!v || !u || u.firstElementChild) return;
    // мельче уже нельзя, а место кончилось: сближаются число и добавка, иначе на другом телефоне слово встаёт на кромку
    v.style.removeProperty('gap');
    const cut = () => v.scrollWidth > room + 0.5 || v.offsetWidth > room + 0.5;
    if (!fitWord(u, cut)) v.style.gap = '2px';
    return;
  }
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
