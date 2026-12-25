// Книга заклинаний волшебника (волна 1): что можно переписать, сколько это стоит, и запись со свитка с проверкой: она живёт
// в окне самого свитка. Саму книгу листают и пополняют в своём окне: tabs/spell-book.js.
// Экран ничего не считает: цена и проверка — ядро (book.copy), список — правила класса и то, что уже в книге.

import { offered } from '../format/hero.js';
import { bookRule } from '../core/book.js';
import { say } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { plural } from './words.js';

/** Волшебное перо (Орден писцов): переписывает за минуты, а не за часы. @param {any} ctx */
export const hasQuill = (ctx) => (ctx.sheet.acts || []).some((/** @type {any} */ a) => a.id === 'wizardly-quill');

/** Цена переписывания: 50 зм и 2 часа за круг, Знаток своей школы — вдвое меньше; пером — 2 минуты за круг. @param {any} ctx @param {any} sp @param {string} cls чья книга */
export function costOf(ctx, sp, cls) {
  const rule = bookRule(ctx.sheet, ctx.rules, ctx.hero, cls), n = 2 * sp.lvl, half = rule?.half(sp) ? 2 : 1;
  return { gp: (50 * sp.lvl) / half, time: rule?.main && hasQuill(ctx) ? `${n} ${plural(n, 'минута', 'минуты', 'минут')}` : hours(n / half) };
}

/** «2 часа», «1 час», «30 минут». @param {number} h */
const hours = (h) => (h < 1 ? `${h * 60} минут` : `${h} ${plural(h, 'час', 'часа', 'часов')}`);

/** Что можно переписать в книгу: её списки, 1 круг и выше, до доступного круга, чего в книге ещё нет. @param {any} ctx @param {string} cls */
export function copyable(ctx, cls) {
  const rule = bookRule(ctx.sheet, ctx.rules, ctx.hero, cls);
  if (!rule) return [];
  const have = new Set(ctx.sheet.book[cls]);
  const books = Array.isArray(ctx.hero.books) ? ctx.hero.books : null;
  return /** @type {any[]} */ (offered(ctx.rules.spells))
    .filter((s) => s.lvl >= 1 && s.lvl <= rule.max && !have.has(s.id) && rule.ok(s) && (!books || !s.book || books.includes(s.book)))
    .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'));
}

/**
 * Свиток с записанным заклинанием: «Переписать в книгу».
 * @param {import('./sheet.js').SheetCtx} ctx @param {HTMLElement} box @param {any} it вещь из сумки @param {HTMLElement} out строка ответа
 */
export function scrollToBook(ctx, box, it, out) {
  const books = Object.keys(ctx.sheet.book || {});
  const sp = books.length && it.sp ? ctx.rules.spells.get(it.sp) : null;
  if (!sp || sp.lvl < 1) return;
  // книг бывает две (волшебник с «Ритуальным заклинателем»): пишем в ту, куда оно подходит и где его ещё нет
  const cls = books.find((x) => copyable(ctx, x).some((s) => s.id === sp.id));
  if (!cls) {
    if (books.some((x) => ctx.sheet.book[x].includes(sp.id))) say(box, `«${sp.n}» уже есть в вашей книге.`);
    return;
  }
  const c = costOf(ctx, sp, cls);
  const isMain = !ctx.sheet.tomes?.[cls];
  const go = softBtn(`Переписать в книгу: проверка Магии Сл ${10 + sp.lvl}, ${c.gp} зм`, () => {
    const r = ctx.play({ t: 'book.copy', spell: sp.id, cls, uid: it.uid });
    if (r.no) { out.textContent = r.no.n; return; }
    const ev = r.events.find((/** @type {any} */ e) => e.t === 'book.copy');
    ctx.redraw();
    resultSheet(ctx, sp, ev, isMain);
  });
  box.append(go);
  say(box, `Со свитка: нужно ${c.gp} золотых и ${c.time}. Свиток уходит при любом исходе.`);
}

/** Итог записи со свитка. @param {any} ctx @param {any} sp @param {any} ev @param {boolean} main книга заклинаний, а не ритуалов */
function resultSheet(ctx, sp, ev, main) {
  ctx.drawer.show({
    title: ev?.ok ? 'Переписано' : 'Не вышло', sub: sp?.n || '',
    body: (/** @type {HTMLElement} */ box) => {
      if (ev?.ok) say(box, `«${sp.n}» теперь в книге. ${main ? `Его можно подготовить после долгого отдыха${sp.ritual ? ' или наложить ритуалом' : ''}.` : 'Его можно накладывать ритуалом.'}`);
      else say(box, `Проверка Магии не прошла: записи свитка не поддались. Свиток истрачен${ev?.gp ? `, ${ev.gp} зм ушли на попытку` : ''}.`);
    },
  });
}
