// Существа редакции 2014 (карта механик П3): звери SRD до ПО 1 (волна 1) и ПО 2–6 (волна 2), элементали и зомби SRD,
// стихийные и феи для заклинаний вызова, призванные духи и спутники классов, демоны, старшие стихийные и небожители
// для Призыва низших и высшего демона, элементаля и небожителя.
import { beasts } from './beasts.js';
import { beastsBig } from './beasts-big.js';
import { srdOther } from './srd-other.js';
import { elementalsFey } from './elementals-fey.js';
import { summoned } from './summoned.js';
import { classKin } from './class-kin.js';
import { spirits } from './spirits.js';
import { companions } from './companions.js';
import { fiends } from './fiends.js';
import { devils } from './devils.js';
import { elementalsHigh } from './elementals-high.js';
import { undead } from './undead.js';
import { spellMade } from './spell-made.js';

export const creatures = [...beasts, ...beastsBig, ...srdOther, ...elementalsFey, ...summoned, ...classKin, ...spirits, ...companions, ...fiends, ...devils, ...elementalsHigh, ...undead, ...spellMade];
