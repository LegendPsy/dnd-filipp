// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/parts.js
import { parseMarkup } from '../../../texts/markup.js';
import { signed } from '../words.js';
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
                });
                const n = el('span', 'roll-n');
                if (r.prof !== undefined)
                    n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
                n.append(r.n);
                const out = el('span', 'roll-out');
                b.append(n, el('b', 'roll-v', signed(r.v)), out);
                list.append(b);
            }
            box.append(list);
            if (spec.foot)
                box.append(el('p', 'drawer-foot', spec.foot));
        },
    });
}
function diceText(ev) {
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
}
