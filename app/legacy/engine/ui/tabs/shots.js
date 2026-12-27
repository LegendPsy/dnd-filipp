// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/shots.js
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { el, svg, p, note, foot, head, win, acts, actOf, strikeBtn } from './own-kit.js';
const SHOTS = 'arcane-shot', CURVE = 'curving-shot';
const arrow = (st = '') => svg('ow-arrow' + (st ? ' ' + st : ''), '0 0 44 14', '<path class="s" d="M8 7h28"/><path class="h" d="M43 7l-10-4.5 2.5 4.5-2.5 4.5z"/><path class="f" d="M1 2.5h7L12 7l-4 4.5H1L4.5 7z"/><path class="ow-lit" d="M43 7l-10-4.5 2.5 4.5zM1 2.5h7L12 7H4.5zM8 6h26v.8H8z"/><path class="ow-dim" d="M43 7l-10 4.5 2.5-4.5zM1 11.5h7L12 7H4.5z"/>');
function arrows(r, cls = '') {
    const s = el('span', 'ow-arrows' + (cls ? ' ' + cls : ''));
    for (let i = 0; i < r.max; i++)
        s.append(arrow(i < r.left ? '' : 'is-off'));
    return s;
}
const isBow = (a) => /^(shortbow|longbow)$/.test(a.with || '') || (a.range === 'ranged' && /bow/.test(a.with || '') && !/crossbow/.test(a.with));
export function shotBar(ctx) {
    var _a;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[SHOTS];
    return r ? [stripBar('Магические выстрелы', [arrows(r)], () => shotSheet(ctx), { cls: 'is-soul', say: `Магические выстрелы: ${r.left} из ${r.max}. Открыть` })] : [];
}
export function shotSheet(ctx, o = {}) {
    const r = ctx.sheet.res[SHOTS];
    const all = (ctx.sheet.acts || []).filter((a) => { var _a, _b; return ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'option' && ((_b = ctx.rules.options.get(a.src.id)) === null || _b === void 0 ? void 0 : _b.grp) === SHOTS; });
    const hit = all.filter((a) => [].concat(a.when || []).includes(('my-hit')));
    const aim = all.filter((a) => !hit.includes(a));
    const ids = (l) => l.map((a) => a.id);
    win(ctx, 'Магические выстрелы', `вы знаете ${all.length}`, (box, top) => {
        const h = el('div', 'ps-top');
        h.append(arrows(r, 'is-big'), p(`Осталось ${r.left} из ${r.max}. За ход одна такая стрела.`, 'ps-left'));
        box.append(h);
        if (hit.length)
            box.append(head('Когда стрела попала'), note('Попали из лука, и окно удара само предложит эти стрелы.'), acts(ctx, 'own.shot-hit', ids(hit)));
        if (aim.length)
            box.append(head('Вместо броска атаки'), note('Попадание не бросают: цель сама пробует увернуться.'), acts(ctx, 'own.shot-aim', ids(aim)));
        if (actOf(ctx, CURVE))
            box.append(head('Если промахнулись'), acts(ctx, 'own.shot-miss', [CURVE]));
        if (o.fix)
            fixPart(ctx, box, resFixes(ctx, SHOTS), () => shotSheet(ctx, o));
        const b = strikeBtn(ctx, isBow, 'Выстрелить');
        if (b)
            top.append(b);
        top.append(foot('Стрелы вернёт любой отдых, короткий тоже. С 15 уровня одна появится сама, если начался бой, а у вас пусто.'));
    });
}
