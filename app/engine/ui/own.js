// СВОИ МЕХАНИКИ: что о них говорит плитка (показ одобрен Алексеем 2026-12-25). У механики одно окно, и вход в него один:
// полоса на «Бое», плитка там же или плитка в «Запасах». Здесь только имя и подпись плитки, без окон: этот файл читает
// tile.js, а окна сами рисуют плитки. Какое окно открыть, решает tabs/own.js.

import { CANNON, STORED, cannonKind } from '../core/artificer.js';
import { itemName } from '../core/item-name.js';
import { CATCH, WEAR, shadeOf } from '../core/shades.js';

/** Числа знамения; нет вовсе — ещё не брошены. @param {any} ctx @returns {number[] | undefined} */
export const omens = (ctx) => ctx.hero.state?.dice?.portent;

/** Чужая тень одной строкой: поймана ли и чья. @param {any} ctx */
function shadeGist(ctx) {
  const { at, now } = shadeOf(ctx.hero);
  return at ? now?.n || (at === 'worn' ? 'облик на вас' : 'поймана') : 'пока не поймана';
}

/** Как тень названа среди действующего: умение зовётся делом («Поймать тень»), а действует сама тень. @param {any} ctx @param {string} id */
export function shadeName(ctx, id) {
  if (id !== CATCH && id !== WEAR) return '';
  const n = shadeOf(ctx.hero).now?.n;
  return (id === WEAR ? 'Чужой облик' : 'Пойманная тень') + (n ? `: ${n}` : '');
}

/** Лицо плитки: умение, которым открывается окно механики. @type {Record<string, {n: string, gist: (ctx: any) => string}>} */
const FACE = {
  // ячейка в единицы и обратно — одно дело, одно окно
  'slot-to-points': { n: 'Чародейство', gist: () => 'обмен ячеек и единиц' },
  'portent-self': { n: 'Знамение', gist: (ctx) => (omens(ctx) || []).join(' и ') || 'чисел нет' },
  'infuse-item': { n: 'Вливания', gist: () => 'что вложено в вещи' },
  'experimental-elixir': { n: 'Эликсиры', gist: () => 'полка и друзья' },
  'arcane-armor': { n: 'Мистический доспех', gist: (ctx) => (/** @type {Record<string, string>} */ ({ guardian: 'Страж', infiltrator: 'Лазутчик' })[ctx.hero.state?.modes?.['armor-model']] || 'модель не выбрана').toLowerCase() },
  // три созвездия, а не одно: «Чаша» и «Дракон» живут в том же окне
  'starry-form-archer': { n: 'Звёздная карта', gist: () => 'три созвездия' },
  'barbarian-wild-surge': { n: 'Всплеск дикости', gist: () => 'вместе с яростью' },
  // поймать, надеть, снять
  'mantle-of-whispers-capture': { n: 'Чужая тень', gist: shadeGist },
};

/** Этой плиткой открывают окно механики. @param {string} id умение */
export const isDoor = (id) => Object.hasOwn(FACE, id);

/** Плитка-дверь живёт не только своим действием, а и тем, что лежит в её окне: вливания в вещах, выпитый эликсир. @type {Record<string, RegExp>} */
const INSIDE = { 'infuse-item': /^infuse-(?!item$)/, 'experimental-elixir': /^elixir-/ };
/** Что из окна этой плитки действует последним: его материал и под стеклом. Нет ничего — пусто. @param {any} ctx @param {string} id @returns {string} */
export function insideNow(ctx, id) {
  const re = Object.hasOwn(INSIDE, id) ? INSIDE[id] : null;
  return re ? (ctx.hero.state?.act || []).filter((/** @type {any} */ y) => re.test(y.id) && y.src !== 'other').at(-1)?.id || '' : '';
}

/** Плитка входа в своё окно: сколько чего осталось, рассказывает само окно. @param {any} ctx @param {any} a @returns {Partial<import('./tile.js').Tile> | null} */
export function ownTile(ctx, a) {
  const f = isDoor(a.id) ? FACE[a.id] : null;
  return f && { n: f.n, gist: f.gist(ctx), res: null, pay: [], also: [], more: [], race: undefined, spent: false };
}

// ——— хранящий заклинания предмет: слова для плиток и карточек ———

const STORE = 'spell-storing-item';
/** Заклинание в предмете: id, запас и имя; нет предмета вовсе — null, пустой — id ''. @param {any} ctx @returns {{id: string, res: string, r: any, n: string} | null} */
export function storing(ctx) {
  if (!(ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === STORE && !f.no)) return null;
  const e = Object.entries(/** @type {Record<string, any>} */ (ctx.sheet.res || {})).find(([, r]) => r.src?.id === STORE);
  if (!e) return { id: '', res: '', r: { left: 0, max: 0 }, n: '' };
  const id = e[0].split('@')[0];
  return { id, res: e[0], r: e[1], n: ctx.rules.spells.get(id)?.n || '' };
}
/** В какой вещи: её запись в сумке; у друга или ещё не названа — undefined. @param {any} ctx */
export const storeIt = (ctx) => (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === ctx.hero.state?.store?.uid);
/** Имя вещи: своя, у друга или ещё не названа. @param {any} ctx */
export function storeName(ctx) {
  const it = storeIt(ctx);
  return it ? itemName(ctx.rules, it) : ctx.hero.state?.store?.uid === 'other' ? 'Вещь друга' : 'Хранящий предмет';
}
/** Заклинание есть только в вещи: сам герой его сейчас не накладывает. @param {any} ctx @param {string} id */
export function storeOnly(ctx, id) {
  const l = (ctx.sheet.spells || []).filter((/** @type {any} */ x) => x.id === id);
  return l.length > 0 && l.every((/** @type {any} */ x) => x.by === STORED);
}
/** Запас раз лежит в вещи. @param {any} r */
export const isStoreRes = (r) => r?.src?.id === STORE;
/** Подпись «из какой вещи». @param {any} ctx */
export const storeFrom = (ctx) => { const n = storeName(ctx); return n[0].toLowerCase() + n.slice(1); };

// ——— мистическая пушка: имя по виду ———

export const isCannon = (/** @type {any} */ s) => s.id === CANNON;
/** «Огнемёт»; две одинаковые зовутся по номерам. @param {any} ctx @param {any} s лист пушки */
export function gunName(ctx, s) {
  const k = cannonKind(s), same = (ctx.sheet.sum || []).filter((/** @type {any} */ y) => isCannon(y) && cannonKind(y) === k);
  const n = ctx.rules.creatures.get(CANNON)?.choose?.[0]?.from?.opts?.find((/** @type {any} */ o) => o.id === k)?.n || s.n;
  return n + (same.length > 1 ? ` ${same.findIndex((/** @type {any} */ y) => y.uid === s.uid) + 1}` : '');
}
