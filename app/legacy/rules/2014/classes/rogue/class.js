// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/rogue/class.js
import { SKILLS } from '../../../../engine/format/dict.js';
import { ROGUE } from './parts.js';
const expertise = {
    id: 'rogue-expertise-pick', n: 'Компетентность: навыки или воровские инструменты', count: { 1: 2, 6: 2 },
    from: {
        opts: [
            ...Object.entries(SKILLS).map(([k, v]) => ({ id: `rogue-expertise-${k}`, n: v.n, mods: [{ k: `skill.exp.${k}` }] })),
            { id: 'rogue-expertise-thieves-tools', n: 'Воровские инструменты', mods: [{ k: 'tool.exp.thieves-tools' }] },
        ],
    },
};
export const rogue = {
    id: ROGUE, n: 'Плут', en: 'Rogue', book: 'phb', page: 94, srd: true,
    hd: 8,
    saves: ['dex', 'int'],
    prof: { armor: ['light'], weapons: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'], tools: ['thieves-tools'] },
    skills: { n: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight', 'stealth'] },
    multi: { need: { score: { dex: 13 } }, prof: { armor: ['light'], tools: ['thieves-tools'] }, skills: 1 },
    equip: [
        { or: [[{ id: 'rapier' }], [{ id: 'shortsword' }]] },
        { or: [[{ id: 'shortbow' }, { id: 'quiver' }, { id: 'arrow', n: 20 }], [{ id: 'shortsword' }]] },
        { or: [[{ id: 'burglars-pack' }], [{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'leather-armor' }, { id: 'dagger', n: 2 }, { id: 'thieves-tools' },
    ],
    gold: '4d4 * 10',
    cols: { sneak: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10] },
    levels: {
        1: ['rogue-expertise', 'sneak-attack', 'thieves-cant'],
        2: ['cunning-action'],
        3: ['roguish-archetype', 'steady-aim'],
        4: ['asi'],
        5: ['uncanny-dodge'],
        6: ['rogue-expertise'],
        7: ['evasion'],
        8: ['asi'],
        10: ['asi'],
        11: ['reliable-talent'],
        12: ['asi'],
        14: ['blindsense'],
        15: ['slippery-mind'],
        16: ['asi'],
        18: ['elusive'],
        19: ['asi'],
        20: ['stroke-of-luck'],
    },
    feats: [
        {
            id: 'rogue-expertise', n: 'Компетентность', en: 'Expertise',
            choose: [expertise],
            note: 'только навыки, которыми владеете, и воровские инструменты, если владеете ими',
        },
        {
            id: 'sneak-attack', n: 'Скрытая атака', en: 'Sneak Attack',
            acts: [{ id: 'sneak-attack', n: 'Скрытая атака', cost: 'free', when: 'my-hit', if: 'weapon:finesse|ammunition', use: { n: 1, on: 'each-turn' }, dmg: [{ d: '(col.sneak)d6', t: 'weapon' }], note: 'фехтовальное или дальнобойное оружие; преимущество на атаку, или в 5 футах от цели другой её враг (не недееспособный) и у вас нет помехи' }],
        },
        {
            id: 'thieves-cant', n: 'Воровской жаргон', en: "Thieves' Cant",
            mods: [{ k: 'lang.thieves' }],
            note: 'передать тайное послание вчетверо дольше, чем сказать прямо; знаки: опасно, территория гильдии, добыча рядом, лёгкая жертва, укрытие',
        },
        {
            id: 'cunning-action', n: 'Хитрое действие', en: 'Cunning Action',
            acts: [
                { id: 'cunning-dash', n: 'Рывок', cost: 'bonus', eff: { id: 'cunning-dash', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }] }, note: 'в этот ход перемещения ещё на вашу скорость' },
                { id: 'cunning-disengage', n: 'Отход', cost: 'bonus', eff: { id: 'cunning-disengage', dur: 'special', end: 'turn-end' }, note: 'до конца хода ваше перемещение не провоцирует атак' },
                { id: 'cunning-hide', n: 'Засада', cost: 'bonus', note: 'проверка Ловкости (Скрытность), чтобы спрятаться' },
            ],
        },
        { id: 'roguish-archetype', n: 'Архетип плута', en: 'Roguish Archetype', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения архетипа на 3, 9, 13, 17 уровнях' },
        {
            id: 'steady-aim', n: 'Точное прицеливание', en: 'Steady Aim', book: 'tce', opt: 'tce',
            acts: [{ id: 'steady-aim', n: 'Точное прицеливание', cost: 'bonus', if: 'turn:own', eff: { id: 'steady-aim', dur: 'special', end: 'turn-end', mods: [{ k: 'adv.attack', once: 'attack' }, { k: 'speed.mul', v: 0 }] }, note: 'только если в этот ход вы не перемещались; преимущество — на следующую атаку в этот ход' }],
        },
        {
            id: 'uncanny-dodge', n: 'Невероятное уклонение', en: 'Uncanny Dodge',
            acts: [{ id: 'uncanny-dodge', n: 'Невероятное уклонение', cost: 'reaction', when: 'hit', hook: 'half-dmg', note: 'урон этой атаки по вам вдвое меньше; атакующего вы видите' }],
        },
        {
            id: 'evasion', n: 'Увёртливость', en: 'Evasion',
            acts: [{ id: 'evasion', n: 'Увёртливость', cost: 'auto', when: 'half-save', note: 'успех — урона нет, провал — половина' }],
        },
        {
            id: 'reliable-talent', n: 'Надёжный талант', en: 'Reliable Talent',
            mods: [{ k: 'roll.min.check', v: 10, if: 'prof' }],
        },
        {
            id: 'blindsense', n: 'Слепое зрение', en: 'Blindsense',
            mods: [{ k: 'sense.invisible', v: 10, if: '!cond:deafened' }],
            note: 'и спрятавшихся тоже; только пока слышите',
        },
        { id: 'slippery-mind', n: 'Скользкий ум', en: 'Slippery Mind', mods: [{ k: 'save.prof.wis' }] },
        {
            id: 'elusive', n: 'Неуловимость', en: 'Elusive',
            mods: [{ k: 'noadv.attacked', if: '!cond:incapacitated' }],
        },
        {
            id: 'stroke-of-luck', n: 'Удача', en: 'Stroke of Luck',
            acts: [{ id: 'stroke-of-luck', n: 'Удача', hook: 'roll-twenty', cost: 'free', when: ['miss', 'fail-check'], use: { n: 1, on: 'short' }, note: 'промах становится попаданием, или проваленная проверка — 20 на к20' }],
        },
    ],
    sub: { n: 'Архетип плута', at: 3 },
};
