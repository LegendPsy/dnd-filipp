// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge.js
import { surgeTexts } from '../../texts/ru/features/index.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { fixPart, resFixes } from './fix.js';
import { deedBtn, softBtn } from './kit.js';
import { tileEl } from './tile.js';
import { tray, settle } from './picks.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
export const hasSurge = (ctx) => { var _a, _b; return !!((_b = (_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.hooks) === null || _b === void 0 ? void 0 : _b['wild-surge']); };
function rowName(ctx, id) {
    var _a;
    const tid = ctx.sheet.hooks['wild-surge'];
    const t = (_a = ctx.rules.features.get(tid)) === null || _a === void 0 ? void 0 : _a.f.table;
    const r = t === null || t === void 0 ? void 0 : t.rows.find((x) => x.id === id);
    const p = (n) => String(n).padStart(2, '0');
    return r ? (r.lo === r.hi ? p(r.lo) : `${p(r.lo)}–${p(r.hi)}`) : '';
}
export function surgeWords(ctx, s) {
    var _a;
    if (!s)
        return '';
    if (s.d20 !== undefined && s.d20 !== 1)
        return `к20: ${s.d20}. Волны нет.`;
    const head = s.d20 === 1 ? 'к20: 1. Волна! ' : '';
    if (s.wait)
        return `${head}к100: ${s.rolls.join(' и ')}. Выберите, что взять: «Поток хаоса» на «Персонаже».`;
    return `${head}к100: ${s.roll}. ${plain(((_a = surgeTexts[s.row]) === null || _a === void 0 ? void 0 : _a.f) || '')}`.trim();
}
const plain = (f) => f.replace(/\{[dhre](?::[a-z]+)?\|([^{}]*)\}/g, '$1');
function factsOf(ctx, s) {
    var _a, _b;
    const log = ctx.hero.log || [];
    const total = (id) => { var _a; return (_a = log.find((x) => x.id === id)) === null || _a === void 0 ? void 0 : _a.total; };
    const out = [];
    if (s.die !== undefined)
        out.push(`Выпало на кости строки: ${s.die}.`);
    if ((_a = s.dmg) === null || _a === void 0 ? void 0 : _a.length)
        out.push(`Урон: ${s.dmg.map(total).filter((x) => x !== undefined).join(' + ')}.`);
    if (s.heal !== undefined)
        out.push(`Вернулось хитов: ${s.heal}.`);
    if (s.saved !== undefined)
        out.push(s.saved ? 'Спасбросок удался: эффект не подействовал.' : 'Спасбросок провален.');
    if ((_b = s.spell) === null || _b === void 0 ? void 0 : _b.missing)
        out.push('Это заклинание ещё не внесено в приложение: сыграйте его словами с мастером.');
    if (s.skip)
        out.push('Повторный бросок: эта строка в этот раз ничего не даёт.');
    return out.join(' ');
}
function rowBlock(ctx, box, s) {
    var _a;
    box.append(partHead(`к100: ${s.roll} · строка ${rowName(ctx, s.row)}`));
    const t = (_a = surgeTexts[s.row]) === null || _a === void 0 ? void 0 : _a.f;
    if (t)
        sayMarked(box, t);
    const f = factsOf(ctx, s);
    if (f)
        box.append(el('p', 'gr-note', f));
}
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
        const out = el('p', 'ft-note');
        pickBlock(ctx, box, ctx.hero.state.surge, out, (x) => surgeShow(ctx, at, x));
    }
    else if (s.row === undefined)
        box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`));
    else
        rowBlock(ctx, box, s);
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
                    rowBlock(ctx, box, last);
            }
            if (wait === null || wait === void 0 ? void 0 : wait.due) {
                say(box, 'На к20 выпала единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.');
                const b = deedBtn('Бросить к100', () => play({ t: 'surge', how: 'due' }));
                box.append(b, out);
                return;
            }
            if (wait) {
                pickBlock(ctx, box, wait, out, (s) => surgeSheet(ctx, s));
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
function pickBlock(ctx, box, wait, out, done) {
    var _a;
    const t = (_a = ctx.rules.tables.get(wait.table)) === null || _a === void 0 ? void 0 : _a.t;
    const rowOf = (v) => t === null || t === void 0 ? void 0 : t.rows.find((r) => v >= r.lo && v <= r.hi);
    say(box, wait.rolls.length > 1 ? 'Выпало два броска по таблице: выберите, какой случится.' : 'Строке нужно ещё одно число, чтобы сработать.');
    for (const v of wait.rolls) {
        const row = rowOf(v);
        const card = el('div', 'sg-card');
        rowBlock(ctx, card, { roll: v, row: row === null || row === void 0 ? void 0 : row.id });
        const take = deedBtn(wait.rolls.length > 1 ? `Взять ${v}` : 'Дальше', () => pick(v));
        card.append(take);
        box.append(card);
    }
    box.append(out);
    function pick(v, opts) {
        var _a;
        const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) }, () => ctx.redraw());
        if ((_a = r.no) === null || _a === void 0 ? void 0 : _a.need) {
            out.replaceChildren(el('span', '', r.no.n));
            out.append(modeSwitch(r.no.need.from.map((n) => ({ v: n, n: String(n) })), undefined, (n) => pick(v, { [r.no.need.field]: n }), { label: r.no.n, hide: true, again: true, key: 'surge' }));
            return;
        }
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        done(r.out.surge);
    }
}
