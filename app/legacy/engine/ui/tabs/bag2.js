// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/bag2.js
import { icon, lineIcon } from '../icons.js';
import { num, pounds, plural } from '../words.js';
import { el } from './parts.js';
import { tileOf, tileEl, freeTile } from '../tile.js';
import { fitTiles } from '../picks.js';
import { addBtn, editBtn, pursePlate } from '../kit.js';
import { markPlace } from '../place.js';
import { GROUPS, COLLATOR, shelfOf, carried, matches, rowName, moneySheet, loadSheet, compNeeds, compSheet, handSheet, addSheet, itemSheet, holdPinItem, } from './bag.js';
import { barPlate } from '../nums.js';
import { sideTabs, sideTab } from '../side-tabs.js';
import { partHead } from '../heads.js';
import { edgeMelt } from '../melt.js';
import { findBox } from '../fields.js';
import { pickRow } from '../rows.js';
import { withArt } from '../sign-art.js';
const VIEW = { hero: '', q: '', top: 0 };
const TAB = {
    hand: { n: 'Под рукой', ic: '' }, use: { n: 'Расход', ic: 'potion' }, magic: { n: 'Магия', ic: 'wondrous' }, arms: { n: 'Оружие', ic: 'sword' },
    treasure: { n: 'Ценное', ic: 'gem' }, other: { n: 'Прочее', ic: 'pack' },
};
const MANY = 8;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function mountBag2(pane, ctx) {
    var _a, _b;
    if (VIEW.hero !== ctx.hero.id)
        Object.assign(VIEW, { hero: ctx.hero.id, q: '', top: 0 });
    const box = el('div', 'bag b2 ft-new');
    const items = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((it) => { var _a; return !((_a = ctx.ui.onHero) === null || _a === void 0 ? void 0 : _a.has(it.uid)); });
    const pins = new Set((((_b = ctx.hero.prefs) === null || _b === void 0 ? void 0 : _b.pins) || []).filter((p) => p.k === 'item').map((p) => p.id));
    const list = el('div', 'b2-list');
    const melt = edgeMelt(list);
    const tabs = sideTabs('Полки сумки', pane);
    const leaf = el('div', 'b2-leaf');
    leaf.append(list, tabs.el);
    box.append(topRow(ctx), findRow(ctx, () => { VIEW.top = 0; build(); }), leaf);
    pane.append(box);
    let secs = [];
    let cur = 0;
    let held = -1;
    let run = 0, runs = 0, rest = 0;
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
        var _a;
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
            const grid = markPlace(el('div', 'm2-grid is-roomy'), `bag.${s.key}`);
            for (const it of s.items) {
                const b = tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
                b.dataset.uid = it.uid;
                if (!it.hid)
                    b.dataset.does = (((_a = ctx.rules.items.get(it.id)) === null || _a === void 0 ? void 0 : _a.acts) || []).map((a) => a.id).join(' ');
                if (!it.hid)
                    holdPinItem(b, ctx, it.uid, () => moveTo(ctx, it.uid));
                grid.append(b);
            }
            if (!s.items.length) {
                grid.append(freeTile('Свободно', 'закрепить вещь', () => handSheet(ctx), 'b2-empty'));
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
        fitTiles(list);
        list.scrollTop = VIEW.top;
        melt();
        held = -1;
        run = 0;
        spy();
        mark(true);
    }
    function drawTabs(q) {
        var _a;
        const have = GROUPS.filter((g) => items.some((it) => shelfOf(ctx, it) === g.id && !pins.has(it.uid))).map((g) => g.id);
        const keys = q ? GROUPS.map((g) => g.id).filter((id) => items.some((it) => shelfOf(ctx, it) === id)) : [...(((_a = secs[0]) === null || _a === void 0 ? void 0 : _a.key) === 'hand' ? ['hand'] : []), ...have];
        box.classList.toggle('has-tabs', keys.length > 0);
        tabs.set(keys.map((key) => {
            var _a;
            const i = secs.findIndex((s) => s.key === key);
            const ic = TAB[key].ic ? withArt(el('i', 'bg-ic it-' + TAB[key].ic), 'it-' + TAB[key].ic) : lineIcon('on-pin', '');
            const b = sideTab(ic, TAB[key].n, i < 0 ? null : () => go(i), key === 'hand' ? 'Под рукой' : (_a = GROUPS.find((g) => g.id === key)) === null || _a === void 0 ? void 0 : _a.n);
            b.dataset.shelf = key;
            if (i >= 0)
                secs[i].tab = b;
            return b;
        }));
    }
    function go(i) {
        if (!secs[i])
            return;
        held = i;
        cur = i;
        mark();
        roll(i ? secs[i].el.offsetTop + 5 : 0);
    }
    function roll(goal) {
        const from = list.scrollTop, to = Math.max(0, Math.min(goal, list.scrollHeight - list.clientHeight));
        const me = run = ++runs;
        rest = to;
        if (calm() || Math.abs(to - from) < 1) {
            list.scrollTop = to;
            run = 0;
            return;
        }
        let t0 = 0;
        const step = (now) => {
            if (me !== run || !list.isConnected)
                return;
            t0 || (t0 = now - 16);
            const t = Math.min(1, (now - t0) / 260);
            list.scrollTop = from + (to - from) * (1 - (1 - t) ** 3);
            if (t < 1)
                requestAnimationFrame(step);
            else
                run = 0;
        };
        requestAnimationFrame(step);
    }
    function mark(now) {
        var _a;
        tabs.open((_a = secs[cur]) === null || _a === void 0 ? void 0 : _a.tab, now);
    }
    function spy() {
        if (held >= 0 && !run && Math.abs(list.scrollTop - rest) > 40)
            held = -1;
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
        list.addEventListener(ev, () => { if (run)
            rest = list.scrollTop; run = 0; }, { passive: true });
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
    const purse = pursePlate(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, 'Деньги', () => moneySheet(ctx), 'b2-money');
    const have = carried(ctx), max = ctx.sheet.carry;
    const load = barPlate({ n: 'Груз', v: num(have), of: num(max), part: max ? have / max : 0, over: have > max }, () => loadSheet(ctx), 'b2-load');
    load.setAttribute('aria-label', `Груз: ${pounds(have)} из ${pounds(max)}`);
    row.append(purse, load);
    return row;
}
function findRow(ctx, refill) {
    const row = el('div', 'b2-find');
    const look = findBox('Найти в сумке', (q) => { VIEW.q = q; refill(); }, { value: VIEW.q });
    row.append(look.el, addBtn('Находка', () => addSheet(ctx), 'b2-add'));
    return row;
}
function headEl(s) {
    return partHead(s.title, { cls: 'b2-h', ...(s.edit && s.items.length ? { side: editBtn(s.edit, 'b2-edit') } : { count: s.items.length }) });
}
function compRow(ctx, need) {
    const miss = need.filter((x) => !x.have);
    const say = miss.length > 1 ? `его ждут ${miss.length} ${plural(miss.length, 'заклинание', 'заклинания', 'заклинаний')}` : `для «${miss[0].rec.n}»`;
    return pickRow('Положите компонент', say, () => compSheet(ctx), { cls: 'b2-comp', pic: icon('points', 'b2-comp-ic'), go: true });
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
