// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/druid/class.js
import { FAMILIAR } from '../../spells/level1.js';
const COLS = {
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
};
export const WILD_FORM = { kind: 'wild', from: { type: 'beast' }, cr: 'x.wild_cr', swim: 'x.wild_swim', fly: 'x.wild_fly', hours: 'clvl / 2' };
export const druid = {
    id: 'druid', n: 'Друид', en: 'Druid', book: 'phb', page: 64, srd: true,
    hd: 8,
    saves: ['int', 'wis'],
    prof: {
        armor: ['light', 'medium', 'shield'],
        weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'],
        tools: ['herbalism-kit'],
    },
    skills: { n: 2, from: ['arcana', 'animals', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] },
    multi: { need: { score: { wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'] } },
    equip: [
        { or: [[{ id: 'shield' }], [{ any: 'simple' }]] },
        { or: [[{ id: 'scimitar' }], [{ any: 'simple-melee' }]] },
        { id: 'leather-armor' }, { id: 'explorers-pack' }, { any: 'druid-focus' },
    ],
    gold: '2d4 * 10',
    cast: { ab: 'wis', kind: 'prepared', slots: 'full', list: 'druid', focus: 'druid', ritual: 'prepared', prep: 'max(1, mod.wis + clvl)' },
    cols: COLS,
    levels: {
        1: ['druidic', 'spellcasting-druid', 'druid-extra-spells'],
        2: ['wild-shape', 'druid-circle', 'wild-companion'],
        4: ['wild-shape-improvement', 'asi', 'cantrip-versatility'],
        8: ['wild-shape-improvement', 'asi'],
        12: ['asi'],
        16: ['asi'],
        18: ['timeless-body', 'beast-spells'],
        19: ['asi'],
        20: ['archdruid'],
    },
    feats: [
        { id: 'druidic', n: 'Друидический язык', en: 'Druidic', mods: [{ k: 'lang.druidic' }], note: 'друиды не носят доспехи и щиты из металла (запрет класса, не правило ядра)' },
        {
            id: 'spellcasting-druid', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [{ id: 'druid-cantrips', n: 'Заговоры', from: { spells: { lists: ['druid'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' }],
        },
        {
            id: 'druid-extra-spells', n: 'Дополнительные заклинания друида', en: 'Additional Druid Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список друида: у заклинаний пометка listsOpt: druid',
        },
        {
            id: 'wild-shape', n: 'Дикий облик', en: 'Wild Shape',
            mods: [{ k: 'x.wild_cr', v: 0.25 }],
            res: [{ id: 'wild-shape', n: 'Дикий облик', max: 2, on: 'short' }],
            acts: [{ id: 'wild-shape', n: 'Дикий облик', cost: 'action', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' }],
        },
        {
            id: 'wild-shape-improvement', n: 'Улучшение дикого облика', en: 'Wild Shape Improvement', lifts: ['wild-shape'],
            mods: [{ k: 'x.wild_cr', v: 'step(clvl, 4:0.5, 8:1)' }, { k: 'x.wild_swim', v: 1 }, { k: 'x.wild_fly', v: 'step(clvl, 4:0, 8:1)' }],
        },
        { id: 'druid-circle', n: 'Круг друидов', en: 'Druid Circle', note: 'выбор подкласса на 2 уровне (LevelEntry.sub); умения на 2, 6, 10, 14 уровнях' },
        {
            id: 'wild-companion', n: 'Дикий спутник', en: 'Wild Companion', book: 'tce', opt: 'tce',
            acts: [{ id: 'wild-companion', n: 'Дикий спутник', cost: 'action', pay: [{ res: 'wild-shape' }], summon: { ...FAMILIAR, as: ['fey'] }, note: 'Поиск фамильяра без материальных компонентов; фамильяр — всегда фея; держится часы, равные половине уровня друида' }],
        },
        {
            id: 'cantrip-versatility', n: 'Универсальность заговоров', en: 'Cantrip Versatility', book: 'tce', opt: 'swaps',
            note: 'замена записана у выбора заговоров: swap asi-tce',
        },
        { id: 'timeless-body', n: 'Безвременное тело', en: 'Timeless Body', mods: [{ k: 'immune.aging' }], note: 'стареет в 10 раз медленнее' },
        { id: 'beast-spells', n: 'Заклинания зверя', en: 'Beast Spells', lifts: ['wild-shape'], mods: [{ k: 'cast.form' }], note: 'материальные компоненты в облике по-прежнему нужны' },
        {
            id: 'archdruid', n: 'Архидруид', en: 'Archdruid', lifts: ['wild-shape'], hook: 'archdruid',
            mods: [{ k: 'free.wild-shape' }],
            note: 'компоненты V, S и M без цены у заклинаний друида не нужны',
        },
    ],
    sub: { n: 'Круг друидов', at: 2 },
};
