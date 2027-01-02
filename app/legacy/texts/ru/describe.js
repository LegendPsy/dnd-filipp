// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/describe.js
import { featTexts, featText, optionTexts, conditionTexts } from './features/index.js';
import { raceTexts, raceFeatText } from './races/index.js';
import { backgroundTexts } from './backgrounds/index.js';
import { charFeatTexts } from './feats/index.js';
import { spellTexts } from './spells/index.js';
import { itemText } from './items/index.js';
import { abilityTexts, skillTexts } from './rolls.js';
import { langTexts, damageTexts, sizeTexts, commonTexts, classAboutTexts, landTerrainTexts, vehicleTexts } from './words.js';
import { pickTexts } from './picks.js';
const ABILITY_N = { str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
const SKILL_AB = {
    athletics: 'str', acrobatics: 'dex', sleight: 'dex', stealth: 'dex', arcana: 'int', history: 'int', investigation: 'int',
    nature: 'int', religion: 'int', animals: 'wis', insight: 'wis', medicine: 'wis', perception: 'wis', survival: 'wis',
    deception: 'cha', intimidation: 'cha', performance: 'cha', persuasion: 'cha',
};
const skillText = (id) => {
    const s = (skillTexts)[id];
    const ab = (SKILL_AB)[id];
    return s ? { s, f: `${s}\nХарактеристика навыка: ${(ABILITY_N)[ab]}.` } : undefined;
};
const abilityText = (id) => {
    const a = abilityTexts[id];
    return a ? { s: a.lead, f: `${a.lead}\nПроверка: ${a.chk}\nСпасбросок: ${a.sv}` } : undefined;
};
const BY_ID = [
    (id) => optionTexts[id] || landTerrainTexts[id],
    (id) => charFeatTexts[id],
    (id) => backgroundTexts[id],
    (id) => featTexts[id],
    (id) => commonTexts[id] || classAboutTexts[id],
    (id) => raceTexts[id],
    (id) => spellTexts[id],
    (id) => itemText(id) || vehicleTexts[id],
    (id) => conditionTexts[id],
    (id) => skillText(id) || abilityText(id),
    (id) => langTexts[id] || damageTexts[id] || sizeTexts[id],
];
export const anyText = (id) => {
    if (!id)
        return undefined;
    for (const get of BY_ID) {
        const t = get(id);
        if (t)
            return t;
    }
    return undefined;
};
const tailText = (id) => {
    const parts = id.split('-');
    for (let i = 1; i < parts.length; i++) {
        const tail = parts.slice(i).join('-');
        const t = skillText(tail) || abilityText(tail) || classAboutTexts[tail] || sizeTexts[tail] || itemText(tail) || vehicleTexts[tail] || langTexts[tail];
        if (t)
            return t;
    }
    return undefined;
};
const bySuffix = (id) => {
    const end = '/' + id;
    for (const src of [featTexts, raceTexts, pickTexts]) {
        const k = Object.keys(src).find((x) => x.endsWith(end));
        if (k)
            return src[k];
    }
    return undefined;
};
export const featureText = (f) => {
    const { id, kind, from, cls, ch } = f;
    if (ch && pickTexts[`${ch}/${id}`])
        return pickTexts[`${ch}/${id}`];
    switch (kind) {
        case 'race': return raceFeatText(String(from || '').split('/')[0], id) || anyText(id);
        case 'bg': return backgroundTexts[id] || anyText(id);
        case 'feat': return charFeatTexts[id] || anyText(id);
        case 'common': return commonTexts[id] || anyText(id);
        case 'option': return optionTexts[id] || landTerrainTexts[id] || (ch ? pickText(ch, { id }) : undefined) || featText(id, cls) || anyText(id) || bySuffix(id) || tailText(id);
        default: return (cls && featText(id, cls)) || (from && featText(id, from)) || featText(id) || anyText(id);
    }
};
export const actText = (a) => {
    const src = a.src || {};
    const cls = src.cls;
    const home = a.spell ? undefined : src.kind === 'race' ? raceFeatText(String(src.id || '').split('/')[0], a.id) : src.kind === 'feat' ? charFeatTexts[a.id] || charFeatTexts[src.id || ''] : undefined;
    const own = home || (cls && featText(a.id, cls)) || featText(a.id, src.id) || optionTexts[a.id] || charFeatTexts[a.id];
    if (own)
        return own;
    if (a.spell && spellTexts[a.spell])
        return spellTexts[a.spell];
    switch (src.kind) {
        case 'spell': return spellTexts[src.id || ''] || spellTexts[a.id];
        case 'item': return itemText(src.id || '') || vehicleTexts[src.id || ''];
        case 'race': return raceFeatText(String(src.id || '').split('/')[0], a.id) || raceTexts[src.id || ''];
        case 'bg': return backgroundTexts[a.id] || backgroundTexts[src.id || ''];
        case 'feat': return charFeatTexts[src.id || ''];
        default: break;
    }
    return anyText(a.id) || (src.id ? featureText({ id: src.id, kind: src.kind, cls }) || bySuffix(src.id) : undefined) || (a.note ? { s: a.note } : undefined);
};
export const sayLines = (t) => { var _a; return ([(t === null || t === void 0 ? void 0 : t.s) && ((_a = t.f) === null || _a === void 0 ? void 0 : _a.startsWith(t.s)) ? '' : t === null || t === void 0 ? void 0 : t.s, t === null || t === void 0 ? void 0 : t.f].filter(Boolean)); };
export const pickText = (choiceId, o, from) => {
    const id = o.id;
    if ((from === null || from === void 0 ? void 0 : from.langs) && langTexts[id])
        return langTexts[id];
    if ((from === null || from === void 0 ? void 0 : from.skills) && skillText(id))
        return skillText(id);
    if (o.lvl !== undefined && spellTexts[id])
        return spellTexts[id];
    return pickTexts[`${choiceId}/${id}`]
        || featTexts[`${choiceId}/${id}`]
        || raceTexts[`${choiceId}/${id}`]
        || bySuffix(id)
        || anyText(id)
        || tailText(id);
};
