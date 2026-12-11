// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge.js
import { surgeTexts } from '../../texts/ru/features/index.js';
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { resFix } from './fix.js';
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
    box.append(el('h3', 'gr-h', `к100: ${s.roll} · строка ${rowName(ctx, s.row)}`));
    const t = (_a = surgeTexts[s.row]) === null || _a === void 0 ? void 0 : _a.f;
    if (t)
        sayMarked(box, t);
    const f = factsOf(ctx, s);
    if (f)
        box.append(el('p', 'gr-note', f));
}
export function surgeAsk(ctx) {
    const p = el('p', 'drawer-foot sg-ask');
    const b = btn('cond-b sg-go', () => surgeSheet(ctx));
    b.textContent = 'Мастер попросил к20 на волну ›';
    p.append(b);
    return p;
}
export function surgeSheet(ctx, last) {
    var _a, _b;
    const wait = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.surge;
    const tides = (_b = ctx.sheet.res) === null || _b === void 0 ? void 0 : _b['tides-of-chaos'];
    ctx.drawer.show({
        title: 'Волна дикой магии', sub: wait ? 'ждёт выбора' : tides ? `Поток хаоса ${tides.left ? 'готов' : 'потрачен'}` : '',
        body: (box) => {
            const out = el('p', 'gr-todo');
            if (last && !wait) {
                if (last.d20 !== undefined && last.d20 !== 1)
                    box.append(el('p', 'gr-note', `к20: ${last.d20}. Волны нет.`));
                else {
                    if (last.d20 === 1)
                        box.append(el('p', 'gr-note', 'к20: 1. Волна дикой магии!'));
                    rowBlock(ctx, box, last);
                }
            }
            if (wait) {
                pickBlock(ctx, box, wait, out);
                return;
            }
            if (!last) {
                say(box, 'После вашего заклинания 1 круга и выше мастер может попросить бросить к20. На «1» случается волна: бросок по таблице к100, и строка срабатывает сразу. «Поток хаоса» после волны возвращается.');
                if (tides)
                    say(box, '«Поток хаоса»: один раз дать себе преимущество на атаку, проверку или спасбросок. Вернётся после долгого отдыха или после волны.');
            }
            const d20 = btn('go', () => play({ t: 'surge', how: 'd20' }));
            d20.textContent = last ? 'Мастер снова попросил к20' : 'Мастер попросил к20';
            box.append(d20);
            if (tides && !tides.left) {
                const tb = btn('go go-2', () => play({ t: 'surge', how: 'table' }));
                tb.textContent = 'Мастер вернул «Поток хаоса»: бросок по таблице';
                box.append(tb);
            }
            box.append(out);
            if (tides)
                resFix(ctx, box, 'tides-of-chaos', () => surgeSheet(ctx));
            function play(cmd) {
                const r = ctx.play(cmd);
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                surgeSheet(ctx, r.out.surge);
            }
        },
    });
}
function pickBlock(ctx, box, wait, out) {
    var _a;
    const t = (_a = ctx.rules.tables.get(wait.table)) === null || _a === void 0 ? void 0 : _a.t;
    const rowOf = (v) => t === null || t === void 0 ? void 0 : t.rows.find((r) => v >= r.lo && v <= r.hi);
    say(box, wait.rolls.length > 1 ? 'Выпало два броска по таблице: выберите, какой случится.' : 'Строке нужно ещё одно число, чтобы сработать.');
    for (const v of wait.rolls) {
        const row = rowOf(v);
        const card = el('div', 'sg-card');
        rowBlock(ctx, card, { roll: v, row: row === null || row === void 0 ? void 0 : row.id });
        const take = btn('go', () => pick(v));
        take.textContent = wait.rolls.length > 1 ? `Взять ${v}` : 'Дальше';
        card.append(take);
        box.append(card);
    }
    box.append(out);
    function pick(v, opts) {
        var _a;
        const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) });
        if ((_a = r.no) === null || _a === void 0 ? void 0 : _a.need) {
            out.replaceChildren(el('span', '', r.no.n));
            const nums = el('div', 'sg-nums');
            for (const n of r.no.need.from) {
                const b = btn('cond-b', () => pick(v, { [r.no.need.field]: n }));
                b.textContent = String(n);
                nums.append(b);
            }
            out.append(nums);
            return;
        }
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        surgeSheet(ctx, r.out.surge);
    }
}
