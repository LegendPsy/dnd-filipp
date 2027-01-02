// @ts-check
// Поправить вручную и время вне боя (волна 1, мелочи). Лист ошибся или мастер решил иначе — игрок правит сам:
// ячейки кругов (slot.set), запасы умений (res.set), кости хитов (hd.set), вдохновение (insp.set). Прошло время без боя — отметить минуты (time.pass):
// заклинания и эффекты кончаются своим временем. Экран ничего не считает, только просит ядро.

import { el } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { endsOf } from './ends.js';
import { linkDesc } from './marks.js';
import { roman } from './words.js';
import { resPipsEl, slotRow } from './res.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';
import { slotsBack } from '../core/slots.js';
import { PACT_RES } from '../core/derive.js';

/**
 * Запас, который правят рукой.
 * @typedef {object} Fix
 * @property {string} id чей значок: ключ в sheet.res, 'slot' — ячейки, 'hd8' — кости хитов, 'insp' — вдохновение
 * @property {number} left @property {number} max
 * @property {any} [src] откуда запас (sheet.res[id].src)
 * @property {string} [label] чьё это, для чтения с экрана («II круг»)
 * @property {number} [lvl] круг ячеек: стоит знаком перед ними
 * @property {{left: number, max: number}} [pact] это ячейки договора: у них свой знак
 * @property {string} [head] своё название над строкой: запас другого рода, чем строки выше @property {string} [note] и что о нём знать
 * @property {string} [none] слово вместо значков, когда запас пуст («нет»)
 * @property {(used: number) => any} send команда ядру: сколько теперь потрачено
 */

/**
 * «Поправить вручную»: заголовок и по строке на запас — минус, остаток своими значками, плюс (Алексей 2026-12-24, ОК-22).
 * @param {any} ctx @param {HTMLElement} box @param {Fix[]} list @param {() => void} again открыть окно заново
 */
export function fixPart(ctx, box, list, again) {
  if (!list.length) return;
  const out = el('p', 'gr-todo');
  box.append(partHead('Поправить вручную'));
  for (const x of list) {
    const used = x.max - x.left;
    const go = (/** @type {number} */ n) => {
      const r = x.send(n);
      if (r.no) { out.textContent = r.no.n; return; }
      const top = box.closest('.drawer-body')?.scrollTop || 0;
      ctx.redraw();
      again();
      // окно собрано заново: строка остаётся под пальцем, по кнопке нажимают подряд
      const body = top ? document.querySelector('.drawer-layer:not([hidden]) .drawer.is-in .drawer-body') : null;
      if (body) body.scrollTop = top;
    };
    const aria = (/** @type {string} */ t) => (x.label ? `${x.label}: ${t}` : t[0].toUpperCase() + t.slice(1));
    if (x.head) box.append(partHead(x.head, { s: true, note: x.note }));
    const mid = el('span', 'fx-mid');
    mid.append(x.lvl ? slotRow(x.lvl, x) : x.none && !x.left ? el('b', '', x.none) : resPipsEl(x.id, { left: x.left, max: x.max, src: x.src }));
    box.append(stepRow([
      stepBtn(-1, () => go(used + 1), { off: x.left <= 0, say: aria('потратить одну') }),
      stepBtn(1, () => go(used - 1), { off: used <= 0, say: aria('вернуть одну') }),
    ], mid, { cls: 'fx-row' }));
  }
  box.append(out);
}

/** Запас из листа героя (sheet.res) для правки рукой; бесконечный не правят. @param {any} ctx @param {string} id @returns {Fix[]} */
export function resFixes(ctx, id) {
  const r = ctx.sheet.res?.[id];
  return !r || r.free ? [] : [{ id, left: r.left, max: r.max, src: r.src, send: (used) => ctx.play({ t: 'res.set', res: id, used }) }];
}

/**
 * ОКНО ЗАПАСА, одно на все запасы (ОК-22): сколько осталось и когда вернётся, на что тратится, правка рукой.
 * @param {any} ctx
 * @param {{title: string, sub: string, body: (box: HTMLElement) => void, fix: Fix[], again: () => void}} o
 */
export function stockWindow(ctx, o) {
  ctx.drawer.show({ title: o.title, sub: o.sub, body: (box) => { o.body(box); fixPart(ctx, box, o.fix, o.again); } });
}

/** Когда вернутся ячейки героя: у договора колдуна свой отдых. */
const SLOTS_BACK = { long: 'вернутся после долгого отдыха', short: 'вернутся после короткого или долгого отдыха', both: 'после долгого отдыха вернутся все' };
/** Окно ячеек: по строке на круг, ячейки договора своей строкой. @param {any} ctx */
export function slotsSheet(ctx) {
  /** @type {Fix[]} */
  const fix = [];
  for (const sl of ctx.sheet.slots || []) {
    const max = (sl?.max || 0) + (sl?.extra || 0);
    if (max) fix.push({ id: 'slot', lvl: sl.lvl, label: `${roman(sl.lvl)} круг`, left: sl.left, max, send: (used) => ctx.play({ t: 'slot.set', lvl: sl.lvl, used }) });
  }
  const p = ctx.sheet.pact;
  if (p?.n > 0) {
    fix.push({ id: PACT_RES, lvl: p.lvl, label: `ячейки договора, ${roman(p.lvl)} круг`, left: p.left, max: p.n, pact: { left: p.left, max: p.n },
      ...(fix.length ? { head: 'Ячейки договора', note: 'вернёт и короткий отдых' } : {}), send: (used) => ctx.play({ t: 'res.set', res: PACT_RES, used }) });
  }
  stockWindow(ctx, {
    title: 'Ячейки заклинаний', sub: SLOTS_BACK[slotsBack(ctx.sheet, 1)],
    body: (box) => {
      // первое слово ведёт к правилу именно этих ячеек; сама разметка увела бы «тратятся» к компонентам заклинания
      const t = el('p', 'drawer-text');
      t.dataset.mk = '1';
      t.append(linkDesc(el('span', '', 'Ячейки'), fix.every((f) => f.pact) ? 'rule:pact' : 'rule:slots'), ' тратятся сами, когда накладываете заклинание. Сыграли словами или ошиблись: поправьте здесь.');
      box.append(t);
    },
    fix, again: () => slotsSheet(ctx),
  });
}

/** Сколько минут: кнопки. */
const SPANS = /** @type {const} */ ([[1, '1 минута', '1 мин'], [10, '10 минут', '10 мин'], [60, '1 час', '1 час'], [480, '8 часов', '8 часов']]);

/**
 * «Прошло время» в шторке отдыха: вне боя, заклинания и эффекты идут своим временем.
 * Если что-то закончилось, окно остаётся и называет, что именно: иначе игрок узнаёт об этом по пустому месту (ОЩ-51).
 * @param {any} ctx @param {HTMLElement} box @param {string} [said] что случилось за прошлое нажатие
 * @param {(said: string) => void} [again] перерисовать окно: всё, что в нём посчитано, уже другое
 */
export function timeBlock(ctx, box, said, again) {
  const part = el('div', 'fx-time');
  part.append(partHead('Прошло время'));
  part.append(el('p', 'fx-why', 'Дорога, разговор, поиски: заклинания и эффекты кончатся вовремя.'));
  const out = el('p', 'gr-todo', said || '');
  out.setAttribute('role', 'status');
  const row = modeSwitch(SPANS.map(([min, label, short]) => ({ v: min, n: short, data: { span: label } })), undefined, (min) => {
    const label = SPANS.find((x) => x[0] === min)?.[1];
    const was = ctx.hero.state || {};
    const r = ctx.play({ t: 'time.pass', min });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    const gone = endsOf(ctx, was, ctx.hero.state);
    const words = `Прошло: ${label}.${gone.length ? ` Закончилось: ${gone.join(', ')}.` : ''}`;
    if (gone.length && again) again(words); else out.textContent = words;
  }, { label: 'Сколько времени прошло', hide: true, again: true, key: 'spans' });
  part.append(row, out);
  box.append(part);
}
