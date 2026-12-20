// МЕСТО: закреплённая зона окна под плитки (Алексей 2026-12-20: «у каждого окна, шторки, вкладки закреплённые места:
// здесь появляется вот это, здесь вот это, а заполняется по условиям»). Одна деталь на все окна, как плитка (tile.js):
//  — что стоит в месте у этого героя, решает ядро (engine/core/places.js); экран даёт месту готовый список;
//  — сколько плиток видно, решает место по замеру (fillPlace: ряды × колонки; группа с заголовком начинает новый ряд);
//  — имена и подписи плиток доводятся здесь же: имя целиком (wholeWords), подпись без обрезков (fitHints);
//  — у места на экране есть имя data-place: по нему проверка tests/ui/places.test.js видит, что плитка лежит в месте,
//    а места у всех героев стоят в одном порядке.
// Как делить высоту экрана между местами, решает шаблон окна (у «Боя» — fitFields в tabs/fight.js).
// План: /mnt/project-files/движок/ПЛАН-ШАБЛОНОВ-ОКОН.md.

import { el, btn } from './tabs/parts.js';
import { markHead } from './marks.js';

/**
 * Плитка места: key — постоянное имя (его помнит выбор игрока), g — группа (общий запас), make — готовая плитка.
 * @typedef {{key: string, cost: string, rank: number, n: string, g?: string, ref?: string, make: () => HTMLElement}} PlaceItem
 * Место на экране: field — рамка места, grid — сетка плиток, items — что стоит (по порядку), all — всё, что можно поставить.
 * @typedef {{id: string, field: HTMLElement, grid: HTMLElement, cols: number, kind: string, items: PlaceItem[], all: PlaceItem[],
 *   picked: boolean, empty: string, rows?: number, shown?: number, head?: (g: string) => HTMLElement | null}} Place
 */

/**
 * Назвать зону окна местом (data-place) там, где высоту и «что влезло» решает само окно (лист шторки, зона лотка с
 * прокруткой): плитки лежат в месте, порядок мест один у всех героев. Состав не меняется.
 * @template {HTMLElement} T @param {T} grid @param {string} id @returns {T}
 */
export function markPlace(grid, id) {
  grid.dataset.place = id;
  return grid;
}

/** Кнопка «ещё N · все ›»: лишнее из места открывается списком того же места. @param {number} n @param {() => void} onTap */
export function moreTile(n, onTap) {
  const m = btn('ft-card ft-more-b', onTap);
  m.append(el('span', 'ft-card-nm', `ещё ${n}`), el('span', 'ft-card-h', 'все ›'));
  return m;
}

/**
 * Карточки в блоках по высоте экрана: каждый блок получает столько рядов, сколько влезает (минимум один),
 * лишнее уходит в «ещё N · все ›». Пересчёт после загрузки шрифтов и при повороте экрана.
 * @param {HTMLElement} side @param {{block: HTMLElement, grid: HTMLElement, items: (() => HTMLElement)[], more: () => void, empty?: string}[]} blocks
 */
export function fitBlocks(side, blocks) {
  const fill = (/** @type {typeof blocks[number]} */ b, /** @type {number} */ cap) => {
    b.grid.replaceChildren();
    const n = b.items.length;
    const shown = n > cap ? Math.max(0, cap - 1) : n;
    for (let i = 0; i < shown; i++) b.grid.append(b.items[i]());
    if (shown < n) {
      b.grid.append(moreTile(n - shown, b.more));
    }
    if (!n) b.grid.append(el('p', 'ft-empty', b.empty || (b.block.classList.contains('ft-atk') ? 'Атак нет: возьмите оружие на «Экипировке».' : 'Заклинаний и умений для боя нет.')));
  };
  const fit = () => {
    if (!side.isConnected) { removeEventListener('resize', fit); return; }
    const cols = 2;
    delete side.dataset.fit;
    side.style.removeProperty('--ft-grow');
    // сначала по одному ряду, чтобы узнать высоту карточки и заголовков
    for (const b of blocks) fill(b, cols);
    const card = /** @type {HTMLElement | null} */ (side.querySelector('.ft-card'));
    const rowH = (card?.offsetHeight || 52) + 6;
    const free = side.clientHeight - blocks.reduce((s, b) => s + b.block.offsetHeight, 0) - 8 * (blocks.length - 1);
    let extra = Math.max(0, Math.floor(free / rowH));
    // ряды делятся по нужде: сначала атаки, потом заклинания, по ряду по очереди
    const rows = blocks.map(() => 1);
    const need = blocks.map((b) => Math.ceil(b.items.length / cols));
    let moved = true;
    while (extra > 0 && moved) {
      moved = false;
      for (let i = 0; i < blocks.length && extra > 0; i++) {
        if (rows[i] < need[i]) { rows[i]++; extra--; moved = true; }
      }
    }
    blocks.forEach((b, i) => fill(b, rows[i] * cols));
    // карточки бывают выше первой (длинное имя в две строки): пока колонка не влезает, убираем по ряду с конца
    // мерим без растяжения: сумма блоков и промежутков влезает в колонку
    const over = () => blocks.reduce((s, b) => s + b.block.offsetHeight, 0) + 8 * (blocks.length - 1) > side.clientHeight + 0.5;
    // убираем ряд у того блока, где рядов больше всех (при равенстве с конца), чтобы оба остались хотя бы по два ряда
    while (over()) {
      let k = -1;
      for (let i = blocks.length - 1; i >= 0; i--) if (rows[i] > 1 && (k < 0 || rows[i] > rows[k])) k = i;
      if (k < 0) break;
      rows[k]--; fill(blocks[k], rows[k] * cols);
    }
    // остаток высоты делится между рядами: карточки чуть выше (не больше чем на 24 точки), пустой полосы нет
    const left = side.clientHeight - blocks.reduce((s, b) => s + b.block.offsetHeight, 0) - 8 * (blocks.length - 1);
    const n = rows.reduce((a, b) => a + b, 0);
    const grow = Math.max(0, Math.min(24, Math.floor((left - 1) / n)));
    if (grow) side.style.setProperty('--ft-grow', grow + 'px');
    side.dataset.fit = '1';
  };
  requestAnimationFrame(fit);
  document.fonts?.ready?.then(() => requestAnimationFrame(fit));
  addEventListener('resize', fit);
}

/**
 * Имя плитки целиком (Алексей 2026-12-18, шаг 2 доделки): имя переносится по словам в две строки; если одно слово
 * шире плитки («Направляющий») или имени мало двух строк («Звёздный облик: Лучник» рядом с запасом), шрифт этой плитки
 * уменьшается по полточки до 12; дальше поля плитки уже, третья строка и до 11; слово рвётся только в самом крайнем случае.
 * @param {HTMLElement} grid
 */
/** Слова вида урона в подписи плитки (с «энергия/поле» после прилагательного). */
const HINT_TYPES = /(?<![а-яё])(?:огонь|огн[её]м|холод(?:ом)?|молни[а-яё]*|электричеств[а-яё]*|звук(?:ом)?|кислот[а-яё]*|яд(?:ом)?|некротическ[а-яё]*|психическ[а-яё]*|силов[а-яё]*|излучени[а-яё]*|дробящ[а-яё]*|колющ[а-яё]*|рубящ[а-яё]*)(?:\s+(?:энерги|пол)[а-яё]*)?(?![а-яё])/gi;

/**
 * Подпись плитки короче, тем же смыслом: виды урона одним словом («некротическая энергия» → «некротическая»),
 * без характеристики спасброска, без хвоста после « · ». Последний вариант — пусто (строку скрыть).
 * @param {string} t @returns {string[]}
 */
export function hintAlts(t) {
  const out = [];
  const add = (/** @type {string} */ x) => { x = x.replace(/\s+/g, ' ').trim(); if (x && x !== t && !out.includes(x)) out.push(x); };
  let s = t.replace(/(некротическ|психическ)([а-яё]*)\s+энерги[а-яё]*/gi, '$1$2').replace(/(силов[а-яё]*)\s+пол(?:е|ем|я)(?![а-яё])/gi, '$1')
    .replace(/электричеств(?:ом|о)(?![а-яё])/gi, (m) => (/ом$/i.test(m) ? 'молнией' : 'молния'));
  add(s);
  s = s.replace(/(Сл \d+) [А-ЯЁ][а-яё]+/g, '$1');
  add(s);
  // кости без вида урона: вид остаётся в шторке («1к8 + 3 дробящий» → «1к8 + 3 урона» → «1к8 + 3»)
  const bare = s.replace(HINT_TYPES, '').replace(/\s+/g, ' ').replace(/\s+(·|\+)\s*$/, '').trim();
  if (bare !== s && /\d/.test(bare)) { if (!/·/.test(bare)) add(`${bare} урона`); add(bare); s = bare; }
  const parts = s.split(' · ');
  for (let i = parts.length - 1; i > 0; i--) add(parts.slice(0, i).join(' · '));
  return out;
}

/**
 * Подписи плиток без обрезков (Алексей 2026-12-19, вид «Короткая подпись»): не влезла целиком — короче тем же смыслом
 * (hintAlts), не влез и короткий вариант — строки нет, смысл в шторке по нажатию. Многоточий в подписях не бывает.
 * @param {HTMLElement} grid
 */
export function fitHints(grid) {
  for (const h of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.ft-card-h'))) {
    const cut = () => h.scrollWidth > h.clientWidth + 0.5;
    if (!h.textContent?.trim() || !cut()) continue;
    const alts = hintAlts(h.textContent.replace(/\s+/g, ' ').trim());
    let ok = false;
    for (const a of alts) {
      h.textContent = a;
      delete h.dataset.mk;
      markHead(h);
      if (!cut()) { ok = true; break; }
    }
    if (!ok) { h.textContent = ''; h.dataset.mk = '1'; h.classList.add('is-gone'); }
  }
}

export function wholeWords(grid) {
  for (const nm of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.ft-card-nm'))) {
    nm.style.removeProperty('font-size');
    nm.closest('.ft-card')?.classList.remove('is-snug', 'is-break', 'is-wrap');
    const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 0.5;
    if (!cut()) continue;
    let size = parseFloat(getComputedStyle(nm).fontSize) || 14;
    while (cut() && size - 0.5 >= 12) { size -= 0.5; nm.style.fontSize = `${size}px`; }
    // и на 12 не влезло («Ячейка в единицы чародейства» на узком телефоне): у плитки поля по бокам уже, имени — третья строка
    if (!cut()) continue;
    nm.closest('.ft-card')?.classList.add('is-snug');
    nm.style.removeProperty('font-size');
    size = parseFloat(getComputedStyle(nm).fontSize) || 14;
    while (cut() && size - 0.5 >= 11) { size -= 0.5; nm.style.fontSize = `${size}px`; }
    // плитка умения со своим запасом: и мелким шрифтом не влезло рядом с камешками — камешки строкой под названием
    const cl = nm.closest('.ft-cl');
    if (cut() && cl && cl.querySelector('.ft-card-n > :not(.ft-card-nm)')) {
      cl.classList.add('is-wrap');
      nm.style.removeProperty('font-size');
      size = parseFloat(getComputedStyle(nm).fontSize) || 14;
      while (cut() && size - 0.5 >= 11) { size -= 0.5; nm.style.fontSize = `${size}px`; }
    }
    // совсем крайний случай (шрифт телефона шире нашего): слово переносится, но не обрезается
    if (cut()) nm.closest('.ft-card')?.classList.add('is-break');
  }
  fitHints(grid);
}

/** Поток ряда: общий запас — своя группа с нового ряда; своё и без запаса — один поток. @param {PlaceItem} x */
export const flowOf = (x) => (x.g === 'own' || x.g === 'none' || !x.g ? '' : x.g);

/** Рядов плиток у первых n плиток по группам (по 2 в ряд, каждая группа общего запаса с нового ряда). @param {PlaceItem[]} items @param {number} n */
export function groupRows(items, n) {
  let rows = 0, run = 0;
  for (let i = 0; i < n; i++) {
    run = i && flowOf(items[i - 1]) === flowOf(items[i]) ? run + 1 : 1;
    if (run % 2 === 1) rows++;
  }
  return rows;
}

/** Сколько первых плиток по группам влезает в rows рядов. @param {PlaceItem[]} items @param {number} rows */
export function groupFit(items, rows) {
  let n = 0;
  while (n < items.length && groupRows(items, n + 1) <= rows) n++;
  return n;
}

/**
 * Заполнить место на rows рядов: плитки по порядку, группа с заголовком — с нового ряда; пустое место говорит своё слово.
 * Запоминает place.rows и place.shown (сколько плиток видно на самом деле).
 * @param {Place} b @param {number} rows
 */
export function fillPlace(b, rows) {
  b.field.dataset.place = b.id;
  b.grid.replaceChildren();
  const shown = b.head ? groupFit(b.items, rows) : Math.min(b.items.length, rows * b.cols);
  if (b.head) {
    // по группам (блок класса, схема В): заголовок группы на всю ширину, плитки по своим колонкам
    for (let i = 0; i < shown; i++) {
      const g = b.items[i].g || 'none';
      if (!i || flowOf(b.items[i - 1]) !== flowOf(b.items[i])) { const h = b.head(g); if (h) b.grid.append(h); }
      // одиночная плитка группы остаётся в свою колонку (Алексей 2026-12-19: «почему Везунчик занимает два столбика»)
      b.grid.append(b.items[i].make());
    }
  } else for (let i = 0; i < shown; i++) b.grid.append(b.items[i].make());
  if (!b.items.length && b.empty) b.grid.append(el('p', 'ft-empty', b.empty));
  b.rows = rows;
  b.shown = shown;
  wholeWords(b.grid);
}

/** Сколько рядов нужно месту, чтобы показать всё (не меньше одного). @param {Place} b */
export const needRows = (b) => Math.max(1, b.head ? groupRows(b.items, b.items.length) : Math.ceil(b.items.length / b.cols));
