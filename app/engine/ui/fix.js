// @ts-check
// Поправить вручную и время вне боя (волна 1, мелочи). Лист ошибся или мастер решил иначе — игрок правит сам:
// ячейки кругов (slot.set), ресурсы умений (res.set). Прошло время без боя — отметить минуты (time.pass):
// заклинания и эффекты кончаются своим временем. Экран ничего не считает, только просит ядро.

import { el } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { roman } from './words.js';
import { resPipsEl, leftOf } from './res.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';

/**
 * Строка «−  осталось X из Y  +». −: потратить одну, +: вернуть одну.
 * @param {any} ctx @param {string} label @param {{left:number, max:number, used:number}} v
 * @param {(used:number) => any} send @param {HTMLElement} out @param {() => void} again
 * @param {string} [id] запас героя — тогда остаток его значками
 */
function fixRow(ctx, label, v, send, out, again, id) {
  const minus = stepBtn(-1, () => go(v.used + 1), { off: v.left <= 0, say: label ? `${label}: потратить одну` : 'Потратить одну' });
  const plus = stepBtn(1, () => go(v.used - 1), { off: v.used <= 0, say: label ? `${label}: вернуть одну` : 'Вернуть одну' });
  const mid = el('span', 'fx-mid');
  mid.append(el('b', '', label), el('span', '', ` ${leftOf(v.left, v.max)}`));
  if (id && ctx.sheet.res?.[id]) mid.append(resPipsEl(id, ctx.sheet.res[id]));
  const row = stepRow([minus, plus], mid, { cls: 'fx-row' });
  /** @param {number} used */
  function go(used) {
    const r = send(used);
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    again();
  }
  return row;
}

/**
 * Шторка ячеек: правка по кругам.
 * @param {any} ctx
 */
export function slotsSheet(ctx) {
  ctx.drawer.show({
    title: 'Ячейки заклинаний', sub: 'поправить вручную',
    body: (box) => {
      box.append(el('p', 'gr-note', 'Ячейки тратятся сами, когда накладываете заклинание здесь. Если сыграли словами или ошиблись: «−» потратит ячейку, «+» вернёт.'));
      const out = el('p', 'gr-todo');
      for (const sl of ctx.sheet.slots || []) {
        const max = sl.max + (sl.extra || 0);
        if (!max) continue;
        box.append(fixRow(ctx, `${roman(sl.lvl)} круг:`, { left: sl.left, max, used: sl.used }, (used) => ctx.play({ t: 'slot.set', lvl: sl.lvl, used }), out, () => slotsSheet(ctx)));
      }
      box.append(out);
    },
  });
}

/**
 * Правка ресурса внизу его шторки.
 * @param {any} ctx @param {HTMLElement} box @param {string} id @param {() => void} again
 */
export function resFix(ctx, box, id, again) {
  const r = ctx.sheet.res?.[id];
  if (!r || r.free) return;
  const out = el('p', 'gr-todo');
  box.append(partHead('Поправить вручную'),
    fixRow(ctx, '', { left: r.left, max: r.max, used: r.used }, (used) => ctx.play({ t: 'res.set', res: id, used }), out, again, id), out);
}

/** Сколько минут: кнопки. */
const SPANS = /** @type {const} */ ([[1, '1 минута', '1 мин'], [10, '10 минут', '10 мин'], [60, '1 час', '1 час'], [480, '8 часов', '8 часов']]);

/**
 * «Прошло время» в шторке отдыха: вне боя, заклинания и эффекты идут своим временем.
 * @param {any} ctx @param {HTMLElement} box
 */
export function timeBlock(ctx, box) {
  const part = el('div', 'fx-time');
  part.append(partHead('Прошло время'));
  part.append(el('p', 'fx-why', 'Дорога, разговор, поиски: заклинания и эффекты кончатся вовремя.'));
  const out = el('p', 'gr-todo');
  const row = modeSwitch(SPANS.map(([min, label, short]) => ({ v: min, n: short, data: { span: label } })), undefined, (min) => {
    const label = SPANS.find((x) => x[0] === min)?.[1];
    const act = (ctx.hero.state?.act || []).length;
    const r = ctx.play({ t: 'time.pass', min });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    const gone = act - (ctx.hero.state?.act || []).length;
    out.textContent = `Прошло: ${label}.${gone > 0 ? ` Закончилось действующих эффектов: ${gone}.` : ''}`;
  }, { label: 'Сколько времени прошло', hide: true, again: true, key: 'spans' });
  part.append(row, out);
  box.append(part);
}
