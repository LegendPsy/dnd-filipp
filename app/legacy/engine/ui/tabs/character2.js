// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/character2.js
import { CONDITIONS } from '../../format/dict.js';
import { signed, ABILITY_OF } from '../words.js';
import { heroRow } from '../foot.js';
import { foeStock } from './foes.js';
import { ownStocks, surgeStock, stockOpen } from './own.js';
import { el, btn, say, soft } from './parts.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { resPipsEl, leftOf } from '../res.js';
import { nameNode, fromLine } from '../desc.js';
import { formNow } from '../form.js';
import { stockWindow, resFixes } from '../fix.js';
import { derive, PACT_RES } from '../../core/derive.js';
import { actName, backWords } from './fight.js';
import { numSheet, vitList, abilityList, quietList, defGroups, defTag, defName, profList, magSheet, defSheet, profsSheet, resSheet, resList, } from './character.js';
import { numTile, tagPlate, fitTags } from '../nums.js';
import { partHead } from '../heads.js';
import { edgeMelt } from '../melt.js';
import { byScreen } from '../wide-mode.js';
export function mountCharacter2(pane, ctx) {
    var _a;
    const s = ctx.sheet;
    const calm = calmSheet(ctx);
    const root = el('div', 'p2');
    const top = el('div', 'p2-top');
    const now = el('div', 'p2-now');
    root.append(top, now);
    pane.append(root);
    const abs = el('div', 'p2-grid p2-abs');
    for (const x of abilityList(ctx)) {
        abs.append(cell(ctx, calm, { k: 'ab.' + x.a, n: x.n, v: `${x.v}`, mod: signed(x.m), open: x.open, ab: true }));
    }
    const vit = el('div', 'p2-grid p2-vit');
    for (const x of vitList(ctx))
        vit.append(cell(ctx, calm, { k: x.id, n: x.n, v: x.v, unit: x.unit, open: x.open }));
    const quiet = quietList(ctx);
    const pas = el('div', 'p2-grid p2-pas');
    for (const q of quiet.filter((x) => x.kind === 'pas')) {
        pas.append(cell(ctx, calm, { k: q.id, n: q.n, v: q.v, open: (more) => numSheet(ctx, { title: q.title, tile: { n: q.n, v: q.v }, from: q.from || '', text: q.text, more }) }));
    }
    const cap = partHead('Без броска', { s: true });
    top.append(abs, vit, cap, pas);
    const casts = (s.shows.spells ? s.spellcasting || [] : []);
    for (const sc of casts)
        top.append(spellRow(ctx, calm, sc, casts.length > 1));
    const kit = kitGrid(ctx, calm, quiet.filter((x) => x.kind !== 'pas'));
    if (kit.childElementCount)
        top.append(kit);
    const defs = defRow(ctx, calm);
    if (defs)
        top.append(defs);
    now.append(heroRow(ctx));
    const melt = edgeMelt(top);
    melt();
    if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(melt);
        for (const x of [root, ...top.children])
            ro.observe(x);
    }
    else {
        requestAnimationFrame(melt);
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(melt));
    }
    top.scrollTop = ctx.ui.charAt || 0;
    top.addEventListener('scroll', () => { ctx.ui.charAt = top.scrollTop; }, { passive: true });
}
function calmSheet(ctx) {
    var _a, _b;
    const st = ctx.hero.state || {};
    if (!(((_a = st.cond) === null || _a === void 0 ? void 0 : _a.length) || st.exh || ((_b = st.act) === null || _b === void 0 ? void 0 : _b.length)))
        return null;
    try {
        return derive({ ...ctx.hero, state: { ...st, cond: [], exh: 0, act: [], conc: null } }, ctx.rules);
    }
    catch (_c) {
        return null;
    }
}
function valOf(s, key, form) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const [a, b] = key.split('.');
    if (a === 'ab')
        return (_b = (_a = (form || s).scores) === null || _a === void 0 ? void 0 : _a[b]) !== null && _b !== void 0 ? _b : 10;
    if (a === 'init')
        return s.init;
    if (a === 'speed')
        return ((_c = s.speed) === null || _c === void 0 ? void 0 : _c[b || 'walk']) || 0;
    if (a === 'pb')
        return s.pb;
    if (a === 'pas')
        return (_e = (_d = s.passive) === null || _d === void 0 ? void 0 : _d[b]) !== null && _e !== void 0 ? _e : 0;
    if (a === 'dc' || a === 'atk')
        return (_g = (_f = (s.spellcasting || []).find((x) => x.cls === b)) === null || _f === void 0 ? void 0 : _f[a]) !== null && _g !== void 0 ? _g : 0;
    if (a === 'sense')
        return ((_h = s.senses) === null || _h === void 0 ? void 0 : _h[b]) || 0;
    if (a === 'res' || a === 'imm' || a === 'vuln' || a === 'cimm')
        return (((_j = s.defense) === null || _j === void 0 ? void 0 : _j[a]) || []).includes(b) ? 1 : 0;
    return 0;
}
function changeOf(ctx, calm, key) {
    if (!calm)
        return null;
    const now = valOf(ctx.sheet, key, formNow(ctx));
    const was = valOf(calm, key);
    return now === was ? null : { was, now };
}
function whoChanges(ctx, key) {
    const st = ctx.hero.state || {};
    const now = valOf(ctx.sheet, key, formNow(ctx));
    const out = [];
    const without = (state, name) => {
        try {
            const hero = { ...ctx.hero, state };
            const s2 = derive(hero, ctx.rules);
            const f2 = state.form && s2.form && !s2.form.missing ? s2.form : null;
            if (valOf(s2, key, f2) !== now && !out.includes(name))
                out.push(name);
        }
        catch (_a) { }
    };
    (st.cond || []).forEach((c, i) => without({ ...st, cond: st.cond.filter((_x, j) => j !== i) }, CONDITIONS[c.id] || c.id));
    if (st.exh)
        without({ ...st, exh: 0 }, CONDITIONS.exhaustion);
    (st.act || []).forEach((a, i) => without({ ...st, act: st.act.filter((_x, j) => j !== i) }, actName(ctx, a)));
    return out;
}
function changedNote(ctx, box, key, chg, show = String) {
    const p = el('p', 'drawer-text p2-chg-note');
    p.dataset.chg = key;
    p.append(el('b', chg.now > chg.was ? 'p2-up' : 'p2-down', `Сейчас ${show(chg.now)}`), `, обычно ${show(chg.was)}.`);
    const who = whoChanges(ctx, key);
    if (who.length) {
        p.append(' Меняет: ');
        who.forEach((n, i) => { p.append(nameNode(n, 'p2-who'), i < who.length - 1 ? ', ' : '.'); });
    }
    box.append(p);
}
function cell(ctx, calm, o) {
    const chg = changeOf(ctx, calm, o.k);
    const show = (n) => (/^[+−-]/.test(o.v) ? signed(n) : `${n}`) + (o.unit ? ` ${o.unit}` : '');
    const b = numTile({ n: o.n, v: o.v, unit: o.unit, mod: o.mod, ab: o.ab }, () => o.open(chg ? (box) => changedNote(ctx, box, o.k, chg, show) : undefined), 'p2-cell');
    b.dataset.k = o.k;
    if (chg)
        markChanged(b, chg, show);
    return b;
}
function markChanged(node, chg, show) {
    node.classList.add(chg.now > chg.was ? 'is-over' : 'is-under');
    node.dataset.was = String(chg.was);
    node.setAttribute('aria-description', `сейчас ${chg.now > chg.was ? 'выше' : 'ниже'} обычного, обычно ${show(chg.was)}`);
}
function spellRow(ctx, calm, sc, many) {
    var _a, _b, _c;
    const row = el('div', 'p2-grid p2-mag');
    row.dataset.cls = sc.cls;
    const cls = ((_c = (_b = (_a = ctx.rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, sc.cls)) === null || _c === void 0 ? void 0 : _c.n) || '';
    const by = `от ${ABILITY_OF[sc.ab]}`;
    row.append(many && cls ? rowHead(cls, `заклинания ${by}`) : rowHead('Заклинания', by), cell(ctx, calm, { k: 'dc.' + sc.cls, n: 'Сложность', v: `${sc.dc}`, open: (more) => magSheet(ctx, sc, more, 'dc') }), cell(ctx, calm, { k: 'atk.' + sc.cls, n: 'Атака', v: signed(sc.atk), open: (more) => magSheet(ctx, sc, more, 'atk') }));
    return row;
}
function rowHead(n, hint) {
    const head = el('div', 'p2-cell p2-head');
    head.append(el('span', 'p2-head-n', n), el('span', 'p2-head-h', hint));
    return head;
}
function defRow(ctx, calm) {
    const list = defGroups(ctx).map((g) => defPlate(ctx, calm, g));
    if (!list.length)
        return null;
    const row = el('div', 'p2-defs');
    row.append(...list);
    fitTags(row);
    return row;
}
function defPlate(ctx, calm, g) {
    const fresh = g.xs.filter((x) => changeOf(ctx, calm, x.key));
    const { b, tags } = tagPlate(g.n, () => defSheet(ctx, g, fresh.length ? (box) => {
        const p = el('p', 'drawer-text p2-chg-note');
        p.dataset.chg = g.n;
        p.append(el('b', 'p2-up', 'Сейчас, пока действует эффект: '), fresh.map(defName).join(', '), '.');
        box.append(p);
    } : undefined), { cls: 'p2-def' });
    b.dataset.def = g.n;
    for (const x of g.xs) {
        const t = defTag(x);
        if (fresh.includes(x)) {
            t.classList.add('is-now');
            t.setAttribute('aria-description', 'действует сейчас, от эффекта');
        }
        tags.append(t);
    }
    return b;
}
function kitGrid(ctx, calm, body) {
    const grid = el('div', 'p2-grid p2-kit');
    if (ctx.sheet.shows.gear) {
        grid.append(rowHead('Владения', 'чему обучены'));
        for (const p of profList(ctx))
            grid.append(cell(ctx, calm, { k: 'prof.' + p.id, n: p.n, v: p.v, unit: p.unit, open: () => profsSheet(ctx, p.n) }));
    }
    for (const q of body) {
        grid.append(cell(ctx, calm, { k: q.id, n: q.n, v: q.v, unit: q.unit, open: (more) => numSheet(ctx, { title: q.title, tile: { n: q.n, v: q.v, unit: q.unit }, from: q.from || '', text: q.text, more }) }));
    }
    return grid;
}
export function stockList(ctx) {
    var _a, _b, _c, _d;
    const s = ctx.sheet;
    const out = [];
    const base = resList(ctx);
    const dice = dieStocks(ctx);
    if (dice.length > 1)
        out.push({ id: 'hd', n: 'Кости хитов', left: dice.reduce((n, r) => n + r.left, 0), max: dice.reduce((n, r) => n + r.max, 0), open: (c = ctx) => dieSheet(c) });
    else
        out.push(...dice);
    for (const [id, r] of Object.entries((s.res || {}))) {
        const on = ([]).concat(r.on || []);
        if (!on.some((x) => x === 'short' || x === 'long' || x === 'dawn'))
            continue;
        if (s.body && !(s.acts || []).some((a) => (a.res || a.id) === id || (a.pay || []).some((p) => ([]).concat(p.res || []).includes(id))))
            continue;
        if (((_a = r.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item' || id === PACT_RES || ((_c = (_b = ctx.rules.spells) === null || _b === void 0 ? void 0 : _b.has) === null || _c === void 0 ? void 0 : _c.call(_b, id.split('@')[0])))
            continue;
        const known = base.some((x) => x.id === id);
        out.push({ id, n: r.n || ((_d = r.src) === null || _d === void 0 ? void 0 : _d.n) || 'Запас', left: r.left, max: r.max, src: r.src,
            open: (c = ctx) => { const own = stockOpen(id); if (own)
                own(c);
            else if (known)
                resSheet(c, id);
            else
                stockSheet(c, id); } });
    }
    return out;
}
const dieStocks = (ctx) => resList(ctx).filter((x) => x.id.startsWith('hd'))
    .map((r) => ({ id: r.id, n: `Кости хитов к${r.id.slice(2)}`, left: r.left, max: r.max, open: (c = ctx) => resSheet(c, r.id) }));
const deeper = (ctx) => Object.create(ctx, { drawer: { value: Object.assign(Object.create(ctx.drawer), { show: ctx.drawer.push }) } });
function dieSheet(ctx) {
    const deep = deeper(ctx);
    ctx.drawer.show({
        title: 'Кости хитов', sub: 'по одной за каждый уровень',
        body: (box) => {
            say(box, 'Ими вы лечитесь на коротком отдыхе. У каждого класса кость своя: чем она больше, тем больше хитов может вернуть.');
            const grid = el('div', 'p2-grid p2-stocks'), dice = dieStocks(ctx);
            grid.append(...dice.map((r) => stockCell(r, () => r.open(deep))));
            box.append(grid);
            for (const r of dice) {
                const who = Object.keys(ctx.sheet.levels || {}).map((c) => ctx.rules.classes.get(c)).filter((c) => `hd${c === null || c === void 0 ? void 0 : c.hd}` === r.id).map((c) => c.n.toLowerCase());
                if (who.length)
                    say(box, `к${r.id.slice(2)}: ${who.join(', ')}.`);
            }
        },
    });
}
export function openStock(ctx, id) {
    const r = [...stockList(ctx), ...dieStocks(ctx)].find((x) => x.id === id);
    if (r)
        r.open(ctx);
    else
        stockSheet(ctx, id);
}
function stockSheet(ctx, id) {
    var _a, _b;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id];
    if (!r)
        return;
    stockWindow(ctx, {
        title: r.n || ((_b = r.src) === null || _b === void 0 ? void 0 : _b.n) || 'Запас', sub: leftOf(r.left, r.max),
        body: (box) => {
            say(box, `${backWords(r)} Тратится умениями: они на вкладке «Бой» ${byScreen('и в правой шторке (проведите пальцем влево)', 'и «Умения»', 'и в правой шторке')}.`.trim());
            const f = fromLine(ctx, r.src ? [r.src] : []);
            if (f)
                box.append(f);
        },
        fix: resFixes(ctx, id), again: () => stockSheet(ctx, id),
    });
}
function stockCell(r, onTap) {
    const b = btn('p2-st', onTap);
    b.dataset.res = r.id;
    b.setAttribute('aria-label', r.say || `${r.n}: ${leftOf(r.left, r.max)}`);
    const l = el('span', 'p2-l', soft(r.n));
    l.dataset.full = r.n;
    b.append(l);
    if (r.signs) {
        const box = el('span', 'p2-st-s' + (r.signs.length > 6 ? ' is-many' : ''));
        box.append(...r.signs);
        b.append(box);
    }
    else
        b.append(resPipsEl(r.id, { left: r.left, max: r.max, src: r.src }, 6));
    if (!r.left)
        b.classList.add('is-out');
    return b;
}
function fitStockNames(box) {
    var _a;
    const fit = () => {
        for (const l of (box.querySelectorAll('.p2-st > .p2-l'))) {
            const full = l.dataset.full;
            if (!full)
                continue;
            if (l.textContent !== soft(full))
                l.textContent = soft(full);
            const lh = parseFloat(getComputedStyle(l).lineHeight) || 12;
            if (l.scrollWidth <= l.clientWidth + 1 && l.offsetHeight <= lh * 2 + 2)
                continue;
            const short = shortStock(full);
            if (short)
                l.textContent = short;
        }
    };
    requestAnimationFrame(fit);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(fit));
}
export function stocksSheet(ctx) {
    const deep = deeper(ctx);
    ctx.drawer.show({
        title: 'Запасы', sub: 'кости хитов и умения героя',
        body: (box) => {
            box.append(stocksGrid(ctx, deep));
        },
    });
}
export function stocksGrid(ctx, to = ctx) {
    const grid = el('div', 'p2-grid p2-stocks'), foes = foeStock(ctx);
    const list = stockList(ctx), hd = list.filter((r) => /^hd/.test(r.id));
    for (const r of [...hd, ...surgeStock(ctx), ...ownStocks(ctx), ...list.filter((r) => !hd.includes(r)), ...(foes ? [foes] : [])])
        grid.append(stockCell(r, () => r.open(to)));
    fitStockNames(grid);
    return grid;
}
