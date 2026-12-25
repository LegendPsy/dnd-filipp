// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/own.js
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
import { formsSheet, hasShapes, pawPic } from './shapes.js';
import { actOf, svg } from './own-kit.js';
import { actSheet } from './fight.js';
import { SURGE_ACT } from '../surge.js';
import { infoEl } from '../buttons.js';
export const ownBars = (ctx) => [omenBar, moonBar, starBar, manBar, shotBar, runeBar, surgeBar, elixBar, armorBar].flatMap((f) => f(ctx));
const OPEN = {
    'slot-to-points': (ctx) => sorcerySheet(ctx),
    'points-to-slot': (ctx) => sorcerySheet(ctx, { way: 'slot' }),
    'portent-self': (ctx) => omenSheet(ctx),
    'infuse-item': (ctx) => infuseSheet(ctx),
    'experimental-elixir': (ctx) => elixSheet(ctx),
    'arcane-armor': (ctx) => armorSheet(ctx),
    'eldritch-cannon': (ctx) => gunSheet(ctx),
    'starry-form-archer': (ctx) => starSheet(ctx),
    'barbarian-wild-surge': (ctx) => surgeSheet(ctx),
    'mantle-of-whispers-capture': (ctx) => shadeSheet(ctx),
};
export function ownOpen(ctx, a) {
    if (!Object.hasOwn(OPEN, a.id))
        return false;
    OPEN[a.id](ctx);
    return true;
}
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
    ...Object.fromEntries(['cloud', 'fire', 'frost', 'hill', 'stone', 'storm'].map((k) => [`${k}-rune`, (ctx) => runeSheet(ctx, { at: `${k}-rune`, fix: true })])),
};
export const stockOpen = (id) => (Object.hasOwn(STOCK, id) ? STOCK[id] : undefined);
const wavePic = () => svg('ow-ic', '0 0 24 24', '<path d="M12 6l5 3v6l-5 3-5-3V9z"/><path d="M12 6l-3 7h6zM9 13l3 5 3-5"/><path d="M4 6.5c-2 3.4-2 7.6 0 11M20 6.5c2 3.4 2 7.6 0 11"/>');
const waveSigns = (ctx) => { var _a; return [wavePic(), ...(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.surge) ? [infoEl({ must: true, in: true })] : [])]; };
const picStock = (ctx, id, n, pic, open) => ({ id: 'own-' + id, n, left: 1, max: 1, signs: [pic].flat(), say: `${n}. Открыть`, open: (c = ctx) => open(c) });
export const surgeStock = (ctx) => (actOf(ctx, SURGE_ACT) ? [picStock(ctx, 'surge', 'Волна дикой магии', waveSigns(ctx), (c) => actSheet(c, actOf(c, SURGE_ACT)))] : []);
export function ownStocks(ctx) {
    const x = (id, n, pic, open) => picStock(ctx, id, n, pic, open);
    return [
        ...booksOf(ctx).map((cls) => x(`book-${cls}`, bookWords(ctx, cls).n, bookPic(), (c) => spellBook(c, cls))),
        ...(hasInfuse(ctx) ? [x('forge', 'Вливания', forgePic(), infuseSheet)] : []),
        ...(hasShapes(ctx) ? [x('shapes', 'Облики', pawPic(), formsSheet)] : []),
        ...(isLock(ctx) ? [x('inv', 'Воззвания', eyePic(), invocSheet)] : []),
    ];
}
