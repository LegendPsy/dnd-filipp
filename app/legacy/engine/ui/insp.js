// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/insp.js
import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { pickRow, setPicked } from './picks.js';
import { el, btn, say } from './tabs/parts.js';
import { inspReroll } from '../core/derive.js';
import { ROLL_NAMES } from './roll-meaning.js';
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
export function rollName(ctx, e) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
    const of = e.of;
    const act = of ? (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, of) : null;
    const used = ((_c = act === null || act === void 0 ? void 0 : act.owner) === null || _c === void 0 ? void 0 : _c.kind) === 'item' && (((_d = act.a) === null || _d === void 0 ? void 0 : _d.pay) || []).some((p) => p.item) ? (_e = ctx.rules.items.get(act.owner.id)) === null || _e === void 0 ? void 0 : _e.n : '';
    const name = used || (of && (((_f = SKILLS[(of)]) === null || _f === void 0 ? void 0 : _f.n) || ABILITY_NAMES[of] || ((_g = ctx.rules.spells.get(of)) === null || _g === void 0 ? void 0 : _g.n) || ((_l = (_k = (_j = (_h = ctx.rules.acts) === null || _h === void 0 ? void 0 : _h.get) === null || _j === void 0 ? void 0 : _j.call(_h, of)) === null || _k === void 0 ? void 0 : _k.a) === null || _l === void 0 ? void 0 : _l.n)
        || ((_o = (((_m = ctx.hero.bag) === null || _m === void 0 ? void 0 : _m.items) || []).find((x) => x.uid === of)) === null || _o === void 0 ? void 0 : _o.name)
        || ((_r = ctx.rules.items.get((_q = (((_p = ctx.hero.bag) === null || _p === void 0 ? void 0 : _p.items) || []).find((x) => x.uid === of)) === null || _q === void 0 ? void 0 : _q.id)) === null || _r === void 0 ? void 0 : _r.n)
        || ((_u = (_t = (_s = ctx.rules.creatures) === null || _s === void 0 ? void 0 : _s.get) === null || _t === void 0 ? void 0 : _t.call(_s, of)) === null || _u === void 0 ? void 0 : _u.n))) || '';
    const ab = (e.kind === 'save' || e.kind === 'check') && e.ab && of !== e.ab ? AB_OF[e.ab] || '' : '';
    return [[ROLL_NAMES[e.kind] || 'Бросок', ab].filter(Boolean).join(' '), name].filter(Boolean).join(': ');
}
function diceLine(e) {
    const on = e.dice.filter((d) => !d.off).map((d) => `${d.v}${d.was !== undefined ? ` (было ${d.was})` : ''}`);
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    return `${on.join(' + ')}${off.length ? `, не в счёт ${off.join(', ')}` : ''} → ${e.total}`;
}
export function inspSheet(ctx, note) {
    var _a;
    const n = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.insp) || 0;
    const any = inspReroll(ctx.hero, ctx.rules);
    ctx.drawer.show({
        title: 'Вдохновение', sub: n ? 'есть' : 'нет',
        body: (box) => {
            var _a, _b;
            if (note)
                box.append(el('p', 'gr-note', note));
            say(box, any
                ? `Даёт мастер за хорошую игру. ${((_b = (_a = ctx.hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) ? 'По правилу вашего мастера: после' : 'После'} любого броска можно перебросить один его кубик. Новое выпавшее берётся, даже если хуже.`
                : 'Даёт мастер за хорошую игру. Можно бросить с преимуществом одну атаку, проверку или спасбросок: включите «С вдохновением» здесь, потом бросайте.');
            const out = el('p', 'gr-todo');
            if (!n) {
                const give = btn('go', () => {
                    const r = ctx.play({ t: 'insp.set', n: 1 });
                    if (r.no) {
                        out.textContent = r.no.n;
                        return;
                    }
                    ctx.redraw();
                    inspSheet(ctx, 'Вдохновение есть.');
                });
                give.textContent = 'Мастер дал вдохновение';
                box.append(give, out);
                return;
            }
            if (any) {
                box.append(el('h3', 'gr-h', 'Перебросить кубик'));
                const log = [...(ctx.hero.log || [])].reverse().filter((e) => { var _a; return ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) && e.kind !== 'hd' && e.kind !== 'lvhp'; }).slice(0, 6);
                if (!log.length)
                    box.append(el('p', 'pr-always', 'Бросков пока не было: бросьте, потом возвращайся сюда.'));
                const list = el('div', 'pk-rows');
                for (const e of log) {
                    const b = pickRow(rollName(ctx, e), diceLine(e), () => pickDie(ctx, e), { cls: 'gr-opt' });
                    b.dataset.roll = e.id;
                    list.append(b);
                }
                if (log.length)
                    box.append(list);
            }
            else {
                const on = !!ctx.ui.insp;
                const t = pickRow('С вдохновением', 'следующая атака, проверка или спасбросок — с преимуществом', () => {
                    ctx.ui.insp = !on;
                    inspSheet(ctx);
                }, { cls: 'gr-rule', side: on ? 'включено' : 'выключено' });
                setPicked(t, on);
                const rows = el('div', 'pk-rows');
                rows.append(t);
                box.append(rows);
            }
            const take = btn('go go-2', () => {
                const r = ctx.play({ t: 'insp.set', n: 0 });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.ui.insp = false;
                ctx.redraw();
                inspSheet(ctx);
            });
            take.textContent = 'Убрать вдохновение';
            box.append(take, out);
        },
    });
}
function pickDie(ctx, e) {
    const live = e.dice.map((d, i) => ({ d, i })).filter((x) => !x.d.off);
    if (e.nat !== undefined || live.length === 1)
        return doReroll(ctx, e, e.nat !== undefined ? undefined : live[0].i);
    ctx.drawer.show({
        title: 'Какой кубик', sub: rollName(ctx, e),
        body: (box) => {
            const list = el('div', 'gr-two');
            for (const { d, i } of live) {
                const b = btn('cond-b gr-opt', () => doReroll(ctx, e, i));
                b.append(el('b', '', `к${d.d}: ${d.v}`), el('span', '', 'перебросить этот'));
                list.append(b);
            }
            box.append(list);
        },
    });
}
function doReroll(ctx, e, die) {
    const r = ctx.play({ t: 'reroll', roll: e.id, via: 'insp', ...(die !== undefined ? { die } : {}) });
    if (r.no)
        return inspSheet(ctx, r.no.n);
    ctx.redraw();
    const ne = (ctx.hero.log || []).find((x) => x.id === e.id);
    inspSheet(ctx, ne ? `${rollName(ctx, ne)}: теперь ${ne.total} (${diceLine(ne)}).` : 'Переброшено.');
}
