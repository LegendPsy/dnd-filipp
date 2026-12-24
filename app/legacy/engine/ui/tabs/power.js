// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/power.js
import { el, btn, useBtn, sayMarked } from './parts.js';
import { stepBtn, softBtn, moreBtn } from '../kit.js';
import { stepRow } from '../fields.js';
import { fromTo } from '../nums.js';
import { partHead } from '../heads.js';
import { tray, settle } from '../picks.js';
import { wholeWords } from '../place.js';
import { tile } from '../tile.js';
import { resLook, leftOf } from '../res.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { PSI_BACK } from '../../core/places.js';
import { psiPools, psiActs, psiOf, elementOf, elementNow } from '../power.js';
import { noLine, openPinned, atkSheet, hpSheet } from './fight.js';
const die = (id, r, st = '') => el('i', `pip ${resLook(id, r.src)}${st ? ' ' + st : ''}`);
function dice(id, r, cls, go = 0) {
    const box = el('span', 'ps-dice' + (cls ? ' ' + cls : ''));
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < r.max; i++)
        box.append(die(id, r, i >= r.left ? 'is-spent' : i >= r.left - go ? 'is-go' : ''));
    return box;
}
const psiName = (ctx, id) => { var _a; return (psiPools(ctx).length > 1 ? `Псионика: ${(_a = ctx.rules.subclasses.get(id === 'psionic-energy' ? 'psi-warrior' : 'soulknife')) === null || _a === void 0 ? void 0 : _a.n.toLowerCase()}` : 'Псионика'); };
export const psiBars = (ctx) => psiPools(ctx).map((id) => {
    const r = ctx.sheet.res[id], b = btn('ps-bar', () => psiSheet(ctx, id));
    b.dataset.res = id;
    b.setAttribute('aria-label', `${psiName(ctx, id)}: ${leftOf(r.left, r.max)}. Открыть все силы`);
    b.append(el('span', 'ps-bar-n', psiName(ctx, id)));
    if (r.max > 8) {
        const box = el('span', 'ps-dice');
        box.append(die(id, r, r.left ? '' : 'is-spent'), el('b', 'ps-bar-c', String(r.left)), el('small', '', `/${r.max}`));
        b.append(box);
    }
    else
        b.append(dice(id, r, ''));
    b.append(el('span', 'ps-bar-k', `к${r.die}`), el('span', 'ps-bar-g', '›'));
    return b;
});
const WHEN = [['self', 'Когда захотите'], ['hit', 'Когда вы попали'], ['hurt', 'Когда вас ранят или пугают'], ['miss', 'Когда не вышло']];
function knackRoll(ctx) {
    var _a;
    const last = [...(ctx.hero.log || [])].reverse().find((e) => e.kind === 'check' || e.kind === 'skill');
    return ((_a = last === null || last === void 0 ? void 0 : last.back) === null || _a === void 0 ? void 0 : _a.some((x) => x.by === 'psi-bolstered-knack')) ? last : null;
}
export function psiSheet(ctx, id, again) {
    const r = ctx.sheet.res[id], acts = psiActs(ctx, id);
    const back = (ctx.sheet.acts || []).find((a) => { var _a, _b; return PSI_BACK.includes(a.id) && ((_a = a.src) === null || _a === void 0 ? void 0 : _a.cls) === ((_b = r.src) === null || _b === void 0 ? void 0 : _b.cls); });
    const spells = (ctx.sheet.spells || []).filter((s) => { var _a; return ((_a = psiOf(ctx, s)) === null || _a === void 0 ? void 0 : _a.pool) === id && s.from !== undefined && s.res; });
    ctx.drawer[again ? 'show' : 'push']({
        title: psiName(ctx, id), sub: 'кости и все ваши силы',
        body: (box) => {
            var _a;
            const top = actsOf(box), out = el('p', 'drawer-foot');
            const run = (cmd) => {
                const q = ctx.play(cmd);
                if (q.no) {
                    noLine(ctx, out, q.no, () => psiSheet(ctx, id, true));
                    return;
                }
                ctx.redraw();
                if (cmd.t !== 'use')
                    psiSheet(ctx, id, true);
            };
            const h = el('div', 'ps-top');
            h.append(dice(id, r, 'is-big'), el('p', 'ps-left', `Осталось ${r.left} из ${r.max}. Каждая сила бросает одну кость к${r.die}, и кость потрачена.`));
            box.append(h);
            for (const [w, n] of WHEN) {
                const list = acts.filter((a) => { var _a; return ((_a = psiOf(ctx, a)) === null || _a === void 0 ? void 0 : _a.t.when) === w; }), sp = w === 'self' ? spells : [];
                if (!list.length && !sp.length)
                    continue;
                box.append(partHead(n, { s: true, cls: 'ps-h' }));
                if (w === 'miss') {
                    box.append(el('p', 'ps-note', 'Не помогло и с костью? Она остаётся у вас.'));
                    const roll = knackRoll(ctx);
                    if (roll) {
                        const b = softBtn('Сноровка не помогла: вернуть кость', () => run({ t: 'die.back', roll: roll.id }), 'ps-ret');
                        b.dataset.stay = '';
                        box.append(b);
                    }
                }
                const g = tray(`psi.${w}`, [
                    ...list.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })),
                    ...sp.map((s) => tile(ctx, { kind: 'spell', rec: ctx.rules.spells.get(s.id), sp: s }, () => { openPinned(ctx, { k: 'spell', id: s.id }); })),
                ]);
                g.dataset.stay = '';
                box.append(settle(g));
            }
            if (!back)
                return;
            const can = ((_a = ctx.sheet.res[back.id]) === null || _a === void 0 ? void 0 : _a.left) > 0, full = r.left >= r.max;
            if (can && !full)
                top.append(useBtn(() => run({ t: 'use', act: back.id }), { label: 'Вернуть одну кость' }));
            out.textContent = full ? 'Все кости на месте.' : can ? 'Бонусное действие, раз до отдыха. Все кости вернёт долгий отдых.'
                : 'Одну кость вы уже вернули. Снова можно после короткого отдыха, а долгий вернёт все.';
            top.append(out);
        },
    });
}
export function elementField(l, make) {
    if (!l.items.length)
        return { els: [], fit: () => { } };
    const g = el('div', 'ft-grid ft-cls-grid el-grid');
    g.dataset.place = l.id;
    const fit = () => { g.replaceChildren(...l.items.map((x) => make(x.act))); if (g.isConnected)
        wholeWords(g); };
    fit();
    return { els: [partHead('Стихии', { s: true, cls: 'el-h' }), g, el('i', 'el-line')], fit };
}
export function powerCard(ctx, a) {
    const e = elementOf(ctx, a), p = e ? null : psiOf(ctx, a);
    if (!e && !p)
        return null;
    const say = (box, s) => {
        sayMarked(box, s);
        if (p === null || p === void 0 ? void 0 : p.t.keep)
            box.append(el('p', 'ps-keep', 'Кость тратится, только если помогла.'));
        box.append(moreBtn(() => descSheet(ctx, `act:${a.id}`), { away: true }));
    };
    if (e)
        return { text: (box) => say(box, e.t.s), pay: (host, cmd, t, go) => kiPay(host, cmd, t, go, e, a) };
    const q = (p);
    return { text: (box) => say(box, q.t.s(q.v)), pay: (host, cmd, t, go) => psiPay(ctx, host, cmd, go, q, a) };
}
const master = (a) => { var _a; return (((_a = a.save) === null || _a === void 0 ? void 0 : _a.dc) ? el('p', 'pw-note', `Назовите мастеру сложность: ${a.save.dc}`) : null); };
function psiPay(ctx, host, cmd, go, p, a) {
    var _a, _b;
    const { t, r, pool } = p;
    const row = (n) => {
        const m = fromTo({ n: '', sign: die(pool, r), under: dice(pool, r, 'is-row', n) });
        m.set(`Кости к${r.die}`, r.left, r.left - n, r.max);
        return m.el;
    };
    const dc = master(a);
    const cured = (((_b = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.cure) || []).some((x) => (ctx.sheet.cond || []).includes(x));
    if (t.when !== 'self' && !cured) {
        host.append(el('p', 'pw-at', t.at || ''));
        if (dc)
            host.append(dc);
        if (p.price)
            host.append(row(p.free ? 0 : Math.min(p.price, r.left)));
        if (p.free)
            host.append(el('p', 'pw-at', `В этот раз даром. Потом, ${t.free}, за ${p.price > 1 ? `кости: ${p.price}` : 'одну кость'}.`));
        if (t.go === 'hurt')
            return [useBtn(() => hpSheet(ctx, 'hurt'), { label: 'Меня ранили' })];
        const hit = t.go === 'hit' && (ctx.sheet.attacks || []).find((x) => (pool === 'psionic-energy' ? x.kind === 'weapon' && x.ready : x.act === 'psychic-blade'));
        return hit ? [useBtn(() => atkSheet(ctx, hit), { label: `Ударить: ${hit.n}` })] : [];
    }
    if (dc)
        host.append(dc);
    if (!p.price)
        return [useBtn(go)];
    if (p.free) {
        host.append(row(0), el('p', 'pw-at', `В этот раз даром. Потом, ${t.free}, за одну кость.`));
        return [useBtn(go, { label: 'Использовать даром' })];
    }
    host.append(row(Math.min(p.price, r.left)));
    if (!p.open)
        return [useBtn(go, { label: 'Нет костей', off: true }), el('p', 'drawer-foot', 'Костей не осталось. Одну можно вернуть в окне «Псионика», все вернёт долгий отдых.')];
    if (t.free)
        cmd.opts = { ...(cmd.opts || {}), alt: true };
    return [useBtn(go, { label: 'Использовать за кость' })];
}
function kiPay(host, cmd, tl, go, e, a) {
    if (!e.min)
        return [useBtn(go)];
    const ki = e.ki, meter = fromTo({ n: 'Очки ци', sign: el('i', `pip ${resLook('ki', ki.src)}`), kind: 'pool' });
    if (ki.left < e.min) {
        meter.set('Очки ци', ki.left, ki.left, ki.max);
        host.append(meter.el);
        return [useBtn(go, { label: 'Не хватает ци', off: true }), el('p', 'drawer-foot', `Нужно ${e.min} ци. Ци вернёт короткий отдых.`)];
    }
    const hi = Math.min(e.max, ki.left), out = el('div', 'el-out'), big = el('b', ''), small = el('span', ''), act = useBtn(go, { label: ' ' });
    const val = el('b', 'step-v');
    out.setAttribute('aria-live', 'polite');
    out.append(big, small);
    let n = e.min;
    const less = stepBtn(-1, () => { n--; draw(); }, { num: true }), more = stepBtn(1, () => { n++; draw(); }, { num: true });
    function draw() {
        var _a, _b;
        cmd.opts = { ...(cmd.opts || {}), n };
        Object.assign(tl, elementNow(e, n));
        [big.textContent, small.textContent] = ((_b = (_a = e.t).of) === null || _b === void 0 ? void 0 : _b.call(_a, e.dice(n), n)) || ['', ''];
        val.textContent = String(n);
        less.disabled = n <= e.min;
        more.disabled = n >= hi;
        meter.set('Очки ци', ki.left, ki.left - n, ki.max);
        (act.querySelector('.use-btn-t')).textContent = `Использовать за ${n} ци`;
    }
    draw();
    host.append(out);
    const dc = master(a);
    if (dc)
        host.append(dc);
    const up = hi > e.min ? e.t.up : e.max > e.min ? 'Вложить больше не хватит ци.' : e.next ? `На ${e.next.lvl} уровне сможете вложить ${e.next.n} ци: ${e.t.more}.` : '';
    if (hi > e.min) {
        const r = stepRow([less, more], val, { w: 'ци' });
        r.classList.add('el-step');
        host.append(r);
    }
    if (up)
        host.append(el('p', 'pw-note', up));
    host.append(meter.el);
    return [act];
}
