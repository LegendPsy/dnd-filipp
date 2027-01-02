// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/rogue/archetypes-phb.js
import { ROGUE, DEX_DC } from './parts.js';
export const thief = {
    id: 'thief', n: 'Вор', en: 'Thief', book: 'phb', page: 97, srd: true, cls: ROGUE,
    levels: { 3: ['fast-hands', 'second-story-work'], 9: ['supreme-sneak'], 13: ['use-magic-device'], 17: ['thiefs-reflexes'] },
    feats: [
        {
            id: 'fast-hands', n: 'Быстрые руки', en: 'Fast Hands', lifts: ['cunning-action'],
            acts: [{ id: 'fast-hands', n: 'Быстрые руки', cost: 'bonus', note: 'Ловкость рук, воровские инструменты (ловушка или замок) или Использование предмета' }],
        },
        {
            id: 'second-story-work', n: 'Форточник', en: 'Second-Story Work',
            mods: [{ k: 'speed.climb', v: 'speed.walk' }, { k: 'jump.run', v: 'max(0, mod.dex)' }],
            note: 'прыжок в длину с разбега — дальше на столько футов, каков модификатор Ловкости',
        },
        { id: 'supreme-sneak', n: 'Высокая скрытность', en: 'Supreme Sneak', mods: [{ k: 'adv.skill-stealth', if: 'moved:half' }] },
        { id: 'use-magic-device', n: 'Использование магических предметов', en: 'Use Magic Device', mods: [{ k: 'x.anyitem', v: 1 }], note: 'требования класса, расы и уровня у волшебных вещей не действуют на вас' },
        {
            id: 'thiefs-reflexes', n: 'Воровские рефлексы', en: "Thief's Reflexes",
            note: 'только первый раунд боя: второй ход на инициативе − 10; не если застигнуты врасплох',
        },
    ],
};
export const assassin = {
    id: 'assassin', n: 'Убийца', en: 'Assassin', book: 'phb', page: 97, cls: ROGUE,
    levels: { 3: ['assassin-tools', 'assassinate'], 9: ['infiltration-expertise'], 13: ['impostor'], 17: ['death-strike'] },
    feats: [
        { id: 'assassin-tools', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.tool.disguise-kit' }, { k: 'prof.tool.poisoners-kit' }] },
        {
            id: 'assassinate', n: 'Ликвидация', en: 'Assassinate',
            mods: [{ k: 'adv.attack', if: 'target:not-acted' }],
            acts: [{ id: 'assassinate-crit', n: 'Удар врасплох', cost: 'auto', when: 'my-hit', if: 'target:surprised', crit: true, note: 'попадание по застигнутому врасплох существу — критическое' }],
        },
        { id: 'infiltration-expertise', n: 'Мастер проникновения', en: 'Infiltration Expertise', note: 'семь дней и 25 зм на личность; в ней вам верят, пока нет явной причины усомниться; чужую личность взять нельзя' },
        {
            id: 'impostor', n: 'Самозванец', en: 'Impostor',
            mods: [{ k: 'adv.skill-deception', if: 'vs:impostor' }],
            note: 'не меньше трёх часов изучения речи, почерка и манер человека',
        },
        {
            id: 'death-strike', n: 'Смертельный удар', en: 'Death Strike',
            acts: [{ id: 'death-strike', n: 'Смертельный удар', cost: 'auto', when: 'my-hit', if: 'target:surprised', save: { ab: 'con', dc: DEX_DC }, double: true, note: 'провал — урон этой атаки по цели вдвое больше' }],
        },
    ],
};
const AT_SCHOOLS = ['enchantment', 'illusion'];
export const arcaneTrickster = {
    id: 'arcane-trickster', n: 'Мистический ловкач', en: 'Arcane Trickster', book: 'phb', page: 97, cls: ROGUE,
    cast: { ab: 'int', kind: 'known', slots: 'third', list: 'wizard', from: 3, ritual: false },
    levels: { 3: ['spellcasting-at', 'mage-hand-legerdemain'], 9: ['magical-ambush'], 13: ['versatile-trickster'], 17: ['spell-thief'] },
    feats: [
        {
            id: 'spellcasting-at', n: 'Использование заклинаний', en: 'Spellcasting',
            spells: [{ id: 'mage-hand', how: 'known', cls: ROGUE }],
            choose: [
                { id: 'at-cantrips', n: 'Заговоры волшебника', from: { spells: { lists: ['wizard'], lvl: [0] } }, count: { 3: 2, 10: 1 } },
                {
                    id: 'at-spells', n: 'Заклинания волшебника (очарование, иллюзия)', from: { spells: { lists: ['wizard'], lvl: 'slot', school: AT_SCHOOLS } },
                    count: { 3: 2, 4: 1, 7: 1, 10: 1, 11: 1, 13: 1, 16: 1, 19: 1 }, swap: 'level',
                },
                { id: 'at-spells-any', n: 'Заклинание волшебника любой школы', from: { spells: { lists: ['wizard'], lvl: 'slot' } }, count: { 3: 1, 8: 1, 14: 1, 20: 1 }, swap: 'level', swapWith: 'at-spells' },
            ],
        },
        {
            id: 'mage-hand-legerdemain', n: 'Улучшенная волшебная рука', en: 'Mage Hand Legerdemain',
            acts: [{ id: 'mage-hand-legerdemain', n: 'Управлять рукой', cost: 'bonus', note: 'рука невидима; положить или достать предмет у другого существа, вскрыть замок или обезвредить ловушку на расстоянии; незаметно — Ловкость рук против Восприятия' }],
        },
        { id: 'magical-ambush', n: 'Магическая засада', en: 'Magical Ambush', acts: [{ id: 'magical-ambush', n: 'Магическая засада', cost: 'free', when: 'cast', if: 'has:save', alter: [{ k: 'save.dis', v: 1 }], note: 'только если вы спрятаны от цели' }], note: 'спрятаны от цели, когда накладываете заклинание: её спасброски от него в этот ход с помехой' },
        {
            id: 'versatile-trickster', n: 'Многогранный ловкач', en: 'Versatile Trickster',
            acts: [{ id: 'versatile-trickster', n: 'Отвлечь рукой', cost: 'bonus', if: 'turn:own', eff: { id: 'versatile-trickster', dur: 'special', end: 'turn-end', mods: [{ k: 'adv.attack', if: 'target:chosen' }] }, note: 'существо в 5 футах от «Волшебной руки»' }],
        },
        {
            id: 'spell-thief', n: 'Вор заклинаний', en: 'Spell Thief',
            acts: [{ id: 'spell-thief', n: 'Вор заклинаний', cost: 'reaction', when: 'see-cast', use: { n: 1, on: 'long' }, save: { ab: ['int', 'wis', 'cha'], fail: 'заклинание на вас не действует, вы знаете его 8 часов' }, note: 'Сл — ваша Сл заклинаний; заклинание нацелено на вас или вы в области; спасбросок — заклинательной характеристикой существа; провал — заклинание на вас не действует, вы знаете его 8 часов (круг 1+, который вам доступен), существо его не может' }],
        },
    ],
};
