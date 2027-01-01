// ПЕРЕДАТЬ ВЕЩЬ (Алексей 2026-12-27): другу из партии или в общие запасы. Одно окно «Кому отдать» на оба дела.
// Вещь уходит другу целиком: с описанием, зарядами и тайной («не изучено» остаётся неизученным). Остальные в партии о ней не узнают.
// Где вещь, пока она в пути, и почему она не двоится: engine/store/post.js и функция сервера app_party_change.

import { el, say } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { stepLine } from './fields.js';
import { pickRow, rowList, facePic, workRow } from './rows.js';
import { softBtn } from './buttons.js';
import { chooseOne, pickList } from './picks.js';
import { actsOf } from './drawer.js';
import { partHead } from './heads.js';
import { notice } from './ask-box.js';
import { tileOf, tileEl } from './tile.js';
import { num } from './words.js';
import { loadOf } from '../core/load.js';
import { NOTE_STAYS, itemSheet } from './tabs/bag.js';
import { since } from './party-mates.js';
import { awaits, handIn } from './live/hand.js';

/** Название вещи, каким его видит владелец. @param {any} ctx @param {any} it */
export const itemName = (ctx, it) => (it.hid ? it.found || it.name || 'Неизученная вещь' : (it.id !== undefined && ctx.rules.items?.get?.(it.id)?.n) || it.name || 'Вещь');
/** Название и сколько. @param {string} name @param {number} n */
export const manyOf = (name, n) => (n > 1 ? `${name} × ${num(n)}` : name);

/**
 * Окно «Кому отдать»: сколько, кому, одна кнопка.
 * @param {any} ctx @param {any} it
 * @param {{mates: import('../store/party.js').Member[], face: (m: any) => string | undefined,
 *   send: (it: any, n: number, m: any, then: () => void) => Promise<string>, stock: (it: any, n: number, then: () => void) => Promise<string>}} hand
 */
export function giveSheet(ctx, it, hand) {
  const have = it.n ?? 1, name = itemName(ctx, it);
  let n = 1;
  ctx.drawer.show({
    title: 'Кому отдать', sub: name,
    body: (/** @type {HTMLElement} */ box) => {
      const out = el('p', 'drawer-foot bg-out');
      if (have > 1) {
        const count = el('div', '');
        const paint = () => {
          const by = (/** @type {number} */ d) => stepBtn(d, () => { n += d; paint(); }, { off: n + d < 1 || n + d > have, say: d < 0 ? 'Меньше' : 'Больше' });
          count.replaceChildren(stepLine(`Сколько из ${num(have)}`, [by(-1), by(1)], num(n), 'bg-count'));
        };
        paint();
        box.append(count);
      }
      const mark = chooseOne(actsOf(box), {
        wait: 'Выберите, кому', word: (/** @type {{n: string, run: () => Promise<string>}} */ x) => ['Отдать', x.n],
        run: (x) => { x.run().then((why) => { if (why) out.textContent = why; }); },
      });
      const done = () => ctx.drawer.hide();
      const rows = hand.mates.map((m) => {
        const c = m.card || {}, who = c.n || 'Герой';
        const r = pickRow(who, [[c.cls, c.race].filter(Boolean).join(' · '), ...(m.off ? [`Нет связи с ${since(m.off)}: вещь придёт, когда откроет приложение`] : [])], () => mark(r, { n: who, run: () => hand.send(it, n, m, done) }), { pic: facePic(hand.face(m), who), cls: 'hand-to' });
        return r;
      });
      if (rows.length) box.append(partHead('Другу'), rowList(rows));
      if (!it.hid) {
        const all = pickRow('Запасы партии', ['Взять сможет любой из партии', ...(it.note && !ctx.partyWhole?.() ? [NOTE_STAYS] : [])], () => mark(all, { n: 'в запасы партии', run: () => hand.stock(it, n, done) }), { cls: 'hand-to' });
        box.append(partHead('Всем'), rowList([all]));
      }
      box.append(out);
    },
  });
}

/** Плитка вещи отдельно от сумки: её двигает эффект. @param {any} ctx @param {any} it @param {number} n */
export const loneTile = (ctx, it, n) => tileEl(tileOf(ctx, { kind: 'item', it: { ...it, n } }), () => {}, { cls: 'b2-it' });

/**
 * Вещь перешла через партию: что и куда, для эффекта (live/hand.js). «Взять себе» из запасов — та же дорога домой, монеты — нет.
 * @param {any} ctx @param {import('../store/post.js').Deal} deal @returns {import('./live/hand.js').MoveCmd | null}
 */
export function moveCmd(ctx, { x, move, uid = '' }) {
  const { ch } = x, make = (/** @type {'out' | 'in' | 'home'} */ way, /** @type {string} */ id, /** @type {any} */ it, /** @type {number} */ n) => ({ t: /** @type {const} */ ('party.move'), way, op: ch.fetch || x.op, seat: ch.hand?.to || '', stock: !!ch.stock, k: ch.stock?.k || '', uid: id, it, n, tile: () => loneTile(ctx, it, n) });
  if ('out' in move && x.own && 'back' in x.own) return make('out', move.out.uid, x.own.back.it, move.out.n);
  if ('back' in move) return make('home', move.back.it.uid, move.back.it, move.back.n);
  if ('in' in move) return make('home', '', move.in, move.in.n ?? 1);
  if ('got' in move) return make(x.from ? 'in' : 'home', uid, move.got.it, move.got.n);
  return null;
}

/** Можно ли отдать вещь: не надета и не держит проклятием. @param {any} it */
export const canGive = (it) => it.eq === undefined && !it.cu;

/**
 * Окно «Что передать»: тот же уход вещи, но начат с друга («Партия», окно соратника).
 * @param {any} ctx @param {import('../store/party.js').Member} m
 * @param {{send: (it: any, n: number, m: any, then: () => void) => Promise<string>}} hand
 */
export function thingSheet(ctx, m, hand) {
  const who = m.card?.n || 'Герой';
  ctx.drawer.show({
    title: 'Что передать', sub: m.off ? `${who}: нет связи с ${since(m.off)}, вещь придёт, когда откроет приложение` : who,
    body: (/** @type {HTMLElement} */ box) => {
      const all = (ctx.hero.bag?.items || []).filter(canGive);
      if (!all.length) { say(box, 'В сумке нет вещей, которые можно передать. Надетое сначала снимите на «Экипировке».'); return; }
      const out = el('p', 'drawer-foot bg-out'), count = el('div', '');
      /** @type {any} */
      let it = null;
      let n = 1;
      const paint = () => {
        const have = it?.n ?? 1;
        const by = (/** @type {number} */ d) => stepBtn(d, () => { n += d; paint(); }, { off: !it || n + d < 1 || n + d > have, say: d < 0 ? 'Меньше' : 'Больше' });
        count.replaceChildren(stepLine(it && have > 1 ? `Сколько из ${num(have)}` : 'Сколько', [by(-1), by(1)], num(n), 'bg-count'));
      };
      const acts = actsOf(box);
      const mark = chooseOne(acts, {
        wait: 'Выберите вещь', word: (/** @type {any} */ x) => ['Отдать', itemName(ctx, x)],
        run: (x) => { hand.send(x, n, m, () => ctx.drawer.hide()).then((why) => { if (why) out.textContent = why; }); },
      });
      box.append(pickList('hand.bag', all.map((/** @type {any} */ x) => {
        const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => { it = it === x ? null : x; n = 1; paint(); mark(t, x); }, { cls: 'party-pick-b' });
        return { el: t, n: itemName(ctx, x) };
      })), out);
      if (all.some((/** @type {any} */ x) => (x.n ?? 1) > 1)) acts.prepend(count);
      paint();
    },
  });
}

/**
 * Окошко «вам передали»: вещь уже в сумке, ответ один. Несколько вещей показывает разом.
 * @param {HTMLElement} app @param {any} ctx @param {import('../store/post.js').Got[]} list @param {() => void} seen игрок нажал «Понятно»
 * @param {{seat: (by: string) => string, play: (e: import('./live/live.js').Effect) => void}} o  seat — место друга по имени; play — отдать эффект листу
 */
export function gotNotice(app, ctx, list, seen, o) {
  const by = [...new Set(list.map((x) => x.by))];
  const body = el('div', 'hand-got');
  const grid = el('div', 'm2-grid');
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
  sec.append(partHead('Вы передали'), rowList(list.map((x) => {
    const n = manyOf(itemName(ctx, x.it), x.n);
    const b = softBtn('Вернуть', () => back?.(x), 'hand-back');
    const r = x.got ? pickRow(n, `${x.toN}: получено`, null, { cls: 'is-flat' }) : waits(x) ? pickRow(n, 'Возвращается к вам', null, { cls: 'is-flat' }) : workRow(n, x.lost ? `${x.toN}: больше не в партии, верните вещь себе` : `${x.toN}: ещё в пути`, back ? [b] : []);
    awaits(r, x.id);
    return r;
  })));
  return sec;
}
