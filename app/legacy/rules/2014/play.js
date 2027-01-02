// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/play.js
export const play = {
    exhaustion: { max: 6, death: 6, longRest: 1 },
    longRest: { hd: 'half', hdMin: 1 },
    surprise: 'skip-turn',
    grapple: { how: 'contest', escape: 'contest', skills: ['athletics', 'acrobatics'], opp: false },
    offhand: { melee: true, light: true, mainLight: true, dmgMod: false, swap: false },
    insp: 'adv',
    spellsPerTurn: 'bonus-cantrip',
    ritual: 'class',
    concMax: 0,
    heavy: 'small-dis',
    shieldNoProf: 'as-armor',
    toolSkill: 'none',
    profTwice: 'other',
};
