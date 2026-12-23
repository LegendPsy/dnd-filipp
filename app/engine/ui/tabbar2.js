// ВЕРСИЯ 2.0 нижней панели вкладок «Вкладки одного листа» (Алексей 2026-12-23: «…и нижнюю панельку, там где вот эти
// вот наши вкладки сами»; вид придуман тредом без согласования картинок, выбирается в «Настройках» → «Вид приложения»).
//
// Что было не так в нынешней панели:
//   — открытая вкладка шире остальных: открыл другую, и все места внизу сдвинулись, палец не запоминает, где что;
//   — слово есть только у открытой, остальные надо узнавать по значку;
//   — «Отыгрыш» и «Экипировка» живут на обороте монеток, и внизу ничто об этом не говорит;
//   — вкладка нарисована той же плиткой, что умение или кнопка: переход не отличается от дела.
//
// Как в 2.0:
//   — МЕСТО ПОСТОЯННОЕ: ширина вкладки не зависит от того, какая открыта. Ряд меняется, только когда меняется состав
//     (появились призванные) или игрок сам переставил вкладки;
//   — СЛОВО У КАЖДОЙ. Три раскладки, выбирает замер (names): even — все одной ширины; own — слова длинные, каждая вкладка
//     шириной по своему слову; on — слова не входят даже так («Все сразу»: шесть-семь вкладок на узком телефоне): слово
//     у открытой, только здесь ряд чуть сдвигается, как в нынешней панели;
//   — ОТКРЫТАЯ ВКЛАДКА — ЧАСТЬ ЛИСТА: тот же материал, без черты между ними, как ярлычок у листа картотеки. Остальные
//     лежат на столе без рамок. Плиток и кнопок в панели нет, спутать её с умениями нельзя;
//   — ДВУСТОРОННЯЯ ВИДНА: у «Персонажа» и «Предметов» значок лежит на монетке, а из-за её края выглядывает маленький
//     значок второй стороны. В бою «Отыгрыш» спрятан — и второй стороны у монетки не видно.
// Что осталось как было (просьбы Алексея): переворот вторым нажатием, «Монетками / Все сразу», перестановка удержанием,
// красная «В бою», второе нажатие на «Бой». Высота панели та же, экраны над ней не меняются.
//
// Движение (скилл physical-truth-effects). Причина — палец. Нажатие вдавливает значок и слово, а не весь ярлычок: он
// держится за лист. Переворот: палец толкнул монетку, она подлетает на 7 точек, встаёт ребром и ложится другой
// стороной; маленькая сидит на той же оси и поворачивается с ней вместе, не подлетая. Значки и слово меняются в миг,
// когда обе стоят ребром. Ярлычок на месте. Больше ничего не движется, ничего не мигает.
//
// Раскладка и облик: tabbar2.css. Проверка: tests/ui/tabbar2.test.js.
import { icon } from './icons.js';
import { isV2 } from './ver.js';

/** Поля слова внутри вкладки, точек на обе стороны вместе. */
const PAD = 6;
/** Меньше нажимаемое не бывает. */
const MIN = 44;

/**
 * Какая раскладка слов входит в полосу.
 * @param {number[]} words ширина слова каждой видимой вкладки (у монетки — длинной из двух сторон)
 * @param {number} room ширина полосы
 * @returns {'even' | 'own' | 'on'}
 */
export function namesFor(words, room) {
  if (!words.length || Math.max(...words) + PAD <= room / words.length) return 'even';
  return words.reduce((s, w) => s + Math.max(MIN, w + PAD), 0) <= room ? 'own' : 'on';
}

/**
 * @param {HTMLElement} app корень листа
 * @param {HTMLElement} bar полоса вкладок (кнопки .tab)
 * @param {{ other: (b: HTMLElement) => ({n: string, icon: string, off?: boolean} | null) }} o
 *   other — обратная сторона монетки, лежащей на кнопке (off — сейчас спрятана боем); не монетка — null
 */
export function mountBar2(app, bar, o) {
  const shown = () => /** @type {HTMLElement[]} */ ([...bar.querySelectorAll('.tab')]).filter((b) => !b.hidden);
  /** @param {HTMLElement} b */
  const label = (b) => /** @type {HTMLElement} */ (b.querySelector('.tab-n'));
  let measured = '';

  /** Маленький значок второй стороны за краем монетки. @param {HTMLElement} b */
  function side(b) {
    const old = /** @type {HTMLElement | null} */ (b.querySelector('.tab-rev'));
    const t = isV2() ? o.other(b) : null;
    if (!t || t.off) { old?.remove(); return; }
    if (old?.dataset.icon === t.icon) return;
    const rev = document.createElement('span');
    rev.className = 'tab-rev';
    rev.dataset.icon = t.icon;
    rev.append(icon(t.icon, 'tab-rev-ic'));
    old?.remove();
    b.prepend(rev); // раньше монетки: она лежит сверху и закрывает его край
  }

  /** Крайняя ли вкладка открыта: у листа там прямой угол, ярлычок продолжает его край. */
  function edge() {
    const vis = shown();
    const i = vis.findIndex((b) => b.classList.contains('is-on'));
    const at = !isV2() || i < 0 ? '' : (i === 0 ? 'l' : '') + (i === vis.length - 1 ? 'r' : '');
    if (at) app.dataset.tabEdge = at; else delete app.dataset.tabEdge;
  }

  /** Померить слова и выбрать раскладку. Мерка — те же слова тем же шрифтом: у каждого телефона он свой. */
  function names() {
    if (!isV2() || !bar.isConnected) return;
    const vis = shown();
    const words = vis.map((b) => {
      const l = label(b);
      const list = [l.textContent || ''];
      if (b.dataset.tab === 'fight') list.push('В бою'); // место под «В бою» есть и до боя
      if (b.classList.contains('is-coin') && l.dataset.alt) list.push(l.dataset.alt);
      return list;
    });
    const cs = getComputedStyle(bar);
    // ширина листа, а не самой полосы: полоса с прежней раскладкой могла распереться длинными словами
    const room = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!(room > 0)) return;
    const key = room + '|' + words.map((w) => [...w].sort().join('/')).join('|');
    if (key === measured) return;
    measured = key;
    const rule = document.createElement('span');
    rule.className = 'tab-rule';
    rule.setAttribute('aria-hidden', 'true');
    for (const w of words.flat()) {
      const s = document.createElement('span');
      s.textContent = w;
      rule.append(s);
    }
    bar.append(rule);
    const wide = [...rule.children].map((s) => s.getBoundingClientRect().width);
    rule.remove();
    let k = 0;
    bar.dataset.names = namesFor(words.map((w) => Math.max(...w.map(() => wide[k++]))), room);
  }

  /** После каждой перерисовки листа. */
  function paint() {
    const fight = /** @type {HTMLElement | null} */ (bar.querySelector('.tab[data-tab="fight"] .tab-n'));
    if (!isV2()) {
      // игрок вернулся к нынешнему виду: от 2.0 в панели не остаётся ничего
      if (!('names' in bar.dataset)) return;
      delete bar.dataset.names;
      measured = '';
      fight?.removeAttribute('data-alt');
      for (const b of bar.querySelectorAll('.tab')) side(/** @type {HTMLElement} */ (b));
      edge();
      return;
    }
    if (fight) fight.dataset.alt = 'В бою';
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (bar.querySelectorAll('.tab'))) if (!b.dataset.flip) side(b);
    names();
    edge();
  }

  /** Экран повернули или система сменила размер шрифта. */
  const again = () => {
    if (!bar.isConnected) { removeEventListener('resize', again); return; }
    measured = '';
    names();
  };
  addEventListener('resize', again);

  return { paint, side, edge };
}

/** Что крутится при перевороте: в 2.0 сама монетка, в нынешнем виде вся плитка. @param {HTMLElement} b @returns {Element} */
export const flipBody = (b) => (isV2() ? b.querySelector('.tab-ic') : null) || b;

/**
 * Маленькая монетка второй стороны поворачивается вместе с большой (только 2.0).
 * @param {HTMLElement} b @param {number} from градусы @param {number} to @param {number} ms
 */
export function flipRev(b, from, to, ms) {
  const rev = isV2() ? b.querySelector('.tab-rev') : null;
  rev?.animate([{ transform: `perspective(120px) rotateY(${from}deg)` }, { transform: `perspective(120px) rotateY(${to}deg)` }],
    { duration: ms, easing: from ? 'cubic-bezier(.5, 0, .9, .6)' : 'cubic-bezier(.25, .55, .55, 1)' });
}
