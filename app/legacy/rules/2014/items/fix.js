// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/fix.js
export const FIX = {
    'netherese-ring-of-protection': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1 }] },
    'ruidium-armor': { drop: ['ac'], mods: [{ k: 'speed.swim', v: 'speed.walk' }] },
    'leather-golem-armor': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1, if: 'vs:spell|magic' }] },
    'weapon-of-thrones-command': {
        mods: [{ k: 'skill.prof.intimidation' }, { k: 'skill.prof.persuasion' }],
        cost: Object.fromEntries(['command', 'zone-of-truth', 'banishment', 'compulsion', 'dominate-person'].map((s) => [`weapon-of-thrones-command-cast-${s}`, 'bonus'])),
    },
    'armor-of-weightlessness': { cost: { 'armor-of-weightlessness-cast-jump': 'bonus', 'armor-of-weightlessness-cast-levitate': 'bonus' } },
    'bowl-of-commanding-water-elementals': { cost: { 'bowl-of-commanding-water-elementals-cast-conjure-elemental': 'action' } },
    'brazier-of-commanding-fire-elementals': { cost: { 'brazier-of-commanding-fire-elementals-cast-conjure-elemental': 'action' } },
    'censer-of-controlling-air-elementals': { cost: { 'censer-of-controlling-air-elementals-cast-conjure-elemental': 'action' } },
    'stone-of-controlling-earth-elementals': { cost: { 'stone-of-controlling-earth-elementals-cast-conjure-elemental': 'action' } },
};
