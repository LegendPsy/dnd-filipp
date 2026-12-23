// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/make.js
import { skinClass } from '../skin.js';
import * as D from '../../format/dict.js';
import { creator } from '../../create/create.js';
import { STEPS } from '../../create/steps.js';
import { GEN, buyCost } from '../../create/scores.js';
import { createDrawer } from '../drawer.js';
import { enablePress } from '../press.js';
import { el, btn, sayMarked } from '../tabs/parts.js';
import { signed, plural } from '../words.js';
import { shrink } from '../portrait.js';
import { raceTexts, raceFeatText } from '../../../texts/ru/races/index.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { featText } from '../../../texts/ru/features/index.js';
import { pickText, featureText } from '../../../texts/ru/describe.js';
import { classAboutTexts } from '../../../texts/ru/words.js';
import { charFeatTexts } from '../../../texts/ru/feats/index.js';
import { itemText } from '../../../texts/ru/items/index.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
const SEARCH_FROM = 14;
const CAMP_GROUP = { world: 'Миры', adv: 'Приключения' };
export const ruDice = (s) => String(s).replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const norm = (s) => String(s).toLowerCase().replace(/ё/g, 'е');
const BOOK_ORDER = Object.keys(D.BOOKS);
const bookRank = (b) => (b === 'phb' ? -1 : b && BOOK_ORDER.includes(b) ? BOOK_ORDER.indexOf(b) : 999);
const bookName = (b) => { var _a; return (b && ((_a = (D.BOOKS)[b]) === null || _a === void 0 ? void 0 : _a.n)) || ''; };
export function mountCreate(root, opts) {
    var _a, _b, _c;
    enablePress(document);
    const c = creator(opts.rules, { quick: opts.quick || {} });
    const rules = c.rules;
    let d = ((_a = opts.saved) === null || _a === void 0 ? void 0 : _a.d) && opts.saved.d.v === 1 ? opts.saved.d : c.start();
    let cur = ((_b = opts.saved) === null || _b === void 0 ? void 0 : _b.cur) || '';
    const advised = new Set(Object.keys(((_c = opts.saved) === null || _c === void 0 ? void 0 : _c.d) ? { ...d.picks0, ...d.picks1 } : {}));
    let swapA = null;
    let resetArmed = false;
    const search = {};
    const scrollAt = {};
    root.replaceChildren();
    root.classList.add('is-sheet');
    const app = el('div', 'sheet make ' + skinClass('make-diary'));
    const head = el('header', 'mk-head');
    const body = el('div', 'mk-body');
    const foot = el('footer', 'mk-foot');
    app.append(head, body, foot);
    root.append(app);
    const drawer = createDrawer(app);
    const list = () => c.questions(d).filter((q) => q.need || q.kind === 'portrait');
    const save = () => { var _a; return (_a = opts.onSave) === null || _a === void 0 ? void 0 : _a.call(opts, { d, cur }); };
    const put = (id, v) => {
        d = c.answer(d, id, v);
        advised.add(id);
        save();
        draw();
    };
    const autoAdvise = (q) => {
        if (advised.has(q.id))
            return;
        advised.add(q.id);
        const empty = q.value === undefined || q.value === null || q.value === '' || (Array.isArray(q.value) && !q.value.length);
        if (!empty || q.rec === null || q.rec === undefined)
            return;
        if (q.kind === 'gold')
            return;
        d = c.answer(d, q.id, q.rec);
    };
    const go = (id) => {
        if (cur && body.querySelector('.mk-list'))
            scrollAt[cur] = (body.querySelector('.mk-list')).scrollTop;
        cur = id;
        swapA = null;
        resetArmed = false;
        save();
        draw();
    };
    function draw() {
        let qs = list();
        if (cur !== 'done' && !qs.some((q) => q.id === cur))
            cur = (qs.find((q) => !q.done) || qs[0]).id;
        if (cur !== 'done') {
            const q0 = (qs.find((q) => q.id === cur));
            const before = JSON.stringify(d);
            autoAdvise(q0);
            if (JSON.stringify(d) !== before) {
                save();
                qs = list();
            }
        }
        const q = cur === 'done' ? null : (qs.find((x) => x.id === cur));
        const st = c.status(d);
        drawHead(qs, q, st);
        body.replaceChildren();
        body.dataset.kind = q ? q.kind : 'done';
        if (!q)
            drawDone(st);
        else
            drawQuestion(q);
        drawFoot(qs, q, st);
    }
    function drawHead(qs, q, st) {
        var _a, _b;
        head.replaceChildren();
        const steps = st.steps.filter((s) => !s.skip);
        const stepId = q ? q.step : 'done';
        const at = steps.findIndex((s) => s.id === stepId);
        const row = el('nav', 'mk-steps');
        row.setAttribute('aria-label', 'Шаги создания');
        steps.forEach((s, i) => {
            const first = qs.find((x) => x.step === s.id);
            const b = btn('mk-step', () => { if (first)
                go(first.id); });
            b.dataset.step = s.id;
            b.dataset.small = 'шаги в ряд';
            b.setAttribute('aria-label', `${i + 1}. ${s.n}`);
            if (s.done)
                b.classList.add('is-done');
            if (i === at) {
                b.classList.add('is-on');
                b.setAttribute('aria-current', 'step');
            }
            b.append(el('span', 'mk-step-i', String(i + 1)), el('span', 'mk-step-n', s.n));
            if (!first)
                b.disabled = true;
            row.append(b);
        });
        const reset = btn('mk-reset', () => {
            if (!resetArmed) {
                resetArmed = true;
                draw();
                return;
            }
            d = c.start();
            advised.clear();
            cur = '';
            resetArmed = false;
            save();
            draw();
        });
        reset.textContent = resetArmed ? 'Нажмите ещё раз: всё выбранное сотрётся' : 'Начать заново';
        reset.classList.toggle('is-armed', resetArmed);
        const top = el('div', 'mk-top');
        if (opts.onMenu) {
            const menu = btn('mk-menu', () => { var _a; save(); (_a = opts.onMenu) === null || _a === void 0 ? void 0 : _a.call(opts); });
            menu.textContent = '← В меню';
            menu.title = 'Выбор сохранится: в меню будет «Продолжить создание героя»';
            top.append(menu);
        }
        top.append(el('span', 'mk-where', q ? `Шаг ${at + 1} из ${steps.length} · ${(_a = STEPS.find((s) => s.id === q.step)) === null || _a === void 0 ? void 0 : _a.n}` : 'Всё готово'), reset);
        const title = el('h1', 'mk-q', q ? ((_b = STEPS.find((s) => s.id === q.step)) === null || _b === void 0 ? void 0 : _b.q) : 'Ваш герой');
        head.append(row, top, title);
        if (q) {
            const sub = el('div', 'mk-sub');
            sub.append(el('span', 'mk-sub-n', subTitle(q)));
            const cnt = countText(q);
            if (cnt)
                sub.append(el('span', 'mk-count', cnt));
            head.append(sub);
            if (q.about)
                head.append(el('p', 'mk-about', q.about));
        }
    }
    function subTitle(q) {
        var _a;
        if (q.kind === 'plus')
            return q.title;
        if (q.kind === 'scores')
            return ((_a = GEN[(d.gen)]) === null || _a === void 0 ? void 0 : _a.n) || q.title;
        if (q.kind === 'gear-or')
            return 'Выберите одно из двух';
        if (q.kind === 'gear-any')
            return 'Выберите вещь';
        if (q.kind === 'text')
            return 'Имя героя';
        if (q.kind === 'yesno')
            return q.title;
        return q.title;
    }
    function countText(q) {
        if (q.kind !== 'pick' || q.n < 2)
            return '';
        const have = Array.isArray(q.value) ? q.value.length : q.value ? 1 : 0;
        return `Выбрано ${have} из ${q.n}`;
    }
    function drawFoot(qs, q, st) {
        foot.replaceChildren();
        const i = q ? qs.findIndex((x) => x.id === q.id) : qs.length;
        const todo = el('div', 'mk-todo');
        if (q && q.need && !q.done)
            todo.textContent = q.todo || 'Выберите ответ.';
        const back = btn('mk-back', () => { if (i > 0)
            go(qs[i - 1].id); });
        back.textContent = 'Назад';
        back.disabled = i <= 0;
        const next = btn('mk-next', () => {
            if (!q) {
                finish();
                return;
            }
            const after = list();
            const k = after.findIndex((x) => x.id === q.id);
            const fresh = after[k];
            if (fresh && fresh.need && !fresh.done)
                return;
            go(k >= 0 && k + 1 < after.length ? after[k + 1].id : 'done');
        });
        next.textContent = q ? (q.kind === 'portrait' && !q.value ? 'Без портрета' : 'Дальше') : 'Создать героя';
        next.disabled = q ? q.need && !q.done : !st.ready;
        const row = el('div', 'mk-btns');
        row.append(back, next);
        foot.append(todo, row);
    }
    function finish() {
        const { hero, problems } = c.finish(d);
        if (problems.length || !hero) {
            draw();
            return;
        }
        opts.onDone(hero);
    }
    function drawQuestion(q) {
        if (q.kind === 'scores')
            return drawScores(q);
        if (q.kind === 'plus')
            return drawPlus(q);
        if (q.kind === 'gold')
            return drawGold(q);
        if (q.kind === 'text')
            return drawName(q);
        if (q.kind === 'portrait')
            return drawPortrait(q);
        return drawOptions(q);
    }
    function about(q, o) {
        var _a, _b, _c, _d, _e;
        if (q.kind === 'class') {
            const cls = rules.classes.get(o.id);
            const feats = (((_a = cls.levels) === null || _a === void 0 ? void 0 : _a[1]) || []).map((id) => cls.feats.find((f) => f.id === id)).filter(Boolean);
            const saves = cls.saves.map((a) => D.ABILITY_NAMES[(a)]).join(' и ');
            const t = classAboutTexts[o.id];
            return {
                s: (t === null || t === void 0 ? void 0 : t.s) || `Кость хитов к${cls.hd}, спасброски ${saves}.`, f: t === null || t === void 0 ? void 0 : t.f, book: cls.book, page: cls.page,
                parts: feats.map((f) => ({ n: f.n, ...(featureText({ id: f.id, kind: 'class', cls: o.id }) || {}) })),
            };
        }
        if (q.kind === 'sub') {
            const s = rules.subclasses.get(o.id);
            const t = featText(o.id, s === null || s === void 0 ? void 0 : s.cls) || {};
            const feats = ((s === null || s === void 0 ? void 0 : s.feats) || []).filter((f) => !f.lvl || f.lvl === 1);
            return { ...t, book: s === null || s === void 0 ? void 0 : s.book, page: s === null || s === void 0 ? void 0 : s.page, parts: feats.map((f) => ({ n: f.n, ...(featText(f.id, o.id) || {}) })) };
        }
        if (q.kind === 'race') {
            const r = rules.races.get(o.id);
            const t = raceTexts[o.id] || {};
            return { ...t, book: r === null || r === void 0 ? void 0 : r.book, page: r === null || r === void 0 ? void 0 : r.page, parts: raceParts(r, o.id) };
        }
        if (q.kind === 'race-sub') {
            const r = rules.races.get(d.race);
            const s = (_b = r === null || r === void 0 ? void 0 : r.subs) === null || _b === void 0 ? void 0 : _b.find((x) => x.id === o.id);
            const t = raceTexts[`${d.race}/${o.id}`] || {};
            return { ...t, book: (s === null || s === void 0 ? void 0 : s.book) || (r === null || r === void 0 ? void 0 : r.book), page: s === null || s === void 0 ? void 0 : s.page, parts: raceParts(s, d.race) };
        }
        if (q.kind === 'bg') {
            const g = rules.backgrounds.get(o.id);
            const t = backgroundTexts[o.id] || {};
            const parts = [];
            if ((_c = g === null || g === void 0 ? void 0 : g.skills) === null || _c === void 0 ? void 0 : _c.length)
                parts.push({ n: 'Навыки', s: g.skills.map((k) => { var _a; return ((_a = D.SKILLS[(k)]) === null || _a === void 0 ? void 0 : _a.n) || k; }).join(', ') });
            for (const f of (g === null || g === void 0 ? void 0 : g.feats) || [])
                parts.push({ n: f.n, ...(backgroundTexts[f.id] || {}) });
            return { ...t, book: g === null || g === void 0 ? void 0 : g.book, page: g === null || g === void 0 ? void 0 : g.page, parts };
        }
        if (q.kind === 'pick') {
            const sp = rules.spells.get(o.id);
            if (sp && (q).options.some((x) => x.lvl !== undefined)) {
                const t = spellTexts[o.id] || {};
                return { s: t.s, f: t.f, book: sp.book, page: sp.page };
            }
            const ft = rules.feats.get(o.id);
            if (ft) {
                const t = charFeatTexts[o.id];
                return { book: ft.book, page: ft.page, s: t === null || t === void 0 ? void 0 : t.s, f: [t === null || t === void 0 ? void 0 : t.f, ft.pre ? 'Есть требование: проверяется вместе с классом.' : ''].filter(Boolean).join('\n') || undefined };
            }
            const own = pickText(q.id, o);
            return own ? { s: own.s, f: own.f } : {};
        }
        if (q.kind === 'gear-any') {
            const t = itemText(o.id);
            return t ? { s: t.s, f: t.f } : {};
        }
        if (q.kind === 'gen')
            return { s: o.why };
        if (q.kind === 'camp')
            return { s: (_e = (_d = rules.campaigns) === null || _d === void 0 ? void 0 : _d.get(o.id)) === null || _e === void 0 ? void 0 : _e.about };
        return {};
    }
    function raceParts(r, top) {
        return ((r === null || r === void 0 ? void 0 : r.feats) || []).map((f) => ({ n: f.n, ...(raceFeatText(top, f.id) || {}) }));
    }
    function showAbout(o, a) {
        const where = [bookName(a.book), a.page ? `стр. ${a.page}` : ''].filter(Boolean).join(', ');
        drawer.show({
            title: o.n, sub: where || undefined,
            body: (box) => {
                if (a.f)
                    sayMarked(box, a.f);
                else if (a.s)
                    sayMarked(box, a.s);
                for (const p of a.parts || []) {
                    box.append(el('h3', 'mk-part', p.n));
                    if (p.f || p.s)
                        sayMarked(box, (p.f || p.s));
                }
            },
        });
    }
    function drawOptions(q) {
        var _a, _b, _c;
        const multi = q.n > 1;
        const chosen = new Set(Array.isArray(q.value) ? q.value : q.value === undefined || q.value === null ? [] : [String(q.value === true ? 'yes' : q.value === false ? 'no' : q.value)]);
        const recSet = new Set(Array.isArray(q.rec) ? q.rec : q.rec === null || q.rec === undefined ? [] : [String(q.rec === true ? 'yes' : q.rec === false ? 'no' : q.rec)]);
        let items = q.options.map((o) => {
            const a = about(q, o);
            return { o, a, book: a.book };
        });
        const grouped = ['race', 'bg'].includes(q.kind) || (q.kind === 'pick' && items.some((x) => rules.feats.get(x.o.id)));
        if (grouped)
            items = items.map((x, i) => ({ ...x, i })).sort((x, y) => bookRank(x.book) - bookRank(y.book) || (x).i - (y).i);
        const spells = items.some((x) => x.o.lvl !== undefined);
        if (spells)
            items.sort((x, y) => x.o.lvl - y.o.lvl);
        const echo = (x) => { const s = norm(x.a.s || ''), n = norm(x.o.n || ''); return !s || (s.includes(n) && s.length - n.length <= 28); };
        const names = ['pick', 'gear-any'].includes(q.kind) && items.filter(echo).length >= items.length * 0.8;
        const compact = names || ['pick'].includes(q.kind) && !items.some((x) => x.a.s && x.a.s.length > 24) && !items.some((x) => x.a.f || (x.a.parts || []).length);
        const wrap = el('div', 'mk-opts');
        if (items.length >= SEARCH_FROM) {
            const inp = (el('input', 'mk-search'));
            inp.type = 'search';
            inp.placeholder = 'Найти по названию';
            inp.setAttribute('aria-label', 'Найти по названию');
            inp.value = search[q.id] || '';
            inp.addEventListener('input', () => {
                search[q.id] = inp.value;
                const n = norm(inp.value.trim());
                for (const row of (listEl.querySelectorAll('[data-name]')))
                    row.hidden = !!n && !norm(row.dataset.name || '').includes(n);
                for (const h of (listEl.querySelectorAll('.mk-group'))) {
                    let s = h.nextElementSibling, any = false;
                    while (s && !s.classList.contains('mk-group')) {
                        if (!((s).hidden))
                            any = true;
                        s = s.nextElementSibling;
                    }
                    h.hidden = !any;
                }
            });
            wrap.append(inp);
        }
        const listEl = el('div', 'mk-list' + (compact ? ' is-compact' : ''));
        listEl.setAttribute('role', multi ? 'group' : 'radiogroup');
        let lastGroup = '';
        for (const { o, a, book } of items) {
            const g = spells ? (o.lvl === 0 ? 'Заговоры' : `${o.lvl} круг`) : grouped ? bookName(book) || 'Другие книги'
                : q.kind === 'camp' ? CAMP_GROUP[(_b = (_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.get(o.id)) === null || _b === void 0 ? void 0 : _b.kind] || '' : '';
            if (g && g !== lastGroup) {
                listEl.append(el('div', 'mk-group', g));
                lastGroup = g;
            }
            const on = chosen.has(o.id);
            const row = el('div', 'mk-opt' + (on ? ' is-on' : '') + (o.ok ? '' : ' is-off'));
            row.dataset.name = o.n;
            row.dataset.id = o.id;
            const pick = btn('mk-pick', () => {
                if (!o.ok)
                    return;
                if (!multi) {
                    if (on && !q.need)
                        return put(q.id, null);
                    let v = o.id;
                    if (q.kind === 'yesno')
                        v = o.id === 'yes';
                    return put(q.id, v);
                }
                const now = [...chosen];
                if (on)
                    return put(q.id, now.filter((x) => x !== o.id));
                if (now.length >= q.n) {
                    pick.classList.add('is-full');
                    fullHint(q);
                    return;
                }
                put(q.id, [...now, o.id]);
            });
            pick.setAttribute('role', multi ? 'checkbox' : 'radio');
            pick.setAttribute('aria-checked', on ? 'true' : 'false');
            if (!o.ok)
                pick.setAttribute('aria-disabled', 'true');
            const t = el('span', 'mk-opt-t');
            const name = el('span', 'mk-opt-n', cap(ruDice(o.n)));
            t.append(name);
            if (recSet.has(o.id))
                t.append(el('span', 'mk-rec', 'совет'));
            const lines = el('span', 'mk-opt-s');
            if (!o.ok && o.why)
                lines.textContent = o.why;
            else if (a.s && q.kind !== 'gen')
                lines.textContent = names ? '' : a.s;
            else if (q.kind === 'gen')
                lines.textContent = o.why || '';
            const ic = q.kind === 'class' ? `cls-${o.id}` : q.kind === 'race' ? `rc-${o.id}` : q.kind === 'race-sub' ? `rc-${d.race} rc-${d.race}--${o.id}` : '';
            if (ic) {
                row.classList.add('has-ic');
                pick.append(el('i', 'mk-ic ' + ic));
            }
            pick.append(el('span', 'mk-mark'), t);
            if (lines.textContent)
                pick.append(lines);
            row.append(pick);
            if (a.f || (a.parts || []).length) {
                const more = btn('mk-more', () => showAbout(o, a));
                more.textContent = '!';
                more.setAttribute('aria-label', `Подробно: ${o.n}`);
                row.append(more);
            }
            listEl.append(row);
        }
        wrap.append(listEl);
        body.append(wrap);
        if (search[q.id])
            (_c = wrap.querySelector('input')) === null || _c === void 0 ? void 0 : _c.dispatchEvent(new Event('input'));
        const keep = scrollAt[q.id];
        if (keep)
            listEl.scrollTop = keep;
        listEl.addEventListener('scroll', () => { scrollAt[q.id] = listEl.scrollTop; }, { passive: true });
    }
    function fullHint(q) {
        const t = (foot.querySelector('.mk-todo'));
        if (!t)
            return;
        t.textContent = q.kind === 'plus'
            ? 'Прибавки уже расставлены. Чтобы поставить сюда, сначала снимите прибавку с другой характеристики.'
            : `Уже выбрано ${q.n}. Чтобы взять другой, сначала нажмите на выбранный и снимите его.`;
    }
    function drawScores(q) {
        var _a;
        const sheet = c.preview(d);
        const box = el('div', 'mk-scores');
        if (d.gen === 'roll' && !d.rolls) {
            const r = btn('mk-big', () => { d = c.roll(d, 'scores'); advised.delete('scores'); save(); draw(); });
            r.textContent = 'Бросить кубики';
            box.append(el('p', 'mk-hint', 'Шесть раз по четыре к6, младший кубик откладывается. Бросок один, переиграть нельзя.'), r);
            body.append(box);
            return;
        }
        if (d.gen === 'roll' && d.rolls) {
            const dice = el('div', 'mk-rolls');
            for (const r of d.rolls) {
                const one = el('div', 'mk-roll');
                r.dice.forEach((v, i) => one.append(el('span', 'mk-die' + (i === r.drop ? ' is-drop' : ''), String(v))));
                one.append(el('b', 'mk-roll-t', String(r.total)));
                dice.append(one);
            }
            box.append(dice);
        }
        const base = q.value || {};
        const buy = d.gen === 'buy';
        const manual = d.gen === 'manual';
        if (buy) {
            const cost = buyCost(base);
            box.append(el('p', 'mk-hint', cost === null ? 'Каждая характеристика от 8 до 15.' : `Осталось очков: ${D.POINT_BUY_TOTAL - cost} из ${D.POINT_BUY_TOTAL}`));
        }
        else if (!manual) {
            box.append(el('p', 'mk-hint', swapA ? `Теперь нажмите, с какой поменять ${D.ABILITY_NAMES[(swapA)]}.` : 'Нажмите две характеристики, чтобы поменять их числа местами.'));
        }
        else
            box.append(el('p', 'mk-hint', 'Числа, которые назвал мастер: от 3 до 20.'));
        const grid = el('div', 'mk-abs');
        for (const a of D.ABILITIES) {
            const v = base[a];
            const fin = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.scores) === null || _a === void 0 ? void 0 : _a[a];
            const plus = typeof v === 'number' && typeof fin === 'number' ? fin - v : 0;
            const tile = el('div', 'mk-ab' + (swapA === a ? ' is-on' : ''));
            tile.dataset.ab = a;
            const name = el('span', 'mk-ab-n', D.ABILITY_NAMES[(a)]);
            const num = el('b', 'mk-ab-v', v === undefined ? '—' : String(v));
            const fx = el('span', 'mk-ab-f');
            if (typeof fin === 'number' && v !== undefined) {
                fx.textContent = plus ? `${signed(plus)} от расы = ${fin}, модификатор ${signed(Math.floor((fin - 10) / 2))}` : `модификатор ${signed(Math.floor((fin - 10) / 2))}`;
            }
            if (buy || manual) {
                const lo = buy ? 8 : 3, hi = buy ? 15 : 20;
                const step = (k) => {
                    const nv = (typeof v === 'number' ? v : buy ? 8 : 10) + k;
                    if (nv < lo || nv > hi)
                        return;
                    const next = { ...defaults(), ...base, [a]: nv };
                    if (buy) {
                        const cst = buyCost(next);
                        if (cst === null || cst > D.POINT_BUY_TOTAL)
                            return;
                    }
                    put('scores', next);
                };
                const minus = btn('mk-step-b', () => step(-1));
                minus.textContent = '−';
                minus.setAttribute('aria-label', `${D.ABILITY_NAMES[(a)]} меньше`);
                const plusB = btn('mk-step-b', () => step(1));
                plusB.textContent = '+';
                plusB.setAttribute('aria-label', `${D.ABILITY_NAMES[(a)]} больше`);
                const ctl = el('div', 'mk-ab-ctl');
                ctl.append(minus, num, plusB);
                tile.append(name, ctl, fx);
            }
            else {
                const b = btn('mk-ab-b', () => {
                    if (!swapA) {
                        swapA = a;
                        draw();
                        return;
                    }
                    if (swapA === a) {
                        swapA = null;
                        draw();
                        return;
                    }
                    const next = { ...base, [a]: base[swapA], [swapA]: base[a] };
                    swapA = null;
                    put('scores', next);
                });
                b.append(name, num, fx);
                tile.append(b);
            }
            grid.append(tile);
        }
        box.append(grid);
        body.append(box);
        function defaults() {
            return Object.fromEntries(D.ABILITIES.map((x) => [x, buy ? 8 : 10]));
        }
    }
    function drawPlus(q) {
        const v = q.value && typeof q.value === 'object' ? q.value : {};
        const box = el('div', 'mk-scores');
        box.append(el('p', 'mk-hint', q.flex
            ? `Прибавьте +1 к ${q.n} ${plural(q.n, 'характеристике', 'характеристикам', 'характеристикам')} или +2 к одной и +1 к другой. Нажимайте: +1, ещё раз +2, ещё раз сброс.`
            : `Прибавьте +1 к ${q.n} ${plural(q.n, 'характеристике', 'характеристикам', 'характеристикам')}.`));
        const grid = el('div', 'mk-abs');
        for (const o of q.options) {
            const have = Number(v[o.id] || 0);
            const b = btn('mk-ab-b', () => {
                const nv = q.flex ? (have + 1) % 3 : have ? 0 : 1;
                const next = { ...v };
                if (nv)
                    next[o.id] = nv;
                else
                    delete next[o.id];
                const vals = Object.values(next).map(Number);
                const sumN = vals.reduce((s2, x) => s2 + x, 0);
                const twos = vals.filter((x) => x === 2).length;
                const fits = sumN <= q.n && twos <= 1 && (!twos || vals.length <= 2);
                if (!fits) {
                    if (have)
                        delete next[o.id];
                    else {
                        fullHint(q);
                        return;
                    }
                }
                put(q.id, Object.keys(next).length ? next : null);
            });
            const tile = el('div', 'mk-ab' + (have ? ' is-on' : ''));
            tile.dataset.ab = o.id;
            b.append(el('span', 'mk-ab-n', o.n), el('b', 'mk-ab-v', have ? signed(have) : '—'));
            tile.append(b);
            grid.append(tile);
        }
        box.append(grid);
        body.append(box);
    }
    function drawGold(q) {
        const cls = rules.classes.get(d.cls);
        const box = el('div', 'mk-scores');
        if (!q.value) {
            box.append(el('p', 'mk-hint', `Начальное золото: ${ruDice((cls === null || cls === void 0 ? void 0 : cls.gold) || '')} золотых. Бросок один, переиграть нельзя.`));
            const r = btn('mk-big', () => { d = c.roll(d, 'gold'); save(); draw(); });
            r.textContent = 'Бросить кубики';
            box.append(r);
        }
        else {
            const dice = el('div', 'mk-roll is-gold');
            for (const v of q.value.dice)
                dice.append(el('span', 'mk-die', String(v)));
            box.append(dice, el('p', 'mk-gold', `${q.value.gp} ${plural(q.value.gp, 'золотой', 'золотых', 'золотых')}`));
        }
        body.append(box);
    }
    function drawName(q) {
        const box = el('div', 'mk-name');
        const inp = (el('input', 'mk-input'));
        inp.type = 'text';
        inp.maxLength = 60;
        inp.autocomplete = 'off';
        inp.setAttribute('aria-label', 'Имя героя');
        inp.placeholder = 'Например, Мирра';
        inp.value = q.value || '';
        inp.addEventListener('input', () => {
            d = c.answer(d, 'name', inp.value);
            save();
            const nq = list().find((x) => x.id === 'name');
            const nx = (foot.querySelector('.mk-next'));
            nx.disabled = !(nq === null || nq === void 0 ? void 0 : nq.done);
            (foot.querySelector('.mk-todo')).textContent = (nq === null || nq === void 0 ? void 0 : nq.done) ? '' : 'Напиши имя.';
        });
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter')
            (foot.querySelector('.mk-next')).click(); });
        box.append(inp, el('p', 'mk-hint', 'Имя можно будет поменять потом в листе.'));
        body.append(box);
    }
    function drawPortrait(q) {
        const box = el('div', 'mk-name');
        const pic = el('div', 'mk-portrait');
        if (q.value)
            pic.style.backgroundImage = `url("${q.value}")`;
        else
            pic.textContent = (d.name || '?').trim().charAt(0).toUpperCase();
        const file = (el('input'));
        file.type = 'file';
        file.accept = 'image/*';
        file.hidden = true;
        file.addEventListener('change', async () => {
            var _a;
            const f = (_a = file.files) === null || _a === void 0 ? void 0 : _a[0];
            if (!f)
                return;
            const url = await shrink(f, 384);
            if (url)
                put('portrait', url);
        });
        const pickB = btn('mk-big', () => file.click());
        pickB.textContent = q.value ? 'Выбрать другую картинку' : 'Выбрать картинку';
        box.append(pic, pickB, file, el('p', 'mk-hint', 'Портрет необязателен: его можно добавить потом.'));
        if (q.value) {
            const del = btn('mk-plain', () => put('portrait', null));
            del.textContent = 'Убрать портрет';
            box.append(del);
        }
        body.append(box);
    }
    function drawDone(st) {
        var _a, _b, _c, _d;
        const sheet = c.preview(d, { full: st.ready });
        const box = el('div', 'mk-done');
        const card = el('div', 'mk-card');
        const race = rules.races.get(d.race);
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === d.rsub);
        const cls = rules.classes.get(d.cls);
        const sub = rules.subclasses.get(d.sub);
        const bg = rules.backgrounds.get(d.bg);
        card.append(el('h2', 'mk-card-n', d.name || 'Без имени'));
        card.append(el('p', 'mk-card-s', [cls && `${cls.n}, 1 уровень`, sub === null || sub === void 0 ? void 0 : sub.n, rsub ? `${race.n}, ${rsub.n}` : race === null || race === void 0 ? void 0 : race.n, bg === null || bg === void 0 ? void 0 : bg.n].filter(Boolean).join(' · ')));
        if (sheet) {
            const abs = el('div', 'mk-card-abs');
            for (const a of D.ABILITIES) {
                const t = el('div', 'mk-card-ab');
                t.append(el('span', '', D.ABILITY_NAMES[(a)]), el('b', '', String(sheet.scores[a])), el('small', '', signed(sheet.mod[a])));
                abs.append(t);
            }
            card.append(abs);
            card.append(el('p', 'mk-card-s', `Хиты ${sheet.hp.max} · Класс доспеха ${sheet.ac} · Скорость ${(_c = (_b = sheet.speed) === null || _b === void 0 ? void 0 : _b.walk) !== null && _c !== void 0 ? _c : 30} футов`));
        }
        box.append(card);
        if (!st.ready) {
            const left = list().filter((q) => q.need && !q.done);
            box.append(el('p', 'mk-hint', 'Осталось ответить:'));
            const todo = el('div', 'mk-left');
            for (const q of left) {
                const b = btn('mk-plain', () => go(q.id));
                b.textContent = `${(_d = STEPS.find((s) => s.id === q.step)) === null || _d === void 0 ? void 0 : _d.n}: ${subTitle(q)}`;
                todo.append(b);
            }
            box.append(todo);
        }
        else
            box.append(el('p', 'mk-hint', 'Проверьте и нажмите «Создать героя». Любой шаг можно открыть сверху и поменять.'));
        body.append(box);
    }
    draw();
    return {
        get draft() { return d; },
        get cur() { return cur; },
        redraw: draw,
    };
}
