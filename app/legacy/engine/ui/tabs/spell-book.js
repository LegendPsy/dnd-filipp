// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/spell-book.js
import { bookRule } from '../../core/book.js';
import { fromTo } from '../nums.js';
import { findBox } from '../fields.js';
import { pickRow } from '../rows.js';
import { bookSheet } from '../magic.js';
import { prepSheet } from '../prep.js';
import { setPicked } from '../picks.js';
import { roman } from '../words.js';
import { copyable, costOf, hasQuill } from '../book.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { openPinned } from './fight.js';
import { el, btn, useBtn, softBtn, svg, p, note, foot, head, win, go, row, rows, pips, acts, actOf, lvlOf, relabel } from './own-kit.js';
const PAGE_H = 322;
const THICK = 12;
const AWAKE = ['manifest-mind', 'awakened-ritual', 'wizardly-quill', 'master-scrivener', 'one-with-the-word'];
const TOME = 'book-of-ancient-secrets';
export function booksOf(ctx) {
    const s = ctx.sheet;
    return s.body && !s.shows.spells ? [] : Object.keys(s.book || {});
}
const ruleOf = (ctx, cls) => bookRule(ctx.sheet, ctx.rules, ctx.hero, cls);
const isMain = (ctx, cls) => { var _a; return !((_a = ctx.sheet.tomes) === null || _a === void 0 ? void 0 : _a[cls]); };
export const bookWords = (ctx, cls) => { var _a; return ({ n: isMain(ctx, cls) ? 'Книга заклинаний' : cls === 'ritual-caster' ? 'Книга ритуалов' : ((_a = ctx.rules.options.get(TOME)) === null || _a === void 0 ? void 0 : _a.n) || 'Книга ритуалов' }); };
export const bookPic = () => svg('ow-ic', '0 0 24 24', '<path d="M12 6C9 4 6 3.5 2.5 4v14.5C6 18 9 18.5 12 20.5 15 18.5 18 18 21.5 18.5V4C18 3.5 15 4 12 6z"/><path d="M12 6v14.5M5 8c1.7 0 3 .3 4.5 1M5 11.5c1.7 0 3 .3 4.5 1M19 8c-1.7 0-3 .3-4.5 1M19 11.5c-1.7 0-3 .3-4.5 1"/>');
function circles(max, tap) {
    const t = el('div', 'bk-tabs');
    const bs = Array.from({ length: max }, (_x, i) => {
        const b = btn('bk-tab', () => tap(i + 1));
        b.textContent = roman(i + 1);
        b.setAttribute('aria-label', `${i + 1} круг`);
        return b;
    });
    t.dataset.stay = '';
    t.append(...bs);
    return { el: t, mark: (lvl) => bs.forEach((b, i) => { b.classList.toggle('is-on', i + 1 === lvl); b.setAttribute('aria-pressed', String(i + 1 === lvl)); }) };
}
export function spellBook(ctx, cls = booksOf(ctx)[0]) {
    var _a, _b, _c, _d, _e;
    var _f, _g;
    const main = isMain(ctx, cls), title = bookWords(ctx, cls).n;
    const recs = ctx.sheet.book[cls].map((id) => ctx.rules.spells.get(id)).filter(Boolean);
    const sc = ctx.sheet.spellcasting.find((x) => x.cls === cls);
    const max = ((_a = ruleOf(ctx, cls)) === null || _a === void 0 ? void 0 : _a.max) || 1;
    const prep = new Set(main ? (ctx.sheet.spells || []).filter((s) => s.cls === cls).map((s) => s.id) : []);
    const at = (_g = ((_f = ctx.ui).book || (_f.book = {})))[cls] || (_g[cls] = { lvl: 1, turn: 0 });
    win(ctx, title, main ? `записано ${recs.length}, подготовлено ${(_c = (_b = sc === null || sc === void 0 ? void 0 : sc.prep) === null || _b === void 0 ? void 0 : _b.have) !== null && _c !== void 0 ? _c : 0} из ${(_e = (_d = sc === null || sc === void 0 ? void 0 : sc.prep) === null || _d === void 0 ? void 0 : _d.max) !== null && _e !== void 0 ? _e : 0}` : `записано ${recs.length}, готовить не нужно`, (box, top) => {
        var _a;
        let c = at.lvl <= max ? at.lvl : 1, turn = at.lvl <= max ? at.turn : 0, q = '';
        let all = [];
        const book = el('div', 'bk'), page = el('div', 'bk-open'), nav = el('div', 'bk-nav'), left = el('div', 'bk-page is-l'), right = el('div', 'bk-page is-r');
        book.dataset.stay = '';
        page.append(left, right);
        const line = (s) => {
            const on = prep.has(s.id), b = btn('bk-ln' + (on ? ' is-on' : ''), () => { if (on)
                openPinned(ctx, { k: 'spell', id: s.id });
            else
                bookSheet(ctx, s); });
            b.dataset.spell = s.id;
            b.append(el('span', '', s.n));
            const by = [q && `${roman(s.lvl)} круг`, main && s.ritual && 'ритуал'].filter(Boolean).join(', ');
            if (by)
                b.append(el('small', '', by));
            return b;
        };
        const cut = (list, side) => {
            if (!list.length)
                return [];
            const probe = el('div', `bk-page is-${side} is-probe`), ls = list.map(line);
            probe.style.width = `${page.clientWidth / 2}px`;
            probe.append(...ls);
            page.append(probe);
            const hs = ls.map((x) => x.offsetHeight);
            probe.remove();
            const out = [[]];
            let h = 0;
            list.forEach((s, k) => {
                if (h + hs[k] > PAGE_H && out[out.length - 1].length) {
                    out.push([]);
                    h = 0;
                }
                out[out.length - 1].push(s);
                h += hs[k];
            });
            return out;
        };
        const span = (l) => { const x = l[0].n[0], y = l[l.length - 1].n[0]; return x === y ? x : `${x} – ${y}`; };
        const spreads = (of) => {
            const rest = of.filter((s) => !prep.has(s.id)), pz = cut(rest, 'r'), none = q ? 'таких нет' : '';
            const next = () => { const l = pz.shift(); return l ? { h: span(l), list: l } : { h: '', list: [] }; };
            if (!main) {
                const out = [{ l: { h: 'Ритуалы', list: pz.shift() || [], none: none || 'в этом круге ни одного' }, r: next() }];
                while (pz.length)
                    out.push({ l: next(), r: next() });
                return out;
            }
            const pa = cut(of.filter((s) => prep.has(s.id)), 'l');
            const out = [{
                    l: { h: 'Подготовлены', list: pa.shift() || [], none: none || 'в этом круге ни одного' },
                    r: { h: 'Только в книге', list: pz.shift() || [], none: none || (of.length ? 'всё подготовлено' : 'страница пустая') },
                }];
            while (pa.length || pz.length) {
                const l = pa.shift();
                out.push({ l: l ? { h: 'Подготовлены', list: l } : next(), r: next() });
            }
            return out;
        };
        const found = (lvl = c) => recs.filter((s) => (q ? s.n.toLowerCase().includes(q) : s.lvl === lvl)).sort((a, b) => a.n.localeCompare(b.n, 'ru'));
        const fill = (box1, x) => box1.replaceChildren(...(x.h ? [el('h4', '', x.h)] : []), ...(x.list.length ? x.list.map(line) : x.none ? [el('p', 'bk-no', x.none)] : []));
        const show = () => {
            const of = found();
            all = spreads(of);
            turn = Math.max(0, Math.min(turn, all.length - 1));
            if (!q)
                Object.assign(at, { lvl: c, turn });
            fill(left, all[turn].l);
            fill(right, all[turn].r);
            tabs.mark(q ? null : c);
            where.textContent = q ? `нашлось ${of.length}` : all.length > 1 ? `разворот ${turn + 1} из ${all.length}` : `${roman(c)} круг`;
            back.disabled = turn === 0 && (!!q || c === 1);
            fwd.disabled = turn === all.length - 1 && (!!q || c === max);
        };
        const flip = (d) => {
            if (turn + d >= 0 && turn + d < all.length)
                turn += d;
            else if (!q && c + d >= 1 && c + d <= max) {
                c += d;
                turn = d > 0 ? 0 : Infinity;
            }
            else
                return;
            show();
        };
        const arrow = (say, d) => { const b = btn('bk-turn', () => flip(d)); b.setAttribute('aria-label', say); return b; };
        const back = arrow('Листать назад', -1), fwd = arrow('Листать вперёд', 1), where = el('span', '');
        where.setAttribute('aria-live', 'polite');
        nav.append(back, where, fwd);
        let from = null;
        page.addEventListener('touchstart', (e) => { from = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
        page.addEventListener('touchend', (e) => {
            if (!from)
                return;
            const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
            from = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
                flip(dx < 0 ? 1 : -1);
        }, { passive: true });
        const circle = Array.from({ length: max }, (_x, k) => k + 1), thick = circle.some((n) => found(n).length > THICK);
        const find = thick ? findBox('Найти в книге', (t) => { q = t.trim().toLowerCase(); turn = 0; show(); }) : null;
        const tabs = circles(max, (lvl) => { c = lvl; turn = 0; q = ''; if (find)
            find.inp.value = ''; show(); });
        book.append(tabs.el, page);
        if (find)
            box.append(find.el);
        box.append(book);
        const start = () => {
            if (thick || circle.some((n) => spreads(found(n)).length > 1)) {
                book.classList.add('is-thick');
                book.append(nav);
            }
            if (at.to)
                turn = Math.max(0, spreads(found()).findIndex((x) => [...x.l.list, ...x.r.list].some((s) => s.id === at.to)));
            delete at.to;
            show();
        };
        if (page.isConnected && page.clientWidth)
            start();
        else
            requestAnimationFrame(start);
        if (!main) {
            top.append(useBtn(() => copyPage(ctx, cls, c), { label: 'Переписать новое' }), foot('Наложить можно только ритуалом: это на 10 минут дольше, зато без ячейки. Переписать найденный ритуал стоит 50 золотых и 2 часа за каждый круг.'));
            return;
        }
        const deeds = AWAKE.filter((x) => actOf(ctx, x)), mc = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a['manifest-mind-cast'];
        if (deeds.length)
            box.append(head('Пробуждённая книга'), acts(ctx, 'own.book', deeds));
        if (mc)
            box.append(row('Колдовать с места разума', pips('manifest-mind-cast', mc), `Осталось ${mc.left} из ${mc.max}. Отмечают в окне самого заклинания, когда разум книги рядом.`));
        top.append(useBtn(() => copyPage(ctx, cls, c), { label: 'Переписать новое' }), softBtn('Подготовить другие', () => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) ? prepSheet(ctx, { cls, done: () => spellBook(ctx, cls) }) : prepLater(ctx)); }), foot(hasQuill(ctx) ? 'Волшебным пером: 50 золотых и 2 минуты за каждый круг.' : 'Переписать стоит 50 золотых и 2 часа за каждый круг.'));
    });
}
function prepLater(ctx) {
    win(ctx, 'Подготовить другие', '', (box, top) => {
        box.append(p('Набор на день меняют после долгого отдыха. Книга никуда не денется: вернитесь к ней утром.'));
        top.append(useBtn(() => ctx.drawer.back(), { label: 'Вернуться к книге' }));
    });
}
function copyPage(ctx, cls, lvl) {
    var _a, _b, _c, _d;
    const can = copyable(ctx, cls), gold = (_c = (_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b.gp) !== null && _c !== void 0 ? _c : 0;
    const max = ((_d = ruleOf(ctx, cls)) === null || _d === void 0 ? void 0 : _d.max) || 1;
    win(ctx, 'Переписать в книгу', `у вас ${gold} золотых`, (box, top, out) => {
        let pick = null;
        let c = lvl, q = '', free = false;
        const list = el('div', 'bk-copy'), pay = el('div');
        const b = useBtn(() => {
            if (!pick) {
                out.textContent = 'Сначала отметьте заклинание.';
                return;
            }
            go(ctx, out, { t: 'book.copy', spell: pick.id, cls, ...(free ? { free: true } : {}) }, { why: 'запись видна на развороте книги, переписывают подряд', stay: () => {
                    ctx.ui.book[cls] = { lvl: pick.lvl, turn: 0, to: pick.id };
                    ctx.drawer.back();
                    spellBook(ctx, cls);
                } });
        });
        const gift = pickRow('Мастер дал без золота', 'награда, подарок наставника', () => { free = !free; draw(); });
        const price = () => {
            pay.replaceChildren();
            b.disabled = false;
            if (!pick) {
                relabel(b, 'Выберите заклинание');
                return;
            }
            const k = costOf(ctx, pick, cls), poor = !free && gold < k.gp, m = fromTo({ n: '', sign: el('i', 'ow-coin'), kind: 'pool' });
            m.set('Золотые', gold, free ? gold : Math.max(0, gold - k.gp), gold);
            setPicked(gift, free);
            pay.append(gift, m.el);
            relabel(b, poor ? `Не хватает ${k.gp - gold} зм` : `Переписать: ${free ? 'без золота' : `${k.gp} зм`}, ${k.time}`);
            b.disabled = poor;
        };
        const draw = () => {
            const f = can.filter((s) => (q ? s.n.toLowerCase().includes(q) : s.lvl === c));
            list.replaceChildren(rows(f.map((s) => {
                var _a;
                const x = row(s.n, `${costOf(ctx, s, cls).gp} зм`, ((_a = (spellTexts)[s.id]) === null || _a === void 0 ? void 0 : _a.s) || '', () => { pick = pick === s ? null : s; draw(); }, pick === s ? 'is-on' : '');
                x.dataset.spell = s.id;
                x.setAttribute('aria-pressed', String(pick === s));
                return x;
            })));
            if (!f.length)
                list.append(note(q ? 'Такого нет или оно уже в книге.' : 'Этот круг переписан весь.'));
            tabs.mark(q ? null : c);
            price();
        };
        const find = findBox('Найти по названию', (t) => { q = t.trim().toLowerCase(); draw(); });
        const tabs = circles(max, (n) => { c = n; q = ''; find.inp.value = ''; draw(); });
        box.append(p('Нужна чужая книга, где это заклинание записано. Отметьте, что нашли. Со свитка переписывают в его окне, в «Предметах»: там нужна проверка Магии, и свиток пропадёт.'), find.el, tabs.el, list);
        top.append(pay, b);
        draw();
    });
}
export function bookOnItem(ctx, box) {
    const cls = booksOf(ctx).find((x) => isMain(ctx, x));
    if (cls)
        box.append(softBtn('Открыть книгу', () => spellBook(ctx, cls), 'ps-ret'));
}
