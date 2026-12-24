// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fix.js
import { el } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { roman } from './words.js';
import { resPipsEl, leftOf } from './res.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';
function fixRow(ctx, label, v, send, out, again, id) {
    var _a;
    const minus = stepBtn(-1, () => go(v.used + 1), { off: v.left <= 0, say: label ? `${label}: потратить одну` : 'Потратить одну' });
    const plus = stepBtn(1, () => go(v.used - 1), { off: v.used <= 0, say: label ? `${label}: вернуть одну` : 'Вернуть одну' });
    const mid = el('span', 'fx-mid');
    mid.append(el('b', '', label), el('span', '', ` ${leftOf(v.left, v.max)}`));
    if (id && ((_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]))
        mid.append(resPipsEl(id, ctx.sheet.res[id]));
    const row = stepRow([minus, plus], mid, { cls: 'fx-row' });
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
                box.append(fixRow(ctx, `${roman(sl.lvl)} круг:`, { left: sl.left, max, used: sl.used }, (used) => ctx.play({ t: 'slot.set', lvl: sl.lvl, used }), out, () => slotsSheet(ctx)));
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
    box.append(partHead('Поправить вручную'), fixRow(ctx, '', { left: r.left, max: r.max, used: r.used }, (used) => ctx.play({ t: 'res.set', res: id, used }), out, again, id), out);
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
