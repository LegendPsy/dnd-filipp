// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/desc.js
import { CONDITIONS, BASIC_ACTS, LANGS, SKILLS, DAMAGE } from '../format/dict.js';
import { GIFTS } from '../format/gifts.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { raceTexts, raceFeatText } from '../../texts/ru/races/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { classAboutTexts, langTexts, damageTexts } from '../../texts/ru/words.js';
import { itemText } from '../../texts/ru/items/index.js';
import { featureText, actText, anyText } from '../../texts/ru/describe.js';
import { spellFacts, roman } from './words.js';
import { setDescIndex } from './marks.js';
import { sayMarked } from './tabs/parts.js';
import { actsOf } from './drawer.js';
import { BASIC_TEXT } from './tabs/fight.js';
import { originOfRef, originOfSrc, originNode, optRec, subRaceName } from './origin.js';
import { tagEl } from './nums.js';
const full = (t) => (t ? [t.f || t.s || '', t.up || ''].filter(Boolean) : []);
function all(src) {
    if (!src)
        return [];
    if (Array.isArray(src))
        return src;
    if (typeof src.all === 'function')
        return src.all();
    if (typeof src.values === 'function')
        return [...src.values()];
    return Object.values(src);
}
function get(src, id) {
    if (!src)
        return undefined;
    if (typeof src.get === 'function')
        return src.get(id);
    return all(src).find((x) => x.id === id);
}
const BASIC_N = (Object.fromEntries((BASIC_ACTS || []).map((b) => [b.id, b.n])));
export function descOf(ctx, ref) {
    const d = descRaw(ctx, ref);
    if (!d)
        return d;
    const o = originOfRef(ctx, ref);
    if (o) {
        d.origin = o;
        d.sub = o.kind;
    }
    return d;
}
function descRaw(ctx, ref) {
    var _a, _b, _c, _d, _e;
    const [k, a = '', b = ''] = String(ref).split(':');
    const R = (ctx === null || ctx === void 0 ? void 0 : ctx.rules) || {};
    switch (k) {
        case 'rule': {
            const t = ruleTips[a];
            return t ? { title: t.n, sub: 'правило', text: t.f } : undefined;
        }
        case 'cond': {
            const t = conditionTexts[a];
            const n = (CONDITIONS)[a];
            return t && n ? { title: n, sub: 'состояние', text: t.f || t.s || '' } : undefined;
        }
        case 'spell': {
            const rec = get(R.spells, a);
            const t = spellTexts[a];
            if (!t)
                return undefined;
            const f = rec ? spellFacts(rec) : null;
            return {
                title: (rec === null || rec === void 0 ? void 0 : rec.n) || a,
                sub: rec ? [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · ') : 'заклинание',
                facts: f ? ([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]].filter((x) => x[1])) : undefined,
                text: full(t).join('\n'),
            };
        }
        case 'gift': {
            const g = (GIFTS)[a];
            if (!g)
                return undefined;
            const own = anyText(a);
            return { title: g.n, sub: g.who, text: [g.note ? `Что это делает с вами: ${g.note}.` : '', ...full(own)].filter(Boolean).join('\n') };
        }
        case 'feat': {
            const rec = get(R.feats, a);
            const t = charFeatTexts[a] || anyText(a);
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: 'черта', text: full(t).join('\n') } : undefined;
        }
        case 'opt': {
            const rec = optRec(R, a);
            const t = featureText({ id: a, kind: 'option' });
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: 'умение', text: full(t).join('\n') } : undefined;
        }
        case 'cf': {
            const owner = get(R.classes, a) || get(R.subclasses, a);
            const f = ((owner === null || owner === void 0 ? void 0 : owner.feats) || []).find((x) => x.id === b) || get(R.common, b);
            const t = (get(R.subclasses, a) ? featureText({ id: b, from: a }) : undefined) || featureText({ id: b, cls: (owner === null || owner === void 0 ? void 0 : owner.cls) || a, from: a });
            return t ? { title: (f === null || f === void 0 ? void 0 : f.n) || b, sub: (owner === null || owner === void 0 ? void 0 : owner.n) || 'умение', text: full(t).join('\n') } : undefined;
        }
        case 'rf': {
            const race = get(R.races, a);
            const f = ((race === null || race === void 0 ? void 0 : race.feats) || []).find((x) => x.id === b);
            const t = raceFeatText(a, b) || anyText(b);
            return t ? { title: (f === null || f === void 0 ? void 0 : f.n) || b, sub: (race === null || race === void 0 ? void 0 : race.n) || 'раса', text: full(t).join('\n') } : undefined;
        }
        case 'race': {
            const rec = get(R.races, a);
            const t = raceTexts[a];
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || subRaceName(R, a) || a, sub: 'раса', text: full(t).join('\n') } : undefined;
        }
        case 'bg': {
            const rec = get(R.backgrounds, a);
            const t = backgroundTexts[a];
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: 'предыстория', text: full(t).join('\n') } : undefined;
        }
        case 'cls': {
            const rec = get(R.classes, a);
            const t = classAboutTexts[a];
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: 'класс', text: full(t).join('\n') } : undefined;
        }
        case 'sub': {
            const rec = get(R.subclasses, a);
            const t = (rec && featureText({ id: a, cls: rec.cls })) || anyText(a);
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: ((_a = get(R.classes, rec === null || rec === void 0 ? void 0 : rec.cls)) === null || _a === void 0 ? void 0 : _a.n) || 'подкласс', text: full(t).join('\n') } : undefined;
        }
        case 'item': {
            const rec = get(R.items, a);
            const t = itemText(a);
            return t ? { title: (rec === null || rec === void 0 ? void 0 : rec.n) || a, sub: 'предмет', text: full(t).join('\n') } : undefined;
        }
        case 'act': {
            const v = (((_b = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _b === void 0 ? void 0 : _b.acts) || []).find((x) => x.id === a);
            const t = v ? actText(v) : anyText(a);
            return t ? { title: (v === null || v === void 0 ? void 0 : v.n) || a, sub: 'умение', text: full(t).join('\n') } : undefined;
        }
        case 'lang': {
            const t = langTexts[a];
            const n = (LANGS)[a];
            return t && n ? { title: n, sub: 'язык', text: full(t).join('\n') } : undefined;
        }
        case 'skill': {
            const t = anyText(a);
            const n = (_c = (SKILLS)[a]) === null || _c === void 0 ? void 0 : _c.n;
            return t && n ? { title: n, sub: 'навык', text: full(t).join('\n') } : undefined;
        }
        case 'dmg': {
            const t = damageTexts[a];
            const n = (DAMAGE)[a];
            return t && n ? { title: n, sub: 'вид урона', text: full(t).join('\n') } : undefined;
        }
        case 'own': {
            const f = (((_d = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _d === void 0 ? void 0 : _d.feats) || []).find((x) => x.id === b && x.kind === a) || (((_e = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _e === void 0 ? void 0 : _e.feats) || []).find((x) => x.id === b);
            const t = featureText(f || { id: b, kind: a });
            if (!t)
                return undefined;
            const owner = f && (get(R.subclasses, f.from) || get(R.classes, f.cls || f.from) || get(R.races, String(f.from || '').split('/')[0]));
            return { title: (f === null || f === void 0 ? void 0 : f.n) || b, sub: (owner === null || owner === void 0 ? void 0 : owner.n) || OWN_SUB[a] || 'умение', text: full(t).join('\n') };
        }
        case 'basic': {
            const t = (BASIC_TEXT)[a];
            return t && BASIC_N[a] ? { title: BASIC_N[a], sub: 'общее действие', text: t } : undefined;
        }
        default: return undefined;
    }
}
export const hasDesc = (ctx, ref) => !!ref && !!descOf(ctx, ref);
export function descSheet(ctx, ref, act) {
    const d = descOf(ctx, ref);
    if (!d)
        return;
    ctx.drawer.push({
        title: d.title, sub: d.sub, read: true,
        body: (box) => {
            var _a;
            box.dataset.desc0 = ref;
            act === null || act === void 0 ? void 0 : act(actsOf(box));
            const o = originBox(ctx, d.origin, d.title);
            if (o)
                box.append(o);
            if ((_a = d.facts) === null || _a === void 0 ? void 0 : _a.length) {
                const dl = document.createElement('dl');
                dl.className = 'tk-facts';
                for (const [k, v] of d.facts) {
                    const dt = document.createElement('dt');
                    dt.textContent = k;
                    const dd = document.createElement('dd');
                    dd.textContent = v;
                    dl.append(dt, dd);
                }
                box.append(dl);
            }
            sayMarked(box, d.text, { self: ref });
        },
    });
}
export function descLink(ctx, label, ref, cls = '') {
    if (!ref || !hasDesc(ctx, ref)) {
        const s = document.createElement('b');
        if (cls)
            s.className = cls;
        s.textContent = label;
        return s;
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = ('desc-link ' + cls).trim();
    b.dataset.desc = ref;
    b.textContent = label;
    return b;
}
export function nameNode(label, cls = '', inline = false) {
    const ref = current.get(String(label).trim().toLowerCase());
    if (!ref)
        return document.createTextNode(label);
    const b = document.createElement(inline ? 'span' : 'button');
    if (b instanceof HTMLButtonElement)
        b.type = 'button';
    else {
        b.setAttribute('role', 'button');
        b.tabIndex = 0;
    }
    b.className = ('desc-link ' + cls).trim();
    if (ref.startsWith('cond:'))
        b.dataset.tip = ref.slice(5);
    else
        b.dataset.desc = ref;
    b.textContent = label;
    return b;
}
export const nameTag = (label, cls) => tagEl(label, current.get(String(label).trim().toLowerCase()), cls);
export function buildIndex(rules) {
    const m = new Map();
    const put = (n, ref) => { const k = String(n || '').trim().toLowerCase(); if (k && !m.has(k))
        m.set(k, ref); };
    for (const [id, t] of Object.entries(ruleTips))
        put(t.n, 'rule:' + id);
    for (const [id, n] of Object.entries(CONDITIONS))
        if (conditionTexts[id])
            put((n), 'cond:' + id);
    for (const s of all(rules === null || rules === void 0 ? void 0 : rules.spells))
        if (spellTexts[s.id])
            put(s.n, 'spell:' + s.id);
    for (const b of BASIC_ACTS || [])
        if ((BASIC_TEXT)[b.id])
            put(b.n, 'basic:' + b.id);
    for (const f of all(rules === null || rules === void 0 ? void 0 : rules.feats))
        if (charFeatTexts[f.id] || anyText(f.id))
            put(f.n, 'feat:' + f.id);
    for (const c of all(rules === null || rules === void 0 ? void 0 : rules.classes)) {
        if (classAboutTexts[c.id])
            put(c.n, 'cls:' + c.id);
        for (const f of c.feats || [])
            if (featureText({ id: f.id, cls: c.id }))
                put(f.n, `cf:${c.id}:${f.id}`);
    }
    for (const s of all(rules === null || rules === void 0 ? void 0 : rules.subclasses)) {
        if (featureText({ id: s.id, cls: s.cls }) || anyText(s.id))
            put(s.n, 'sub:' + s.id);
        for (const f of s.feats || [])
            if (featureText({ id: f.id, cls: s.cls, from: s.id }))
                put(f.n, `cf:${s.id}:${f.id}`);
    }
    for (const o of all(rules === null || rules === void 0 ? void 0 : rules.options))
        if (featureText({ id: o.id, kind: 'option' }))
            put(o.n, 'opt:' + o.id);
    for (const [id, g] of Object.entries(GIFTS))
        put((g).n, 'gift:' + id);
    for (const r of all(rules === null || rules === void 0 ? void 0 : rules.races)) {
        if (raceTexts[r.id])
            put(r.n, 'race:' + r.id);
        for (const f of r.feats || [])
            if (raceFeatText(r.id, f.id))
                put(f.n, `rf:${r.id}:${f.id}`);
    }
    for (const [id, n] of Object.entries(LANGS))
        if (langTexts[id])
            put((n), 'lang:' + id);
    for (const [id, x] of Object.entries(SKILLS))
        if (anyText(id))
            put((x).n, 'skill:' + id);
    for (const [id, n] of Object.entries(DAMAGE))
        if (damageTexts[id])
            put((n), 'dmg:' + id);
    for (const b of all(rules === null || rules === void 0 ? void 0 : rules.backgrounds))
        if (backgroundTexts[b.id])
            put(b.n, 'bg:' + b.id);
    for (const it of all(rules === null || rules === void 0 ? void 0 : rules.items))
        if (itemText(it.id))
            put(it.n, 'item:' + it.id);
    return m;
}
const CACHE = new WeakMap();
let current = new Map();
export const descNames = () => current;
export function bindDesc(ctx) {
    let idx = ctx.rules && CACHE.get(ctx.rules);
    if (!idx) {
        idx = buildIndex(ctx.rules);
        if (ctx.rules)
            CACHE.set(ctx.rules, idx);
    }
    const map = idx;
    current = map;
    setDescIndex((name) => map.get(name.trim().toLowerCase()));
    return map;
}
export function actRef(ctx, a) {
    var _a;
    if (a.src === 'other')
        return a.spell ? 'spell:' + a.spell : a.gift ? 'gift:' + a.gift : undefined;
    if (a.src === 'spell')
        return 'spell:' + a.id;
    if (a.src === 'basic')
        return 'basic:' + a.id;
    const v = (((_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.acts) || []).find((x) => x.id === a.id);
    if (v === null || v === void 0 ? void 0 : v.spell)
        return 'spell:' + v.spell;
    return 'act:' + a.id;
}
const OWN_SUB = ({ race: 'раса', bg: 'предыстория', feat: 'черта', option: 'умение', common: 'умение', class: 'умение класса', subclass: 'умение подкласса' });
export function srcRef(ctx, src) {
    var _a, _b, _c;
    if (!(src === null || src === void 0 ? void 0 : src.id))
        return undefined;
    const id = String(src.id);
    const R = (ctx === null || ctx === void 0 ? void 0 : ctx.rules) || {};
    switch (src.kind) {
        case 'item':
        case 'armor': return 'item:' + id;
        case 'spell': return 'spell:' + id;
        case 'cond': return 'cond:' + id;
        case 'act': {
            if (BASIC_N[id])
                return 'basic:' + id;
            if ((((_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.acts) || []).some((x) => x.id === id))
                return 'act:' + id;
            if (get(R.spells, id))
                return 'spell:' + id;
            if ((GIFTS)[id])
                return 'gift:' + id;
            return 'act:' + id;
        }
        case 'over':
        case 'creature': return undefined;
        case 'subclass': {
            const sub = src.cls && ((_c = (_b = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _b === void 0 ? void 0 : _b.subs) === null || _c === void 0 ? void 0 : _c[src.cls]);
            return sub ? `cf:${sub}:${id}` : `own:subclass:${id}`;
        }
        default: return `own:${src.kind}:${id}`;
    }
}
export const srcPlain = (src) => (src === null || src === void 0 ? void 0 : src.kind) === 'over' || (src === null || src === void 0 ? void 0 : src.kind) === 'creature';
export function srcLinks(ctx, srcs) {
    const out = document.createDocumentFragment();
    const seen = new Set();
    for (const s of srcs || []) {
        const n = (s === null || s === void 0 ? void 0 : s.n) || (s === null || s === void 0 ? void 0 : s.id);
        if (!n || seen.has(n))
            continue;
        if (seen.size)
            out.append(', ');
        seen.add(n);
        const link = descLink(ctx, n, srcRef(ctx, s), 'src-link');
        if (!link.dataset.desc) {
            link.classList.add('src-plain');
            link.dataset.kind = s.kind || '';
        }
        out.append(link);
    }
    return out;
}
export function fromLine(ctx, srcs, lead = 'Откуда: ') {
    if (!(srcs === null || srcs === void 0 ? void 0 : srcs.length))
        return null;
    const p = document.createElement('p');
    p.className = 'drawer-text src-of';
    p.append(lead, srcLinks(ctx, srcs), '.');
    return p;
}
export const onName = (e) => !!(e && e.target instanceof Element && e.target.closest('[data-desc], [data-tip]'));
export function originBox(ctx, o, self, kind = false) {
    return originNode(o, self, (n, r) => descLink(ctx, n, r, 'origin-link'), { kind });
}
export function actOrigin(ctx, a, self) {
    return originOfSrc(ctx, a === null || a === void 0 ? void 0 : a.src, self !== null && self !== void 0 ? self : a === null || a === void 0 ? void 0 : a.n);
}
