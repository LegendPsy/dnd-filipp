// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/celestials.js
import { act, day, either, hit, multi, save, trait, AMPHIBIOUS, LEGEND_RES, MAGIC_RES, REBORN, TELE } from './make.js';
export const celestials = [
    {
        alt: 'pseudodragon', page: 249, srd: true, ac: 14, hp: '3d4 + 3', hpAvg: 10, speed: { walk: 15, fly: 60 }, ab: [6, 15, 13, 10, 12, 10], skills: { perception: 5, stealth: 4 },
        senses: { blindsight: 10, darkvision: 60 }, cr: .25, note: 'понимает общий и драконий, но не говорит',
        traits: [MAGIC_RES],
        actions: [
            multi(['bite', 2]),
            hit('bite', 'Укус', 4, [['1d4 + 2', 'pierce']]),
            save('sting', 'Жало', 'con', 12, [['2d4', 'poi']], { cond: [{ id: 'poisoned', dur: '1 h' }, { id: 'unconscious' }], note: 'одно видимое существо в 5 футах: провал — отравлено на час и, пока отравлено, без сознания; будит урон или сосед действием' }),
        ],
    },
    {
        alt: 'pegasus', page: 235, srd: true, ac: 12, hp: '7d10 + 21', hpAvg: 59, speed: { walk: 60, fly: 90 }, ab: [18, 15, 16, 10, 15, 13], saves: { dex: 4, con: 5, wis: 4, cha: 3 },
        skills: { perception: 6 }, cr: 2, note: 'понимает небесный, общий, эльфийский и сильван, но не говорит',
        actions: [hit('hooves', 'Копыта', 6, [['1d6 + 4', 'blunt'], ['2d4', 'rad']])],
    },
    {
        alt: 'couatl', page: 82, srd: true, ac: 19, hp: '8d8 + 24', hpAvg: 60, speed: { walk: 30, fly: 90 }, ab: [16, 20, 17, 18, 20, 18], saves: { con: 5, wis: 7 },
        res: ['blunt', 'pierce', 'slash'], imm: ['psy', 'rad'], senses: { truesight: 120 }, cr: 4, note: 'говорит на всех языках',
        magic: { ab: 'wis', dc: 15, mod: 5, comp: 'без компонентов', list: { 0: ['detect-evil-and-good', 'detect-magic', 'detect-thoughts', 'shapechange'], 1: ['create-food-and-water', 'dream', 'greater-restoration', 'scrying', 'sleep'] }, note: { shapechange: 'только зверь или гуманоид; без концентрации и без временных хитов' } },
        traits: [TELE(120), trait('mind', 'Защищённый разум', 'его мысли не прочесть ничем, и мысленно с ним говорят, только когда он позволит')],
        actions: [
            hit('bite', 'Укус', 7, [['1d12 + 5', 'pierce']], { cond: [{ id: 'poisoned', dur: '1 round' }], note: 'цель отравлена до конца следующего хода существа' }),
            save('constrict', 'Сжатие', 'str', 15, [['1d6 + 5', 'blunt']], { grab: ['medium', 13, 'restrained'], note: 'одна видимая цель в 5 футах' }),
        ],
        bonus: [act('divine-aid', 'Божественная помощь', 'bonus', 'накладывает без компонентов одно из: «Благословение», «Малое восстановление», «Убежище»', day(2))],
    },
    {
        alt: 'unicorn', page: 313, srd: true, ac: 12, hp: '13d10 + 26', hpAvg: 97, speed: { walk: 50 }, ab: [18, 14, 15, 11, 17, 16], imm: ['poi'], cimm: ['charmed', 'paralyzed', 'poisoned'],
        senses: { darkvision: 60 }, langs: ['celestial', 'elvish', 'sylvan'], cr: 5, init: 8,
        magic: { ab: 'cha', dc: 14, mod: 3, comp: 'без компонентов', list: { 0: ['detect-evil-and-good', 'druidcraft'], 1: ['calm-emotions', 'dispel-evil-and-good', 'entangle', 'pass-without-trace', 'word-of-recall'] } },
        traits: [TELE(120), LEGEND_RES(3), MAGIC_RES],
        actions: [multi(['hooves', 1], ['horn', 1]), hit('hooves', 'Копыта', 7, [['2d6 + 4', 'blunt']]), hit('horn', 'Сияющий рог', 7, [['1d10 + 4', 'rad']])],
        bonus: [act('blessing', 'Благословение единорога', 'bonus', 'касается рогом другого существа: «Лечение ран» или «Малое восстановление»', { ...day(3), heal: '2d8 + 3' })],
        legendary: { n: 3, acts: [
                act('charging-horn', 'Рывок рогом', 'auto', 'проходит до половины скорости, не провоцируя атак, и бьёт «Сияющим рогом»', { atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d10 + 4', t: 'rad' }] }),
                act('shield', 'Мерцающий щит', 'auto', 'себе или видимому существу в 60 футах: 3к6 временных хитов и +2 к КД до конца следующего хода единорога; снова — не раньше начала своего следующего хода', { thp: '3d6' }),
            ] },
    },
    {
        alt: 'adult-gold-dragon', page: 145, srd: true, ac: 19, hp: '18d12 + 126', hpAvg: 243, speed: { walk: 40, fly: 80, swim: 40 }, ab: [27, 14, 25, 16, 15, 24], saves: { dex: 8, wis: 8 },
        skills: { insight: 8, perception: 14, persuasion: 13, stealth: 8 }, imm: ['fire'], senses: { blindsight: 60, darkvision: 120 }, langs: ['common', 'draconic'], cr: 17, init: 14,
        magic: { ab: 'cha', dc: 21, hit: 13, mod: 7, list: { 0: ['detect-magic', 'guiding-bolt@2', 'shapechange'], 1: ['flame-strike', 'zone-of-truth'] }, note: { shapechange: 'только зверь или гуманоид; без концентрации и без временных хитов' } },
        traits: [AMPHIBIOUS, LEGEND_RES(3)],
        actions: [
            ...either([['rend', 3]], [['rend', 2], ['guiding-bolt', 1]], [['rend', 2], ['weak-breath', 1]]),
            hit('rend', 'Раздирание', 14, [['2d8 + 8', 'slash'], ['1d8', 'fire']], { reach: 10 }),
            save('fire-breath', 'Огненное дыхание', 'dex', 21, [['12d10', 'fire']], { half: true, recharge: 5, area: { shape: 'cone', size: 60 } }),
            save('weak-breath', 'Ослабляющее дыхание', 'str', 21, [], { area: { shape: 'cone', size: 60 }, note: 'провал — на минуту помеха на броски Силы, а урон цели меньше на 1к6; повторяет спасбросок в конце каждого своего хода' }),
        ],
        legendary: { n: 3, acts: [
                save('banish', 'Изгнать', 'cha', 21, [['3d6', 'force']], { cost: 'auto', range: 120, cond: [{ id: 'incapacitated', dur: '1 round' }], note: 'одно видимое существо: провал — ещё и заперто на безвредном плане до начала следующего хода дракона; снова — не раньше начала его следующего хода' }),
                act('guiding-light', 'Направляющий свет', 'auto', 'накладывает «Направляющий снаряд» 2 круга: следующая атака по цели с преимуществом', { atk: 'ranged-spell', hit: 13, range: 120, dmg: [{ d: '5d6', t: 'rad' }] }),
                act('pounce', 'Бросок', 'auto', 'проходит до половины скорости и бьёт «Раздиранием»', { atk: 'melee-weapon', hit: 14, reach: 10, dmg: [{ d: '2d8 + 8', t: 'slash' }, { d: '1d8', t: 'fire' }] }),
            ] },
    },
    {
        alt: 'deva', page: 97, srd: true, ac: 17, hp: '27d8 + 108', hpAvg: 229, speed: { walk: 30, fly: 90, hover: true }, ab: [18, 18, 18, 17, 20, 20], saves: { wis: 9, cha: 9 },
        skills: { insight: 9, perception: 9 }, res: ['rad'], cimm: ['charmed', 'exhaustion', 'frightened'], senses: { darkvision: 120 }, cr: 10, note: 'говорит на всех языках',
        magic: { ab: 'cha', dc: 17, mod: 5, list: { 0: ['detect-evil-and-good', 'shapechange'], 1: ['commune', 'raise-dead'] }, note: { shapechange: 'только зверь или гуманоид; без концентрации и без временных хитов' } },
        traits: [TELE(120), REBORN('exalted'), MAGIC_RES],
        actions: [multi(['mace', 2]), hit('mace', 'Святая булава', 8, [['1d6 + 4', 'blunt'], ['4d8', 'rad']])],
        bonus: [act('divine-aid', 'Божественная помощь', 'bonus', 'накладывает одно из: «Лечение ран», «Малое восстановление», «Снятие проклятья»', { ...day(2), heal: '2d8 + 5' })],
    },
    {
        alt: 'planetar', page: 245, srd: true, ac: 19, hp: '21d10 + 147', hpAvg: 262, speed: { walk: 40, fly: 120, hover: true }, ab: [24, 20, 24, 19, 22, 25],
        saves: { str: 12, con: 12, wis: 11, cha: 12 }, skills: { perception: 11 }, res: ['rad'], cimm: ['charmed', 'exhaustion', 'frightened'], senses: { truesight: 120 }, cr: 16, init: 10,
        note: 'говорит на всех языках',
        magic: { ab: 'cha', dc: 20, mod: 7, list: { 0: ['detect-evil-and-good'], 1: ['commune', 'control-weather', 'dispel-evil-and-good', 'raise-dead'] } },
        traits: [TELE(120), trait('divine-awareness', 'Божественное чутьё', 'слышит ложь и знает, что это ложь'), REBORN('exalted'), MAGIC_RES],
        actions: [
            ...either([['sword', 3]], [['holy-burst', 2]]),
            hit('sword', 'Сияющий меч', 12, [['2d6 + 7', 'slash'], ['4d8', 'rad']], { reach: 10 }),
            save('holy-burst', 'Святая вспышка', 'dex', 20, [['7d6', 'rad']], { half: true, range: 120, area: { shape: 'sphere', size: 20 }, note: 'только враги' }),
        ],
        bonus: [act('divine-aid', 'Божественная помощь', 'bonus', 'накладывает одно из: «Лечение ран», «Невидимость», «Малое восстановление», «Снятие проклятья»', { ...day(2), heal: '2d8 + 7' })],
    },
    {
        alt: 'solar', page: 288, srd: true, ac: 21, hp: '22d10 + 176', hpAvg: 297, speed: { walk: 50, fly: 150, hover: true }, ab: [26, 22, 26, 25, 25, 30], skills: { perception: 14 },
        imm: ['poi', 'rad'], cimm: ['charmed', 'exhaustion', 'frightened', 'poisoned'], senses: { truesight: 120 }, cr: 21, init: 20, note: 'говорит на всех языках',
        magic: { ab: 'cha', dc: 25, mod: 10, list: { 0: ['detect-evil-and-good'], 1: ['commune', 'control-weather', 'dispel-evil-and-good', 'resurrection'] } },
        traits: [TELE(120), trait('divine-awareness', 'Божественное чутьё', 'слышит ложь и знает, что это ложь'), REBORN('exalted'), LEGEND_RES(4), MAGIC_RES],
        actions: [
            ...either([['sword', 2]], [['sword', 1], ['bow', 1]]),
            hit('sword', 'Летающий меч', 15, [['4d6 + 8', 'slash'], ['8d8', 'rad']], { reach: 10, far: 120 }),
            save('bow', 'Убийственный лук', 'dex', 21, [['4d8 + 6', 'pierce'], ['8d8', 'rad']], { range: 600, note: 'одно видимое существо: хитов 100 или меньше — умирает, иначе урон' }),
        ],
        bonus: [act('divine-aid', 'Божественная помощь', 'bonus', 'накладывает одно из: «Лечение ран» 2 круга, «Малое восстановление», «Снятие проклятья»', { ...day(3), heal: '4d8 + 10' })],
        legendary: { n: 3, acts: [
                save('blinding-gaze', 'Слепящий взгляд', 'con', 25, [], { cost: 'auto', range: 120, cond: [{ id: 'blinded', dur: '1 min' }], note: 'одно видимое существо; снова — не раньше начала своего следующего хода' }),
                save('radiant-teleport', 'Сияющий телепорт', 'dex', 25, [['2d10', 'rad']], { half: true, cost: 'auto', note: 'переносится до 60 футов на свободное место, которое видит; каждый в 10 футах от нового места получает урон' }),
            ] },
    },
    {
        alt: 'ancient-blue-dragon', page: 50, srd: true, ac: 22, hp: '26d20 + 208', hpAvg: 481, speed: { walk: 40, burrow: 40, fly: 80 }, ab: [29, 10, 27, 18, 17, 25], saves: { dex: 7, wis: 10 },
        skills: { perception: 17, stealth: 7 }, imm: ['elec'], senses: { blindsight: 60, darkvision: 120 }, langs: ['common', 'draconic'], cr: 23, init: 14,
        magic: { ab: 'cha', dc: 22, mod: 7, list: { 0: ['detect-magic', 'invisibility', 'mage-hand', 'shatter@3'], 1: ['scrying', 'sending'] } },
        traits: [LEGEND_RES(4)],
        actions: [
            ...either([['rend', 3]], [['rend', 2], ['shatter', 1]]),
            hit('rend', 'Раздирание', 16, [['2d8 + 9', 'slash'], ['2d10', 'elec']], { reach: 15 }),
            save('lightning-breath', 'Дыхание молнией', 'dex', 23, [['16d10', 'elec']], { half: true, recharge: 5, area: { shape: 'line', size: 120 }, note: 'ширина 10 футов' }),
        ],
        legendary: { n: 3, acts: [
                act('cloaked-flight', 'Незримый полёт', 'auto', 'накладывает на себя «Невидимость» и пролетает до половины скорости; снова — не раньше начала своего следующего хода', { cond: [{ id: 'invisible' }] }),
                save('sonic-boom', 'Громовой хлопок', 'con', 22, [['4d8', 'snd']], { half: true, cost: 'auto', range: 60, area: { shape: 'sphere', size: 10 }, note: 'накладывает «Дребезги» 3 круга; снова — не раньше начала своего следующего хода' }),
                act('tail-swipe', 'Взмах хвостом', 'auto', 'бьёт «Раздиранием»', { atk: 'melee-weapon', hit: 16, reach: 15, dmg: [{ d: '2d8 + 9', t: 'slash' }, { d: '2d10', t: 'elec' }] }),
            ] },
    },
    {
        alt: 'ancient-red-dragon', page: 256, srd: true, ac: 22, hp: '26d20 + 234', hpAvg: 507, speed: { walk: 40, climb: 40, fly: 80 }, ab: [30, 10, 29, 18, 15, 27], saves: { dex: 7, wis: 9 },
        skills: { perception: 16, stealth: 7 }, imm: ['fire'], senses: { blindsight: 60, darkvision: 120 }, langs: ['common', 'draconic'], cr: 24, init: 14,
        magic: { ab: 'cha', dc: 23, hit: 15, mod: 8, list: { 0: ['command@2', 'detect-magic', 'scorching-ray@3'], 1: ['fireball@6', 'scrying'] } },
        traits: [LEGEND_RES(4)],
        actions: [
            ...either([['rend', 3]], [['rend', 2], ['scorching-ray', 1]]),
            hit('rend', 'Раздирание', 17, [['2d8 + 10', 'slash'], ['3d6', 'fire']], { reach: 15 }),
            save('fire-breath', 'Огненное дыхание', 'dex', 24, [['26d6', 'fire']], { half: true, recharge: 5, area: { shape: 'cone', size: 90 } }),
        ],
        legendary: { n: 3, acts: [
                save('presence', 'Властный взгляд', 'wis', 23, [], { cost: 'auto', range: 60, note: 'накладывает «Приказ» 2 круга: два существа; снова — не раньше начала своего следующего хода' }),
                act('fiery-rays', 'Огненные лучи', 'auto', 'накладывает «Палящий луч» 3 круга: четыре луча, каждый бросают отдельно; снова — не раньше начала своего следующего хода', { atk: 'ranged-spell', hit: 15, range: 120, dmg: [{ d: '2d6', t: 'fire' }] }),
                act('pounce', 'Бросок', 'auto', 'проходит до половины скорости и бьёт «Раздиранием»', { atk: 'melee-weapon', hit: 17, reach: 15, dmg: [{ d: '2d8 + 10', t: 'slash' }, { d: '3d6', t: 'fire' }] }),
            ] },
    },
    {
        alt: true, id: 'sphinx-of-wonder', n: 'Сфинкс чудес', en: 'Sphinx of Wonder', type: 'celestial', size: 'tiny', align: 'lg', page: 291, srd: true, ac: 13, hp: '7d4 + 7', hpAvg: 24,
        speed: { walk: 20, fly: 40 }, ab: [6, 17, 13, 15, 12, 11], skills: { arcana: 4, religion: 4, stealth: 5 }, res: ['necro', 'psy', 'rad'], senses: { darkvision: 60 },
        langs: ['celestial', 'common'], cr: 1,
        traits: [MAGIC_RES],
        actions: [hit('rend', 'Раздирание', 5, [['1d4 + 3', 'slash'], ['2d6', 'rad']])],
        reactions: [act('ingenuity', 'Вспышка смекалки', 'reaction', 'он или кто-то в 30 футах делает проверку характеристики или спасбросок: +2 к броску', { ...day(2), when: 'other-roll' })],
    },
];
