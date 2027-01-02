// @ts-check
// ВЫБОР НА ДЕНЬ в окне «Отдых»: одна строка на любой выбор, который меняют после отдыха, у любого класса (Алексей 2026-12-25:
// «непонятно, что было выбрано и что сменится… надо понять, как ее универсально решить на уровне источника»).
//
// Откуда берутся выборы, экран не знает: dayPicks собирает их из трёх мест ядра в один список.
//   prep — заклинания на день (state.prepOpen);
//   mode — режимы (Фаза луны, Знамение, Модель доспеха, Сопротивление урону: state.modes);
//   pick — ответы на выбор (заклинание в хранилище, вид урона доспеха, время года, формулы заговоров: core/repick.js).
//
// Строка отвечает на три вопроса: ЧТО это (подпись, рядом чьё умение, оно нажимается и открывает описание), ЧТО ВЫБРАНО (та же
// плитка, что в остальном приложении: заклинание с кругом, вид урона со своим знаком и цветом; нажали — описание), ЧТО СДЕЛАТЬ
// («Сменить», «Выбрать» или слова, когда откроется). Новое умение с таким выбором попадает сюда само.
//
// Знак «i» на луне и в этом окне один и тот же: стоит у того, из-за чего загорелся. Можно сменить — погаснет, когда окно
// открыли (seenPicks); не выбрано вовсе — горит, пока не выберут. Проверка tests/ui/repick.test.js.

import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { DAMAGE } from '../format/dict.js';
import { restPicks } from '../core/repick.js';
import { prepPlan } from '../create/prep.js';
import { el } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { infoEl } from './buttons.js';
import { partHead } from './heads.js';
import { freeTile, tileEl, tileOf, dmgTile } from './tile.js';
import { settle } from './picks.js';
import { markPlace } from './place.js';
import { nameTag, descSheet, hasDesc, srcRef, descLink } from './desc.js';
import { askNeed } from './tabs/fight.js';
import { go } from './tabs/own-kit.js';
import { prepSheet } from './prep.js';
import { restDeeds } from './rested.js';

/**
 * @typedef {{kind: 'prep'|'mode'|'pick', id: string, n: string, now: string[], names: string[], open: boolean, none: boolean, need: number,
 *   from: any, src: any, when: string, m?: any}} DayPick
 *   none — не выбрано вовсе; src — чьё умение (хозяин для справки); when — когда откроется
 */

/** Чей это выбор: умение, в котором он записан. @param {any[]} owned @param {(f: any) => boolean} has */
function ownerOf(owned, has) {
  const o = owned.find((x) => has(x.f));
  return o ? { kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n } : null;
}

/** Все выборы на день у этого героя. @param {any} ctx @returns {DayPick[]} */
export function dayPicks(ctx) {
  const st = ctx.hero.state || {};
  const { owned } = walkHero(ctx.hero, ctx.rules, new Report());
  /** @type {DayPick[]} */
  const out = [];
  for (const o of owned) for (const m of o.f.modes || []) {
    const now = st.modes?.[m.id], none = now === undefined;
    out.push({ kind: 'mode', id: m.id, n: m.n, now: none ? [] : [now], names: none ? [] : [m.opts.find((/** @type {any} */ x) => x.id === now)?.n ?? now],
      open: none || (st.modesOpen || []).includes(m.id), none, need: 1, from: { opts: m.opts }, src: { kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n },
      when: `${m.set === 'short' ? 'после короткого или долгого отдыха' : 'после долгого отдыха'}${m.change ? ` или умением «${m.change.n}»` : ''}`, m });
  }
  const seen = new Set();
  for (const x of restPicks(ctx.hero, ctx.rules)) {
    if (seen.has(x.c)) continue;
    seen.add(x.c);
    out.push({ kind: 'pick', id: x.c, n: x.n, now: x.now, names: x.names, open: x.open, none: x.kind === 'none', need: x.need, from: x.from,
      src: ownerOf(owned, (f) => f.rest?.swap === x.c || (f.choose || []).some((/** @type {any} */ c) => c.id === x.c)), when: 'после долгого отдыха' });
  }
  return out;
}

/** Что можно сменить прямо сейчас, одной строкой: по ней помним, что это уже показали. @param {any} ctx */
const openMark = (ctx) => {
  const st = ctx.hero.state || {};
  return [...restDeeds(ctx).map((/** @type {any} */ a) => `do:${a.id}`), st.prepOpen ? 'prep' : '', ...(st.modesOpen || []), ...(st.pickOpen || [])].filter(Boolean).sort().join(' ');
};
const SEEN = 'rest-seen:';
/** Память телефона, не героя: отмену шага и запись не трогает. @param {string} id @param {string} [v] @returns {string} */
function seenAt(id, v) {
  try {
    if (v === undefined) return globalThis.localStorage?.getItem(SEEN + id) || '';
    if (v) globalThis.localStorage?.setItem(SEEN + id, v); else globalThis.localStorage?.removeItem(SEEN + id);
  } catch { /* хранилище закрыто: знак погаснет, когда день начнётся */ }
  return v || '';
}
/** Окно открыли: знак «можно сменить» своё сказал. @param {any} ctx */
export const seenPicks = (ctx) => { seenAt(ctx.hero.id, openMark(ctx)); };
/** Новый отдых открыл всё заново: сказать ещё раз. @param {any} ctx */
export const unseePicks = (ctx) => { seenAt(ctx.hero.id, ''); };

/** Для знака на луне: 'none' — что-то не выбрано, 'open' — можно сменить и этого ещё не видели. @param {any} ctx @returns {'none'|'open'|''} */
export function pickState(ctx) {
  if (dayPicks(ctx).some((x) => x.none)) return 'none';
  const open = openMark(ctx).split(' ').filter(Boolean), was = seenAt(ctx.hero.id).split(' ');
  return open.some((x) => !was.includes(x)) ? 'open' : '';
}

/** Почему окно «Отдых» остаётся после выбора. */
export const MORE_PICKS = 'после отдыха остались и другие выборы';

/** Ждёт ли, кроме этого, ещё какой-нибудь выбор после отдыха. @param {any} ctx @param {string} id */
export const morePicks = (ctx, id) => dayPicks(ctx).some((x) => (x.id !== id ? x.open : x.need > 1 && x.none));

/** Куда ведёт нажатие на выбранное: само заклинание, вид урона, вещь, вариант, а нет описания — умение. @param {any} ctx @param {DayPick} x */
function valueRef(ctx, x) {
  const id = x.now[0], f = x.from;
  const own = f?.spells ? 'spell:' + id : f?.dmg || isDmg(x) ? 'dmg:' + id : f?.tools ? 'item:' + id : f?.langs ? 'lang:' + id : f?.skills ? 'skill:' + id : '';
  return [own, 'opt:' + id, 'item:' + id, srcRef(ctx, x.src)].find((r) => r && hasDesc(ctx, r));
}
/** Режим, где выбирают вид урона (Сопротивление Исчадия). @param {DayPick} x */
const isDmg = (x) => !!x.from?.opts?.every((/** @type {any} */ o) => o.id in DAMAGE);

/** Выбранное: плитка, а несколько сразу — метки. @param {any} ctx @param {DayPick} x */
function valueEl(ctx, x) {
  if (x.now.length > 1) {
    const tags = el('span', 'rp-tags');
    tags.append(...x.names.map((n) => nameTag(n)));
    return tags;
  }
  const id = x.now[0], ref = valueRef(ctx, x);
  const tap = () => { if (ref) descSheet(ctx, ref); };
  if (x.none) return freeTile('Не выбрано', 'умение ждёт', null);
  if (x.from?.dmg || isDmg(x)) return dmgTile(id, tap);
  const rec = x.from?.spells && ctx.rules.spells.get(id);
  if (rec) return tileEl(tileOf(ctx, { kind: 'book', rec }), tap, { lit: true });
  return tileEl(tileOf(ctx, { kind: 'opt', id, n: x.names[0] }), tap);
}

/**
 * Строка выбора: подпись, под ней выбранное и что с ним сделать.
 * @param {any} ctx @param {{n: string, src?: any, value: HTMLElement, act: Element | null, sign?: boolean, data?: Record<string, string>}} o
 */
function dayRow(ctx, o) {
  const row = markPlace(el('div', 'rest-pick ft-new is-roomy'), 'rest.pick');
  Object.assign(row.dataset, o.data || {});
  const cap = el('p', 'rp-cap');
  if (o.sign) cap.append(infoEl({ must: true, in: true }));
  cap.append(el('b', '', o.n));
  if (o.src?.n) cap.append(' ', descLink(ctx, o.src.n, srcRef(ctx, o.src), 'src-link'));
  row.append(cap, o.value);
  if (o.act) row.append(o.act); else row.classList.add('is-told');
  return settle(row);
}

/**
 * «Заклинания на день» такой же строкой: отдых про них не спрашивает, остаются прежние.
 * @param {any} ctx @param {boolean} rest до отдыха (выбор уйдёт вместе с ним) или уже после @param {(res: any) => void} done
 */
export function prepRow(ctx, rest, done) {
  const plan = prepPlan(ctx.hero, ctx.rules);
  // готовят два класса — у каждого своя плитка со своим счётом: «7 из 7, 6 из 6» не говорило, где чьё
  const tiles = plan.map((p) => {
    const ref = [`cf:${p.cls}:spellcasting`, `cls:${p.cls}`].find((r) => hasDesc(ctx, r)), count = `${p.have.length} из ${p.max}`;
    return tileEl(tileOf(ctx, { kind: 'opt', id: 'prep', n: plan.length > 1 ? `${p.n}: ${count}` : count, gist: 'подготовлено' }), () => { if (ref) descSheet(ctx, ref); });
  });
  const value = tiles.length > 1 ? el('div', 'rp-many') : tiles[0];
  if (tiles.length > 1) value.append(...tiles);
  const b = softBtn(rest ? 'Отдохнуть и сменить' : 'Сменить', () => prepSheet(ctx, { rest, done }), 'nw-b');
  b.setAttribute('aria-label', `${b.textContent}: заклинания на день`);
  const row = dayRow(ctx, { n: 'Заклинания на день', value, act: b });
  row.classList.add('rest-prep');
  return row;
}

/** Спросить новый вариант и сыграть: окно вопроса у режима и у ответа одно. @param {any} ctx @param {DayPick} x @param {HTMLElement} out @param {() => void} again */
function change(ctx, x, out, again) {
  const o = { again, ...(morePicks(ctx, x.id) ? { stay: again, why: MORE_PICKS } : {}) };
  if (x.kind === 'pick') { go(ctx, out, { t: 'pick.set', c: x.id }, o); return; }
  const left = x.from.opts.filter((/** @type {any} */ y) => y.id !== x.now[0]);
  const need = { field: 'opt', n: x.n, from: left.map((/** @type {any} */ y) => y.id), words: Object.fromEntries(left.map((/** @type {any} */ y) => [y.id, y.n])), ...(isDmg(x) ? { dmg: true } : {}) };
  const cmd = { t: 'mode.set', mode: x.id };
  askNeed(ctx, out, { n: x.n, need }, cmd, (c) => go(ctx, out, c, o));
}

/**
 * Раздел выборов. Открытое стоит сверху окна (ради него загорелась луна), закрытое внизу: видно, что выбрано и когда менять.
 * @param {any} ctx @param {boolean} open какую часть @param {() => void} again открыть окно заново @param {HTMLElement | null} [prep] строка заклинаний
 * @returns {HTMLElement | null}
 */
export function dayBlock(ctx, open, again, prep) {
  const list = dayPicks(ctx).filter((x) => x.open === open).sort((a, b) => Number(b.none) - Number(a.none));
  if (!list.length && !prep) return null;
  const wrap = el('div', 'rest-kind rest-modes');
  const can = !!prep || list.some((x) => !x.none);
  wrap.append(partHead(!open ? 'Выбрано на день' : can ? 'Можно сменить' : 'Нужно выбрать', open && can ? { sign: infoEl({ must: true, in: true }) } : {}));
  if (open && can) {
    const day = !!prep || list.some((x) => x.kind === 'pick' && !x.none);
    wrap.append(el('p', 'rs-line rp-say', `Если не менять, всё останется как есть.${day ? ' Сменить можно до боя, первой ячейки и короткого отдыха.' : ''}`));
  }
  // срок у закрытых выборов почти всегда один: он сказан раз под названием раздела, у строки остаётся только свой, другой (ВП-30)
  const common = !open && list.length > 1 ? list.map((x) => x.when).sort((a, b) => list.filter((x) => x.when === b).length - list.filter((x) => x.when === a).length)[0] : '';
  if (common) wrap.append(el('p', 'rs-line rp-say', `Сменится ${common}.`));
  const rows = list.map((x) => {
    const out = el('div', 'ft-note');
    /** @type {HTMLElement | null} */
    let act = null;
    if (x.open) {
      act = softBtn(x.none ? 'Выбрать' : 'Сменить', () => change(ctx, x, out, again), 'nw-b');
      act.setAttribute('aria-label', `${act.textContent}: ${x.n}`);
    } else if (x.when !== common) act = el('small', 'rp-when', `Сменится ${x.when}`);
    const row = dayRow(ctx, { n: x.n, src: x.src && x.src.n !== x.n ? x.src : null, value: valueEl(ctx, x), act, sign: x.none, data: { pick: x.id } });
    // умение зовётся так же, как выбор («Звериная душа»): нажимается сама подпись
    if (x.src && x.src.n === x.n) row.querySelector('.rp-cap > b')?.replaceWith(descLink(ctx, x.n, srcRef(ctx, x.src), 'src-link rp-own'));
    return [row, out];
  });
  wrap.append(...rows.filter((_, i) => list[i].none).flat(), ...(prep ? [prep] : []), ...rows.filter((_, i) => !list[i].none).flat());
  return wrap;
}
