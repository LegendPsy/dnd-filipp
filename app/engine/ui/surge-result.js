// @ts-check
// ИТОГ ВОЛНЫ ДИКОЙ МАГИИ: крупно название исхода, сколько длится, что произошло, а ниже до трёх частей:
// «Уже учтено» (числа «было → стало» и что закончится само), «Сделайте сами», «Решает мастер»
// (Алексей 2026-12-24: «описание, что вообще выпало, что это значит, что происходит и последствия этого»; вид одобрен).
// Один на все места: окно броска, шторка «Поток хаоса», начало хода. Слова — texts/ru/features/surge-results.js,
// числа — ядро (out.surge.diff): экран ничего не считает и не обещает того, чего ядро не сделало.
import { surgeSkip } from '../../texts/ru/features/index.js';
import { rowsOf } from '../format/check.js';
import { textsOf } from './texts.js';
import { el, sayMarked } from './tabs/parts.js';
import { partHead } from './heads.js';
import { lineIcon } from './icons.js';
import { roman } from './words.js';

/** @typedef {import('../../texts/ru/features/surge-results.js').SurgeFacts} SurgeFacts */

/** Таблица волн героя: как приходит волна (at, slot, auto), говорит она. @param {any} ctx */
export const surgeTable = (ctx) => ctx.rules.features.get(ctx.sheet.hooks?.['wild-surge'])?.f.table;

/** Строка таблицы волн: по id (и исход второго броска тоже) или по выпавшему. @param {any} ctx @param {string | number} v */
export function surgeRow(ctx, v) {
  const t = surgeTable(ctx);
  return typeof v === 'number' ? t?.rows.find((/** @type {any} */ r) => v >= r.lo && v <= r.hi) : rowsOf(t).find((r) => r.id === v);
}

/** Название того, что поменялось. @param {any} d */
const numName = (d) => ({ hp: 'Хиты', ac: 'Класс доспеха', points: 'Единицы чародейства', slot: `Ячейки ${roman(d.lvl)} круга`, tides: 'Поток хаоса' })[/** @type {'hp'} */ (d.k)];

/** Число «было → стало». @param {any} d */
function numLine(d) {
  const p = el('p', 'sgn-n');
  const v = el('b', '');
  v.append(el('i', '', String(d.was)), el('small', '', '→'), String(d.now));
  p.append(el('span', '', numName(d)), v);
  return p;
}

/** Часть итога со знаком. @param {'done' | 'self' | 'dm'} k @param {string} title @param {HTMLElement[]} lines */
function part(k, title, lines) {
  const d = el('section', 'sgn-p');
  d.dataset.by = k;
  d.append(partHead(title, { sign: lineIcon('by-' + k, 'sgn-i is-' + k), s: true }), ...lines);
  return d;
}

/** То же словами: каждая фраза своей строкой. @param {'done' | 'self' | 'dm'} k @param {string} title @param {string[]} words */
export const signPart = (k, title, words) => part(k, title, words.map((w) => el('p', 'sgn-l', w)));

/**
 * Итог исхода.
 * @param {any} ctx @param {HTMLElement} box @param {any} s out.surge со сыгранной строкой
 */
export function surgeResult(ctx, box, s) {
  const log = ctx.hero.log || [];
  const total = (/** @type {string} */ id) => log.find((/** @type {any} */ x) => x.id === id)?.total ?? 0;
  /** @type {any[]} */
  const diff = s.diff || [];
  /** @type {number[]} */
  const dmg = (s.dmg || s.spell?.rolls || []).map(total);
  const cls = ctx.rules.tables.get(ctx.sheet.hooks?.['wild-surge'])?.owner?.cls;
  /** @type {SurgeFacts} */
  const x = {
    die: s.die ?? 0, dmg, sum: dmg.reduce((p, q) => p + q, 0), saved: s.saved, slot: s.slot, points: s.points, lost: s.lost, action: s.action,
    dc: s.spell?.dc ?? ctx.sheet.spellcasting.find((/** @type {any} */ c) => c.cls === cls)?.dc,
    copy: 10 + (ctx.sheet.mod?.dex ?? 0),
    full: s.heal > 0 && !diff.some((d) => d.k === 'hp'),
  };
  const w = s.skip ? surgeSkip : textsOf(ctx.rules).row(s.row).r(x);
  const v = el('div', 'sgn');
  v.dataset.row = s.row;
  v.append(el('h2', 'sgn-t', surgeRow(ctx, s.row)?.n || ''));
  // второй бросок: что выпало и в какой строке
  if (s.up) v.append(el('p', 'sgn-d', `${surgeRow(ctx, s.up)?.n}: на к${surgeRow(ctx, s.up)?.sub.die} выпало ${s.die2}`));
  if (w.t) v.append(el('p', 'sgn-d', `Длится: ${w.t}`));
  v.append(el('p', 'sgn-w', w.what));
  const line = (/** @type {string} */ l) => el('p', 'sgn-l', l);
  // сначала то, что поменял сам исход; «Поток хаоса» возвращает любая волна, он последний
  const done = [...diff.filter((d) => d.k !== 'tides').map(numLine), ...(w.done || []).map(line), ...diff.filter((d) => d.k === 'tides').map(numLine)];
  if (done.length) v.append(part('done', 'Уже учтено', done));
  if (w.self?.length) v.append(part('self', 'Сделайте сами', w.self.map(line)));
  if (w.dm?.length) v.append(part('dm', 'Решает мастер', w.dm.map(line)));
  box.append(v);
}

/** Исход до выбора (два броска или вопрос «сколько существ»): название и что это значит. @param {any} ctx @param {number} roll */
export function surgePeek(ctx, roll) {
  const row = surgeRow(ctx, roll);
  const v = el('div', 'sgn is-peek');
  v.append(el('h2', 'sgn-t', row?.n || ''));
  sayMarked(v, row ? textsOf(ctx.rules).row(row.id).f : '');
  return v;
}
