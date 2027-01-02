// МЕСТО: закреплённая зона окна под плитки (Алексей 2026-12-20: «у каждого окна, шторки, вкладки закреплённые места:
// здесь появляется вот это, здесь вот это, а заполняется по условиям»). Одна деталь на все окна, как плитка (tile.js):
//  — что стоит в месте у этого героя, решает ядро (engine/core/places.js); экран даёт месту готовый список;
//  — сколько плиток видно, решает место по замеру (fillPlace: ряды × колонки, плитки подряд, без пропусков);
//  — имена и подписи плиток доводятся здесь же: имя целиком (wholeWords), подпись без обрезков (fitHints);
//  — у места на экране есть имя data-place: по нему проверка tests/ui/places.test.js видит, что плитка лежит в месте,
//    а места у всех героев стоят в одном порядке.
// Как делить высоту экрана между местами, решает шаблон окна (у «Боя» — fitFields в tabs/fight.js).
// План: /mnt/project-files/движок/ПЛАН-ШАБЛОНОВ-ОКОН.md.

import { el, btn, soft } from './tabs/parts.js';
import { markHead } from './marks.js';
import { plural } from './words.js';
import { shortName, ITEM_SHORT } from '../../texts/ru/short-names.js';
import { wide, wideCols } from './wide-mode.js';

/**
 * Плитка места: key — постоянное имя (его помнит выбор игрока), g — группа (общий запас), lvl — круг заклинания, make — готовая плитка.
 * @typedef {{key: string, cost: string, rank: number, n: string, g?: string, lvl?: number, ref?: string, make: () => HTMLElement}} PlaceItem
 * Место на экране: field — рамка места, grid — сетка плиток, items — что стоит (по порядку), all — всё, что можно поставить.
 * @typedef {{id: string, field: HTMLElement, grid: HTMLElement, cols: number, kind: string, items: PlaceItem[], all: PlaceItem[],
 *   picked: boolean, mine: boolean, empty: string, rows?: number, shown?: number, top?: (shown: PlaceItem[]) => void,
 *   more?: () => void}} Place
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
 * Места вкладки по высоте экрана («Призванные»): каждое место получает столько рядов, сколько влезает (минимум один),
 * лишнее уходит в «ещё N · все ›» (place.more). Пересчёт после загрузки шрифтов и при повороте экрана.
 * @param {HTMLElement} side @param {Place[]} places
 */
export function fitPlaces(side, places) {
  const fit = () => {
    if (!side.isConnected) { removeEventListener('resize', fit); return; }
    delete side.dataset.fit;
    side.style.removeProperty('--ft-grow');
    // сначала по одному ряду, чтобы узнать высоту карточки и заголовков
    const cols = wideCols(places[0]?.grid || side);
    if (wide()) { side.style.setProperty('--ft-cols', String(cols)); for (const b of places) if (!b.field.closest('.ft-pair')) b.cols = cols; }
    for (const b of places) fillPlace(b, 1);
    const card = /** @type {HTMLElement | null} */ (side.querySelector('.ft-card'));
    const rowH = (card?.offsetHeight || 52) + 6;
    const free = side.clientHeight - places.reduce((s, b) => s + b.field.offsetHeight, 0) - 8 * (places.length - 1);
    let extra = Math.max(0, Math.floor(free / rowH));
    // ряды делятся по нужде: по ряду по очереди
    const rows = places.map(() => 1);
    const need = places.map((b) => needRows(b));
    let moved = true;
    while (extra > 0 && moved) {
      moved = false;
      for (let i = 0; i < places.length && extra > 0; i++) {
        if (rows[i] < need[i]) { rows[i]++; extra--; moved = true; }
      }
    }
    places.forEach((b, i) => fillPlace(b, rows[i]));
    // карточки бывают выше первой (длинное имя в две строки): пока колонка не влезает, убираем по ряду с конца
    const over = () => places.reduce((s, b) => s + b.field.offsetHeight, 0) + 8 * (places.length - 1) > side.clientHeight + 0.5;
    // убираем ряд у того места, где рядов больше всех (при равенстве с конца), чтобы остались хотя бы по два ряда
    while (over()) {
      let k = -1;
      for (let i = places.length - 1; i >= 0; i--) if (rows[i] > 1 && (k < 0 || rows[i] > rows[k])) k = i;
      if (k < 0) break;
      rows[k]--; fillPlace(places[k], rows[k]);
    }
    // остаток высоты делится между рядами: карточки чуть выше (не больше чем на 24 точки), пустой полосы нет
    const left = side.clientHeight - places.reduce((s, b) => s + b.field.offsetHeight, 0) - 8 * (places.length - 1);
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
 * Имя плитки целиком, размер плитки не меняется (Алексей 2026-12-18 и 2026-12-22): имя переносится по словам в две строки;
 * не влезло — короткое имя (texts/ru/short-names.js), шрифт до 12, перенос длинного слова по слогу; дальше третья строка
 * и шрифт до 11; слово рвётся где попало только в самом крайнем случае.
 * @param {HTMLElement} grid
 */
/** Слова вида урона в подписи плитки (с «энергия/поле» после прилагательного). */
const HINT_TYPES = /(?<![а-яё])(?:огонь|огн[её]м|холод(?:ом)?|молни[а-яё]*|электричеств[а-яё]*|звук(?:ом)?|кислот[а-яё]*|яд(?:ом)?|некротическ[а-яё]*|психическ[а-яё]*|силов[а-яё]*|излучени[а-яё]*|дробящ[а-яё]*|колющ[а-яё]*|рубящ[а-яё]*)(?:\s+(?:энерги|пол)[а-яё]*)?(?![а-яё])/gi;

/** «1к6 + 3 колющий + 1к6 огонь» → «2к6 + 3 колющий, огонь»; кости разные или вид один — ''. @param {string} s */
function oneDice(s) {
  const hit = [...s.matchAll(/(?:^| \+ )(\d*)к(\d+)(?: \+ (\d+))? ([а-яё]+)/g)];
  if (hit.length < 2 || hit.map((m) => m[0]).join('') !== s || hit.some((m) => m[2] !== hit[0][2])) return '';
  const n = hit.reduce((a, m) => a + Number(m[1] || 1), 0), plus = hit.reduce((a, m) => a + Number(m[3] || 0), 0);
  return `${n}к${hit[0][2]}${plus ? ` + ${plus}` : ''} ${[...new Set(hit.map((m) => m[4]))].join(', ')}`;
}

/**
 * Подпись плитки короче, тем же смыслом: виды урона одним словом («некротическая энергия» → «некротическая»),
 * без характеристики спасброска, без хвоста после « · ». Последний вариант — пусто (строку скрыть).
 * @param {string} t @returns {string[]}
 */
export function hintAlts(t) {
  const out = [];
  const add = (/** @type {string} */ x) => { x = x.replace(/\s+/g, ' ').trim(); if (x && x !== t && !out.includes(x)) out.push(x); };
  // сколько ещё действует (words.js leftSay): короче, но не молча
  const left = /^ещё (\d+) (раунд|минут|час|д)[а-яё]*$/.exec(t);
  if (left) { add(t.slice(4)); add(`${left[1]} ${{ раунд: plural(+left[1], 'ход', 'хода', 'ходов'), минут: 'мин', час: 'ч', д: 'дн.' }[/** @type {'д'} */ (left[2])]}`); return out; }
  if (LEFT_ALTS[t]) return LEFT_ALTS[t];
  let s = t.replace(/(некротическ|психическ)([а-яё]*)\s+энерги[а-яё]*/gi, '$1$2').replace(/(силов[а-яё]*)\s+пол(?:е|ем|я)(?![а-яё])/gi, '$1')
    .replace(/электричеств(?:ом|о)(?![а-яё])/gi, (m) => (/ом$/i.test(m) ? 'молнией' : 'молния'));
  add(s);
  s = s.replace(/^сопротивление: /, 'защита: ');
  add(s);
  s = s.replace(/(Сл \d+) [А-ЯЁ][а-яё]+/g, '$1');
  add(s);
  // несколько видов урона: попадание уходит в карточку, одинаковые кости складываются, виды остаются
  // («+6 · 1к6 + 3 колющий + 1к6 огонь» → «2к6 + 3 колющий, огонь», ВП-27)
  const one = oneDice(s.replace(/^[+−-]\d+ · /, ''));
  if (one) { add(s.replace(/^[+−-]\d+ · /, '')); add(one); }
  // кости без вида урона: вид остаётся в шторке («1к8 + 3 дробящий» → «1к8 + 3 урона» → «1к8 + 3»)
  const bare = s.replace(HINT_TYPES, '').replace(/\s+/g, ' ').replace(/\s+(·|\+)\s*$/, '').trim();
  if (bare !== s && /\d/.test(bare)) { if (!/·/.test(bare)) add(`${bare} урона`); add(bare); s = bare; }
  // дело вещи с двоеточием: «взрыв посоха: 21–30 футов» → «взрыв 21–30 футов» → «21–30 футов», «ответный удар: до 10 футов» → «ответный удар»
  const deed = /^([а-яё]+)( [а-яё ]+)?: (.+)$/.exec(s);
  if (deed && !/^(преимущество|помеха|сопротивление|защита|иммунитет)$/.test(deed[1])) { if (/^\d/.test(deed[3])) { add(`${deed[1]} ${deed[3]}`); add(deed[3]); } else add(deed[1] + (deed[2] || '')); }
  const parts = s.split(' · ');
  for (let i = parts.length - 1; i > 0; i--) add(parts.slice(0, i).join(' · '));
  // что даёт вещь (item-gist.js): главное слово вместо пропавшей строки; ▲ — «лучше», как в примерке
  add(parts[0].replace(/^преимущество: (.+)$/, '$1 ▲').replace(/^(сопротивление|иммунитет): .+$/, '$1').replace(/^заклинание «.+»$/, '1 заклинание').replace('атаки по вам с помехой', 'труднее задеть'));
  return out;
}

/** @type {Record<string, string[]>} */
const LEFT_ALTS = { 'до вашего хода': ['до хода'], 'до конца хода': ['этот ход'], 'ждёт броска': ['ждёт'], действует: ['идёт'] };
const ABBR = /** @type {Record<string, string>} */ ({ Сила: 'Сил', Ловкость: 'Лов', Телосложение: 'Тел', Интеллект: 'Инт', Мудрость: 'Мдр', Харизма: 'Хар' });

/** Ещё короче, когда и это не вошло: шрифт у телефона бывает шире обычного. @type {Record<string, string>} */
const SHORTER = { сопротивление: '½ урона', 'дыхание в воде': 'под водой', 'атаки по вам с помехой': 'помеха врагу' };

/**
 * Последнее слово о вещи, когда имя заняло две строки, а подписи осталась одна узкая: плитка надетой вещи не молчит
 * («Экипировка» показывает, что вещь даёт). Подробно — в карточке. @param {string} t подпись целиком (item-gist.js)
 */
export function itemAlts(t) {
  const s = t.split(' · ')[0].replace(/\s+/g, ' ');
  const cut = s.replace(/(Сила|Ловкость|Телосложение|Интеллект|Мудрость|Харизма)/, (m) => ABBR[m]).replace(' без доспеха', '').replace('дыхание под водой', 'дыхание в воде')
    .replace(/^(сопротивление|иммунитет):? .+$/, '$1').replace(/^(места заняты): .+$/, '$1').replace(/^преимущество: .+$/, 'навык ▲');
  // с прописной буквы — название действия вещи, «действует 1 минута» — только срок: какое оно, скажет карточка
  return [cut, SHORTER[cut] || '', /^([А-ЯЁ][а-яё]+ [а-яё ]+|действует .+)$/.test(cut) ? 'особое умение' : ''].filter(Boolean);
}

/**
 * У плитки одного размера концентрация стоит знаком под кругом: словом в подписи она не повторяется (tile.js кладёт
 * подпись без этого слова в data-short). Замеров нет: окну с сотнями плиток (правая шторка 2.0) можно позвать это
 * для всех подписей разом, до раскладки. @param {HTMLElement} h подпись плитки (.ft-card-h)
 */
export function shortHint(h) {
  if (h.dataset.short === undefined || !h.closest('.ft-new')) return;
  h.textContent = h.dataset.short;
  delete h.dataset.short;
  h.classList.toggle('is-gone', !h.textContent);
  delete h.dataset.mk;
  markHead(h);
}

/**
 * Подписи плиток без обрезков (Алексей 2026-12-19, вид «Короткая подпись»): не влезла целиком — короче тем же смыслом
 * (hintAlts), не влез и короткий вариант — строки нет, смысл в шторке по нажатию. Многоточий в подписях не бывает.
 * @param {HTMLElement} grid
 */
export function fitHints(grid) {
  for (const h of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.ft-card-h'))) {
    shortHint(h);
    h.classList.remove('is-thin');
    const cut = () => h.scrollWidth > h.clientWidth + 0.5;
    if (!h.textContent?.trim() || !cut()) continue;
    // на действующей плитке слова жирнее (glass.css) и потому шире: сначала обычной толщиной, смысл из-за жирности не пропадает
    if (h.closest('.is-lv')) { h.classList.add('is-thin'); if (!cut()) continue; }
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

/**
 * Имя вещи короче и короче, по смысловым границам: «Верёвочное ожерелье с четырьмя высохшими пальцами эльфа» →
 * «Верёвочное ожерелье», а не обрывок посреди слов.
 * @param {string} n @returns {string[]}
 */
export function itemNames(n) {
  const at = [...n.matchAll(/[,:(]|\s(?:с|со|из|в|во|на|без|для|под|к|от|о|и|или|как|размером|весом|изображающ[а-яё]*)(?=\s)/g)].map((m) => /** @type {number} */ (m.index));
  return at.reverse().map((i) => n.slice(0, i).trim()).filter((x) => x.length > 3);
}

/**
 * По высоте место словам тоже даёт рама скина (--fy, cover.css): имя в две строки и подпись под ним не ложатся на нарисованную
 * кромку (Алексей 2027-01-02 про «Провоцированную атаку»: «текст в плитке должен умещаться»). Не вошло: имя мельче, до 11; потом
 * короткое имя; потом уходит подпись, она целиком в описании. Без нарисованной рамы ничего не мерит.
 * @param {HTMLElement[]} cards плитки на экране
 */
export function fitTall(cards) {
  const say = cards.flatMap((b) => {
    const nm = /** @type {HTMLElement | null} */ (b.querySelector('.ft-card-nm')), h = /** @type {HTMLElement | null} */ (b.querySelector('.ft-card-h:not(.is-gone)'));
    const cs = nm && h ? getComputedStyle(b) : null, fy = parseFloat(cs?.getPropertyValue('--fy') || '') || 0;
    // две точки: буквы не заполняют свою строку до краёв; --card-lip: светящаяся губа снизу (чародей), строка на неё не ложится
    return nm && h && fy && b.clientHeight ? [{ b, nm, h, room: b.clientHeight - 2 * fy + 2 - (parseFloat(cs?.getPropertyValue('--card-lip') || '') || 0) }] : [];
  });
  const over = (/** @type {typeof say[0]} */ x) => x.h.offsetHeight > 0 && x.h.getBoundingClientRect().bottom - x.nm.getBoundingClientRect().top > x.room + 0.5;
  for (const x of say.filter(over)) {
    const shrink = () => { for (let px = parseFloat(getComputedStyle(x.nm).fontSize) || 13; over(x) && px - 0.5 >= 11;) { px -= 0.5; x.nm.style.fontSize = `${px}px`; } return !over(x); };
    if (shrink()) continue;
    const short = x.b.closest('.ft-new') && shortName(x.nm.textContent || '');
    if (short) { x.nm.title = x.nm.textContent || ''; x.nm.style.removeProperty('font-size'); x.nm.textContent = short; if (shrink()) continue; }
    x.h.classList.add('is-gone');
  }
}

export function wholeWords(grid) {
  for (const nm of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.ft-card-nm'))) {
    nm.style.removeProperty('font-size');
    nm.closest('.ft-card')?.classList.remove('is-snug', 'is-break');
    // по высоте с запасом: у плотных строк хвостики букв («у», «р») торчат на точку, это не обрезанная строка (та выше 12)
    // плитка вещи меряется заново со своего полного имени (телефон повернули)
    if (nm.dataset.full && nm.firstChild?.nodeType === 3) /** @type {Text} */ (nm.firstChild).data = nm.dataset.full;
    const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3;
    if (!cut()) continue;
    const shrink = (/** @type {number} */ min) => {
      let size = parseFloat(getComputedStyle(nm).fontSize) || 14;
      while (cut() && size - 0.5 >= min) { size -= 0.5; nm.style.fontSize = `${size}px`; }
      return !cut();
    };
    // короткое имя для плитки «Боя»; полное — в описании по нажатию
    const short = nm.closest('.ft-new') && shortName(nm.textContent || '');
    if (short) { nm.title = nm.textContent || ''; nm.textContent = short; }
    // плитка вещи: значок уже говорит, что палочка волшебная; имя живёт первым узлом, за ним может стоять число штук
    const own = nm.closest('.has-ic') && nm.firstChild?.nodeType === 3 ? /** @type {Text} */ (nm.firstChild) : null;
    const full = nm.dataset.full || own?.data || '';
    if (own) { nm.dataset.full = full; own.data = ITEM_SHORT[full] || full.replace(/^Волшебная палочка(?= )/, 'Палочка'); }
    if (!cut() || shrink(12)) continue;
    // длинное слово («Контрзаклинание») переносится по слогу с чёрточкой обычным шрифтом
    nm.style.removeProperty('font-size');
    for (const x of [...nm.childNodes]) if (x.nodeType === 3) x.textContent = soft(x.textContent || '');
    if (!cut() || shrink(12)) continue;
    // и так не влезло: имени третья строка (у плитки «Боя» вместо подписи), шрифт до 11
    nm.style.removeProperty('font-size');
    nm.closest('.ft-card')?.classList.add('is-snug');
    // совсем крайний случай (шрифт телефона шире нашего): слово переносится где придётся, но не обрезается
    if (shrink(11)) continue;
    // безделушка с именем в целую фразу: хвост уходит по смысловым границам, целиком имя в карточке вещи
    if (own) {
      nm.title = full;
      for (const x of itemNames(full)) {
        nm.style.removeProperty('font-size');
        own.data = soft(x);
        if (!cut() || shrink(12)) break;
      }
      if (!cut()) continue;
    }
    nm.closest('.ft-card')?.classList.add('is-break');
  }
  fitHints(grid);
  const all = /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.ft-card[data-tile]'));
  fitTall(all.length || !grid.matches('.ft-card[data-tile]') ? [...all] : [grid]);
}

/**
 * Заполнить место на rows рядов: плитки подряд, ровно в своём порядке, без пропусков; пустое место говорит своё слово.
 * Общие запасы (place.top) — полоской НАД плитками, а не заголовками между ними: заголовок начинал новый ряд, и место
 * рядом с одиночной плиткой пустовало и не занималось (Алексей 2026-12-23).
 * Есть place.more — лишнее уходит плиткой «ещё N · все ›» (место не прокручивается, а ряд отдан под неё).
 * Запоминает place.rows и place.shown (сколько плиток видно на самом деле).
 * @param {Place} b @param {number} rows @param {boolean} [later] подписи подгонит тот, кто зовёт, одним разом на все места (wholeWords): каждая
 *   подгонка заставляет телефон заново разложить весь лист, и при нескольких примерках подряд первый кадр после нажатия запинался
 */
export function fillPlace(b, rows, later = false) {
  // внутри поля есть и другое место («Стихии» в блоке умений): имя места носит сама сетка
  if (!b.grid.dataset.place) b.field.dataset.place = b.id;
  b.grid.replaceChildren();
  const cap = rows * b.cols;
  const shown = b.more && b.items.length > cap ? Math.max(0, cap - 1) : Math.min(b.items.length, cap);
  for (let i = 0; i < shown; i++) b.grid.append(b.items[i].make());
  b.top?.(b.items.slice(0, shown));
  if (b.more && shown < b.items.length) b.grid.append(moreTile(b.items.length - shown, b.more));
  if (!b.items.length && b.empty) b.grid.append(el('p', 'ft-empty', b.empty));
  b.rows = rows;
  b.shown = shown;
  if (!later) wholeWords(b.grid);
}

/** Сколько рядов нужно месту, чтобы показать всё (не меньше одного). @param {Place} b */
export const needRows = (b) => Math.max(1, Math.ceil(b.items.length / b.cols));
