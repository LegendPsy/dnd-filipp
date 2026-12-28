// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells89.js
import { astral, foresight, holyAura, invulnerability, telepathy } from './spells89-self.js';
import { darkStar, fortress, gate, prismaticWall, ravenousVoid, stormOfVengeance, timeStop, wish } from './spells89-land.js';
import { disasterBlade, imprisonment, massPolymorph, realityBreak, realityRoll, truePolymorph } from './spells89-other.js';
import { killWord } from './spells89-kill.js';
import { healWord, massHeal, timeRavage, trueResurrection, weird } from './spells89-mind.js';
export const HOLDS = {
    'holy-aura': holyAura, 'dark-star': darkStar, 'reality-break': realityBreak, 'blade-of-disaster': disasterBlade, 'mass-polymorph': massPolymorph, 'true-polymorph': truePolymorph, gate, 'storm-of-vengeance': stormOfVengeance,
    invulnerability, weird, 'ravenous-void': ravenousVoid,
};
export const WAYS = {
    'mighty-fortress': [fortress, 4200], telepathy: [telepathy, 3900], 'reality-break-roll': [realityRoll, 3300], 'power-word-kill': [killWord, 5000], foresight: [foresight, 3700], 'time-stop': [timeStop, 4200], wish: [wish, 4300],
    'astral-projection': [astral, 4000], imprisonment: [imprisonment, 4100], 'power-word-heal': [healWord, 3500], 'true-resurrection': [trueResurrection, 4000], 'prismatic-wall': [prismaticWall, 4000], 'mass-heal': [massHeal, 3900], 'time-ravage': [timeRavage, 4100],
};
export const AFTER = ['time-ravage'];
