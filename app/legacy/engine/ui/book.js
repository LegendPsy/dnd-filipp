// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/book.js
import { castOf, maxSpellLvl } from '../format/hero.js';
import { el, btn, say } from './tabs/parts.js';
import { optionList } from './grow.js';
function bookClasses(ctx) {
    const sh = ctx.sheet;
    return (sh.spellcasting || []).filter((sc) => { var _a; return sc.kind === 'book' && ((_a = sh.book) === null || _a === void 0 ? void 0 : _a[sc.cls]); });
}
function costOf(ctx, sp) {
    var _a;
    const half = (((_a = ctx.sheet.flags) === null || _a === void 0 ? void 0 : _a.copyHalf) || []).includes(sp.school);
    return { gp: (50 * sp.lvl) / (half ? 2 : 1), h: (2 * sp.lvl) / (half ? 2 : 1), half };
}
const hours = (h) => (h < 1 ? `${h * 60} минут` : h === 1 ? '1 час' : h < 5 ? `${h} часа` : `${h} часов`);
function copyable(ctx, sc) {
    var _a, _b, _c;
    const cast = castOf(ctx.rules, sc.cls, (_a = ctx.sheet.subs) === null || _a === void 0 ? void 0 : _a[sc.cls]);
    const max = maxSpellLvl(cast, ctx.rules.classes.get(sc.cls), ctx.sheet.levels[sc.cls]);
    const have = new Set(ctx.sheet.book[sc.cls]);
    const tce = ((_c = (_b = ctx.hero.house) === null || _b === void 0 ? void 0 : _b.opt) === null || _c === void 0 ? void 0 : _c.tce) === true;
    const books = Array.isArray(ctx.hero.books) ? ctx.hero.books : null;
    return ([...ctx.rules.spells.values()])
        .filter((s) => { var _a, _b; return s.lvl >= 1 && s.lvl <= max && !have.has(s.id) && (((_a = s.lists) === null || _a === void 0 ? void 0 : _a.includes(cast.list)) || (tce && ((_b = s.listsOpt) === null || _b === void 0 ? void 0 : _b.includes(cast.list)))) && (!books || !s.book || books.includes(s.book)); })
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'));
}
export function bookBlock(ctx, box, it, rec, show, out) {
    const scs = bookClasses(ctx);
    if (!scs.length)
        return;
    const sc = scs[0];
    if ((rec === null || rec === void 0 ? void 0 : rec.id) === 'spellbook') {
        const n = ctx.sheet.book[sc.cls].length;
        say(box, `В книге ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'заклинание' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'заклинания' : 'заклинаний'}. Новое можно переписать из чужой книги или свитка: 50 золотых и 2 часа за круг.`);
        const go = btn('go', () => copySheet(ctx, sc, show));
        go.textContent = 'Переписать заклинание';
        box.append(go);
        return;
    }
    if (!it.sp)
        return;
    const sp = ctx.rules.spells.get(it.sp);
    if (!sp || sp.lvl < 1)
        return;
    if (ctx.sheet.book[sc.cls].includes(sp.id)) {
        say(box, `«${sp.n}» уже есть в вашей книге.`);
        return;
    }
    if (!copyable(ctx, sc).some((s) => s.id === sp.id))
        return;
    const c = costOf(ctx, sp);
    const go = btn('go go-soft', () => {
        const r = ctx.play({ t: 'book.copy', spell: sp.id, cls: sc.cls, uid: it.uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        const ev = r.events.find((e) => e.t === 'book.copy');
        ctx.redraw();
        resultSheet(ctx, sp, ev, true);
    });
    go.textContent = `Переписать в книгу: проверка Магии Сл ${10 + sp.lvl}, ${c.gp} зм`;
    box.append(go);
    say(box, `Со свитка: нужно ${c.gp} золотых и ${hours(c.h)}. Свиток уходит при любом исходе.`);
}
function copySheet(ctx, sc, back) {
    const list = copyable(ctx, sc);
    let pick = null;
    let free = false;
    ctx.drawer.show({
        title: 'Переписать в книгу', sub: 'из чужой книги или по слову мастера',
        body: (box) => {
            say(box, 'Выберите заклинание. Золото уходит на чернила и редкие составы, время — на разбор чужих записей.');
            const go = btn('go', () => {
                if (!pick)
                    return;
                const r = ctx.play({ t: 'book.copy', spell: pick, cls: sc.cls, ...(free ? { free: true } : {}) });
                if (r.no) {
                    note.textContent = r.no.n;
                    return;
                }
                const ev = r.events.find((e) => e.t === 'book.copy');
                ctx.redraw();
                resultSheet(ctx, ctx.rules.spells.get(pick), ev, false, back);
            });
            const note = el('p', 'gr-todo');
            const label = () => {
                const sp = pick ? ctx.rules.spells.get(pick) : null;
                const c = sp ? costOf(ctx, sp) : null;
                go.disabled = !sp;
                go.textContent = sp && c ? `Переписать «${sp.n}»: ${free ? 'без золота' : `${c.gp} зм`}, ${hours(c.h)}` : 'Сначала выберите заклинание';
            };
            const freeB = btn('cond-b gr-rule', () => {
                free = !free;
                freeB.classList.toggle('is-on', free);
                freeB.setAttribute('aria-pressed', String(free));
                label();
            });
            freeB.setAttribute('aria-pressed', 'false');
            freeB.append(el('b', '', 'Мастер дал без золота'), el('span', '', 'награда, подарок наставника'));
            box.append(optionList(list.map((s) => {
                const c = costOf(ctx, s);
                return { id: s.id, n: s.n, ok: true, why: `${s.lvl} круг · ${c.gp} зм · ${hours(c.h)}${c.half ? ' (Знаток школы)' : ''}` };
            }), [], (id) => {
                pick = id;
                label();
                return [id];
            }), freeB, note, go);
            label();
        },
    });
}
function resultSheet(ctx, sp, ev, scroll, back) {
    ctx.drawer.show({
        title: (ev === null || ev === void 0 ? void 0 : ev.ok) ? 'Переписано' : 'Не вышло', sub: (sp === null || sp === void 0 ? void 0 : sp.n) || '',
        body: (box) => {
            if (ev === null || ev === void 0 ? void 0 : ev.ok)
                say(box, `«${sp.n}» теперь в книге. Его можно подготовить после долгого отдыха${sp.ritual ? ' или наложить ритуалом' : ''}.`);
            else
                say(box, `Проверка Магии не прошла: записи свитка не поддались. ${scroll ? 'Свиток истрачен' : ''}${(ev === null || ev === void 0 ? void 0 : ev.gp) ? `, ${ev.gp} зм ушли на попытку.` : '.'}`);
            if (back) {
                const b = btn('go go-2', back);
                b.textContent = 'К книге';
                box.append(b);
            }
        },
    });
}
