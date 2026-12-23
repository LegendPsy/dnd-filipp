// @ts-check
// ВЕРСИЯ 2.0 левой шторки «Все броски» (Алексей 2026-12-23: «там плитки не наши, которые мы для везде сделали, и вкладки
// конфликтуют с плитками навыков. А может, ты и сам что-то найдёшь»). Включается в «Настройках» → «Вид приложения»
// (ver.js). Нынешняя шторка остаётся как была: её раскладка в side.js, здесь только то, чем 2.0 от неё отличается.
// Сами броски, усиления и их окна у обеих общие (side.js).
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

import { el, btn, armedRolls, setMode } from './tabs/parts.js';
import { wholeWords } from './place.js';
import { descSheet } from './desc.js';
import { markHead } from './marks.js';

/** Что значат разделы: коротко, для окна «Что это?». */
const HELP = [
  ['Характеристика', 'Мастер просит проверить силу, ловкость или ум, а подходящего навыка нет.'],
  ['Спасбросок', 'Герой защищается: уворачивается, терпит, не поддаётся.'],
  ['Навык', 'Дело, которому учатся. Под названием характеристика, от которой он считается.'],
  ['Закрашенный знак', 'Герой этим владеет: бонус мастерства уже в числе. Знак в кольце: бонус удвоен.'],
  ['Помеха и преимущество', 'Бросаются два к20 и берётся худший или лучший. Нажмите ещё раз, чтобы выключить.'],
];

/**
 * Режим броска: две кнопки в желобке. Включённое умением горит само, под словом — чьё оно.
 * @param {any} ctx @param {() => void} redo
 */
export function modePair(ctx, redo) {
  const box = el('div', 'mode s2-mode');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Режим броска');
  const armed = armedRolls(ctx);
  const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
  for (const [v, n] of /** @type {[number, string][]} */ ([[-1, 'Помеха'], [1, 'Преимущество']])) {
    const by = armed.filter((a) => a.adv === v);
    const on = ctx.adv ? ctx.adv === v : auto === v;
    const b = btn('mode-b' + (v > 0 ? ' mode-adv' : ' mode-dis') + (on ? ' is-on' : ''), () => {
      // горит от чужого действия, снять его нажатием нельзя: показать, что это и откуда
      if (on && !ctx.adv && !by.some((a) => a.own)) { const a = by.find((x) => x.ref); if (a?.ref) descSheet(ctx, a.ref); return; }
      setMode(ctx, on ? 0 : v);
      redo();
    });
    b.setAttribute('aria-pressed', String(on));
    b.append(el('span', 'mode-n', n));
    if (on && !ctx.adv && by.length) {
      const tag = el('small', 'mode-by', by[0].n + (by.length > 1 ? ` +${by.length - 1}` : ''));
      tag.title = by.map((a) => a.n).join(', ');
      b.append(tag);
    }
    box.append(b);
  }
  return box;
}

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
    const b = btn('s2-go s2-boosts', o.jump);
    const t = el('span', 's2-go-t');
    // усиление уже ждёт следующего броска — видно, не листая вниз
    t.append(el('span', 's2-down', `Усиления · ${o.on ? 'включено' : o.n}`), el('span', 's2-up', 'К броскам'));
    if (o.on) b.classList.add('is-lit');
    b.append(t, el('i', 's2-arr'));
    foot.append(b);
  }
  const q = btn('s2-go s2-help', o.help);
  q.append(el('span', 's2-go-t', 'Что это?'));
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

/** Чьи это броски в облике зверя: строка над блоками. @param {string} n */
export function blocksNote(n) {
  const h = el('h3', 's2-h s2-blocks-h');
  h.append(el('span', '', 'Броски зверя'), el('small', 's2-h-note', n));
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
 * Названия целиком при одном размере плитки: слово в одну строку чуть мельче (до 11); не вошло — по слогам в две.
 * @param {HTMLElement} body
 */
export function fit2(body) {
  fitRows(body);
  const all = /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.side-r-t'));
  const cut = (/** @type {HTMLElement} */ t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
  /** @param {HTMLElement} t @param {number} min */
  const shrink = (t, min) => {
    let px = parseFloat(getComputedStyle(t).fontSize) || 12.5;
    while (cut(t) && px - 0.5 >= min) { px -= 0.5; t.style.fontSize = `${px}px`; }
    return !cut(t);
  };
  for (const t of all) { t.style.fontSize = ''; t.classList.add('is-line'); }
  // сначала один замер всех, потом подгонка только тех, кто не вошёл
  const long = [...all].filter(cut);
  /** @type {HTMLElement[]} */
  const tight = [];
  for (const t of long) if (!shrink(t, 11)) { t.style.fontSize = ''; t.classList.remove('is-line'); tight.push(t); }
  for (const t of tight) shrink(t, 11);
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
