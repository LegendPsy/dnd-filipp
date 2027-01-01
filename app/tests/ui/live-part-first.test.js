// ЧАСТЬ «ЗАГОВОРЫ И ПЕРВЫЙ КРУГ» (engine/ui/live/holds/first.js; Алексей 2026-12-26: «Все отлично, мне все понравилось»).
// Образец для остальных частей: таблица своих дел и больше ничего.
import { knows, me, ready, testPart } from '../helpers/live-part.js';
import { channelHero, handsHero, lockHero, markHero } from '../helpers/feature-heroes.js';
import { WIZ20 } from '../../samples/wiz20.js';
import * as scenes from '../../engine/ui/live/holds/first.js';

const wiz = ready(WIZ20, 'wizard', ['expeditious-retreat', 'protection-from-evil-and-good', 'silent-image', 'tashas-hideous-laughter', 'cause-fear']);
const priest = ready(channelHero(), 'cleric', ['bane', 'shield-of-faith']), knight = ready(handsHero(), 'paladin', ['divine-favor', 'heroism', 'compelled-duel', 'searing-smite']);
const trick = knows(wiz, 0, 'wizard-cantrips', ['friends', 'true-strike', 'fire-bolt']), nun = knows(priest, 0, 'cleric-cantrips', ['resistance', 'guidance', 'light']);
const witch = knows(() => lockHero(), 0, 'warlock-spells', ['hex', 'charm-person']), scout = knows(markHero, 1, 'ranger-spells', ['ensnaring-strike', 'cure-wounds']);

testPart({ name: 'заговоры и первый круг', scenes, casts: [
  ['friends', trick, 0, me], ['true-strike', trick, 0], ['resistance', nun, 0, me], ['bane', priest, 1], ['expeditious-retreat', wiz, 1, me], ['protection-from-evil-and-good', wiz, 1, me],
  ['silent-image', wiz, 1], ['hex', witch, 3, { opts: { way: 'str' } }], ['shield-of-faith', priest, 1, me], ['divine-favor', knight, 1, me], ['heroism', knight, 1, me], ['tashas-hideous-laughter', wiz, 1],
  ['cause-fear', wiz, 1], ['compelled-duel', knight, 1], ['searing-smite', knight, 1, me], ['ensnaring-strike', scout, 1, me],
] });
