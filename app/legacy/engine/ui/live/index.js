// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/index.js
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
import { toSlot, toPoints, wardOn, vesselIn, vesselOut } from './magic.js';
import { money, found, worn, gone, attuned } from './things.js';
import { unpacked, studied, sold, scribed, putIn, takeOut, cursed, uncursed, unattuned, spent, chargeUse, chargeBack } from './goods.js';
import { slotBack, prepared, copied } from './spells.js';
import { palHurt, palHeal, palDown, rideOn, rideOff, awayOn, awayOff } from './pals.js';
import { focusOn, focusOff, laid, back } from './ties.js';
import { deed } from './deed.js';
import { OWN_FX } from './own.js';
export const EFFECTS = [restLong, restShort, ...OWN_FX, beastOn, beastOff, starsOn, vesselIn, vesselOut, summonOn, echoOn, summonOff, toSlot, toPoints, wardOn, fightOn, fightOff, dead, revive, zero, rise, stable, sleep, wake, condOff, condOn, wardHit, hurt, heal, temp, tempHit, illOn, illOff, rageOff, laid, basic, slotBack, prepared, copied, palDown, palHurt, palHeal, rideOn, rideOff, awayOn, awayOff, unpacked, studied, sold, scribed, putIn, takeOut, cursed, uncursed, unattuned, spent, attuned, worn, found, gone, money, focusOn, focusOff, laidOff, actOff, chargeUse, chargeBack, deed, back];
