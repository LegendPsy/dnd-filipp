// СВОИ МЕХАНИКИ: где открывается окно каждой (показ одобрен Алексеем 2026-12-25). Одно правило на все: что нужно в бою,
// стоит полосой или плиткой на «Бое»; что читают и раскладывают заранее, стоит плиткой в «Запасах».
// Новая механика: своё окно в своём файле и строка здесь. Чего нет отдельной плиткой, говорят правила (Act.spot).
import { omenBar, omenSheet } from './omen.js';
import { sorcerySheet } from './sorcery.js';
import { moonBar, moonSheet } from './moon.js';
import { eyePic, invocSheet, isLock } from './invocs.js';
import { bookPic, bookWords, booksOf, spellBook } from './spell-book.js';
import { starBar, starSheet } from './stars.js';
import { manBar, manSheet } from './maneuvers.js';
import { shotBar, shotSheet } from './shots.js';
import { runeBar, runeSheet } from './runes.js';
import { surgeBar, surgeSheet } from './wild-surge.js';
import { shadeSheet } from './shade.js';
import { formsSheet, hasShapes, pawPic } from './shapes.js';

/** Полосы на «Бое», сверху вниз. @param {any} ctx @returns {HTMLElement[]} */
export const ownBars = (ctx) => [omenBar, moonBar, starBar, manBar, shotBar, runeBar, surgeBar].flatMap((f) => f(ctx));

/** Умение → своё окно вместо обычной карточки. @type {Record<string, (ctx: any) => void>} */
const OPEN = {
  'slot-to-points': (ctx) => sorcerySheet(ctx),
  'points-to-slot': (ctx) => sorcerySheet(ctx, { way: 'slot' }),
  'portent-self': (ctx) => omenSheet(ctx),
  'starry-form-archer': (ctx) => starSheet(ctx),
  'barbarian-wild-surge': (ctx) => surgeSheet(ctx),
  'mantle-of-whispers-capture': (ctx) => shadeSheet(ctx),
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
  'lunar-boons': (ctx) => moonSheet(ctx, { fix: true }),
  'cosmic-omen': (ctx) => starSheet(ctx, { fix: true }),
  'superiority-dice': (ctx) => manSheet(ctx, { fix: true }),
  'superior-technique-die': (ctx) => manSheet(ctx, { fix: true }),
  'martial-adept-die': (ctx) => manSheet(ctx, { fix: true }),
  'arcane-shot': (ctx) => shotSheet(ctx, { fix: true }),
  ...Object.fromEntries(['cloud', 'fire', 'frost', 'hill', 'stone', 'storm'].map((k) => [`${k}-rune`, (/** @type {any} */ ctx) => runeSheet(ctx, { at: `${k}-rune`, fix: true })])),
};
/** @param {string} id запас @returns {((ctx: any) => void) | undefined} */
export const stockOpen = (id) => (Object.hasOwn(STOCK, id) ? STOCK[id] : undefined);

/** Плитки «Запасов» с рисунком: то, что читают и раскладывают вне боя. @param {any} ctx @returns {import('./character2.js').Stock[]} */
export function ownStocks(ctx) {
  /** @param {string} id @param {string} n @param {Element} pic @param {(c: any) => void} open */
  const x = (id, n, pic, open) => ({ id: 'own-' + id, n, left: 1, max: 1, signs: [pic], say: `${n}. Открыть`, open: (c = ctx) => open(c) });
  return [
    ...booksOf(ctx).map((cls) => x(`book-${cls}`, bookWords(ctx, cls).n, bookPic(), (c) => spellBook(c, cls))),
    ...(hasShapes(ctx) ? [x('shapes', 'Облики', pawPic(), formsSheet)] : []),
    ...(isLock(ctx) ? [x('inv', 'Воззвания', eyePic(), invocSheet)] : []),
  ];
}
