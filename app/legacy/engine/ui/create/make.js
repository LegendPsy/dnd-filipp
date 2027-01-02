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
import { raised, pack } from '../../create/raise.js';
import { heroCard as cardOf } from './hero-card.js';
import { mountRaise, plan } from './raise.js';
import { shrink } from '../portrait.js';
import { aboutOf, gistOf, lookOf, raceFacts } from './about.js';
import { raceGroups } from '../../../texts/ru/create.js';
import { deskNote } from './desks.js';
import { numTile } from '../nums.js';
import { partHead, stepHead } from '../heads.js';
import { lvlTitle, pickList, sayCard, setPicked, OUT_GROUP, OUT_SAY } from '../picks.js';
import { tileEl, tileOf } from '../tile.js';
import { pickRow } from '../rows.js';
import { stepRow, textField } from '../fields.js';
import { sureAsk } from '../ask-box.js';
import { deedBtn } from '../buttons.js';
import { raceOf } from '../origin.js';
import { wide, wideOf, setWide } from '../wide-mode.js';
import { closeTop } from '../win-back.js';
import { enterIsTabbed } from '../tabbed.js';
const SEARCH_FROM = 14;
const LONG_NAME = 40;
const CAMP_GROUP = { world: 'Миры', adv: 'Приключения' };
export const ruDice = (s) => String(s).replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const KNOWN = 'Самые известные', REST = 'Остальные';
const isMain = (b) => b === 'phb' || b === 'phb24';
const bookName = (b) => { var _a; return (b && ((_a = (D.BOOKS)[b]) === null || _a === void 0 ? void 0 : _a.n)) || ''; };
export function mountCreate(root, opts) {
    var _a, _b, _c;
    enablePress(document);
    const c = creator(opts.rules, { quick: opts.quick || {}, ...(opts.desks ? { desks: opts.desks } : {}) });
    const known = () => c.rulesOf(d);
    let d = ((_a = opts.saved) === null || _a === void 0 ? void 0 : _a.d) && opts.saved.d.v === 1 ? opts.saved.d : c.start();
    if (opts.desks && d.cls && !opts.desks.some((x) => x.id === d.desk))
        d = { ...d, desk: known().table.base(d) };
    let cur = ((_b = opts.saved) === null || _b === void 0 ? void 0 : _b.cur) || '';
    let up = ((_c = opts.saved) === null || _c === void 0 ? void 0 : _c.up) || null;
    const aim = () => { var _a; return (_a = d.lvl) !== null && _a !== void 0 ? _a : 1; };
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
    const save = () => { var _a; return (_a = opts.onSave) === null || _a === void 0 ? void 0 : _a.call(opts, { d, cur, ...(up ? { up } : {}) }); };
    const put = (id, v) => {
        d = c.answer(d, id, v);
        save();
        draw();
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
    let stops = [];
    function draw() {
        let qs = list();
        if (cur !== 'done' && !qs.some((q) => q.id === cur))
            cur = (qs.find((q) => !q.done) || qs[0]).id;
        if (cur !== 'done') {
            const next = c.advise(d, cur);
            if (next !== d) {
                d = next;
                save();
                qs = list();
            }
        }
        const q = cur === 'done' ? null : (qs.find((x) => x.id === cur));
        const st = c.status(d);
        stops = q ? [] : c.stops(d);
        drawHead(qs, q, st);
        page2.replaceChildren();
        if (wide() && q)
            page2.append(partHead('Ваш герой'), d.cls || d.race ? heroCard(st, qs) : el('p', 'mk-hint', 'Здесь соберётся всё, что вы выберете: класс, род, числа.'));
        else if (wide() && !stops.length && aim() > 1)
            page2.append(partHead(`Создаём героя ${aim()} уровня`), plan(aim(), begunAt() + 1, 'дальше'));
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
        const reset = softBtn('Начать заново', () => sureAsk(reset, {
            title: 'Начать заново?', text: 'Всё, что вы уже выбрали, сотрётся.', yes: 'Стереть и начать',
            run: () => {
                d = c.start();
                up = null;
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
            const more = aim() > 1 && !stops.length;
            head.append(stepHead(more ? 'Начало пути готово' : 'Ваш герой', stops.length ? `Осталось вопросов: ${stops.length}` : more ? `Создаём героя ${aim()} уровня` : 'Всё готово'));
            return;
        }
        head.append(stepHead(q.ask || ((_a = STEPS.find((s) => s.id === q.step)) === null || _a === void 0 ? void 0 : _a.q), [`Шаг ${at + 1} из ${steps.length}`, subTitle(q), countText(q)].filter(Boolean).join(' · ')));
        const about = q.about || (((_b = list()[0]) === null || _b === void 0 ? void 0 : _b.id) === q.id ? deskNote(known(), d, !!opts.desks) : '');
        if (about)
            head.append(el('p', 'mk-about', about));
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
        if (q.kind === 'level')
            return '';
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
        next.textContent = q ? (q.kind === 'portrait' && !q.value ? 'Без портрета' : 'Дальше') : aim() > 1 && !stops.length ? `Дальше: ${Math.min(aim(), begunAt() + 1)} уровень` : 'Создать героя';
        next.disabled = q ? q.need && !q.done : !!stops.length;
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
        if (aim() > 1) {
            raise(hero);
            return;
        }
        tell(opts.onDone(hero));
    }
    function tell(no) {
        const todo = foot.querySelector('.mk-todo');
        if (no && todo)
            todo.textContent = no;
    }
    function begunAt() {
        const { hero } = up ? c.finish(d) : { hero: null };
        return hero ? raised(hero, up, known(), aim()).build.lv.length : 1;
    }
    function raise(base) {
        cur = 'raise';
        const back = () => {
            cur = 'done';
            root.replaceChildren(app);
            save();
            fit();
            draw();
        };
        drawer.hide();
        mountRaise(root, {
            hero: raised(base, up, known(), aim()), rules: known(), aim: aim(), begun: up === null || up === void 0 ? void 0 : up.begun,
            onStep: (hero, begun) => { up = { ...pack(base, hero), begun }; save(); },
            onMenu: opts.onMenu,
            onBack: back,
            onDone: (hero) => {
                const no = opts.onDone(hero);
                if (no) {
                    back();
                    tell(no);
                }
            },
        });
    }
    function drawQuestion(q) {
        if (q.kind === 'level')
            return drawLevel(q);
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
    const whereOf = (a) => {
        const n = bookName(a.book);
        return n ? `Источник описания: книга ${n.includes('«') ? n : `«${n}»`}${a.page ? `, стр. ${a.page}` : ''}` : '';
    };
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
    function moreWords(q, o) {
        var _a, _b;
        const R = known();
        const from = { race: R.races, bg: R.backgrounds, class: R.classes, sub: R.subclasses }[(q.kind)]
            || (q.kind === 'pick' ? [R.feats, R.spells, R.options].find((m) => m === null || m === void 0 ? void 0 : m.has(o.id)) : null);
        const r = q.kind === 'race-sub' ? (_b = (_a = R.races.get(d.race)) === null || _a === void 0 ? void 0 : _a.subs) === null || _b === void 0 ? void 0 : _b.find((s) => s.id === o.id) : from === null || from === void 0 ? void 0 : from.get(o.id);
        const look = q.kind === 'race' ? lookOf(o.id) : null;
        return [
            ...((r === null || r === void 0 ? void 0 : r.en) ? [{ w: r.en }] : []),
            ...(look ? [{ w: `${look[1]} ${look[2]}` }] : []),
            ...(q.kind === 'race' ? ((r === null || r === void 0 ? void 0 : r.subs) || []).filter((s) => !s.archive).map((s) => ({ w: `${s.n} ${s.en || ''}`, say: `есть: ${s.n}` })) : []),
        ];
    }
    function drawOptions(q) {
        var _a;
        const multi = q.n > 1;
        const rec = (Array.isArray(q.rec) ? q.rec : [q.rec]).map(idOf);
        const items = [...q.options, ...c.outside(d, q.id).map((o) => ({ ...o, out: true }))]
            .map((o, i) => ({ o, a: aboutOf(known(), d, q, o), i }));
        const spells = items.some((x) => x.o.lvl !== undefined);
        const races = q.kind === 'race';
        const byFame = q.kind === 'bg' || (q.kind === 'pick' && items.some((x) => known().feats.get(x.o.id)));
        const placeOf = (x) => {
            var _a, _b;
            if (x.o.out)
                return [OUT_GROUP.key, 99];
            if (races) {
                const k = lookOf(x.o.id)[0];
                return [k, raceGroups.findIndex((g) => g.key === k)];
            }
            if (spells)
                return [lvlTitle(x.o.lvl), x.o.lvl];
            if (byFame)
                return isMain(x.a.book) ? [KNOWN, 0] : [REST, 1];
            return [q.kind === 'camp' ? CAMP_GROUP[(_b = (_a = known().campaigns) === null || _a === void 0 ? void 0 : _a.get(x.o.id)) === null || _b === void 0 ? void 0 : _b.kind] || '' : '', 0];
        };
        const groupOf = (x) => placeOf(x)[0];
        const byName = (x) => (byFame && groupOf(x) === REST) || x.o.out;
        items.sort((x, y) => {
            var _a, _b;
            return placeOf(x)[1] - placeOf(y)[1] || ((_a = x.o.lvl) !== null && _a !== void 0 ? _a : 0) - ((_b = y.o.lvl) !== null && _b !== void 0 ? _b : 0)
                || (byName(x) ? x.o.n.localeCompare(y.o.n, 'ru') : 0) || x.i - y.i;
        });
        const nameOf = (o) => cap(q.kind === 'gear-mode' ? o.n.replace(/ \(.*\)$/, '') : ruDice(o.n));
        const rows = q.kind === 'table' || items.some((x) => nameOf(x.o).length > LONG_NAME);
        const ctx = spells ? { rules: known(), sheet: c.preview(d), hero: { state: {} } } : { rules: known() };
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
            const gist = q.kind === 'table' ? x.o.s : [gistOf(known(), d, q, x.o), rec.includes(x.o.id) && !x.o.why ? 'советуем' : ''].filter(Boolean).join(' · ');
            const sp = spells ? known().spells.get(x.o.id) : null;
            const ware = q.kind === 'gear-any' ? (_a = known().items) === null || _a === void 0 ? void 0 : _a.get(x.o.id) : null;
            const b = rows ? pickRow(n, gist, () => tap(x), { cls: 'mk-opt' })
                : tileEl(tileOf(ctx, sp ? { kind: 'book', rec: sp } : ware ? { kind: 'ware', rec: ware } : { kind: 'opt', id: x.o.id, n, gist }), () => tap(x), { cls: 'mk-opt', lit: true });
            b.dataset.id = x.o.id;
            b.classList.toggle('is-off', !x.o.ok);
            if (!x.o.ok)
                b.setAttribute('aria-disabled', 'true');
            return { b, x };
        });
        const openOut = items.every((x) => x.o.out) || items.some((x) => x.o.out && chosenOf(q).includes(x.o.id));
        const pk = pickList(`mk.${q.kind}`, tiles.map(({ b, x }) => ({ el: b, n: x.o.n, g: groupOf(x), more: moreWords(q, x.o) })), {
            rows, findFrom: SEARCH_FROM, ...(races ? { find: 'Имя или облик: кот, лягушка' } : {}),
            groups: [...new Set(items.map(groupOf))].map((g) => { var _a; return (g === OUT_GROUP.key ? { ...OUT_GROUP, fold: !openOut } : { key: g, title: races ? (_a = raceGroups.find((x) => x.key === g)) === null || _a === void 0 ? void 0 : _a.title : g }); }),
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
        listEl.addEventListener('click', () => { if (document.activeElement === inp)
            inp === null || inp === void 0 ? void 0 : inp.blur(); });
        listEl.addEventListener('scroll', () => { scrollAt[q.id] = listEl.scrollTop; }, { passive: true });
        const stopWords = (o) => (o.out ? OUT_SAY : !o.ok ? `Сейчас нельзя: ${o.why}.` : o.why && q.kind === 'pick' ? `${cap(o.why)}.` : '');
        const mark = (now) => {
            var _a;
            const have = chosenOf(now);
            for (const { b, x } of tiles)
                setPicked(b, have.includes(x.o.id));
            if (q.kind === 'table') {
                say.remove();
                return;
            }
            const x = items.find((y) => y.o.id === (look || have[have.length - 1]));
            const long = x && (x.a.f || (x.a.parts || []).length);
            if (wide()) {
                say.hidden = true;
                const about = el('section', 'mk-about2');
                if (x) {
                    about.append(stepHead(nameOf(x.o), whereOf(x.a)));
                    if (stopWords(x.o))
                        about.append(el('p', 'mk-stop', stopWords(x.o)));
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
                : sayCard({ n: nameOf(x.o), ...(races ? { facts: raceFacts(known().races.get(x.o.id)) } : {}), s: [stopWords(x.o), x.a.s || (q.kind === 'gen' ? x.o.why : '')].filter(Boolean).join(' '), onTap: long ? () => showAbout(x.o, x.a) : null }));
        };
        mark(q);
        fresh = { id: q.id, mark };
        const keep = scrollAt[q.id];
        if (keep)
            listEl.scrollTop = keep;
        else {
            const on = (_a = tiles.find(({ b }) => b.classList.contains('is-on'))) === null || _a === void 0 ? void 0 : _a.b;
            const y = on ? on.getBoundingClientRect().top - listEl.getBoundingClientRect().top : 0;
            if (on && y + on.offsetHeight > listEl.clientHeight)
                requestAnimationFrame(() => { listEl.scrollTop = Math.max(0, y - listEl.clientHeight / 2); });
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
    function drawLevel(q) {
        const box = el('div', 'mk-scores');
        const grid = el('div', 'mk-lvls');
        for (const o of q.options) {
            const b = numTile({ n: '', v: o.n }, () => put(q.id, o.id), 'mk-lv');
            b.dataset.lvl = o.id;
            b.setAttribute('aria-label', `${o.n} уровень`);
            setPicked(b, String(q.value) === o.id);
            grid.append(b);
        }
        const n = q.value;
        box.append(grid, sayCard({ n: `${n} уровень`, s: n === 1 ? 'Самое начало. Так начинают новую игру. Мастер назвал другой уровень? Нажмите его.'
                : `Создадите героя как обычно и сразу возьмёте ${upTo(n)}. Там же можно взять второй класс.` }));
        if (n > 1)
            box.append(el('p', 'mk-hint', 'Какой уровень брать, скажет мастер. Вещи и золото сверх обычных тоже от него.'));
        body.append(box);
    }
    const upTo = (n) => (n === 2 ? '2 уровень' : `уровни со 2 по ${n}`);
    function drawScores(q) {
        var _a, _b, _c;
        const sheet = c.preview(d);
        const box = el('div', 'mk-scores');
        if (d.gen === 'roll' && !d.rolls) {
            const r = deedBtn('Бросить кубики', () => { d = c.roll(d, 'scores'); save(); draw(); }, 'mk-big');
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
        const bonus = manual ? c.preview({ ...d, base: null }) : null;
        const grid = el('div', 'mk-abs' + (buy || manual ? ' is-steps' : ''));
        for (const a of D.ABILITIES) {
            const v = base[a];
            const fin = (_a = sheet === null || sheet === void 0 ? void 0 : sheet.scores) === null || _a === void 0 ? void 0 : _a[a];
            const plus = typeof v === 'number' && typeof fin === 'number' ? fin - v : 0;
            const abN = D.ABILITY_NAMES[(a)];
            const num = el('b', 'num-n mk-ab-v', v === undefined ? '—' : String(v));
            const mod = typeof fin === 'number' && v !== undefined ? signed(Math.floor((fin - 10) / 2)) : '';
            const lost = manual && typeof v === 'number' && typeof fin === 'number' && v + ((_c = (_b = bonus === null || bonus === void 0 ? void 0 : bonus.scores) === null || _b === void 0 ? void 0 : _b[a]) !== null && _c !== void 0 ? _c : 10) - 10 > fin;
            const race = lost ? `${fin} это предел` : plus ? `${signed(plus)} от расы: ${fin}` : '';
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
        const cls = known().classes.get(d.cls);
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
            (foot.querySelector('.mk-todo')).textContent = (nq === null || nq === void 0 ? void 0 : nq.todo) || '';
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
        var _a;
        const sheet = c.preview(d, { full: st.ready });
        const cls = known().classes.get(d.cls);
        const sub = known().subclasses.get(d.sub);
        const bg = known().backgrounds.get(d.bg);
        const ready = d.cls && (!qs || qs.some((x) => x.kind === 'scores' && x.done));
        return cardOf({ name: d.name, sheet: ready ? sheet : null,
            sub: [cls && `${cls.n}, ${aim() > 1 ? 'пока ' : ''}1 уровень`, sub === null || sub === void 0 ? void 0 : sub.n, (_a = raceOf(known(), { race: d.race, sub: d.rsub })) === null || _a === void 0 ? void 0 : _a.n, bg === null || bg === void 0 ? void 0 : bg.n].filter(Boolean).join(' · ') });
    }
    function drawDone(st) {
        var _a;
        const box = el('div', 'mk-done');
        const card = heroCard(st);
        box.append(card);
        if (stops.length) {
            box.append(el('p', 'mk-hint', st.ready ? 'Эти ответы не подходят друг к другу, поменяйте их:' : 'Осталось ответить:'));
            const todo = el('div', 'mk-left');
            for (const q of stops) {
                todo.append(softBtn([(_a = STEPS.find((s) => s.id === q.step)) === null || _a === void 0 ? void 0 : _a.n, q.kind === 'text' ? '' : subTitle(q)].filter(Boolean).join(': '), () => go(q.id), 'mk-plain'));
            }
            box.append(todo);
        }
        else {
            box.append(el('p', 'mk-hint', aim() > 1 ? `Герой ещё не закончен: осталось взять ${upTo(aim())}. Любой шаг можно открыть сверху и поменять.`
                : 'Проверьте и нажмите «Создать героя». Любой шаг можно открыть сверху и поменять.'));
        }
        body.append(box);
    }
    const on = cur === 'raise' ? c.finish(d) : null;
    if (cur === 'raise')
        cur = 'done';
    draw();
    if ((on === null || on === void 0 ? void 0 : on.hero) && !on.problems.length && aim() > 1)
        raise(on.hero);
    addEventListener('keydown', (e) => {
        if (!app.isConnected || e.defaultPrevented || e.repeat)
            return;
        if (e.key === 'Escape') {
            if (closeTop(app))
                e.preventDefault();
            return;
        }
        if (e.key !== 'Enter' || enterIsTabbed() || (e.target instanceof Element && e.target.matches('input, textarea')))
            return;
        const card = app.querySelector('.drawer-layer .drawer.is-in, .app-notice:not(.is-off)');
        const b = ([...(card || foot).querySelectorAll(card ? '.go:not(.go-soft)' : '.mk-next')]).find((x) => x.offsetParent && !x.disabled);
        e.preventDefault();
        b === null || b === void 0 ? void 0 : b.click();
    });
    addEventListener('resize', () => { if (app.isConnected && fit()) {
        fresh = null;
        draw();
    } });
    const vv = window.visualViewport;
    let tall = 0, broad = 0;
    const keys = () => {
        var _a;
        if (!vv || !app.isConnected)
            return;
        if (Math.abs(vv.width - broad) > 1) {
            broad = vv.width;
            tall = 0;
        }
        tall = Math.max(tall, vv.height);
        app.classList.toggle('is-finding', tall - vv.height > 120 && !!((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.matches('.mk-opts > .fld-find input')));
    };
    keys();
    vv === null || vv === void 0 ? void 0 : vv.addEventListener('resize', keys);
    return {
        get draft() { return d; },
        get cur() { return cur; },
        redraw: draw,
    };
}
