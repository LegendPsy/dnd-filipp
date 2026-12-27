// ПЛИТКА ВКЛЮЧЕНА. Алексей 2026-12-26: пока умение или заклинание действует, под матовым стеклом его плитки живёт свой материал,
// а кончилось — материал сдувает с этой же плитки. Поэтому у каждого, что действует, рисунков два: сцена (наложили) и материал
// (действует). Конец у всех один и тот же ветер, но сдувает он вещество этого материала. Придумывать всё три сразу.
import { existsSync } from 'node:fs';

/** Материалы, которые есть в коде: имена в MATS, у материала с видами («имя.огонь») и само имя. Файла может ещё не быть. */
const MATS = new URL('../../engine/ui/live/glass-mats.js', import.meta.url);
/** @type {Set<string>} */
const inCode = new Set(existsSync(MATS) ? Object.keys((await import(MATS.href)).MATS || {}).flatMap((k) => [k, k.split('.')[0]]) : []);
/** Чей материал берёт плитка: у всех вливаний он один (matOf в glass-mats.js). @param {string} id */
const matKey = (id) => (/^infuse-/.test(id) ? 'infuse-item' : id);
/** Материалы одобрены, но ещё не в приложении (как wait.js). Влили — список видит их сам, отсюда убрать. */
export const GLASS_WAIT = new Set(/** @type {string[]} */ ([]));

/** Чем кончается: от этого зависит, как материал ведёт себя перед концом. */
export const ENDS = {
  conc: 'пока держите концентрацию', turn: 'до следующего хода', roll: 'до ближайшего броска', time: 'пока не выйдет время', stay: 'пока не снимут', when: 'пока верно условие умения',
};
/** @typedef {{now: 'own'|'wait'|'none', end: keyof typeof ENDS}} Glass */

/**
 * Включается ли плитка и до каких пор. Условие то же, что у ядра (cast и use в core/actions.js); сверяет его нажатие (press.js).
 * @param {any} a умение или заклинание @param {boolean} [spell] @returns {Glass | undefined}
 */
export function glassOf(a, spell = false) {
  const conc = a.conc || a.eff?.conc, dur = String(a.eff?.dur ?? a.dur ?? '');
  // легло на врага, а не на героя: на листе героя ничего не горит (Слепота, Направляющий снаряд)
  if (spell && !conc && (a.eff?.hit || (a.eff?.them && a.save))) return undefined;
  // «особый» срок без действия на героя: лист не знает, когда это кончится, плитка не включается (Лепка земли)
  if (!conc && !a.eff && dur === 'special') return undefined;
  if (!conc && !a.eff && !(spell && dur && dur !== 'inst')) return undefined;
  const end = conc ? 'conc' : dur === 'roll' ? 'roll' : /turn-end|(^|\s)1 round$/.test(dur) ? 'turn' : /\d (round|min|h|d)$/.test(dur) ? 'time' : dur === 'disp' ? 'stay' : 'when';
  const id = a.id.replace(/-(2022|2024)$/, '');
  return { now: inCode.has(a.id) || inCode.has(matKey(id)) ? 'own' : GLASS_WAIT.has(id) ? 'wait' : 'none', end };
}
