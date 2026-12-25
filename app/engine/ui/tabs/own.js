// СВОИ МЕХАНИКИ: где открывается окно каждой (показ одобрен Алексеем 2026-12-25). Одно правило на все: что нужно в бою,
// стоит полосой или плиткой на «Бое»; что читают и раскладывают заранее, стоит плиткой в «Запасах».
// Новая механика: своё окно в своём файле и строка здесь. Чего нет отдельной плиткой, говорят правила (Act.spot).
import { omenBar, omenSheet } from './omen.js';
import { sorcerySheet } from './sorcery.js';
import { moonBar, moonSheet } from './moon.js';
import { eyePic, invocSheet, isLock } from './invocs.js';
import { hasInfuse, forgePic, infuseSheet } from './infuse.js';
import { elixBar, elixSheet } from './elixir.js';
import { armorBar, armorSheet } from './arcane-armor.js';
import { gunSheet } from './cannon.js';
import { bookPic, bookWords, booksOf, spellBook } from './spell-book.js';

/** Полосы на «Бое», сверху вниз. @param {any} ctx @returns {HTMLElement[]} */
export const ownBars = (ctx) => [omenBar, moonBar, elixBar, armorBar].flatMap((f) => f(ctx));

/** Умение → своё окно вместо обычной карточки. @type {Record<string, (ctx: any) => void>} */
const OPEN = {
  'slot-to-points': (ctx) => sorcerySheet(ctx),
  'points-to-slot': (ctx) => sorcerySheet(ctx, { way: 'slot' }),
  'portent-self': (ctx) => omenSheet(ctx),
  'infuse-item': (ctx) => infuseSheet(ctx),
  'experimental-elixir': (ctx) => elixSheet(ctx),
  'arcane-armor': (ctx) => armorSheet(ctx),
  'eldritch-cannon': (ctx) => gunSheet(ctx),
};
/** @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function ownOpen(ctx, a) {
  if (!Object.hasOwn(OPEN, a.id)) return false;
  OPEN[a.id](ctx);
  return true;
}

/** Запас героя → окно, где его тратят. fix — окно открыто из «Запасов»: там запас можно поправить рукой. @type {Record<string, (ctx: any) => void>} */
const STOCK = {
  'sorcery-points': (ctx) => sorcerySheet(ctx, { fix: true }),
  portent: (ctx) => omenSheet(ctx),
  'experimental-elixir': (ctx) => elixSheet(ctx, { fix: true }),
  'lunar-boons': (ctx) => moonSheet(ctx, { fix: true }),
};
/** @param {string} id запас @returns {((ctx: any) => void) | undefined} */
export const stockOpen = (id) => (Object.hasOwn(STOCK, id) ? STOCK[id] : undefined);

/** Плитки «Запасов» с рисунком: то, что читают и раскладывают вне боя. @param {any} ctx @returns {import('./character2.js').Stock[]} */
export function ownStocks(ctx) {
  /** @param {string} id @param {string} n @param {Element} pic @param {(c: any) => void} open */
  const x = (id, n, pic, open) => ({ id: 'own-' + id, n, left: 1, max: 1, signs: [pic], say: `${n}. Открыть`, open: (c = ctx) => open(c) });
  return [
    ...booksOf(ctx).map((cls) => x(`book-${cls}`, bookWords(ctx, cls).n, bookPic(), (c) => spellBook(c, cls))),
    ...(hasInfuse(ctx) ? [x('forge', 'Вливания', forgePic(), infuseSheet)] : []),
    ...(isLock(ctx) ? [x('inv', 'Воззвания', eyePic(), invocSheet)] : []),
  ];
}
