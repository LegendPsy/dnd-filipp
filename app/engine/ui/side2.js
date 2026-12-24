// @ts-check
// Раскладка левой шторки «Все броски» (Алексей 2026-12-23: «там плитки не наши, которые мы для везде сделали, и вкладки
// конфликтуют с плитками навыков. А может, ты и сам что-то найдёшь»). Сами броски, усиления
// и их окна — side.js.
//
// ЧТО ИЗМЕНИЛОСЬ И ПОЧЕМУ
//  1. ОДНА ПЛИТКА. Бросок — плитка той же высоты, что на «Бое» (--tile-h, windows.css .ft-new), все одного размера, места
//     постоянные: сверху слева знак владения и название, снизу слева характеристика навыка, снизу справа число. Число
//     не наезжает на название. Усиления — общая плитка (tile.js) ровно того же размера, что на «Бое» и в правой шторке.
//  2. ТРИ РАЗДЕЛА БЕЗ ДЫР. «Характеристики» (6), «Спасброски» (6), «Навыки» (18): по три в ряд, рядов десять вместо
//     двенадцати, пустых клеток нет. Мастер просит «спасбросок Ловкости» — раздел назван первым словом, плитка вторым.
//     Виды различаются: характеристика тёплая, у спасброска щиток, у навыка кружок и характеристика под именем.
//  3. РЕЖИМ БРОСКА НЕ ПЛИТКА. «Помеха» и «Преимущество» лежат в тёмном желобке. «Обычного» нет: не горит ничего —
//     бросок обычный, второе нажатие по горящему гасит. Слова входят целиком (раньше «Преимущество» обрезалось).
//  4. НИЗ ШТОРКИ. Вместо кружков «i», лежавших поверх плиток, одна кнопка «Что это?»; рядом переход «Усиления».
//     Итог броска встаёт на место этой полосы и не закрывает ни режим, ни плитки.
//  5. ОБЫЧНАЯ ПРОКРУТКА, как в правой шторке: усиления лежат ниже бросков. Все броски — на первом экране.
//  6. ПОРЯДОК НА ВЫБОР (Алексей 2026-12-23, side-way.js): «По видам», как в пункте 2, или «Блоками», как в
//     прежней шторке: блок характеристики — проверка, спасбросок и её навыки. Плитки, места и низ шторки те же. Рядов
//     тогда двенадцать, поэтому на низком экране плитка бросков ниже (fitRows), зато все броски по-прежнему на первом.

import { el, btn } from './tabs/parts.js';
import { fitRolls } from './kit.js';
import { wholeWords } from './place.js';
import { descSheet } from './desc.js';
import { markHead } from './marks.js';
import { footBtn } from './buttons.js';
import { lineIcon } from './icons.js';

/** Что значат разделы: коротко, для окна «Что это?». */
const HELP = [
  ['Характеристика', 'Мастер просит проверить силу, ловкость или ум, а подходящего навыка нет.'],
  ['Спасбросок', 'Герой защищается: уворачивается, терпит, не поддаётся.'],
  ['Навык', 'Дело, которому учатся. Под названием характеристика, от которой он считается.'],
  ['Закрашенный знак', 'Герой этим владеет: бонус мастерства уже в числе. Знак в кольце: бонус удвоен.'],
  ['Помеха и преимущество', 'Бросаются два к20 и берётся худший или лучший. Нажмите ещё раз, чтобы выключить.'],
];

/** Сокращения характеристик для узкого места. @type {Record<string, string>} */
const ABBR = { str: 'Сил', dex: 'Лов', con: 'Тел', int: 'Инт', wis: 'Мдр', cha: 'Хар' };

/** Характеристика под названием навыка. @param {string} ab @param {string} n */
export function abilityOf(ab, n) {
  const h = el('span', 'side-r-h', n);
  h.dataset.full = n;
  h.dataset.abbr = ABBR[ab];
  return h;
}

/**
 * Раздел бросков: слово с линейкой и плитки по три в ряд.
 * @param {string} key @param {string} title @param {HTMLElement[]} tiles @param {string} [note] чьи это броски (облик зверя)
 */
export function rollSection(key, title, tiles, note) {
  const sec = el('section', 's2-sec');
  sec.dataset.sec = key;
  const h = el('h3', 's2-h');
  h.append(el('span', '', title));
  if (note) h.append(el('small', 's2-h-note', note));
  const g = el('div', 's2-grid');
  g.append(...tiles);
  sec.append(h, g);
  return sec;
}

/**
 * Нижняя полоса: переход к усилениям (и обратно) и «Что это?». Кнопки того же вида, что переходы на «Бое».
 * @param {HTMLElement} foot @param {{ n: number, on: number, jump: () => void, help: () => void }} o
 */
export function drawFoot(foot, o) {
  foot.replaceChildren();
  if (o.n) {
    // усиление уже ждёт следующего броска — видно, не листая вниз
    const b = footBtn('s2-boosts', lineIcon('on-bless'), '', o.jump);
    /** @type {HTMLElement} */ (b.querySelector('.foot-n')).append(el('span', 's2-down', `Усиления · ${o.on ? 'включено' : o.n}`), el('span', 's2-up', 'К броскам'));
    if (o.on) b.classList.add('is-lit');
    foot.append(b);
  }
  const q = footBtn('s2-help', lineIcon('about'), 'Что это?', o.help);
  foot.append(q);
}

/**
 * Блок характеристики (порядок «Блоками»): проверка, спасбросок и навыки на общей подложке.
 * @param {string} ab @param {string} name @param {HTMLElement[]} tiles
 */
export function abilityBlock(ab, name, tiles) {
  const g = el('section', 's2-grid s2-block');
  g.dataset.ab = ab;
  g.setAttribute('aria-label', name);
  g.append(...tiles);
  return g;
}

/** Чьё тело сейчас меняет числа: строка над блоками. @param {string} n */
export function blocksNote(n) {
  const h = el('h3', 's2-h s2-blocks-h');
  h.append(el('span', '', 'Броски'), el('small', 's2-h-note', n));
  return h;
}

/**
 * Блоками рядов тринадцать: высота плитки бросков одна на весь лист, такая, чтобы вошли все (не ниже 42 — щели вокруг
 * добавляют зоне пальца до 44 — и не выше плитки «Боя»).
 * @param {HTMLElement} body
 */
function fitRows(body) {
  body.style.removeProperty('--roll-h');
  const last = /** @type {HTMLElement | null} */ ([...body.querySelectorAll('.s2-block')].pop() || null);
  const tile = body.querySelector('.side-r');
  if (!last || !tile) return;
  const h = tile.getBoundingClientRect().height;
  const rest = last.offsetTop + last.offsetHeight - 13 * h;
  body.style.setProperty('--roll-h', `${Math.max(42, Math.min(h, Math.floor((body.clientHeight - rest - 2) / 13 * 4) / 4))}px`);
}

/**
 * Окно «Что это?»: что значат разделы и знаки; ниже строки, каждая открывает описание характеристики с её навыками.
 * @param {(spec: any) => void} show @param {{ n: string, sub: string, open: () => void }[]} rows @param {boolean} blocks порядок «Блоками»
 */
export function helpSheet(show, rows, blocks) {
  show({
    title: 'Как читать броски', sub: 'Нажмите плитку, и кубик полетит.',
    body: (/** @type {HTMLElement} */ box) => {
      for (const [n, t] of HELP) {
        const p = el('p', 's2-say');
        p.append(el('b', '', `${n}.`), ' ', blocks && n === 'Навык' ? 'Дело, которому учатся. Лежит в блоке той характеристики, от которой считается.' : t);
        box.append(p);
      }
      const list = el('div', 's2-rows');
      for (const r of rows) {
        const b = btn('s2-row', r.open);
        b.append(el('span', 's2-row-n', r.n), el('span', 's2-row-s', r.sub));
        list.append(b);
      }
      box.append(list);
    },
  });
}

/**
 * Подгонка шторки под экран: ряды, названия бросков (kit.js fitRolls), подписи.
 * @param {HTMLElement} body
 */
export function fit2(body) {
  fitRows(body);
  fitRolls(body);
  // характеристика под навыком: шрифт телефона шире нашего и слово упёрлось в число — принятое в листах сокращение
  const subs = [.../** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.side-r-h'))];
  for (const h of subs) h.textContent = h.dataset.full || '';
  for (const h of subs.filter((x) => x.scrollWidth > x.clientWidth + 0.5)) h.textContent = h.dataset.abbr || '';
  const boost = /** @type {HTMLElement | null} */ (body.querySelector('.side-boost'));
  if (!boost) return;
  const hints = [.../** @type {NodeListOf<HTMLElement>} */ (boost.querySelectorAll('.ft-card-h'))].map((h) => ({ h, t: (h.textContent || '').trim() }));
  wholeWords(boost);
  // усиление без слов о том, что оно даёт, бесполезно: длинная подпись не вошла — остаётся главное слово
  for (const { h, t } of hints) {
    const word = /преимущество|помеха/i.exec(t)?.[0];
    if (!h.classList.contains('is-gone') || !word || h.closest('.is-snug')) continue;
    h.textContent = word;
    h.classList.remove('is-gone');
    delete h.dataset.mk;
    markHead(h);
  }
}
