// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/magic.js
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { formNow } from './form.js';
import { roman, spellFacts } from './words.js';
import { openPinned, actLabel, costSign, spellLack, isAuto, autoMark, COST_WORDS } from './tabs/fight.js';
import { resKind, resClass, resLook, costPips } from './res.js';
import { raceGlyph } from './race-signs.js';
import { featureText } from '../../texts/ru/describe.js';
import { nameOf, itemSheet } from './tabs/bag.js';
import { tabIcon } from './magic-tabs.js';
import { PACT_RES } from '../core/derive.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { srcRef, hasDesc, onName, originBox, descSheet } from './desc.js';
import { originOfFeat } from './origin.js';
const CHOICE_FEAT = /^(asi|spellcasting(-.+)?|.+-extra-spells|sorcerous-origin|arcane-tradition|divine-domain|druid-circle|otherworldly-patron|.+-archetype|primal-path|bard-college|monastic-tradition|sacred-oath|ranger-archetype|roguish-archetype|martial-archetype|artificer-specialist|fighting-style|metamagic|eldritch-invocations|pact-boon)$/;
const ACT_HINT = ({
    'lucky-pre': 'заранее', 'lucky-roll': 'после броска', 'lucky-foe': 'по вам атакуют', 'portent': 'любой бросок', 'portent-self': 'свой бросок',
});
let dupNames = new Set();
const drawerLabel = (a) => (dupNames.has(actLabel(a)) && ACT_HINT[a.id] ? `${actLabel(a)}: ${ACT_HINT[a.id]}` : actLabel(a));
export const LAYOUTS = [
    { id: 'kind', n: 'По видам', s: 'Умения, заклинания по кругам, книга, предметы, особенности — каждый вид своим разделом. Ленты внизу у всех героев одинаковые.' },
    { id: 'dense', n: 'Плотно', s: 'Все виды одним разделом подряд, без пустых мест. Листов меньше всего, листать почти не нужно.' },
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
function layoutIcon(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'mg-lay-ic');
    const rects = id === 'dense'
        ? [[4, 4.5, 16, 3.2], [4, 9.2, 16, 3.2], [4, 13.9, 16, 3.2], [4, 18.6, 10, 2.4]]
        : [[4, 4, 7, 7], [13, 4, 7, 7], [4, 13, 7, 7], [13, 13, 7, 7]];
    for (const [x, y, w, h] of rects) {
        const r = document.createElementNS(ns, 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', String(y));
        r.setAttribute('width', String(w));
        r.setAttribute('height', String(h));
        r.setAttribute('rx', '1.4');
        r.setAttribute('fill', 'currentColor');
        svg.append(r);
    }
    return svg;
}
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
        if (((_a = r.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item' || id === PACT_RES || rules.spells.has(id.split('@')[0]))
            continue;
        pools.set(id, { id, n: r.n || ((_b = r.src) === null || _b === void 0 ? void 0 : _b.n) || id, left: r.left, max: r.max, acts: [], src: (_c = r.src) === null || _c === void 0 ? void 0 : _c.id, cls: (_d = r.src) === null || _d === void 0 ? void 0 : _d.cls });
    }
    const solo = [];
    const items = new Map();
    for (const a of acts) {
        if (((_e = a.src) === null || _e === void 0 ? void 0 : _e.kind) === 'item') {
            if (a.ok === false)
                continue;
            const uid = a.item || a.src.uid;
            const it = (((_f = ctx.hero.bag) === null || _f === void 0 ? void 0 : _f.items) || []).find((x) => x.uid === uid);
            if (!items.has(uid))
                items.set(uid, { uid, n: it ? nameOf(ctx, it) : a.src.n, acts: [], ch: (_g = s.charges) === null || _g === void 0 ? void 0 : _g[uid] });
            const x = items.get(uid);
            x === null || x === void 0 ? void 0 : x.acts.push(a);
            if (x && it && spendsSelf(a))
                x.q = (_h = it.n) !== null && _h !== void 0 ? _h : 1;
            continue;
        }
        const payRes = (p) => ([]).concat(p.res || []).find((id) => pools.has(id)) || '';
        const pay = (a.pay || []).find((p) => payRes(p));
        const kin = [...pools.values()].find((p) => { var _a; return p.src && p.src === ((_a = a.src) === null || _a === void 0 ? void 0 : _a.id); });
        if (pay)
            (_j = pools.get(payRes(pay))) === null || _j === void 0 ? void 0 : _j.acts.push({ a, price: typeof pay.n === 'number' ? pay.n : null, per: typeof pay.n === 'string' && /^max\(1,\s*slot\)$/.test(pay.n) ? 'за круг' : '' });
        else if (kin)
            kin.acts.push({ a, price: null });
        else
            solo.push(a);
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
    var _a, _b;
    const out = [];
    const seenN = new Set();
    dupNames = new Set();
    for (const a of [...m.pools.flatMap((p) => p.acts.map((x) => x.a)), ...m.solo]) {
        const n = actLabel(a);
        if (seenN.has(n))
            dupNames.add(n);
        seenN.add(n);
    }
    const actGroups = [];
    for (const p of m.pools)
        actGroups.push({ grid: 'mg-one', tiles: [poolCard(ctx, p)] });
    const byCls = new Map();
    for (const a of m.solo) {
        const k = ((_a = a.src) === null || _a === void 0 ? void 0 : _a.cls) || '';
        if (!byCls.has(k))
            byCls.set(k, []);
        byCls.get(k).push(a);
    }
    const clsKeys = [...byCls.keys()].sort((x, y) => Number(!x) - Number(!y));
    const named = clsKeys.filter(Boolean).length;
    for (const k of clsKeys) {
        const n = k ? ((_b = ctx.rules.classes.get(k)) === null || _b === void 0 ? void 0 : _b.n) || '' : '';
        const head = n && (named > 1 || m.pools.length) ? () => { const h = el('div', 'mg-ch'); h.append(el('span', '', n)); return h; } : undefined;
        actGroups.push({ head, grid: 'mg-two mg-acts2', tiles: byCls.get(k).map((a) => actRow(ctx, a)) });
    }
    if (actGroups.length)
        out.push({ key: 'acts', title: 'Умения', tab: 'Умения', kind: 'acts', groups: actGroups });
    if (m.spells.length)
        out.push({ key: 'spells', title: 'Заклинания', tab: 'Заклинания', kind: 'spells', groups: circleGroups(ctx, m, m.spells) });
    if (m.book.length)
        out.push(bookSection(ctx, m));
    if (m.items.length)
        out.push({ key: 'items', title: 'Предметы', tab: 'Предметы', kind: 'items', groups: [{ grid: 'mg-two mg-items', tiles: m.items.map((x) => itemCard(ctx, x)) }] });
    if (m.feats.length)
        out.push(featSection(ctx, m));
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
    var _a, _b, _c, _d, _e, _f;
    const card = el('section', 'mg-pool');
    const ref = p.acts.length ? undefined : srcRef(ctx, (_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[p.id]) === null || _b === void 0 ? void 0 : _b.src);
    const h = ref && hasDesc(ctx, ref) ? btn('mg-pool-h is-read', () => descSheet(ctx, ref)) : el('div', 'mg-pool-h');
    h.append(el('b', '', p.n), pips(p.left, p.max, 'pip-stone ' + resLook(p.id, (_d = (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[p.id]) === null || _d === void 0 ? void 0 : _d.src)));
    card.append(h);
    if (p.acts.length) {
        const list = el('div', 'mg-pool-acts');
        for (const { a, price, per } of (p.acts)) {
            const b = btn('mg-chip', () => openPinned(ctx, { k: 'act', id: a.id }));
            b.dataset.act = a.id;
            const auto = isAuto(ctx, a);
            const c = auto ? null : costSign(a.cost);
            if (c)
                b.append(c);
            b.append(el('span', '', drawerLabel(a)));
            if (auto) {
                b.classList.add('is-auto');
                b.append(autoMark());
            }
            const cp = price || per ? costPips(resKind(p.id), price || 1, per || undefined, p.id, (_f = (_e = ctx.sheet.res) === null || _e === void 0 ? void 0 : _e[p.id]) === null || _f === void 0 ? void 0 : _f.src) : null;
            if (cp)
                b.append(cp);
            list.append(b);
        }
        card.append(list);
    }
    return card;
}
function srcName(ctx, src) {
    const ref = srcRef(ctx, src);
    if (!ref || !hasDesc(ctx, ref))
        return document.createTextNode((src === null || src === void 0 ? void 0 : src.n) || '');
    const w = el('span', 'desc-link src-link', src.n || '');
    w.setAttribute('role', 'button');
    w.tabIndex = 0;
    w.dataset.desc = ref;
    return w;
}
function actRow(ctx, a, from) {
    var _a, _b, _c, _d, _e;
    const b = btn('mg-act', (e) => { if (onName(e))
        return; openPinned(ctx, { k: 'act', id: a.id }) || ctx.drawer.show({ title: actLabel(a), body: (box) => say(box, a.note || '') }); });
    b.dataset.act = a.id;
    const auto = isAuto(ctx, a);
    const c = auto ? null : costSign(a.cost);
    b.append(c || el('i', 'cost cost-free'));
    if (auto)
        b.classList.add('is-auto');
    const t = el('span', 'mg-act-t');
    const item = ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item';
    t.append(el('b', '', item && a.spell ? (((_b = ctx.rules.spells.get(a.spell)) === null || _b === void 0 ? void 0 : _b.n) || actLabel(a)) : drawerLabel(a)));
    if (from && item) {
        const it = spendsSelf(a) ? (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.uid === (a.item || a.src.uid)) : undefined;
        const sm = el('small', '');
        sm.append(srcName(ctx, a.src), it ? ` · ${(_d = it.n) !== null && _d !== void 0 ? _d : 1}` : '');
        t.append(sm);
    }
    b.append(t);
    const r = (_e = ctx.sheet.res) === null || _e === void 0 ? void 0 : _e[a.res || a.id];
    if (r)
        b.append(pips(r.left, r.max, 'pip-stone ' + resLook(a.res || a.id, r.src)));
    if (auto)
        b.append(autoMark());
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
                marks.append(pips(r.left, r.max, 'pip-stone ' + resLook(s.res, r.src)));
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
const itemActName = (ctx, a) => { var _a; return (a.spell ? (((_a = ctx.rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n) || actLabel(a)) : actLabel(a)); };
function itemCard(ctx, x) {
    if (x.acts.length === 1) {
        const a = x.acts[0];
        const t = btn('mg-item mg-item-one', () => openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid));
        t.dataset.act = a.id;
        const c = costSign(a.cost);
        if (c)
            t.append(c);
        const body = el('span', 'mg-item-t');
        const h = el('span', 'mg-item-h');
        h.append(nameCount(x.n.replace(/(\d) (круг)/g, '$1\u00a0$2'), x.q));
        body.append(h);
        const an = itemActName(ctx, a);
        const same = an.toLowerCase().replace(/ё/g, 'е') === x.n.toLowerCase().replace(/ё/g, 'е');
        if (!same)
            body.append(el('small', 'mg-item-a', an));
        if (x.ch)
            body.append(pips(x.ch.left, x.ch.max, 'pip-gem ' + resClass('charge')));
        t.append(body);
        return t;
    }
    const card = el('section', 'mg-item mg-item-many');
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
        b.append(el('span', '', itemActName(ctx, a)));
        list.append(b);
    }
    card.append(list);
    return card;
}
function featChip(ctx, f) {
    const b = btn('mg-ft', () => {
        const t = f.beast && f.note ? ({ s: f.note }) : featureText(f);
        const og = f.beast ? null : originOfFeat(ctx, f);
        ctx.drawer.show({ title: f.n, sub: f.beast ? 'особенность облика, работает сама' : `${(og === null || og === void 0 ? void 0 : og.kind) || 'умение'} · работает само`, body: (box) => { const o = originBox(ctx, og || undefined, f.n); if (o)
                box.append(o); if (t === null || t === void 0 ? void 0 : t.f)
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
    const view = el('div', 'mg-view');
    const track = el('div', 'mg-track');
    view.append(track);
    const layoutOf = () => { const v = kv.getItem(LAYOUT_KEY); return LAYOUTS.some((x) => x.id === v) ? (v) : 'kind'; };
    const layCoin = btn('mg-coin mg-laycoin', () => {
        const next = layoutOf() === 'kind' ? 'dense' : 'kind';
        kv.setItem(LAYOUT_KEY, next);
        setLay(true);
        build();
        start();
    });
    const layIn = el('span', 'mg-coin-in');
    const layF = el('span', 'mg-face is-front');
    const layB = el('span', 'mg-face is-back');
    layF.append(layoutIcon('kind'));
    layB.append(layoutIcon('dense'));
    layIn.append(layF, layB);
    layCoin.append(layIn);
    const setLay = (flip) => {
        const l = LAYOUTS.find((x) => x.id === layoutOf()) || LAYOUTS[0];
        const back = l.id === 'dense';
        layCoin.dataset.layout = l.id;
        layCoin.setAttribute('aria-label', `Раскладка: ${l.n}. Нажмите — ${back ? 'По видам' : 'Плотно'}`);
        layCoin.title = l.n;
        layCoin.classList.toggle('is-back', back);
        layIn.classList.remove('flip-to-back', 'flip-to-front');
        if (flip) {
            void layIn.offsetWidth;
            layIn.classList.add(back ? 'flip-to-back' : 'flip-to-front');
        }
    };
    setLay();
    if (opt.variant)
        layCoin.hidden = true;
    const filt = el('div', 'mg-filters');
    filt.setAttribute('role', 'group');
    filt.setAttribute('aria-label', 'Подсветить по цене хода');
    let hl = '';
    const setHl = (k) => {
        hl = hl === k ? '' : k;
        if (hl)
            panel.dataset.hl = hl;
        else
            delete panel.dataset.hl;
        for (const c of filt.children)
            c.setAttribute('aria-pressed', String((c).dataset.c === hl));
    };
    for (const k of (['action', 'bonus', 'reaction'])) {
        const c = btn('mg-coin mg-fcoin', () => setHl(k));
        c.dataset.c = k;
        c.setAttribute('aria-pressed', 'false');
        c.setAttribute('aria-label', `Подсветить: ${COST_WORDS[k]}`);
        c.title = COST_WORDS[k];
        const f = el('span', 'mg-face is-front');
        const sign = costSign(k);
        if (sign)
            f.append(sign);
        c.append(f);
        filt.append(c);
    }
    const tabs = el('nav', 'mg-tabs');
    tabs.dataset.rowFree = 'открытая закладка-лента длиннее остальных (выбор Алексея 2026-12-14)';
    tabs.setAttribute('aria-label', 'Разделы');
    panel.append(el('i', 'mg-spine'), view, tabs, layCoin, filt);
    layer.append(dim, panel);
    app.append(layer);
    const hid = () => ctx.hero.id || 'hero';
    const pinKey = () => `magic-pin:${hid()}`;
    const pagePinKey = (sec) => `magic-pin-page:${hid()}:${sec}`;
    let open = false;
    let secs = [];
    let cur = 0;
    const close = () => {
        if (!open)
            return;
        open = false;
        layer.classList.remove('is-open');
        if (hl)
            setHl(hl);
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
        start();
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
        start();
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (open)
            keep(); });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        keep(); });
    function start() {
        const pin = (kv.getItem(pinKey()) || '').split(':')[0];
        const at = secs.findIndex((s) => s.key === pin);
        goSec(at < 0 ? 0 : at, false);
    }
    function keep() {
        var _a, _b, _c;
        const k = (_a = secs[cur]) === null || _a === void 0 ? void 0 : _a.key;
        const a = (_c = (_b = secs[cur]) === null || _b === void 0 ? void 0 : _b.pages[secs[cur].cur]) === null || _c === void 0 ? void 0 : _c.anchor;
        build();
        const i = Math.max(0, secs.findIndex((s) => s.key === k));
        goSec(i, false, a);
    }
    const pageOf = (s, anchor) => (anchor ? s.pages.findIndex((p) => p.anchor === anchor || p.tags.includes(anchor)) : -1);
    function goSec(i, smooth = true, anchor) {
        cur = Math.max(0, Math.min(secs.length - 1, i));
        track.classList.toggle('is-still', !smooth);
        track.style.transform = `translateX(${-cur * 100}%)`;
        const s = secs[cur];
        if (s) {
            let at = pageOf(s, anchor);
            if (at < 0)
                at = pageOf(s, kv.getItem(pagePinKey(s.key)));
            goPage(s, at < 0 ? 0 : at, false);
        }
        if (!smooth)
            requestAnimationFrame(() => track.classList.remove('is-still'));
        mark();
    }
    function goPage(s, i, smooth = true) {
        s.cur = Math.max(0, Math.min(s.pages.length - 1, i));
        const top = s.cur * s.body.clientHeight;
        land(s);
        if (smooth && Math.abs(s.body.scrollTop - top) >= 2) {
            s.aim = s.cur;
            s.aimT = setTimeout(() => { land(s); sync(s); }, 900);
        }
        s.body.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
        mark();
    }
    const land = (s) => { s.aim = -1; clearTimeout(s.aimT); };
    const sync = (s) => {
        const i = Math.round(s.body.scrollTop / Math.max(1, s.body.clientHeight));
        if (i !== s.cur) {
            s.cur = i;
            mark();
        }
    };
    function mark() {
        const pin = (kv.getItem(pinKey()) || '').split(':')[0];
        tabs.querySelectorAll('.mg-tab').forEach((t, i) => {
            var _a;
            t.classList.toggle('is-on', i === cur);
            t.classList.toggle('is-pin', ((_a = secs[i]) === null || _a === void 0 ? void 0 : _a.key) === pin);
        });
        for (const s of secs) {
            if (!s.rtabs)
                continue;
            const pp = kv.getItem(pagePinKey(s.key));
            s.rtabs.querySelectorAll('.mg-rt').forEach((t, i) => {
                var _a;
                t.classList.toggle('is-on', i === s.cur);
                t.classList.toggle('is-pin', !!pp && ((_a = s.pages[i]) === null || _a === void 0 ? void 0 : _a.anchor) === pp);
                if (i === s.cur && s.rtabs && s.rtabs.scrollHeight > s.rtabs.clientHeight) {
                    const r = (t), box = s.rtabs;
                    if (r.offsetTop < box.scrollTop)
                        box.scrollTop = r.offsetTop - 8;
                    else if (r.offsetTop + r.offsetHeight > box.scrollTop + box.clientHeight)
                        box.scrollTop = r.offsetTop + r.offsetHeight - box.clientHeight + 8;
                }
            });
        }
        secs.forEach((s, i) => s.el.toggleAttribute('inert', i !== cur));
    }
    function sections() {
        const m = magicOf(ctx);
        const lay = opt.variant || layoutOf();
        panel.dataset.layout = lay;
        let list = byKind(ctx, m);
        if (m.form && list[0]) {
            const back = m.form.poly ? 'Свои умения и заклинания вернутся вместе с вашим обликом.' : m.form.cast ? '' : 'Заклинания вернутся вместе с вашим обликом.';
            list[0].note = [`В облике: ${m.form.n}.`, back, list[0].note || ''].filter(Boolean).join(' ');
        }
        if (lay === 'dense' && list.length) {
            const groups = [];
            list.forEach((sec, si) => sec.groups.forEach((g, gi) => {
                if (gi) {
                    groups.push(g);
                    return;
                }
                groups.push({ ...g, head: () => {
                        const w = el('div', 'mg-kindh');
                        const h = el('div', 'mg-ph' + (si ? ' is-next' : ''));
                        h.append(el('h2', 'mg-title', sec.title));
                        w.append(h);
                        if (sec.note)
                            w.append(el('p', 'mg-note', sec.note));
                        if (g.head)
                            w.append(g.head());
                        return w;
                    } });
            }));
            list = [{ key: 'all', title: '', tab: 'Всё', kind: 'all', groups }];
        }
        return list;
    }
    function build() {
        const list = sections();
        track.replaceChildren();
        secs = [];
        if (!list.length) {
            const s = newSec({ key: 'none', title: 'Умения и магия', tab: '', kind: 'none', groups: [] });
            const p = s.pages[0].el;
            p.append(el('p', 'mg-note', 'У героя пока нет заклинаний и умений с кнопкой. Они появятся здесь сами, когда герой их получит.'));
        }
        for (const sec of list) {
            let s = newSec(sec);
            if (s.pages.length > 1) {
                secs.pop();
                s.el.remove();
                s = newSec(sec, true);
            }
        }
        tabs.replaceChildren();
        panel.classList.toggle('has-tabs', secs.length > 1);
        if (secs.length > 1) {
            secs.forEach((s, i) => {
                const t = btn('mg-tab', () => {
                    if (i !== cur) {
                        goSec(i);
                        return;
                    }
                    if ((kv.getItem(pinKey()) || '').split(':')[0] === s.key)
                        kv.removeItem(pinKey());
                    else
                        kv.setItem(pinKey(), s.key);
                    mark();
                });
                t.dataset.page = s.key;
                t.dataset.ic = s.key;
                t.setAttribute('aria-label', s.title);
                t.title = s.title;
                const face = el('span', 'mg-tab-f');
                face.append(tabIcon(s.key));
                t.append(face);
                tabs.append(t);
            });
        }
    }
    function newSec(sec, withR = false) {
        const box = el('section', 'mg-sec');
        box.dataset.sec = sec.key;
        const body = el('div', 'mg-body');
        box.append(body);
        const rtabs = withR ? el('nav', 'mg-rtabs') : null;
        if (rtabs) {
            rtabs.setAttribute('aria-label', 'Листы раздела');
            box.append(rtabs);
            box.classList.add('has-r');
        }
        track.append(box);
        const s = { key: sec.key, title: sec.title || 'Умения и магия', el: box, body, rtabs, pages: [], cur: 0, aim: -1 };
        secs.push(s);
        const newPage = () => {
            const p = el('div', 'mg-page');
            p.dataset.kind = sec.kind;
            const n = s.pages.length;
            if (sec.title) {
                const h = el('div', 'mg-ph');
                h.append(el('h2', 'mg-title', sec.title + (n ? ' · дальше' : '')));
                p.append(h);
            }
            else
                p.classList.add('is-bare');
            if (!n && sec.note)
                p.append(el('p', 'mg-note', sec.note));
            body.append(p);
            const pg = { el: p, tags: [], anchor: '' };
            s.pages.push(pg);
            return pg;
        };
        let page = newPage();
        const over = () => page.el.scrollHeight > page.el.clientHeight + 1;
        const mk = (g, cont) => {
            const gb = el('div', 'mg-group');
            if (g.head) {
                const hd = g.head();
                if (cont)
                    hd.classList.add('is-cont');
                gb.append(hd);
            }
            const grid = el('div', `mg-grid ${g.grid}`);
            gb.append(grid);
            page.el.append(gb);
            return { gb, grid };
        };
        const tagOn = (pg, tag) => { if (tag && !pg.tags.includes(tag))
            pg.tags.push(tag); };
        sec.groups.forEach((g, gi) => {
            const tag = g.tab || `#${gi}`;
            let { gb, grid } = mk(g, false);
            grid.append(...g.tiles);
            if (!over()) {
                tagOn(page, tag);
                return;
            }
            if (page.el.querySelectorAll('.mg-group').length > 1) {
                gb.remove();
                page = newPage();
                page.el.append(gb);
                if (!over()) {
                    tagOn(page, tag);
                    return;
                }
            }
            grid.replaceChildren();
            const parts = [page];
            for (const t of g.tiles) {
                grid.append(t);
                if (!over() || grid.children.length === 1)
                    continue;
                t.remove();
                page = newPage();
                parts.push(page);
                ({ gb, grid } = mk(g, true));
                grid.append(t);
            }
            parts.forEach((pg, k) => {
                tagOn(pg, tag);
                if (parts.length > 1)
                    pg.part = { tag, k: k + 1, n: parts.length };
            });
        });
        for (const pg of s.pages)
            pg.anchor = pg.part && pg.tags[0] === pg.part.tag ? `${pg.part.tag}@${pg.part.k}` : (pg.tags[0] || '');
        s.pages.forEach((pg, i) => { if (!pg.anchor)
            pg.anchor = `@${i}`; });
        body.addEventListener('scroll', () => {
            if (s.aim >= 0) {
                if (Math.abs(body.scrollTop - s.aim * body.clientHeight) < 2)
                    land(s);
                return;
            }
            sync(s);
        }, { passive: true });
        body.addEventListener('scrollend', () => { if (s.aim >= 0) {
            land(s);
            sync(s);
        } });
        body.addEventListener('pointerdown', () => land(s), { passive: true });
        if (rtabs)
            s.pages.forEach((pg, i) => rtabs.append(rtab(s, pg, i)));
        return s;
    }
    function rtab(s, pg, i) {
        const circles = pg.tags.filter((t) => !t.startsWith('#')).map((t) => (t === 'Заговоры' ? 'Заг' : t));
        const label = circles.length ? (circles.length > 1 ? `${circles[0]}–${circles[circles.length - 1]}` : circles[0]) : String(i + 1);
        const part = pg.part && circles.length ? `${pg.part.k}/${pg.part.n}` : '';
        const t = btn('mg-rt', () => {
            if (i !== s.cur) {
                goPage(s, i);
                return;
            }
            const k = pagePinKey(s.key);
            if (kv.getItem(k) === pg.anchor)
                kv.removeItem(k);
            else
                kv.setItem(k, pg.anchor);
            mark();
        });
        t.dataset.anchor = pg.anchor;
        t.setAttribute('aria-label', `${circles.length ? (circles.length > 1 ? `круги ${label}` : label === 'Заг' ? 'заговоры' : `${label} круг`) : `лист ${label}`}${part ? `, часть ${part}` : ''}`);
        const words = el('b', 'mg-rt-t');
        const ends = circles.length > 1 ? [circles[0], '–', circles[circles.length - 1]] : [label];
        for (const w of ends)
            words.append(el('span', w === '–' ? 'mg-rt-d' : '', w));
        t.append(words);
        if (part)
            t.append(el('small', 'mg-rt-p', part));
        return t;
    }
    return {
        open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep,
        refresh() { if (open)
            keep(); },
    };
}
