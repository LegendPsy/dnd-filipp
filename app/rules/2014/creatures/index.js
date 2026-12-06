// Существа редакции 2014 (карта механик П3, волна 1): звери SRD до ПО 1, элементали и зомби SRD, призванные духи
// и спутники классов. Волна 2 (звери до ПО 6 для Круга Луны, нежить, феи, исчадия, небожители) — следующими тредами.
import { beasts } from './beasts.js';
import { srdOther } from './srd-other.js';
import { summoned } from './summoned.js';
import { companions } from './companions.js';

export const creatures = [...beasts, ...srdOther, ...summoned, ...companions];
