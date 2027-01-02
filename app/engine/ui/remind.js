// @ts-check
// НАПОМИНАНИЕ В ОКНЕ, ГДЕ ИГРОК РЕШАЕТ (ОЩ-54…ОЩ-164): «Держать строй: бить можно и того, кто прошёл 5 футов…».
// Умение работает само, расчёт о нём знает, а человеку нужны слова, и именно сейчас. Слова лежат в правилах
// (изменение say.<минута>), собирает их core/says.js, а показывает только эта деталь: тихая строка под делом, без кнопки,
// имя нажимается и открывает описание. Нечего сказать — строки нет: окно остаётся таким же коротким.

import { says } from '../core/says.js';
import { rollCtx } from '../core/rolls.js';
import { spellHas } from '../core/actions.js';
import { DAMAGE } from '../format/dict.js';
import { el } from './dom.js';
import { srcLinks } from './desc.js';

/** Что известно об этой атаке, словами условий. @param {any} a строка «Атак» */
export const ofAttack = (a) => rollCtx({ kind: 'attack', attack: a });

/** Что известно об этом заклинании. @param {any} rec @param {any} [sp] запись заклинания героя */
export const ofSpell = (rec, sp) => ({
  spell: true, spellId: rec.id, cls: sp?.cls, lvl: rec.lvl, school: rec.school, has: spellHas(rec), time: rec.time,
  type: (rec.dmg || []).flatMap((/** @type {any} */ d) => [].concat(d.t)).filter((/** @type {any} */ t) => t in DAMAGE),
});

/**
 * Сама строка: имя (открывает описание) и слова. @param {any} ctx @param {string} when минута, по ней строку находят проверки
 * @param {any} src откуда (или список) @param {string} v слова без точки @param {string} [n] имя, когда источника нет
 */
export function sayLine(ctx, when, src, v, n = '') {
  const p = el('p', 'drawer-foot say-line');
  p.dataset.say = when;
  p.append(src ? srcLinks(ctx, [src].flat()) : n, `: ${v}.`);
  return p;
}

/**
 * Дописать напоминания в окно. Одно имя — одна строка, даже если слов у него несколько.
 * @param {any} ctx @param {HTMLElement} box @param {string} when минута (dict.SAYS)
 * @param {import('../core/mods.js').RollCtx} [c] что известно о броске @param {{pre?: string}} [o] pre — слова перед напоминанием
 * @returns {number} сколько строк добавлено
 */
export function remind(ctx, box, when, c, o = {}) {
  /** @type {Map<string, {src: any, v: string[]}>} */
  const by = new Map();
  for (const x of says(ctx.sheet, when, c)) {
    const e = by.get(x.n) || { src: x.src, v: [] };
    e.v.push(x.v);
    by.set(x.n, e);
  }
  for (const [n, x] of by) {
    box.append(sayLine(ctx, when, x.src, `${o.pre || ''}${x.v.join('; ')}`, n));
  }
  return by.size;
}

/**
 * Под числом своего спасброска и проверки: что даёт именно это выпавшее («20: заклинание летит обратно»), и что
 * случится при провале. Сл не названа — исход говорит мастер, поэтому строка начинается с «если провал».
 * @param {any} ctx @param {HTMLElement} box @param {any} e событие броска
 */
export function remindRoll(ctx, box, e) {
  if (e.sum) return; // бросок призванного: умения героя тут ни при чём
  const nat = e.nat ?? (e.dice?.filter((/** @type {any} */ d) => d.d === 20 && !d.off)[0]?.v);
  if (e.kind === 'save' || e.kind === 'conc') {
    if (nat === 20) remind(ctx, box, 'save-20', undefined, { pre: 'выпала 20, ' });
    if (nat === 1) remind(ctx, box, 'save-1', undefined, { pre: 'выпала 1, ' });
    if (e.ok === false || e.fail) remind(ctx, box, 'save-fail');
    else if (e.ok === undefined) remind(ctx, box, 'save-fail', undefined, { pre: 'если провал, ' });
  }
  if ((e.kind === 'check' || e.kind === 'skill') && nat === 1) remind(ctx, box, 'check-1', undefined, { pre: 'выпала 1, ' });
}
