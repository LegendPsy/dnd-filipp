// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/asks.js
import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn } from './kit.js';
import { notice } from './ask-box.js';
import { compWords, compPlan, buyComp, putComp, rowName } from './tabs/bag.js';
import { tileEl, tileOf, wayTile, dmgTile, allDmg } from './tile.js';
import { pickList, optionPicker, setPicked, tray, settle } from './picks.js';
import { num, roman } from './words.js';
import { stepRow } from './fields.js';
import { slotRow } from './res.js';
import { textsOf } from './texts.js';
const FOUND = 'компонент нашёлся, заклинание ещё впереди';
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
        way(`Купить за ${num(rec.mat.gp)} зм`, plan ? 'золото спишется, вещь ляжет в сумку' : 'денег не хватает', () => run(() => { if (ctx.stay(FOUND, () => buyComp(ctx, rec))) {
            ctx.redraw();
            go();
        } }), 'buy').disabled = !plan;
        way('Уже есть', 'положить в сумку', () => run(() => { if (ctx.stay(FOUND, () => putComp(ctx, rec))) {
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
export const isLongWords = (need) => ((need === null || need === void 0 ? void 0 : need.from) || []).length > NUMS && !!need.words && !isLongNum(need);
export const pickSay = (ctx, need, id) => { var _a; return ((need === null || need === void 0 ? void 0 : need.pick) && !need.spells ? (_a = textsOf(ctx.rules).pick(need.pick, { id })) === null || _a === void 0 ? void 0 : _a.s : undefined); };
export function wordsAsk(ctx, out, no, go) {
    let card = null;
    const take = (v) => { if (card)
        card.run(() => go(v));
    else
        go(v); };
    const body = no.need.dmg || allDmg(no.need.from) ? settle(tray('ask.words', no.need.from.map((v) => { const t = dmgTile(v, () => take(v)); t.dataset.id = v; return t; }))) : optionPicker(ctx, 'ask.words', no.need.from.map((v) => { var _a, _b, _c; return ({ id: v, n: (_a = no.need.words[v]) !== null && _a !== void 0 ? _a : v, s: pickSay(ctx, no.need, v), ...(no.need.spells ? { lvl: (_c = (_b = ctx.rules.spells.get(v)) === null || _b === void 0 ? void 0 : _b.lvl) !== null && _c !== void 0 ? _c : 0 } : {}) }); }), [], take);
    out.replaceChildren();
    if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice'))
        card = notice(out, { title: no.n, body });
    else
        out.append(el('b', '', no.n), body);
}
export function numAsk(ctx, out, no, go) {
    var _a, _b, _c, _d, _e, _f, _g;
    const lo = no.need.from[0], hi = no.need.from[no.need.from.length - 1];
    const hp = (_e = (_c = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : (_d = ctx.sheet.hp) === null || _d === void 0 ? void 0 : _d.max) !== null && _e !== void 0 ? _e : 0;
    const pay = !!no.need.pay;
    const take = !!no.need.take;
    const lack = pay ? Math.min(hi, ((_g = (_f = ctx.sheet.hp) === null || _f === void 0 ? void 0 : _f.max) !== null && _g !== void 0 ? _g : 0) - hp) : lo - 1;
    let v = take ? hi : lack >= lo ? lack : lo;
    const body = el('div', 'cq');
    const val = el('b', 'step-v nq-n');
    val.setAttribute('aria-live', 'polite');
    const main = deedBtn('', () => { if (card)
        card.run(() => go(v));
    else
        go(v); }, 'cq-main');
    const steps = [];
    const draw = () => {
        val.textContent = num(v);
        main.textContent = pay ? `Потратить ${num(v)}` : take ? `Взять себе ${num(v)}` : 'Дальше';
        for (const [b, d] of steps)
            b.disabled = d < 0 ? v <= lo : v >= hi;
    };
    for (const d of [-10, -1, 1, 10])
        steps.push([stepBtn(d, () => { v = Math.max(lo, Math.min(hi, v + d)); draw(); }, { num: true, say: d > 0 ? `Больше на ${d}` : `Меньше на ${-d}` }), d]);
    const row = stepRow(steps.map(([b]) => b), val, { cls: 'nq-row' });
    const fast = el('div', 'cq-acts');
    const jump = (n, to) => { const b = softBtn(n, () => { v = to; draw(); }); fast.append(b); };
    if (lack >= lo)
        jump(`Мне не хватает: ${num(lack)}`, lack);
    if (pay)
        jump(`Всё: ${num(hi)}`, hi);
    body.append(row, ...(pay ? [fast] : []), main);
    draw();
    out.replaceChildren();
    let card = null;
    if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice'))
        card = notice(out, { title: no.n, body });
    else
        out.append(el('b', '', no.n), body);
}
export function slotsAsk(ctx, out, no, go) {
    var _a, _b, _c;
    const used = ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.slots) === null || _b === void 0 ? void 0 : _b.used) || {}, few = no.need.max !== undefined, cap = (_c = no.need.sum) !== null && _c !== void 0 ? _c : no.need.max;
    const from = no.need.from;
    const pick = {};
    const body = el('div', 'cq');
    const sum = () => from.reduce((x, l) => x + (few ? 1 : l) * (pick[l] || 0), 0);
    const main = deedBtn('', () => { const list = from.flatMap((l) => Array(pick[l] || 0).fill(l)); if (card)
        card.run(() => go(list));
    else
        go(list); }, 'cq-main');
    const rows = from.map((l) => {
        const less = stepBtn(-1, () => { pick[l]--; draw(); }, { say: `${roman(l)} круг: на одну меньше` }), more = stepBtn(1, () => { pick[l] = (pick[l] || 0) + 1; draw(); }, { say: `${roman(l)} круг: на одну больше` });
        const mid = el('span', 'fx-mid');
        body.append(stepRow([less, more], mid, { cls: 'fx-row' }));
        const sl = (ctx.sheet.slots || []).find((x) => x.lvl === l), max = Math.max(used[l], sl ? sl.max + (sl.extra || 0) : 0);
        return { l, less, more, mid, left: max - used[l], max };
    });
    const draw = () => {
        const s = sum();
        for (const x of rows) {
            const n = pick[x.l] || 0;
            x.mid.replaceChildren(slotRow(x.l, x, n));
            x.less.disabled = !n;
            x.more.disabled = n >= used[x.l] || s + (few ? 1 : x.l) > cap;
        }
        main.disabled = !s;
        main.textContent = s && few ? `Вернуть ${s} из ${cap}` : s ? `Вернуть, сумма ${s} из ${cap}` : 'Сначала выберите ячейки';
    };
    let card = null;
    body.append(main);
    draw();
    out.replaceChildren();
    if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice'))
        card = notice(out, { title: no.n, body });
    else
        out.append(el('b', '', no.n), body);
}
