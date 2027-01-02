// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/texts.js
import { eachFeature, rowsOf } from '../format/check.js';
import { featText, surgeTexts, surgeResults } from '../../texts/ru/features/index.js';
import { conditionTexts, condGist } from '../../texts/ru/features/conditions.js';
import { raceTexts, raceFeatText } from '../../texts/ru/races/index.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { SPELL_GIST } from '../../texts/ru/spells/gist.js';
import { itemText } from '../../texts/ru/items/index.js';
import { classAboutTexts } from '../../texts/ru/words.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { featureText, actText, actLine, pickText, anyText } from '../../texts/ru/describe.js';
function ownTexts(b) {
    const own = new Map();
    const put = (k, t) => { if (t && !own.has(k))
        own.set(k, t); };
    for (const [kind, list] of Object.entries({ cls: b.classes, sub: b.subclasses, race: b.races, bg: b.backgrounds, feat: b.feats, opt: b.options, spell: b.spells, item: b.items, cond: b.conditions })) {
        for (const r of list || []) {
            put(`${kind}:${r.id}`, r.text);
            for (const s of r.subs || [])
                put(`race:${r.id}/${s.id}`, s.text);
        }
    }
    eachFeature(b, (f, owner) => {
        var _a;
        if (owner.kind === 'creature')
            return;
        const top = String(owner.id).split('/')[0];
        const acts = (list) => { var _a; for (const a of list || []) {
            put(`act:${a.id}`, a.text || f.text);
            acts((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts);
        } };
        acts(f.acts);
        for (const x of rowsOf(f.table))
            put(`row:${x.id}`, x.text);
        if (['class', 'subclass', 'race', 'bg'].includes(owner.kind)) {
            put(`cf:${top}:${f.id}`, f.text);
            put(`f:${f.id}`, f.text);
        }
        for (const c of f.choose || [])
            for (const o of ((_a = c.from) === null || _a === void 0 ? void 0 : _a.opts) || [])
                put(`ch:${c.id}/${o.id}`, o.text);
    });
    for (const [k, t] of Object.entries(b.words || {}))
        put(`rule:${k}`, t);
    return own;
}
function wordsWith(own) {
    const of = (k) => own.get(k);
    const some = (id) => (id && own.size ? ['opt', 'feat', 'bg', 'f', 'cls', 'sub', 'race', 'spell', 'item', 'cond'].map((k) => of(`${k}:${id}`)).find(Boolean) : undefined);
    const top = (x) => String(x || '').split('/')[0];
    const ownFeature = (f) => {
        if (!own.size)
            return undefined;
        if (f.ch && of(`ch:${f.ch}/${f.id}`))
            return of(`ch:${f.ch}/${f.id}`);
        switch (f.kind) {
            case 'feat': return of(`feat:${f.id}`);
            case 'bg': return of(`cf:${f.from}:${f.id}`) || of(`bg:${f.id}`);
            case 'option': return of(`opt:${f.id}`);
            case 'race': return of(`cf:${top(f.from)}:${f.id}`);
            case 'common': return undefined;
            default: return of(`cf:${f.from}:${f.id}`) || of(`cf:${f.cls}:${f.id}`) || of(`sub:${f.id}`) || (f.from || f.cls ? undefined : some(f.id));
        }
    };
    return {
        spell: (id) => of(`spell:${id}`) || (spellTexts)[id],
        spellGist: (rec) => (rec.text ? rec.text.g : (SPELL_GIST)[rec.id]),
        cond: (id) => of(`cond:${id}`) || (conditionTexts)[id],
        condGist: (id) => { var _a; return ((_a = of(`cond:${id}`)) === null || _a === void 0 ? void 0 : _a.g) || condGist[id] || ''; },
        feat: (id) => of(`feat:${id}`) || (charFeatTexts)[id],
        item: (id) => (of(`item:${id}`) || itemText(id)),
        race: (id) => of(`race:${id}`) || (raceTexts)[id],
        raceFeat: (race, id) => of(`cf:${race}:${id}`) || (raceFeatText(race, id)),
        bg: (id) => of(`bg:${id}`) || (backgroundTexts)[id],
        bgFeat: (bg, id) => of(`cf:${bg}:${id}`) || (backgroundTexts)[id],
        cls: (id) => of(`cls:${id}`) || (classAboutTexts)[id],
        sub: (id, cls) => of(`sub:${id}`) || (featText(id, cls)),
        subFeat: (sub, id) => of(`cf:${sub}:${id}`) || (featText(id, sub)),
        opt: (id) => of(`opt:${id}`) || featureText({ id, kind: 'option' }),
        rule: (id) => { const t = (ruleTips)[id], x = of(`rule:${id}`); return t && x ? { ...t, ...x, f: x.f || x.s } : t; },
        feature: (f) => ownFeature(f) || featureText(f),
        act: (a) => { var _a; return (own.size ? of(`act:${a.id}`) || (a.spell && of(`spell:${a.spell}`)) || (((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) && ({ spell: of(`spell:${a.src.id}`), item: of(`item:${a.src.id}`), feat: of(`feat:${a.src.id}`) })[(a.src.kind)]) : undefined) || actText(a); },
        row: (id) => {
            const x = (of(`row:${id}`)), t = (surgeTexts)[id];
            return { f: (x === null || x === void 0 ? void 0 : x.f) || (t === null || t === void 0 ? void 0 : t.f) || '', r: ((x === null || x === void 0 ? void 0 : x.r) || surgeResults[id]) };
        },
        actLine(a, note, acts) { return actLine(a, note, acts, this.act); },
        pick: (ch, o, from) => ((from === null || from === void 0 ? void 0 : from.langs) || (from === null || from === void 0 ? void 0 : from.skills) ? undefined : of(`ch:${ch}/${o.id}`) || (o.lvl !== undefined ? of(`spell:${o.id}`) : some(o.id))) || pickText(ch, o, from),
        any: (id) => some(id) || anyText(id),
        rules: () => Object.entries(ruleTips).map(([id, t]) => ({ id, n: t.n })),
    };
}
export const itemWords = (rec) => rec.text || itemText(rec.id);
const PLAIN = wordsWith(new Map());
const CACHE = new WeakMap();
export function textsOf(rules) {
    const b = rules === null || rules === void 0 ? void 0 : rules.bundle;
    if (!b)
        return PLAIN;
    let t = CACHE.get(b);
    if (!t) {
        const own = ownTexts(b);
        CACHE.set(b, (t = own.size ? wordsWith(own) : PLAIN));
    }
    return t;
}
