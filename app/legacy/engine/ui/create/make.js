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
import { stepBtn, goldBtn, softBtn } from '../kit.js';
import { signed, plural } from '../words.js';
import { shrink } from '../portrait.js';
import { aboutOf, gistOf } from './about.js';
import { numTile } from '../nums.js';
import { partHead, stepHead } from '../heads.js';
import { lvlTitle, pickList, sayCard, setPicked } from '../picks.js';
import { tileEl, tileOf } from '../tile.js';
import { pickRow } from '../rows.js';
import { stepRow, textField } from '../fields.js';
import { sureAsk } from '../ask-box.js';
import { deedBtn } from '../buttons.js';
import { wide, wideOf, setWide } from '../wide-mode.js';
const SEARCH_FROM = 14;
const LONG_NAME = 40;
const CAMP_GROUP = { world: 'Миры', adv: 'Приключения' };
export const ruDice = (s) => String(s).replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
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
    const search = {};
    const scrollAt = {};
    root.replaceChildren();
    root.classList.add('is-sheet');
    const app = el('div', 'sheet make ' + skinClass());
    const head = el('header', 'mk-head');
    const body = el('div', 'mk-body');
    const foot = el('footer', 'mk-foot');
    const page2 = el('aside', 'mk-side');
    page2.setAttribute('aria-label', 'О выбранном и ваш герой');
    app.append(head, body, foot, page2);
    root.append(app);
    const fit = () => {
        const was = wide(), m = wideOf(innerWidth, innerHeight);
        setWide(m);
        if (m) {
            app.dataset.wide = m;
            app.dataset.hand = 'r';
        }
        else {
            delete app.dataset.wide;
            delete app.dataset.hand;
        }
        return was !== m;
    };
    fit();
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
        fresh = null;
        swapA = null;
        save();
        draw();
    };
    let fresh = null;
    const idOf = (v) => (v === true ? 'yes' : v === false ? 'no' : v === null || v === undefined ? '' : String(v));
    const chosenOf = (q) => (Array.isArray(q.value) ? q.value : [q.value]).map(idOf).filter(Boolean);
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
        page2.replaceChildren();
        if (wide() && q)
            page2.append(partHead('Ваш герой'), d.cls || d.race ? heroCard(st, qs) : el('p', 'mk-hint', 'Здесь соберётся всё, что вы выберете: класс, род, числа.'));
        if (q && fresh && fresh.id === q.id) {
            fresh.mark(q);
            drawFoot(qs, q, st);
            return;
        }
        fresh = null;
        body.replaceChildren();
        body.dataset.kind = q ? q.kind : 'done';
        if (!q)
            drawDone(st);
        else
            drawQuestion(q);
        drawFoot(qs, q, st);
    }
    function drawHead(qs, q, st) {
        var _a;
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
        const reset = softBtn('Начать заново', () => sureAsk(reset, {
            title: 'Начать заново?', text: 'Всё, что вы уже выбрали, сотрётся.', yes: 'Стереть и начать',
            run: () => {
                d = c.start();
                advised.clear();
                cur = '';
                fresh = null;
                save();
                draw();
            },
        }), 'mk-reset');
        const top = el('div', 'mk-top');
        if (opts.onMenu) {
            const menu = softBtn('В меню', () => { var _a; save(); (_a = opts.onMenu) === null || _a === void 0 ? void 0 : _a.call(opts); }, 'mk-menu');
            menu.title = 'Выбор сохранится: в меню будет «Продолжить создание героя»';
            top.append(menu);
        }
        top.append(reset);
        head.append(row, top);
        if (!q) {
            head.append(stepHead('Ваш герой', 'Всё готово'));
            return;
        }
        head.append(stepHead(((_a = STEPS.find((s) => s.id === q.step)) === null || _a === void 0 ? void 0 : _a.q), [`Шаг ${at + 1} из ${steps.length}`, subTitle(q), countText(q)].filter(Boolean).join(' · ')));
        if (q.about)
            head.append(el('p', 'mk-about', q.about));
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
        return `выбрано ${have} из ${q.n}`;
    }
    function drawFoot(qs, q, st) {
        foot.replaceChildren();
        const i = q ? qs.findIndex((x) => x.id === q.id) : qs.length;
        const todo = el('div', 'mk-todo');
        if (q && q.need && !q.done)
            todo.textContent = q.todo || 'Выберите ответ.';
        const back = softBtn('Назад', () => { if (i > 0)
            go(qs[i - 1].id); }, 'mk-back');
        back.disabled = i <= 0;
        const next = goldBtn('', () => {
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
        }, 'mk-next');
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
        const no = opts.onDone(hero);
        const todo = foot.querySelector('.mk-todo');
        if (no && todo)
            todo.textContent = no;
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
    function showAbout(o, a) {
        drawer.show({ title: o.n, sub: whereOf(a) || undefined, body: (box) => aboutText(box, a) });
    }
    const whereOf = (a) => [bookName(a.book), a.page ? `стр. ${a.page}` : ''].filter(Boolean).join(', ');
    function aboutText(box, a) {
        if (a.f)
            sayMarked(box, a.f);
        else if (a.s)
            sayMarked(box, a.s);
        for (const p of a.parts || []) {
            box.append(partHead(p.n));
            if (p.f || p.s)
                sayMarked(box, (p.f || p.s));
        }
    }
    function drawOptions(q) {
        var _a;
        const multi = q.n > 1;
        const rec = (Array.isArray(q.rec) ? q.rec : [q.rec]).map(idOf);
        const items = q.options.map((o, i) => ({ o, a: aboutOf(rules, d, q, o), i }));
        const spells = items.some((x) => x.o.lvl !== undefined);
        const byBook = ['race', 'bg'].includes(q.kind) || (q.kind === 'pick' && items.some((x) => rules.feats.get(x.o.id)));
        if (byBook)
            items.sort((x, y) => bookRank(x.a.book) - bookRank(y.a.book) || x.i - y.i);
        if (spells)
            items.sort((x, y) => x.o.lvl - y.o.lvl);
        const groupOf = (x) => {
            var _a, _b;
            return (spells ? lvlTitle(x.o.lvl) : byBook ? bookName(x.a.book) || 'Другие книги'
                : q.kind === 'camp' ? CAMP_GROUP[(_b = (_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.get(x.o.id)) === null || _b === void 0 ? void 0 : _b.kind] || '' : '');
        };
        const nameOf = (o) => cap(q.kind === 'gear-mode' ? o.n.replace(/ \(.*\)$/, '') : ruDice(o.n));
        const rows = items.some((x) => nameOf(x.o).length > LONG_NAME);
        const ctx = spells ? { rules, sheet: c.preview(d), hero: { state: {} } } : { rules };
        let look = '';
        const tap = (x) => {
            look = x.o.id;
            const now = (list().find((y) => y.id === q.id)) || q;
            const have = chosenOf(now);
            const on = have.includes(x.o.id);
            if (!x.o.ok || (on && !multi && q.need)) {
                draw();
                return;
            }
            if (!multi) {
                put(q.id, on ? null : q.kind === 'yesno' ? x.o.id === 'yes' : x.o.id);
                return;
            }
            if (!on && have.length >= q.n) {
                draw();
                fullHint(q);
                return;
            }
            put(q.id, on ? have.filter((y) => y !== x.o.id) : [...have, x.o.id]);
        };
        const tiles = items.map((x) => {
            var _a;
            const n = nameOf(x.o);
            const gist = [gistOf(rules, d, q, x.o), rec.includes(x.o.id) && !x.o.why ? 'советуем' : ''].filter(Boolean).join(' · ');
            const sp = spells ? rules.spells.get(x.o.id) : null;
            const ware = q.kind === 'gear-any' ? (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get(x.o.id) : null;
            const b = rows ? pickRow(n, gist, () => tap(x), { cls: 'mk-opt' })
                : tileEl(tileOf(ctx, sp ? { kind: 'book', rec: sp } : ware ? { kind: 'ware', rec: ware } : { kind: 'opt', id: x.o.id, n, gist }), () => tap(x), { cls: 'mk-opt', lit: true });
            b.dataset.id = x.o.id;
            b.classList.toggle('is-off', !x.o.ok);
            if (!x.o.ok)
                b.setAttribute('aria-disabled', 'true');
            return { b, x };
        });
        const pk = pickList(`mk.${q.kind}`, tiles.map(({ b, x }) => ({ el: b, n: x.o.n, g: groupOf(x) })), {
            rows, findFrom: SEARCH_FROM, groups: [...new Set(items.map(groupOf))].map((g) => ({ key: g, title: g })),
        });
        const listEl = el('div', 'mk-list');
        listEl.setAttribute('role', 'group');
        listEl.append(pk);
        const say = el('div', 'mk-say');
        const wrap = el('div', 'mk-opts');
        const find = pk.querySelector('.fld-find');
        if (find)
            wrap.append(find);
        wrap.append(listEl, say);
        body.append(wrap);
        const inp = (wrap.querySelector('.fld-find input'));
        if (inp) {
            inp.addEventListener('input', () => { search[q.id] = inp.value; });
            if (search[q.id]) {
                inp.value = search[q.id];
                inp.dispatchEvent(new Event('input'));
            }
        }
        listEl.addEventListener('scroll', () => { scrollAt[q.id] = listEl.scrollTop; }, { passive: true });
        const mark = (now) => {
            var _a;
            const have = chosenOf(now);
            for (const { b, x } of tiles)
                setPicked(b, have.includes(x.o.id));
            const x = items.find((y) => y.o.id === (look || have[have.length - 1]));
            const long = x && (x.a.f || (x.a.parts || []).length);
            if (wide()) {
                say.hidden = true;
                const about = el('section', 'mk-about2');
                if (x) {
                    about.append(stepHead(nameOf(x.o), whereOf(x.a)));
                    if (!x.o.ok)
                        about.append(el('p', 'mk-stop', `Сейчас нельзя: ${x.o.why}.`));
                    aboutText(about, x.a);
                    if (!long && !x.a.s && q.kind === 'gen' && x.o.why)
                        about.append(el('p', 'mk-hint', x.o.why));
                }
                else
                    about.append(el('p', 'mk-hint', 'Нажмите на вариант: здесь будет сказано, что он даёт.'));
                (_a = page2.querySelector('.mk-about2')) === null || _a === void 0 ? void 0 : _a.remove();
                page2.prepend(about);
                page2.scrollTop = 0;
                return;
            }
            say.replaceChildren(!x ? sayCard({ hint: 'Нажмите на вариант: здесь будет сказано, что он даёт.' })
                : sayCard({ n: nameOf(x.o), s: [x.o.ok ? '' : `Сейчас нельзя: ${x.o.why}.`, x.a.s || (q.kind === 'gen' ? x.o.why : '')].filter(Boolean).join(' '), onTap: long ? () => showAbout(x.o, x.a) : null }));
        };
        mark(q);
        fresh = { id: q.id, mark };
        const keep = scrollAt[q.id];
        if (keep)
            listEl.scrollTop = keep;
        else {
            const on = (_a = tiles.find(({ b }) => b.classList.contains('is-on'))) === null || _a === void 0 ? void 0 : _a.b;
            if (on && on.offsetTop + on.offsetHeight > listEl.clientHeight)
                requestAnimationFrame(() => { listEl.scrollTop = Math.max(0, on.offsetTop - listEl.clientHeight / 2); });
        }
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
            const r = deedBtn('Бросить кубики', () => { d = c.roll(d, 'scores'); advised.delete('scores'); save(); draw(); }, 'mk-big');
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
            box.append(el('p', 'mk-hint', swapA ? `Выбрано: ${D.ABILITY_NAMES[(swapA)]}. Теперь нажмите ту, с которой поменять.` : 'Нажмите две характеристики, чтобы поменять их числа местами.'));
        }
        else
            box.append(el('p', 'mk-hint', 'Числа, которые назвал мастер: от 3 до 20.'));
        const grid = el('div', 'mk-abs' + (buy || manual ? ' is-steps' : ''));
        for (const a of D.ABILITIES) {
            const v = base[a];
            const fin = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.scores) === null || _a === void 0 ? void 0 : _a[a];
            const plus = typeof v === 'number' && typeof fin === 'number' ? fin - v : 0;
            const abN = D.ABILITY_NAMES[(a)];
            const num = el('b', 'num-n mk-ab-v', v === undefined ? '—' : String(v));
            const mod = typeof fin === 'number' && v !== undefined ? signed(Math.floor((fin - 10) / 2)) : '';
            const race = plus ? `${signed(plus)} от расы: ${fin}` : '';
            let tile;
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
                const minus = stepBtn(-1, () => step(-1), { say: `${abN} меньше` });
                const plusB = stepBtn(1, () => step(1), { say: `${abN} больше` });
                const ctl = stepRow([minus, plusB], num, { cls: 'mk-ab-ctl' });
                tile = numTile({ n: abN, v: ctl, note: [race, mod && `прибавка ${mod}`].filter(Boolean).join(', ') || ' ', ab: true }, null, 'mk-ab');
            }
            else {
                tile = numTile({ n: abN, v: num, mod, note: race, ab: true }, () => {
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
                }, 'mk-ab');
            }
            tile.dataset.ab = a;
            tile.classList.toggle('is-on', swapA === a);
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
            const tile = numTile({ n: o.n, v: el('b', 'num-n mk-ab-v', have ? signed(have) : '—'), ab: true }, () => {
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
            }, 'mk-ab' + (have ? ' is-on' : ''));
            tile.dataset.ab = o.id;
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
            const r = deedBtn('Бросить кубики', () => { d = c.roll(d, 'gold'); save(); draw(); }, 'mk-big');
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
        const inp = textField({ max: 60, label: 'Имя героя', hint: 'Например, Мирра', value: q.value || '', cls: 'mk-input' });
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
        const pickB = deedBtn(q.value ? 'Выбрать другую картинку' : 'Выбрать картинку', () => file.click(), 'mk-big');
        box.append(pic, pickB, file, el('p', 'mk-hint', 'Портрет необязателен: его можно добавить потом.'));
        if (q.value) {
            box.append(softBtn('Убрать портрет', () => put('portrait', null), 'mk-plain'));
        }
        body.append(box);
    }
    function heroCard(st, qs = null) {
        var _a, _b, _c;
        const sheet = c.preview(d, { full: st.ready });
        const card = el('div', 'mk-card');
        const race = rules.races.get(d.race);
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === d.rsub);
        const cls = rules.classes.get(d.cls);
        const sub = rules.subclasses.get(d.sub);
        const bg = rules.backgrounds.get(d.bg);
        card.append(el('h2', 'mk-card-n', d.name || 'Без имени'));
        card.append(el('p', 'mk-card-s', [cls && `${cls.n}, 1 уровень`, sub === null || sub === void 0 ? void 0 : sub.n, rsub ? `${race.n}, ${rsub.n}` : race === null || race === void 0 ? void 0 : race.n, bg === null || bg === void 0 ? void 0 : bg.n].filter(Boolean).join(' · ')));
        if (sheet && d.cls && (!qs || qs.some((x) => x.kind === 'scores' && x.done))) {
            const abs = el('div', 'mk-card-abs');
            for (const a of D.ABILITIES) {
                abs.append(numTile({ n: D.ABILITY_NAMES[(a)], v: String(sheet.scores[a]), mod: signed(sheet.mod[a]), ab: true }, null));
            }
            card.append(abs);
            card.append(el('p', 'mk-card-s', `Хиты ${sheet.hp.max} · Класс доспеха ${sheet.ac} · Скорость ${(_c = (_b = sheet.speed) === null || _b === void 0 ? void 0 : _b.walk) !== null && _c !== void 0 ? _c : 30} футов`));
        }
        return card;
    }
    function drawDone(st) {
        var _a;
        const box = el('div', 'mk-done');
        const card = heroCard(st);
        box.append(card);
        if (!st.ready) {
            const left = list().filter((q) => q.need && !q.done);
            box.append(el('p', 'mk-hint', 'Осталось ответить:'));
            const todo = el('div', 'mk-left');
            for (const q of left) {
                todo.append(softBtn(`${(_a = STEPS.find((s) => s.id === q.step)) === null || _a === void 0 ? void 0 : _a.n}: ${subTitle(q)}`, () => go(q.id), 'mk-plain'));
            }
            box.append(todo);
        }
        else
            box.append(el('p', 'mk-hint', 'Проверьте и нажмите «Создать героя». Любой шаг можно открыть сверху и поменять.'));
        body.append(box);
    }
    draw();
    addEventListener('resize', () => { if (app.isConnected && fit()) {
        drawer.hide();
        fresh = null;
        draw();
    } });
    return {
        get draft() { return d; },
        get cur() { return cur; },
        redraw: draw,
    };
}
