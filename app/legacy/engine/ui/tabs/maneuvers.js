// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/maneuvers.js
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { el, p, note, foot, head, win, pips, acts, strikeBtn } from './own-kit.js';
const MOMENTS = [['hit', 'Когда вы попали'], ['roll', 'Чтобы попасть'], ['self', 'В свой ход'], ['foe', 'Когда бьют вас'], ['check', 'К проверке вне боя']];
function momentOf(ctx, a) {
    var _a, _b;
    if ((_b = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.check)
        return 'check';
    const w = [].concat(a.when || []);
    const has = (...l) => l.some((x) => (w).includes(x));
    return has('my-hit') ? 'hit' : has('attack', 'miss') ? 'roll' : a.cost === 'reaction' ? 'foe' : 'self';
}
const mine = (ctx) => (ctx.sheet.acts || []).filter((a) => { var _a, _b; return ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'option' && ((_b = ctx.rules.options.get(a.src.id)) === null || _b === void 0 ? void 0 : _b.grp) === 'maneuver'; });
const pools = (ctx) => [...new Set(mine(ctx).flatMap((a) => (a.pay || []).flatMap((x) => x.res || [])))].filter((id) => { var _a; return (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]; }).map((id) => [id, ctx.sheet.res[id]]);
export function manBar(ctx) {
    const l = pools(ctx);
    if (!l.length)
        return [];
    return [stripBar('Приёмы', l.flatMap(([id, r]) => [pips(id, r), el('span', 'ps-bar-k', `к${r.die}`)]), () => manSheet(ctx), { say: `Приёмы: ${l.map(([, r]) => `костей к${r.die} ${r.left} из ${r.max}`).join(', ')}. Открыть все приёмы` })];
}
export function manSheet(ctx, o = {}) {
    const l = mine(ctx), rs = pools(ctx);
    win(ctx, 'Приёмы', `кости и все ваши приёмы: ${l.length}`, (box, top) => {
        for (const [id, r] of rs) {
            const h = el('div', 'ps-top');
            h.append(pips(id, r, 'is-big'), p(`Осталось ${r.left} из ${r.max}. Каждый приём бросает одну кость к${r.die}, и она потрачена.`, 'ps-left'));
            box.append(h);
        }
        for (const [k, n] of MOMENTS) {
            const g = l.filter((a) => momentOf(ctx, a) === k);
            if (!g.length)
                continue;
            box.append(head(n));
            if (k === 'hit')
                box.append(note('Искать их здесь не нужно: попали, и окно удара само предложит подходящие.'));
            box.append(acts(ctx, 'own.man-' + k, g.map((a) => a.id)));
        }
        if (o.fix)
            fixPart(ctx, box, rs.flatMap(([id]) => resFixes(ctx, id)), () => manSheet(ctx, o));
        const b = strikeBtn(ctx);
        if (b)
            top.append(b);
        top.append(foot('Все кости вернёт любой отдых, короткий тоже.'));
    });
}
