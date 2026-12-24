// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge.js
import { el, say } from './tabs/parts.js';
import { fixPart, resFixes } from './fix.js';
import { deedBtn, softBtn, stepBtn } from './kit.js';
import { tileEl } from './tile.js';
import { tray, settle } from './picks.js';
import { stepRow } from './fields.js';
import { surgeResult, surgePeek, surgeRow } from './surge-result.js';
export const hasSurge = (ctx) => { var _a, _b; return !!((_b = (_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.hooks) === null || _b === void 0 ? void 0 : _b['wild-surge']); };
export function surgeAsk(ctx, flow) {
    const box = el('div', 'sg-ask');
    box.dataset.more = '';
    const b = tileEl({ kind: 'opt', id: 'surge', n: 'Дикая магия', lvl: 0, cost: '', gist: 'мастер попросил к20', res: null, spent: false }, () => (flow ? surgeRoll(ctx, { flow, box, ask: b }, { t: 'surge', how: 'd20', step: true }) : surgeSheet(ctx)), { cls: 'sg-go' });
    box.append(settle(tray('surge.ask', [b])));
    return box;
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
        if (s) {
            flow.dataset.stepMore = 'Волна';
            flow.dataset.step = '9';
        }
    }
    if (!s) {
        box.replaceChildren(ask);
        return;
    }
    box.replaceChildren();
    if (s.due) {
        box.append(el('p', 'ft-note', 'Единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.'));
        const b = deedBtn('Бросить к100', () => surgeRoll(ctx, at, { t: 'surge', how: 'due' }));
        box.append(b);
        (_a = ctx.trayAsk) === null || _a === void 0 ? void 0 : _a.call(ctx, [{ n: 'Бросить к100', main: true, go: () => b.click() }]);
    }
    else if (s.wait) {
        pickBlock(ctx, box, ctx.hero.state.surge, s.diff, (x) => surgeShow(ctx, at, x));
    }
    else if (s.row === undefined)
        box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`));
    else
        surgeResult(ctx, box, s);
}
export function surgeSheet(ctx, last) {
    var _a, _b;
    const wait = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.surge;
    const tides = (_b = ctx.sheet.res) === null || _b === void 0 ? void 0 : _b['tides-of-chaos'];
    ctx.drawer.show({
        title: 'Волна дикой магии', sub: wait ? (wait.due ? 'ждёт броска' : 'ждёт выбора') : tides ? `Поток хаоса ${tides.left ? 'готов' : 'потрачен'}` : '',
        body: (box) => {
            const out = el('p', 'gr-todo');
            const play = (cmd) => {
                var _a, _b;
                const r = ctx.play(cmd, (r2) => { ctx.redraw(); if (r2.cancelled)
                    surgeSheet(ctx); });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                surgeSheet(ctx, r.out.surge);
                if ((_a = r.out.surge) === null || _a === void 0 ? void 0 : _a.due)
                    (_b = ctx.trayAsk) === null || _b === void 0 ? void 0 : _b.call(ctx, [{ n: 'Бросить к100', main: true, go: () => play({ t: 'surge', how: 'due' }) }]);
            };
            if (last && !wait) {
                if (last.row === undefined)
                    box.append(el('p', 'gr-note', `к20: ${last.d20}. Волны нет.`));
                else
                    surgeResult(ctx, box, last);
            }
            if (wait === null || wait === void 0 ? void 0 : wait.due) {
                say(box, 'На к20 выпала единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.');
                const b = deedBtn('Бросить к100', () => play({ t: 'surge', how: 'due' }));
                box.append(b, out);
                return;
            }
            if (wait) {
                pickBlock(ctx, box, wait, last === null || last === void 0 ? void 0 : last.diff, (s) => surgeSheet(ctx, s));
                return;
            }
            if (!last) {
                say(box, 'После вашего заклинания 1 круга и выше мастер может попросить бросить к20. На «1» случается волна: бросок по таблице к100, и строка срабатывает сразу. «Поток хаоса» после волны возвращается.');
                if (tides)
                    say(box, '«Поток хаоса»: один раз дать себе преимущество на атаку, проверку или спасбросок. Вернётся после долгого отдыха или после волны.');
            }
            const d20 = deedBtn(last ? 'Мастер снова попросил к20: бросить' : 'Мастер попросил к20: бросить', () => play({ t: 'surge', how: 'd20', step: true }));
            box.append(d20);
            if (tides && !tides.left) {
                const tb = softBtn('Мастер вернул «Поток хаоса»: бросок по таблице', () => play({ t: 'surge', how: 'table' }));
                box.append(tb);
            }
            box.append(out);
            if (tides)
                fixPart(ctx, box, resFixes(ctx, 'tides-of-chaos'), () => surgeSheet(ctx));
        },
    });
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
