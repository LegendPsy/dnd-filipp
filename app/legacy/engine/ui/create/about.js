// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/about.js
import * as D from '../../format/dict.js';
import { equipName } from '../../create/equip.js';
import { costWords } from '../words.js';
import { recGist } from '../item-gist.js';
import { PROPS } from '../tabs/bag.js';
import { textsOf } from '../texts.js';
import { raceLooks, campHints, classHints, subHints, optHints } from '../../../texts/ru/create.js';
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function kitWords(g, rules) {
    const one = (e) => (e.or ? e.or.map((alt) => alt.map((x) => equipName(x, rules)).join(' и ')).join(' или ') : equipName(e, rules));
    const list = ((g === null || g === void 0 ? void 0 : g.equip) || []).flatMap((e) => (Array.isArray(e) ? e.map(one) : [one(e)]));
    return `${[...list, costWords(g === null || g === void 0 ? void 0 : g.gold)].filter(Boolean).join('; ')}.`;
}
function altAbout(rules, W, o) {
    var _a, _b;
    const list = (o.items || []).map((e) => {
        const rec = e.id ? rules.items.get(e.id) : null;
        const t = rec ? W.item(e.id) : null;
        return { n: equipName(e, rules), s: rec ? factWords(rec) : e.any ? 'какое именно, спросим следующим шагом' : '', t };
    });
    if (list.length === 1) {
        const [x] = list;
        return { s: [x.s && `${cap(x.s)}.`, (_a = x.t) === null || _a === void 0 ? void 0 : _a.s].filter(Boolean).join(' '), f: ((_b = x.t) === null || _b === void 0 ? void 0 : _b.f) && [x.s && `${cap(x.s)}.`, x.t.f].filter(Boolean).join('\n') };
    }
    const parts = list.map((x) => { var _a; return ({ n: x.n, s: [x.s && `${cap(x.s)}.`, (_a = x.t) === null || _a === void 0 ? void 0 : _a.s].filter(Boolean).join(' ') }); }).filter((x) => x.s);
    return { s: list.filter((x) => x.s).map((x) => `${cap(x.n)}: ${x.s}.`).join(' '), ...(parts.length ? { parts } : {}) };
}
function factWords(rec) {
    const w = rec.weapon;
    if (!w)
        return recGist(rec);
    return [recGist(rec), w.vers ? `двумя руками ${String(w.vers).replace(/d/g, 'к')}` : '', w.rng ? `дальность ${w.rng[0]} / ${w.rng[1]} футов` : '',
        ...(w.props || []).filter((p) => p !== 'versatile').map((p) => PROPS[p] || '')].filter(Boolean).join(', ');
}
function raceParts(W, r, top) {
    return ((r === null || r === void 0 ? void 0 : r.feats) || []).map((f) => ({ n: f.n, ...(W.raceFeat(top, f.id) || {}) }));
}
export function aboutOf(rules, d, q, o) {
    var _a, _b, _c, _d, _e;
    const W = textsOf(rules);
    if (q.kind === 'class') {
        const cls = rules.classes.get(o.id);
        const feats = (((_a = cls.levels) === null || _a === void 0 ? void 0 : _a[1]) || []).map((id) => cls.feats.find((f) => f.id === id)).filter(Boolean);
        const saves = cls.saves.map((a) => D.ABILITY_NAMES[(a)]).join(' и ');
        const t = W.cls(o.id);
        return {
            s: (t === null || t === void 0 ? void 0 : t.s) || `Кость хитов к${cls.hd}, спасброски ${saves}.`, f: t === null || t === void 0 ? void 0 : t.f, book: cls.book, page: cls.page,
            parts: feats.map((f) => ({ n: f.n, ...(W.feature({ id: f.id, kind: 'class', cls: o.id }) || {}) })),
        };
    }
    if (q.kind === 'sub') {
        const s = rules.subclasses.get(o.id);
        const t = W.sub(o.id, s === null || s === void 0 ? void 0 : s.cls) || {};
        const feats = ((s === null || s === void 0 ? void 0 : s.feats) || []).filter((f) => !f.lvl || f.lvl === 1);
        return { ...t, book: s === null || s === void 0 ? void 0 : s.book, page: s === null || s === void 0 ? void 0 : s.page, parts: feats.map((f) => ({ n: f.n, ...(W.subFeat(o.id, f.id) || {}) })) };
    }
    if (q.kind === 'race') {
        const r = rules.races.get(o.id);
        const t = W.race(o.id) || {};
        return { ...t, book: r === null || r === void 0 ? void 0 : r.book, page: r === null || r === void 0 ? void 0 : r.page, parts: raceParts(W, r, o.id) };
    }
    if (q.kind === 'race-sub') {
        const r = rules.races.get(d.race);
        const s = (_b = r === null || r === void 0 ? void 0 : r.subs) === null || _b === void 0 ? void 0 : _b.find((x) => x.id === o.id);
        const t = W.race(`${d.race}/${o.id}`) || {};
        return { ...t, book: (s === null || s === void 0 ? void 0 : s.book) || (r === null || r === void 0 ? void 0 : r.book), page: s === null || s === void 0 ? void 0 : s.page, parts: raceParts(W, s, d.race) };
    }
    if (q.kind === 'bg') {
        const g = rules.backgrounds.get(o.id);
        if (q.id === 'gear:kit')
            return { book: g === null || g === void 0 ? void 0 : g.book, page: g === null || g === void 0 ? void 0 : g.page, s: kitWords(g, rules) };
        const t = W.bg(o.id) || {};
        const parts = [];
        if ((_c = g === null || g === void 0 ? void 0 : g.skills) === null || _c === void 0 ? void 0 : _c.length)
            parts.push({ n: 'Навыки', s: g.skills.map((k) => { var _a; return ((_a = D.SKILLS[(k)]) === null || _a === void 0 ? void 0 : _a.n) || k; }).join(', ') });
        for (const f of (g === null || g === void 0 ? void 0 : g.feats) || [])
            parts.push({ n: f.n, ...(W.bgFeat(o.id, f.id) || {}) });
        return { ...t, book: g === null || g === void 0 ? void 0 : g.book, page: g === null || g === void 0 ? void 0 : g.page, parts };
    }
    if (q.kind === 'pick') {
        const sp = rules.spells.get(o.id);
        if (sp && (q).options.some((x) => x.lvl !== undefined)) {
            const t = W.spell(o.id);
            return { s: t === null || t === void 0 ? void 0 : t.s, f: t === null || t === void 0 ? void 0 : t.f, book: sp.book, page: sp.page };
        }
        const ft = rules.feats.get(o.id);
        if (ft) {
            const t = W.feat(o.id);
            return { book: ft.book, page: ft.page, s: t === null || t === void 0 ? void 0 : t.s, f: [t === null || t === void 0 ? void 0 : t.f, ft.pre ? 'Есть требование: проверяется вместе с классом.' : ''].filter(Boolean).join('\n') || undefined };
        }
        const own = W.pick(q.id, o, q.from);
        return own ? { s: own.s, f: own.f } : {};
    }
    if (q.kind === 'gear-any') {
        const t = W.item(o.id);
        return t ? { s: t.s, f: t.f } : {};
    }
    if (q.kind === 'gear-or')
        return altAbout(rules, W, o);
    if (q.kind === 'gen')
        return { s: o.why };
    if (q.kind === 'gear-mode')
        return { s: o.id === 'gold' ? 'Кубики скажут, сколько у вас монет, и всё нужное вы купите сами.' : 'Оружие, доспех и вещи из прошлого героя, как в книге. Дальше останется выбрать между похожими.' };
    if (q.kind === 'camp')
        return { s: (_e = (_d = rules.campaigns) === null || _d === void 0 ? void 0 : _d.get(o.id)) === null || _e === void 0 ? void 0 : _e.about };
    return {};
}
const abN = (a) => D.ABILITY_NAMES[(a)];
const skillN = (k) => D.SKILLS[(k)];
function asiWords(r) {
    var _a;
    const own = Object.entries((r === null || r === void 0 ? void 0 : r.asi) || {}).filter(([, n]) => n);
    if (own.length === 6)
        return 'все характеристики +1';
    const free = (_a = ((r === null || r === void 0 ? void 0 : r.feats) || []).find((f) => f.asi)) === null || _a === void 0 ? void 0 : _a.asi;
    const pick = !free ? '' : free.flex ? '+2 и +1 на выбор' : free.n > 1 ? '+1 к двум' : '+1 на выбор';
    return [((r === null || r === void 0 ? void 0 : r.choose) || []).some((x) => { var _a; return (_a = x.from) === null || _a === void 0 ? void 0 : _a.feats; }) ? 'черта' : '', ...own.sort((a, b) => Number(b[1]) - Number(a[1])).map(([a, n]) => `${abN(a)} +${n}`), pick].filter(Boolean).join(' · ');
}
function tailWords(n, s = '') {
    const m = /^([^:]{2,40}): (.+)$/.exec(s);
    const low = (w) => w.toLowerCase().replace(/ё/g, 'е');
    const t = (m && low(m[1]).startsWith(low(n).slice(0, 5)) ? m[2] : s).replace(/\.$/, '');
    return t.length <= 42 && !t.includes('. ') && !low(t).includes(low(n)) ? t.charAt(0).toLowerCase() + t.slice(1) : '';
}
export function gistOf(rules, d, q, o) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!o.ok && o.why)
        return o.why;
    switch (q.kind) {
        case 'camp': {
            const own = (_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.get(o.id);
            return campHints[o.id] || ((own === null || own === void 0 ? void 0 : own.world) ? (_b = rules.campaigns.get(own.world)) === null || _b === void 0 ? void 0 : _b.n : '') || 'для любого мира';
        }
        case 'class': return classHints[o.id] || '';
        case 'sub': return subHints[o.id] || '';
        case 'race': return lookOf(o.id)[1] || asiWords(rules.races.get(o.id)) || 'прибавка от разновидности';
        case 'race-sub': return asiWords((_d = (_c = rules.races.get(d.race)) === null || _c === void 0 ? void 0 : _c.subs) === null || _d === void 0 ? void 0 : _d.find((x) => x.id === o.id));
        case 'bg': {
            const g = rules.backgrounds.get(o.id);
            if (q.id === 'gear:kit')
                return costWords(g === null || g === void 0 ? void 0 : g.gold) || 'без денег';
            return ((g === null || g === void 0 ? void 0 : g.skills) || []).map((k) => { var _a; return ((_a = skillN(k)) === null || _a === void 0 ? void 0 : _a.n) || k; }).join(' · ') || 'навыки на выбор';
        }
        case 'gen': return optHints[`gen:${o.id}`] || '';
        case 'gear-mode': return o.id === 'gold' ? (((_e = o.n.match(/\((.+)\)/)) === null || _e === void 0 ? void 0 : _e[1]) || '').replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ') + ' золотых' : 'вещи уже собраны';
        default: break;
    }
    const ft = q.kind === 'pick' ? rules.feats.get(o.id) : null;
    if (ft === null || ft === void 0 ? void 0 : ft.text)
        return ft.text.g || '';
    const own = q.kind === 'pick' && ((_g = (_f = rules.options.get(o.id)) === null || _f === void 0 ? void 0 : _f.text) === null || _g === void 0 ? void 0 : _g.g);
    if (own)
        return own;
    if (optHints[o.id])
        return optHints[o.id];
    if (q.kind === 'pick' && q.options.every((x) => skillN(x.id)))
        return abN(skillN(o.id).ab).toLowerCase();
    if (q.kind === 'pick' && !rules.feats.get(o.id))
        return tailWords(o.n, aboutOf(rules, d, q, o).s);
    return '';
}
export const lookOf = (id) => raceLooks[id] || raceLooks[id.replace(/-2022$/, '')] || [id.includes('-mark-') ? 'mark' : 'rare', '', ''];
export const raceFacts = (r) => asiWords(r) || 'Прибавка зависит от разновидности';
