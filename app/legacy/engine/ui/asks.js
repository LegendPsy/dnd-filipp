// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/asks.js
import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn } from './kit.js';
import { notice } from './tabs/fight.js';
import { compWords, compPlan, buyComp, putComp, rowName } from './tabs/bag.js';
import { tileEl, tileOf, wayTile } from './tile.js';
import { pickList, setPicked, tray, settle } from './picks.js';
import { num } from './words.js';
export function compAsk(ctx, out, need, go) {
    var _a;
    const rec = ctx.rules.spells.get(need.spell);
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const fit = need.from.filter((v) => v !== 'gm');
    const body = el('div', 'cq');
    out.replaceChildren();
    let sel = fit[0];
    const tiles = new Map();
    let card = null;
    const run = (fn) => { if (card)
        card.run(fn);
    else
        fn(); };
    const tile = (uid) => {
        const it = items.find((x) => x.uid === uid);
        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => { sel = uid; draw(); main.scrollIntoView({ block: 'nearest' }); });
        t.dataset.uid = uid;
        tiles.set(uid, t);
        return { el: t, n: rowName(ctx, it) };
    };
    say(body, `${fit.length ? '' : 'В сумке его нет. '}${rec.mat.eat ? 'Заклинание его расходует: после наложения нужен новый.' : 'Заклинание его не тратит: он остаётся у вас.'}`);
    if (fit.length)
        body.append(pickList('comp.fit', fit.map(tile)));
    const main = deedBtn('', () => { const v = sel; if (v !== undefined)
        run(() => go(v)); }, 'cq-main');
    const acts = tray('comp.way');
    acts.classList.add('cq-acts');
    const way = (n, s, fn, act) => {
        const b = wayTile(n, s, fn, 'cq-way');
        b.dataset.way = act;
        acts.append(b);
        return b;
    };
    if (!fit.length) {
        const plan = compPlan(ctx, rec);
        way(`Купить за ${num(rec.mat.gp)} зм`, plan ? 'золото спишется, вещь ляжет в сумку' : 'денег не хватает', () => run(() => { if (buyComp(ctx, rec)) {
            ctx.redraw();
            go();
        } }), 'buy').disabled = !plan;
        way('Уже есть', 'положить в сумку', () => run(() => { if (putComp(ctx, rec)) {
            ctx.redraw();
            go();
        } }), 'put');
        way('Мастер разрешил без него', 'только на этот раз', () => run(() => go('gm')), 'gm');
    }
    body.append(main);
    if (acts.children.length)
        body.append(settle(acts));
    if (need.rest.length) {
        body.append(pickList('comp.rest', need.rest.map((uid) => ({ ...tile(uid), g: 'rest' })), {
            groups: [{ key: 'rest', title: 'Другая вещь, если разрешил мастер', fold: true }],
        }));
    }
    function draw() {
        for (const [uid, t] of tiles)
            setPicked(t, uid === sel);
        main.hidden = sel === undefined;
        const it = items.find((x) => x.uid === sel);
        const own = sel !== undefined && fit.includes(sel);
        main.textContent = !it ? '' : own ? (rec.mat.eat ? 'Потратить и наложить' : 'Наложить')
            : `${rec.mat.eat ? 'Потратить' : 'Наложить, показав'} «${rowName(ctx, it)}»`;
    }
    draw();
    const w = compWords(rec);
    const title = `Нужен компонент: ${w[0].toLowerCase()}${w.slice(1)}`;
    if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice'))
        card = notice(out, { title, body });
    else
        out.append(el('b', '', title), body);
}
const NUMS = 12;
export const isLongNum = (need) => (need.from || []).length > NUMS && need.from.every((v, i) => v === need.from[0] + i);
export function numAsk(ctx, out, no, go) {
    var _a, _b, _c, _d, _e, _f, _g;
    const lo = no.need.from[0], hi = no.need.from[no.need.from.length - 1];
    const hp = (_e = (_c = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : (_d = ctx.sheet.hp) === null || _d === void 0 ? void 0 : _d.max) !== null && _e !== void 0 ? _e : 0;
    const lack = Math.min(hi, ((_g = (_f = ctx.sheet.hp) === null || _f === void 0 ? void 0 : _f.max) !== null && _g !== void 0 ? _g : 0) - hp);
    let v = lack >= lo ? lack : lo;
    const body = el('div', 'cq');
    const row = el('div', 'nq-row');
    const val = el('b', 'nq-n');
    val.setAttribute('aria-live', 'polite');
    const main = deedBtn('', () => { if (card)
        card.run(() => go(v));
    else
        go(v); }, 'cq-main');
    const steps = [];
    const draw = () => {
        val.textContent = num(v);
        main.textContent = `Потратить ${num(v)}`;
        for (const [b, d] of steps)
            b.disabled = d < 0 ? v <= lo : v >= hi;
    };
    for (const d of [-10, -1, 0, 1, 10]) {
        if (!d) {
            row.append(val);
            continue;
        }
        const b = stepBtn(d, () => { v = Math.max(lo, Math.min(hi, v + d)); draw(); }, { num: true, say: d > 0 ? `Больше на ${d}` : `Меньше на ${-d}` });
        steps.push([b, d]);
        row.append(b);
    }
    const fast = el('div', 'cq-acts');
    const jump = (n, to) => { const b = softBtn(n, () => { v = to; draw(); }); fast.append(b); };
    if (lack >= lo)
        jump(`Мне не хватает: ${num(lack)}`, lack);
    jump(`Всё: ${num(hi)}`, hi);
    body.append(row, fast, main);
    draw();
    out.replaceChildren();
    let card = null;
    if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice'))
        card = notice(out, { title: no.n, body });
    else
        out.append(el('b', '', no.n), body);
}
