// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge.js
import { el } from './tabs/parts.js';
import { deedBtn, softBtn, stepBtn } from './kit.js';
import { throwCard } from './throw-card.js';
import { modeSwitch } from './modes.js';
import { surgeWay, setSurgeWay } from './surge-way.js';
import { stepRow } from './fields.js';
import { surgeResult, surgePeek, surgeRow } from './surge-result.js';
export const SURGE_ACT = 'wild-magic-surge';
const tableDie = (ctx) => { var _a; return (((_a = ctx.sheet.hooks) === null || _a === void 0 ? void 0 : _a['controlled-chaos']) ? '2к100' : '1к100'); };
export function surgeCard(ctx, flow, short) {
    var _a;
    const box = el('div', 'sg-own'), ask = el('div', 'sg-own-ask');
    const at = { flow, box, ask };
    const wait = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.surge;
    flow.append(box);
    if (wait && !wait.due) {
        box.dataset.more = '';
        surgeShow(ctx, at, { wait: true });
        return;
    }
    const roll = (how) => () => surgeRoll(ctx, at, { t: 'surge', how, step: true });
    const how = (wait === null || wait === void 0 ? void 0 : wait.due) ? 'due' : 'd20';
    if (wait === null || wait === void 0 ? void 0 : wait.due)
        ask.append(el('p', 'ft-note', 'На к20 выпала единица. Что случится, решит бросок по таблице.'));
    else if (!short)
        ask.append(wayPart(ctx));
    const T = throwCard(ctx, { cmds: () => [{ t: 'surge', how, step: true }], fire: roll(how), ...(wait ? {} : { all: { n: `Сразу ${tableDie(ctx)}`, fire: roll('table') } }) });
    if (T.draw())
        ask.append(T.zone, T.row);
    else {
        const no = ctx.peek([{ t: 'surge', how, step: true }]).no;
        ask.append(el('p', 'ft-note', (no === null || no === void 0 ? void 0 : no.code) === 'once' ? 'В этот ход к20 на волну уже бросали. В следующий ход можно снова.' : (no === null || no === void 0 ? void 0 : no.n) || 'Сейчас бросить нельзя'));
        if (!wait) {
            const D = throwCard(ctx, { cmds: () => [{ t: 'surge', how: 'table', step: true }], fire: roll('table') });
            if (D.draw())
                ask.append(D.zone, D.row);
        }
    }
    box.append(ask);
}
const WAY_SAY = {
    self: 'Мастер попросил, и вы нажимаете сами.',
    ask: 'После заклинания 1 круга и выше появится вопрос, бросать ли.',
    auto: 'После заклинания 1 круга и выше к20 полетит сам. Выпала единица, и останется бросить по таблице.',
};
function wayPart(ctx) {
    const w = el('div', 'sg-way');
    w.append(el('p', 'sg-way-t', 'К20 после заклинания'));
    const say1 = el('p', 'sg-way-say', WAY_SAY[surgeWay()]);
    say1.setAttribute('aria-live', 'polite');
    w.append(modeSwitch([{ v: 'self', n: 'Нажму сам' }, { v: 'ask', n: 'Спросить' }, { v: 'auto', n: 'Летит сам' }], surgeWay(), (v) => { setSurgeWay(v); say1.textContent = WAY_SAY[v]; ctx.redraw(); }, { label: 'К20 после заклинания', hide: true, key: 'surge-way' }), say1);
    return w;
}
function surgeRoll(ctx, at, cmd) {
    var _a;
    const r = ctx.play(cmd, (r2) => {
        ctx.redraw();
        if (r2.cancelled)
            surgeShow(ctx, at, cmd.how === 'due' ? { d20: 1, due: true } : null);
    });
    if (r.no) {
        (_a = at.box.querySelector('.sg-no')) === null || _a === void 0 ? void 0 : _a.remove();
        at.box.append(el('p', 'ft-note ft-no sg-no', r.no.n));
        return;
    }
    ctx.redraw();
    surgeShow(ctx, at, r.out.surge);
}
function surgeShow(ctx, at, s) {
    var _a;
    const { flow, box, ask } = at;
    const win = !!flow.closest('.r2-dock');
    if (win && (flow.children.length !== 1 || flow.firstChild !== box))
        flow.replaceChildren(box);
    const pend = !!s && !!(s.due || s.wait);
    if (win) {
        if (pend)
            flow.dataset.pend = '1';
        else
            delete flow.dataset.pend;
    }
    if (!s) {
        box.replaceChildren(ask);
        return;
    }
    box.replaceChildren();
    if (s.due) {
        box.append(el('p', 'ft-note', 'Единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.'));
        const b = deedBtn(`Бросить ${tableDie(ctx)}`, () => surgeRoll(ctx, at, { t: 'surge', how: 'due' }));
        box.append(b);
        (_a = ctx.trayAsk) === null || _a === void 0 ? void 0 : _a.call(ctx, [{ n: b.textContent || '', main: true, go: () => b.click() }]);
    }
    else if (s.wait) {
        pickBlock(ctx, box, ctx.hero.state.surge, s.diff, (x) => surgeShow(ctx, at, x));
    }
    else if (s.row === undefined) {
        if (!win)
            box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`), ask);
    }
    else
        surgeResult(ctx, box, s);
}
function pickBlock(ctx, box, wait, diff, done) {
    var _a;
    const need = (v) => { var _a, _b; return /\bn\b/.test(String((_b = (_a = surgeRow(ctx, v)) === null || _a === void 0 ? void 0 : _a.heal) !== null && _b !== void 0 ? _b : '')); };
    const out = el('p', 'gr-todo');
    const take = (v, opts) => {
        const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) }, () => ctx.redraw());
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        done({ ...r.out.surge, diff: [...(r.out.surge.diff || []), ...(diff || [])] });
    };
    const ask = (v) => {
        let n = 1;
        const val = el('b', 'step-v nq-n');
        val.setAttribute('aria-live', 'polite');
        const go = deedBtn('', () => take(v, { n }));
        const less = stepBtn(-1, () => set(n - 1), { say: 'Меньше на 1' });
        const more = stepBtn(1, () => set(n + 1), { say: 'Больше на 1' });
        const set = (to) => {
            n = Math.max(0, Math.min(20, to));
            val.textContent = String(n);
            go.textContent = n ? 'Бросить урон' : 'Рядом никого';
            less.disabled = !n;
            more.disabled = n === 20;
        };
        set(1);
        const w = surgePeek(ctx, v);
        w.append(el('p', 'sgn-q', 'Сколько существ в 30 футах от вас?'), stepRow([less, more], val, { cls: 'nq-row' }));
        box.replaceChildren(w, go, out);
    };
    if (wait.rolls.length === 1) {
        ask(wait.rolls[0]);
        return;
    }
    box.append(el('p', 'sgn-q', 'Выпало два исхода. Какой случится?'));
    for (const v of wait.rolls) {
        const c = surgePeek(ctx, v);
        c.append(softBtn(((_a = surgeRow(ctx, v)) === null || _a === void 0 ? void 0 : _a.n) || '', () => (need(v) ? ask(v) : take(v))));
        box.append(c);
    }
    box.append(out);
}
export function surgeTurn(ctx, r, redo) {
    var _a;
    const s = (_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.surge;
    if (!s)
        return undefined;
    if (!s.wait)
        return (box) => surgeResult(ctx, box, s);
    return (box) => {
        const at = el('div', 'sg-ask');
        box.append(at);
        if (ctx.hero.state.surge)
            pickBlock(ctx, at, ctx.hero.state.surge, s.diff, (x) => redo((b) => surgeResult(ctx, b, x)));
    };
}
