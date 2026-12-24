// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/magic.js
import { el, say, sayMarked } from './tabs/parts.js';
import { formNow } from './form.js';
import { roman, spellFacts } from './words.js';
import { spellSheet } from './tabs/fight.js';
import { castWays } from '../core/gather.js';
import { actsOnce } from '../core/places.js';
import { spendsSelf } from './tile.js';
import { psiOf, elementOf } from './power.js';
import { FACE, WAKE, hasAstral } from './astral.js';
import { isFoeFeat, foeFeats } from './foes-lands.js';
import { foeSheet } from './tabs/foes.js';
import { resClass } from './res.js';
import { featureText } from '../../texts/ru/describe.js';
import { nameOf } from './tabs/bag.js';
import { wornAct } from '../core/forms.js';
import { PACT_RES } from '../core/derive.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { originBox } from './desc.js';
import { actsOf } from './drawer.js';
import { originOfFeat } from './origin.js';
import { factBox } from './nums.js';
const CHOICE_FEAT = /^(asi|spellcasting(-.+)?|.+-extra-spells|sorcerous-origin|arcane-tradition|divine-domain|druid-circle|otherworldly-patron|.+-archetype|primal-path|bard-college|monastic-tradition|sacred-oath|ranger-archetype|roguish-archetype|martial-archetype|artificer-specialist|fighting-style|metamagic|eldritch-invocations|pact-boon)$/;
export function gearIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'mg-gear-ic');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', 'M20.16 9.29 L22.93 9.56 L22.93 14.44 L20.16 14.71 L19.69 15.86 L21.46 18.00 L18.00 21.46 L15.86 19.69 L14.71 20.16 L14.44 22.93 L9.56 22.93 L9.29 20.16 L8.14 19.69 L6.00 21.46 L2.54 18.00 L4.31 15.86 L3.84 14.71 L1.07 14.44 L1.07 9.56 L3.84 9.29 L4.31 8.14 L2.54 6.00 L6.00 2.54 L8.14 4.31 L9.29 3.84 L9.56 1.07 L14.44 1.07 L14.71 3.84 L15.86 4.31 L18.00 2.54 L21.46 6.00 L19.69 8.14Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 1 0 7.2 0z');
    svg.append(path);
    return svg;
}
export function pips(left, max, kind = 'pip-stone ' + resClass('pool')) {
    const box = el('span', 'mg-pips');
    if (max > 10) {
        box.append(el('b', 'mg-num', `${left}`), el('span', 'mg-of', ` из ${max}`));
        return box;
    }
    for (let i = 0; i < max; i++) {
        const p = el('i', `pip ${kind}`);
        if (i >= left)
            p.classList.add('is-spent');
        box.append(p);
    }
    return box;
}
export function magicOf(ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const s = ctx.sheet;
    const rules = ctx.rules;
    const acts = actsOnce(ctx.hero, { ...s, acts: (s.acts || []).filter((a) => !wornAct(s, a.id)) }, rules);
    const whole = !!s.bookNo;
    const own = new Set(acts.map((a) => { var _a; return ((_a = a.one) === null || _a === void 0 ? void 0 : _a.id) || a.res || a.id; }));
    const spellRes = new Set((s.spells || []).map((x) => x.res).filter(Boolean));
    const pools = new Map();
    for (const [id, r] of Object.entries(s.res || {})) {
        if (own.has(id) || spellRes.has(id))
            continue;
        if (((_a = r.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item' || id === PACT_RES || rules.spells.has(id.split('@')[0]))
            continue;
        pools.set(id, { id, n: r.n || ((_b = r.src) === null || _b === void 0 ? void 0 : _b.n) || id, left: r.left, max: r.max, acts: [], src: (_c = r.src) === null || _c === void 0 ? void 0 : _c.id, cls: (_d = r.src) === null || _d === void 0 ? void 0 : _d.cls });
    }
    const solo = [];
    const elements = [];
    const items = new Map();
    const astral = hasAstral(ctx);
    for (const a of acts) {
        if (astral && (a.id === FACE || a.id === WAKE))
            continue;
        if (((_e = a.src) === null || _e === void 0 ? void 0 : _e.kind) === 'item') {
            if (a.ok === false)
                continue;
            const uid = a.item || a.src.uid;
            const it = (((_f = ctx.hero.bag) === null || _f === void 0 ? void 0 : _f.items) || []).find((x) => x.uid === uid);
            if (!items.has(uid))
                items.set(uid, { uid, n: it ? nameOf(ctx, it) : a.src.n, acts: [], ch: (_g = s.charges) === null || _g === void 0 ? void 0 : _g[uid] });
            const x = items.get(uid);
            x === null || x === void 0 ? void 0 : x.acts.push(a);
            if (x && it && spendsSelf(a))
                x.q = (_h = it.n) !== null && _h !== void 0 ? _h : 1;
            continue;
        }
        const payRes = (p) => ([]).concat(p.res || []).find((id) => pools.has(id)) || '';
        const pay = (a.pay || []).find((p) => payRes(p));
        const kin = [...pools.values()].find((p) => { var _a; return p.src && p.src === ((_a = a.src) === null || _a === void 0 ? void 0 : _a.id); });
        const psi = psiOf(ctx, a);
        if (psi && pools.has(psi.pool))
            (_j = pools.get(psi.pool)) === null || _j === void 0 ? void 0 : _j.acts.push({ a, price: psi.price || null });
        else if (elementOf(ctx, a))
            elements.push(a);
        else if (pay)
            (_k = pools.get(payRes(pay))) === null || _k === void 0 ? void 0 : _k.acts.push({ a, price: typeof pay.n === 'number' ? pay.n : null, per: typeof pay.n === 'string' && /^max\(1,\s*slot\)$/.test(pay.n) ? 'за круг' : '' });
        else if (kin)
            kin.acts.push({ a, price: null });
        else
            solo.push(a);
    }
    const spells = new Map();
    for (const sp of s.spells || []) {
        const rec = rules.spells.get(sp.id);
        if (!rec)
            continue;
        if (!spells.has(sp.id))
            spells.set(sp.id, { rec, sp, srcs: [] });
        (_l = spells.get(sp.id)) === null || _l === void 0 ? void 0 : _l.srcs.push(sp);
    }
    const book = [];
    for (const [cls, list] of Object.entries(s.book || {})) {
        for (const id of (list)) {
            const rec = rules.spells.get(id);
            if (rec && !spells.has(id) && !book.some((b) => b.rec.id === id))
                book.push({ rec, cls, ...(rec.ritual && whole ? { no: s.bookNo(rec, cls) } : {}) });
        }
    }
    book.sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
    const srcIds = new Set(acts.map((a) => { var _a; return (_a = a.src) === null || _a === void 0 ? void 0 : _a.id; }));
    const feats = foeFeats(s, (s.feats || []).filter((f) => (whole || !f.no) && !srcIds.has(f.id) && !CHOICE_FEAT.test(f.id) && f.kind !== 'option'));
    const out = {
        pools: [...pools.values()], solo, elements, items: [...items.values()], book, feats,
        spells: [...spells.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru')),
        slots: (s.slots || []).filter((x) => x.max > 0), pact: s.pact,
        form: null,
    };
    if (s.body) {
        out.pools = out.pools.filter((p) => p.acts.length);
        if (!s.shows.spells)
            out.book = [];
    }
    const f = formNow(ctx);
    if (!f)
        return out;
    out.form = { n: f.n };
    const beast = (((_m = rules.creatures.get(f.id)) === null || _m === void 0 ? void 0 : _m.traits) || []).map((t) => ({ id: t.id, n: t.n, note: t.note, beast: true }));
    out.feats = [...beast, ...out.feats];
    return out;
}
export function bookSheet(ctx, rec) {
    if (castWays(ctx.sheet, ctx.rules, rec.id).length) {
        spellSheet(ctx, { rec, sp: null }, { book: true });
        return;
    }
    const f = spellFacts(rec);
    const t = spellTexts[rec.id];
    ctx.drawer.show({
        title: rec.n, sub: [`${roman(rec.lvl)} круг`, 'в книге, не подготовлено', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
        body: (box) => {
            var _a;
            box.append(factBox([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]));
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            say(box, ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) ? 'Его ещё можно подготовить: «Персонаж», «Отдых», «Сменить».' : 'Подготовить его можно после долгого отдыха.');
        },
    });
}
export function featSheet(ctx, f, act) {
    if (!act && isFoeFeat(ctx.sheet, f)) {
        foeSheet(ctx);
        return;
    }
    const t = f.beast && f.note ? ({ s: f.note }) : featureText(f);
    const og = f.beast ? null : originOfFeat(ctx, f);
    ctx.drawer.show({ title: f.n, sub: f.beast ? 'особенность облика, работает сама' : `${(og === null || og === void 0 ? void 0 : og.kind) || 'умение'} · работает само`, body: (box) => { act === null || act === void 0 ? void 0 : act(actsOf(box)); const o = originBox(ctx, og || undefined, f.n); if (o)
            box.append(o); if (t === null || t === void 0 ? void 0 : t.f)
            sayMarked(box, t.f);
        else if (t === null || t === void 0 ? void 0 : t.s)
            sayMarked(box, t.s);
        else if (f.note)
            say(box, f.note); if (t === null || t === void 0 ? void 0 : t.up)
            sayMarked(box, t.up); } });
}
