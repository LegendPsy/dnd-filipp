// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/parts.js
import { SKILLS } from '../../../engine/format/dict.js';
import { abPick } from '../feats/parts.js';
import { weapons as ALL_WEAPONS } from '../../2014/items/weapons.js';
import { tools as ALL_TOOLS } from '../../2014/items/tools.js';
export const AB6 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
export const except = (...not) => AB6.filter((a) => !not.includes(a));
export const dark = (p, ft = 60) => ({
    id: `${p}-darkvision`,
    n: ft > 60 ? 'Превосходное тёмное зрение' : 'Тёмное зрение',
    en: ft > 60 ? 'Superior Darkvision' : 'Darkvision',
    mods: [{ k: 'sense.darkvision', v: ft }],
});
export const resist = (id, n, en, dmg) => ({ id, n, en, mods: [].concat((dmg)).map((d) => ({ k: `res.${d}` })) });
export const weapons = (id, n, en, weapons) => ({ id, n, en, mods: weapons.map((w) => ({ k: `prof.weapon.${w}` })) });
export const tools = (id, n, en, tools) => ({ id, n, en, mods: tools.map((t) => ({ k: `prof.tool.${t}` })) });
export const skills = (id, n, en, skills) => ({ id, n, en, mods: skills.map((s) => ({ k: `skill.prof.${s}` })) });
export const sp = (id, ab, o = {}) => {
    const g = ({ id, how: 'innate', ab });
    if (o.at)
        g.at = o.at;
    if (o.slot)
        g.slot = o.slot;
    if (o.use)
        g.use = { n: 1, on: o.use };
    return g;
};
export const once = (id, ab, at, slot) => sp(id, ab, { at, slot, use: 'long' });
export const d4 = (id, n, en, note, skills, tool) => ({
    id, n, en, mods: skills.map((s) => ({ k: `skill.${s}`, v: '1d4' })), ...(tool ? { acts: [toolDie(id, n, tool)] } : {}), note,
});
export const toolDie = (id, n, tool) => ({
    id: `${id}-tool`, n: `${n}: к4`, cost: 'free', when: 'check', kinds: ['check'], hook: 'add-to-roll', roll: '1d4',
    note: `проверка ${tool}: бросьте характеристику, потом прибавьте к4; к навыкам этого умения лист бросает к4 сам`,
});
export const noMat = (g) => ({ ...g, alter: [{ k: 'comp', v: 'ME' }] });
export const noComp = (g) => ({ ...g, alter: [{ k: 'comp', v: 'VSM' }] });
export const saying = (g, say) => ({ ...g, say });
export const plus = (id, n, from = AB6) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from, n } });
export const anyLang = (id, count = 1) => ({ id, n: count > 1 ? 'Языки на выбор' : 'Язык на выбор', from: { langs: ('any') }, count });
export const MARKS = {
    warding: ['alarm', 'armor-of-agathys', 'arcane-lock', 'knock', 'glyph-of-warding', 'magic-circle', 'leomunds-secret-chest', 'mordenkainens-faithful-hound', 'antilife-shell'],
    shadow: ['disguise-self', 'silent-image', 'darkness', 'pass-without-trace', 'clairvoyance', 'major-image', 'greater-invisibility', 'hallucinatory-terrain', 'mislead'],
    detection: ['detect-evil-and-good', 'detect-poison-and-disease', 'detect-thoughts', 'find-traps', 'clairvoyance', 'nondetection', 'arcane-eye', 'divination', 'legend-lore'],
    storm: ['feather-fall', 'fog-cloud', 'gust-of-wind', 'levitate', 'sleet-storm', 'wind-wall', 'conjure-minor-elementals', 'control-water', 'conjure-elemental'],
    finding: ['faerie-fire', 'longstrider', 'locate-animals-or-plants', 'locate-object', 'clairvoyance', 'speak-with-plants', 'divination', 'locate-creature', 'commune-with-nature'],
    healing: ['cure-wounds', 'healing-word', 'lesser-restoration', 'prayer-of-healing', 'aura-of-vitality', 'mass-healing-word', 'aura-of-purity', 'aura-of-life', 'greater-restoration'],
    hospitality: ['goodberry', 'sleep', 'aid', 'calm-emotions', 'create-food-and-water', 'leomunds-tiny-hut', 'aura-of-purity', 'mordenkainens-private-sanctum', 'hallow'],
    handling: ['animal-friendship', 'speak-with-animals', 'beast-sense', 'calm-emotions', 'beacon-of-hope', 'conjure-animals', 'aura-of-life', 'dominate-beast', 'awaken'],
    making: ['identify', 'tensers-floating-disk', 'continual-flame', 'magic-weapon', 'conjure-barrage', 'elemental-weapon', 'fabricate', 'stone-shape', 'creation'],
    passage: ['expeditious-retreat', 'jump', 'misty-step', 'pass-without-trace', 'blink', 'phantom-steed', 'dimension-door', 'freedom-of-movement', 'teleportation-circle'],
    sentinel: ['compelled-duel', 'shield-of-faith', 'warding-bond', 'zone-of-truth', 'counterspell', 'protection-from-energy', 'death-ward', 'guardian-of-faith', 'bigbys-hand'],
    scribing: ['comprehend-languages', 'illusory-script', 'animal-messenger', 'silence', 'sending', 'tongues', 'arcane-eye', 'confusion', 'dream'],
};
export const markSpells = (id, n, mark) => ({
    id, n: `Заклинания метки (${n})`, en: 'Spells of the Mark',
    spells: MARKS[mark].map((s) => ({ id: s, how: 'list' })),
    note: 'если вы умеете накладывать заклинания, заклинания метки входят в список вашего класса: их можно выучить или подготовить, как остальные',
});
export const wings = (id, v) => ({ id, n: 'Полёт', en: 'Flight', mods: [{ k: 'speed.fly', v, if: '!armor:medium|heavy' }], note: 'пока на вас нет среднего или тяжёлого доспеха' });
export const flexPlus = (id) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from: AB6, n: 3, flex: true } });
export const sizeChoice = (id) => ({
    id, n: 'Размер',
    from: { opts: [{ id: 'small', n: 'Маленький', en: 'Small' }, { id: 'medium', n: 'Средний', en: 'Medium', mods: [{ k: 'size', v: 1 }] }] },
});
export const castBy = (id, spells) => ({ choose: [abPick(id)], spells: spells(`$${id}.ab`) });
export const alsoSlots = (id, ab, at) => ({ ...once(id, ab, at), slots: true });
export const feyKin = (p) => ({ id: `${p}-fey-ancestry`, n: 'Наследие фей', en: 'Fey Ancestry', where: ['talk'], mods: [{ k: 'adv.save', if: 'vs:charmed' }] });
export const strongBuild = (p, n = 'Мощное телосложение') => ({ id: `${p}-powerful-build`, n, en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] });
export const claws6 = (id, n, en, t, how, kind) => ({ id, n, en, mods: [{ k: 'unarmed.die', v: 6 }, { k: `unarmed.type.${t}` }], note: `безоружный удар ${how}: ${kind} урон 1к6 + мод. Силы` });
const MASTER = [
    ...ALL_WEAPONS.filter((w) => w.book === 'phb' && w.weapon && ['simple', 'martial'].includes(w.weapon.cat)).map((w) => ({ id: w.id, n: w.n, mods: [{ k: `prof.weapon.${w.id}` }] })),
    ...ALL_TOOLS.filter((t) => t.book === 'phb').map((t) => ({ id: t.id, n: t.n, mods: [{ k: `prof.tool.${t.id}` }] })),
];
export const dreamTool = (id, n, times = 1) => ({
    id, n, cost: 'free', when: 'rest-long', use: { n: times, on: 'long' }, tgt: { self: 'only' },
    eff: { id, dur: 'special', end: 'rest-long', ...(times > 1 ? { many: true } : {}), ask: 'каким оружием или инструментом?', pick: MASTER },
    note: `после продолжительного отдыха, до конца следующего: владение ${times > 1 ? 'двумя видами оружия или инструментов, которых у вас нет, по одному за нажатие' : 'одним видом оружия или инструментом'}`,
});
export const dreamSkill = (id, n) => ({
    id, n, cost: 'free', when: 'rest-long', use: { n: 1, on: 'long' }, tgt: { self: 'only' },
    eff: { id, dur: 'special', end: 'rest-long', ask: 'каким навыком?', pick: Object.entries(SKILLS).map(([s, k]) => ({ id: s, n: k.n, mods: [{ k: `skill.prof.${s}` }] })) },
    note: 'после продолжительного отдыха, до конца следующего: владение одним навыком на выбор',
});
export const PB_DAY = { n: 'pb', on: 'long' };
export const pickSkills = (id, n, from, count = 1) => ({ id, n, from: { skills: from }, ...(count > 1 ? { count } : {}) });
export const modernRace = (book, id, p, n, en, page, { feats = [], choose = [], small = false, sizes = false, ...x }) => ({
    id, n, en, book, page, size: small || sizes ? 'small' : 'medium', type: 'humanoid', speed: { walk: 30 }, langs: ['common'],
    ...x,
    feats: [flexPlus(`${p}-asi`), ...feats],
    choose: [...(sizes ? [sizeChoice(`${p}-size`)] : []), ...choose, anyLang(`${p}-language`)],
});
