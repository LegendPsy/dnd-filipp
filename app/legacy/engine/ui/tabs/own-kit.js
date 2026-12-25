// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/own-kit.js
import { el, btn, useBtn, sayMarked } from './parts.js';
import { softBtn as soft } from '../kit.js';
import { partHead } from '../heads.js';
import { fromTo } from '../nums.js';
import { roman } from '../words.js';
import { actsOf } from '../drawer.js';
import { resLook } from '../res.js';
import { tray, settle } from '../picks.js';
import { tile } from '../tile.js';
import { soulCell } from '../souls.js';
import { optionTexts } from '../../../texts/ru/features/index.js';
import { noLine, askNeed, openPinned, atkSheet } from './fight.js';
export { el, btn, useBtn };
export const p = (t, cls = 'so-p') => el('p', cls, t);
export const note = (t) => p(t, 'ps-note');
export const foot = (t) => p(t, 'drawer-foot');
export const head = (t, o = {}) => partHead(t, { s: true, cls: 'ps-h', ...o });
export const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
export const low = (t) => (t ? t[0].toLowerCase() + t.slice(1) : t);
export const actOf = (ctx, id) => (ctx.sheet.acts || []).find((a) => a.id === id);
export const onAct = (ctx, id) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((a) => a.id === id); };
export const lvlOf = (ctx, cls) => { var _a; return ((_a = ctx.sheet.levels) === null || _a === void 0 ? void 0 : _a[cls]) || 0; };
export const hasFeat = (ctx, id) => (ctx.sheet.feats || []).some((f) => f.id === id && !f.no);
export function svg(cls, box, html) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', box);
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = html;
    return s;
}
export const relabel = (b, t) => { const w = b.querySelector('.use-btn-t'); if (w)
    w.textContent = t; };
export function softBtn(n, fn, cls) {
    const b = soft(n, fn, cls);
    if (cls)
        b.dataset.stay = '';
    return b;
}
export function win(ctx, title, sub, body) {
    ctx.drawer.push({ title, sub, body: (box) => {
            const out = el('p', 'drawer-foot'), top = actsOf(box);
            out.setAttribute('aria-live', 'polite');
            body(box, top, out);
            top.append(out);
        } });
}
function holdOpen() {
    for (const c of document.querySelectorAll('.drawer-layer .drawer')) {
        const m = el('i');
        m.dataset.more = '';
        m.hidden = true;
        c.append(m);
        setTimeout(() => m.remove(), 60);
    }
}
export function go(ctx, out, cmd, o = {}) {
    var _a;
    const r = ctx.play(cmd);
    if (r.no) {
        if (r.no.need)
            askNeed(ctx, out, r.no, cmd, (c) => go(ctx, out, c, o));
        else
            noLine(ctx, out, r.no, o.again || (() => out.replaceChildren()));
        return null;
    }
    (_a = o.done) === null || _a === void 0 ? void 0 : _a.call(o, r);
    ctx.redraw();
    if (o.stay) {
        o.stay(r);
        holdOpen();
    }
    else if (!(r.events || []).some((e) => e.t === 'roll'))
        ctx.drawer.hide();
    return r;
}
export function pickGrid(cells, now, set, o = {}) {
    const g = el('div', 'so-grid ow-grid' + (o.cls ? ' ' + o.cls : ''));
    if (o.cols)
        g.style.gridTemplateColumns = `repeat(${o.cols}, minmax(0, 1fr))`;
    g.dataset.stay = '';
    g.setAttribute('role', 'radiogroup');
    if (o.label)
        g.setAttribute('aria-label', o.label);
    const bs = [];
    const mark = (v) => bs.forEach(([b, x]) => { b.classList.toggle('is-pick', x === v); b.setAttribute('aria-checked', String(x === v)); });
    for (const c of cells) {
        const what = [...(c.pic ? [c.pic] : []), ...(c.n ? [el(c.empty ? 'span' : 'b', '', c.n)] : []), ...(c.s ? [el('small', '', c.s)] : [])];
        if (c.empty) {
            const f = el('span', 'so-free');
            f.append(...what);
            g.append(f);
            continue;
        }
        const b = (soulCell(what, () => { mark(c.v); set(c.v); }, true));
        if (c.cls)
            b.classList.add(c.cls);
        if (c.off)
            b.disabled = true;
        if (c.say)
            b.setAttribute('aria-label', c.say);
        bs.push([b, c.v]);
        g.append(b);
    }
    mark(now);
    return g;
}
export function row(n, side, text, tap, cls = '') {
    const c = 'as-row' + (cls ? ' ' + cls : ''), b = tap ? btn(c, tap) : el('div', c);
    b.append(el('b', '', n), typeof side === 'string' ? el('small', '', side) : side);
    if (text)
        b.append(el('span', '', text));
    return b;
}
export function rows(list) {
    const g = el('div', 'as-rows');
    g.dataset.stay = '';
    g.append(...list);
    return g;
}
export function keep(n, text, on = true) {
    const k = el('div', 'so-keep' + (on ? ' is-on' : ''));
    k.append(el('b', '', n), el('span', '', text));
    return k;
}
export const pip = (id, r, st = '') => el('i', `pip ${resLook(id, r === null || r === void 0 ? void 0 : r.src)}${st ? ' ' + st : ''}`);
export function pips(id, r, cls = '', go = 0) {
    const s = el('span', 'so-pips' + (cls ? ' ' + cls : ''));
    s.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < r.max; i++)
        s.append(pip(id, r, i >= r.left ? 'is-spent' : i >= r.left - go ? 'is-go' : ''));
    return s;
}
export function meter(ctx, id, d, n) {
    var _a, _b;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id];
    if (!r)
        return el('span');
    const to = Math.max(0, Math.min(r.max, r.left + d));
    const m = fromTo({ n: '', sign: pip(id, r), kind: 'pool', ...(r.max <= 10 ? { under: pips(id, { ...r, left: Math.max(r.left, to) }, 'is-row', Math.abs(d)) } : {}) });
    m.set(n || r.n || ((_b = r.src) === null || _b === void 0 ? void 0 : _b.n) || 'Запас', r.left, to, r.max);
    return m.el;
}
export function slotMark(lvl, n, st, cls = '') {
    const g = el('span', 'tk-slot ow-slot' + (cls ? ' ' + cls : '')), ps = el('span', 'pips');
    for (let i = 0; i < n; i++)
        ps.append(el('i', `pip pip-gem rs rs-slot ${st(i)}`));
    g.append(el('b', '', roman(lvl)), ps);
    return g;
}
export function strikeBtn(ctx, fit = () => true, word = 'Ударить') {
    const a = (ctx.sheet.attacks || []).find((x) => x.kind === 'weapon' && x.ready && fit(x));
    return a ? useBtn(() => { atkSheet(ctx, a); }, { label: `${word}: ${a.n}` }) : null;
}
export function acts(ctx, place, ids) {
    const list = ids.map((x) => actOf(ctx, x)).filter(Boolean);
    if (!list.length)
        return el('span');
    const g = tray(place, list.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })));
    g.dataset.stay = '';
    return settle(g);
}
export const optText = (id) => (optionTexts)[id] || {};
export function optSheet(ctx, o, sub) {
    win(ctx, o.n, sub || '', (box) => {
        const t = optText(o.id);
        sayMarked(box, t.f || t.s || o.note || '');
        if (t.up)
            sayMarked(box, t.up);
    });
}
