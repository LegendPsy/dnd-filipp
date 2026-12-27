// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/own.js
import { rollWay, setRollWay } from '../roll-way.js';
import { sideWay, setSideWay } from '../side-way.js';
import { diceWay, setDiceWay } from '../dice-way.js';
import { surgeWay, setSurgeWay } from '../surge-way.js';
import { COINS_KEY } from '../sheet.js';
import { lookNow, wearLook } from '../skin.js';
const KEYS = ['tab-order', COINS_KEY, 'app-roll-way', 'app-side-way', 'app-dice-way', 'app-surge-way', 'app-dress:'];
export function lendSettings() {
    const ways = { roll: rollWay(), side: sideWay(), dice: diceWay(), surge: surgeWay() };
    const dress = lookNow();
    let kept = [];
    const kv = (f) => { try {
        f();
    }
    catch (_a) { } };
    kv(() => { kept = KEYS.map((k) => [k, localStorage.getItem(k)]); });
    setRollWay('auto');
    setSideWay('kinds');
    setDiceWay('fade');
    setSurgeWay('self');
    kv(() => { for (const [k] of kept)
        localStorage.removeItem(k); });
    let back = false;
    const give = () => {
        if (back)
            return;
        back = true;
        window.removeEventListener('pagehide', give);
        setRollWay(ways.roll);
        setSideWay(ways.side);
        setDiceWay(ways.dice);
        setSurgeWay(ways.surge);
        wearLook(dress);
        kv(() => { for (const [k, v] of kept)
            if (v === null)
                localStorage.removeItem(k);
            else
                localStorage.setItem(k, v); });
    };
    window.addEventListener('pagehide', give);
    return give;
}
