// Все живые эффекты интерфейса, по важности: первый узнавший себя и играет.
import { fightOn, fightOff } from './fight.js';
import { restLong, restShort } from './rest.js';
import { beastOn, beastOff, starsOn } from './form.js';
import { summonOn, summonOff, echoOn } from './summon.js';
import { hurt, heal, temp, zero, rise } from './body.js';
import { condOn, sleep } from './states.js';
import { condOff, wake } from './free.js';
import { basic } from './basic.js';
import { stable, dead, revive, illOn, illOff } from './life.js';
import { rageOff, laidOff, actOff, wardHit, tempHit } from './over.js';
import { wardOn, vesselIn, vesselOut } from './magic.js';
import { money, found, worn, gone, attuned } from './things.js';
import { unpacked, studied, sold, scribed, putIn, takeOut, cursed, uncursed, unattuned, spent, chargeUse, chargeBack } from './goods.js';
import { slotBack, prepared, copied } from './spells.js';
import { palHurt, palHeal, palDown, rideOn, rideOff, awayOn, awayOff, palSleep, palCondOn, palWake, palCondOff } from './pals.js';
import { elseOn, elseOff } from './shape.js';
import { resBack, lastCharge, turnedInto, palLoose, soul, mark } from './events.js';
import { focusOn, focusOff, laid, back } from './ties.js';
import { deed, gift, rescue } from './deed.js';
import { grave } from './parts/sorcerer-hurt.js';
import { relentless } from './parts/barbarian-hurt.js';
import { kin } from './parts/barbarian-auto.js';
import { sentinel } from './parts/paladin-hurt.js';
import { OWN_FX } from './own.js';
import { uncanny } from './parts/rogue-hurt.js';
import { surgeRow } from './surge.js';

export const EFFECTS = [restLong, restShort, surgeRow, rescue, ...OWN_FX, beastOn, beastOff, elseOn, elseOff, starsOn, vesselIn, vesselOut, summonOn, echoOn, summonOff, palLoose, palSleep, palWake, palCondOff, palCondOn, soul, lastCharge, turnedInto, wardOn, resBack, fightOn, fightOff, dead, revive, zero, rise, stable, sleep, wake, condOff, condOn, wardHit, uncanny, grave, relentless, sentinel, gift, hurt, heal, temp, tempHit, illOn, illOff, rageOff, laid, basic, slotBack, prepared, copied, palDown, palHurt, palHeal, rideOn, rideOff, awayOn, awayOff, unpacked, studied, sold, scribed, putIn, takeOut, cursed, uncursed, unattuned, spent, attuned, worn, found, gone, money, focusOn, focusOff, laidOff, actOff, chargeUse, chargeBack, mark, kin, deed, back];
