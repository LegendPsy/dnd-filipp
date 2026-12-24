// СПИСОК ВЫБОРА: одна деталь на все окна, где из длинного списка берут одно или отмечают несколько (Алексей 2026-12-23:
// «просто огромные списки огромных кнопок… у нас все компактно, у нас все размеренно»).
//
// ЗАМЫСЕЛ
//  • Вариант с коротким смыслом — общая плитка (tile.js) того же размера, что на «Бое», по две в ряд, в лотке, как на
//    «Экипировке». Где раньше входило восемь строк, входит шестнадцать.
//  • Вариант, который выбирают по описанию (черта, архетип, воззвание), — строка общего листка: рамка одна на всех, между
//    строками тонкая черта. Описание видно целиком.
//    Чем показать, решает длина слов (optionPicker), а не окно.
//  • Группы с заголовками; то, за чем окно открывают, первым; редкое свёрнуто одной строкой («Другое · 22»).
//  • Длинный список с поиском. Поиск прячет пустые группы и раскрывает свёрнутую.
//  • Подпись плитки здесь может занять две строки, если имя заняло одну: размер плитки тот же, а «что изменится» целиком.
// Окно само плиток не собирает и своих размеров не задаёт. Вид — picks.css, проверка tests/ui/picks.test.js.

import { el, btn } from './tabs/parts.js';
import { lineIcon } from './icons.js';
import { markHead } from './marks.js';
import { markPlace, wholeWords, hintAlts, itemAlts } from './place.js';
import { tileEl, tileOf } from './tile.js';
import { num } from './words.js';
import { partHead } from './heads.js';

/**
 * Вариант: el — готовая плитка или строка, n — по чему ищут, g — ключ группы.
 * @typedef {{el: HTMLElement, n: string, g?: string}} Pick
 * Группа: title — заголовок (нет — без него), fold — свёрнута, пока не нажмут.
 * @typedef {{key: string, title?: string, fold?: boolean}} PickGroup
 */

/** С какого числа вариантов нужен поиск. */
export const FIND_FROM = 14;
/** Длиннее этого подпись в плитку не входит: такие варианты стоят строками. */
const TILE_WORDS = 34;

/** Слово для поиска: без регистра, «ё» как «е». @param {string} s */
const plain = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();

/**
 * Поле поиска: тёмный желобок с лупой, тот же, что в сумке.
 * @param {string} hint @param {(q: string) => void} onInput @param {{cls?: string, value?: string, label?: string}} [o]
 */
export function findBox(hint, onInput, o = {}) {
  const look = el('label', 'b2-look pk-look');
  const inp = /** @type {HTMLInputElement} */ (el('input', 'b2-q' + (o.cls ? ' ' + o.cls : '')));
  inp.type = 'search';
  inp.placeholder = hint;
  inp.autocomplete = 'off';
  inp.setAttribute('aria-label', o.label || hint);
  inp.value = o.value || '';
  inp.addEventListener('input', () => onInput(inp.value));
  look.append(lineIcon('act-search', 'b2-look-ic'), inp);
  return { el: look, inp };
}

/** Лоток плиток. @param {string} id имя места (place.js) @param {HTMLElement[]} [tiles] */
export function tray(id, tiles = []) {
  const t = markPlace(el('div', 'pk-tray ft-new'), id);
  t.append(...tiles);
  return t;
}

/**
 * Имена целиком, подписи без обрезков. Имя в одну строку — подписи достаётся вторая.
 * Плитки должны уже стоять на экране; зовёт её само место (settle).
 * @param {HTMLElement} root
 */
export function fitTiles(root) {
  const hints = /** @type {HTMLElement[]} */ ([...root.querySelectorAll(':is(.pk-tray, .is-roomy) .ft-card-h')]);
  for (const h of hints) {
    if (h.dataset.all === undefined) h.dataset.all = h.dataset.short ?? (h.textContent || '');
    else if (h.textContent !== h.dataset.all) { h.textContent = h.dataset.all; delete h.dataset.mk; markHead(h); }
    h.classList.remove('is-2', 'is-gone');
    h.classList.toggle('is-gone', !h.dataset.all);
  }
  wholeWords(root);
  // сначала узнать у всех, потом менять: иначе браузер перекладывает лоток на каждой плитке
  const short = hints.filter((h) => h.dataset.all && plain(h.textContent || '') !== plain(h.dataset.all));
  const room = short.filter((h) => /** @type {HTMLElement} */ (h.closest('.ft-card')?.querySelector('.ft-card-nm')).offsetHeight < 20);
  for (const h of room) {
    const all = /** @type {string} */ (h.dataset.all);
    h.classList.add('is-2');
    h.classList.remove('is-gone');
    let ok = false;
    for (const t of [all, ...hintAlts(all)]) {
      h.textContent = t;
      delete h.dataset.mk;
      markHead(h);
      ok = h.scrollHeight <= h.clientHeight + 1 && h.scrollWidth <= h.clientWidth + 0.5;
      if (ok) break;
    }
    // и самое короткое не вошло: лучше без подписи, чем с обрезком (она целиком в описании)
    if (!ok) { h.textContent = ''; h.classList.add('is-gone'); }
  }
  for (const h of hints.filter((x) => x.dataset.all && !x.textContent && x.closest('[data-tile="item"]'))) {
    h.classList.remove('is-gone');
    for (const t of itemAlts(/** @type {string} */ (h.dataset.all))) {
      h.textContent = t;
      if (h.scrollWidth <= h.clientWidth + 0.5) break;
      h.textContent = '';
    }
    h.classList.toggle('is-gone', !h.textContent);
  }
}

/** Подобрать имена и подписи, когда лоток встал на экран и когда догрузился шрифт. @template {HTMLElement} T @param {T} root @returns {T} */
export function settle(root) {
  const go = () => { if (root.isConnected) fitTiles(root); };
  requestAnimationFrame(go);
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => requestAnimationFrame(go));
  return root;
}

/** Плитка отмечена или нет: золотая рамка и галочка. @param {HTMLElement} b @param {boolean} on */
export function setPicked(b, on) {
  b.classList.toggle('is-on', on);
  b.setAttribute('aria-pressed', String(on));
}

/**
 * Строка общего листка: имя, под ним описание целиком, справа слово состояния.
 * @param {string} n @param {string} s @param {(e: MouseEvent) => void} onTap @param {{cls?: string, side?: string}} [o]
 */
export function pickRow(n, s, onTap, o = {}) {
  const b = btn('pk-row' + (o.cls ? ' ' + o.cls : ''), onTap);
  const t = el('span', 'pk-row-t');
  t.append(el('b', '', n));
  if (s) t.append(el('span', '', s));
  b.append(t);
  if (o.side) b.append(el('span', 'pk-row-s', o.side));
  return b;
}

/**
 * Слова о варианте под списком: что это, коротко; нажатие открывает целиком. Место занимает всегда одно и то же, лист не
 * прыгает. Один вид у нового уровня и у создания героя.
 * @param {{n?: string, s?: string, facts?: string, more?: string, hint?: string, stop?: string, onTap?: (() => void) | null}} o
 *   n — имя варианта (нет — оно видно рядом); s — что даёт; facts — числа строкой; more — слова ссылки; hint — пока ничего
 *   не выбрано; stop — почему не вышло и что сделать
 */
export function sayCard({ n, s, facts, more = 'Читать целиком', hint, stop, onTap }) {
  if (stop || (!s && !n)) {
    const p = el('p', 'pk-say' + (stop ? ' is-stop' : ''), stop || hint || '\u00a0');
    if (stop) p.setAttribute('role', 'status');
    return p;
  }
  const b = onTap ? btn('pk-say', onTap) : el('div', 'pk-say');
  if (facts) b.append(el('span', 'pk-say-f', facts));
  const t = el('span', 'pk-say-t');
  // «Друид: жрец природы…» уже начинается с имени: второй раз его не пишем
  const own = n && s?.toLowerCase().startsWith(n.toLowerCase() + ':') ? n.length : 0;
  if (n) t.append(el('b', '', own ? n : `${n}. `));
  t.append((s || '').slice(own));
  b.append(t);
  if (onTap) b.append(el('span', 'pk-say-m', more));
  return b;
}

/**
 * Список из групп: заголовок, лоток плиток или листок строк; при длинном списке — поиск.
 * @param {string} id имя места @param {Pick[]} picks
 * @param {{groups?: PickGroup[], find?: string | false, findFrom?: number, findCls?: string, rows?: boolean, none?: string}} [o]
 *   find — слова в пустом поле поиска (нет — «Найти по названию»; false — без поиска); findFrom — с какого числа
 *   вариантов он нужен, если не с FIND_FROM; rows — варианты строками
 * @returns {HTMLElement}
 */
export function pickList(id, picks, o = {}) {
  const wrap = el('div', 'pk');
  const groups = o.groups || [{ key: '' }];
  const none = el('p', 'pk-none', o.none || 'С таким названием ничего нет.');
  none.hidden = true;
  /** @type {Array<{sec: HTMLElement, mine: Pick[], open: (on: boolean) => void, fold: boolean, on: boolean}>} */
  const secs = [];
  /** @type {HTMLElement | null} */
  let seek = null;
  if (o.find !== false && picks.length >= (o.findFrom || FIND_FROM)) {
    const look = findBox(o.find || 'Найти по названию', (v) => {
      const words = plain(v).split(/\s+/).filter(Boolean);
      let any = false;
      for (const s of secs) {
        let here = 0;
        for (const x of s.mine) {
          const ok = words.every((w) => plain(x.n).includes(w));
          x.el.hidden = !ok;
          if (ok) here += 1;
        }
        s.sec.hidden = !here;
        if (here) any = true;
        if (s.fold) s.open(words.length ? true : s.on);
      }
      none.hidden = any;
    }, { cls: o.findCls });
    wrap.append(look.el);
    // всё свёрнуто — искать пока негде: поле появится вместе со списком
    if (groups.every((g) => g.fold)) { look.el.hidden = true; seek = look.el; }
  }
  for (const g of groups) {
    const mine = picks.filter((x) => (x.g || '') === g.key);
    if (!mine.length) continue;
    const sec = el('section', 'pk-sec');
    sec.dataset.sec = g.key;
    const list = o.rows ? el('div', 'pk-rows') : tray(`${id}${g.key ? '.' + g.key : ''}`);
    list.append(...mine.map((x) => x.el));
    const s = { sec, mine, fold: !!g.fold, on: !g.fold, open: (/** @type {boolean} */ _on) => {} };
    if (g.fold && g.title) {
      const b = btn('pk-fold', () => { s.on = !s.on; s.open(s.on); if (seek) seek.hidden = !s.on; });
      b.append(el('span', '', g.title), el('span', 'part-h-c', num(mine.length)), el('i', 'pk-fold-v'));
      s.open = (on) => {
        const was = list.hidden;
        list.hidden = !on;
        b.setAttribute('aria-expanded', String(on));
        if (was && on) settle(sec);
      };
      s.open(false);
      sec.append(b, list);
    } else {
      if (g.title) sec.append(partHead(g.title, { count: mine.length }));
      sec.append(list);
    }
    secs.push(s);
    wrap.append(sec);
  }
  wrap.append(none);
  return o.rows ? wrap : settle(wrap);
}

/** Заголовок круга. @param {number} lvl */
export const lvlTitle = (lvl) => (lvl ? `${lvl} круг` : 'Заговоры');

/**
 * Варианты вопроса (новый уровень, подготовка, книга, создание): заклинания — их общими плитками по кругам, короткие
 * варианты — плитками с именем, варианты с описанием — строками. Нажатие зовёт onTap; если он вернул список,
 * отметки обновляются на месте.
 * @param {any} ctx @param {string} id имя места
 * @param {Array<{id: string, n: string, ok?: boolean, why?: string, lvl?: number, s?: string, say?: string}>} options
 *   why — почему нельзя (или что сейчас); s — описание; say — слова окна вместо подписи («50 зм · 2 ч»)
 * @param {string[]} chosen @param {(id: string) => any} onTap
 * @param {{top?: string, high?: boolean}} [o] top — заголовок первой группы: уже отмеченное собрано в ней, а не теряется
 *   среди остальных. Пока окно открыто, плитки не переезжают: снятая остаётся на месте, без галочки.
 *   high — круги заклинаний от старшего к младшему (новый уровень: сначала то, что только что открылось)
 */
export function optionPicker(ctx, id, options, chosen, onTap, { top, high } = {}) {
  const words = (/** @type {typeof options[0]} */ o) => (o.ok === false ? o.why : o.s || o.why) || '';
  const spell = (/** @type {typeof options[0]} */ o) => (o.lvl !== undefined ? ctx.rules.spells.get(o.id) : undefined);
  const spells = options.length > 0 && options.every((o) => spell(o));
  const rows = !spells && options.some((o) => words(o).length > TILE_WORDS);
  // длинный список: чего взять нельзя, не мешает — свёрнуто внизу, каждое со словами почему
  const split = !spells && options.length >= FIND_FROM && options.some((o) => o.ok !== false);
  /** @type {Map<string, HTMLElement>} */
  const all = new Map();
  const picks = options.map((o) => {
    const tap = () => {
      const r = onTap(o.id);
      if (Array.isArray(r)) for (const [k, b] of all) setPicked(b, r.includes(k));
    };
    const rec = spell(o);
    const no = o.ok === false;
    const b = rows ? pickRow(o.n, words(o), tap, { cls: 'gr-opt' })
      : rec ? tileEl(tileOf(ctx, { kind: 'book', rec }), tap, { cls: 'gr-opt', lit: true, ...(no && o.why ? { state: o.why } : o.say ? { state: o.say } : {}) })
        : tileEl(tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist: words(o) }), tap, { cls: 'gr-opt' });
    /** @type {HTMLButtonElement} */ (b).disabled = no;
    b.dataset.id = o.id;
    setPicked(b, chosen.includes(o.id));
    all.set(o.id, b);
    return { el: b, n: o.n, g: top && chosen.includes(o.id) ? 'top' : spells ? String(o.lvl) : no && split ? 'no' : '' };
  });
  const lvls = [...new Set(options.map((o) => o.lvl ?? 0))].sort((a, b) => (high ? b - a : a - b));
  return pickList(id, picks, { rows, findCls: 'gr-find', groups: [...(top ? [{ key: 'top', title: top }] : []),
    ...(spells ? lvls.map((l) => ({ key: String(l), title: lvlTitle(l) })) : [{ key: '' }, { key: 'no', title: 'Пока нельзя', fold: true }])] });
}

