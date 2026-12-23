// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fix.js
import { el, btn } from './tabs/parts.js';
import { roman } from './words.js';
import { resPipsEl, leftOf } from './res.js';
function stepRow(ctx, label, v, send, out, again, id) {
    var _a;
    const row = el('div', 'fx-row');
    const minus = btn('cond-b fx-b', () => go(v.used + 1));
    minus.textContent = '−';
    minus.setAttribute('aria-label', label ? `${label}: потратить одну` : 'Потратить одну');
    minus.disabled = v.left <= 0;
    const plus = btn('cond-b fx-b', () => go(v.used - 1));
    plus.textContent = '+';
    plus.setAttribute('aria-label', label ? `${label}: вернуть одну` : 'Вернуть одну');
    plus.disabled = v.used <= 0;
    const mid = el('span', 'fx-mid');
    mid.append(el('b', '', label), el('span', '', ` ${leftOf(v.left, v.max)}`));
    if (id && ((_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]))
        mid.append(resPipsEl(id, ctx.sheet.res[id]));
    row.append(minus, mid, plus);
    function go(used) {
        const r = send(used);
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        again();
    }
    return row;
}
export function slotsSheet(ctx) {
    ctx.drawer.show({
        title: 'Ячейки заклинаний', sub: 'поправить вручную',
        body: (box) => {
            box.append(el('p', 'gr-note', 'Ячейки тратятся сами, когда накладываете заклинание здесь. Если сыграли словами или ошиблись: «−» потратит ячейку, «+» вернёт.'));
            const out = el('p', 'gr-todo');
            for (const sl of ctx.sheet.slots || []) {
                const max = sl.max + (sl.extra || 0);
                if (!max)
                    continue;
                box.append(stepRow(ctx, `${roman(sl.lvl)} круг:`, { left: sl.left, max, used: sl.used }, (used) => ctx.play({ t: 'slot.set', lvl: sl.lvl, used }), out, () => slotsSheet(ctx)));
            }
            box.append(out);
        },
    });
}
export function resFix(ctx, box, id, again) {
    var _a;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id];
    if (!r || r.free)
        return;
    const out = el('p', 'gr-todo');
    box.append(el('h3', 'gr-h', 'Поправить вручную'), stepRow(ctx, '', { left: r.left, max: r.max, used: r.used }, (used) => ctx.play({ t: 'res.set', res: id, used }), out, again, id), out);
}
const SPANS = ([[1, '1 минута', '1 мин'], [10, '10 минут', '10 мин'], [60, '1 час', '1 час'], [480, '8 часов', '8 часов']]);
export function timeBlock(ctx, box) {
    const part = el('div', 'fx-time');
    part.append(el('h3', 'rest-h', 'Прошло время'));
    part.append(el('p', 'fx-why', 'Дорога, разговор, поиски: заклинания и эффекты кончатся вовремя.'));
    const row = el('div', 'fx-spans');
    const out = el('p', 'gr-todo');
    for (const [min, label, short] of SPANS) {
        const b = btn('cond-b', () => {
            var _a, _b;
            const act = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).length;
            const r = ctx.play({ t: 'time.pass', min });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            const gone = act - (((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).length;
            out.textContent = `Прошло: ${label}.${gone > 0 ? ` Закончилось действующих эффектов: ${gone}.` : ''}`;
        });
        b.textContent = short;
        b.setAttribute('aria-label', `Прошло: ${label}`);
        row.append(b);
    }
    part.append(row, out);
    box.append(part);
}
