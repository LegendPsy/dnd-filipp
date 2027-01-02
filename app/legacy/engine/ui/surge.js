// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge.js
import { el } from './tabs/parts.js';
import { deedBtn, softBtn, stepBtn } from './kit.js';
import { throwCard } from './throw-card.js';
import { modeSwitch } from './modes.js';
import { surgeWay, setSurgeWay } from './surge-way.js';
import { stepRow } from './fields.js';
import { surgeResult, surgePeek, surgeRow, surgeTable } from './surge-result.js';
import { actsOf } from './drawer.js';
import { chooseOne, pickList } from './picks.js';
import { pickRow } from './rows.js';
import { textsOf } from './texts.js';
export const SURGE_ACT = 'wild-magic-surge';
export const TAME_ACT = 'tamed-surge';
const atWord = (ctx) => { var _a; return (((_a = surgeTable(ctx)) === null || _a === void 0 ? void 0 : _a.at) ? String(surgeTable(ctx).at) : 'Единица'); };
const tableDie = (ctx) => { var _a; return (((_a = ctx.sheet.hooks) === null || _a === void 0 ? void 0 : _a['controlled-chaos']) ? '2к100' : '1к100'); };
export function surgeCard(ctx, flow, short) {
    var _a, _b;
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
        ask.append(el('p', 'ft-note', `${wait.auto ? '«Поток хаоса» вернулся к вам, и волна пришла сама.' : ((_b = surgeTable(ctx)) === null || _b === void 0 ? void 0 : _b.at) ? `На к20 выпало ${surgeTable(ctx).at}.` : 'На к20 выпала единица.'} Что случится, решит бросок по таблице.`));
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
    const tame = tameBtn(ctx);
    if (tame)
        ask.append(tame);
    box.append(ask);
}
export function tameBtn(ctx) {
    var _a, _b;
    const a = (ctx.sheet.acts || []).find((x) => x.id === TAME_ACT);
    if (!a || a.ok === false || !((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[TAME_ACT]) === null || _b === void 0 ? void 0 : _b.left))
        return null;
    return softBtn('Выбрать исход', () => tameOpen(ctx, a), 'sg-tame');
}
function tameOpen(ctx, a) {
    var _a, _b;
    ctx.drawer.push({
        title: a.n || ((_b = (_a = ctx.rules.acts.get(TAME_ACT)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || '', sub: 'вместо броска по таблице, раз до продолжительного отдыха',
        stay: { use: 'исход читают в этом же окне' },
        body: (box) => {
            const at = el('div', 'sg-own'), list = surgeTable(ctx).rows.slice(0, -1), W = textsOf(ctx.rules), out = el('p', 'gr-todo');
            const take = (row, opts) => {
                const r = ctx.play({ t: 'use', act: TAME_ACT, opts: { row: row.id, ...opts } }, () => ctx.redraw());
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                at.replaceChildren();
                actsOf(box).replaceChildren();
                surgeResult(ctx, at, r.out.surge);
            };
            const pick = chooseOne(actsOf(box), {
                wait: 'Выберите исход', word: (x) => x.n,
                run: (x) => { if (!asksN(x)) {
                    take(x);
                    return;
                } actsOf(box).replaceChildren(); countBlock(ctx, at, x, (n) => take(x, { n }), out); },
            });
            const rows = list.map((x) => {
                const b = pickRow(x.n, plainWords(W.row(x.id).f), () => pick(b, x));
                return { el: b, n: x.n };
            });
            at.append(pickList('surge.tame', rows, { rows: true }), out);
            box.append(at);
        },
    });
}
const plainWords = (s) => s.replace(/\{[a-z:]+\|([^}]*)\}/g, '$1');
function waySay(ctx) {
    const t = surgeTable(ctx), after = (t === null || t === void 0 ? void 0 : t.slot) ? 'После заклинания чародея с ячейкой' : 'После заклинания 1 круга и выше';
    return {
        self: (t === null || t === void 0 ? void 0 : t.slot) ? `${after} нажимаете сами, раз в ход.` : 'Мастер попросил, и вы нажимаете сами.',
        ask: `${after} появится вопрос, бросать ли.`,
        auto: `${after} к20 полетит сам. ${(t === null || t === void 0 ? void 0 : t.at) ? `Выпало ${t.at}` : 'Выпала единица'}, и останется бросить по таблице.`,
    };
}
function wayPart(ctx) {
    const w = el('div', 'sg-way'), WAY_SAY = waySay(ctx);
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
            surgeShow(ctx, at, cmd.how === 'due' ? { due: true } : null);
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
        box.append(el('p', 'ft-note', `${atWord(ctx)}: случается волна дикой магии. Что именно, решит бросок к100 по таблице.`));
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
const asksN = (row) => { var _a; return /\bn\b/.test(String((_a = row === null || row === void 0 ? void 0 : row.heal) !== null && _a !== void 0 ? _a : '')); };
function countBlock(ctx, box, row, done, out) {
    var _a, _b;
    const most = (_b = (_a = row.upTo) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : 20;
    let n = 1;
    const val = el('b', 'step-v nq-n');
    val.setAttribute('aria-live', 'polite');
    const go = deedBtn('', () => done(n));
    const less = stepBtn(-1, () => set(n - 1), { say: 'Меньше на 1' });
    const more = stepBtn(1, () => set(n + 1), { say: 'Больше на 1' });
    const set = (to) => {
        n = Math.max(0, Math.min(most, to));
        val.textContent = String(n);
        go.textContent = n ? 'Бросить урон' : 'Рядом никого';
        less.disabled = !n;
        more.disabled = n === most;
    };
    set(1);
    const w = surgePeek(ctx, row.lo);
    w.append(el('p', 'sgn-q', row.upTo ? `Сколько существ вы выбрали? До ${GEN[most] || most}, в 30 футах` : 'Сколько существ в 30 футах от вас?'), stepRow([less, more], val, { cls: 'nq-row' }));
    box.replaceChildren(w, go, out);
}
const GEN = { 2: 'двух', 3: 'трёх', 4: 'четырёх' };
function pickBlock(ctx, box, wait, diff, done) {
    var _a;
    const need = (v) => asksN(surgeRow(ctx, v));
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
    const ask = (v) => countBlock(ctx, box, surgeRow(ctx, v), (n) => take(v, { n }), out);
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
