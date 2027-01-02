// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/fighter/archetypes-phb.js
import { FIGHTER_STYLES } from '../../options/fighting-styles.js';
const FIGHTER = 'fighter';
export const champion = {
    id: 'champion', n: 'Чемпион', en: 'Champion', book: 'phb', page: 72, srd: true, cls: FIGHTER,
    levels: { 3: ['improved-critical'], 7: ['remarkable-athlete'], 10: ['additional-fighting-style'], 15: ['superior-critical'], 18: ['survivor'] },
    feats: [
        { id: 'improved-critical', n: 'Улучшенные критические попадания', en: 'Improved Critical', mods: [{ k: 'crit.range', v: 19, if: 'atk:weapon' }], note: 'только атаки оружием' },
        {
            id: 'remarkable-athlete', n: 'Выдающийся атлет', en: 'Remarkable Athlete',
            mods: [{ k: 'check.half.up.str' }, { k: 'check.half.up.dex' }, { k: 'check.half.up.con' }, { k: 'jump.run', v: 'max(0, mod.str)' }],
            note: 'прыжок в длину с разбега дальше на модификатор Силы (футы)',
        },
        {
            id: 'additional-fighting-style', n: 'Дополнительный боевой стиль', en: 'Additional Fighting Style',
            choose: [{ id: 'champion-style', n: 'Дополнительный боевой стиль', from: { grp: 'fighting-style', only: FIGHTER_STYLES }, swap: 'asi-tce' }],
        },
        { id: 'superior-critical', n: 'Превосходные критические попадания', en: 'Superior Critical', mods: [{ k: 'crit.range', v: 18, if: 'atk:weapon' }], note: 'только атаки оружием' },
        {
            id: 'survivor', n: 'Уцелевший', en: 'Survivor',
            acts: [{ id: 'survivor', n: 'Уцелевший', cost: 'auto', when: 'turn-start', if: 'hp:half', tgt: { self: 'only' }, heal: '5 + mod.con', note: 'не срабатывает при 0 хитов' }],
        },
    ],
};
export const battleMaster = {
    id: 'battle-master', n: 'Мастер боевых искусств', en: 'Battle Master', book: 'phb', page: 73, cls: FIGHTER,
    levels: { 3: ['combat-superiority', 'student-of-war'], 7: ['know-your-enemy'], 10: ['improved-combat-superiority'], 15: ['relentless-bm'], 18: ['improved-combat-superiority'] },
    feats: [
        {
            id: 'combat-superiority', n: 'Боевое превосходство', en: 'Combat Superiority',
            res: [{ id: 'superiority-dice', n: 'Кости превосходства', max: 'step(clvl, 3:4, 7:5, 15:6)', on: 'short', die: 'step(clvl, 3:8, 10:10, 18:12)' }],
            choose: [{ id: 'maneuvers', n: 'Приёмы', from: { grp: 'maneuver' }, count: { 3: 3, 7: 2, 10: 2, 15: 2 }, swap: ['learn', 'asi-tce'] }],
        },
        { id: 'student-of-war', n: 'Ученик войны', en: 'Student of War', choose: [{ id: 'student-of-war', n: 'Инструменты ремесленника', from: { tools: 'artisan' } }] },
        {
            id: 'know-your-enemy', n: 'Познай своего врага', en: 'Know Your Enemy',
            acts: [{ id: 'know-your-enemy', n: 'Познай своего врага', cost: '1 min', note: 'Сила, Ловкость, Телосложение, КД, текущие хиты, всего уровней класса, уровней воина — два на выбор' }],
        },
        { id: 'improved-combat-superiority', n: 'Улучшенное боевое превосходство', en: 'Improved Combat Superiority', note: 'кость растёт: формула die у запаса superiority-dice (к10 на 10, к12 на 18)' },
        { id: 'relentless-bm', n: 'Неослабевающий', en: 'Relentless', lifts: ['combat-superiority'], mods: [{ k: 'back.superiority-dice.init-empty', v: 1 }] },
    ],
};
const EK_SCHOOLS = ['abjuration', 'evocation'];
export const eldritchKnight = {
    id: 'eldritch-knight', n: 'Мистический рыцарь', en: 'Eldritch Knight', book: 'phb', page: 74, cls: FIGHTER,
    cast: { ab: 'int', kind: 'known', slots: 'third', list: 'wizard', from: 3, ritual: false },
    levels: { 3: ['spellcasting-ek', 'weapon-bond'], 7: ['war-magic'], 10: ['eldritch-strike'], 15: ['arcane-charge'], 18: ['improved-war-magic'] },
    feats: [
        {
            id: 'spellcasting-ek', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [
                { id: 'ek-cantrips', n: 'Заговоры волшебника', from: { spells: { lists: ['wizard'], lvl: [0] } }, count: { 3: 2, 10: 1 } },
                {
                    id: 'ek-spells', n: 'Заклинания волшебника (ограждение, воплощение)', from: { spells: { lists: ['wizard'], lvl: 'slot', school: EK_SCHOOLS } },
                    count: { 3: 2, 4: 1, 7: 1, 10: 1, 11: 1, 13: 1, 16: 1, 19: 1 }, swap: 'level',
                },
                { id: 'ek-spells-any', n: 'Заклинание волшебника любой школы', from: { spells: { lists: ['wizard'], lvl: 'slot' } }, count: { 3: 1, 8: 1, 14: 1, 20: 1 }, swap: 'level', swapWith: 'ek-spells' },
            ],
        },
        {
            id: 'weapon-bond', n: 'Связь с оружием', en: 'Weapon Bond',
            acts: [
                { id: 'weapon-bond-ritual', n: 'Связать оружие', cost: '1 h', note: 'до двух связанных; третье — разорвать связь с одним' },
                { id: 'weapon-bond-summon', n: 'Призвать связанное оружие', cost: 'bonus', note: 'оружие на том же плане перемещается в руку' },
            ],
        },
        {
            id: 'war-magic', n: 'Боевая магия', en: 'War Magic',
            acts: [{ id: 'war-magic', n: 'Атака после заговора', cost: 'bonus', afterAct: 'cantrip', afterAny: 18, grant: { n: 1, only: 'weapon' }, note: 'одна атака оружием; в этот ход вы действием наложили заговор; с 18 уровня — любое заклинание' }],
        },
        { id: 'eldritch-strike', n: 'Мистический удар', en: 'Eldritch Strike', acts: [{ id: 'eldritch-strike', n: 'Мистический удар', cost: 'auto', when: 'my-hit', if: 'atk:weapon', note: 'следующий спасбросок цели от вашего заклинания до конца вашего следующего хода — с помехой' }] },
        { id: 'arcane-charge', n: 'Волшебный рывок', en: 'Arcane Charge', lifts: ['action-surge'], acts: [{ id: 'arcane-charge', n: 'Волшебный рывок', cost: 'free', if: 'did:action-surge', range: 30, note: 'только вместе со Всплеском действий, до или после дополнительного действия' }] },
        { id: 'improved-war-magic', n: 'Улучшенная боевая магия', en: 'Improved War Magic', note: 'атака бонусным действием после любого заклинания, наложенного действием (Боевая магия)' },
    ],
};
