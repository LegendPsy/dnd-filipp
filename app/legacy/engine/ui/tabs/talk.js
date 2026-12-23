// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/talk.js
import { el, btn } from './parts.js';
export const ALIGN_WHY = ({
    lg: 'Держит слово, чтит закон и помогает тем, кто в беде.',
    ng: 'Делает добро, как умеет, без оглядки на правила.',
    cg: 'Делает добро по совести, а приказы и законы ему не указ.',
    ln: 'Порядок, традиция и данное слово важнее чувств.',
    n: 'Сторонится крайностей и поступает по обстоятельствам.',
    cn: 'Своя свобода дороже всего; поступает, как подскажет настроение.',
    le: 'Берёт своё, но по правилам и через иерархию.',
    ne: 'Делает что угодно ради выгоды, без жалости и без правил.',
    ce: 'Действует по прихоти, жестоко и не думая о других.',
});
export const OLD_CAT = 'Заметки';
const OLD_N = 'Прежние заметки';
export function noteGroups(hero) {
    var _a, _b, _c;
    const by = new Map();
    for (const x of ((_a = hero.who) === null || _a === void 0 ? void 0 : _a.notes) || []) {
        if (!by.has(x.cat))
            by.set(x.cat, []);
        (by.get(x.cat)).push(x);
    }
    const old = (_c = (_b = hero.who) === null || _b === void 0 ? void 0 : _b.about) === null || _c === void 0 ? void 0 : _c.notes;
    if (old) {
        if (!by.has(OLD_CAT))
            by.set(OLD_CAT, []);
        (by.get(OLD_CAT)).unshift({ id: '', cat: OLD_CAT, n: OLD_N, t: old, old: true });
    }
    return [...by].map(([cat, list]) => ({ cat, list }));
}
function plain(box, text) {
    const p = el('p', 'drawer-text rp-note-t', text);
    box.append(p);
}
export function noteView(ctx, x, onEdit = () => noteEdit(ctx, x, x.cat, true)) {
    ctx.drawer.show({
        title: x.n, sub: x.cat,
        body: (box) => {
            if (x.t)
                plain(box, x.t);
            else
                box.append(el('p', 'drawer-text rp-note-t is-empty', 'Текст пока не вписан.'));
            if (x.old)
                box.append(el('p', 'drawer-foot', 'Это ваши заметки из прежнего поля. Нажмите «Изменить», чтобы дать им своё название и категорию.'));
            const row = el('div', 'rp-acts');
            const edit = btn('go', onEdit);
            edit.textContent = 'Изменить';
            const out = el('p', 'drawer-foot');
            const del = btn('go rp-del', () => {
                if (!del.classList.contains('is-ask')) {
                    del.classList.add('is-ask');
                    del.textContent = 'Точно удалить';
                    out.textContent = 'Нажмите ещё раз, чтобы удалить запись. Передумали — просто закройте.';
                    return;
                }
                const r = x.old ? ctx.play({ t: 'who.about', k: 'notes', v: '' }) : ctx.play({ t: 'note.del', id: x.id });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.drawer.hide();
                ctx.redraw();
            });
            del.textContent = 'Удалить';
            row.append(edit, del);
            box.append(row, out);
        },
    });
}
function noteEdit(ctx, x, cat, over = false) {
    const spec = {
        title: x && !x.old ? 'Изменить запись' : 'Новая запись', sub: 'категория, название, текст',
        body: (box) => {
            var _a;
            const cats = [...new Set([...(((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.notes) || []).map((y) => y.cat), ...(cat ? [cat] : [])])];
            const form = el('div', 'tk-form rp-form');
            const lc = el('label', 'tk-field');
            lc.append(el('span', 'tk-field-n', 'Категория'));
            const chips = el('div', 'ft-types rp-cat-chips');
            const ci = (el('input', 'tk-ta rp-in'));
            ci.name = 'cat';
            ci.maxLength = 40;
            ci.placeholder = cats.length ? 'или новая: например, Места' : 'например: Люди, Места, Обещания';
            ci.value = cat;
            const mark = () => chips.querySelectorAll('.ft-chip').forEach((c) => {
                const on = (c).dataset.cat === ci.value.trim();
                c.classList.toggle('is-on', on);
                c.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            for (const c of cats) {
                const b = btn('ft-chip', () => { ci.value = c; mark(); });
                b.dataset.cat = c;
                b.textContent = c;
                chips.append(b);
            }
            ci.addEventListener('input', mark);
            mark();
            if (cats.length)
                lc.append(chips);
            lc.append(ci);
            const ln = el('label', 'tk-field');
            ln.append(el('span', 'tk-field-n', 'Название'));
            const ni = (el('input', 'tk-ta rp-in'));
            ni.name = 'n';
            ni.maxLength = 80;
            ni.placeholder = 'Трактирщик Орм';
            ni.value = (x === null || x === void 0 ? void 0 : x.old) ? '' : (x === null || x === void 0 ? void 0 : x.n) || '';
            ln.append(ni);
            const lt = el('label', 'tk-field');
            lt.append(el('span', 'tk-field-n', 'Текст'));
            const ta = (el('textarea', 'tk-ta rp-notes-ta'));
            ta.name = 'text';
            ta.rows = 8;
            ta.maxLength = 3000;
            ta.placeholder = 'Что важно помнить: кто он, что обещали, что сказал мастер';
            ta.value = (x === null || x === void 0 ? void 0 : x.t) || '';
            lt.append(ta);
            form.append(lc, ln, lt);
            const out = el('p', 'drawer-foot');
            const save = btn('go', () => {
                var _a, _b, _c, _d, _e;
                const cmd = { t: 'note.set', cat: ci.value, n: ni.value, text: ta.value, ...((x === null || x === void 0 ? void 0 : x.id) ? { id: x.id } : {}), ...((x === null || x === void 0 ? void 0 : x.old) ? { old: true } : {}) };
                const r = ctx.play(cmd);
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                const id = (_d = (_c = (_b = (_a = r.events) === null || _a === void 0 ? void 0 : _a.find) === null || _b === void 0 ? void 0 : _b.call(_a, (e) => e.t === 'note.set')) === null || _c === void 0 ? void 0 : _c.id) !== null && _d !== void 0 ? _d : x === null || x === void 0 ? void 0 : x.id;
                const now = (((_e = ctx.hero.who) === null || _e === void 0 ? void 0 : _e.notes) || []).find((y) => y.id === id);
                if (over)
                    ctx.drawer.back();
                if (now)
                    noteView(ctx, now);
                else
                    ctx.drawer.hide();
            });
            save.textContent = 'Сохранить';
            box.append(form, save, out);
        },
    };
    if (over)
        ctx.drawer.push(spec);
    else
        ctx.drawer.show(spec);
}
