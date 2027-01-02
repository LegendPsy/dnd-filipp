// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/bard/class.js
import { SKILLS } from '../../../../engine/format/dict.js';
import { BARD, BI, ALL_LISTS } from './parts.js';
const COLS = {
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    known: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
    secrets: [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 4, 4, 4, 6, 6, 6],
    insp: [6, 6, 6, 6, 8, 8, 8, 8, 8, 10, 10, 10, 10, 10, 12, 12, 12, 12, 12, 12],
    song: [0, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12, 12],
};
const expertise = {
    id: 'bard-expertise-pick', n: 'Компетентность: навыки', count: { 3: 2, 10: 2 }, swap: 'asi-tce',
    from: { opts: Object.entries(SKILLS).map(([k, v]) => ({ id: `bard-expertise-${k}`, n: v.n, mods: [{ k: `skill.exp.${k}` }] })) },
};
export const bard = {
    id: BARD, n: 'Бард', en: 'Bard', book: 'phb', page: 51, srd: true,
    hd: 8,
    saves: ['dex', 'cha'],
    prof: { armor: ['light'], weapons: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'], tools: [] },
    skills: { n: 3, from: 'any' },
    multi: { need: { score: { cha: 13 } }, prof: { armor: ['light'] }, skills: 1 },
    equip: [
        { or: [[{ id: 'rapier' }], [{ id: 'longsword' }], [{ any: 'simple' }]] },
        { or: [[{ id: 'diplomats-pack' }], [{ id: 'entertainers-pack' }]] },
        { or: [[{ id: 'lute' }], [{ any: 'music' }]] },
        { id: 'leather-armor' }, { id: 'dagger' },
    ],
    gold: '5d4 * 10',
    cast: { ab: 'cha', kind: 'known', slots: 'full', list: BARD, focus: 'music', ritual: 'known' },
    cols: COLS,
    levels: {
        1: ['spellcasting-bard', 'bardic-inspiration', 'bard-instruments', 'bard-extra-spells'],
        2: ['jack-of-all-trades', 'song-of-rest', 'magical-inspiration'],
        3: ['bard-college', 'bard-expertise'],
        4: ['asi', 'bardic-versatility'],
        5: ['font-of-inspiration'],
        6: ['countercharm'],
        8: ['asi'],
        10: ['bard-expertise', 'magical-secrets'],
        12: ['asi'],
        14: ['magical-secrets'],
        16: ['asi'],
        18: ['magical-secrets'],
        19: ['asi'],
        20: ['superior-inspiration'],
    },
    feats: [
        {
            id: 'spellcasting-bard', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [
                { id: 'bard-cantrips', n: 'Заговоры', from: { spells: { lists: [BARD], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
                { id: 'bard-spells', n: 'Известные заклинания', from: { spells: { lists: [BARD], lvl: 'slot' } }, total: 'col.known - col.secrets', swap: 'level' },
            ],
        },
        {
            id: 'bardic-inspiration', n: 'Вдохновение барда', en: 'Bardic Inspiration',
            res: [{ id: 'bardic-inspiration', n: 'Вдохновение барда', max: 'max(1, mod.cha)', on: 'long', die: 'col.insp' }],
            acts: [{ id: 'bardic-inspiration', n: 'Вдохновение барда', cost: 'bonus', pay: BI, range: 60, tgt: { n: 1 }, note: 'другое существо, которое вас слышит; кость (к6–к12) 10 минут, раз к проверке, атаке или спасброску; у существа только одна такая кость' }],
        },
        {
            id: 'bard-instruments', n: 'Музыкальные инструменты', en: 'Tool Proficiency',
            choose: [{ id: 'bard-instruments-pick', n: 'Музыкальные инструменты', from: { tools: 'music' }, count: 3, multi: 1 }],
        },
        {
            id: 'bard-extra-spells', n: 'Дополнительные заклинания барда', en: 'Additional Bard Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список барда: у заклинаний пометка listsOpt: bard',
        },
        { id: 'jack-of-all-trades', n: 'Мастер на все руки', en: 'Jack of All Trades', mods: [{ k: 'check.half' }] },
        {
            id: 'song-of-rest', n: 'Песнь отдыха', en: 'Song of Rest',
            acts: [{ id: 'song-of-rest', n: 'Песнь отдыха', cost: 'free', when: 'rest-short', restHd: true, auto: true, tgt: { n: 1, self: true }, heal: '1d(col.song)', note: 'вам и каждому, кто в конце короткого отдыха восстановил хиты костями хитов и слышал вас' }],
        },
        {
            id: 'magical-inspiration', n: 'Магическое вдохновение', en: 'Magical Inspiration', book: 'tce', opt: 'tce',
            note: 'кость вдохновения можно прибавить к хитам, которые восстанавливает заклинание, или к его урону по одной цели',
        },
        { id: 'bard-college', n: 'Коллегия бардов', en: 'Bard College', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения коллегии на 3, 6, 14 уровнях' },
        {
            id: 'bard-expertise', n: 'Компетентность', en: 'Expertise',
            choose: [expertise],
            note: 'только навыки, которыми владеете',
        },
        {
            id: 'bardic-versatility', n: 'Многогранность барда', en: 'Bardic Versatility', book: 'tce', opt: 'swaps',
            note: 'замены записаны у выборов: swap asi-tce у заговоров и Компетентности',
        },
        { id: 'font-of-inspiration', n: 'Источник вдохновения', en: 'Font of Inspiration', lifts: ['bardic-inspiration'], mods: [{ k: 'back.bardic-inspiration.short', v: 'max(1, mod.cha)' }], note: 'возвращаются все: столько же, сколько всего использований' },
        {
            id: 'countercharm', n: 'Контрочарование', en: 'Countercharm',
            acts: [{
                    id: 'countercharm', n: 'Контрочарование', cost: 'action',
                    eff: { id: 'countercharm', dur: 'next-turn-end', end: 'incapacitated', mods: [{ k: 'adv.save', if: 'vs:charmed|frightened' }] },
                    note: 'и дружественным существам в 30 футах, которые вас слышат; кончается, если вы недееспособны, лишены голоса или прервали сами',
                }],
        },
        {
            id: 'magical-secrets', n: 'Тайны магии', en: 'Magical Secrets',
            choose: [{ id: 'magical-secrets', n: 'Тайны магии', from: { spells: { lists: ALL_LISTS, lvl: 'slot+0' } }, count: { 10: 2, 14: 2, 18: 2 }, swap: 'level', swapWith: 'bard-spells', swapFrom: { spells: { lists: [BARD], lvl: 'slot' } } }],
        },
        { id: 'superior-inspiration', n: 'Превосходное вдохновение', en: 'Superior Inspiration', lifts: ['bardic-inspiration'], mods: [{ k: 'back.bardic-inspiration.init-empty', v: 1 }] },
    ],
    sub: { n: 'Коллегия бардов', at: 3 },
};
