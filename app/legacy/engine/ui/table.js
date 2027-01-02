// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/table.js
import { BOOKS, optOn } from '../format/dict.js';
import { lateAnswer, tableAsks } from '../create/levelup.js';
import { TABLE_WORDS } from '../../texts/ru/table.js';
import { el, sayMarked } from './tabs/parts.js';
import { deedBtn, riskBtn, linkBtn, infoEl } from './kit.js';
import { setWords } from './buttons.js';
import { actsOf } from './drawer.js';
import { doorBtn } from './door.js';
import { lineIcon } from './icons.js';
import { pickRow, rowList } from './rows.js';
import { pickList, optionPicker, plusRow, setHint, setPicked, lvlTitle } from './picks.js';
import { tileEl, tileOf } from './tile.js';
import { partHead } from './heads.js';
import { modeSwitch, modeShow } from './modes.js';
import { sureAsk } from './ask-box.js';
import { descOf, descSheet } from './desc.js';
import { textsOf } from './texts.js';
import { plural } from './words.js';
const T = (ctx) => ctx.rules.table;
export const hasTable = (ctx) => { var _a; return !!(((_a = ctx === null || ctx === void 0 ? void 0 : ctx.rules) === null || _a === void 0 ? void 0 : _a.table) && ctx.hero && ctx.play); };
const now = (ctx, k) => T(ctx).now(ctx.hero, k);
const taken = (ctx, k) => now(ctx, k) !== 'no';
const said = (ctx) => T(ctx).said(ctx.hero);
const shown = new Set();
function keep(node, f) {
    f();
    shown.add({ el: node, f });
    return node;
}
function repaint(ctx) {
    const under = ctx.drawer.pages.flatMap((p) => [p.sec, ...(p.saved || [])]);
    for (const x of [...shown]) {
        if (x.el.isConnected || under.some((s) => s.contains(x.el)))
            x.f();
        else
            shown.delete(x);
    }
}
const FIRST = ({
    roll: 'Сначала закончите бросок: правила сменятся сразу после него.',
    level: 'Сначала закончите новый уровень: он собран по прежним правилам.',
    surge: 'Волна дикой магии уже случилась: сначала бросьте её по таблице, потом меняйте правила.',
});
function send(ctx, cmd, tell) {
    var _a, _b, _c;
    const wait = FIRST[ctx.unfinished];
    if (wait) {
        tell(wait, toFirst(ctx));
        repaint(ctx);
        return false;
    }
    const r = ctx.play({ t: 'table.set', ...cmd });
    if (!r.no)
        ctx.redraw();
    tell(r.no && ((_a = r.no.need) === null || _a === void 0 ? void 0 : _a.field) !== 'table' ? r.no.n : '');
    repaint(ctx);
    if (((_c = (_b = r.no) === null || _b === void 0 ? void 0 : _b.need) === null || _c === void 0 ? void 0 : _c.field) === 'table')
        askPage(ctx, cmd, tell);
    return !r.no;
}
const toFirst = (ctx) => (ctx.unfinished === 'level' ? linkBtn('Открыть новый уровень', () => ctx.level()) : undefined);
function answerLine() {
    const p = el('div', 'pt-note tb-note');
    p.setAttribute('role', 'status');
    p.hidden = true;
    return { el: p, tell: (words, act) => { p.replaceChildren(...(words ? [act ? el('span', '', words) : words, ...(act ? [act] : [])] : [])); p.hidden = !words; } };
}
export function joinAsks(late) {
    const out = [];
    for (const { lvl, qs } of late)
        for (const q of qs) {
            const key = `${q.kind === 'plus' ? lvl : ''}${q.id}|${q.options.filter((o) => o.ok).map((o) => o.id)}`, same = out.find((x) => x.key === key);
            if (same) {
                same.parts.push({ lvl, n: q.n });
                same.n += q.n;
            }
            else
                out.push({ id: q.id, q, n: q.n, parts: [{ lvl, n: q.n }], key });
        }
    return out;
}
export function splitAsks(asks, got, was = {}) {
    const picks = { ...was };
    asks.forEach((a, i) => {
        let k = 0;
        for (const { lvl, n } of a.parts) {
            const [id, v] = lateAnswer({ ...a.q, n }, got[i].slice(k, (k += n)));
            picks[lvl] = { ...picks[lvl], [id]: v };
        }
    });
    return picks;
}
function atSay(parts) {
    const lv = parts.map((p) => p.lvl || 'создание героя');
    return lv.length > 1 ? `${lv.slice(0, -1).join(', ')} и ${lv.at(-1)} уровни` : parts[0].lvl ? `${lv[0]} уровень` : String(lv[0]);
}
function askPage(ctx, cmd, tell) {
    const house = T(ctx).set(ctx.hero, cmd);
    const due = (picks) => tableAsks(ctx.rules, ctx.hero, house, picks);
    let now = due(cmd.picks);
    if (!now.late.length) {
        if (cmd.picks !== now.picks)
            send(ctx, { ...cmd, picks: now.picks }, tell);
        return;
    }
    ctx.drawer.push({
        title: 'Выберите вместе с правилом', sub: 'его дают умения, которые у героя уже есть', self: true,
        body: (box) => {
            const list = el('div', 'tb-asks');
            let next = null;
            const go = deedBtn('Взять', () => {
                var _a;
                if (!next)
                    return;
                if (next.late.length) {
                    now = next;
                    draw();
                    (_a = list.scrollIntoView) === null || _a === void 0 ? void 0 : _a.call(list, { block: 'start' });
                }
                else if (send(ctx, { ...cmd, picks: next.picks }, tell))
                    ctx.drawer.back();
            });
            const draw = () => {
                const W = textsOf(T(ctx).of(now.then)), asks = joinAsks(now.late);
                const got = asks.map(() => []);
                const ready = () => {
                    next = asks.every((a, i) => got[i].length === a.n) ? due(splitAsks(asks, got, now.picks)) : null;
                    (go).disabled = !next;
                    setWords(go, (next === null || next === void 0 ? void 0 : next.late.length) ? 'Дальше' : 'Взять');
                };
                list.replaceChildren();
                asks.forEach((a, i) => {
                    list.append(partHead(a.q.title, { note: `${atSay(a.parts)}${a.n > 1 ? `, выберите ${a.n}` : ''}` }));
                    if (a.q.kind === 'plus') {
                        const row = el('div');
                        const put = (v) => { got[i] = v; row.replaceChildren(plusRow(a.q, v, put)); ready(); };
                        list.append(row);
                        put([]);
                        return;
                    }
                    const opts = a.q.options.map((o) => { var _a, _b, _c, _d; return ({ ...o, s: ((_b = (_a = a.q.data) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.spells) ? undefined : (_d = W.pick(a.id, { id: o.id }, (_c = a.q.data) === null || _c === void 0 ? void 0 : _c.from)) === null || _d === void 0 ? void 0 : _d.s }); });
                    list.append(optionPicker(ctx, 'table.ask', opts, [], (id) => {
                        const have = got[i];
                        got[i] = have.includes(id) ? have.filter((x) => x !== id) : a.n === 1 ? [id] : [...have, id].slice(-a.n);
                        ready();
                        return got[i];
                    }));
                });
                ready();
            };
            box.append(list);
            draw();
            actsOf(box).append(go);
        },
    });
}
const nameOf = (ctx, k) => { var _a, _b; return ((_a = TABLE_WORDS[k]) === null || _a === void 0 ? void 0 : _a.n) || ((_b = T(ctx).item(k)) === null || _b === void 0 ? void 0 : _b.n) || k; };
function textOf(ctx, k) {
    const i = T(ctx).item(k), [own, id] = ((i === null || i === void 0 ? void 0 : i.id) || '').split(':');
    const refs = (i === null || i === void 0 ? void 0 : i.of) === 'race' ? [`rf:${own}:${id}`] : (i === null || i === void 0 ? void 0 : i.of) && i.of !== 'cls' && i.of !== 'sub' ? [`own:${i.of}:${id}`] : T(ctx).refs(k);
    for (const ref of refs) {
        const d = descOf(ctx, ref);
        if (d)
            return { ref, text: d.text, n: d.title };
    }
    const t = (i === null || i === void 0 ? void 0 : i.ch) ? textsOf(ctx.rules).pick(i.ch, { id }) : undefined;
    return t ? { ref: k, text: t.f || t.s || '' } : undefined;
}
const alsoOf = (ctx, k, first) => (k.startsWith('rule:') ? T(ctx).refs(k) : []).filter((ref) => ref !== first).map((ref) => { var _a; return ({ ref, n: ((_a = descOf(ctx, ref)) === null || _a === void 0 ? void 0 : _a.title) || '' }); }).filter((x) => x.n);
const baseSay = (ctx) => `правила ${T(ctx).base(ctx.hero)} года`;
const diffSay = (ctx, k) => { const w = TABLE_WORDS[k]; return w ? `В правилах ${T(ctx).years(k).at(-1)} года: ${w.diff}.` : ''; };
function mineSay(ctx, k) {
    var _a, _b, _c, _d, _e;
    const s = ctx.sheet, id = k.slice(k.indexOf(':') + 1);
    if (!s)
        return '';
    const has = k.startsWith('feat:') ? s.feats.some((f) => f.id === id) : k.startsWith('sub:') ? Object.values(s.subs || {}).includes(id) : false;
    if (!has)
        return '';
    if (!taken(ctx, k))
        return 'У вашего героя это уже есть и останется.';
    if (k === 'feat:lucky')
        return `У вашего героя сейчас очков удачи: ${(_b = (_a = s.res['luck-points']) === null || _a === void 0 ? void 0 : _a.max) !== null && _b !== void 0 ? _b : 0}.`;
    if (T(ctx).years(k).length && k.endsWith('-armored'))
        return s.prof.armor.includes('shield') ? 'Ваш герой владеет щитом.' : `Ваш герой щитом не владеет: пока щит в руке, ${ctx.rules.play.shieldNoProf === 'no-ac' ? 'класс доспеха от него не растёт' : 'колдовать нельзя'}.`;
    const t = (_d = ctx.rules.features.get((_c = s.hooks) === null || _c === void 0 ? void 0 : _c['wild-surge'])) === null || _d === void 0 ? void 0 : _d.f.table;
    if (k === 'sub:wild-magic' && t)
        return `У вашего героя волна случается, когда на к20 выпало ${(_e = t.at) !== null && _e !== void 0 ? _e : 1}.`;
    return '';
}
function tableBlock(ctx, k) {
    const wrap = el('div', 'set-way tb-way'), years = T(ctx).years(k), line = answerLine();
    const NO = { v: 'no', n: 'Не берём' };
    const parts = years.length ? [...years.map((y) => ({ v: y, n: y })), ...(T(ctx).can(k, 'no') ? [NO] : [])] : [{ v: 'yes', n: 'Берём' }, NO];
    const sw = modeSwitch(parts, now(ctx, k), (v) => send(ctx, { k, v }, line.tell), { label: 'На вашем столе', hide: true, key: 'table' });
    const say = el('p', 'set-say'), mine = el('p', 'set-say tb-mine');
    mine.setAttribute('role', 'status');
    wrap.append(partHead('На вашем столе', { s: true }), sw, line.el, say, mine);
    return keep(wrap, () => {
        const v = now(ctx, k);
        modeShow(sw, v);
        const own = T(ctx).item(k), inside = (own === null || own === void 0 ? void 0 : own.kind) === 'cf' && !own.from;
        say.textContent = v === 'no' ? (inside ? 'Этого умения за вашим столом нет.' : 'Новым это не предлагается. Кто уже взял, у того останется.')
            : years.length ? diffSay(ctx, k) : inside ? 'Есть у всех, кому его даёт книга.' : 'Есть в выборах.';
        mine.textContent = mineSay(ctx, k);
        mine.hidden = !mine.textContent;
    });
}
export function thingPage(ctx, k) {
    var _a;
    const i = T(ctx).item(k);
    ctx.drawer.push({
        title: nameOf(ctx, k), sub: i ? [i.by, i.book ? (_a = BOOKS[i.book]) === null || _a === void 0 ? void 0 : _a.n : ''].filter(Boolean).join(' · ') : 'общее правило', self: true,
        body: (box) => {
            const text = el('div', 'tb-text');
            box.append(tableBlock(ctx, k), keep(text, () => {
                const d = textOf(ctx, k), more = alsoOf(ctx, k, d === null || d === void 0 ? void 0 : d.ref), was = [d === null || d === void 0 ? void 0 : d.text, ...more.map((x) => x.ref)].join();
                if (text.dataset.was === was)
                    return;
                text.dataset.was = was;
                text.replaceChildren();
                if (more.length && (d === null || d === void 0 ? void 0 : d.n) && d.n !== nameOf(ctx, k))
                    text.append(partHead(d.n, { s: true }));
                if (d)
                    sayMarked(text, d.text, { self: d.ref });
                if (more.length)
                    text.append(partHead('О чём ещё это правило', { s: true }), rowList(more.map((x) => pickRow(x.n, '', () => descSheet(ctx, x.ref), { go: true }))));
            }));
        },
    });
}
const valueSay = (ctx, k) => { const v = now(ctx, k); return v === 'no' ? 'не берём' : v === 'yes' ? 'берём' : v === 'part' ? 'по частям' : v; };
const BY_BOOK = new WeakMap();
function inBook(ctx, b) {
    let m = BY_BOOK.get(T(ctx));
    if (!m) {
        BY_BOOK.set(T(ctx), (m = new Map()));
        for (const i of T(ctx).items())
            if (i.book) {
                const list = m.get(i.book) || [];
                list.push(i);
                m.set(i.book, list);
            }
    }
    return m.get(b) || [];
}
const MAIN = ['tce', 'xge', 'mpmm', 'vgm', 'mtf', 'scag', 'ftd', 'eepc', 'vrgr', 'erlw', 'egw', 'ggr', 'mot', 'scc', 'aag', 'bgg', 'dsotdq', 'bmt'];
const CORE = new Set(['phb']);
const PARTS = ({ cls: 'Классы', cf: 'Умения классов', sub: 'Подклассы', feat: 'Черты', spell: 'Заклинания', race: 'Расы', bg: 'Предыстории', opt: 'Воззвания, приёмы, метамагия', item: 'Вещи' });
const partName = (p, list) => (p === 'cf' && !list.every((i) => i.of === 'cls' || i.of === 'sub') ? 'Остальное' : PARTS[p]);
const GROUPS = ({
    metamagic: 'Метамагия', invocation: 'Таинственные воззвания', 'pact-boon': 'Предмет договора', maneuver: 'Приёмы мастера боевых искусств', 'fighting-style': 'Боевые стили',
    'arcane-shot': 'Волшебные выстрелы', rune: 'Руны', 'elemental-discipline': 'Стихийные практики', 'artificer-infusion': 'Инфузии', 'land-terrain': 'Местность друида', 'bg-feature': 'Умения предысторий',
});
const offOf = (ctx, list) => list.filter((i) => !taken(ctx, i.k));
const stateOf = (ctx, list) => { const n = offOf(ctx, list).length; return !n ? 'yes' : n === list.length ? 'no' : 'part'; };
const names = (list) => list.map((i) => i.n).join(', ');
function bookSay(ctx, b) {
    const list = inBook(ctx, b), off = offOf(ctx, list);
    if (!off.length)
        return 'берём всю';
    if (off.length === list.length)
        return 'не берём';
    const on = list.filter((i) => !off.includes(i));
    return off.length <= 3 ? `берём, кроме: ${names(off)}` : on.length <= 3 ? `берём только: ${names(on)}` : 'берём по частям';
}
const bookSaid = (ctx, b) => Object.keys(said(ctx)).some((k) => { var _a; return (k.startsWith('book:') ? k.slice(5).split('/')[0] : (_a = T(ctx).item(k)) === null || _a === void 0 ? void 0 : _a.book) === b; });
function bookPage(ctx, b) {
    var _a;
    const all = inBook(ctx, b);
    const parts = Object.keys(PARTS).map((p) => ([p, all.filter((i) => i.kind === p)])).filter(([, xs]) => xs.length);
    ctx.drawer.push({
        title: ((_a = BOOKS[b]) === null || _a === void 0 ? void 0 : _a.n) || b, sub: 'что из неё берёт ваш стол', self: true,
        body: (box) => {
            box.append(threeWay(ctx, `book:${b}`, all, ['Вся', 'По частям', 'Не берём'], 'Книга на вашем столе', {
                yes: 'Всё из этой книги есть в выборах.', part: 'Откройте раздел ниже и отметьте, что берёте.', no: 'Из этой книги ничего не предлагается. Кто уже взял, у того останется.',
            }), partHead('Что в книге'), rowList(parts.map(([p, xs]) => {
                const r = pickRow(partName(p, xs), ' ', () => partPage(ctx, b, p, xs), { go: true, side: String(xs.length) });
                r.dataset.part = p;
                const s = r.querySelector('.pk-row-t > span');
                return keep(r, () => {
                    const off = offOf(ctx, xs);
                    if (s)
                        s.textContent = !off.length ? 'берём все' : off.length === xs.length ? 'не берём' : off.length <= 2 ? `кроме: ${names(off)}` : `берём ${xs.length - off.length} из ${xs.length}`;
                });
            })));
        },
    });
}
function threeWay(ctx, k, list, n, label, words) {
    const wrap = el('div', 'set-way'), line = answerLine(), say = el('p', 'set-say');
    const sw = modeSwitch([{ v: 'yes', n: n[0] }, { v: 'part', n: n[1] }, { v: 'no', n: n[2] }], stateOf(ctx, list), (v) => {
        if (v === 'part')
            say.textContent = words.part;
        else
            send(ctx, { k, v }, line.tell);
    }, { label, hide: true, key: 'book' });
    wrap.append(sw, line.el, say);
    return keep(wrap, () => { const v = stateOf(ctx, list); modeShow(sw, v); say.textContent = words[v]; });
}
const byName = (a, b) => a.n.localeCompare(b.n, 'ru');
function groupOf(ctx, i) {
    var _a;
    if (i.kind === 'spell')
        return [String(i.lvl), lvlTitle(i.lvl || 0)];
    if (i.kind === 'sub') {
        const n = ((_a = ctx.rules.classes.get(i.cls)) === null || _a === void 0 ? void 0 : _a.n) || '';
        return [n, n];
    }
    if (i.kind === 'opt') {
        const n = GROUPS[i.grp || ''] || 'Другое';
        return [n, n];
    }
    const n = [i.by, i.from].filter(Boolean).join(': ');
    return [n, n];
}
const groupsOf = (ctx, list, fold) => [...new Map(list.map((i) => groupOf(ctx, i)))].sort(([a], [b]) => a.localeCompare(b, 'ru')).map(([key, title]) => ({ key, title, ...(fold ? { fold } : { bare: true }) }));
function partPage(ctx, b, p, xs) {
    var _a;
    const list = p === 'item' ? [] : xs.filter((i) => i.of !== 'opt').sort(byName);
    ctx.drawer.push({
        title: partName(p, xs), sub: (_a = BOOKS[b]) === null || _a === void 0 ? void 0 : _a.n, self: true,
        body: (box) => {
            const whole = 'Всё из этого раздела берут или не берут вместе.', line = answerLine();
            box.append(threeWay(ctx, `book:${b}/${p}`, xs, ['Все', 'На выбор', 'Ни одного'], partName(p, xs), list.length ? {
                yes: 'Нажмите на плитку, чтобы снять. Знак «i» расскажет, что это.', part: 'Нажмите, чтобы взять или снять. Знак «i» расскажет, что это.', no: 'Нажмите на плитку, чтобы взять. Знак «i» расскажет, что это.',
            } : { yes: whole, part: whole, no: whole }), line.el);
            if (!list.length)
                return;
            const groups = groupsOf(ctx, list);
            box.append(pickList(`table.${p}`, list.map((i) => ({ el: flagTile(ctx, i, line.tell), n: i.n, g: groupOf(ctx, i)[0] })), { groups: groups.length > 1 ? groups : groups.map((g) => ({ key: g.key })) }));
        },
    });
}
function flagTile(ctx, i, tell) {
    const t = tileEl(tileOf(ctx, { kind: 'opt', id: i.k, n: i.n, gist: valueSay(ctx, i.k) }), (e) => {
        if ((e === null || e === void 0 ? void 0 : e.target) instanceof Element && e.target.closest('.tb-i'))
            thingPage(ctx, i.k);
        else
            send(ctx, { k: i.k, v: taken(ctx, i.k) ? 'no' : T(ctx).years(i.k).length ? T(ctx).base(ctx.hero) : 'yes' }, tell);
    });
    const sign = infoEl({ cls: 'tb-i' });
    sign.setAttribute('aria-label', `Что это: ${i.n}`);
    sign.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
    t.append(sign);
    t.dataset.key = i.k;
    return keep(t, () => { setHint(t, valueSay(ctx, i.k)); setPicked(t, taken(ctx, i.k)); });
}
function booksPage(ctx) {
    const late = T(ctx).list().next;
    const row = (b) => {
        var _a, _b;
        const r = pickRow(((_a = BOOKS[b]) === null || _a === void 0 ? void 0 : _a.n) || b, ' ', () => bookPage(ctx, b), { go: true }), s = r.querySelector('.pk-row-t > span');
        r.dataset.book = b;
        return { el: keep(r, () => { if (s)
                s.textContent = bookSay(ctx, b); r.classList.toggle('is-on', bookSaid(ctx, b)); }), n: ((_b = BOOKS[b]) === null || _b === void 0 ? void 0 : _b.n) || b, g: MAIN.includes(b) ? '' : late.books.includes(b) ? 'late' : 'more' };
    };
    const rest = Object.keys(T(ctx).list().books).filter((b) => !MAIN.includes(b) && !late.books.includes(b) && !CORE.has(b)).sort((a, b) => { var _a, _b; return (((_a = BOOKS[a]) === null || _a === void 0 ? void 0 : _a.n) || a).localeCompare(((_b = BOOKS[b]) === null || _b === void 0 ? void 0 : _b.n) || b, 'ru'); });
    ctx.drawer.push({
        title: 'Книги', sub: 'что берёт ваш стол', self: true,
        body: (box) => box.append(el('p', 'drawer-text', 'Книгу можно взять всю, по частям или не брать. «Книга игрока» у всех: из неё не берут только отдельные вещи.'), pickList('table.books', [...[...MAIN, ...late.books].filter((b) => inBook(ctx, b).length), ...rest].map(row), { rows: true, find: 'Найти книгу', groups: [{ key: '' }, { key: 'late', title: `Книги ${late.n} года`, bare: true }, { key: 'more', title: 'Приключения и другие книги', fold: true }] })),
    });
}
const SECTS = [
    ['cls', 'Классы и подклассы', ['cls', 'sub', 'opt']],
    ['feat', 'Черты', ['feat']],
    ['spell', 'Заклинания', ['spell']],
    ['origin', 'Расы и предыстории', ['race', 'bg']],
];
function sectSay(ctx, kinds, none) {
    const own = Object.keys(said(ctx)).filter((k) => kinds.includes(k.split(':')[0]));
    return own.length ? own.slice(0, 3).map((k) => `${nameOf(ctx, k)}: ${valueSay(ctx, k)}`).join(', ') + (own.length > 3 ? ` и ещё ${own.length - 3}` : '') : none;
}
function sectRow(ctx, id, n, say, open, on) {
    const r = pickRow(n, ' ', open, { go: true }), s = r.querySelector('.pk-row-t > span');
    r.dataset.sect = id;
    return keep(r, () => { if (s)
        s.textContent = say(); if (on)
        r.classList.toggle('is-on', on()); });
}
function rulesPage(ctx) {
    ctx.drawer.push({
        title: 'Общие правила', sub: 'одни на всю компанию', self: true,
        body: (box) => box.append(rowList(T(ctx).list().years.filter((k) => k.startsWith('rule:')).map((k) => {
            const r = pickRow(nameOf(ctx, k), diffSay(ctx, k), () => thingPage(ctx, k), { go: true, side: now(ctx, k) }), v = r.querySelector('.pk-row-s');
            r.dataset.key = k;
            return keep(r, () => { if (v)
                v.textContent = now(ctx, k); r.classList.toggle('is-on', Object.hasOwn(said(ctx), k)); });
        }))),
    });
}
function sectPage(ctx, id, title, kinds) {
    const list = T(ctx).items().filter((i) => kinds.includes(i.kind)).sort(byName), own = said(ctx);
    const { fresh: late, next } = T(ctx).list(), fresh = new Set(late);
    const head = (i) => (Object.hasOwn(own, i.k) ? 'own' : T(ctx).years(i.k).length ? 'two' : fresh.has(i.k) ? 'fresh' : '');
    const HEADS = ({ cls: 'Классы', feat: 'Остальные черты', race: 'Расы', bg: 'Предыстории' });
    const g = (i) => head(i) || HEADS[i.kind] || groupOf(ctx, i)[0];
    const rest = list.filter((i) => !head(i));
    const folds = [...new Set(kinds.flatMap((kind) => { const mine = rest.filter((i) => i.kind === kind); return HEADS[kind] ? (mine.length ? [HEADS[kind]] : []) : groupsOf(ctx, mine).map((x) => x.key); }))];
    const word = new Map(rest.map((i) => groupOf(ctx, i)));
    ctx.drawer.push({
        title, sub: 'правила стола', self: true,
        body: (box) => box.append(el('p', 'drawer-text', 'Нажмите, чтобы прочитать и решить.'), pickList(`table.sect.${id}`, list.map((i) => {
            const t = tileEl(tileOf(ctx, { kind: 'opt', id: i.k, n: i.n, gist: valueSay(ctx, i.k) }), () => thingPage(ctx, i.k));
            t.dataset.key = i.k;
            return { el: keep(t, () => { setHint(t, valueSay(ctx, i.k)); setPicked(t, Object.hasOwn(said(ctx), i.k)); }), n: i.n, g: g(i) };
        }), { seek: true, groups: [{ key: 'own', title: 'Решено за вашим столом', bare: true }, { key: 'two', title: 'Есть в двух версиях', bare: true }, { key: 'fresh', title: `Появилось в ${next.n} году`, fold: true }, ...folds.map((k) => ({ key: k, title: word.get(k) || k, fold: true }))] })),
    });
}
const HOUSE = [
    { kind: 'opt', k: 'feats', n: 'Черты', s: 'Там, где растут характеристики, вместо +2 можно взять черту.' },
    { kind: 'opt', k: 'multi', n: 'Второй класс', s: 'Новый уровень можно взять в другом классе, если хватает характеристик или мастер разрешил и так.' },
    { kind: 'rule', k: 'hp_avg', n: 'Хиты только средние', s: 'Кость хитов не бросают: каждый уровень даёт среднее.' },
    { kind: 'opt', k: 'swaps', n: 'Замены при росте', s: 'На уровнях, где растут характеристики, можно сменить метамагию, заговор, боевой стиль, приём или дар договора. Волшебник меняет заговор после отдыха.' },
    { kind: 'opt', k: 'firearms', n: 'Огнестрельное оружие', s: 'Кто владеет воинским оружием, владеет и огнестрельным: пистолями, мушкетами, ружьями.' },
];
const isOn = (ctx, r) => { var _a, _b; return (r.kind === 'opt' ? optOn(ctx.hero.house, r.k) : ((_b = (_a = ctx.hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b[r.k]) === true); };
const houseOn = (ctx) => HOUSE.filter((r) => isOn(ctx, r)).map((r) => r.n.charAt(0).toLowerCase() + r.n.slice(1)).join(', ');
function housePage(ctx) {
    ctx.drawer.push({
        title: 'Домашние правила', sub: 'что разрешил мастер', self: true,
        body: (box) => {
            const line = answerLine();
            box.append(el('p', 'drawer-text', 'Включайте то, что разрешил мастер. Уже взятые уровни от этого не изменятся.'), line.el, rowList(HOUSE.map((r) => {
                const b = pickRow(r.n, r.s, () => {
                    const wait = FIRST[ctx.unfinished];
                    if (wait) {
                        line.tell(wait, toFirst(ctx));
                        return;
                    }
                    const res = ctx.play({ t: 'house.set', [r.kind]: r.k, on: !isOn(ctx, r) });
                    if (!res.no)
                        ctx.redraw();
                    line.tell(res.no ? res.no.n : '');
                    repaint(ctx);
                }, { cls: 'gr-rule', side: ' ' }), side = b.querySelector('.pk-row-s');
                b.dataset.rule = r.k;
                return keep(b, () => { const on = isOn(ctx, r); if (side)
                    side.textContent = on ? 'включено' : 'выключено'; setPicked(b, on); });
            })));
        },
    });
}
function different(ctx) {
    var _a;
    const out = [], books = new Set(), lone = [];
    for (const k of Object.keys(said(ctx))) {
        const v = now(ctx, k), b = k.startsWith('book:') ? k.slice(5).split('/')[0] : ((_a = T(ctx).item(k)) === null || _a === void 0 ? void 0 : _a.book) || '';
        if (T(ctx).years(k).includes(v)) {
            if (v !== T(ctx).base(ctx.hero))
                out.push({ n: nameOf(ctx, k), s: `по правилам ${v} года`, open: () => thingPage(ctx, k) });
        }
        else if (b && !CORE.has(b))
            books.add(b);
        else
            lone.push({ n: nameOf(ctx, k), s: 'не берём', open: () => thingPage(ctx, k) });
    }
    return [...out, ...[...books].map((b) => { var _a; return ({ n: ((_a = BOOKS[b]) === null || _a === void 0 ? void 0 : _a.n) || b, s: bookSay(ctx, b), open: () => bookPage(ctx, b) }); }), ...lone];
}
export const tableSay = (ctx) => { const n = different(ctx).length, b = baseSay(ctx); return n ? `${b.charAt(0).toUpperCase() + b.slice(1)}, ${n} ${plural(n, 'исключение', 'исключения', 'исключений')}` : `Всё как в правилах ${T(ctx).base(ctx.hero)} года`; };
export function tableDoor(ctx) {
    const ic = el('span'), s = el('span');
    ic.append(lineIcon('rules'));
    return keep(doorBtn({ id: 'table', ic, n: 'Правила стола', s }, () => tableSheet(ctx)), () => { s.textContent = tableSay(ctx); });
}
export function tableLink(ctx) {
    const r = pickRow('Правила стола', ' ', () => tableSheet(ctx), { go: true }), s = r.querySelector('.pk-row-t > span');
    r.dataset.rules = '';
    return keep(r, () => { if (s)
        s.textContent = tableSay(ctx); });
}
export function tableSheet(ctx) {
    ctx.drawer.push({
        title: 'Правила стола', sub: 'как играет ваша компания', self: true,
        body: (box) => {
            const own = el('div'), foot = el('div', 'gm-foot'), line = answerLine();
            const base = el('p', 'drawer-text');
            base.append('Основа: ', el('b', '', baseSay(ctx)), '. Всё, что не отмечено ниже, работает по ней.');
            box.append(base, line.el, keep(own, () => {
                const list = different(ctx);
                own.replaceChildren(...(list.length ? [partHead('Не как в основе', { count: list.length }), rowList(list.map((x) => { const r = pickRow(x.n, x.s, x.open, { go: true }); r.classList.add('is-on'); return r; }))] : []));
            }), partHead('Выбрать своё'), rowList([
                sectRow(ctx, 'books', 'Книги', () => { const n = Object.keys(T(ctx).list().books).filter((b) => !CORE.has(b) && bookSaid(ctx, b)); return n.length ? n.slice(0, 2).map((b) => { var _a; return `${((_a = BOOKS[b]) === null || _a === void 0 ? void 0 : _a.n) || b}: ${bookSay(ctx, b)}`; }).join(', ') : 'Взять всю, по частям или не брать'; }, () => booksPage(ctx)),
                sectRow(ctx, 'rule', 'Общие правила', () => sectSay(ctx, ['rule'], 'Бой, оружие, отдых, состояния'), () => rulesPage(ctx)),
                ...SECTS.map(([id, n, kinds]) => sectRow(ctx, id, n, () => sectSay(ctx, kinds, 'Всё как в основе'), () => sectPage(ctx, id, n, kinds))),
                sectRow(ctx, 'house', 'Домашние правила', () => { const on = houseOn(ctx); return on ? `Включено: ${on}` : 'Черты, второй класс, хиты'; }, () => housePage(ctx)),
            ]), keep(foot, () => {
                if (!Object.keys(said(ctx)).length) {
                    foot.replaceChildren();
                    return;
                }
                if (foot.firstChild)
                    return;
                const b = riskBtn('Вернуть всё к основе', () => sureAsk(b, {
                    title: 'Вернуть всё к основе?', text: 'Все исключения уйдут, домашние правила останутся. Герой не изменится, пересчитаются только числа.', yes: 'Вернуть',
                    run: () => send(ctx, { k: '*' }, line.tell),
                }));
                foot.append(b);
            }));
        },
    });
}
