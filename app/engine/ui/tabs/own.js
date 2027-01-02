// СВОИ МЕХАНИКИ: где открывается окно каждой (показ одобрен Алексеем 2026-12-25). Одно правило на все: что нужно в бою,
// стоит полосой или плиткой на «Бое»; что читают и раскладывают заранее, стоит плиткой в «Запасах».
// Новая механика: своё окно в своём файле и строка здесь. Чего нет отдельной плиткой, говорят правила (Act.spot).
import { withArt } from '../sign-art.js';
import { omenBar, omenSheet } from './omen.js';
import { sorcerySheet } from './sorcery.js';
import { moonBar, moonSheet } from './moon.js';
import { eyePic, invocSheet, isLock } from './invocs.js';
import { hasInfuse, forgePic, infuseSheet } from './infuse.js';
import { elixBar, elixSheet } from './elixir.js';
import { armorBar, armorSheet } from './arcane-armor.js';
import { gunSheet } from './cannon.js';
import { bookPic, bookWords, booksOf, spellBook } from './spell-book.js';
import { starBar, starSheet } from './stars.js';
import { manBar, manSheet } from './maneuvers.js';
import { shotBar, shotSheet } from './shots.js';
import { runeBar, runeSheet } from './runes.js';
import { surgeBar, surgeSheet } from './wild-surge.js';
import { shadeSheet } from './shade.js';
import { formsSheet, hasShapes, beastPic } from './shapes.js';
import { actOf, svg } from './own-kit.js';
import { actSheet } from './fight.js';
import { SURGE_ACT } from '../surge.js';
import { infoEl } from '../buttons.js';

/** Полосы на «Бое», сверху вниз. @param {any} ctx @returns {HTMLElement[]} */
export const ownBars = (ctx) => [omenBar, moonBar, starBar, manBar, shotBar, runeBar, surgeBar, elixBar, armorBar].flatMap((f) => f(ctx));

/** Умение → своё окно вместо обычной карточки. @type {Record<string, (ctx: any) => void>} */
const OPEN = {
  'slot-to-points': (ctx) => sorcerySheet(ctx),
  'points-to-slot': (ctx) => sorcerySheet(ctx),
  'portent-self': (ctx) => omenSheet(ctx),
  'infuse-item': (ctx) => infuseSheet(ctx),
  'experimental-elixir': (ctx) => elixSheet(ctx),
  'arcane-armor': (ctx) => armorSheet(ctx),
  'eldritch-cannon': (ctx) => gunSheet(ctx),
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
  'experimental-elixir': (ctx) => elixSheet(ctx, { fix: true }),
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

/** Волна: к20, вокруг которого пошли круги. */
const wavePic = () => withArt(svg('ow-ic', '0 0 24 24', '<path d="M12 6l5 3v6l-5 3-5-3V9z"/><path d="M12 6l-3 7h6zM9 13l3 5 3-5"/><path d="M4 6.5c-2 3.4-2 7.6 0 11M20 6.5c2 3.4 2 7.6 0 11"/>'), 'wave');
/** Плитка волны; прошлая не доиграна (единица выпала, а к100 не бросили) — знак «i», как на луне отдыха. @param {any} ctx */
const waveSigns = (ctx) => [wavePic(), ...(ctx.hero.state?.surge ? [infoEl({ must: true, in: true })] : [])];

/** Плитка с рисунком вместо запаса. @param {any} ctx @param {string} id @param {string} n @param {Element | Element[]} pic @param {(c: any) => void} open @returns {import('./character2.js').Stock} */
const picStock = (ctx, id, n, pic, open) => ({ id: 'own-' + id, n, left: 1, max: 1, signs: [pic].flat(), say: `${n}. Открыть`, open: (c = ctx) => open(c) });

/** Волна дикой магии: её просит мастер посреди игры, поэтому она стоит сразу за костями хитов, рядом с «Потоком хаоса». @param {any} ctx @returns {import('./character2.js').Stock[]} */
export const surgeStock = (ctx) => (actOf(ctx, SURGE_ACT) ? [picStock(ctx, 'surge', 'Волна дикой магии', waveSigns(ctx), (c) => actSheet(c, actOf(c, SURGE_ACT)))] : []);

/** Плитки «Запасов» с рисунком: то, что читают и раскладывают вне боя. @param {any} ctx @returns {import('./character2.js').Stock[]} */
export function ownStocks(ctx) {
  /** @param {string} id @param {string} n @param {Element | Element[]} pic @param {(c: any) => void} open */
  const x = (id, n, pic, open) => picStock(ctx, id, n, pic, open);
  return [
    ...booksOf(ctx).map((cls) => x(`book-${cls}`, bookWords(ctx, cls).n, bookPic(), (c) => spellBook(c, cls))),
    ...(hasInfuse(ctx) ? [x('forge', 'Вливания', forgePic(), infuseSheet)] : []),
    ...(hasShapes(ctx) ? [x('shapes', 'Облики', beastPic(), formsSheet)] : []),
    ...(isLock(ctx) ? [x('inv', 'Воззвания', eyePic(), invocSheet)] : []),
  ];
}
