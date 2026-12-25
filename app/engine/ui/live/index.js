// Все живые эффекты интерфейса, по важности: первый узнавший себя и играет.
import { fightOn, fightOff } from './fight.js';
import { restLong, restShort } from './rest.js';
import { beastOn, beastOff, starsOn } from './form.js';
import { summonOn, summonOff, echoOn } from './summon.js';
import { hurt, heal, temp, zero, rise } from './body.js';
import { condOn, sleep } from './states.js';
import { condOff, wake } from './free.js';
import { chaos, toSlot, toPoints, wardOn, vesselIn, vesselOut, rageOn } from './magic.js';
import { money, found, worn, gone, attuned } from './things.js';
import { focusOn, focusOff, laid, back } from './ties.js';

export const EFFECTS = [restLong, restShort, beastOn, beastOff, starsOn, vesselIn, vesselOut, summonOn, echoOn, summonOff, chaos, toSlot, toPoints, wardOn, rageOn, fightOn, fightOff, zero, rise, sleep, wake, condOff, condOn, hurt, heal, temp, laid, attuned, worn, found, gone, money, focusOn, focusOff, back];
