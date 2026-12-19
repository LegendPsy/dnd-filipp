// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/insp.js
import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { el, btn, say } from './tabs/parts.js';
import { inspReroll } from '../core/derive.js';
const KIND = {
    check: 'Проверка', save: 'Спасбросок', skill: 'Проверка', attack: 'Атака', dmg: 'Урон', heal: 'Лечение', init: 'Инициатива',
    conc: 'Концентрация', death: 'Спасбросок от смерти', thp: 'Временные хиты', charges: 'Заряды',
};
export function rollName(ctx, e) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const of = e.of;
    const name = (of && (((_a = SKILLS[(of)]) === null || _a === void 0 ? void 0 : _a.n) || ABILITY_NAMES[of] || ((_b = ctx.rules.spells.get(of)) === null || _b === void 0 ? void 0 : _b.n) || ((_f = (_e = (_d = (_c = ctx.rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, of)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n)
        || ((_h = (((_g = ctx.hero.bag) === null || _g === void 0 ? void 0 : _g.items) || []).find((x) => x.uid === of)) === null || _h === void 0 ? void 0 : _h.name)
        || ((_l = ctx.rules.items.get((_k = (((_j = ctx.hero.bag) === null || _j === void 0 ? void 0 : _j.items) || []).find((x) => x.uid === of)) === null || _k === void 0 ? void 0 : _k.id)) === null || _l === void 0 ? void 0 : _l.n)
        || ((_p = (_o = (_m = ctx.rules.creatures) === null || _m === void 0 ? void 0 : _m.get) === null || _o === void 0 ? void 0 : _o.call(_m, of)) === null || _p === void 0 ? void 0 : _p.n))) || '';
    return [KIND[e.kind] || 'Бросок', name].filter(Boolean).join(': ');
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
                const log = [...(ctx.hero.log || [])].reverse().filter((e) => { var _a; return ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) && e.kind !== 'hd'; }).slice(0, 6);
                if (!log.length)
                    box.append(el('p', 'pr-always', 'Бросков пока не было: бросьте, потом возвращайся сюда.'));
                const list = el('div', 'gr-list');
                for (const e of log) {
                    const b = btn('cond-b gr-opt', () => pickDie(ctx, e));
                    b.dataset.roll = e.id;
                    b.append(el('b', '', rollName(ctx, e)), el('span', '', diceLine(e)));
                    list.append(b);
                }
                box.append(list);
            }
            else {
                const on = !!ctx.ui.insp;
                const t = btn('cond-b gr-rule', () => {
                    ctx.ui.insp = !on;
                    inspSheet(ctx);
                });
                if (on)
                    t.classList.add('is-on');
                t.setAttribute('aria-pressed', String(on));
                t.append(el('b', '', 'С вдохновением'), el('span', '', on ? 'следующая атака, проверка или спасбросок — с преимуществом' : 'выключено'));
                box.append(t);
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
