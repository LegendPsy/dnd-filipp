// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/hand-mail.js
import { el, say } from './tabs/parts.js';
import { pickRow, rowList, workRow } from './rows.js';
import { softBtn } from './buttons.js';
import { partHead } from './heads.js';
import { notice } from './ask-box.js';
import { tileOf, tileEl } from './tile.js';
import { markPlace, wholeWords } from './place.js';
import { num } from './words.js';
import { loadOf } from '../core/load.js';
import { itemSheet } from './tabs/bag.js';
import { itemName, manyOf } from './hand-over.js';
import { awaits, handIn } from './live/hand.js';
export function gotNotice(app, ctx, list, seen, o) {
    const by = [...new Set(list.map((x) => x.by))];
    const body = el('div', 'hand-got');
    const grid = markPlace(el('div', 'm2-grid'), 'party.got');
    const things = [];
    for (const x of list) {
        const mine = () => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((y) => y.uid === x.uid); };
        const t = tileEl(tileOf(ctx, { kind: 'item', it: { ...x.it, n: x.n } }), () => { if (!mine())
            return; way.leave(true); card.run(seen); itemSheet(ctx, x.uid); }, { cls: 'b2-it' });
        grid.append(t);
        things.push({ uid: x.uid, it: x.it, n: x.n, seat: o.seat(x.by), el: t });
    }
    body.append(grid);
    const lb = loadOf(ctx.hero, ctx.rules).lb, max = ctx.sheet.carry;
    say(body, 'Уже в вашей сумке. Нажмите на вещь, чтобы прочитать о ней.');
    if (max && lb > max)
        say(body, `Вы несёте ${num(Math.round(lb))} из ${num(max)} фунтов, это больше, чем можно. Выложите или отдайте лишнее.`);
    const card = notice(app, { title: by.length === 1 ? `Вам передали: ${by[0]}` : 'Вам передали вещи', sub: by.length === 1 ? undefined : by.join(', '), body, no: '', yes: 'Понятно', onYes: () => { way.leave(); seen(); } });
    card.parentElement.classList.add('is-mid');
    wholeWords(grid);
    const way = handIn(app, ctx.rules, things, card);
    o.play(way.effect);
    return card;
}
export function sentSec(ctx, list, waits, back) {
    const sec = el('section', 'party-sec party-sent');
    sec.append(partHead('Вы передали'), rowList(list.map((x) => {
        const n = manyOf(itemName(ctx, x.it), x.n);
        const b = softBtn('Вернуть', () => back === null || back === void 0 ? void 0 : back(x), 'hand-back');
        const r = x.got ? pickRow(n, `${x.toN}: получено`, null, { cls: 'is-flat' }) : waits(x) ? pickRow(n, 'Возвращается к вам', null, { cls: 'is-flat' }) : workRow(n, x.lost ? `${x.toN}: больше не в партии, верните вещь себе` : `${x.toN}: ещё в пути`, back ? [b] : []);
        awaits(r, x.id);
        return r;
    })));
    return sec;
}
