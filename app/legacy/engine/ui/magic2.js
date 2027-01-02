// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/magic2.js
import { el, btn, say } from './tabs/parts.js';
import { magicOf, pips, featSheet, bookSheet } from './magic.js';
import { bookWords, booksOf, spellBook } from './tabs/spell-book.js';
import { openPinned, actLabel } from './tabs/fight.js';
import { tileOf, tileEl, costSign, COST_WORDS } from './tile.js';
import { markPlace, wholeWords, shortHint, fitTall } from './place.js';
import { resClass, resLook } from './res.js';
import { roman, signed } from './words.js';
import { itemSheet } from './tabs/bag.js';
import { tabIcon } from './magic-tabs.js';
import { srcRef, hasDesc, onName, descSheet } from './desc.js';
import { openStock } from './tabs/character2.js';
import { originOfFeat } from './origin.js';
import { heroCtx, offSheet } from './form.js';
import { slotsSheet } from './fix.js';
import { leafTabs, leafTab, markTab, fitTabs } from './leaf-tabs.js';
import { partHead } from './heads.js';
import { petOf, petOnOpen, petSections, petSwitch } from './tabs/drake.js';
import { lineIcon } from './icons.js';
import { WARD_HP, wardOf } from '../core/ward.js';
import { itemCast } from '../core/ready.js';
import { isDoor } from './own.js';
import { prepSheet } from './prep.js';
import { restSheet } from './rest.js';
import { prepPlan } from '../create/prep.js';
const PET_ICON = { 'pet-own': () => lineIcon('tab-fight'), 'pet-re': () => lineIcon('tab-gear'), 'pet-both': () => lineIcon('tab-party'), 'pet-auto': () => tabIcon('feats') };
const TAB_WORDS = ({ acts: 'Умения', spells: 'Заклинания', items: 'Предметы', feats: 'Особенности' });
const SRC_KIND = { class: 'класс', common: 'класс', subclass: 'подкласс', race: 'раса', bg: 'предыстория', feat: 'черта', option: 'выбор' };
const COST_ACC = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакцию' };
const LEFT_AT = new Map();
export function featSrc(ctx, f, form) {
    var _a;
    if (f.beast)
        return { n: form || 'облик', alt: 'облик' };
    const alt = SRC_KIND[f.kind] || 'умение';
    if (f.kind === 'feat')
        return { n: alt, alt };
    const og = originOfFeat(ctx, f);
    if (f.kind === 'option')
        return { n: (og.kind || alt).toLowerCase(), alt };
    const host = (_a = og.chain[og.chain.length - 1]) === null || _a === void 0 ? void 0 : _a.n;
    return { n: host || alt, alt };
}
function dayCell(ctx, h) {
    var _a;
    const open = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen);
    const p = prepPlan(ctx.hero, ctx.rules).find((x) => (open ? x.have.length < Math.min(x.max, x.options.length) : !x.have.length && x.max > 0 && x.options.length > 0));
    if (!p)
        return null;
    return { t: tileOf(h, { kind: 'opt', id: 'prep', n: 'Выбрать на день', gist: open ? `${p.n}: ${p.have.length} из ${p.max}` : 'в долгий отдых' }), cls: 'm2-sp m2-day',
        tap: () => (open ? prepSheet(ctx, { cls: p.cls, done: (r) => { ctx.redraw(); if (!r.no)
                ctx.drawer.hide(); } }) : restSheet(ctx)) };
}
export function magicSections(ctx) {
    var _a, _b, _c, _d, _e, _f;
    const h = heroCtx(ctx);
    const m = magicOf(h);
    const s = h.sheet;
    const shut = (no, o, c) => (!no ? c : {
        ...c, tap: (e) => { if (!onName(e))
            offSheet(ctx, h, { no, ...o }); },
        ...(no === 'worn' ? { state: 'действует' } : { lit: false, t: { ...c.t, spent: true } }),
    });
    const actInfo = (a) => { var _a, _b; return ({ n: actLabel(a), refs: itemCast(a) ? [`spell:${a.spell}`, `item:${(_a = a.src) === null || _a === void 0 ? void 0 : _a.id}`] : [`act:${a.id}`, ...(a.item ? [`item:${(_b = a.src) === null || _b === void 0 ? void 0 : _b.id}`] : [])], note: a.note }); };
    const out = [];
    const actCell = (a, head) => shut(a.no, actInfo(a), {
        t: tileOf(h, { kind: 'act', act: a, head }), cls: 'm2-act',
        tap: (e) => { if (onName(e))
            return; openPinned(ctx, { k: 'act', id: a.id }) || ctx.drawer.show({ title: actLabel(a), body: (box) => say(box, a.note || '') }); },
    });
    const acts = [];
    for (const p of m.pools) {
        const src = (_b = (_a = s.res) === null || _a === void 0 ? void 0 : _a[p.id]) === null || _b === void 0 ? void 0 : _b.src;
        const ref = p.acts.length ? undefined : srcRef(h, src);
        acts.push({
            key: `pool:${p.id}`,
            head: {
                n: p.n, ...(p.id === WARD_HP && !wardOf(h.hero, s) ? { small: 'сейчас её нет' } : { res: () => pips(p.left, p.max, 'pip-stone ' + resLook(p.id, src)) }),
                ...(p.acts.some((x) => isDoor(x.a.id)) ? {} : ref && hasDesc(h, ref) ? { open: () => descSheet(h, ref) } : { open: () => openStock(ctx, p.id), quiet: true }),
            },
            cells: p.acts.map((x) => actCell(x.a, p.id)),
        });
    }
    if (m.elements.length)
        acts.push({ key: 'elements', head: { n: 'Стихии' }, cells: m.elements.map((a) => actCell(a)) });
    const byCls = new Map();
    for (const a of m.solo) {
        const k = ((_c = a.src) === null || _c === void 0 ? void 0 : _c.cls) || '';
        if (!byCls.has(k))
            byCls.set(k, []);
        (_d = byCls.get(k)) === null || _d === void 0 ? void 0 : _d.push(a);
    }
    const clsKeys = [...byCls.keys()].sort((x, y) => Number(!x) - Number(!y));
    const named = clsKeys.filter(Boolean).length;
    for (const k of clsKeys) {
        const list = byCls.get(k) || [];
        let n = k ? ((_e = ctx.rules.classes.get(k)) === null || _e === void 0 ? void 0 : _e.n) || '' : '';
        if (!k && acts.length) {
            const kinds = new Set(list.map((a) => { var _a; return (_a = a.src) === null || _a === void 0 ? void 0 : _a.kind; }));
            const words = [kinds.has('race') ? 'раса' : '', kinds.has('bg') ? 'предыстория' : '', kinds.has('feat') ? 'черты' : ''].filter(Boolean);
            if ([...kinds].some((x) => !['race', 'bg', 'feat'].includes(x)))
                words.push('прочее');
            const line = words.length > 1 ? `${words.slice(0, -1).join(', ')} и ${words[words.length - 1]}` : words[0] || 'прочее';
            n = line[0].toUpperCase() + line.slice(1);
        }
        const head = n && (!k || named > 1 || m.pools.length) ? { n } : undefined;
        acts.push({ key: `cls:${k}`, head, cells: list.map((a) => actCell(a)) });
    }
    if (acts.length)
        out.push({ key: 'acts', title: 'Умения', tab: TAB_WORDS.acts, groups: acts });
    const day = dayCell(ctx, h);
    if (m.spells.length || day) {
        const groups = day ? [{ key: 'day', cells: [day] }] : [];
        const pact = ((_f = m.pact) === null || _f === void 0 ? void 0 : _f.n) > 0 ? m.pact : null;
        const slotsRead = { open: () => slotsSheet(ctx), quiet: true };
        if (pact)
            groups.push({ key: 'pact', head: { n: 'Ячейки договора', small: `${roman(pact.lvl)} круга`, res: () => pips(pact.left, pact.n, 'pip-gem ' + resClass('pact')), ...slotsRead }, cells: [] });
        for (const lvl of [...new Set(m.spells.map((x) => x.rec.lvl))]) {
            const slot = m.slots.find((x) => x.lvl === lvl);
            groups.push({
                key: `c${lvl}`,
                head: lvl
                    ? { n: 'круг', lvl, ...(slot ? { res: () => pips(slot.left, slot.max, 'pip-gem ' + resClass('slot')), ...slotsRead } : {}) }
                    : { n: 'Заговоры', small: 'без ячеек' },
                cells: m.spells.filter((x) => x.rec.lvl === lvl).map((x) => shut(x.srcs.every((y) => y.no) && x.sp.no, { n: x.rec.n, refs: [`spell:${x.rec.id}`] }, {
                    t: tileOf(h, { kind: 'spell', rec: x.rec, sp: x.srcs.find((y) => !y.no) || x.sp, srcs: x.srcs }), cls: 'm2-sp',
                    tap: () => { openPinned(ctx, { k: 'spell', id: x.rec.id }); },
                })),
            });
        }
        for (const cls of booksOf(ctx).filter((k) => { var _a; return (_a = s.tomes) === null || _a === void 0 ? void 0 : _a[k]; })) {
            const had = new Set(m.spells.map((x) => x.rec.id));
            const recs = s.book[cls].map((id) => ctx.rules.spells.get(id)).filter((r) => r && !had.has(r.id)).sort((a, b) => a.lvl - b.lvl);
            if (recs.length)
                groups.push({ key: `rites:${cls}`, head: { n: bookWords(ctx, cls).n, small: 'ритуалы', open: () => spellBook(ctx, cls), quiet: true },
                    cells: recs.map((rec) => ({ t: tileOf(h, { kind: 'book', rec }), cls: 'm2-sp', tap: () => bookSheet(ctx, rec) })) });
        }
        const cast = (s.spellcasting || []);
        const note = cast.map((sc) => {
            var _a;
            return [
                `${cast.length > 1 ? `${((_a = ctx.rules.classes.get(sc.cls)) === null || _a === void 0 ? void 0 : _a.n) || ''}: ` : ''}сложность ${sc.dc}`,
                `атака ${signed(sc.atk)}`, sc.prep ? `подготовлено ${sc.prep.have} из ${sc.prep.max}` : '',
            ].filter(Boolean).map((x) => x.replace(/ /g, '\u00a0')).join(' · ');
        }).join('\n');
        out.push({ key: 'spells', title: 'Заклинания', tab: TAB_WORDS.spells, note: note ? note[0].toUpperCase() + note.slice(1) : '', groups });
    }
    if (m.items.length) {
        const groups = [];
        const one = m.items.filter((x) => x.acts.length === 1);
        if (one.length) {
            groups.push({ key: 'items', cells: one.map((x) => {
                    const a = x.acts[0];
                    return shut(a.no, actInfo(a), { t: tileOf(h, { kind: 'act', act: a }), cls: 'm2-item', tap: () => { openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid); } });
                }) });
        }
        for (const x of m.items.filter((y) => y.acts.length > 1)) {
            groups.push({
                key: `item:${x.uid}`,
                head: { n: x.q !== undefined ? `${x.n} · ${x.q}` : x.n, res: x.ch ? () => pips(x.ch.left, x.ch.max, 'pip-gem ' + resClass('charge')) : undefined, open: () => itemSheet(ctx, x.uid) },
                cells: x.acts.map((a) => shut(a.no, actInfo(a), { t: tileOf(h, { kind: 'act', act: a, head: x.uid }), cls: 'm2-item', tap: () => { openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid); } })),
            });
        }
        out.push({ key: 'items', title: 'Предметы', tab: TAB_WORDS.items, groups });
    }
    if (m.feats.length) {
        out.push({ key: 'feats', title: 'Особенности', tab: TAB_WORDS.feats, note: 'Работают сами, без кнопки.', groups: [{
                    key: 'feats',
                    cells: m.feats.map((f) => {
                        var _a;
                        const src = featSrc(h, f, ((_a = m.form) === null || _a === void 0 ? void 0 : _a.n) || '');
                        return shut(f.no, { n: f.n, f }, { t: tileOf(h, { kind: 'feat', f }), cls: 'm2-ft is-auto', note: src.n, alt: src.alt, lit: true, tap: () => featSheet(h, f) });
                    }),
                }] });
    }
    return { sections: out, form: m.form };
}
export function onlyCost(list, cost) {
    return list.map((sec) => ({ ...sec, note: '', groups: sec.groups.map((g) => ({ ...g, cells: g.cells.filter((c) => c.t.cost === cost) })).filter((g) => g.cells.length) }))
        .filter((sec) => sec.groups.length);
}
export function fitCells(body) {
    for (const h of (body.querySelectorAll('.ft-card-h[data-short]')))
        shortHint(h);
    const tight = [];
    for (const b of (body.querySelectorAll('.ft-card[data-tile]'))) {
        const nm = (b.querySelector('.ft-card-nm'));
        const h = (b.querySelector('.ft-card-h'));
        if ((nm && (nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3)) || (h && h.scrollWidth > h.clientWidth + 0.5))
            tight.push(b);
    }
    for (const b of tight)
        wholeWords(b);
    fitTall(([...body.querySelectorAll('.ft-card[data-tile]')]).filter((b) => !tight.includes(b)));
    for (const b of tight) {
        const h = (b.querySelector('.ft-card-h.is-gone'));
        if (!h || !b.dataset.alt)
            continue;
        h.textContent = b.dataset.alt;
        h.classList.remove('is-gone');
    }
}
export function mountMagic2(app, ctx) {
    const layer = el('div', 'mg-layer mg2-layer');
    layer.hidden = true;
    const dim = el('div', 'mg-dim');
    const panel = el('aside', 'mg2');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Умения и магия');
    const main = el('div', 'mg2-main');
    const top = el('header', 'mg2-top');
    top.append(el('h2', 'mg2-title', 'Умения и магия'));
    const filt = el('div', 'mg2-filters');
    filt.setAttribute('role', 'group');
    filt.setAttribute('aria-label', 'Оставить только по цене хода');
    let hl = '';
    let before = 0;
    let sift = 0;
    const calm = () => { var _a; return !!((_a = globalThis.matchMedia) === null || _a === void 0 ? void 0 : _a.call(globalThis, '(prefers-reduced-motion: reduce)').matches); };
    const movers = () => {
        const out = [];
        for (const e of (body.querySelectorAll(':scope > .m2-say:not(.is-foot)')))
            out.push(['say|top', e]);
        for (const sec of (body.querySelectorAll('.m2-sec'))) {
            const sk = sec.dataset.sec;
            const h = (sec.querySelector('.part-h'));
            if (h)
                out.push([`h|${sk}`, h]);
            sec.querySelectorAll('.m2-note').forEach((n, i) => out.push([`note|${sk}|${i}`, (n)]));
            for (const g of (sec.querySelectorAll('.m2-group'))) {
                const gk = `${sk}|${g.dataset.group}`;
                const gh = (g.querySelector('.m2-gh'));
                if (gh)
                    out.push([`gh|${gk}`, gh]);
                for (const b of (g.querySelectorAll('.ft-card[data-tile]')))
                    out.push([`t|${gk}|${b.dataset.tile}|${b.dataset[b.dataset.tile || '']}`, b]);
            }
        }
        for (const e of (body.querySelectorAll(':scope > .m2-say.is-foot')))
            out.push(['say|foot', e]);
        return out;
    };
    const placesOf = () => {
        const at = new Map();
        for (const [k, e] of movers()) {
            if (e.closest('.is-out'))
                continue;
            const r = e.getBoundingClientRect();
            at.set(k, { x: r.left, y: r.top });
        }
        return at;
    };
    const glide = (from) => {
        const view = body.getBoundingClientRect();
        for (const [k, e] of movers()) {
            if (!e.animate)
                return;
            const r = e.getBoundingClientRect();
            if (r.top > view.bottom)
                break;
            if (r.bottom < view.top)
                continue;
            const was = from.get(k);
            if (!was) {
                e.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.5 }, {}], { duration: 420, easing: 'linear' });
                continue;
            }
            const dx = was.x - r.left;
            const dy = Math.max(-view.height, Math.min(view.height, was.y - r.top));
            if (Math.abs(dx) + Math.abs(dy) < 1)
                continue;
            e.animate([{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2, .8, .3, 1)' });
        }
    };
    const setHl = (k) => {
        var _a, _b;
        const next = hl === k ? '' : k;
        for (const c of filt.children)
            c.setAttribute('aria-pressed', String((c).dataset.c === next));
        clearTimeout(sift);
        const move = open && !calm();
        const swap = () => {
            sift = 0;
            const from = move ? placesOf() : null;
            if (!hl)
                before = body.scrollTop;
            hl = next;
            build();
            body.scrollTop = hl ? 0 : before;
            spy();
            if (from)
                glide(from);
        };
        if (!next || !move)
            return swap();
        for (const b of (body.querySelectorAll('.ft-card[data-tile]')))
            b.classList.toggle('is-out', ((_a = cells.get(b)) === null || _a === void 0 ? void 0 : _a.t.cost) !== next);
        for (const e of (body.querySelectorAll('.m2-group, .m2-sec')))
            e.classList.toggle('is-out', !e.querySelector('.ft-card[data-tile]:not(.is-out)'));
        for (const e of body.querySelectorAll('.m2-note, .m2-say'))
            e.classList.add('is-out');
        for (const x of secs)
            (_b = x.tab) === null || _b === void 0 ? void 0 : _b.classList.toggle('is-out', x.el.classList.contains('is-out'));
        sift = Number(setTimeout(swap, 140));
    };
    for (const k of (['action', 'bonus', 'reaction'])) {
        const c = btn('mg-coin mg-fcoin', () => setHl(k));
        c.dataset.c = k;
        c.setAttribute('aria-pressed', 'false');
        c.setAttribute('aria-label', `Оставить только: ${COST_WORDS[k]}`);
        c.title = COST_WORDS[k];
        const f = el('span', 'mg-face is-front');
        const sign = costSign(k);
        if (sign)
            f.append(sign);
        c.append(f);
        filt.append(c);
    }
    top.append(filt);
    const body = el('div', 'mg2-body ft-new');
    const tabs = leafTabs('Разделы');
    main.append(top, body, tabs);
    const spine = el('i', 'mg2-spine');
    panel.append(spine, main);
    layer.append(dim, panel);
    app.append(layer);
    const cells = new WeakMap();
    let open = false;
    let peeked = false;
    let secs = [];
    let cur = 0;
    let held = -1;
    const hid = () => String(ctx.hero.id || 'hero');
    function headEl(h) {
        var _a;
        const row = h.open ? btn(h.quiet ? 'm2-gh is-quiet' : 'm2-gh is-open', h.open) : el('div', 'm2-gh');
        const n = el('span', 'm2-gh-n');
        if (h.lvl)
            n.append(el('i', 'tk-lvl', roman(h.lvl)), ' ');
        n.append(h.n);
        row.append(n);
        if (h.small)
            row.append(el('small', 'm2-gh-s', h.small));
        const end = el('span', 'm2-gh-end');
        const res = (_a = h.res) === null || _a === void 0 ? void 0 : _a.call(h);
        if (res) {
            const well = el('span', 'm2-well');
            well.append(res);
            end.append(well);
        }
        if (h.open && !h.quiet)
            end.append(el('span', 'm2-gh-go', '›'));
        if (end.childElementCount)
            row.append(end);
        return row;
    }
    function build() {
        const pet = petOf(ctx);
        if (pet && !open)
            petOnOpen(ctx, app);
        const sections = pet && ctx.ui.pet ? petSections(ctx, pet) : magicSections(ctx).sections;
        const list = hl ? onlyCost(sections, hl) : sections;
        body.replaceChildren();
        if (pet)
            body.append(petSwitch(ctx, pet, () => { build(); body.scrollTop = 0; spy(); }));
        secs = [];
        const says = [];
        if (ctx.sheet.body && !hl && sections.some((x) => x.groups.some((g) => g.cells.some((c) => c.lit === false))))
            says.push(`Сейчас вы «${ctx.sheet.body.n}». Тусклое вернётся, когда снимете облик.`);
        if (hl && !list.length)
            says.push(`Нет ничего, что тратит ${COST_ACC[hl]}. Нажмите монету ещё раз, и вернётся всё.`);
        else if (!list.length)
            says.push('У героя пока нет заклинаний и умений с кнопкой. Они появятся здесь сами, когда герой их получит.');
        const line = says.filter(Boolean).join(' ');
        if (line)
            body.append(el('p', 'm2-say', line));
        for (const sec of list) {
            const box = el('section', 'm2-sec');
            box.dataset.sec = sec.key;
            box.append(partHead(sec.title));
            for (const row of (sec.note || '').split('\n').filter(Boolean))
                box.append(el('p', 'm2-note', row));
            for (const g of sec.groups) {
                const gb = el('div', 'm2-group');
                gb.dataset.group = g.key;
                if (g.head)
                    gb.append(headEl(g.head));
                if (g.cells.length) {
                    const grid = markPlace(el('div', 'm2-grid'), `right.${sec.key}`);
                    for (const c of g.cells) {
                        const b = tileEl(c.t, c.tap, { cls: c.cls, note: c.note, lit: c.lit, ...(c.state ? { state: c.state } : {}) });
                        if (c.alt)
                            b.dataset.alt = c.alt;
                        cells.set(b, c);
                        grid.append(b);
                    }
                    gb.append(grid);
                }
                box.append(gb);
            }
            body.append(box);
            secs.push({ key: sec.key, el: box, tab: null });
        }
        if (hl && list.length)
            body.append(el('p', 'm2-say is-foot', `Здесь только то, что тратит ${COST_ACC[hl]}. Нажмите монету ещё раз, и вернётся всё.`));
        fitCells(body);
        drawTabs(sections);
        if (cur >= secs.length)
            cur = Math.max(0, secs.length - 1);
        mark();
    }
    function drawTabs(all) {
        var _a;
        tabs.replaceChildren();
        panel.classList.toggle('has-tabs', all.length > 1);
        if (all.length < 2)
            return;
        for (const sec of all) {
            const i = secs.findIndex((x) => x.key === sec.key);
            const t = leafTab(((_a = PET_ICON[sec.key]) === null || _a === void 0 ? void 0 : _a.call(PET_ICON)) || tabIcon(sec.key), sec.tab, i < 0 ? null : () => go(i), sec.title);
            t.dataset.page = sec.key;
            tabs.append(t);
            if (i >= 0)
                secs[i].tab = t;
        }
        fitTabs(tabs);
    }
    function go(i) {
        const s = secs[i];
        if (!s)
            return;
        held = i;
        cur = i;
        mark();
        const y = i ? s.el.offsetTop + 5 : 0;
        body.scrollTo({ top: y, behavior: calm() ? 'auto' : 'smooth' });
    }
    function mark() {
        secs.forEach((s, i) => markTab(s.tab, i === cur));
    }
    function spy() {
        if (held >= 0 || !secs.length)
            return;
        const y = body.scrollTop + 56;
        let at = 0;
        secs.forEach((s, i) => { if (s.el.offsetTop <= y)
            at = i; });
        if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2 && body.scrollTop > 0)
            at = secs.length - 1;
        if (at !== cur) {
            cur = at;
            mark();
        }
    }
    let seen = 0;
    body.addEventListener('scroll', () => { if (body.isConnected)
        seen = body.scrollTop; spy(); }, { passive: true });
    for (const ev of ['touchstart', 'wheel', 'pointerdown'])
        body.addEventListener(ev, () => { held = -1; }, { passive: true });
    let docked = false;
    const close = () => {
        if (!open || docked)
            return;
        open = false;
        LEFT_AT.set(hid(), hl ? before : body.scrollTop);
        layer.classList.remove('is-open');
        setTimeout(() => {
            if (open || peeked)
                return;
            layer.hidden = true;
            clearTimeout(sift);
            if (hl || sift) {
                hl = '';
                sift = 0;
                for (const c of filt.children)
                    c.setAttribute('aria-pressed', 'false');
            }
        }, 260);
    };
    const lay = () => {
        held = -1;
        build();
        body.scrollTop = hl ? 0 : LEFT_AT.get(hid()) || 0;
        spy();
    };
    const prep = () => {
        if (open || peeked)
            return;
        peeked = true;
        layer.hidden = false;
        lay();
    };
    const unprep = () => {
        if (!peeked || open)
            return;
        peeked = false;
        layer.hidden = true;
    };
    const dock = (host) => {
        if (host) {
            if (docked && layer.parentNode === host) {
                keep();
                return;
            }
            if (docked)
                LEFT_AT.set(hid(), hl ? before : seen);
            docked = true;
            open = true;
            peeked = false;
            layer.hidden = false;
            layer.classList.add('is-open', 'is-docked');
            host.append(layer);
            lay();
            return;
        }
        if (!docked)
            return;
        LEFT_AT.set(hid(), hl ? before : seen);
        docked = false;
        open = false;
        layer.classList.remove('is-open', 'is-docked');
        layer.hidden = true;
        app.append(layer);
    };
    const show = () => {
        if (docked)
            return;
        if (peeked) {
            peeked = false;
            open = true;
            layer.classList.add('is-open');
            return;
        }
        layer.hidden = false;
        open = true;
        lay();
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    const keep = () => {
        const y = body.scrollTop;
        build();
        body.scrollTop = y;
        spy();
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        keep(); });
    return {
        open: show, close, dock, get isOpen() { return open; }, panel, dim, prep, unprep,
        find(key) { go(secs.findIndex((x) => x.key === key)); },
        refresh() { if (open)
            keep(); },
    };
}
