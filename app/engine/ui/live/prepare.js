// ГОТОВИМ ЗАРАНЕЕ, пока лист просто открыт (Алексей 2026-12-29: «куча всего доподгружается перед тем, как использоваться… Мне это не
// нравится. Неужели никак нельзя сделать по-другому?»). Файлы давно лежат на телефоне целиком (shell/whole.js), ждал он другого: рисунки
// собирались в самый миг нажатия. Теперь всё, что понадобится ИМЕННО ЭТОМУ герою, собирается потихоньку сразу после открытия листа.
//
// Закон: один короткий шаг за раз, между шагами телефон отдыхает. Играет сцена, открыто окно или палец на экране: ждём, помешать нельзя.
// Чего здесь нет: материалы плиток (glass.js: их сотни, собирается загоревшийся, пока играет его сцена) и кубики (roll2.js warm).

import { can } from './kit.js';
import { warmGlass } from './glass.js';
import { ahead } from './lens.js';
import { LOOKS } from './looks-of.js';
import { HEAT, puffs, beam, warmPuffs } from '../roll-fx/tex.js';
import { WARM_DRAGON } from './star-dragon.js';

/** Через сколько после открытия начинать и сколько отдыхать между шагами, мс. */
const START = 900, STEP = 70;
/** Сколько не мешать после касания. */
const HANDS = 350;

/** Все слова героя и его листа: имена умений, заклинаний, вещей, существ. @param {any[]} from @returns {Set<string>} */
export function wordsOf(...from) {
  /** @type {Set<string>} */ const out = new Set(), /** @type {Set<object>} */ seen = new Set();
  const walk = (/** @type {any} */ x) => {
    if (typeof x === 'string') { if (x.length < 60) out.add(x); return; }
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    if (x instanceof Set) { x.forEach(walk); return; }
    if (x instanceof Map) { x.forEach((v, k) => { walk(k); walk(v); }); return; }
    for (const k in x) if (k !== 'log') { out.add(k); walk(x[k]); }
  };
  from.forEach(walk);
  return out;
}

/** Рисунки видеокарты, которые могут понадобиться: общие для всех и свои у дел героя. @param {Set<string>} words */
export const looksFor = (words) => LOOKS.filter(([, ids]) => ids === '*' || ids.split(' ').some((id) => words.has(id))).map(([src]) => src);

/**
 * @param {HTMLElement} app @param {() => boolean} free окна закрыты
 * @returns {(hero: any, sheet: any) => void} звать после перерисовки: у героя могло появиться новое
 */
export function mountPrepare(app, free) {
  if (!can()) return () => {};
  /** @type {Set<string>} */ const had = new Set();
  /** Дела по порядку; ответило true — ещё не готово, зайти к нему же следующим шагом. @type {(() => any)[]} */ const jobs = [warmGlass];
  let timer = 0, hands = 0, held = false, common = false, dragon = false, begun = false;
  /** @type {[any, any]} */ let who = [null, null];
  /** @type {any} */ let known = null;
  const touch = (/** @type {boolean} */ on) => () => { held = on; hands = performance.now(); };
  for (const [e, on] of /** @type {[string, boolean][]} */ ([['pointerdown', true], ['pointerup', false], ['pointercancel', false]])) app.addEventListener(e, touch(on), { capture: true, passive: true });
  const calm = () => document.visibilityState === 'visible' && !held && performance.now() - hands > HANDS && free() && !app.dataset.live && !document.querySelector('.live-fx');
  const list = () => {
    const words = wordsOf(...who);
    // дракон первым: он тяжелее всех, без подготовки лист замирал на полсекунды
    if (!dragon && [...words].some((x) => /dragon|draconic|drake/.test(x))) { dragon = true; jobs.push(...WARM_DRAGON); }
    for (const src of looksFor(words)) if (!had.has(src)) { had.add(src); jobs.push(ahead(src)); }
    if (!common) { common = true; jobs.push(warmPuffs); for (const m of Object.keys(HEAT)) jobs.push(() => puffs(m), () => beam(m)); }
  };
  const step = () => {
    timer = 0;
    if (!app.isConnected) return;
    if (!calm()) { rest(HANDS); return; }
    if (known !== who[0]) { known = who[0]; list(); } else if (jobs[0]?.() !== true) jobs.shift(); // строго по одному: два рисунка разом быстрее вдвое, но лист замирал до 1,3 с
    if (jobs.length || known !== who[0]) rest(STEP);
  };
  const rest = (/** @type {number} */ ms) => { if (!timer) timer = window.setTimeout(step, ms); };
  return (hero, sheet) => { who = [hero, sheet]; rest(begun ? HANDS : START); begun = true; };
}
