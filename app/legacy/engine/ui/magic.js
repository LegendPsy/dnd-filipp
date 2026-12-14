// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/magic.js
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { formNow } from './form.js';
import { roman, spellFacts } from './words.js';
import { openPinned, actLabel, costSign, spellLack } from './tabs/fight.js';
import { resKind, resClass, costPips } from './res.js';
import { raceGlyph } from './race-signs.js';
import { featureText } from '../../texts/ru/describe.js';
import { nameOf, itemSheet } from './tabs/bag.js';
import { tabIcon } from './magic-tabs.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
const CHOICE_FEAT = /^(asi|spellcasting(-.+)?|.+-extra-spells|sorcerous-origin|arcane-tradition|divine-domain|druid-circle|otherworldly-patron|.+-archetype|primal-path|bard-college|monastic-tradition|sacred-oath|ranger-archetype|roguish-archetype|martial-archetype|artificer-specialist|fighting-style|metamagic|eldritch-invocations|pact-boon)$/;
export const LAYOUTS = [
    { id: 'cost', n: 'По цене хода', s: 'Листы «Действием», «Бонусным действием», «Реакцией», «Свободно» (там же особенности), «Вне боя», потом предметы и книга. Удобно в бою: сразу видно, на что хватит хода.' },
    { id: 'kind', n: 'По видам', s: 'Умения, заклинания по кругам, книга, предметы, особенности — каждый вид со своего листа. Закладки у всех героев одинаковые.' },
    { id: 'dense', n: 'Плотно', s: 'Те же виды подряд, без пустых мест. Листов меньше всего, листать почти не нужно.' },
];
const LAYOUT_KEY = 'magic-layout';
export function gearIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'mg-gear-ic');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', 'M20.16 9.29 L22.93 9.56 L22.93 14.44 L20.16 14.71 L19.69 15.86 L21.46 18.00 L18.00 21.46 L15.86 19.69 L14.71 20.16 L14.44 22.93 L9.56 22.93 L9.29 20.16 L8.14 19.69 L6.00 21.46 L2.54 18.00 L4.31 15.86 L3.84 14.71 L1.07 14.44 L1.07 9.56 L3.84 9.29 L4.31 8.14 L2.54 6.00 L6.00 2.54 L8.14 4.31 L9.29 3.84 L9.56 1.07 L14.44 1.07 L14.71 3.84 L15.86 4.31 L18.00 2.54 L21.46 6.00 L19.69 8.14Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 1 0 7.2 0z');
    svg.append(path);
    return svg;
}
const spellCost = (rec) => (['action', 'bonus', 'reaction'].includes(rec.time) ? rec.time : 'long');
function pips(left, max, kind = 'pip-stone ' + resClass('pool')) {
    const box = el('span', 'mg-pips');
    if (max > 10) {
        box.append(el('b', 'mg-num', `${left}`), el('span', 'mg-of', ` из ${max}`));
        return box;
    }
    for (let i = 0; i < max; i++) {
        const p = el('i', `pip ${kind}`);
        if (i >= left)
            p.classList.add('is-spent');
        box.append(p);
    }
    return box;
}
export function magicOf(ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const s = ctx.sheet;
    const rules = ctx.rules;
    const acts = (s.acts || []);
    const own = new Set(acts.map((a) => a.res || a.id));
    const spellRes = new Set((s.spells || []).map((x) => x.res).filter(Boolean));
    const pools = new Map();
    for (const [id, r] of Object.entries(s.res || {})) {
        if (own.has(id) || spellRes.has(id))
            continue;
        pools.set(id, { id, n: r.n || ((_a = r.src) === null || _a === void 0 ? void 0 : _a.n) || id, left: r.left, max: r.max, acts: [], src: (_b = r.src) === null || _b === void 0 ? void 0 : _b.id, cls: (_c = r.src) === null || _c === void 0 ? void 0 : _c.cls });
    }
    const solo = [];
    const items = new Map();
    for (const a of acts) {
        if (((_d = a.src) === null || _d === void 0 ? void 0 : _d.kind) === 'item') {
            if (a.ok === false)
                continue;
            const uid = a.item || a.src.uid;
            const it = (((_e = ctx.hero.bag) === null || _e === void 0 ? void 0 : _e.items) || []).find((x) => x.uid === uid);
            if (!items.has(uid))
                items.set(uid, { uid, n: it ? nameOf(ctx, it) : a.src.n, acts: [], ch: (_f = s.charges) === null || _f === void 0 ? void 0 : _f[uid] });
            const x = items.get(uid);
            x === null || x === void 0 ? void 0 : x.acts.push(a);
            if (x && it && spendsSelf(a))
                x.q = (_g = it.n) !== null && _g !== void 0 ? _g : 1;
            continue;
        }
        const pay = (a.pay || []).find((p) => p.res && pools.has(p.res));
        const kin = [...pools.values()].find((p) => { var _a; return p.src && p.src === ((_a = a.src) === null || _a === void 0 ? void 0 : _a.id); });
        if (pay)
            (_h = pools.get(pay.res)) === null || _h === void 0 ? void 0 : _h.acts.push({ a, price: typeof pay.n === 'number' ? pay.n : null, per: typeof pay.n === 'string' && /^max\(1,\s*slot\)$/.test(pay.n) ? 'за круг' : '' });
        else if (kin)
            kin.acts.push({ a, price: null });
        else {
            const mate = ((_j = a.src) === null || _j === void 0 ? void 0 : _j.cls) && [...pools.values()].find((p) => p.cls === a.src.cls);
            if (mate)
                mate.acts.push({ a, price: null, own: true });
            else
                solo.push(a);
        }
    }
    const spells = new Map();
    for (const sp of s.spells || []) {
        const rec = rules.spells.get(sp.id);
        if (!rec)
            continue;
        if (!spells.has(sp.id))
            spells.set(sp.id, { rec, sp, srcs: [] });
        (_k = spells.get(sp.id)) === null || _k === void 0 ? void 0 : _k.srcs.push(sp);
    }
    const book = [];
    for (const [cls, list] of Object.entries(s.book || {})) {
        for (const id of (list)) {
            const rec = rules.spells.get(id);
            if (rec && !spells.has(id) && !book.some((b) => b.rec.id === id))
                book.push({ rec, cls });
        }
    }
    book.sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
    const srcIds = new Set(acts.map((a) => { var _a; return (_a = a.src) === null || _a === void 0 ? void 0 : _a.id; }));
    const feats = (s.feats || []).filter((f) => !srcIds.has(f.id) && !CHOICE_FEAT.test(f.id) && f.kind !== 'option');
    for (const p of pools.values())
        p.acts.sort((x, y) => Number(!!x.own) - Number(!!y.own));
    const out = {
        pools: [...pools.values()], solo, items: [...items.values()], book, feats,
        spells: [...spells.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru')),
        slots: (s.slots || []).filter((x) => x.max > 0), pact: s.pact,
        form: null,
    };
    const f = formNow(ctx);
    if (!f)
        return out;
    const poly = ((_m = (_l = rules.spells.get(f.via)) === null || _l === void 0 ? void 0 : _l.form) === null || _m === void 0 ? void 0 : _m.kind) === 'poly';
    out.form = { n: f.n, poly, cast: !!((_o = s.flags) === null || _o === void 0 ? void 0 : _o.castForm) && !poly };
    if (!out.form.cast) {
        out.spells = [];
        out.book = [];
    }
    if (poly) {
        out.pools = [];
        out.solo = [];
        out.feats = [];
        out.items = [];
    }
    const beast = (((_p = rules.creatures.get(f.id)) === null || _p === void 0 ? void 0 : _p.traits) || []).map((t) => ({ id: t.id, n: t.n, note: t.note, beast: true }));
    out.feats = [...beast, ...out.feats];
    return out;
}
function byKind(ctx, m) {
    const out = [];
    const actGroups = [];
    for (const p of m.pools)
        actGroups.push({ grid: 'mg-one', tiles: [poolCard(ctx, p)] });
    if (m.solo.length)
        actGroups.push({ grid: 'mg-two mg-acts2', tiles: m.solo.map((a) => actRow(ctx, a)) });
    if (actGroups.length)
        out.push({ key: 'acts', title: 'Умения', tab: 'Умения', kind: 'acts', groups: actGroups });
    if (m.spells.length)
        out.push({ key: 'spells', title: 'Заклинания', tab: 'Заклинания', kind: 'spells', groups: circleGroups(ctx, m, m.spells) });
    if (m.book.length)
        out.push(bookSection(ctx, m));
    if (m.items.length)
        out.push({ key: 'items', title: 'Предметы', tab: 'Предметы', kind: 'items', groups: [{ grid: 'mg-one', tiles: m.items.map((x) => itemCard(ctx, x)) }] });
    if (m.feats.length)
        out.push(featSection(ctx, m));
    return out;
}
function byCost(ctx, m) {
    const out = [];
    const T = ({ action: 'Действием', bonus: 'Бонусным действием', reaction: 'Реакцией', free: 'Без траты действия', long: 'Вне боя' });
    const TAB = ({ action: 'Действие', bonus: 'Бонусное', reaction: 'Реакция', free: 'Свободно', long: 'Вне боя' });
    const allActs = [...m.solo, ...m.pools.flatMap((p) => p.acts.map((x) => x.a))];
    for (const c of ['action', 'bonus', 'reaction', 'free', 'long']) {
        const sp = m.spells.filter((x) => spellCost(x.rec) === c);
        const ac = allActs.filter((a) => (a.cost || 'free') === c);
        const feats = c === 'free' ? m.feats : [];
        if (!sp.length && !ac.length && !feats.length)
            continue;
        const groups = [];
        if (ac.length)
            groups.push({ head: () => el('div', 'mg-ch', 'Умения'), grid: 'mg-two mg-acts2', tiles: ac.map((a) => actRow(ctx, a, true)) });
        groups.push(...circleGroups(ctx, m, sp));
        if (feats.length)
            groups.push({ head: () => el('div', 'mg-ch', 'Особенности — работают сами'), grid: 'mg-chips', tiles: feats.map((f) => featChip(ctx, f)) });
        out.push({ key: c, title: T[c], tab: TAB[c], kind: 'cost', groups });
    }
    if (m.items.length)
        out.push({ key: 'items', title: 'Предметы', tab: 'Предметы', kind: 'items', groups: [{ grid: 'mg-one', tiles: m.items.map((x) => itemCard(ctx, x)) }] });
    if (m.book.length)
        out.push(bookSection(ctx, m));
    return out;
}
function featSection(ctx, m) {
    return { key: 'feats', title: 'Особенности', tab: 'Особенности', kind: 'feats', note: 'Работают сами, без кнопки.', groups: [{ grid: 'mg-chips', tiles: m.feats.map((f) => featChip(ctx, f)) }] };
}
function bookSection(ctx, m) {
    const groups = [];
    for (const lvl of [...new Set(m.book.map((b) => b.rec.lvl))]) {
        groups.push({
            head: () => { const h = el('div', 'mg-ch mg-ch-book'); h.append(el('i', 'tk-lvl', roman(lvl)), el('span', '', ' круг')); return h; },
            grid: 'mg-two', tab: roman(lvl),
            tiles: m.book.filter((b) => b.rec.lvl === lvl).map((b) => bookRow(ctx, b)),
        });
    }
    return { key: 'book', title: 'Книга заклинаний', tab: 'Книга', kind: 'book', groups, note: `Записаны, но не подготовлены: ${m.book.length}. Ритуалы можно наложить прямо из книги.` };
}
function circleGroups(ctx, m, list) {
    const groups = [];
    for (const lvl of [...new Set(list.map((x) => x.rec.lvl))]) {
        const slot = m.slots.find((x) => x.lvl === lvl);
        groups.push({
            head: () => {
                var _a;
                const h = el('div', 'mg-ch');
                if (lvl)
                    h.append(el('i', 'tk-lvl', roman(lvl)));
                h.append(el('span', '', lvl ? ' круг' : 'Заговоры'));
                if (lvl && slot)
                    h.append(pips(slot.left, slot.max, 'pip-gem ' + resClass('slot')));
                else if (lvl && ((_a = m.pact) === null || _a === void 0 ? void 0 : _a.max))
                    h.append(pips(m.pact.left, m.pact.max, 'pip-gem ' + resClass('slot')));
                else if (!lvl)
                    h.append(el('small', '', 'без ячеек'));
                return h;
            },
            grid: 'mg-sps', tab: lvl ? roman(lvl) : 'Заговоры',
            tiles: list.filter((x) => x.rec.lvl === lvl).map((x) => spellTile(ctx, x)),
        });
    }
    return groups;
}
function poolCard(ctx, p) {
    var _a;
    const card = el('section', 'mg-pool');
    const h = el('div', 'mg-pool-h');
    h.append(el('b', '', p.n), pips(p.left, p.max, 'pip-stone ' + resClass(resKind(p.id))));
    card.append(h);
    if (p.acts.length) {
        const list = el('div', 'mg-pool-acts');
        for (const { a, price, own, per } of (p.acts)) {
            const b = btn('mg-chip', () => openPinned(ctx, { k: 'act', id: a.id }));
            b.dataset.act = a.id;
            const c = costSign(a.cost);
            if (c)
                b.append(c);
            b.append(el('span', '', actLabel(a)));
            const cp = price || per ? costPips(resKind(p.id), price || 1, per || undefined) : null;
            if (cp)
                b.append(cp);
            const r = own ? (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res || a.id] : null;
            if (r) {
                b.classList.add('is-own');
                b.append(pips(r.left, r.max, 'pip-stone ' + resClass(resKind(a.res || a.id))));
            }
            list.append(b);
        }
        card.append(list);
    }
    return card;
}
function actRow(ctx, a, from) {
    var _a, _b, _c, _d, _e;
    const b = btn('mg-act', () => openPinned(ctx, { k: 'act', id: a.id }) || ctx.drawer.show({ title: actLabel(a), body: (box) => say(box, a.note || '') }));
    b.dataset.act = a.id;
    const c = costSign(a.cost);
    b.append(c || el('i', 'cost cost-free'));
    const t = el('span', 'mg-act-t');
    const item = ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item';
    t.append(el('b', '', item && a.spell ? (((_b = ctx.rules.spells.get(a.spell)) === null || _b === void 0 ? void 0 : _b.n) || actLabel(a)) : actLabel(a)));
    if (from && item) {
        const it = spendsSelf(a) ? (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.uid === (a.item || a.src.uid)) : undefined;
        t.append(el('small', '', it ? `${a.src.n} · ${(_d = it.n) !== null && _d !== void 0 ? _d : 1}` : a.src.n));
    }
    b.append(t);
    const r = (_e = ctx.sheet.res) === null || _e === void 0 ? void 0 : _e[a.res || a.id];
    if (r)
        b.append(pips(r.left, r.max, 'pip-stone ' + resClass(resKind(a.res || a.id))));
    return b;
}
function spellTile(ctx, x) {
    var _a, _b, _c, _d;
    const { rec, sp } = x;
    const b = btn('mg-sp', () => openPinned(ctx, { k: 'spell', id: rec.id }));
    b.dataset.spell = rec.id;
    const h = el('span', 'mg-sp-h');
    const c = costSign(rec.time);
    if (c) {
        c.classList.add('mg-sp-c');
        b.classList.add('has-c');
        b.append(c);
    }
    h.append(el('b', 'mg-sp-n', rec.n));
    const srcs = ((_a = x.srcs) === null || _a === void 0 ? void 0 : _a.length) ? x.srcs : [sp];
    const marks = el('span', 'mg-sp-m');
    if (rec.lvl) {
        if (srcs.some((s) => s.how !== 'innate')) {
            const s = ctx.sheet;
            const on = (s.slots || []).some((y) => y.lvl >= rec.lvl && y.left > 0) || (((_b = s.pact) === null || _b === void 0 ? void 0 : _b.left) > 0 && s.pact.lvl >= rec.lvl);
            const m = el('i', 'mg-mk mg-mk-slot' + (on ? ' is-on' : ''));
            m.append(el('i', 'pip rs rs-slot' + (on ? '' : ' is-spent')));
            m.title = on ? 'Можно ячейкой' : 'Ячеек этого круга не осталось';
            marks.append(m);
        }
        for (const s of srcs.filter((y) => y.how === 'innate' && y.res)) {
            const r = (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[s.res];
            if (!r)
                continue;
            if (s.from === 'race') {
                const m = el('i', 'mg-mk mg-mk-race' + (r.left > 0 ? ' is-on' : ''));
                m.innerHTML = raceGlyph((_d = ctx.hero.build) === null || _d === void 0 ? void 0 : _d.race);
                m.title = r.left > 0 ? 'Бесплатный раз от расы' : 'Бесплатный раз потрачен';
                marks.append(m);
            }
            else
                marks.append(pips(r.left, r.max));
        }
    }
    b.append(h);
    if (spellLack(ctx, rec, sp))
        b.classList.add('is-spent');
    if (marks.childElementCount) {
        b.classList.add('has-m');
        b.append(marks);
    }
    const words = [];
    if (!c)
        words.push(spellFacts(rec).time || '');
    if (rec.conc)
        words.push('концентрация');
    if (rec.ritual)
        words.push('ритуал');
    const w = words.filter(Boolean).join(' · ');
    if (w)
        b.append(el('span', 'mg-sp-t', w));
    return b;
}
function bookRow(ctx, b, lvl) {
    const { rec } = b;
    const row = btn('mg-bk' + (rec.ritual ? ' is-ritual' : ''), () => bookSheet(ctx, rec));
    row.dataset.spell = rec.id;
    if (lvl)
        row.append(el('i', 'mg-bk-l', roman(rec.lvl)));
    row.append(el('span', '', rec.n));
    if (rec.ritual)
        row.append(el('small', '', 'ритуал'));
    return row;
}
function bookSheet(ctx, rec) {
    const f = spellFacts(rec);
    const t = spellTexts[rec.id];
    ctx.drawer.show({
        title: rec.n, sub: [`${roman(rec.lvl)} круг`, 'в книге, не подготовлено', rec.ritual ? 'ритуал' : ''].filter(Boolean).join(' · '),
        body: (box) => {
            const facts = el('dl', 'tk-facts');
            for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]])
                if (v)
                    facts.append(el('dt', '', k), el('dd', '', v));
            box.append(facts);
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            say(box, rec.ritual ? 'Можно наложить ритуалом прямо из книги: на 10 минут дольше, ячейка не тратится. Подготовить — после продолжительного отдыха.' : 'Подготовить его можно после продолжительного отдыха.');
        },
    });
}
export const spendsSelf = (a) => (a.pay || []).some((p) => p.item !== undefined);
export function nameCount(n, q) {
    const b = el('b', '', n);
    if (q !== undefined)
        b.append(el('span', 'mg-q', ` · ${q}`));
    return b;
}
function itemCard(ctx, x) {
    var _a;
    const card = el('section', 'mg-item');
    const h = btn('mg-item-h', () => itemSheet(ctx, x.uid));
    h.append(nameCount(x.n, x.q));
    if (x.ch)
        h.append(pips(x.ch.left, x.ch.max, 'pip-gem ' + resClass('charge')));
    card.append(h);
    const list = el('div', 'mg-pool-acts');
    for (const a of x.acts) {
        const b = btn('mg-chip', () => openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid));
        b.dataset.act = a.id;
        const c = costSign(a.cost);
        if (c)
            b.append(c);
        b.append(el('span', '', a.spell ? (((_a = ctx.rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n) || actLabel(a)) : actLabel(a)));
        list.append(b);
    }
    card.append(list);
    return card;
}
function featChip(ctx, f) {
    const b = btn('mg-ft', () => {
        const t = f.beast && f.note ? ({ s: f.note }) : featureText(f);
        ctx.drawer.show({ title: f.n, sub: f.beast ? 'особенность облика, работает сама' : 'работает само', body: (box) => { if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            else if (f.note)
                say(box, f.note); if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up); } });
    });
    b.dataset.feat = f.id;
    if (f.beast)
        b.classList.add('is-beast');
    b.textContent = f.n;
    return b;
}
export function mountMagic(app, ctx, opt = {}) {
    const kv = opt.kv || sessionStorage;
    const layer = el('div', 'mg-layer');
    layer.hidden = true;
    const dim = el('div', 'mg-dim');
    const panel = el('aside', 'mg');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Умения и магия');
    const body = el('div', 'mg-body');
    const layoutOf = () => { const v = kv.getItem(LAYOUT_KEY); return LAYOUTS.some((x) => x.id === v) ? (v) : 'cost'; };
    const gear = btn('mg-gear', () => ctx.drawer.show({
        title: 'Как разложить листы', sub: 'можно поменять в любой момент',
        body: (box) => {
            const list = el('div', 'mg-lays');
            for (const l of LAYOUTS) {
                const b = btn('mg-lay' + (l.id === layoutOf() ? ' is-on' : ''), () => {
                    kv.setItem(LAYOUT_KEY, l.id);
                    ctx.drawer.hide();
                    build();
                    go(Math.max(0, pages.findIndex((p) => p.key === kv.getItem(pinKey()))), false);
                });
                b.dataset.layout = l.id;
                b.append(el('b', '', l.n), el('span', '', l.s));
                list.append(b);
            }
            box.append(list);
        },
    }));
    gear.setAttribute('aria-label', 'Как разложить листы');
    gear.append(gearIcon());
    const tabs = el('nav', 'mg-tabs');
    tabs.dataset.rowFree = 'открытая закладка-лента длиннее остальных (выбор Алексея 2026-12-14)';
    tabs.setAttribute('aria-label', 'Листы');
    panel.append(el('i', 'mg-spine'), body, tabs, gear);
    layer.append(dim, panel);
    app.append(layer);
    const pinKey = () => `magic-pin:${ctx.hero.id || 'hero'}`;
    let open = false;
    let pages = [];
    let cur = 0;
    const close = () => {
        if (!open)
            return;
        open = false;
        layer.classList.remove('is-open');
        setTimeout(() => { if (!open && !peeked)
            layer.hidden = true; }, 260);
    };
    let peeked = false;
    const prep = () => {
        if (open || peeked)
            return;
        peeked = true;
        layer.hidden = false;
        build();
        const pin = kv.getItem(pinKey());
        const at = pin ? pages.findIndex((p) => p.key === pin) : -1;
        go(at < 0 ? 0 : at, false);
    };
    const unprep = () => {
        if (!peeked || open)
            return;
        peeked = false;
        layer.hidden = true;
    };
    const show = () => {
        var _a;
        if (peeked) {
            peeked = false;
            open = true;
            layer.classList.add('is-open');
            return;
        }
        layer.hidden = false;
        open = true;
        build();
        const pin = kv.getItem(pinKey());
        const at = pin ? pages.findIndex((p) => p.key === pin) : -1;
        go(at < 0 ? 0 : at, false);
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { var _a; if (open) {
            const k = (_a = pages[cur]) === null || _a === void 0 ? void 0 : _a.key;
            build();
            go(Math.max(0, pages.findIndex((p) => p.key === k)), false);
        } });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        build(); });
    let aim = -1;
    let aimT;
    const land = () => { aim = -1; clearTimeout(aimT); };
    const sync = () => {
        const i = Math.round(body.scrollTop / Math.max(1, body.clientHeight));
        if (i !== cur) {
            cur = i;
            mark();
        }
    };
    body.addEventListener('scroll', () => {
        if (aim >= 0) {
            if (Math.abs(body.scrollTop - aim * body.clientHeight) < 2)
                land();
            return;
        }
        sync();
    }, { passive: true });
    body.addEventListener('scrollend', () => { if (aim >= 0) {
        land();
        sync();
    } });
    body.addEventListener('pointerdown', land, { passive: true });
    function go(i, smooth = true) {
        cur = Math.max(0, Math.min(pages.length - 1, i));
        const top = cur * body.clientHeight;
        land();
        if (smooth && Math.abs(body.scrollTop - top) >= 2) {
            aim = cur;
            aimT = setTimeout(() => { land(); sync(); }, 900);
        }
        body.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
        mark();
    }
    function mark() {
        const pin = kv.getItem(pinKey());
        tabs.querySelectorAll('.mg-tab').forEach((t, i) => {
            var _a;
            t.classList.toggle('is-on', i === cur);
            t.classList.toggle('is-pin', ((_a = pages[i]) === null || _a === void 0 ? void 0 : _a.key) === pin);
        });
    }
    function build() {
        const m = magicOf(ctx);
        const lay = opt.variant || layoutOf();
        const secs = lay === 'cost' ? byCost(ctx, m) : byKind(ctx, m);
        const dense = lay === 'dense';
        if (m.form && secs[0]) {
            const back = m.form.poly ? 'Свои умения и заклинания вернутся вместе с твоим обликом.' : m.form.cast ? '' : 'Заклинания вернутся вместе с твоим обликом.';
            secs[0].note = [`В облике: ${m.form.n}.`, back, secs[0].note || ''].filter(Boolean).join(' ');
        }
        panel.dataset.layout = lay;
        body.replaceChildren();
        const made = [];
        if (!secs.length) {
            const p = el('div', 'mg-page');
            p.append(el('h2', 'mg-title', 'Умения и магия'), el('p', 'mg-note', 'У героя пока нет заклинаний и умений с кнопкой. Они появятся здесь сами, когда герой их получит.'));
            body.append(p);
            made.push({ key: 'none', tab: '', el: p, parts: [] });
        }
        for (const sec of secs) {
            let part = 0;
            let lvls = [];
            let names = new Map();
            const label = () => {
                var _a, _b;
                const pg = made[made.length - 1];
                let t = sec.tab;
                if (sec.kind === 'spells' && lvls.length)
                    t = lvls.length > 1 ? `${lvls[0] === 'Заговоры' ? '0' : lvls[0]}–${lvls[lvls.length - 1]}` : lvls[0];
                if (sec.kind === 'book' && lvls.length) {
                    const one = names.get(lvls[0]) || [];
                    t = lvls.length > 1 ? `Книга ${lvls[0]}–${lvls[lvls.length - 1]}` : `${lvls[0]} ${((_a = one[0]) === null || _a === void 0 ? void 0 : _a[0]) || ''}–${((_b = one[one.length - 1]) === null || _b === void 0 ? void 0 : _b[0]) || ''}`;
                }
                pg.parts[pg.parts.length - 1] = t;
                pg.tab = pg.parts[0];
            };
            const title = () => {
                const h = el('div', 'mg-ph');
                h.append(el('h2', 'mg-title', sec.title + (part ? ' · дальше' : '')));
                return h;
            };
            const newPage = (share = false) => {
                lvls = [];
                names = new Map();
                const lastPg = made[made.length - 1];
                if (share && lastPg && lastPg.key !== 'none') {
                    const h = title();
                    h.classList.add('is-next');
                    const note = !part && sec.note ? el('p', 'mg-note', sec.note) : null;
                    lastPg.el.append(h);
                    if (note)
                        lastPg.el.append(note);
                    if (used(lastPg.el) <= lastPg.el.clientHeight - 60) {
                        lastPg.parts.push(sec.tab);
                        part++;
                        return lastPg.el;
                    }
                    h.remove();
                    note === null || note === void 0 ? void 0 : note.remove();
                }
                const p = el('div', 'mg-page');
                p.dataset.kind = sec.kind;
                p.append(title());
                if (!part && sec.note)
                    p.append(el('p', 'mg-note', sec.note));
                body.append(p);
                made.push({ key: `${sec.key}:${part}`, tab: sec.tab, el: p, parts: [sec.tab] });
                part++;
                return p;
            };
            let page = newPage(dense);
            const over = () => page.scrollHeight > page.clientHeight + 1;
            for (const g of sec.groups) {
                const mk = (cont) => {
                    const box = el('div', 'mg-group');
                    if (g.head) {
                        const hd = g.head();
                        if (cont)
                            hd.classList.add('is-cont');
                        box.append(hd);
                    }
                    const grid = el('div', `mg-grid ${g.grid}`);
                    box.append(grid);
                    page.append(box);
                    if (g.tab && !lvls.includes(g.tab))
                        lvls.push(g.tab);
                    return { box, grid };
                };
                let { box, grid } = mk(false);
                for (const t of g.tiles) {
                    grid.append(t);
                    const nm = () => { if (g.tab)
                        names.set(g.tab, [...(names.get(g.tab) || []), t.textContent || '']); };
                    if (!over()) {
                        nm();
                        continue;
                    }
                    t.remove();
                    const started = grid.children.length > 0;
                    if (!started) {
                        box.remove();
                        if (g.tab)
                            lvls = lvls.filter((x) => x !== g.tab);
                    }
                    label();
                    page = newPage();
                    ({ box, grid } = mk(started));
                    grid.append(t);
                    nm();
                }
            }
            label();
        }
        pages = made;
        tabs.replaceChildren();
        const withTabs = pages.length >= (dense ? 2 : 3);
        panel.classList.toggle('has-tabs', withTabs);
        if (withTabs) {
            const sk = (p) => p.key.split(':')[0];
            const many = new Map();
            for (const p of pages)
                many.set(sk(p), (many.get(sk(p)) || 0) + 1);
            pages.forEach((p, i) => {
                var _a;
                const t = btn('mg-tab', () => {
                    if (i !== cur) {
                        go(i);
                        return;
                    }
                    if (kv.getItem(pinKey()) === p.key)
                        kv.removeItem(pinKey());
                    else
                        kv.setItem(pinKey(), p.key);
                    mark();
                });
                t.dataset.page = p.key;
                const k = sk(p);
                t.dataset.ic = k;
                const name = ((_a = (p.el.querySelector('.mg-title'))) === null || _a === void 0 ? void 0 : _a.textContent) || p.tab;
                t.setAttribute('aria-label', `${name}, лист ${i + 1}`);
                t.title = name;
                let sub = '';
                if (k === 'book' || k === 'spells')
                    sub = p.tab.replace(/^Книга\s*/, '').split(' ')[0].replace('Заговоры', '0');
                else if ((many.get(k) || 0) > 1)
                    sub = String(Number(p.key.split(':')[1] || 0) + 1);
                const face = el('span', 'mg-tab-f');
                face.append(tabIcon(k));
                t.append(face);
                if (sub)
                    t.append(el('b', 'mg-tab-n', sub));
                tabs.append(t);
            });
        }
        mark();
    }
    function used(p) {
        const last = (p.lastElementChild);
        if (!last)
            return 0;
        return last.getBoundingClientRect().bottom - p.getBoundingClientRect().top + parseFloat(getComputedStyle(p).paddingBottom);
    }
    return {
        open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep,
        refresh() { var _a; if (open) {
            const k = (_a = pages[cur]) === null || _a === void 0 ? void 0 : _a.key;
            build();
            go(Math.max(0, pages.findIndex((p) => p.key === k)), false);
        } },
    };
}
