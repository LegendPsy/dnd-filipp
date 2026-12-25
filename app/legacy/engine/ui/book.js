// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/book.js
import { castOf, maxSpellLvl, onClassList } from '../format/hero.js';
import { say } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { plural } from './words.js';
export function bookClasses(ctx) {
    const sh = ctx.sheet;
    return (sh.spellcasting || []).filter((sc) => { var _a; return sc.kind === 'book' && ((_a = sh.book) === null || _a === void 0 ? void 0 : _a[sc.cls]); });
}
export const hasQuill = (ctx) => (ctx.sheet.acts || []).some((a) => a.id === 'wizardly-quill');
export function costOf(ctx, sp) {
    var _a;
    const half = (((_a = ctx.sheet.flags) === null || _a === void 0 ? void 0 : _a.copyHalf) || []).includes(sp.school) ? 2 : 1, n = 2 * sp.lvl;
    return { gp: (50 * sp.lvl) / half, time: hasQuill(ctx) ? `${n} ${plural(n, 'минута', 'минуты', 'минут')}` : hours(n / half) };
}
const hours = (h) => (h < 1 ? `${h * 60} минут` : `${h} ${plural(h, 'час', 'часа', 'часов')}`);
export function copyable(ctx, sc) {
    var _a, _b, _c;
    const cast = castOf(ctx.rules, sc.cls, (_a = ctx.sheet.subs) === null || _a === void 0 ? void 0 : _a[sc.cls]);
    const max = maxSpellLvl(cast, ctx.rules.classes.get(sc.cls), ctx.sheet.levels[sc.cls]);
    const have = new Set(ctx.sheet.book[sc.cls]);
    const tce = ((_c = (_b = ctx.hero.house) === null || _b === void 0 ? void 0 : _b.opt) === null || _c === void 0 ? void 0 : _c.tce) === true;
    const books = Array.isArray(ctx.hero.books) ? ctx.hero.books : null;
    return ([...ctx.rules.spells.values()])
        .filter((s) => s.lvl >= 1 && s.lvl <= max && !have.has(s.id) && onClassList(s, cast.list, tce, sc.adds) && (!books || !s.book || books.includes(s.book)))
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'));
}
export function scrollToBook(ctx, box, it, out) {
    const [sc] = bookClasses(ctx);
    const sp = sc && it.sp ? ctx.rules.spells.get(it.sp) : null;
    if (!sp || sp.lvl < 1)
        return;
    if (ctx.sheet.book[sc.cls].includes(sp.id)) {
        say(box, `«${sp.n}» уже есть в вашей книге.`);
        return;
    }
    if (!copyable(ctx, sc).some((s) => s.id === sp.id))
        return;
    const c = costOf(ctx, sp);
    const go = softBtn(`Переписать в книгу: проверка Магии Сл ${10 + sp.lvl}, ${c.gp} зм`, () => {
        const r = ctx.play({ t: 'book.copy', spell: sp.id, cls: sc.cls, uid: it.uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        const ev = r.events.find((e) => e.t === 'book.copy');
        ctx.redraw();
        resultSheet(ctx, sp, ev);
    });
    box.append(go);
    say(box, `Со свитка: нужно ${c.gp} золотых и ${c.time}. Свиток уходит при любом исходе.`);
}
function resultSheet(ctx, sp, ev) {
    ctx.drawer.show({
        title: (ev === null || ev === void 0 ? void 0 : ev.ok) ? 'Переписано' : 'Не вышло', sub: (sp === null || sp === void 0 ? void 0 : sp.n) || '',
        body: (box) => {
            if (ev === null || ev === void 0 ? void 0 : ev.ok)
                say(box, `«${sp.n}» теперь в книге. Его можно подготовить после долгого отдыха${sp.ritual ? ' или наложить ритуалом' : ''}.`);
            else
                say(box, `Проверка Магии не прошла: записи свитка не поддались. Свиток истрачен${(ev === null || ev === void 0 ? void 0 : ev.gp) ? `, ${ev.gp} зм ушли на попытку` : ''}.`);
        },
    });
}
