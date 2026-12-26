// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fix.js
import { el, say } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { roman } from './words.js';
import { resPipsEl } from './res.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';
export function fixPart(ctx, box, list, again) {
    if (!list.length)
        return;
    const out = el('p', 'gr-todo');
    box.append(partHead('Поправить вручную'));
    for (const x of list) {
        const used = x.max - x.left;
        const go = (n) => {
            var _a;
            const r = x.send(n);
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            const top = ((_a = box.closest('.drawer-body')) === null || _a === void 0 ? void 0 : _a.scrollTop) || 0;
            ctx.redraw();
            again();
            const body = top ? document.querySelector('.drawer-layer:not([hidden]) .drawer.is-in .drawer-body') : null;
            if (body)
                body.scrollTop = top;
        };
        const aria = (t) => (x.label ? `${x.label}: ${t}` : t[0].toUpperCase() + t.slice(1));
        const mid = el('span', 'fx-mid');
        if (x.label)
            mid.append(el('b', '', x.label));
        mid.append(x.none && !x.left ? el('b', '', x.none) : resPipsEl(x.id, { left: x.left, max: x.max, src: x.src }));
        box.append(stepRow([
            stepBtn(-1, () => go(used + 1), { off: x.left <= 0, say: aria('потратить одну') }),
            stepBtn(1, () => go(used - 1), { off: used <= 0, say: aria('вернуть одну') }),
        ], mid, { cls: 'fx-row' }));
    }
    box.append(out);
}
export function resFixes(ctx, id) {
    var _a;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id];
    return !r || r.free ? [] : [{ id, left: r.left, max: r.max, src: r.src, send: (used) => ctx.play({ t: 'res.set', res: id, used }) }];
}
export function stockWindow(ctx, o) {
    ctx.drawer.show({ title: o.title, sub: o.sub, body: (box) => { o.body(box); fixPart(ctx, box, o.fix, o.again); } });
}
export function slotsSheet(ctx) {
    const fix = [];
    for (const sl of ctx.sheet.slots || []) {
        const max = sl.max + (sl.extra || 0);
        if (max)
            fix.push({ id: 'slot', label: `${roman(sl.lvl)} круг`, left: sl.left, max, send: (used) => ctx.play({ t: 'slot.set', lvl: sl.lvl, used }) });
    }
    stockWindow(ctx, {
        title: 'Ячейки заклинаний', sub: 'вернутся после долгого отдыха',
        body: (box) => say(box, 'Тратятся сами, когда накладываете заклинание. Сыграли словами или ошиблись: поправьте здесь.'),
        fix, again: () => slotsSheet(ctx),
    });
}
const SPANS = ([[1, '1 минута', '1 мин'], [10, '10 минут', '10 мин'], [60, '1 час', '1 час'], [480, '8 часов', '8 часов']]);
export function timeBlock(ctx, box) {
    const part = el('div', 'fx-time');
    part.append(partHead('Прошло время'));
    part.append(el('p', 'fx-why', 'Дорога, разговор, поиски: заклинания и эффекты кончатся вовремя.'));
    const out = el('p', 'gr-todo');
    const row = modeSwitch(SPANS.map(([min, label, short]) => ({ v: min, n: short, data: { span: label } })), undefined, (min) => {
        var _a, _b, _c;
        const label = (_a = SPANS.find((x) => x[0] === min)) === null || _a === void 0 ? void 0 : _a[1];
        const act = (((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).length;
        const r = ctx.play({ t: 'time.pass', min });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        const gone = act - (((_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.act) || []).length;
        out.textContent = `Прошло: ${label}.${gone > 0 ? ` Закончилось действующих эффектов: ${gone}.` : ''}`;
    }, { label: 'Сколько времени прошло', hide: true, again: true, key: 'spans' });
    part.append(row, out);
    box.append(part);
}
