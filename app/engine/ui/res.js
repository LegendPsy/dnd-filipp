// Знаки ресурсов (Алексей 2026-12-13): одинаковые ресурсы — одинаковыми знаками, разные — разными, везде в приложении.
// Две семьи знаков: ЦЕНА ХОДА (.cost-action/-bonus/-reaction/-free, «чем платишь временем») и ЗАПАСЫ
// (.rs-*, «что тратишь»). Вид задаёт engine/ui/res.css (у каждого запаса своя форма и свой цвет); здесь только смысл.
//   rs-slot   ячейки заклинаний
//   rs-pact   ячейки договора колдуна: та же ячейка с тёмной прорезью, «кошачий глаз» (класс стоит вместе с rs-slot, поэтому
//             форму, краску и размер она берёт у ячейки сама, в любом облике)
//   rs-sorc   единицы чародейства
//   rs-chaos  Поток хаоса и другие «раз до отдыха» своего класса со своим счётчиком
//   rs-pool   прочие запасы умений (ци, ярость, Божественный канал, бесплатные разы черт и подклассов)
//   rs-charge заряды вещей
//   rs-hd     кости хитов
//   rs-insp   вдохновение
// СВОЙ ЗНАЧОК У КАЖДОГО ЗАПАСА (Алексей 2026-12-15): ЗНАЧОК = КАКОЙ ЗАПАС, ЦВЕТ = ОТКУДА. Таблица — res-icons.js,
// камешек получает класс rs-ic и rs-k<номер>: рисунок маской, цвет — круглый переход от середины к краю.
// Ячейки (бирюзовые квадратики, у договора с прорезью), кости хитов (сердце) и заряды вещей (шестиугольник) остаются своими знаками.

import { ICON, COLORS } from './res-icons.js';
import { glyphSvg, reliefAt } from './res-relief.js';
import { resArt } from './sign-art.js';
import { PSI_POOLS } from '../core/places.js';
import { roman } from './words.js';

/** Слова «осталось N из M» (без M — «осталось N»): единственное место этих слов в приложении. @param {number} left @param {number} [max] */
export const leftOf = (left, max) => (max ? `осталось ${left} из ${max}` : `осталось ${left}`);

/** Подпись потраченного запаса: единственное место этих слов. */
export const SPENT_WORDS = 'потрачено, вернётся после отдыха';

/** То же по записи запаса: не всякий ждёт отдыха. @param {any} r */
export function spentWords(r) {
  const on = /** @type {string[]} */ ([]).concat(r?.on || []);
  if (on.some((x) => ['turn', 'each-turn', 'round'].includes(x))) return 'уже было в этот ход';
  if (on.includes('days')) return 'уже было, срок ещё не прошёл';
  // само не возвращается: счёт на одно заклинание (Малые метеоры) или запас, который ещё копят (Фонарь духов)
  if (on.length && on.every((x) => x === 'never')) return r.gain ? 'пока пусто' : 'потрачено';
  return on.length && on.every((x) => x === 'rage') ? 'уже было, вернётся с новой Яростью' : SPENT_WORDS;
}

/** Когда запас вернётся, словами. @param {any} r */
export function backWords(r) {
  const on = [].concat(r?.on || []);
  if (on.includes('short')) return 'Вернётся после короткого или долгого отдыха.';
  const part = Number(r?.back?.short) || 0; // часть возвращает и короткий (Чародейское восстановление)
  if (on.includes('long') || on.includes('dawn')) return part > 0 && !r.gain ? `Вернётся после долгого отдыха, после короткого только ${part}.` : 'Вернётся после долгого отдыха.';
  return on.includes('days') ? 'Срок в днях стоит в описании. Прошёл — отметьте это в карточке вещи.' : '';
}

/** То же плашкой «Вернётся»: «долгий отдых». @param {any} r */
export function backShort(r) {
  const on = [].concat(r?.on || []);
  return on.includes('short') ? 'любой отдых' : on.includes('long') || on.includes('dawn') ? 'долгий отдых' : on.includes('days') ? 'через несколько дней' : '';
}

/** Откуда бесплатный раз, словами. @type {Record<string, string>} */
export const FROM_KIND = { feat: 'от черты', race: 'от расы', item: 'от вещи', background: 'от предыстории', class: 'от умения класса', subclass: 'от умения класса' };

/**
 * «Раз в день от расы», «раз от черты»: бесплатный раз словами (запас, что возвращается коротким отдыхом, «в день» не зовётся).
 * @param {any} r запись запаса (on — когда вернётся, src — откуда)
 */
export const timesWords = (r) => `раз${/** @type {string[]} */ ([]).concat(r?.on || []).includes('short') ? '' : ' в день'}${FROM_KIND[r?.src?.kind] ? ' ' + FROM_KIND[r.src.kind] : ''}`;

/** Вид запаса по его id в sheet.res. @param {string} [id] */
export function resKind(id = '') {
  if (id === 'sorcery-points') return 'sorc';
  if (id === 'tides-of-chaos') return 'chaos';
  if (id === 'insp') return 'insp';
  if (id === 'slot') return 'slot';
  if (id === 'pact-slots') return 'pact';
  if (/^hd\d*$/.test(id)) return 'hd';
  if (/-charges$/.test(id)) return 'charge';
  return 'pool';
}

/**
 * Ключ значка запаса в res-icons.js. id — как в sheet.res (второй источник того же заклинания — «id@источник»),
 * src — sheet.res[id].src (откуда запас: умение расы, черта, подкласс). Нет значка — null (рисуется вид запаса).
 * @param {string} [id] @param {{id?: string}} [src] @returns {string|null}
 */
export function iconKey(id = '', src) {
  if (!id) return null;
  const base = id.split('@')[0];
  const fid = src?.id || id.split('@')[1];
  if (fid && ICON[`${base}|${fid}`]) return `${base}|${fid}`;
  if (fid && ICON[`*|${fid}`]) return `*|${fid}`;
  if (ICON[base]) return base;
  // источник не известен: заклинание с несколькими источниками — первый
  const any = Object.keys(ICON).find((k) => k.startsWith(base + '|'));
  return any ?? null;
}

const KEYS = Object.keys(ICON);
/** @type {Map<string, number>} */
const IDX = new Map(KEYS.map((k, i) => [k, i]));
/** @type {Set<number>} */
const made = new Set();
/** @type {CSSStyleSheet|null} */
let sheet = null;

/** Имя запаса в облике: «shield|githzerai-psionics-2022» → shield_githzerai-psionics-2022. @param {string} key */
export const skinName = (key) => key.replace('*', 'any').replace('|', '_');

/**
 * Правило CSS значка (рисунок и цвета) — в общий лист стилей, один раз на значок.
 * Главный тут облик: есть у него заливка --m-res-<запас> или рисунок --i-res-<запас>, знак берёт их и меняется
 * сразу везде; нет — рисунок и два цвета из таблицы res-icons.js. Облик, где нарисованы все знаки разом (--art-res),
 * берёт клетку этого запаса (--sg-x, --sg-y).
 * @param {string} key
 */
function ruleFor(key) {
  const i = /** @type {number} */ (IDX.get(key));
  if (made.has(i) || typeof document === 'undefined') return `rs-k${i}`;
  made.add(i);
  const [g, a, b] = ICON[key];
  if (!sheet) {
    const st = document.createElement('style');
    st.id = 'rs-icons';
    document.head.append(st);
    sheet = st.sheet;
  }
  const fill = `--m-res-${skinName(key)}`, pic = `--i-res-${skinName(key)}`;
  sheet?.insertRule(`.rs-k${i}{--rs-fill:var(${fill});--rs-m:var(${pic},url("data:image/svg+xml,${encodeURIComponent(glyphSvg(g))}"));--rs-3d:var(--m-res-relief,none) ${reliefAt(g)} no-repeat;--rs-a:${COLORS[a]};--rs-b:${COLORS[b]};${resArt(ICON[key])}}`, sheet.cssRules.length);
  return `rs-k${i}`;
}

/**
 * Классы камешка запаса по его id: вид запаса и, если у запаса есть свой значок, сам значок.
 * @param {string} [id] @param {{id?: string}} [src] откуда запас (sheet.res[id].src)
 */
export function resLook(id = '', src) {
  const kind = resKind(id);
  // кости псионики — сами кости: к6 куб, к8 ромб, к10 «змей», к12 пятиугольник (res.css)
  const die = PSI_POOLS.includes(id) ? /** @type {any} */ (src)?.die : 0;
  if (die) return `${resClass(kind)} rs-ic rs-die rs-d${die}`;
  if (kind === 'hd' || kind === 'charge' || kind === 'pact') return resClass(kind);
  // свой раз у вещи (Жемчужина силы «Вернуть ячейку»): знак заряда вещи, как у её зарядов, — значок запаса не нужен,
  // вещь и так подписана своим именем
  if (/** @type {any} */ (src)?.kind === 'item') return resClass('charge');
  const key = iconKey(id, src);
  return key === null ? resClass(kind) : `${resClass(kind)} rs-ic ${ruleFor(key)}${resArt(ICON[key]) ? ' rs-art' : ''}`;
}

/** Классы камешка запаса. @param {string} kind */
export const resClass = (kind) => (kind === 'pact' ? 'rs rs-slot rs-pact' : `rs rs-${kind}`);

/**
 * Цена в запасе знаками (Алексей 2026-12-14): где сказано «тратит N» — столько же знаков этого запаса,
 * как они выглядят у героя (2 единицы чародейства = две салатовые звёздочки). Больше 6 знаков не рисуем
 * (столько на глаз не сосчитать — остаётся число словами). Подпись вроде «за круг» — через CSS, не в тексте.
 * @param {string} kind вид запаса (resKind) @param {number} n сколько тратится @param {string} [per] цена «за круг» и т.п.
 * @param {string} [id] id запаса — тогда знак его собственный (res-icons.js) @param {{id?: string}} [src]
 * @returns {HTMLElement | null}
 */
export function costPips(kind, n, per, id, src) {
  const k = Math.floor(n) || 0;
  if (!per && (k < 1 || k > 6)) return null;
  const s = document.createElement('span');
  s.className = 'rs-cost';
  s.setAttribute('aria-hidden', 'true');
  if (per) s.dataset.per = per;
  for (let i = 0; i < (per ? 1 : k); i++) { const p = document.createElement('i'); p.className = 'pip ' + (id || KIND_ID[kind] ? resLook(id || KIND_ID[kind], src) : resClass(kind)); s.append(p); }
  return s;
}

/** Запас по умолчанию для вида из слов описания. @type {Record<string, string>} */
const KIND_ID = { sorc: 'sorcery-points', chaos: 'tides-of-chaos', insp: 'insp', ki: 'ki' };

/** Вид запаса по словам описания («единицу чародейства», «очко ци», «заряд», «ячейку 2 круга», «кость хитов»). @param {string} t */
export function kindOfWords(t) {
  if (/чародейства/i.test(t)) return 'sorc';
  if (/ячейк/i.test(t)) return 'slot';
  if (/заряд/i.test(t)) return 'charge';
  if (/кост[а-яё]*\s+хит/i.test(t)) return 'hd';
  if (/очк[а-яё]*\s+ци(?![а-яё])/i.test(t)) return 'ki';
  return '';
}

/**
 * Камешки запаса рядом со словами («осталось 2 из 3» значками): тот же значок, что везде у героя.
 * Больше many (обычно 8) — один значок и число. id — ключ в sheet.res, r — сама запись (left, max, src).
 * @param {string} id @param {{left: number, max: number, src?: any, free?: boolean}} r @param {number} [many] @returns {HTMLElement}
 */
export function resPipsEl(id, r, many = 8) {
  const box = document.createElement('span');
  box.className = 'rs-left';
  box.setAttribute('aria-label', r.free ? 'без счёта' : leftOf(r.left, r.max));
  const look = resLook(id, r.src);
  const pip = (/** @type {boolean} */ spent) => { const p = document.createElement('i'); p.className = `pip ${look}${spent ? ' is-spent' : ''}`; return p; };
  // запас без ограничения (Ярость варвара 20 уровня): считать нечего
  if (r.free) {
    const n = document.createElement('b');
    n.textContent = '∞';
    box.append(pip(false), n);
    return box;
  }
  if (r.max > many) {
    const n = document.createElement('b');
    n.textContent = `${r.left}/${r.max}`;
    box.append(pip(r.left <= 0), n);
    return box;
  }
  for (let i = 0; i < r.max; i++) box.append(pip(i >= r.left));
  return box;
}

/**
 * Ячейки одного круга: строка sheet.slots, sheet.slotsPay (там же ячейки договора этого круга, pact) или сами ячейки договора.
 * @typedef {{left: number, max: number, pact?: {left: number, max: number}}} SlotSet
 */
/**
 * Камешки ячеек одного круга, одни на все места: обычные, за ними ячейки договора. У двух видов вместе первым гаснет крайний
 * справа: умения тратят ячейку договора раньше обычной. Созданная сверх предела («Творящий чародей») стоит тут же.
 * @param {SlotSet} sl @param {{cls?: string, back?: number}} [o] cls — свой класс места; back — сколько сейчас вернётся: они светятся
 * @returns {HTMLElement[]}
 */
export function slotGems(sl, { cls = '', back = 0 } = {}) {
  /** @type {HTMLElement[]} */
  const out = [];
  const row = (/** @type {string} */ kind, /** @type {number} */ max, /** @type {number} */ left, /** @type {number} */ more) => {
    for (let i = 0; i < Math.max(max, left); i++) {
      const p = document.createElement('i');
      p.className = `pip${cls ? ' ' + cls : ''} ${resClass(kind)}${i < left ? '' : i < left + more ? ' is-new' : ' is-spent'}`;
      out.push(p);
    }
  };
  const p = sl.pact || { left: 0, max: 0 }, max = sl.max - p.max, left = sl.left - p.left;
  const own = Math.min(back, Math.max(0, max - left));
  row('slot', max, left, own);
  row('pact', p.max, p.left, back - own);
  return out;
}
/** Сколько ячеек круга осталось, словами: «осталось 4 из 5, из них договора 1 из 2». @param {SlotSet} sl */
export const slotWords = (sl) => leftOf(sl.left, sl.max) + (sl.pact && sl.pact.max < sl.max ? `, из них договора ${sl.pact.left} из ${sl.pact.max}` : '');

/**
 * Круг и его ячейки одной строкой, как на «Бое»: знак круга, рядом все его ячейки. Стоит между «−» и «+» везде, где ячейки
 * возвращают или правят рукой (Алексей 2026-12-26: «лучше показывать эти ячейки с кругами… нагляднее и понятнее»).
 * @param {number} lvl @param {SlotSet} r @param {number} [more] сколько из потраченных сейчас вернётся: они светятся
 */
export function slotRow(lvl, r, more = 0) {
  const row = document.createElement('span'), n = document.createElement('b'), pips = document.createElement('span');
  row.className = 'slot-row';
  n.textContent = roman(lvl);
  n.setAttribute('aria-label', `${roman(lvl)} круг`);
  pips.className = 'rs-left';
  pips.setAttribute('aria-label', more ? `будет ${r.left + more} из ${r.max}` : slotWords(r));
  pips.append(...slotGems(r, { back: more }));
  row.append(n, pips);
  return row;
}
