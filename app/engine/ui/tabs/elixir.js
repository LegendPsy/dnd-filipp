// ЭЛИКСИРЫ (алхимик): полоса на «Бое», полка, «Выпью / Отдам / Волью», флаконы у друзей и варка нужного за ячейку (показ
// одобрен Алексеем 2026-12-25). Одинаковые склянки стоят вместе. Что на полке, помнит действующее умение, что у друзей —
// state.flasks (core/artificer.js elixirGive).
import { SHELF } from '../../core/artificer.js';
import { stripBar } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { insideNow } from '../own.js';
import { roman, signed } from '../words.js';
import { fixPart, resFixes } from '../fix.js';
import { el, useBtn, softBtn, svg, p, note, foot, head, win, go, pickGrid, row, rows, slotMark, onAct, hasFeat, low, relabel } from './own-kit.js';

/** Эликсиры: имя, что даёт, цвет в склянке. @type {Record<string, {n: string, s: string, c: string}>} */
const EL = {
  'elixir-healing': { n: 'Лечение', s: 'хиты: 2к4 и ваш Интеллект', c: 'var(--elixir-healing)' }, 'elixir-swiftness': { n: 'Быстрота', s: 'скорость +10 на час', c: 'var(--elixir-swiftness)' },
  'elixir-resilience': { n: 'Стойкость', s: 'доспех +1 на 10 минут', c: 'var(--elixir-resilience)' }, 'elixir-boldness': { n: 'Смелость', s: 'к4 к атакам и спасброскам, минута', c: 'var(--elixir-boldness)' },
  'elixir-flight': { n: 'Полёт', s: 'летает на 10 футов, 10 минут', c: 'var(--elixir-flight)' }, 'elixir-transformation': { n: 'Превращение', s: 'меняет тело, 10 минут', c: 'var(--elixir-transformation)' },
};
const SLOT = 'experimental-elixir-slot';

/** Склянка. @param {string} id @param {string} [cls] */
export function flask(id, cls = '') {
  const s = svg('ow-flask' + (cls ? ' ' + cls : ''), '0 0 32 40', '<path class="g" d="M12 3h8v9l8 17c2 4-.5 8-5 8H9c-4.500 0-7-4-5-8l8-17z"/><path class="w" d="M8.500 22h15l4 8c1.200 3-.5 5-4 5H8.500c-3.500 0-5.200-2-4-5z"/><path class="h" d="M9.500 26l-2 4"/><path class="k" d="M10.500 2h11v4h-11z"/>');
  s.dataset.k = id; // живой эффект находит ту же склянку на полосе
  s.style.setProperty('--w', EL[id].c);
  return s;
}
/** Склянка и сколько таких. @param {string} id @param {number} n @param {string} [cls] */
function pile(id, n, cls) {
  const s = el('span', 'ow-pile');
  s.append(flask(id, cls));
  if (n > 1) s.append(el('i', 'ow-x', `×${n}`));
  return s;
}
/** Одинаковые вместе: вид и сколько. @param {string[]} l @returns {Array<[string, number]>} */
const piles = (l) => /** @type {Array<[string, number]>} */ (Object.keys(EL).map((id) => [id, l.filter((x) => x === id).length])).filter(([, n]) => n);
const shelf = (/** @type {any} */ ctx) => /** @type {string[]} */ (onAct(ctx, SHELF)?.opts?.rows || []);

/** Полоса на «Бое». @param {any} ctx @returns {HTMLElement[]} */
export function elixBar(ctx) {
  const r = ctx.sheet.res?.[SHELF];
  if (!r || !hasFeat(ctx, SHELF)) return [];
  const l = piles(shelf(ctx)), s = el('span', 'ow-flasks');
  s.append(...(l.length ? l.map(([id, n]) => pile(id, n)) : [el('span', 'as-st', r.left ? 'пора варить' : 'полка пуста')]));
  return [stripBar('Эликсиры', [s], () => elixSheet(ctx), { cls: 'is-soul', mat: insideNow(ctx, SHELF) || (onAct(ctx, SHELF) ? SHELF : ''), say: `Эликсиры: ${l.map(([x, n]) => EL[x].n + (n > 1 ? ` ${n}` : '')).join(', ') || 'нет'}. Открыть` })];
}

/** Окно «Эликсиры». @param {any} ctx @param {{fix?: boolean}} [o] fix — открыто из «Запасов»: счёт можно поправить рукой */
export function elixSheet(ctx, o = {}) {
  const r = ctx.sheet.res[SHELF], l = shelf(ctx), again = () => elixSheet(ctx, o);
  win(ctx, 'Эликсиры', l.length ? `на полке ${l.length}` : 'полка пуста', (box, top, out) => {
    const ps = piles(l), lent = /** @type {string[]} */ (ctx.hero.state?.flasks || []), mod = ctx.sheet.mod?.int ?? 0;
    const brewAll = () => go(ctx, out, { t: 'use', act: SHELF }, { why: 'что сварилось, видно на полке в этом же окне', stay: again, again });
    const w = r.left > 1 ? `Сварить на сегодня, ещё ${r.left}` : 'Сварить на сегодня, ещё один';
    if (l.length) {
      let id = ps[0][0], who = 'me';
      const say = el('p', 'pw-at');
      const b = useBtn(() => (who === 'give' ? go(ctx, out, { t: 'elixir.give', row: id }) : go(ctx, out, { t: 'use', act: id, opts: { self: who === 'me' } }, { again })));
      const draw = () => {
        relabel(b, `${/** @type {Record<string, string>} */ ({ me: 'Выпить', give: 'Отдать флакон', pour: 'Влить другу' })[who]}: ${low(EL[id].n)}`);
        say.textContent = who === 'me' ? 'Ваше действие. Что дал эликсир, лист учтёт сам.'
          : who === 'give' ? `Флакон уйдёт с полки к другу, ваше действие не тратится. Выпьет он сам, своим действием. Скажите ему: ${id === 'elixir-healing' ? `вернёт 2к4 ${signed(mod).replace(/^([+−])/, '$1 ')} хитов` : EL[id].s}.`
            : 'Ваше действие, эликсир сработает сразу. Так помогают тому, кто не может пить сам: он без сознания или обездвижен.';
      };
      box.append(
        pickGrid(ps.map(([x, n]) => ({ v: x, pic: pile(x, n, 'is-big'), n: EL[x].n, s: EL[x].s, say: `${EL[x].n}, ${n} шт.` })), id, (v) => { id = v; draw(); }, { cls: 'is-shelf', label: 'Какой эликсир' }),
        modeSwitch([{ v: 'me', n: 'Выпью' }, { v: 'give', n: 'Отдам' }, { v: 'pour', n: 'Волью' }], who, (v) => { who = v; draw(); }, { label: 'Кому', hide: true, key: 'ow-elix' }), say);
      if (hasFeat(ctx, 'restorative-reagents')) box.append(note(`Каждый, кто выпил, получает ещё 2к6 ${signed(mod).replace(/^([+−])/, '$1 ')} временных хитов: они бросятся сами.`));
      top.append(b);
      draw();
    } else box.append(p('Каждое утро вы наполняете пустые склянки. Что получится, решает кубик к6.'));
    if (lent.length) {
      box.append(head('Флаконы у друзей'), rows(piles(lent).map(([x, n]) => {
        const f = row(EL[x].n + (n > 1 ? ` ×${n}` : ''), 'забрать назад', '', () => go(ctx, out, { t: 'elixir.give', row: x, back: true }, { why: 'флаконы забирают подряд', stay: again }), 'is-flask');
        f.prepend(flask(x));
        return f;
      })));
    }
    if (r.left) { if (l.length) box.append(softBtn(w, brewAll, 'ps-ret')); else top.append(useBtn(brewAll, { label: w })); }
    box.append(head('Нужен именно такой'), note('За ячейку заклинания эликсир не бросают, а выбирают.'), softBtn('Сварить нужный за ячейку', () => brew(ctx, o), 'ps-ret'));
    if (o.fix) fixPart(ctx, box, resFixes(ctx, SHELF), again);
    top.append(foot('Всё, что не выпили, выдохнется после долгого отдыха.'));
  });
}

/** Сварить нужный за ячейку. @param {any} ctx @param {{fix?: boolean}} o */
function brew(ctx, o) {
  const slots = (ctx.sheet.slotsPay || []).filter((/** @type {any} */ s) => s.max);
  win(ctx, 'Сварить нужный', 'действие и ячейка', (box, top, out) => {
    let id = '', slot = slots.filter((/** @type {any} */ s) => s.left)[0]?.lvl;
    const cells = el('div'), b = useBtn(() => {
      if (!id) { out.textContent = 'Сначала отметьте, какой нужен.'; return; }
      go(ctx, out, { t: 'use', act: SLOT, opts: { slot, row: id } }, { why: 'сваренное стоит на полке в этом же окне, его тут же пьют', stay: () => elixSheet(ctx, o), again: () => brew(ctx, o) });
    });
    const draw = () => {
      cells.replaceChildren(pickGrid(slots.map((/** @type {any} */ s) => ({
        v: s.lvl, pic: slotMark(s.lvl, s.max, (i) => (i < s.left ? (s.lvl === slot && i === s.left - 1 ? 'is-go' : '') : 'is-spent')), n: '', off: !s.left, say: `${roman(s.lvl)} круг, ячеек ${s.left} из ${s.max}`,
      })), slot, (v) => { slot = v; draw(); }, { cls: 'is-slots is-low', cols: 5, label: 'Какой ячейкой' }));
      relabel(b, slot === undefined ? 'Ячеек не осталось' : id ? `Сварить: ${low(EL[id].n)}` : 'Выберите эликсир');
    };
    b.disabled = slot === undefined;
    box.append(pickGrid(Object.keys(EL).map((k) => ({ v: k, pic: flask(k, 'is-big'), n: EL[k].n, s: EL[k].s })), id, (v) => { id = v; draw(); }, { cls: 'is-shelf', label: 'Какой эликсир' }),
      head('Какой ячейкой'), cells, note('Эликсир выйдет одинаковый: старшие ячейки берегите.'));
    top.append(b);
    draw();
  });
}
