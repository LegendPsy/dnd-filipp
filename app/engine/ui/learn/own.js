// Настройки игрока на время урока. Урок показывает лист таким, каким он был сначала (вкладки монетками, быстрый бросок),
// и сам их меняет («Бросаю сам», порядок вкладок, «Оформление»: в нём урок начинается в нынешнем виде игрока). Здесь выбор игрока запоминают и возвращают слово в слово.
import { rollWay, setRollWay } from '../roll-way.js';
import { sideWay, setSideWay } from '../side-way.js';
import { diceWay, setDiceWay } from '../dice-way.js';
import { surgeWay, setSurgeWay } from '../surge-way.js';
import { COINS_KEY } from '../sheet.js';
import { lookNow, wearLook } from '../skin.js';

/** Что помнит устройство: ключи этих настроек. */
const KEYS = ['tab-order', COINS_KEY, 'app-roll-way', 'app-side-way', 'app-dice-way', 'app-surge-way', 'app-dress:'];

/** Отложить выбор игрока, поставить исходный. @returns {() => void} вернуть всё, как было */
export function lendSettings() {
  const ways = { roll: rollWay(), side: sideWay(), dice: diceWay(), surge: surgeWay() };
  const dress = lookNow();
  /** @type {[string, string | null][]} */
  let kept = [];
  const kv = (/** @type {() => void} */ f) => { try { f(); } catch { /* хранилище закрыто: менять нечего */ } };
  kv(() => { kept = KEYS.map((k) => [k, localStorage.getItem(k)]); });
  setRollWay('auto');
  setSideWay('kinds');
  setDiceWay('fade');
  setSurgeWay('self');
  kv(() => { for (const [k] of kept) localStorage.removeItem(k); });
  let back = false;
  const give = () => {
    if (back) return;
    back = true;
    window.removeEventListener('pagehide', give);
    setRollWay(ways.roll);
    setSideWay(ways.side);
    setDiceWay(ways.dice);
    setSurgeWay(ways.surge);
    wearLook(dress);
    kv(() => { for (const [k, v] of kept) if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); });
  };
  window.addEventListener('pagehide', give); // закрыли приложение посреди урока
  return give;
}
