// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/hand-over.js
import { el, say } from './tabs/parts.js';
import { stepBtn } from './kit.js';
import { stepLine } from './fields.js';
import { pickRow, rowList, facePic } from './rows.js';
import { chooseOne, pickList } from './picks.js';
import { actsOf } from './drawer.js';
import { partHead } from './heads.js';
import { tileOf, tileEl } from './tile.js';
import { num } from './words.js';
import { NOTE_STAYS } from './tabs/bag.js';
import { since } from './party-mates.js';
export const itemName = (ctx, it) => { var _a, _b, _c; return (it.hid ? it.found || it.name || 'Неизученная вещь' : (it.id !== undefined && ((_c = (_b = (_a = ctx.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n)) || it.name || 'Вещь'); };
export const manyOf = (name, n) => (n > 1 ? `${name} × ${num(n)}` : name);
const insideStays = (ctx, it) => { var _a; return ((((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).some((x) => x.in === it.uid) ? 'Уйдёт пустой: что лежит внутри, останется в вашей сумке.' : ''); };
export function giveSheet(ctx, it, hand) {
    var _a;
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1, name = itemName(ctx, it);
    let n = 1;
    ctx.drawer.show({
        title: 'Кому отдать', sub: name,
        body: (box) => {
            var _a;
            const out = el('p', 'drawer-foot bg-out');
            if (have > 1) {
                const count = el('div', '');
                const paint = () => {
                    const by = (d) => stepBtn(d, () => { n += d; paint(); }, { off: n + d < 1 || n + d > have, say: d < 0 ? 'Меньше' : 'Больше' });
                    count.replaceChildren(stepLine(`Сколько из ${num(have)}`, [by(-1), by(1)], num(n), 'bg-count'));
                };
                paint();
                box.append(count);
            }
            const mark = chooseOne(actsOf(box), {
                wait: 'Выберите, кому', word: (x) => ['Отдать', x.n],
                run: (x) => { x.run().then((why) => { if (why)
                    out.textContent = why; }); },
            });
            const done = () => ctx.drawer.hide();
            const rows = hand.mates.map((m) => {
                const c = m.card || {}, who = c.n || 'Герой';
                const r = pickRow(who, [[c.cls, c.race].filter(Boolean).join(' · '), ...(m.off ? [`Нет связи с ${since(m.off)}: вещь придёт, когда откроет приложение`] : [])], () => mark(r, { n: who, run: () => hand.send(it, n, m, done) }), { pic: facePic(hand.face(m), who), cls: 'hand-to' });
                return r;
            });
            if (rows.length)
                box.append(partHead('Другу'), rowList(rows));
            if (!it.hid) {
                const all = pickRow('Запасы партии', ['Взять сможет любой из партии', ...(it.note && !((_a = ctx.partyWhole) === null || _a === void 0 ? void 0 : _a.call(ctx)) ? [NOTE_STAYS] : [])], () => mark(all, { n: 'в запасы партии', run: () => hand.stock(it, n, done) }), { cls: 'hand-to' });
                box.append(partHead('Всем'), rowList([all]));
            }
            if (insideStays(ctx, it))
                say(box, insideStays(ctx, it));
            box.append(out);
        },
    });
}
export const loneTile = (ctx, it, n) => tileEl(tileOf(ctx, { kind: 'item', it: { ...it, n } }), () => { }, { cls: 'b2-it' });
export function moveCmd(ctx, { x, move, uid = '' }) {
    var _a;
    const { ch } = x, make = (way, id, it, n) => { var _a, _b; return ({ t: ('party.move'), way, op: ch.fetch || x.op, seat: ((_a = ch.hand) === null || _a === void 0 ? void 0 : _a.to) || '', stock: !!ch.stock, k: ((_b = ch.stock) === null || _b === void 0 ? void 0 : _b.k) || '', uid: id, it, n, tile: () => loneTile(ctx, it, n) }); };
    if ('out' in move && x.own && 'back' in x.own)
        return make('out', move.out.uid, x.own.back.it, move.out.n);
    if ('back' in move)
        return make('home', move.back.it.uid, move.back.it, move.back.n);
    if ('in' in move)
        return make('home', '', move.in, (_a = move.in.n) !== null && _a !== void 0 ? _a : 1);
    if ('got' in move)
        return make(x.from ? 'in' : 'home', uid, move.got.it, move.got.n);
    return null;
}
export const canGive = (it) => it.eq === undefined && !it.cu;
export function thingSheet(ctx, m, hand) {
    var _a;
    const who = ((_a = m.card) === null || _a === void 0 ? void 0 : _a.n) || 'Герой';
    ctx.drawer.show({
        title: 'Что передать', sub: m.off ? `${who}: нет связи с ${since(m.off)}, вещь придёт, когда откроет приложение` : who,
        body: (box) => {
            var _a;
            const all = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter(canGive);
            if (!all.length) {
                say(box, 'В сумке нет вещей, которые можно передать. Надетое сначала снимите на «Экипировке».');
                return;
            }
            const out = el('p', 'drawer-foot bg-out'), count = el('div', '');
            let it = null;
            let n = 1;
            const paint = () => {
                var _a;
                const have = (_a = it === null || it === void 0 ? void 0 : it.n) !== null && _a !== void 0 ? _a : 1;
                const by = (d) => stepBtn(d, () => { n += d; paint(); }, { off: !it || n + d < 1 || n + d > have, say: d < 0 ? 'Меньше' : 'Больше' });
                count.replaceChildren(stepLine(it && have > 1 ? `Сколько из ${num(have)}` : 'Сколько', [by(-1), by(1)], num(n), 'bg-count'));
            };
            const acts = actsOf(box);
            const mark = chooseOne(acts, {
                wait: 'Выберите вещь', word: (x) => ['Отдать', itemName(ctx, x)],
                run: (x) => { hand.send(x, n, m, () => ctx.drawer.hide()).then((why) => { if (why)
                    out.textContent = why; }); },
            });
            box.append(pickList('hand.bag', all.map((x) => {
                const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => { it = it === x ? null : x; n = 1; out.textContent = it ? insideStays(ctx, it) : ''; paint(); mark(t, x); }, { cls: 'party-pick-b' });
                return { el: t, n: itemName(ctx, x) };
            })), out);
            if (all.some((x) => { var _a; return ((_a = x.n) !== null && _a !== void 0 ? _a : 1) > 1; }))
                acts.prepend(count);
            paint();
        },
    });
}
