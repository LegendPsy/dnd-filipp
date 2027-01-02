// СПИСОК ВЫБОРА: одна деталь на все окна, где из длинного списка берут одно или отмечают несколько (Алексей 2026-12-23:
// «просто огромные списки огромных кнопок… у нас все компактно, у нас все размеренно»).
//
// ЗАМЫСЕЛ
//  • Вариант с коротким смыслом — общая плитка (tile.js) того же размера, что на «Бое», по две в ряд, в лотке, как на
//    «Экипировке». Где раньше входило восемь строк, входит шестнадцать.
//  • Вариант, который выбирают по описанию (черта, архетип, воззвание), — строка (rows.js): описание видно целиком.
//    Чем показать, решает длина слов (optionPicker), а не окно.
//  • Группы с заголовками; то, за чем окно открывают, первым; редкое свёрнуто одной строкой («Другое · 22»).
//  • Длинный список с поиском. Поиск прячет пустые группы и раскрывает свёрнутую.
//  • Нажали на плитку — на ней галочка, а дело делает главная кнопка внизу (Каталог, ОК-11, одобрено 2026-12-24):
//    берут одно — chooseOne («Взять», «Принять облик»), отмечают несколько — doneBtn («Готово»).
//  • Подпись плитки здесь может занять две строки, если имя заняло одну: размер плитки тот же, а «что изменится» целиком.
// Окно само плиток не собирает и своих размеров не задаёт. Вид — picks.css, проверка tests/ui/picks.test.js.

import { el, btn } from './tabs/parts.js';
import { deedBtn, setWords } from './buttons.js';

import { markHead } from './marks.js';
import { markPlace, wholeWords, hintAlts, itemAlts } from './place.js';
import { tileEl, tileOf, allDmg, dmgTile } from './tile.js';
import { numTile } from './nums.js';
import { num, roman } from './words.js';
import { partHead } from './heads.js';
import { findBox } from './fields.js';
import { rowList, pickRow } from './rows.js';

/**
 * Слова, по которым вариант тоже находят (облик, разновидность, английское имя); say — что тогда сказать на плитке.
 * @typedef {{w: string, say?: string}} PickWord
 * Вариант: el — готовая плитка или строка, n — имя, по нему ищут, g — ключ группы, more — другие слова для поиска.
 * @typedef {{el: HTMLElement, n: string, g?: string, more?: PickWord[]}} Pick
 * Группа: title — заголовок (нет — без него), fold — свёрнута, пока не нажмут, bare — без счёта (в ней отмечают и снимают
 * на месте, и число рядом с «Владеет» врало бы), say — слова под заголовком: что общее у всей группы.
 * @typedef {{key: string, title?: string, fold?: boolean, bare?: boolean, say?: string}} PickGroup
 */

/** С какого числа вариантов нужен поиск. */
export const FIND_FROM = 14;
/** Длиннее этого подпись в плитку не входит: такие варианты стоят строками. */
const TILE_WORDS = 34;

/** Слово для поиска: без регистра, «ё» как «е». @param {string} s */
const plain = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();

/** Слова строки по одному. @param {string} s */
const wordsOf = (s) => s.split(/[^а-яa-z0-9]+/).filter(Boolean);

/**
 * Сколько описок в набранном: 0–2, а если слово совсем другое — Infinity. Прощается одна описка с четырёх букв, две с шести;
 * в трёх буквах одна, только когда рядом есть ещё слова («тре-крин», «мог высшего»). Первая буква обязана совпасть, но «е» и «э»
 * на слух одно («ельф»). Недописанное слово тоже годится.
 * @param {string} a набрали @param {string} b слово записи @param {boolean} [near] рядом есть ещё слова
 */
function slips(a, b, near) {
  const max = a.length < 3 || (a.length === 3 && !near) ? 0 : a.length < 6 ? 1 : 2;
  if (!max || a[0].replace('э', 'е') !== b[0].replace('э', 'е')) return Infinity;
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  const d = Math.min(...row.slice(Math.max(1, a.length - max)));
  return d <= max ? d : Infinity;
}

/**
 * Что нашлось по набранному: сначала по имени (любая его часть), потом по другим словам (с начала слова), а если не нашлось
 * ничего — самое похожее с опиской: «гронг» → «Грунг». Одно правило на все списки выбора.
 * @param {Array<{n: string, more?: PickWord[]}>} picks @param {string} v
 * @returns {Map<number, string>} номер варианта → почему найден, если не по своему имени (слова на плитку) или пусто
 */
export function findPicks(picks, v) {
  const words = plain(v).split(/\s+/).filter(Boolean);
  /** @type {Map<number, string>} */
  const out = new Map();
  picks.forEach((x, i) => {
    const n = plain(x.n);
    let say = '';
    const ok = words.every((w) => {
      if (n.includes(w)) return true;
      const m = (x.more || []).find((y) => wordsOf(plain(y.w)).some((z) => z.startsWith(w)));
      if (m?.say) say = m.say;
      return !!m;
    });
    if (ok) out.set(i, say);
  });
  if (out.size || !words.length) return out;
  // составное имя прощаем по частям: «шодар-кай» — это «шодар» и «кай»
  const bits = wordsOf(plain(v)), near = bits.length > 1;
  if (!bits.length) return out;
  let best = Infinity;
  picks.forEach((x, i) => {
    let sum = 0, say = '';
    for (const w of bits) {
      let d = n0(plain(x.n), w, near);
      for (const y of x.more || []) { const e = n0(plain(y.w), w, near); if (e < d) { d = e; say = y.say || ''; } }
      sum += d;
    }
    if (sum === Infinity || sum > best) return;
    if (sum < best) { out.clear(); best = sum; }
    out.set(i, say);
  });
  return out;
}
/** Наименьшее число описок среди слов строки. @param {string} s @param {string} w @param {boolean} near рядом с w набрали ещё слова */
const n0 = (s, w, near) => (s.includes(w) ? 0 : Math.min(Infinity, ...wordsOf(s).map((z) => slips(w, z, near))));

/** Чего мир героя не предлагает: последняя группа, свёрнута; поиск её раскрывает. Слова одни на все окна. */
export const OUT_GROUP = { key: 'out', title: 'Не из этого мира', fold: true };
export const OUT_SAY = 'В вашем мире этого обычно нет: берите, если мастер разрешил.';

/** Лоток плиток. @param {string} id имя места (place.js) @param {HTMLElement[]} [tiles] */
export function tray(id, tiles = []) {
  const t = markPlace(el('div', 'pk-tray ft-new'), id);
  t.append(...tiles);
  return t;
}

/**
 * Вид урона прямо в окне («Хиты», сущность дрейка, сопротивления цели): все виды плитками со знаком и цветом, отмеченный —
 * с галочкой (Алексей 2026-12-26: «не видно никаких разделителей»). Что отмечено, помнит сама деталь.
 * @param {string[]} kinds @param {{label: string, on?: string[], many?: boolean, keep?: boolean, gist?: (t: string) => string, set: (t: string, on: boolean) => void}} o
 *   many — отметить можно несколько; keep — повторное нажатие не снимает (выбор обязателен)
 */
export function dmgPicks(kinds, o) {
  const have = new Set(o.on || []);
  /** @type {Map<string, HTMLElement>} */
  const all = new Map(kinds.map((t) => [t, dmgTile(t, () => {
    const was = have.has(t);
    if (was && o.keep) return;
    if (!o.many) have.clear();
    if (was) have.delete(t); else have.add(t);
    show();
    o.set(t, !was);
  }, o.gist?.(t) || '')]));
  const show = () => { for (const [t, b] of all) setPicked(b, have.has(t)); };
  for (const [t, b] of all) b.dataset.dmg = t;
  show();
  const box = tray('dmg.pick', [...all.values()]);
  box.classList.add('is-dmg-picks');
  // выбор — часть листа, в полосу дел шторки не поднимается (drawer.js STAY)
  box.dataset.stay = '';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', o.label);
  return settle(box);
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

/** Другая подпись у плитки, которая уже стоит: слова снова подберутся под место. @param {HTMLElement} b @param {string} text */
export function setHint(b, text) {
  const h = /** @type {HTMLElement} */ (b.querySelector('.ft-card-h'));
  if ((h.dataset.all ?? h.textContent) === text) return;
  h.dataset.all = h.textContent = text;
  delete h.dataset.mk;
  h.classList.toggle('is-gone', !text);
  settle(b.parentElement || b);
}

/**
 * Берут одно: нажали — на плитке галочка, внизу главная кнопка с самим делом; нажали ту же ещё раз — галочка снята.
 * Пока ничего не выбрано, кнопка тусклая и говорит, что выбрать.
 * @template T
 * @param {HTMLElement} acts полоса кнопок: окна (actsOf) или своя под списком (pickActs)
 * @param {{wait: string, word: (x: T) => import('./buttons.js').Words, run: (x: T) => void}} o
 * @returns {(tile: HTMLElement, x: T) => void} нажали плитку
 */
export function chooseOne(acts, o) {
  /** @type {{tile: HTMLElement, x: T} | null} */
  let now = null;
  const go = /** @type {HTMLButtonElement} */ (deedBtn(o.wait, () => { if (now) o.run(now.x); }, 'pk-go is-wait'));
  go.disabled = true;
  acts.append(go);
  return (tile, x) => {
    const on = now?.tile !== tile;
    if (now) setPicked(now.tile, false);
    if (on) setPicked(tile, true);
    now = on ? { tile, x } : null;
    setWords(go, now ? o.word(x) : o.wait);
    go.classList.toggle('is-wait', !now);
    go.disabled = !now;
  };
}

/** Кнопка под списком, который стоит не в своём окне, а посреди карточки: прилипает к низу, пока список листают. */
export const pickActs = () => el('div', 'pk-acts');

/** Отмечают несколько: отметки уже записаны, кнопка закрывает окно. @param {any} ctx */
export const doneBtn = (ctx) => deedBtn('Готово', () => ctx.drawer.hide(), 'pk-done');

/** Столько букв чисел входит в одну строку телефона; длиннее — строк две, и слов под ними на одну меньше. */
const FACTS_LINE = 48;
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
  if (facts) b.append(el('span', 'pk-say-f' + (facts.length > FACTS_LINE ? ' is-two' : ''), facts));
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
 * @param {{groups?: PickGroup[], find?: string | false, findFrom?: number, findCls?: string, rows?: boolean, none?: string, seek?: boolean}} [o]
 *   seek — поиск виден и тогда, когда все группы свёрнуты: он их раскрывает;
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
  /** Своя подпись плитки: пока ищут, на ней может стоять то, по чему нашли. @type {Map<Pick, string>} */
  const hints = new Map();
  /** @type {HTMLElement | null} */
  let seek = null;
  if (o.find !== false && picks.length >= (o.findFrom || FIND_FROM)) {
    const look = findBox(o.find || 'Найти по названию', (v) => {
      const on = !!plain(v);
      const hit = findPicks(picks, v);
      picks.forEach((x, k) => {
        x.el.hidden = on && !hit.has(k);
        if (x.more?.some((m) => m.say) && x.el.querySelector('.ft-card-h')) {
          if (!hints.has(x)) hints.set(x, /** @type {HTMLElement} */ (x.el.querySelector('.ft-card-h')).dataset.all ?? x.el.querySelector('.ft-card-h')?.textContent ?? '');
          setHint(x.el, (on && hit.get(k)) || hints.get(x) || '');
        }
      });
      let any = false;
      for (const s of secs) {
        const here = s.mine.some((x) => !x.el.hidden);
        s.sec.hidden = !here;
        if (here) any = true;
        // отмеченное в свёрнутой группе не прячем: стёр поиск — видно, что выбрано
        if (s.fold) s.open(on || s.on || s.mine.some((x) => x.el.classList.contains('is-on')));
      }
      none.hidden = any;
      // спрятанную плитку не измерить: имена и подписи подбираются заново, когда она вернулась
      if (!o.rows) settle(wrap);
    }, { cls: o.findCls });
    wrap.append(look.el);
    // всё свёрнуто — искать пока негде: поле появится вместе со списком
    if (!o.seek && groups.every((g) => g.fold)) { look.el.hidden = true; seek = look.el; }
  }
  for (const g of groups) {
    const mine = picks.filter((x) => (x.g || '') === g.key);
    if (!mine.length) continue;
    const sec = el('section', 'pk-sec');
    sec.dataset.sec = g.key;
    const list = o.rows ? rowList() : tray(`${id}${g.key ? '.' + g.key : ''}`);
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
      if (g.title) sec.append(partHead(g.title, g.bare ? {} : { count: mine.length }));
      if (g.say) sec.append(el('p', 'pk-lead', g.say));
      sec.append(list);
    }
    secs.push(s);
    wrap.append(sec);
  }
  wrap.append(none);
  return o.rows ? wrap : settle(wrap);
}

/** Заголовок круга. @param {number} lvl */
export const lvlTitle = (lvl) => (lvl ? `${roman(lvl)} круг` : 'Заговоры');

/**
 * Варианты вопроса (новый уровень, подготовка, книга, создание): заклинания — их общими плитками по кругам, короткие
 * варианты — плитками с именем, варианты с описанием — строками. Нажатие зовёт onTap; если он вернул список,
 * отметки обновляются на месте.
 * @param {any} ctx @param {string} id имя места
 * @param {Array<{id: string, n: string, ok?: boolean, why?: string, lvl?: number, s?: string, say?: string, out?: boolean, top?: boolean}>} options
 *   out — мир героя этого не предлагает: стоит в последней группе (OUT_GROUP); why — почему нельзя (или что сейчас); s — описание; say — слова окна вместо подписи («50 зм · 2 ч»)
 * @param {string[]} chosen @param {(id: string) => any} onTap
 * @param {{top?: string, high?: boolean, first?: string, rest?: string}} [o] first — заголовок для вариантов с пометкой top (эпические дары), rest — для остальных; top — заголовок первой группы: уже отмеченное собрано в ней, а не теряется
 *   среди остальных. Пока окно открыто, плитки не переезжают: снятая остаётся на месте, без галочки.
 *   high — круги заклинаний от старшего к младшему (новый уровень: сначала то, что только что открылось)
 */
export function optionPicker(ctx, id, options, chosen, onTap, { top, high, first, rest } = {}) {
  // одни виды урона — каждый своей плиткой со знаком и цветом вида
  const dmg = allDmg(options.map((o) => o.id));
  const words = (/** @type {typeof options[0]} */ o) => (o.ok === false ? o.why : o.s || o.why) || '';
  const spell = (/** @type {typeof options[0]} */ o) => (o.lvl !== undefined ? ctx.rules.spells.get(o.id) : undefined);
  const spells = options.length > 0 && options.every((o) => spell(o));
  const rows = !spells && options.some((o) => words(o).length > TILE_WORDS);
  // длинный список: чего взять нельзя, не мешает — свёрнуто внизу, каждое со словами почему
  const split = !spells && options.length >= FIND_FROM && options.some((o) => o.ok !== false);
  const only = options.every((o) => o.out) || (!top && options.some((o) => o.out && chosen.includes(o.id)));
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
        : tileEl({ ...tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist: words(o) }), ...(dmg ? { dmg: o.id } : {}) }, tap, { cls: 'gr-opt' });
    /** @type {HTMLButtonElement} */ (b).disabled = no;
    b.dataset.id = o.id;
    setPicked(b, chosen.includes(o.id));
    all.set(o.id, b);
    return { el: b, n: o.n, g: top && chosen.includes(o.id) ? 'top' : o.out ? 'out' : first && o.top ? 'first' : spells ? String(o.lvl) : no && split ? 'no' : '' };
  });
  const lvls = [...new Set(options.map((o) => o.lvl ?? 0))].sort((a, b) => (high ? b - a : a - b));
  return pickList(id, picks, { rows, findCls: 'gr-find', groups: [...(top ? [{ key: 'top', title: top }] : []), ...(first ? [{ key: 'first', title: first }] : []),
    ...(spells ? lvls.map((l) => ({ key: String(l), title: lvlTitle(l) })) : [{ key: '', ...(rest ? { title: rest } : {}) }, { key: 'no', title: 'Пока нельзя', fold: true }]), { ...OUT_GROUP, fold: !only }] });
}

/**
 * Нажали характеристику, когда прибавка «+2 к одной и +1 к другой или по +1 к трём»: +1, ещё раз +2, ещё раз снять. Лишнее уходит само,
 * с самого раннего: поменять мысль можно, ничего не снимая руками.
 * @param {string[]} have по одной записи на каждый +1 @param {string} id @param {number} n сколько +1 всего @returns {string[]}
 */
export function plusTurn(have, id, n) {
  if (have.filter((x) => x === id).length > 1) return have.filter((x) => x !== id);
  const next = [...have, id];
  const fits = () => { const two = next.length - new Set(next).size; return next.length <= n && (!two || (two === 1 && new Set(next).size < n)); };
  while (!fits()) next.splice(next.findIndex((x) => x !== id), 1);
  return next;
}

/**
 * «+1 к чему» у черты: характеристики числами, выбранная сразу показывает, какой станет (новый уровень, смена правил стола).
 * @param {{n: number, flex?: boolean, options: Array<{id: string, n: string, ok?: boolean, v?: any, why?: string}>}} p why — почему не вырастет (уже 20);
 *   flex — можно +2 к одной и +1 к другой: тогда в выбранном по записи на каждый +1
 * @param {string[]} have выбранное @param {(next: string[]) => void} onPick @returns {HTMLElement}
 */
export function plusRow(p, have, onPick) {
  const row = el('div', 'lv-plus1');
  if (p.options.length <= p.n) {
    // выбирать не из чего: только сказать, что вырастет
    for (const o of p.options) row.append(el('span', 'lv-plus1-n', o.why ? `${o.n} ${o.why}, остальное от черты вы получите` : `${o.n} ${o.v} → ${Number(o.v) + 1}`));
    return row;
  }
  row.classList.toggle('is-many', p.options.length > 3);
  row.append(el('span', 'lv-plus1-n', p.flex ? `+2 к одной и +1 к другой или +1 к ${p.n}. Ещё раз: +2` : p.n > 1 ? `+1 к ${p.n} характеристикам на выбор` : '+1 к характеристике на выбор'));
  for (const o of p.options) {
    const up = have.filter((x) => x === o.id).length;
    const b = numTile({ n: o.n, v: up && !o.why ? `${o.v} → ${Number(o.v) + up}` : `${o.v}`, note: o.why ? 'не вырастет' : undefined, sm: true },
      () => onPick(p.flex ? plusTurn(have, o.id, p.n) : have.includes(o.id) ? have.filter((x) => x !== o.id) : p.n > 1 ? [...have, o.id].slice(-p.n) : [o.id]), 'lv-p1');
    b.dataset.ab = o.id;
    /** @type {HTMLButtonElement} */ (b).disabled = o.ok === false;
    setPicked(b, have.includes(o.id));
    row.append(b);
  }
  return row;
}
