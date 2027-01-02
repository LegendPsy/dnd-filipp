// ВЕЩЬ ОТ ДРУГА: окошко «Вам передали» и раздел «Партии» «Вы передали». Отдать — hand-over.js; движение вещи — live/hand.js.
// Отдельно от hand-over.js: его зовёт карточка вещи, а эффекты ей не нужны.

import { el, say } from './tabs/parts.js';
import { pickRow, rowList, workRow } from './rows.js';
import { softBtn } from './buttons.js';
import { partHead } from './heads.js';
import { notice } from './ask-box.js';
import { tileOf, tileEl } from './tile.js';
import { markPlace, wholeWords } from './place.js';
import { num } from './words.js';
import { loadOf } from '../core/load.js';
import { itemSheet } from './tabs/bag.js';
import { itemName, manyOf } from './hand-over.js';
import { awaits, handIn } from './live/hand.js';

/**
 * Окошко «вам передали»: вещь уже в сумке, ответ один. Несколько вещей показывает разом.
 * @param {HTMLElement} app @param {any} ctx @param {import('../store/post.js').Got[]} list @param {() => void} seen игрок нажал «Понятно»
 * @param {{seat: (by: string) => string, play: (e: import('./live/live.js').Effect) => void}} o  seat — место друга по имени; play — отдать эффект листу
 */
export function gotNotice(app, ctx, list, seen, o) {
  const by = [...new Set(list.map((x) => x.by))];
  const body = el('div', 'hand-got');
  const grid = markPlace(el('div', 'm2-grid'), 'party.got');
  /** @type {{uid: string, it: any, n: number, seat: string, el: HTMLElement}[]} */
  const things = [];
  for (const x of list) {
    const mine = () => (ctx.hero.bag?.items || []).find((/** @type {any} */ y) => y.uid === x.uid);
    const t = tileEl(tileOf(ctx, { kind: 'item', it: { ...x.it, n: x.n } }), () => { if (!mine()) return; way.leave(true); card.run(seen); itemSheet(ctx, x.uid); }, { cls: 'b2-it' });
    grid.append(t);
    things.push({ uid: x.uid, it: x.it, n: x.n, seat: o.seat(x.by), el: t });
  }
  body.append(grid);
  const lb = loadOf(ctx.hero, ctx.rules).lb, max = ctx.sheet.carry;
  say(body, 'Уже в вашей сумке. Нажмите на вещь, чтобы прочитать о ней.');
  if (max && lb > max) say(body, `Вы несёте ${num(Math.round(lb))} из ${num(max)} фунтов, это больше, чем можно. Выложите или отдайте лишнее.`);
  /** @type {any} */
  const card = notice(app, { title: by.length === 1 ? `Вам передали: ${by[0]}` : 'Вам передали вещи', sub: by.length === 1 ? undefined : by.join(', '), body, no: '', yes: 'Понятно', onYes: () => { way.leave(); seen(); } });
  card.parentElement.classList.add('is-mid');
  wholeWords(grid);
  const way = handIn(app, ctx.rules, things, card);
  o.play(way.effect);
  return card;
}

/**
 * Раздел «Партии» «Вы передали»: что ещё в пути (можно вернуть) и что уже у друга.
 * @param {any} ctx @param {import('../store/party.js').Mail[]} list @param {(x: import('../store/party.js').Mail) => boolean} waits @param {((x: import('../store/party.js').Mail) => void) | null} back
 */
export function sentSec(ctx, list, waits, back) {
  const sec = el('section', 'party-sec party-sent');
  // полученное — одной строкой: ради хитов соратников «Партию» открывают в бою, и список их вниз не сдвигает (ВП-54)
  const way = list.filter((x) => !x.got), got = list.filter((x) => x.got);
  const rows = (got.length > 1 ? way : list).map((x) => {
    const n = manyOf(itemName(ctx, x.it), x.n);
    const b = softBtn('Вернуть', () => back?.(x), 'hand-back');
    const r = x.got ? pickRow(n, `${x.toN}: получено`, null, { cls: 'is-flat' }) : waits(x) ? pickRow(n, 'Возвращается к вам', null, { cls: 'is-flat' }) : workRow(n, x.lost ? `${x.toN}: больше не в партии, верните вещь себе` : `${x.toN}: ещё в пути`, back ? [b] : []);
    awaits(r, x.id);
    return r;
  });
  if (got.length > 1) {
    const by = [...new Set(got.map((x) => x.toN))].map((who) => `${who}: ${got.filter((x) => x.toN === who).map((x) => manyOf(itemName(ctx, x.it), x.n)).join(', ')}`);
    rows.push(pickRow('Получено', by.join('; '), null, { cls: 'is-flat hand-done' }));
  }
  sec.append(partHead('Вы передали'), rowList(rows));
  return sec;
}
