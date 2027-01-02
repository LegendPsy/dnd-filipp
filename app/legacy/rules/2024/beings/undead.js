// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/undead.js
import { act, after, either, hit, multi, save, shot, trait, CLIMB, GHOSTLY, LEGEND_RES, NARROW, SAP, SUN } from './make.js';
export const undead = [
    {
        alt: 'zombie', page: 346, srd: true, ac: 8, hp: '2d8 + 6', hpAvg: 15, speed: { walk: 20 }, ab: [13, 6, 16, 3, 6, 5], saves: { wis: 0 }, imm: ['poi'], cimm: ['exhaustion', 'poisoned'],
        senses: { darkvision: 60 }, cr: .25, note: 'понимает общий и ещё один язык, но не говорит',
        traits: [trait('fortitude', 'Стойкость нежити', 'урон опустил до 0 (не излучение и не крит): спасбросок Телосложения Сл 5 + урон, успех — остаётся 1 хит', { prop: { fort: true } })],
        actions: [hit('slam', 'Удар', 3, [['1d8 + 1', 'blunt']])],
    },
    {
        alt: 'skeleton', page: 282, srd: true, ac: 14, hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30 }, ab: [10, 16, 15, 6, 8, 5], imm: ['poi'], vuln: ['blunt'], cimm: ['exhaustion', 'poisoned'],
        senses: { darkvision: 60 }, cr: .25, note: 'понимает общий и ещё один язык, но не говорит',
        actions: [hit('shortsword', 'Короткий меч', 5, [['1d6 + 3', 'pierce']]), shot('shortbow', 'Короткий лук', 5, 80, [['1d6 + 3', 'pierce']], { long: 320 })],
    },
    {
        alt: 'ghoul', page: 132, srd: true, ac: 12, hp: '5d8', hpAvg: 22, speed: { walk: 30 }, ab: [13, 15, 10, 7, 10, 6], imm: ['poi'], cimm: ['charmed', 'exhaustion', 'poisoned'],
        senses: { darkvision: 60 }, langs: ['common'], cr: 1,
        actions: [
            multi(['bite', 2]),
            hit('bite', 'Укус', 4, [['1d6 + 2', 'pierce'], ['1d6', 'necro']]),
            hit('claw', 'Коготь', 4, [['1d4 + 2', 'slash']], { save: { ab: 'con', dc: 10 }, cond: [{ id: 'paralyzed', dur: '1 round' }], note: 'цель, если она не нежить и не эльф, спасается Телосложением Сл 10 или парализована до конца своего следующего хода' }),
        ],
    },
    {
        alt: 'ghast', page: 130, srd: true, ac: 13, hp: '8d8', hpAvg: 36, speed: { walk: 30 }, ab: [16, 17, 10, 11, 10, 8], saves: { wis: 2 }, res: ['necro'], imm: ['poi'],
        cimm: ['charmed', 'exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['common'], cr: 2,
        traits: [trait('stench', 'Зловоние', 'начал ход в 5 футах от него: Телосложение Сл 10, провал — отравлен до начала своего следующего хода, успех — сутки не действует')],
        actions: [
            hit('bite', 'Укус', 5, [['1d8 + 3', 'pierce'], ['2d8', 'necro']]),
            hit('claw', 'Коготь', 5, [['2d6 + 3', 'slash']], { save: { ab: 'con', dc: 10 }, cond: [{ id: 'paralyzed', dur: '1 round' }], note: 'цель, если она не нежить, спасается Телосложением Сл 10 или парализована до конца своего следующего хода' }),
        ],
    },
    {
        alt: 'wight', page: 332, srd: true, ac: 14, hp: '11d8 + 33', hpAvg: 82, speed: { walk: 30 }, ab: [15, 14, 16, 10, 13, 15], skills: { perception: 3, stealth: 4 }, res: ['necro'],
        imm: ['poi'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['common'], cr: 3, init: 4, note: 'знает ещё один язык',
        traits: [SUN],
        actions: [
            ...either([['sword', 2]], [['sword', 1], ['bow', 1]], [['bow', 2]], [['sword', 1], ['drain', 1]], [['bow', 1], ['drain', 1]]),
            hit('sword', 'Мёртвый меч', 4, [['1d8 + 2', 'slash'], ['1d8', 'necro']]),
            shot('bow', 'Мёртвый лук', 4, 150, [['1d8 + 2', 'pierce'], ['1d8', 'necro']], { long: 600 }),
            save('drain', 'Высасывание жизни', 'con', 13, [['1d8 + 2', 'necro']], { note: `одно существо в 5 футах; ${SAP()}; убитый так гуманоид через сутки встаёт зомби под властью умертвия (не больше двенадцати)` }),
        ],
    },
    {
        alt: 'specter', page: 290, srd: true, ac: 12, hp: '5d8', hpAvg: 22, speed: { walk: 30, fly: 50, hover: true }, ab: [1, 14, 11, 10, 10, 11],
        res: ['acid', 'blunt', 'cold', 'fire', 'elec', 'pierce', 'slash', 'snd'], imm: ['necro', 'poi'],
        cimm: ['charmed', 'exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60 }, cr: 1,
        note: 'понимает общий и ещё один язык, но не говорит',
        traits: [GHOSTLY, SUN],
        actions: [hit('drain', 'Высасывание жизни', 4, [['2d6', 'necro']], { note: SAP() })],
    },
    {
        alt: 'mummy', page: 219, srd: true, ac: 11, hp: '9d8 + 18', hpAvg: 58, speed: { walk: 20 }, ab: [16, 8, 15, 6, 12, 12], saves: { wis: 3 }, imm: ['necro', 'poi'], vuln: ['fire'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'], senses: { darkvision: 60 }, langs: ['common'], cr: 3, note: 'знает ещё два языка',
        actions: [
            multi(['fist', 2], ['glare', 1]),
            hit('fist', 'Гниющий кулак', 5, [['1d10 + 3', 'blunt'], ['3d6', 'necro']], { note: 'цель проклята: не лечится, максимум хитов сам не восстанавливается и каждые сутки меньше ещё на 3к6; упал до 0 от этого удара — умер и рассыпался пылью' }),
            after('rot', 'Мумийная гниль: раз в сутки', [['3d6', 'none']], 'на столько меньше максимум хитов проклятого за каждые сутки'),
            save('glare', 'Жуткий взгляд', 'wis', 11, [], { range: 60, cond: [{ id: 'frightened', dur: '1 round' }], note: 'одно видимое существо: провал — испугано до конца следующего хода мумии, успех — сутки не боится' }),
        ],
    },
    {
        alt: 'shadow', page: 272, srd: true, ac: 12, hp: '5d8 + 5', hpAvg: 27, speed: { walk: 40 }, ab: [6, 14, 13, 6, 10, 8], skills: { stealth: 6 },
        res: ['acid', 'cold', 'fire', 'elec', 'snd'], imm: ['necro', 'poi'], vuln: ['rad'],
        cimm: ['exhaustion', 'frightened', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60 }, cr: .5,
        traits: [
            NARROW,
            trait('sun', 'Слабость к солнцу', 'под солнечным светом помеха на атаки, проверки и спасброски', { mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.check', if: 'light:sun' }] }),
        ],
        actions: [
            hit('drain', 'Вытягивание силы', 4, [['1d6 + 2', 'necro']], { note: 'Сила цели меньше на 1к4, на 0 она умирает; из убитого так гуманоида через 1к4 часа встаёт новая тень' }),
            after('weak', 'Сколько Силы', [['1d4', 'none']], 'на столько меньше Сила цели, в которую попала тень'),
        ],
        bonus: [act('shadow-stealth', 'Тень в тени', 'bonus', 'Засада, если стоит в тусклом свете или темноте')],
    },
    {
        alt: 'vampire', page: 317, srd: true, ac: 16, hp: '23d8 + 92', hpAvg: 195, speed: { walk: 40, climb: 40 }, ab: [18, 18, 18, 17, 15, 18], saves: { dex: 9, con: 9, wis: 7, cha: 9 },
        skills: { perception: 7, stealth: 9 }, res: ['necro'], senses: { darkvision: 120 }, langs: ['common'], cr: 13, init: 14, note: 'знает ещё два языка',
        traits: [
            LEGEND_RES(3),
            trait('misty-escape', 'Бегство туманом', 'на 0 хитов вне места упокоения сам становится туманом, а не может — уничтожен; за 2 часа должен вернуться в место упокоения, там час лежит парализованный и получает 1 хит'),
            CLIMB,
            trait('vampire-weaknesses', 'Слабости вампира', 'не входит в жильё без приглашения; кончил ход в текучей воде — 20 кислотой; кол в сердце, когда он недееспособен в месте упокоения, парализует; начал ход на солнце — 20 излучением, и там атаки и проверки с помехой', { mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.check', if: 'light:sun' }] }),
        ],
        actions: [
            multi(['strike', 2], ['bite', 1], 'только в своём облике'),
            hit('strike', 'Могильный удар', 9, [['1d8 + 4', 'blunt'], ['2d6', 'necro']], { grab: ['large', 14], note: 'только в своём облике; рук две: держит сразу двоих' }),
            save('bite', 'Укус', 'con', 17, [['1d4 + 4', 'pierce'], ['3d8', 'necro']], { note: `в своём облике или облике мыши; согласное, схваченное, опутанное или недееспособное существо в 5 футах; ${SAP('некротический урон')}, а вампир на столько же лечится; похороненный гуманоид на следующем закате встаёт отродьем вампира` }),
        ],
        bonus: [
            act('shape', 'Смена облика', 'bonus', 'не на солнце и не в текучей воде: Крошечная летучая мышь (ходит 5, летает 30 футов, не говорит), облако тумана (ходит 5, летает 20 футов; не действует, проходит всюду, где проходит воздух, сопротивление любому урону, кроме урона от солнца) или снова свой облик'),
            save('charm', 'Чары', 'wis', 17, [], { cost: 'bonus', recharge: 5, range: 30, cond: [{ id: 'charmed', dur: '24 h' }], note: 'накладывает «Очарование личности» без компонентов, на сутки: очарованный согласен на укус, и урон укуса чары не снимает' }),
        ],
        legendary: { n: 3, acts: [
                act('deathless', 'Бессмертный удар', 'auto', 'проходит до половины скорости и бьёт «Могильным ударом»', { atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '1d8 + 4', t: 'blunt' }, { d: '2d6', t: 'necro' }], cond: [{ id: 'grappled' }] }),
                save('beguile', 'Повелеть', 'wis', 17, [], { cost: 'auto', range: 60, note: 'накладывает «Приказ» без компонентов; снова — не раньше начала своего следующего хода' }),
            ] },
    },
];
