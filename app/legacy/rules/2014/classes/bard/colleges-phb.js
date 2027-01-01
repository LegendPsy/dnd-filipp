// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/bard/colleges-phb.js
import { BARD, BI, ALL_LISTS } from './parts.js';
export const lore = {
    id: 'lore', n: 'Коллегия знаний', en: 'College of Lore', book: 'phb', page: 54, srd: true, cls: BARD,
    levels: { 3: ['lore-proficiencies', 'cutting-words'], 6: ['additional-magical-secrets'], 14: ['peerless-skill'] },
    feats: [
        { id: 'lore-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', choose: [{ id: 'lore-skills', n: 'Три навыка', from: { skills: 'any' }, count: 3 }] },
        {
            id: 'cutting-words', n: 'Острое словцо', en: 'Cutting Words',
            acts: [{ id: 'cutting-words', n: 'Острое словцо', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], pay: BI, range: 60, roll: '1d(die)', less: 'roll', note: 'выпавшее вычитается из атаки, проверки или урона существа; на тех, кто не слышит или невосприимчив к очарованию, не действует' }],
        },
        {
            id: 'additional-magical-secrets', n: 'Дополнительные тайны магии', en: 'Additional Magical Secrets',
            choose: [{ id: 'additional-magical-secrets', n: 'Дополнительные тайны магии', from: { spells: { lists: ALL_LISTS, lvl: 'slot+0' } }, count: { 6: 2 }, swap: 'level', swapWith: 'bard-spells', swapFrom: { spells: { lists: [BARD], lvl: 'slot' } } }],
        },
        {
            id: 'peerless-skill', n: 'Непревзойдённый навык', en: 'Peerless Skill',
            acts: [{ id: 'peerless-skill', n: 'Непревзойдённый навык', hook: 'add-to-roll', cost: 'free', when: 'check', pay: BI, roll: '1d(die)', note: 'к любой своей проверке характеристики, не только проваленной; можно решить после броска к20, но до объявления итога' }],
        },
    ],
};
export const valor = {
    id: 'valor', n: 'Коллегия доблести', en: 'College of Valor', book: 'phb', page: 55, cls: BARD,
    levels: { 3: ['valor-proficiencies', 'combat-inspiration'], 6: ['valor-extra-attack'], 14: ['battle-magic'] },
    feats: [
        { id: 'valor-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.armor.medium' }, { k: 'prof.armor.shield' }, { k: 'prof.weapon.martial' }] },
        {
            id: 'combat-inspiration', n: 'Боевое вдохновение', en: 'Combat Inspiration',
            note: 'кость вдохновения у союзника: к урону оружием только что сделанному, или реакцией к КД против атаки по нему',
        },
        { id: 'valor-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
        {
            id: 'battle-magic', n: 'Боевая магия', en: 'Battle Magic',
            acts: [{ id: 'battle-magic', n: 'Боевая магия', cost: 'bonus', if: 'turn:own', afterAct: 'spell', grant: { n: 1, only: 'weapon' }, note: 'одна атака оружием, если в этот ход вы действием наложили заклинание барда' }],
        },
    ],
};
export const collegesPhb = [lore, valor];
