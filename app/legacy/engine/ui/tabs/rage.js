// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/rage.js
import { el, useBtn, sayMarked } from './parts.js';
import { deedBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { factBox } from '../nums.js';
import { actsOf } from '../drawer.js';
import { costOpen, turnState } from '../tile.js';
import { actText } from '../../../texts/ru/describe.js';
import { RAGE, rageAsks, rageHolds, raging } from '../../core/rage.js';
import { noLine } from './fight.js';
import { liftText } from '../lifts.js';
const p = (box, t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const frenzy = (ctx) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((a) => a.id === 'frenzy'); };
function seen(ctx) {
    var _a, _b;
    const f = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.fury;
    return !f ? '' : f.atk ? 'вы атаковали' : 'вас ранили';
}
export function furySay(ctx) {
    const s = ctx.ui.fury || '';
    ctx.ui.fury = '';
    return s;
}
export function askRage(ctx) {
    var _a;
    if (!raging(ctx.hero.state) || !((_a = ctx.hero.state.turn) === null || _a === void 0 ? void 0 : _a.me) || rageHolds(ctx.sheet))
        return false;
    if (!rageAsks(ctx.hero, ctx.sheet)) {
        ctx.ui.fury = `Ярость держится: ${seen(ctx)}`;
        return false;
    }
    let ans;
    ctx.drawer.show({
        title: 'Ярость держится?', sub: 'конец вашего хода',
        body: (box) => {
            p(box, 'Ярость гаснет, если с конца прошлого хода вы никого не атаковали и вас не ранили. Здесь ни того, ни другого не записано. Как было за столом?');
            const note = el('p', 'drawer-text rage-note'), out = el('p', 'ft-note');
            const go = deedBtn('Закончить ход', () => {
                if (!ans) {
                    out.textContent = 'Отметьте, как было, и ход закончится.';
                    return;
                }
                const r = ctx.play({ t: 'turn.end', rage: ans !== 'no' });
                if (r.no) {
                    noLine(ctx, out, r.no, () => askRage(ctx));
                    return;
                }
                ctx.ui.fury = ans === 'no' ? 'Ярость кончилась' : 'Ярость держится';
                ctx.redraw();
                ctx.drawer.hide();
            });
            const draw = () => {
                out.textContent = '';
                go.textContent = !ans ? 'Закончить ход' : ans === 'no' ? 'Ярость кончилась, закончить ход' : 'Ярость держится, закончить ход';
                note.textContent = !ans ? '' : ans === 'atk' ? 'Промах тоже считается.' : ans === 'hurt' ? 'Любой урон считается.'
                    : frenzy(ctx) ? 'Вместе с яростью кончится бешенство: добавится степень истощения.' : 'Использование ярости не вернётся.';
            };
            box.append(modeSwitch([{ v: 'atk', n: 'Я атаковал врага' }, { v: 'hurt', n: 'Меня ранили' }, { v: 'no', n: 'Ни того, ни другого' }], undefined, (v) => { ans = v; draw(); }, { label: 'Как было', hide: true, key: 'rage', cols: 1 }), note);
            const stick = el('div', 'ft-sticky');
            stick.append(go, out);
            box.append(stick);
            draw();
        },
    });
    return true;
}
export function rageOpen(ctx, a) {
    if (a.id !== RAGE || !raging(ctx.hero.state))
        return false;
    const hold = rageHolds(ctx.sheet), why = seen(ctx), fight = !!turnState(ctx);
    ctx.drawer.push({
        title: 'Ярость', sub: 'действует',
        body: (box) => {
            box.append(factBox([[hold ? 'Держится' : 'В этот ход', hold ? 'сама, пока вы в сознании' : why ? `держится: ${why}` : fight ? 'ещё ничего не записано' : 'боя нет']]));
            if (!hold)
                p(box, 'Чтобы она не погасла, до конца своего хода атакуйте врага, промах тоже считается. Или пусть вас ранят. Если приложение не видело ни того, ни другого, в конце хода оно спросит.');
            const t = actText(a), better = liftText(ctx, a);
            if (better)
                sayMarked(box, better);
            if ((t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s))
                sayMarked(box, t.f || t.s);
            const out = el('p', 'ft-note');
            actsOf(box).append(useBtn(() => {
                const r = ctx.play({ t: 'act.leave', id: RAGE });
                if (r.no) {
                    noLine(ctx, out, r.no, () => rageOpen(ctx, a));
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            }, { label: 'Прекратить ярость', spent: fight && !costOpen(ctx, 'bonus') }), el('p', 'drawer-foot', `${fight ? 'Бонусное действие. ' : ''}Использование не вернётся.${frenzy(ctx) ? ' Кончится и бешенство: добавится степень истощения.' : ''}`), out);
        },
    });
    return true;
}
