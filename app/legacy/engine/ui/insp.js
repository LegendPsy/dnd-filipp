// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/insp.js
import { LEAVE } from './leave.js';
import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { settle } from './picks.js';
import { btn, el, say, useBtn } from './tabs/parts.js';
import { inspReroll } from '../core/derive.js';
import { ROLL_NAMES } from './roll-meaning.js';
import { linkBtn } from './buttons.js';
import { actsOf } from './drawer.js';
import { tableFoot } from './table.js';
import { starSign } from './insp-star.js';
import { landFx, coolFx } from './insp-fx.js';
import { wayTile } from './tile.js';
import { pickRow, rowList } from './rows.js';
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
export function inspStar(ctx) {
    var _a;
    const on = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.insp);
    const b = btn('insp-star' + (on ? ' is-on' : ''), () => inspSheet(ctx));
    b.setAttribute('aria-label', `Вдохновение: ${on ? 'есть' : 'нет'}`);
    b.append(starSign(on));
    return b;
}
const starNow = () => ([...document.querySelectorAll('.insp-star')].find((x) => x.getClientRects().length) || null);
function setInsp(ctx, n) {
    const r = ctx.play({ t: 'insp.set', n });
    if (r.no)
        return;
    if (!n)
        ctx.ui.insp = false;
    ctx.drawer.hide();
    ctx.redraw();
    const star = starNow();
    if (star)
        (n ? landFx : coolFx)(star);
}
export function inspSheet(ctx) {
    var _a;
    const has = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.insp);
    const any = inspReroll(ctx.hero, ctx.rules);
    const ready = !any && !!ctx.ui.insp;
    const deed = (label, tap) => useBtn(tap, { label });
    ctx.drawer.show({
        title: 'Вдохновение', sub: has ? 'сейчас есть' : 'сейчас нет',
        body: (box) => {
            const table = tableFoot(ctx, 'rule:insp', true);
            if (!has) {
                say(box, any
                    ? 'Награда мастера за хорошую игру. С ней после любого броска можно перебросить один его кубик.'
                    : 'Награда мастера за хорошую игру. С ней одну атаку, проверку или спасбросок бросают с преимуществом.');
                actsOf(box).append(deed('Мастер дал вдохновение', () => setInsp(ctx, 1)));
                if (table)
                    box.append(table);
                return;
            }
            say(box, any ? 'После любого броска можно перебросить один его кубик. Что выпало заново, то и берёте.'
                : ready ? 'Включено: следующая атака, проверка или спасбросок будет с преимуществом.'
                    : 'Одна атака, проверка или спасбросок с преимуществом. Нажмите и бросайте.');
            actsOf(box).append(any ? deed('Выбрать бросок', () => pickRoll(ctx))
                : deed(ready ? 'Пока не тратить' : 'Бросить с вдохновением', () => { ctx.ui.insp = !ready; ctx.drawer.hide(); ctx.redraw(); }), linkBtn('Отдать другому или убрать', () => setInsp(ctx, 0), 'insp-off'));
            if (table)
                box.append(table);
        },
    });
}
function pickRoll(ctx) {
    const log = [...(ctx.hero.log || [])].reverse().filter((e) => { var _a; return ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) && e.kind !== 'hd' && e.kind !== 'lvhp'; }).slice(0, 6);
    ctx.drawer.push({
        title: 'Какой бросок', stay: { reroll: LEAVE }, sub: 'переброс за вдохновение',
        body: (box) => {
            if (!log.length) {
                say(box, 'Бросков пока не было: бросьте, потом возвращайтесь сюда.');
                return;
            }
            const list = rowList();
            for (const e of log) {
                const b = pickRow(rollName(ctx, e), diceLine(e), () => pickDie(ctx, e), { go: true });
                b.dataset.roll = e.id;
                list.append(b);
            }
            box.append(list);
        },
    });
}
function pickDie(ctx, e) {
    const live = e.dice.map((d, i) => ({ d, i })).filter((x) => !x.d.off);
    if (e.nat !== undefined || live.length === 1)
        return doReroll(ctx, e, e.nat !== undefined ? undefined : live[0].i);
    ctx.drawer.push({
        title: 'Какой кубик', stay: { reroll: LEAVE }, sub: rollName(ctx, e),
        body: (box) => {
            const list = el('div', 'pk-tray');
            for (const { d, i } of live)
                list.append(wayTile(`к${d.d}: ${d.v}`, 'перебросить этот', () => doReroll(ctx, e, i)));
            box.append(list);
            settle(list);
        },
    });
}
function doReroll(ctx, e, die) {
    const r = ctx.play({ t: 'reroll', roll: e.id, via: 'insp', ...(die !== undefined ? { die } : {}) });
    if (!r.no)
        ctx.redraw();
    const ne = (ctx.hero.log || []).find((x) => x.id === e.id) || e;
    ctx.drawer.show({
        title: rollName(ctx, ne), sub: r.no ? 'вдохновение осталось' : 'вдохновение потрачено',
        body: (box) => { box.append(el('p', 'gr-note', r.no ? r.no.n : `Теперь ${ne.total} (${diceLine(ne)}).`)); },
    });
}
