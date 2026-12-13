// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/parts.js
import { parseMarkup } from '../../../texts/markup.js';
import { signed } from '../words.js';
import { offers } from '../../core/offers.js';
import { tipRow } from '../tips.js';
export function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls)
        e.className = cls;
    if (text !== undefined)
        e.textContent = text;
    return e;
}
export function btn(cls, onTap) {
    const b = (el('button', cls));
    b.type = 'button';
    b.addEventListener('click', onTap);
    return b;
}
export function vals(cls, values, none = 'нет') {
    const box = el('span', ('vals ' + cls).trim());
    if (!values.length) {
        box.classList.add('is-empty');
        box.append(el('span', 'val-none', none));
        return box;
    }
    values.forEach((v, i) => { box.append(el('span', 'val', v)); if (i < values.length - 1)
        box.append(el('span', 'val-sep', ', ')); });
    return box;
}
export function say(box, text) {
    for (const p of text.split('\n'))
        box.append(el('p', 'drawer-text', p));
}
export function sayMarked(box, text) {
    var _a;
    for (const para of text.split('\n')) {
        const p = el('p', 'drawer-text');
        const ends = [];
        for (const piece of parseMarkup(para)) {
            if (piece.kind === 'text')
                p.append(piece.text);
            else if (piece.kind === 'e')
                ends.push(el('p', 'drawer-text mk-e', piece.text));
            else {
                const m = el('span', 'mk-' + piece.kind, piece.text);
                if (piece.type)
                    m.dataset.dmg = piece.type;
                p.append(m);
            }
        }
        if ((_a = p.textContent) === null || _a === void 0 ? void 0 : _a.trim())
            box.append(p);
        box.append(...ends);
    }
}
export function rollSheet(ctx, spec) {
    var _a, _b;
    const mode = [ctx.adv === 1 ? 'с преимуществом' : ctx.adv === -1 ? 'с помехой' : '', ctx.ui.insp && !((_b = (_a = ctx.hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) ? 'с вдохновением' : ''].filter(Boolean).join(', ');
    ctx.drawer.show({
        title: spec.title, sub: [spec.sub, mode].filter(Boolean).join(' · '),
        body: (box) => {
            var _a;
            if (spec.mode)
                box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
            if (spec.text)
                say(box, spec.text);
            const list = el('div', 'rolls');
            for (const r of spec.rows) {
                const b = btn('roll', () => {
                    var _a, _b;
                    const insp = ctx.ui.insp && !((_b = (_a = ctx.hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
                    const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp });
                    if (!res.no && insp.insp) {
                        ctx.ui.insp = false;
                        ctx.redraw();
                    }
                    const ev = res.events.find((e) => e.t === 'roll');
                    out.replaceChildren();
                    if (res.no) {
                        out.append(el('span', 'roll-no', res.no.n));
                        return;
                    }
                    if (!ev)
                        return;
                    out.append(el('b', 'roll-total', String(ev.total)), el('small', 'roll-dice', diceText(ev)));
                    b.classList.add('is-rolled');
                    if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check')
                        rerollOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
                    if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check')
                        addOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
                });
                const n = el('span', 'roll-n');
                if (r.prof !== undefined)
                    n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
                n.append(r.n);
                const out = el('span', 'roll-out');
                b.append(n, el('b', 'roll-v', signed(r.v)), out);
                list.append(b);
            }
            const foot = el('div', 'rr-box');
            box.append(list, foot);
            if (spec.foot)
                box.append(el('p', 'drawer-foot', spec.foot));
            (_a = spec.more) === null || _a === void 0 ? void 0 : _a.call(spec, box);
            if (spec.mode)
                tipRow(ctx, box, ['adv', 'd20'], () => rollSheet(ctx, spec));
        },
    });
}
export function rerollOffer(ctx, box, roll, t = 'fail-save') {
    var _a, _b;
    box.replaceChildren();
    const list = offers(ctx.hero, { t, roll }, ctx.rules).list.filter((o) => { var _a, _b; return o.kind === 'act' && o.can && o.cost === 'free' && !((_b = (_a = o.cmd) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.roll); });
    for (const o of list) {
        const left = (_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[o.id]) === null || _b === void 0 ? void 0 : _b.left;
        const b = btn('cond-b rr-go', () => {
            var _a;
            const r = ctx.play({ t: 'reroll', roll, via: o.id });
            if (r.no) {
                box.replaceChildren(el('p', 'roll-no', r.no.n));
                return;
            }
            const e = (ctx.hero.log || []).find((x) => x.id === roll);
            ctx.redraw();
            box.replaceChildren(el('p', 'gr-note', `${o.n}: новый бросок ${(_a = e === null || e === void 0 ? void 0 : e.total) !== null && _a !== void 0 ? _a : ''} (${e ? diceText(e) : ''}). Берётся он, даже если хуже.`));
        });
        b.textContent = `Провалили? ${o.n}: перебросить${left !== undefined ? ` (осталось ${left})` : ''}`;
        box.append(b);
    }
}
export function addOffer(ctx, box, roll, t) {
    const list = offers(ctx.hero, { t, roll }, ctx.rules).list.filter((o) => { var _a, _b; return o.can && ((_b = (_a = o.cmd) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.roll) === roll; });
    for (const o of list) {
        const b = btn('cond-b rr-go', () => {
            var _a;
            const r = ctx.play(o.cmd);
            if (r.no) {
                b.replaceWith(el('p', 'roll-no', r.no.n));
                return;
            }
            const e = (ctx.hero.log || []).find((x) => x.id === roll);
            ctx.redraw();
            b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${(_a = e === null || e === void 0 ? void 0 : e.total) !== null && _a !== void 0 ? _a : ''}.`));
        });
        b.textContent = `Провалили? ${o.n}: прибавить кость`;
        box.append(b);
    }
}
export function diceText(ev) {
    const used = ev.dice.filter((d) => !d.off).map((d) => d.v);
    const off = ev.dice.filter((d) => d.off).map((d) => d.v);
    return `к20: ${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}
export function fitLabels(box, sel, name, room) {
    var _a, _b;
    const fit = () => {
        var _a, _b;
        if (!box.isConnected) {
            removeEventListener('resize', fit);
            (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.removeEventListener) === null || _b === void 0 ? void 0 : _b.call(_a, 'loadingdone', fit);
            return;
        }
        box.style.removeProperty(name);
        let k = 1;
        for (const n of (box.querySelectorAll(sel))) {
            const r = room(n) - 2;
            if (n.scrollWidth > r)
                k = Math.min(k, r / n.scrollWidth);
        }
        if (k < 1)
            box.style.setProperty(name, String(Math.floor(k * 100) / 100));
    };
    requestAnimationFrame(fit);
    const done = () => { fit(); box.dataset.fit = '1'; };
    const first = (box.querySelector(sel));
    if (document.fonts && first) {
        (_b = (_a = document.fonts).addEventListener) === null || _b === void 0 ? void 0 : _b.call(_a, 'loadingdone', fit);
        document.fonts.load(getComputedStyle(first).font, first.textContent || 'Т')
            .catch(() => { })
            .then(() => requestAnimationFrame(done));
    }
    else
        requestAnimationFrame(done);
    addEventListener('resize', fit);
    return fit;
}
export function modeRow(ctx, redo) {
    const mode = el('div', 'row mode ft-mode');
    mode.setAttribute('role', 'radiogroup');
    for (const [v, n] of ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
        const b = btn('mode-b', () => { ctx.setAdv(v); redo(); });
        b.textContent = n;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(ctx.adv === v));
        if (ctx.adv === v)
            b.classList.add('is-on');
        mode.append(b);
    }
    return mode;
}
export function heroPic(ctx) {
    var _a, _b;
    const pic = el('div', 'ch-pic');
    const face = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
    if (face) {
        const img = (el('img', 'ch-face'));
        img.src = face;
        img.alt = '';
        pic.append(img);
    }
    else
        pic.append(el('span', 'ch-mono', (((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || '?').trim().charAt(0).toUpperCase()));
    return pic;
}
