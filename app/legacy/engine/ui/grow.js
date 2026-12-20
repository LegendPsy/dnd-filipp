// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/grow.js
import { ABILITY_NAMES, OPTIONAL, HOUSE_RULES } from '../format/dict.js';
import { leveler } from '../create/levelup.js';
import { featureText, pickText } from '../../texts/ru/describe.js';
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { signed } from './words.js';
import { descLink } from './desc.js';
const cache = new WeakMap();
function lvOf(rules) {
    let L = cache.get(rules);
    if (!L)
        cache.set(rules, (L = leveler(rules)));
    return L;
}
const RULES = ([
    { kind: 'opt', k: 'feats', n: 'Черты вместо увеличения характеристик' },
    { kind: 'opt', k: 'multi', n: 'Мультикласс: второй класс' },
    { kind: 'rule', k: 'hp_avg', n: 'Хиты при новом уровне только средние' },
    { kind: 'rule', k: 'insp_any', n: 'Вдохновение: переброс одного любого кубика' },
    { kind: 'opt', k: 'tce', n: 'Необязательные умения классов' },
]);
export function growSheet(ctx, note) {
    const s = ctx.sheet;
    const hero = ctx.hero;
    const lv = hero.build.lv;
    ctx.drawer.show({
        title: 'Уровень', sub: `${s.lvl} уровень`,
        body: (box) => {
            var _a, _b, _c, _d, _e, _f;
            if (note)
                box.append(el('p', 'gr-note', note));
            const list = el('div', 'gr-classes');
            for (const [cls, k] of Object.entries(s.levels || {})) {
                const c = ctx.rules.classes.get(cls);
                const sub = ctx.rules.subclasses.get((_a = s.subs) === null || _a === void 0 ? void 0 : _a[cls]);
                const row = el('div', 'gr-class');
                row.append(descLink(ctx, (c === null || c === void 0 ? void 0 : c.n) || cls, 'cls:' + cls), el('span', '', [`${k} уровень`, sub === null || sub === void 0 ? void 0 : sub.n].filter(Boolean).join(' · ')));
                list.append(row);
            }
            box.append(list);
            say(box, 'Новый уровень даёт мастер. Хиты, умения, ячейки и бонус мастерства лист посчитает сам; выбрать нужно только то, что решаете вы.');
            const up = btn('go', () => levelFlow(ctx));
            up.textContent = s.lvl >= 20 ? 'Уровень 20: дальше расти некуда' : `Взять ${s.lvl + 1} уровень`;
            up.disabled = s.lvl >= 20;
            box.append(up);
            if (lv.length > 1) {
                const last = lv[lv.length - 1];
                const down = btn('go go-2', () => {
                    if (!armed) {
                        armed = true;
                        down.classList.add('is-armed');
                        down.textContent = 'Нажмите ещё раз: последний уровень уйдёт со всеми его выборами';
                        return;
                    }
                    const r = ctx.play({ t: 'level.down' });
                    if (r.no)
                        return growSheet(ctx, r.no.n);
                    ctx.redraw();
                    growSheet(ctx, `${s.lvl} уровень отменён.`);
                });
                let armed = false;
                down.dataset.stay = '';
                down.textContent = `Отменить ${s.lvl} уровень (${((_b = ctx.rules.classes.get(last.cls)) === null || _b === void 0 ? void 0 : _b.n) || last.cls})`;
                box.append(down);
            }
            box.append(el('h3', 'gr-h', 'Правила мастера'));
            const rules = el('div', 'gr-rules');
            for (const r of RULES) {
                const on = r.kind === 'opt' ? ((_d = (_c = hero.house) === null || _c === void 0 ? void 0 : _c.opt) === null || _d === void 0 ? void 0 : _d[r.k]) === true : ((_f = (_e = hero.house) === null || _e === void 0 ? void 0 : _e.rules) === null || _f === void 0 ? void 0 : _f[r.k]) === true;
                const b = btn('cond-b gr-rule', () => {
                    const res = ctx.play({ t: 'house.set', [r.kind === 'opt' ? 'opt' : 'rule']: r.k, on: !on });
                    if (res.no)
                        return growSheet(ctx, res.no.n);
                    ctx.redraw();
                    growSheet(ctx);
                });
                if (on)
                    b.classList.add('is-on');
                b.setAttribute('aria-pressed', String(on));
                b.append(el('b', '', r.n), el('span', '', on ? 'включено' : 'выключено'));
                b.title = r.kind === 'opt' ? OPTIONAL[r.k] : HOUSE_RULES[r.k];
                rules.append(b);
            }
            box.append(rules);
        },
    });
}
function levelFlow(ctx) {
    const L = lvOf(ctx.rules);
    const hero = ctx.hero;
    const opts = L.classes(hero);
    const open = opts.filter((o) => o.ok);
    if (open.length === 1)
        return draftSheet(ctx, L.start(hero, open[0].id));
    ctx.drawer.show({
        title: `${ctx.sheet.lvl + 1} уровень`, sub: 'в каком классе',
        body: (box) => {
            say(box, 'Уровень можно взять в своём классе или, если мастер разрешил мультикласс, начать второй.');
            const list = el('div', 'gr-list');
            for (const o of opts) {
                const b = btn('cond-b gr-opt', () => draftSheet(ctx, L.start(hero, o.id)));
                b.disabled = !o.ok;
                b.append(el('b', '', o.n), el('span', '', o.ok ? `${o.v} уровень класса` : o.why || ''));
                list.append(b);
            }
            box.append(list);
        },
    });
}
function draftSheet(ctx, dr) {
    const L = lvOf(ctx.rules);
    const hero = ctx.hero;
    const qs = L.questions(hero, dr);
    const g = L.gains(hero, dr);
    const cls = ctx.rules.classes.get(dr.cls);
    ctx.drawer.show({
        title: `${g.lvl} уровень`, sub: `${(cls === null || cls === void 0 ? void 0 : cls.n) || dr.cls}, ${g.k} уровень класса`,
        body: (box) => {
            var _a;
            const news = el('div', 'gr-news');
            const facts = [`Хиты: ${g.hp.from} → ${g.hp.sure ? g.hp.to : '?'}`];
            if (g.pb.to !== g.pb.from)
                facts.push(`Бонус мастерства: ${signed(g.pb.from)} → ${signed(g.pb.to)}`);
            const slotsLine = slotsDiff(g.slots.from, g.slots.to);
            if (slotsLine)
                facts.push(slotsLine);
            for (const f of facts)
                news.append(el('div', 'gr-fact', f));
            for (const f of g.feats) {
                const b = btn('cond-b gr-feat', () => featSheet(ctx, f));
                b.append(el('b', '', f.n), el('span', '', ((_a = featureText(f)) === null || _a === void 0 ? void 0 : _a.s) || ''));
                news.append(b);
            }
            box.append(news);
            const list = el('div', 'gr-qs');
            for (const q of qs)
                list.append(qCard(ctx, dr, q));
            box.append(list);
            const fin = L.finish(hero, dr);
            const left = qs.filter((q) => q.need && !q.done);
            if (left.length)
                box.append(el('p', 'gr-todo', `${left[0].title}: ${left[0].todo || 'выберите ответ.'}`));
            else if (fin.problems.length)
                box.append(el('p', 'gr-todo', fin.problems[0]));
            const go = btn('go', () => {
                const r = ctx.play({ t: 'level.up', entry: fin.entry });
                if (r.no)
                    return draftSheet(ctx, dr);
                ctx.redraw();
                growSheet(ctx, `${g.lvl} уровень взят. Хиты ${g.hp.from} → ${ctx.sheet.hp.max}.`);
            });
            go.textContent = `Взять ${g.lvl} уровень`;
            go.disabled = left.length > 0 || fin.problems.length > 0;
            box.append(go);
        },
    });
}
function slotsDiff(a, b) {
    const parts = [];
    for (let i = 0; i < b.length; i++)
        if ((b[i] || 0) !== (a[i] || 0))
            parts.push(`${i + 1} круг: ${a[i] || 0} → ${b[i]}`);
    return parts.length ? `Ячейки: ${parts.join(', ')}` : '';
}
function featSheet(ctx, f) {
    ctx.drawer.push({
        title: f.n,
        body: (box) => {
            const t = featureText(f);
            if (t)
                sayMarked(box, t.f || t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
        },
    });
}
function qCard(ctx, dr, q) {
    const L = lvOf(ctx.rules);
    const card = el('div', 'gr-q');
    card.dataset.q = q.id;
    if (q.need && !q.done)
        card.classList.add('is-todo');
    card.append(el('h3', 'gr-h', q.kind === 'swap' ? `Можно заменить: ${q.title}` : q.title));
    if (q.kind === 'hp') {
        const row = el('div', 'gr-two');
        const avg = q.options[0];
        const a = btn('cond-b gr-opt', () => draftSheet(ctx, L.answer(ctx.hero, dr, 'hp', 'avg')));
        a.append(el('b', '', avg.n), el('span', '', 'Половина кости + 1'));
        if (dr.hp === 'avg')
            a.classList.add('is-on');
        const r = btn('cond-b gr-opt', () => {
            const t = dr.roll ? L.answer(ctx.hero, dr, 'hp', 'roll') : L.rollHp(ctx.hero, dr);
            draftSheet(ctx, t);
        });
        const ro = q.options[1];
        r.disabled = !ro.ok;
        r.append(el('b', '', ro.n), el('span', '', ro.ok ? (dr.roll ? 'Бросок один: переиграть нельзя' : 'Один бросок, переиграть нельзя') : ro.why));
        if (typeof dr.hp === 'number')
            r.classList.add('is-on');
        row.append(a, r);
        card.append(row);
        return card;
    }
    const b = btn('cond-b gr-pick', () => pickSheet(ctx, dr, q));
    b.append(el('b', '', answerText(ctx, q) || (q.kind === 'swap' ? 'Не менять' : 'Выбрать')), el('span', '', q.need && !q.done ? q.todo || 'Выберите ответ.' : 'Изменить ›'));
    card.append(b);
    return card;
}
function answerText(ctx, q) {
    var _a;
    const v = q.value;
    if (v === null || v === undefined)
        return '';
    const name = (id) => { var _a, _b, _c; return ((_a = q.options.find((o) => o.id === id)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = q.from) === null || _b === void 0 ? void 0 : _b.find((o) => o.id === id)) === null || _c === void 0 ? void 0 : _c.n) || id; };
    if (q.kind === 'asi') {
        if (v.feat)
            return `Черта: ${((_a = ctx.rules.feats.get(v.feat)) === null || _a === void 0 ? void 0 : _a.n) || v.feat}`;
        return Object.entries(v.ab || {}).map(([a, n]) => `${ABILITY_NAMES[a]} ${signed((n))}`).join(', ');
    }
    if (q.kind === 'plus')
        return Object.keys(v).map((a) => `${ABILITY_NAMES[a]} +1`).join(', ');
    if (q.kind === 'swap')
        return v.out && v.in ? `${name(v.out)} → ${name(v.in)}` : v.out ? `${name(v.out)} → ?` : '';
    return (Array.isArray(v) ? v : [v]).map(name).join(', ');
}
function pickSheet(ctx, dr, q) {
    const L = lvOf(ctx.rules);
    const hero = ctx.hero;
    if (q.kind === 'asi')
        return asiSheet(ctx, dr, q);
    if (q.kind === 'plus')
        return plusSheet(ctx, dr, q);
    if (q.kind === 'swap')
        return swapSheet(ctx, dr, q);
    let chosen = q.value === undefined || q.value === null ? [] : Array.isArray(q.value) ? [...q.value] : [q.value];
    ctx.drawer.push({
        title: q.title, sub: q.n > 1 ? `выберите ${q.n}` : 'выберите один',
        body: (box) => {
            const back = btn('go go-2', () => draftSheet(ctx, L.answer(hero, dr, q.id, q.n === 1 ? chosen[0] : chosen)));
            back.textContent = q.n > 1 ? 'Готово' : 'Назад к уровню';
            const list = optionList(q.options, chosen, (id) => {
                if (q.n === 1) {
                    chosen = [id];
                    return draftSheet(ctx, L.answer(hero, dr, q.id, id));
                }
                if (chosen.includes(id))
                    chosen = chosen.filter((x) => x !== id);
                else if (chosen.length < q.n)
                    chosen = [...chosen, id];
                return chosen;
            }, q.id);
            const can = q.options.filter((o) => o.ok).length;
            if (can < q.n) {
                const lv = (q.ofBook || []).join(' и ');
                const say = q.ofBook
                    ? `Здесь выбирают из заклинаний${lv ? ` ${lv} круга` : ''}, записанных в вашу книгу заклинаний. Сейчас таких в книге ${can}, а нужно ${q.n}. Вернитесь к уровню и впишите их в ответе «Книга заклинаний», потом откройте этот выбор снова.`
                    : `Подходящих вариантов ${can}, а нужно ${q.n}. Вернитесь к уровню и поменяйте другие ответы или спросите мастера.`;
                const note = el('p', 'fix', say);
                note.dataset.why = 'no-options';
                box.append(note);
            }
            box.append(list, back);
        },
    });
}
export function optionList(options, chosen, onTap, choiceId = '') {
    var _a;
    const wrap = el('div', 'gr-pickbox');
    let find = null;
    if (options.length >= 14) {
        find = (el('input', 'gr-find'));
        find.type = 'search';
        find.placeholder = 'Найти по названию';
        find.setAttribute('aria-label', 'Найти по названию');
        wrap.append(find);
    }
    const list = el('div', 'gr-list');
    const rows = [];
    for (const o of options) {
        const b = btn('cond-b gr-opt', () => {
            const r = onTap(o.id);
            if (Array.isArray(r))
                for (const x of rows)
                    x.b.classList.toggle('is-on', r.includes(x.o.id));
        });
        b.disabled = !o.ok;
        if (chosen.includes(o.id))
            b.classList.add('is-on');
        const sub = o.lvl !== undefined ? (o.lvl ? `${o.lvl} круг` : 'заговор') : o.why || ((_a = pickText(choiceId, o)) === null || _a === void 0 ? void 0 : _a.s) || '';
        b.append(el('b', '', o.n), el('span', '', o.ok ? sub : o.why || sub));
        rows.push({ b, o });
        list.append(b);
    }
    wrap.append(list);
    if (find) {
        const f = find;
        f.addEventListener('input', () => {
            const t = f.value.trim().toLowerCase();
            for (const x of rows)
                x.b.hidden = !!t && !String(x.o.n).toLowerCase().includes(t);
        });
    }
    return wrap;
}
function asiSheet(ctx, dr, q) {
    var _a;
    const L = lvOf(ctx.rules);
    const hero = ctx.hero;
    let ab = ((_a = q.value) === null || _a === void 0 ? void 0 : _a.ab) ? { ...q.value.ab } : {};
    ctx.drawer.push({
        title: q.title, sub: '+2 одной или по +1 двум',
        body: (box) => {
            var _a;
            say(box, 'Нажмите на характеристику: +1, ещё раз +2, ещё раз сброс. Выше 20 подняться нельзя.');
            const list = el('div', 'gr-list');
            const draw = () => {
                list.replaceChildren();
                const sum = Object.values(ab).reduce((s, x) => s + x, 0);
                for (const o of q.options) {
                    const add = ab[o.id] || 0;
                    const b = btn('cond-b gr-opt gr-ab', () => {
                        const next = add === 0 ? 1 : add === 1 && o.v + 2 <= q.cap[o.id] && sum - add + 2 <= 2 ? 2 : 0;
                        if (next && sum - add + next > 2)
                            return;
                        if (next)
                            ab[o.id] = next;
                        else
                            delete ab[o.id];
                        draw();
                    });
                    b.disabled = !o.ok && !add;
                    if (add)
                        b.classList.add('is-on');
                    b.append(el('b', '', `${o.n} ${o.v}${add ? ` → ${o.v + add}` : ''}`), el('span', '', add ? `+${add}` : o.ok ? '' : o.why));
                    list.append(b);
                }
            };
            draw();
            box.append(list);
            const done = btn('go', () => draftSheet(ctx, L.answer(hero, dr, q.id, Object.keys(ab).length ? { ab } : null)));
            done.textContent = 'Готово';
            box.append(done);
            if (q.feats.length) {
                box.append(el('h3', 'gr-h', 'Или черта'));
                box.append(optionList(q.feats, ((_a = q.value) === null || _a === void 0 ? void 0 : _a.feat) ? [q.value.feat] : [], (id) => draftSheet(ctx, L.answer(hero, dr, q.id, { feat: id })), 'feat'));
            }
        },
    });
}
function plusSheet(ctx, dr, q) {
    const L = lvOf(ctx.rules);
    let picked = q.value ? Object.keys(q.value) : [];
    ctx.drawer.push({
        title: q.title, sub: q.n > 1 ? `+1 к ${q.n}` : '+1 к одной',
        body: (box) => {
            const list = optionList(q.options.map((o) => ({ ...o, why: `сейчас ${o.v}` })), picked, (id) => {
                if (q.n === 1)
                    return draftSheet(ctx, L.answer(ctx.hero, dr, q.id, { [id]: 1 }));
                picked = picked.includes(id) ? picked.filter((x) => x !== id) : picked.length < q.n ? [...picked, id] : picked;
                return picked;
            });
            const done = btn('go', () => draftSheet(ctx, L.answer(ctx.hero, dr, q.id, Object.fromEntries(picked.map((a) => [a, 1])))));
            done.textContent = 'Готово';
            box.append(list, done);
        },
    });
}
function swapSheet(ctx, dr, q) {
    var _a;
    const L = lvOf(ctx.rules);
    const hero = ctx.hero;
    const out = (_a = q.value) === null || _a === void 0 ? void 0 : _a.out;
    ctx.drawer.push({
        title: `Заменить: ${q.title}`, sub: out ? 'на что заменить' : 'что убрать',
        body: (box) => {
            var _a;
            say(box, out ? 'Выберите новое вместо убранного.' : 'На новом уровне можно заменить одно из выбранного раньше. Это необязательно.');
            if (!out) {
                box.append(optionList(q.from, [], (id) => draftSheet(ctx, L.answer(hero, dr, q.id, { out: id }))));
            }
            else {
                box.append(optionList(q.options, ((_a = q.value) === null || _a === void 0 ? void 0 : _a.in) ? [q.value.in] : [], (id) => draftSheet(ctx, L.answer(hero, dr, q.id, { out, in: id }))));
            }
            const no = btn('go go-2', () => draftSheet(ctx, L.answer(hero, dr, q.id, null)));
            no.textContent = 'Не менять';
            box.append(no);
        },
    });
}
