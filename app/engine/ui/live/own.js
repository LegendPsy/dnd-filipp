// СВОИ МЕХАНИКИ классов: живые эффекты девятнадцати механик (третий набор, Алексей 2026-12-25), по важности.
import { omenMine, omenYours, omenBack, moonTurn, moonLight, starSwap, starsOff, omenSky } from './fate.js';
import { runeWake, runeOff, runeSet } from './stones.js';
import { surge } from './wild.js';
import { shadeCatch, shadeWear, shadeOff } from './shade.js';
import { infuseMake, infuseOn, infuseOff, storePut, storeOff } from './maker.js';
import { drink, treat, give, takeBack, brew } from './potion.js';
import { suitOn, suitOff, suitSwap, gunOn, gunOff } from './machine.js';

export const OWN_FX = [starSwap, starsOff, omenMine, omenYours, omenBack, moonTurn, moonLight, omenSky, runeWake, runeOff, runeSet, surge, shadeCatch, shadeWear, shadeOff, infuseMake, infuseOn, infuseOff, storePut, storeOff, drink, treat, give, takeBack, brew, suitOn, suitOff, suitSwap, gunOn, gunOff];
