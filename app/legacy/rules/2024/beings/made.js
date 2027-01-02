// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/made.js
import { act, either, hit, mix, multi, save, shot, trait, FLYBY, IMMUTABLE, MAGIC_RES, REGEN, RUN, SAP } from './make.js';
export const made = [
    {
        alt: 'griffon', page: 159, srd: true, ac: 12, hp: '7d10 + 21', hpAvg: 59, speed: { walk: 30, fly: 80 }, ab: [18, 15, 16, 2, 13, 8], skills: { perception: 5 }, senses: { darkvision: 60 },
        cr: 2,
        actions: [multi(['rend', 2]), hit('rend', 'Раздирание', 6, [['1d8 + 4', 'pierce']], { grab: ['medium', 14] })],
    },
    {
        alt: 'peryton', page: 238, ac: 13, hp: '6d8 + 6', hpAvg: 33, speed: { walk: 20, fly: 60 }, ab: [16, 12, 13, 9, 12, 10], skills: { perception: 5, stealth: 3 }, cr: 2, init: 3,
        note: 'понимает общий и эльфийский, но не говорит',
        traits: [FLYBY, RUN({ a: 'gore', feet: 30, dmg: ['2d8', 'pierce'] })],
        actions: [
            multi(['gore', 1], ['talons', 1]),
            hit('gore', 'Бодание', 5, [['1d8 + 3', 'pierce']]),
            hit('talons', 'Когти', 5, [['2d4 + 3', 'pierce']], { note: 'опустил хиты гуманоида до 0 — вырвал сердце, и тот умирает' }),
        ],
    },
    {
        alt: 'homunculus', page: 172, srd: true, ac: 13, hp: '1d4 + 2', hpAvg: 4, speed: { walk: 20, fly: 40 }, ab: [4, 15, 14, 10, 10, 7], saves: { wis: 2, cha: 0 }, imm: ['poi'],
        cimm: ['charmed', 'poisoned'], senses: { darkvision: 60 }, cr: 0, note: 'понимает общий и ещё один язык, но не говорит',
        traits: [trait('bond', 'Телепатическая связь', 'пока вы на одном плане, говорите мысленно')],
        actions: [
            hit('bite', 'Укус', 4, [['1', 'pierce']], { save: { ab: 'con', dc: 12 }, cond: [{ id: 'poisoned', dur: '1 round' }], note: 'спасбросок Телосложения Сл 12: провал — отравлен до конца следующего хода гомункула; провал на 5 и больше — отравлен на минуту и всё это время без сознания, пока не получит урон' }),
        ],
    },
    {
        alt: 'roc', page: 261, srd: true, ac: 15, hp: '16d20 + 80', hpAvg: 248, speed: { walk: 20, fly: 120 }, ab: [28, 10, 20, 3, 10, 9], saves: { dex: 4, wis: 4 }, skills: { perception: 8 },
        cr: 11, init: 8,
        actions: [
            ...either([['beak', 2]], [['beak', 1], ['talons', 1]]),
            hit('beak', 'Клюв', 13, [['3d12 + 9', 'pierce']], { reach: 10 }),
            hit('talons', 'Когти', 13, [['4d6 + 9', 'slash']], { grab: ['huge', 19] }),
        ],
        bonus: [act('swoop', 'Унести и бросить', 'bonus', 'держит кого-то: пролетает до половины скорости полёта, не провоцируя атак, и бросает его', { recharge: 5 })],
    },
    {
        alt: 'clay-golem', page: 72, srd: true, ac: 14, hp: '13d10 + 52', hpAvg: 123, speed: { walk: 20 }, ab: [20, 9, 18, 3, 8, 1], res: ['blunt', 'pierce', 'slash'],
        imm: ['acid', 'poi', 'psy'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60 }, langs: ['common'], cr: 9, init: 3,
        note: 'знает ещё один язык',
        traits: [
            trait('acid-absorption', 'Поглощение кислоты', 'кислота не ранит, а лечит на столько же', { prop: { absorb: { t: 'acid' } } }),
            trait('berserk', 'Неистовство', 'начал ход с половиной хитов или меньше: бросьте к6, на 6 впадает в неистовство и бьёт ближайшего, кого видит, а никого нет — ломает предметы; проходит, когда хитов снова больше половины'),
            IMMUTABLE,
            MAGIC_RES,
        ],
        actions: [
            ...either([['slam', 2]], [['slam', 3]]),
            hit('slam', 'Удар', 9, [['1d10 + 5', 'blunt'], ['1d12', 'acid']], { note: SAP('полученный урон кислотой') + '; третий удар за ход — только после «Ускорения»' }),
        ],
        bonus: [act('haste', 'Ускорение', 'bonus', 'Рывок и Отход сразу; в этот ход бьёт трижды', { recharge: 5 })],
    },
    {
        alt: 'flesh-golem', page: 121, srd: true, ac: 9, hp: '15d8 + 60', hpAvg: 127, speed: { walk: 30 }, ab: [19, 9, 18, 6, 10, 5], imm: ['elec', 'poi'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60 }, cr: 5, note: 'понимает общий и ещё один язык, но не говорит',
        traits: [
            trait('aversion-of-fire', 'Боится огня', 'получил урон огнём — помеха на атаки и проверки характеристик до конца своего следующего хода'),
            trait('berserk', 'Неистовство', 'начал ход с половиной хитов или меньше: бросьте к6, на 6 впадает в неистовство и бьёт ближайшего, кого видит, а никого нет — ломает предметы; создатель в 60 футах действием может успокоить его до начала следующего хода: Харизма (Убеждение) Сл 15'),
            IMMUTABLE,
            trait('lightning-absorption', 'Поглощение молний', 'электричество не ранит, а лечит на столько же', { prop: { absorb: { t: 'elec' } } }),
            MAGIC_RES,
        ],
        actions: [multi(['slam', 2]), hit('slam', 'Удар', 7, [['2d8 + 4', 'blunt'], ['1d8', 'elec']])],
    },
    {
        alt: 'iron-golem', page: 181, srd: true, ac: 20, hp: '24d10 + 120', hpAvg: 252, speed: { walk: 30 }, ab: [24, 9, 20, 3, 11, 1], imm: ['fire', 'poi', 'psy'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 120 }, cr: 16, init: 9, note: 'понимает общий и ещё два языка, но не говорит',
        traits: [trait('fire-absorption', 'Поглощение огня', 'огонь не ранит, а лечит на столько же', { prop: { absorb: { t: 'fire' } } }), IMMUTABLE, MAGIC_RES],
        actions: [
            ...mix(2, 'blade', 'bolt'),
            hit('blade', 'Рука-клинок', 12, [['3d8 + 7', 'slash'], ['3d6', 'fire']], { reach: 10 }),
            shot('bolt', 'Огненный снаряд', 10, 120, [['8d8', 'fire']]),
            save('breath', 'Ядовитое дыхание', 'con', 18, [['10d10', 'poi']], { half: true, recharge: 6, area: { shape: 'cone', size: 60 } }),
        ],
    },
    {
        alt: 'stone-golem', page: 301, srd: true, ac: 18, hp: '21d10 + 105', hpAvg: 220, speed: { walk: 30 }, ab: [22, 9, 20, 3, 11, 1], imm: ['poi', 'psy'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 120 }, cr: 10, init: 3, note: 'понимает общий и ещё два языка, но не говорит',
        traits: [IMMUTABLE, MAGIC_RES],
        actions: [...mix(2, 'slam', 'bolt'), hit('slam', 'Удар', 10, [['2d8 + 6', 'blunt'], ['2d8', 'force']]), shot('bolt', 'Силовой снаряд', 9, 120, [['4d10', 'force']])],
        bonus: [
            save('slow', 'Замедление', 'wis', 17, [], { cost: 'bonus', recharge: 5, range: 120, note: 'накладывает заклинание «Замедление» без компонентов, держит концентрацию: до шести существ в кубе 40 футов' }),
        ],
    },
    {
        alt: 'shield-guardian', page: 277, srd: true, ac: 17, hp: '15d10 + 60', hpAvg: 142, speed: { walk: 30 }, ab: [18, 8, 18, 7, 10, 3], imm: ['poi'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { blindsight: 10, darkvision: 60 }, cr: 7,
        note: 'понимает приказы на любом языке, но не говорит',
        traits: [
            trait('bound', 'Связь с амулетом', 'владелец амулета может позвать его мысленно откуда угодно на том же плане; в 60 футах от владельца половина урона владельца (вверх) достаётся стражу'),
            trait('spell-storing', 'Хранит заклинание', 'владелец амулета в 5 футах накладывает на него заклинание 4 круга или ниже: оно хранится внутри, и страж может наложить его потом один раз; новое вытесняет прежнее'),
        ],
        actions: [multi(['fist', 2]), hit('fist', 'Кулак', 7, [['2d6 + 4', 'blunt'], ['2d6', 'force']], { reach: 10 }), REGEN(10)],
        reactions: [act('protection', 'Защита', 'reaction', 'по владельцу амулета в 5 футах попали: +5 к его КД, и против этого удара тоже, до начала следующего хода стража', { when: 'ally-hit' })],
    },
];
