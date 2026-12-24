// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/origin.js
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
    if (!src || !id)
        return undefined;
    if (typeof src.get === 'function')
        return src.get(id);
    return all(src).find((x) => x.id === id);
}
export function clsOf(n) {
    const w = String(n || '').toLowerCase();
    if (!w)
        return '';
    return /[йь]$/.test(w) ? w.slice(0, -1) + 'я' : w + 'а';
}
const IDX = new WeakMap();
function index(R) {
    let x = R && IDX.get(R);
    if (x)
        return x;
    const choice = new Map();
    const opt = new Map();
    const grp = new Map();
    const push = (m, k, d) => { const l = m.get(k) || []; l.push(d); m.set(k, l); };
    const deep = (f, host) => {
        var _a, _b;
        for (const c of (f === null || f === void 0 ? void 0 : f.choose) || []) {
            if (!(c === null || c === void 0 ? void 0 : c.id))
                continue;
            const d = { c, f, host };
            if (!choice.has(c.id))
                choice.set(c.id, d);
            if ((_a = c.from) === null || _a === void 0 ? void 0 : _a.grp)
                push(grp, c.from.grp, d);
            for (const o of ((_b = c.from) === null || _b === void 0 ? void 0 : _b.opts) || []) {
                if (!(o === null || o === void 0 ? void 0 : o.id))
                    continue;
                push(opt, o.id, d);
                deep(o, { kind: 'inline', id: o.id, cls: host.cls });
            }
        }
    };
    for (const c of all(R === null || R === void 0 ? void 0 : R.classes))
        for (const f of c.feats || [])
            deep(f, { kind: 'class', id: c.id, cls: c.id });
    for (const s of all(R === null || R === void 0 ? void 0 : R.subclasses))
        for (const f of s.feats || [])
            deep(f, { kind: 'subclass', id: s.id, cls: s.cls });
    for (const r of all(R === null || R === void 0 ? void 0 : R.races)) {
        deep(r, { kind: 'race', id: r.id });
        for (const f of r.feats || [])
            deep(f, { kind: 'race', id: r.id });
        for (const s of r.subs || []) {
            deep(s, { kind: 'sub', id: `${r.id}/${s.id}`, race: r.id });
            for (const f of s.feats || [])
                deep(f, { kind: 'sub', id: `${r.id}/${s.id}`, race: r.id });
        }
    }
    for (const b of all(R === null || R === void 0 ? void 0 : R.backgrounds)) {
        deep(b, { kind: 'bg', id: b.id });
        for (const f of b.feats || [])
            deep(f, { kind: 'bg', id: b.id });
    }
    for (const f of all(R === null || R === void 0 ? void 0 : R.feats))
        deep(f, { kind: 'feat', id: f.id });
    for (const o of all(R === null || R === void 0 ? void 0 : R.options))
        deep(o, { kind: 'option', id: o.id });
    for (const f of all(R === null || R === void 0 ? void 0 : R.common))
        deep(f, { kind: 'common', id: f.id });
    x = { choice, opt, grp };
    if (R)
        IDX.set(R, x);
    return x;
}
export function optRec(R, id) {
    var _a, _b;
    return get(R === null || R === void 0 ? void 0 : R.options, id) || ((_b = (_a = index(R).opt.get(id)) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.c.from.opts.find((o) => o.id === id));
}
export function subRaceName(R, id) {
    var _a, _b;
    const [r, s] = String(id).split('/');
    return (_b = (((_a = get(R === null || R === void 0 ? void 0 : R.races, r)) === null || _a === void 0 ? void 0 : _a.subs) || []).find((x) => x.id === s)) === null || _b === void 0 ? void 0 : _b.n;
}
export function raceOf(R, build) {
    const race = get(R === null || R === void 0 ? void 0 : R.races, build === null || build === void 0 ? void 0 : build.race);
    if (!race)
        return null;
    const sub = build.sub ? subRaceName(R, `${race.id}/${build.sub}`) : undefined;
    return { n: (sub || race.n).replace(/\s*\([^)]*\)$/, ''), ref: `race:${race.id}${sub ? '/' + build.sub : ''}` };
}
function lvlIn(src, id) {
    let best = 0;
    for (const [k, ids] of Object.entries((src === null || src === void 0 ? void 0 : src.levels) || {}))
        if ((ids || []).includes(id) && (!best || Number(k) < best))
            best = Number(k);
    return best;
}
function hostSteps(R, host, depth = 0) {
    switch (host.kind) {
        case 'class':
        case 'common': {
            const c = get(R === null || R === void 0 ? void 0 : R.classes, host.cls || host.id);
            return c ? [{ n: c.n, ref: 'cls:' + c.id }] : [];
        }
        case 'subclass': {
            const s = get(R === null || R === void 0 ? void 0 : R.subclasses, host.id);
            const c = get(R === null || R === void 0 ? void 0 : R.classes, (s === null || s === void 0 ? void 0 : s.cls) || host.cls);
            return [...(c ? [{ n: c.n, ref: 'cls:' + c.id }] : []), ...(s ? [{ n: s.n, ref: 'sub:' + s.id }] : [])];
        }
        case 'race':
        case 'sub': {
            const [r] = String(host.id).split('/');
            const race = get(R === null || R === void 0 ? void 0 : R.races, r);
            const out = race ? [{ n: race.n, ref: 'race:' + race.id }] : [];
            const sn = host.id.includes('/') ? subRaceName(R, host.id) : undefined;
            if (sn)
                out.push({ n: sn, ref: 'race:' + host.id });
            return out;
        }
        case 'bg': {
            const b = get(R === null || R === void 0 ? void 0 : R.backgrounds, host.id);
            return b ? [{ n: b.n, ref: 'bg:' + b.id }] : [];
        }
        case 'feat': {
            const f = get(R === null || R === void 0 ? void 0 : R.feats, host.id);
            return f ? [{ n: f.n, ref: 'feat:' + f.id }] : [];
        }
        case 'option':
        case 'inline': {
            const o = optRec(R, host.id);
            if (!o)
                return [];
            const up = depth < 4 ? optParent(R, host.id) : undefined;
            return [...(up ? declSteps(R, up, depth + 1) : []), { n: o.n, ref: 'opt:' + o.id }];
        }
        default: return [];
    }
}
function optParent(R, id) {
    const l = index(R).opt.get(id) || [];
    return l.length === 1 ? l[0] : undefined;
}
function declSteps(R, d, depth = 0) {
    const out = hostSteps(R, d.host, depth);
    const f = d.f;
    if (d.host.kind === 'class' || d.host.kind === 'subclass')
        out.push({ n: f.n || d.c.n, ref: `cf:${d.host.id}:${f.id}` });
    else if (d.host.kind === 'common')
        out.push({ n: f.n || d.c.n, ref: d.host.cls ? `cf:${d.host.cls}:${f.id}` : undefined });
    else if (d.host.kind === 'race' || d.host.kind === 'sub' || d.host.kind === 'bg') {
        const [r, sb] = String(d.host.id).split('/');
        const self = d.host.kind === 'bg' ? get(R === null || R === void 0 ? void 0 : R.backgrounds, r) : get(R === null || R === void 0 ? void 0 : R.races, r);
        const subRec = sb ? ((self === null || self === void 0 ? void 0 : self.subs) || []).find((x) => x.id === sb) : undefined;
        if (f && f !== self && f !== subRec && f.id && f.n)
            out.push({ n: f.n, ref: d.host.kind === 'bg' ? `own:bg:${f.id}` : `rf:${r}:${f.id}` });
    }
    return out;
}
const CHOICE_KIND = (h) => ({
    class: 'Выбор внутри умения класса', common: 'Выбор внутри умения класса', subclass: 'Выбор внутри подкласса',
    race: 'Выбор расы', sub: 'Выбор разновидности расы', bg: 'Выбор предыстории', feat: 'Выбор внутри черты',
    option: 'Выбор внутри другого выбора', inline: 'Выбор внутри другого выбора',
}[h.kind] || 'Вариант на выбор');
export function originOfFeat(ctx, f) {
    var _a, _b, _c, _d;
    const R = (ctx === null || ctx === void 0 ? void 0 : ctx.rules) || {};
    const cls = get(R.classes, f.cls || f.by);
    const lv = f.k && cls ? `${f.k} уровне ${clsOf(cls.n)}` : '';
    switch (f.kind) {
        case 'class':
        case 'common':
            return { kind: 'Умение класса', chain: hostSteps(R, { kind: 'class', id: f.cls, cls: f.cls }), when: lv ? `Получено на ${lv}.` : undefined };
        case 'subclass': {
            const sub = (_b = (_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.subs) === null || _b === void 0 ? void 0 : _b[f.cls];
            const s = sub ? get(R.subclasses, sub) : all(R.subclasses).find((x) => x.cls === f.cls && (x.feats || []).some((y) => y.id === f.id));
            const at = (_c = cls === null || cls === void 0 ? void 0 : cls.sub) === null || _c === void 0 ? void 0 : _c.at;
            return {
                kind: 'Умение подкласса',
                chain: hostSteps(R, { kind: 'subclass', id: (s === null || s === void 0 ? void 0 : s.id) || '', cls: f.cls }),
                when: lv ? (at && f.k === at ? `Получено на ${lv} вместе с выбором подкласса.` : `Получено на ${lv}${at ? ` (подкласс выбран на ${at} уровне)` : ''}.`) : undefined,
            };
        }
        case 'option': {
            const d = f.ch ? index(R).choice.get(f.ch) : undefined;
            const host = d === null || d === void 0 ? void 0 : d.host;
            const chain = d ? declSteps(R, d) : [];
            return {
                kind: host ? CHOICE_KIND(host) : 'Вариант на выбор',
                chain,
                when: lv ? `Выбрано на ${lv}.` : host && (host.kind === 'race' || host.kind === 'sub' || host.kind === 'bg') ? 'Выбрано при создании героя.' : undefined,
            };
        }
        case 'feat': {
            const d = f.ch ? index(R).choice.get(f.ch) : undefined;
            const by = get(R.classes, f.by);
            if (d && by) {
                const asi = d.host.kind === 'common' && ((_d = d.f) === null || _d === void 0 ? void 0 : _d.id) === 'asi';
                return {
                    kind: 'Черта',
                    chain: declSteps(R, { ...d, host: { ...d.host, cls: by.id } }),
                    when: `Выбрана на ${f.k} уровне ${clsOf(by.n)}${asi ? ' вместо увеличения характеристик' : ''}.`,
                };
            }
            if (d)
                return { kind: 'Черта', chain: declSteps(R, d), when: 'Выбрана при создании героя.' };
            return { kind: 'Черта', chain: [], when: 'Подарок мастера: дана сверх обычных правил.' };
        }
        case 'race': {
            const sub = String(f.from || '').includes('/');
            return { kind: sub ? 'Черта разновидности расы' : 'Черта расы', chain: hostSteps(R, { kind: sub ? 'sub' : 'race', id: String(f.from || '') }), when: 'Есть с создания героя.' };
        }
        case 'bg':
            return { kind: 'Умение предыстории', chain: hostSteps(R, { kind: 'bg', id: f.from }), when: 'Есть с создания героя.' };
        default:
            return { kind: 'Умение', chain: [] };
    }
}
export function heroFeat(ctx, kind, id, cls) {
    var _a;
    const l = ((_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.feats) || [];
    return l.find((x) => x.id === id && (!kind || x.kind === kind) && (!cls || x.cls === cls || x.from === cls))
        || l.find((x) => x.id === id && (!kind || x.kind === kind));
}
export function originOfRef(ctx, ref) {
    var _a, _b, _c, _d, _e;
    const [k, a = '', b = ''] = String(ref).split(':');
    const R = (ctx === null || ctx === void 0 ? void 0 : ctx.rules) || {};
    switch (k) {
        case 'cf': {
            const sub = get(R.subclasses, a);
            const cls = sub ? get(R.classes, sub.cls) : get(R.classes, a);
            const mine = heroFeat(ctx, sub ? 'subclass' : '', b, cls === null || cls === void 0 ? void 0 : cls.id);
            if (mine && (mine.kind === 'class' || mine.kind === 'common' || (mine.kind === 'subclass' && (!sub || ((_b = (_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.subs) === null || _b === void 0 ? void 0 : _b[cls === null || cls === void 0 ? void 0 : cls.id]) === sub.id))))
                return originOfFeat(ctx, mine);
            const k0 = lvlIn(sub || cls, b);
            return {
                kind: sub ? 'Умение подкласса' : 'Умение класса',
                chain: sub ? hostSteps(R, { kind: 'subclass', id: sub.id, cls: sub.cls }) : hostSteps(R, { kind: 'class', id: a, cls: a }),
                when: k0 && cls ? `Даётся на ${k0} уровне ${clsOf(cls.n)}.` : undefined,
            };
        }
        case 'opt': {
            const mine = heroFeat(ctx, 'option', a);
            if (mine)
                return originOfFeat(ctx, mine);
            const I = index(R);
            const g = get(R.options, a);
            const ds = g ? (I.grp.get(g.grp) || []) : (I.opt.get(a) || []);
            if (ds.length === 1) {
                const d = ds[0];
                const src = d.host.kind === 'subclass' ? get(R.subclasses, d.host.id) : d.host.kind === 'class' ? get(R.classes, d.host.id) : null;
                const k0 = src ? lvlIn(src, d.f.id) : 0;
                const c = get(R.classes, d.host.cls || '');
                return { kind: CHOICE_KIND(d.host), chain: declSteps(R, d), when: k0 && c ? `Выбирают на ${k0} уровне ${clsOf(c.n)}.` : undefined };
            }
            if (ds.length > 1) {
                const names = [...new Set(ds.map((d) => hostSteps(R, d.host).map((s) => s.n)[0]).filter(Boolean))];
                return { kind: 'Вариант на выбор', chain: [], when: names.length ? `Выбирают: ${names.join(', ')}.` : undefined };
            }
            return { kind: 'Вариант на выбор', chain: [] };
        }
        case 'feat': {
            const mine = heroFeat(ctx, 'feat', a);
            if (mine)
                return originOfFeat(ctx, mine);
            return { kind: 'Черта', chain: [], when: 'Берут вместо увеличения характеристик на уровнях, где класс его даёт, или по особенности расы.' };
        }
        case 'rf': {
            const mine = heroFeat(ctx, 'race', b);
            if (mine)
                return originOfFeat(ctx, mine);
            return { kind: 'Черта расы', chain: hostSteps(R, { kind: 'race', id: a }), when: 'Есть у героя этой расы с создания.' };
        }
        case 'own': {
            const mine = heroFeat(ctx, a, b) || heroFeat(ctx, '', b);
            if (mine)
                return originOfFeat(ctx, mine);
            if (a === 'option')
                return originOfRef(ctx, 'opt:' + b);
            if (a === 'feat')
                return originOfRef(ctx, 'feat:' + b);
            return undefined;
        }
        case 'sub': {
            const s = get(R.subclasses, a);
            const c = get(R.classes, s === null || s === void 0 ? void 0 : s.cls);
            const mine = c && ((_d = (_c = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _c === void 0 ? void 0 : _c.subs) === null || _d === void 0 ? void 0 : _d[c.id]) === a;
            return { kind: 'Подкласс', chain: c ? [{ n: c.n, ref: 'cls:' + c.id }] : [], when: (c === null || c === void 0 ? void 0 : c.sub) ? `${mine ? 'Выбран' : 'Выбирают'} на ${c.sub.at} уровне ${clsOf(c.n)} (${c.sub.n.toLowerCase()}).` : undefined };
        }
        case 'race':
            if (a.includes('/'))
                return { kind: 'Разновидность расы', chain: hostSteps(R, { kind: 'race', id: a.split('/')[0] }), when: 'Выбирают при создании героя.' };
            return { kind: 'Раса', chain: [], when: 'Выбирают при создании героя.' };
        case 'act': {
            const v = (((_e = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _e === void 0 ? void 0 : _e.acts) || []).find((x) => x.id === a);
            return v ? originOfSrc(ctx, v.src, v.n) : undefined;
        }
        case 'cls': return { kind: 'Класс', chain: [] };
        case 'bg': return { kind: 'Предыстория', chain: [], when: 'Выбирают при создании героя.' };
        default: return undefined;
    }
}
export function originOfSrc(ctx, src, self) {
    var _a, _b;
    if (!(src === null || src === void 0 ? void 0 : src.id))
        return undefined;
    const R = (ctx === null || ctx === void 0 ? void 0 : ctx.rules) || {};
    const tail = (o, st) => (o && st.n && st.n !== self ? { ...o, chain: [...o.chain, st] } : o);
    switch (src.kind) {
        case 'item':
        case 'armor': {
            const it = get(R.items, src.id);
            return { kind: 'Действие предмета', chain: it ? [{ n: it.n, ref: 'item:' + it.id }] : [] };
        }
        case 'spell': {
            const sp = get(R.spells, src.id);
            return { kind: 'Действие заклинания', chain: sp ? [{ n: sp.n, ref: 'spell:' + sp.id }] : [] };
        }
        case 'class':
        case 'common':
        case 'subclass':
        case 'option':
        case 'feat':
        case 'race':
        case 'bg': {
            const f = heroFeat(ctx, src.kind, src.id, src.cls);
            const o = f ? originOfFeat(ctx, f) : undefined;
            if (!o)
                return undefined;
            const ref = f.kind === 'class' || f.kind === 'common' ? `cf:${f.cls}:${f.id}`
                : f.kind === 'subclass' ? `cf:${((_b = (_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.subs) === null || _b === void 0 ? void 0 : _b[f.cls]) || ''}:${f.id}`
                    : f.kind === 'option' ? 'opt:' + f.id : f.kind === 'feat' ? 'feat:' + f.id
                        : f.kind === 'race' ? `rf:${String(f.from).split('/')[0]}:${f.id}` : `own:${f.kind}:${f.id}`;
            return tail(o, { n: f.n, ref });
        }
        default: return undefined;
    }
}
export function tidyChain(chain, self) {
    const out = [];
    for (const st of chain) {
        if (out.length && out[out.length - 1].n === st.n)
            out[out.length - 1] = st;
        else
            out.push(st);
    }
    while (out.length && out[out.length - 1].n === self)
        out.pop();
    return out;
}
export function originNode(o, self, link, opt = {}) {
    if (!o)
        return null;
    const box = document.createElement('div');
    box.className = 'desc-origin';
    if (opt.kind) {
        const k = document.createElement('p');
        k.className = 'desc-origin-kind';
        k.textContent = o.kind;
        box.append(k);
    }
    const chain = tidyChain(o.chain, self);
    if (chain.length) {
        const p = document.createElement('p');
        p.className = 'desc-origin-chain';
        for (const st of chain) {
            p.append(link(st.n, st.ref), ' → ');
        }
        const me = document.createElement('span');
        me.className = 'desc-origin-self';
        me.textContent = self;
        p.append(me);
        box.append(p);
    }
    if (o.when) {
        const w = document.createElement('p');
        w.className = 'desc-origin-when';
        w.textContent = o.when;
        box.append(w);
    }
    return box.childNodes.length ? box : null;
}
