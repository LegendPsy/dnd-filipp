// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/magic.js
import { bookWords, booksOf, spellBook } from './tabs/spell-book.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { liftText } from './lifts.js';
import { formNow } from './form.js';
import { roman, spellFacts } from './words.js';
import { spellSheet, openPinned } from './tabs/fight.js';
import { softBtn } from './kit.js';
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
const CHOICE_FEAT = /^(asi|spellcasting(-.+)?|.+-extra-spells|sorcerous-origin|arcane-tradition|divine-domain|druid-circle|otherworldly-patron|.+-archetype|primal-path|bard-college|monastic-tradition|sacred-oath|ranger-archetype|roguish-archetype|martial-archetype|artificer-specialist|(.+-)?fighting-style|metamagic|eldritch-invocations|pact-boon)$/;
function selfWork(rules, f) {
    var _a, _b, _c;
    const o = rules.options.get(f.id);
    if (!o)
        return !!ownPick(rules, f);
    if (((_a = o.acts) === null || _a === void 0 ? void 0 : _a.length) || ['metamagic', 'artificer-infusion'].includes(o.grp))
        return false;
    return !((_b = o.spells) === null || _b === void 0 ? void 0 : _b.length) || !!((_c = o.mods) === null || _c === void 0 ? void 0 : _c.length);
}
const SEEN = /^(prof|exp|asi|size$|ab\.|lang\.|skill\.(prof|exp)|tool\.(prof|exp)|save\.prof|monk\.weapon|atk\.magic)/;
function ownPick(rules, f) {
    var _a, _b, _c, _d, _e, _f;
    const c = (_a = rules.choices.get(f.ch)) === null || _a === void 0 ? void 0 : _a.c;
    const o = (_c = (_b = c === null || c === void 0 ? void 0 : c.from) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.find((x) => x.id === f.id);
    if (!o || ((_d = o.acts) === null || _d === void 0 ? void 0 : _d.length) || ((_e = o.data) === null || _e === void 0 ? void 0 : _e.at))
        return null;
    if (!(o.mods || []).some((m) => !SEEN.test(m.k)) && !o.note && !(((_f = o.data) === null || _f === void 0 ? void 0 : _f.dmg) && (o.data.area || o.data.save || /дракон/i.test(c.n))))
        return null;
    const n = /\s/.test(o.n) || /^Какое умение/.test(c.n) ? o.n : `${c.n.replace(/, \d+ уровень$/, '')}: ${o.n}`;
    return { ...f, n, ...(o.note ? { note: o.note } : {}) };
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
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const s = ctx.sheet;
    const rules = ctx.rules;
    const acts = actsOnce(ctx.hero, { ...s, acts: (s.acts || []).filter((a) => !wornAct(s, a.id)) }, rules);
    const whole = !!s.whole;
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
        if (((_f = (_e = rules.acts.get(a.id)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.spot) === 'window')
            continue;
        if (astral && (a.id === FACE || a.id === WAKE))
            continue;
        if (((_g = a.src) === null || _g === void 0 ? void 0 : _g.kind) === 'item') {
            if (a.ok === false)
                continue;
            const uid = a.item || a.src.uid;
            const it = (((_h = ctx.hero.bag) === null || _h === void 0 ? void 0 : _h.items) || []).find((x) => x.uid === uid);
            if (!items.has(uid))
                items.set(uid, { uid, n: it ? nameOf(ctx, it) : a.src.n, acts: [], ch: (_j = s.charges) === null || _j === void 0 ? void 0 : _j[uid] });
            const x = items.get(uid);
            x === null || x === void 0 ? void 0 : x.acts.push(a);
            if (x && it && spendsSelf(a))
                x.q = (_k = it.n) !== null && _k !== void 0 ? _k : 1;
            continue;
        }
        const payRes = (p) => ([]).concat(p.res || []).find((id) => pools.has(id)) || '';
        const pay = (a.pay || []).find((p) => payRes(p));
        const kin = [...pools.values()].find((p) => { var _a; return p.src && p.src === ((_a = a.src) === null || _a === void 0 ? void 0 : _a.id); });
        const psi = psiOf(ctx, a);
        if (psi && pools.has(psi.pool))
            (_l = pools.get(psi.pool)) === null || _l === void 0 ? void 0 : _l.acts.push({ a, price: psi.price || null });
        else if (elementOf(ctx, a))
            elements.push(a);
        else if (pay)
            (_m = pools.get(payRes(pay))) === null || _m === void 0 ? void 0 : _m.acts.push({ a, price: typeof pay.n === 'number' ? pay.n : null, per: typeof pay.n === 'string' && /^max\(1,\s*slot\)$/.test(pay.n) ? 'за круг' : '' });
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
        (_o = spells.get(sp.id)) === null || _o === void 0 ? void 0 : _o.srcs.push(sp);
    }
    const srcIds = new Set(acts.map((a) => { var _a; return (_a = a.src) === null || _a === void 0 ? void 0 : _a.id; }));
    const feats = foeFeats(s, (s.feats || []).filter((f) => (whole || !f.no) && (f.half || !srcIds.has(f.id)) && !CHOICE_FEAT.test(f.id) && (f.kind !== 'option' || selfWork(rules, f)))
        .map((f) => (f.kind === 'option' && !rules.options.has(f.id) && ownPick(rules, f)) || f));
    const out = {
        pools: [...pools.values()], solo, elements, items: [...items.values()], feats,
        spells: [...spells.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru')),
        slots: (s.slots || []).filter((x) => x.max > 0), pact: s.pact,
        form: null,
    };
    if (s.body)
        out.pools = out.pools.filter((p) => p.acts.length);
    const f = formNow(ctx);
    if (!f)
        return out;
    out.form = { n: f.n };
    const beast = (((_p = rules.creatures.get(f.id)) === null || _p === void 0 ? void 0 : _p.traits) || []).map((t) => ({ id: t.id, n: t.n, note: t.note, beast: true }));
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
function bookDoor(ctx, f, box) {
    const cls = booksOf(ctx).find((x) => { var _a; return ((_a = ctx.sheet.tomes) === null || _a === void 0 ? void 0 : _a[x]) && (f.id === x || f.n === bookWords(ctx, x).n); });
    if (!cls)
        return;
    const has = ctx.sheet.book[cls].map((id) => { var _a; return (_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean);
    if (has.length)
        box.append(el('p', 'drawer-foot', `В книге: ${has.join(', ')}.`));
    actsOf(box).append(softBtn(`Открыть «${bookWords(ctx, cls).n}»`, () => spellBook(ctx, cls)));
}
export function featSheet(ctx, f, act) {
    if (!act && isFoeFeat(ctx.sheet, f)) {
        foeSheet(ctx);
        return;
    }
    const t = f.beast && f.note ? ({ s: f.note }) : featureText(f);
    const og = f.beast ? null : originOfFeat(ctx, f);
    const press = f.press && ctx.sheet.acts.find((a) => a.id === f.press);
    const how = press ? (f.half ? 'часть работает сама, часть нажимаете вы' : 'нажимаете вы') : 'работает само';
    ctx.drawer.show({ title: f.n, sub: f.beast ? 'особенность облика, работает сама' : `${(og === null || og === void 0 ? void 0 : og.kind) || 'умение'} · ${how}`, body: (box) => { act === null || act === void 0 ? void 0 : act(actsOf(box)); bookDoor(ctx, f, box); if (press && !act)
            actsOf(box).append(softBtn(`Открыть «${press.n || f.n}»`, () => openPinned(ctx, { k: 'act', id: press.id }))); const o = originBox(ctx, og || undefined, f.n); if (o)
            box.append(o); const better = f.beast ? '' : liftText(ctx, f); if (better)
            sayMarked(box, better); if (t === null || t === void 0 ? void 0 : t.f)
            sayMarked(box, t.f);
        else if (t === null || t === void 0 ? void 0 : t.s)
            sayMarked(box, t.s);
        else if (f.note)
            say(box, f.note); if (t === null || t === void 0 ? void 0 : t.up)
            sayMarked(box, t.up); } });
}
