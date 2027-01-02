// @ts-check
// КАКОЙ ЛИСТ ОСТАВИТЬ (находка СД-6): героем играли в двух местах сразу (телефон без связи и планшет), и листы разошлись.
// Показываем рядом только то, чем они отличаются; остаётся один. Второй уходит в историю, а взятый — обычный шаг, его
// отменяет «Отменить». Само окно общее (ask-box.js, ОК-12), здесь только сравнение.

import { derive } from '../core/derive.js';
import { faceOf } from '../core/pile.js';
import { thingName } from '../core/spend.js';
import { CONDITIONS } from '../format/dict.js';
import { heroLine } from './hero-words.js';
import { notice } from './ask-box.js';
import { COIN_WORDS, coins } from './words.js';
import { el } from './tabs/parts.js';
import { since } from './party-mates.js';

/** @typedef {{n: string, a: string, b: string}} Row */

/** Сколько вещей назвать в строке: остальные числом. */
const NAMES = 3;
const NONE = 'нет';

/** Вещи одного листа, которых нет в другом. @param {any[]} mine @param {any[]} theirs @param {any} rules */
function extra(mine, theirs, rules) {
  /** @type {Map<string, {n: string, q: number}>} */
  const left = new Map();
  for (const it of mine) {
    const k = faceOf(it), was = left.get(k);
    left.set(k, { n: it.hid ? 'Неизученная вещь' : it.name || rules.items?.get?.(it.id)?.n || 'Вещь', q: (was?.q || 0) + (it.n ?? 1) });
  }
  for (const it of theirs) {
    const x = left.get(faceOf(it));
    if (x) x.q -= it.n ?? 1;
  }
  const list = [...left.values()].filter((x) => x.q > 0).map((x) => (x.q > 1 ? `${x.n} (${x.q})` : x.n));
  return list.length > NAMES ? `${list.slice(0, NAMES).join(', ')} и ещё ${list.length - NAMES}` : list.join(', ');
}

/**
 * Чем отличаются два листа, по порядку важности. Не нашлось ничего из главного — одна строка про остальное.
 * @param {any} a здесь @param {any} b второй @param {any} rules @returns {Row[]}
 */
export function differ(a, b, rules) {
  /** @type {Row[]} */
  const rows = [];
  const add = (/** @type {string} */ n, /** @type {string} */ x, /** @type {string} */ y) => { if (x !== y) rows.push({ n, a: x || NONE, b: y || NONE }); };
  const A = derive(a, rules), B = derive(b, rules);
  const both = (/** @type {string} */ n, /** @type {(hero: any, sheet: any) => string} */ f) => add(n, f(a, A), f(b, B));
  both('Уровень', (h) => heroLine(h));
  both('Хиты', (_, s) => `${s.hp?.cur ?? 0} из ${s.hp?.max ?? 0}${s.hp?.temp ? ` и ${s.hp.temp} временных` : ''}`);
  both('Кости хитов', (_, s) => Object.entries(s.hd || {}).map(([d, x]) => `к${d}: ${x.max - x.used} из ${x.max}`).join(', '));
  const slot = (/** @type {any} */ s, /** @type {number} */ lvl) => { const x = (s.slots || []).find((/** @type {any} */ y) => y.lvl === lvl); return x ? `${x.left} из ${x.max}` : ''; };
  for (let lvl = 1; lvl <= 9; lvl++) add(`Ячейки ${lvl} круга`, slot(A, lvl), slot(B, lvl));
  both('Ячейки договора', (_, s) => (s.pact ? `${s.pact.left} из ${s.pact.n}` : ''));
  const left = (/** @type {any} */ x) => (x ? `${x.left} из ${x.max}` : '');
  for (const id of new Set([...Object.keys(A.res || {}), ...Object.keys(B.res || {})])) {
    const x = A.res?.[id], y = B.res?.[id];
    add((x || y).n || (x || y).src?.n || 'Запас', left(x), left(y));
  }
  both('Состояния', (h) => [...(h.state?.cond || []).map((/** @type {any} */ c) => /** @type {any} */ (CONDITIONS)[c.id] || c.id), ...(h.state?.exh ? [`Истощение ${h.state.exh}`] : [])].join(', '));
  both('Действует', (h) => (h.state?.act || []).map((/** @type {any} */ x) => thingName(rules, x) || x.n || rules.spells?.get?.(x.spell || x.id)?.n || rules.acts?.get?.(x.id)?.a?.n || '').filter(Boolean).join(', '));
  both('Монеты', (h) => Object.keys(COIN_WORDS).filter((c) => h.bag?.money?.[c]).map((c) => coins(h.bag.money[c], c)).join(', '));
  const ia = a.bag?.items || [], ib = b.bag?.items || [];
  add('Вещи, которых нет в другом', extra(ia, ib, rules), extra(ib, ia, rules));
  if (!rows.length) rows.push({ n: 'Записи и выбор', a: 'свои', b: 'свои' });
  return rows;
}

/**
 * @param {HTMLElement} from у чего встаёт окно
 * @param {{here: any, two: import('../store/local.js').Fork, rules: any, pick: (take: boolean) => void}} o
 */
export function askTwo(from, o) {
  const where = o.two.tab ? 'В другой вкладке' : 'На другом';
  const grid = el('div', 'two-h');
  const line = (/** @type {string} */ cls, /** @type {string[]} */ cells) => { const r = el('div', 'two-h-r ' + cls); r.append(...cells.map((x) => el('span', '', x))); grid.append(r); };
  const when = (/** @type {number | undefined} */ t) => (t ? since(new Date(t).toISOString()) : '');
  line('is-top', ['', 'Здесь', where]);
  if (o.two.mine && o.two.wrote) line('', ['Последний ход', when(o.two.mine), when(o.two.wrote)]);
  for (const r of differ(o.here, o.two.hero, o.rules)) line('', [r.n, r.a, r.b]);
  const body = el('div', 'ask-t');
  body.append(grid, el('p', 'drawer-text', 'Передумаете: «Отменить» вернёт этот лист.'));
  return notice(from, {
    title: 'Какой лист оставить?',
    sub: o.two.tab ? 'Героем играли в двух вкладках сразу, и листы разошлись.' : 'Героем играли на двух устройствах сразу, и листы разошлись.',
    body, no: 'Оставить этот', yes: 'Взять другой', onYes: () => o.pick(true), onNo: () => o.pick(false),
  });
}
