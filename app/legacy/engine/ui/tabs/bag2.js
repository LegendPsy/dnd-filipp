// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/bag2.js
import { icon, lineIcon } from '../icons.js';
import { num, pounds, plural } from '../words.js';
import { el, btn } from './parts.js';
import { tileOf, tileEl } from '../tile.js';
import { markPlace, wholeWords } from '../place.js';
import { GROUPS, COLLATOR, shelfOf, carried, matches, rowName, moneySheet, loadSheet, compNeeds, compSheet, handSheet, addSheet, itemSheet, holdPinItem, } from './bag.js';
const VIEW = { hero: '', q: '', top: 0 };
const TAB = {
    hand: { n: 'Рядом', ic: '' }, use: { n: 'Расход', ic: 'potion' }, magic: { n: 'Магия', ic: 'wondrous' }, arms: { n: 'Оружие', ic: 'sword' },
    treasure: { n: 'Ценное', ic: 'gem' }, other: { n: 'Прочее', ic: 'pack' },
};
const MANY = 8;
const COIN_N = ({ gp: 'Золото', pp: 'Платина', ep: 'Электрум', sp: 'Серебро', cp: 'Медь' });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function mountBag2(pane, ctx) {
    var _a, _b;
    if (VIEW.hero !== ctx.hero.id)
        Object.assign(VIEW, { hero: ctx.hero.id, q: '', top: 0 });
    const box = el('div', 'bag b2 ft-new');
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const pins = new Set((((_b = ctx.hero.prefs) === null || _b === void 0 ? void 0 : _b.pins) || []).filter((p) => p.k === 'item').map((p) => p.id));
    const list = el('div', 'b2-list');
    const tabs = el('nav', 'b2-tabs');
    tabs.setAttribute('aria-label', 'Полки сумки');
    const leaf = el('div', 'b2-leaf');
    leaf.append(list, tabs);
    box.append(topRow(ctx), findRow(ctx, () => { VIEW.top = 0; build(); }), leaf);
    pane.append(box);
    let secs = [];
    let cur = 0;
    let held = -1;
    function shelves() {
        const q = VIEW.q.trim();
        const order = (a, b) => (a.eq === undefined ? 1 : 0) - (b.eq === undefined ? 1 : 0) || COLLATOR.compare(rowName(ctx, a), rowName(ctx, b));
        const found = q ? items.filter((it) => matches(ctx, it, q)) : items;
        const out = [];
        if (!q) {
            const mine = [...pins].map((id) => items.find((it) => it.uid === id)).filter(Boolean);
            if (mine.length || items.length >= MANY)
                out.push({ key: 'hand', title: 'Под рукой', items: mine, edit: () => handSheet(ctx) });
        }
        for (const g of GROUPS) {
            const mine = found.filter((it) => shelfOf(ctx, it) === g.id && (q || !pins.has(it.uid))).sort(order);
            if (mine.length)
                out.push({ key: g.id, title: g.n, items: mine });
        }
        return out;
    }
    function build() {
        list.replaceChildren();
        secs = [];
        const q = VIEW.q.trim();
        const need = q ? [] : compNeeds(ctx);
        if (need.some((x) => !x.have))
            list.append(compRow(ctx, need));
        const all = shelves();
        for (const s of all) {
            const sec = el('section', 'm2-sec b2-sec');
            sec.dataset.sec = s.key;
            sec.append(headEl(s));
            const grid = markPlace(el('div', 'm2-grid'), `bag.${s.key}`);
            for (const it of s.items) {
                const b = tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
                b.dataset.uid = it.uid;
                if (!it.hid)
                    holdPinItem(b, ctx, it.uid, () => moveTo(ctx, it.uid));
                grid.append(b);
            }
            if (!s.items.length) {
                const b = btn('b2-empty', () => handSheet(ctx));
                b.append(lineIcon('on-pin', 'b2-empty-ic'), el('span', '', 'Закрепить вещь'));
                grid.append(b);
            }
            sec.append(grid);
            list.append(sec);
            secs.push({ key: s.key, el: sec, tab: null });
        }
        if (!items.length)
            list.append(el('p', 'b2-say', 'Сумка пуста. Нажмите «Находка», чтобы положить в неё вещь.'));
        else if (!all.length)
            list.append(el('p', 'b2-say', `В сумке нет «${q}». Если вещь новая, нажмите «Находка».`));
        drawTabs(!!q);
        wholeWords(list);
        list.scrollTop = VIEW.top;
        held = -1;
        spy();
        mark();
    }
    function drawTabs(q) {
        var _a, _b;
        tabs.replaceChildren();
        const have = GROUPS.filter((g) => items.some((it) => shelfOf(ctx, it) === g.id && !pins.has(it.uid))).map((g) => g.id);
        const keys = q ? GROUPS.map((g) => g.id).filter((id) => items.some((it) => shelfOf(ctx, it) === id)) : [...(((_a = secs[0]) === null || _a === void 0 ? void 0 : _a.key) === 'hand' ? ['hand'] : []), ...have];
        box.classList.toggle('has-tabs', keys.length > 0);
        if (!box.classList.contains('has-tabs'))
            return;
        for (const key of keys) {
            const i = secs.findIndex((s) => s.key === key);
            const b = btn('b2-tab', () => go(i));
            b.dataset.shelf = key;
            b.setAttribute('aria-label', key === 'hand' ? 'Под рукой' : ((_b = GROUPS.find((g) => g.id === key)) === null || _b === void 0 ? void 0 : _b.n) || '');
            b.append(TAB[key].ic ? el('i', 'bg-ic b2-tab-ic it-' + TAB[key].ic) : lineIcon('on-pin', 'b2-tab-ic'), el('span', 'b2-tab-n', TAB[key].n));
            if (i < 0) {
                b.disabled = true;
                b.classList.add('is-out');
            }
            else
                secs[i].tab = b;
            tabs.append(b);
        }
    }
    function go(i) {
        if (!secs[i])
            return;
        held = i;
        cur = i;
        mark();
        list.scrollTo({ top: i ? secs[i].el.offsetTop + 5 : 0, behavior: calm() ? 'auto' : 'smooth' });
    }
    function mark() {
        secs.forEach((s, i) => { var _a, _b; (_a = s.tab) === null || _a === void 0 ? void 0 : _a.classList.toggle('is-on', i === cur); (_b = s.tab) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    }
    function spy() {
        if (held >= 0 || !secs.length)
            return;
        const y = list.scrollTop + 56;
        let at = 0;
        secs.forEach((s, i) => { if (s.el.offsetTop <= y)
            at = i; });
        if (list.scrollTop + list.clientHeight >= list.scrollHeight - 2 && list.scrollTop > 0)
            at = secs.length - 1;
        if (at !== cur) {
            cur = at;
            mark();
        }
    }
    list.addEventListener('scroll', () => { VIEW.top = list.scrollTop; spy(); }, { passive: true });
    for (const ev of ['touchstart', 'wheel', 'pointerdown'])
        list.addEventListener(ev, () => { held = -1; }, { passive: true });
    const wide = () => { if (list.isConnected)
        build();
    else
        removeEventListener('resize', wide); };
    addEventListener('resize', wide);
    build();
}
function topRow(ctx) {
    var _a;
    const row = el('div', 'b2-top');
    const money = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {};
    const purse = btn('b2-cell b2-money', () => moneySheet(ctx));
    purse.setAttribute('aria-label', 'Деньги');
    for (const k of ['gp', 'pp', 'ep', 'sp', 'cp']) {
        if (k !== 'gp' && !money[k])
            continue;
        const c = el('span', 'bg-cn bg-cn-' + k);
        const t = el('span', 'bg-cn-t');
        t.append(el('small', '', COIN_N[k]), el('b', '', num(money[k] || 0)));
        c.append(el('i', 'bg-cn-ic'), t);
        purse.append(c);
    }
    const have = carried(ctx), max = ctx.sheet.carry;
    const load = btn('b2-cell b2-load', () => loadSheet(ctx));
    load.classList.toggle('is-over', have > max);
    load.setAttribute('aria-label', `Груз: ${pounds(have)} из ${pounds(max)}`);
    const t = el('span', 'b2-load-t');
    t.append(el('small', '', 'Груз'), el('b', '', num(have)), el('small', '', `из ${num(max)}`));
    const bar = el('span', 'b2-bar');
    const fill = el('i', '');
    fill.style.width = `${Math.min(100, max ? (have / max) * 100 : 0)}%`;
    bar.append(fill);
    load.append(t, bar);
    row.append(purse, load);
    return row;
}
function findRow(ctx, refill) {
    const row = el('div', 'b2-find');
    const look = el('label', 'b2-look');
    look.append(lineIcon('act-search', 'b2-look-ic'));
    const inp = (el('input', 'b2-q'));
    inp.type = 'search';
    inp.placeholder = 'Найти в сумке';
    inp.setAttribute('aria-label', 'Найти в сумке');
    inp.value = VIEW.q;
    inp.addEventListener('input', () => { VIEW.q = inp.value; refill(); });
    look.append(inp);
    const add = btn('b2-cell b2-add', () => addSheet(ctx));
    add.append(el('span', 'b2-add-plus', '+'), el('span', '', 'Находка'));
    row.append(look, add);
    return row;
}
function headEl(s) {
    const h = el('h3', 'm2-h b2-h');
    h.append(el('span', '', s.title));
    if (s.edit && s.items.length) {
        const b = btn('b2-edit', s.edit);
        b.append(el('span', '', 'изменить'), el('span', 'b2-edit-go', '›'));
        h.append(b);
    }
    else if (s.items.length)
        h.append(el('span', 'm2-well b2-count', num(s.items.length)));
    return h;
}
function compRow(ctx, need) {
    const miss = need.filter((x) => !x.have);
    const b = btn('b2-comp', () => compSheet(ctx));
    const t = el('span', 'b2-comp-t');
    t.append(el('b', '', 'Положите компонент'), el('span', '', miss.length > 1 ? `его ждут ${miss.length} ${plural(miss.length, 'заклинание', 'заклинания', 'заклинаний')}` : `для «${miss[0].rec.n}»`));
    b.append(icon('points', 'b2-comp-ic'), t, el('span', 'b2-edit-go', '›'));
    return b;
}
function moveTo(ctx, uid) {
    var _a;
    const tiles = () => ([...document.querySelectorAll('.b2-list .b2-it[data-uid]')]);
    const view = (_a = document.querySelector('.b2-list')) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
    const was = new Map();
    for (const b of tiles()) {
        const r = b.getBoundingClientRect();
        if (view && r.bottom > view.top && r.top < view.bottom)
            was.set(String(b.dataset.uid), r);
    }
    ctx.redraw();
    if (calm())
        return;
    for (const b of tiles()) {
        const id = String(b.dataset.uid), r0 = was.get(id);
        if (!r0)
            continue;
        const r = b.getBoundingClientRect();
        const dx = r0.left - r.left, dy = r0.top - r.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1)
            continue;
        const lead = id === uid;
        if (lead)
            b.classList.add('is-carried');
        const run = b.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: lead ? 280 : 220, delay: lead ? 0 : 70, easing: 'cubic-bezier(.3, .1, .2, 1)', fill: 'backwards' });
        if (lead)
            run.onfinish = () => b.classList.remove('is-carried');
    }
}
