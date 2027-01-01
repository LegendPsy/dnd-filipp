// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/paladin/class.js
import { CHANNEL, PALADIN } from './parts.js';
import { PALADIN_STYLES } from '../../options/fighting-styles.js';
const AWAKE = '!cond:unconscious';
export const paladin = {
    id: PALADIN, n: 'Паладин', en: 'Paladin', book: 'phb', page: 82, srd: true,
    hd: 10,
    saves: ['wis', 'cha'],
    prof: { armor: ['light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'], tools: [] },
    skills: { n: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] },
    multi: { need: { score: { str: 13, cha: 13 } }, prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] } },
    equip: [
        { or: [[{ any: 'martial' }, { id: 'shield' }], [{ any: 'martial', n: 2 }]] },
        { or: [[{ id: 'javelin', n: 5 }], [{ any: 'simple-melee' }]] },
        { or: [[{ id: 'priests-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'chain-mail' }, { any: 'holy-symbol' },
    ],
    gold: '5d4 * 10',
    cast: { ab: 'cha', kind: 'prepared', slots: 'half', list: PALADIN, focus: 'holy', ritual: false, prep: 'max(1, mod.cha + clvl / 2)', from: 2 },
    cols: {},
    levels: {
        1: ['divine-sense', 'lay-on-hands'],
        2: ['divine-smite', 'paladin-fighting-style', 'spellcasting-paladin', 'paladin-extra-spells'],
        3: ['divine-health', 'sacred-oath', 'paladin-channel-divinity', 'paladin-harness-divine-power'],
        4: ['asi', 'paladin-martial-versatility'],
        5: ['paladin-extra-attack'],
        6: ['aura-of-protection'],
        8: ['asi'],
        10: ['aura-of-courage'],
        11: ['improved-divine-smite'],
        12: ['asi'],
        14: ['cleansing-touch'],
        16: ['asi'],
        18: ['aura-improvements'],
        19: ['asi'],
    },
    feats: [
        {
            id: 'divine-sense', n: 'Божественное чувство', en: 'Divine Sense',
            acts: [{ id: 'divine-sense', n: 'Божественное чувство', cost: 'action', use: { n: 'max(0, 1 + mod.cha)', on: 'long' }, area: { shape: 'emanation', size: 60 }, eff: { dur: 'next-turn-end' }, note: 'небожители, исчадия и нежить в 60 футах не за полным укрытием: где и какого вида, но не кто именно; ещё освящённые и осквернённые места и предметы' }],
        },
        {
            id: 'lay-on-hands', n: 'Наложение рук', en: 'Lay on Hands',
            res: [{ id: 'lay-on-hands', n: 'Запас наложения рук', max: '5 * clvl', on: 'long' }],
            acts: [
                { id: 'lay-on-hands-heal', n: 'Наложение рук: лечение', cost: 'action', range: 'touch', tgt: { n: 1, self: true }, pay: [{ res: 'lay-on-hands', n: 'n', min: 1, max: '5 * clvl' }], heal: 'n', note: 'сколько хитов вылечить — столько уходит из запаса; не действует на нежить и конструктов' },
                { id: 'lay-on-hands-cure', n: 'Наложение рук: болезнь или яд', cost: 'action', range: 'touch', tgt: { n: 1, self: true }, pay: [{ res: 'lay-on-hands', n: 'n', min: 5, step: 5, max: '5 * clvl' }], cure: ['poisoned', 'disease'], note: 'по 5 из запаса на каждую болезнь или каждый яд, все тем же действием; не действует на нежить и конструктов' },
            ],
        },
        {
            id: 'divine-smite', n: 'Божественная кара', en: 'Divine Smite',
            acts: [
                { id: 'divine-smite', hitOne: 'divine-smite', n: 'Божественная кара', cost: 'free', when: 'my-hit', if: 'atk:melee & atk:weapon & !atk:unarmed', pay: [{ slot: 1 }], dmg: [{ d: '(min(slot, 4) + 1)d8', t: 'rad' }], note: 'после попадания рукопашной атакой оружием по существу' },
                { id: 'divine-smite-undead', hitOne: 'divine-smite', n: 'Божественная кара по нежити или исчадию', cost: 'free', when: 'my-hit', if: 'atk:melee & atk:weapon & !atk:unarmed & target:undead|fiend', pay: [{ slot: 1 }], dmg: [{ d: '(min(slot, 4) + 2)d8', t: 'rad' }], note: 'после попадания рукопашной атакой оружием по нежити или исчадию' },
            ],
        },
        {
            id: 'paladin-fighting-style', n: 'Боевой стиль', en: 'Fighting Style',
            choose: [{ id: 'paladin-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: PALADIN_STYLES }, swap: 'asi-tce' }],
        },
        { id: 'spellcasting-paladin', n: 'Использование заклинаний', en: 'Spellcasting', note: 'готовит после продолжительного отдыха: Харизма + половина уровня паладина, не меньше одного; минута молитвы за круг каждого заклинания' },
        {
            id: 'paladin-extra-spells', n: 'Дополнительные заклинания паладина', en: 'Additional Paladin Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список паладина: у заклинаний пометка listsOpt: paladin',
        },
        { id: 'divine-health', n: 'Божественное здоровье', en: 'Divine Health', mods: [{ k: 'immune.disease' }] },
        { id: 'sacred-oath', n: 'Священная клятва', en: 'Sacred Oath', note: 'клятва выбирается на 3 уровне; умения клятвы на 3, 7, 15, 20 уровнях; клятвопреступник заменяет прежнюю клятву (решает мастер)' },
        {
            id: 'paladin-channel-divinity', n: 'Божественный канал', en: 'Channel Divinity',
            res: [{ id: 'channel-divinity', n: 'Божественный канал', max: 1, on: 'short', share: true }],
        },
        {
            id: 'paladin-harness-divine-power', n: 'Божественный канал: Обуздание божественной силы', en: 'Channel Divinity: Harness Divine Power', book: 'tce', opt: 'tce',
            acts: [{ id: 'paladin-harness-divine-power', n: 'Обуздание божественной силы', cost: 'bonus', pay: CHANNEL, use: { n: 'step(clvl, 3:1, 7:2, 15:3)', on: 'long' }, hook: 'harness-divine-power' }],
        },
        {
            id: 'paladin-martial-versatility', n: 'Универсальность воина', en: 'Martial Versatility', book: 'tce', opt: 'swaps',
            note: 'замена записана у выбора стиля: swap asi-tce',
        },
        { id: 'paladin-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
        {
            id: 'aura-of-protection', n: 'Аура защиты', en: 'Aura of Protection',
            mods: [{ k: 'save.all', v: 'max(1, mod.cha)', if: AWAKE }, { k: 'x.aura', v: 'step(clvl, 6:10, 18:30)' }],
            note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
        },
        {
            id: 'aura-of-courage', n: 'Аура отваги', en: 'Aura of Courage',
            mods: [{ k: 'cimm.frightened', if: AWAKE }],
            note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
        },
        {
            id: 'improved-divine-smite', n: 'Улучшенная божественная кара', en: 'Improved Divine Smite',
            acts: [{ id: 'improved-divine-smite', n: 'Улучшенная божественная кара', cost: 'auto', when: 'my-hit', if: 'atk:melee|throw & atk:weapon & !atk:unarmed', dmg: [{ d: '1d8', t: 'rad' }], note: 'каждое попадание рукопашным оружием по существу, и брошенным; вместе с Божественной карой тоже' }],
        },
        {
            id: 'cleansing-touch', n: 'Очищающее касание', en: 'Cleansing Touch',
            acts: [{ id: 'cleansing-touch', n: 'Очищающее касание', cost: 'action', range: 'touch', tgt: { n: 1, self: true, ask: 'С кого снять заклинание?' }, endSpell: true, use: { n: 'max(1, mod.cha)', on: 'long' }, note: 'заканчивается одно заклинание на цели; цель другая — только согласная' }],
        },
        { id: 'aura-improvements', n: 'Улучшение аур', en: 'Aura Improvements', lifts: ['aura-of-protection', 'aura-of-courage', 'aura-of-devotion', 'aura-of-warding', 'aura-of-hate'], note: 'радиус аур 30 футов (x.aura); у ауры клятвы Славы — 10 футов' },
    ],
    sub: { n: 'Священная клятва', at: 3 },
};
