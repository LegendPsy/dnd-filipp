// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/book.js
import { offered } from '../format/hero.js';
import { bookRule } from '../core/book.js';
import { say } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { plural } from './words.js';
export const hasQuill = (ctx) => (ctx.sheet.acts || []).some((a) => a.id === 'wizardly-quill');
export function costOf(ctx, sp, cls) {
    const rule = bookRule(ctx.sheet, ctx.rules, ctx.hero, cls), n = 2 * sp.lvl, half = (rule === null || rule === void 0 ? void 0 : rule.half(sp)) ? 2 : 1;
    return { gp: (50 * sp.lvl) / half, time: (rule === null || rule === void 0 ? void 0 : rule.main) && hasQuill(ctx) ? `${n} ${plural(n, 'минута', 'минуты', 'минут')}` : hours(n / half) };
}
const hours = (h) => (h < 1 ? `${h * 60} минут` : `${h} ${plural(h, 'час', 'часа', 'часов')}`);
export function copyable(ctx, cls) {
    const rule = bookRule(ctx.sheet, ctx.rules, ctx.hero, cls);
    if (!rule)
        return [];
    const have = new Set(ctx.sheet.book[cls]);
    const books = Array.isArray(ctx.hero.books) ? ctx.hero.books : null;
    return (offered(ctx.rules.spells))
        .filter((s) => s.lvl >= 1 && s.lvl <= rule.max && !have.has(s.id) && rule.ok(s) && (!books || !s.book || books.includes(s.book)))
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'));
}
export function scrollToBook(ctx, box, it, out) {
    var _a;
    const books = Object.keys(ctx.sheet.book || {});
    const sp = books.length && it.sp ? ctx.rules.spells.get(it.sp) : null;
    if (!sp || sp.lvl < 1)
        return;
    const cls = books.find((x) => copyable(ctx, x).some((s) => s.id === sp.id));
    if (!cls) {
        if (books.some((x) => ctx.sheet.book[x].includes(sp.id)))
            say(box, `«${sp.n}» уже есть в вашей книге.`);
        return;
    }
    const c = costOf(ctx, sp, cls);
    const isMain = !((_a = ctx.sheet.tomes) === null || _a === void 0 ? void 0 : _a[cls]);
    const go = softBtn(`Переписать в книгу: проверка Магии Сл ${10 + sp.lvl}, ${c.gp} зм`, () => {
        const r = ctx.play({ t: 'book.copy', spell: sp.id, cls, uid: it.uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        const ev = r.events.find((e) => e.t === 'book.copy');
        ctx.redraw();
        resultSheet(ctx, sp, ev, isMain);
    });
    box.append(go);
    say(box, `Со свитка: нужно ${c.gp} золотых и ${c.time}. Свиток уходит при любом исходе.`);
}
function resultSheet(ctx, sp, ev, main) {
    ctx.drawer.show({
        title: (ev === null || ev === void 0 ? void 0 : ev.ok) ? 'Переписано' : 'Не вышло', sub: (sp === null || sp === void 0 ? void 0 : sp.n) || '',
        body: (box) => {
            if (ev === null || ev === void 0 ? void 0 : ev.ok)
                say(box, `«${sp.n}» теперь в книге. ${main ? `Его можно подготовить после долгого отдыха${sp.ritual ? ' или наложить ритуалом' : ''}.` : 'Его можно накладывать ритуалом.'}`);
            else
                say(box, `Проверка Магии не прошла: записи свитка не поддались. Свиток истрачен${(ev === null || ev === void 0 ? void 0 : ev.gp) ? `, ${ev.gp} зм ушли на попытку` : ''}.`);
        },
    });
}
