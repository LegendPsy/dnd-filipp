// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/undead.js
const SUN = (id) => ({ id, n: 'Чувствительность к солнцу', mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.skill-perception', if: 'light:sun & sense:sight' }], note: 'под солнечным светом помеха на атаки и на Мудрость (Восприятие), если проверка полагается на зрение' });
export const undead = [
    {
        id: 'skeleton', n: 'Скелет', en: 'Skeleton', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'le',
        ac: 13, acNote: 'обрывки доспеха', hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30 },
        ab: { str: 10, dex: 14, con: 15, int: 6, wis: 8, cha: 5 },
        vuln: ['blunt'], imm: ['poi'], cimm: ['exhaustion', 'poisoned'],
        senses: { darkvision: 60, pp: 9 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'skeleton-shortsword', n: 'Короткий меч', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'pierce' }] },
            { id: 'skeleton-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 4, range: 80, dmg: [{ d: '1d6 + 2', t: 'pierce' }], note: 'дальность 80/320 футов' },
        ],
        note: 'понимает языки, которые знал при жизни, но не говорит',
    },
    {
        id: 'ghoul', n: 'Гуль', en: 'Ghoul', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ce',
        ac: 12, hp: '5d8', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 13, dex: 15, con: 10, int: 7, wis: 10, cha: 6 },
        imm: ['poi'], cimm: ['charmed', 'exhaustion', 'poisoned'],
        senses: { darkvision: 60, pp: 10 }, langs: ['common'], cr: 1, xp: 200,
        actions: [
            { id: 'ghoul-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 2, reach: 5, dmg: [{ d: '2d6 + 2', t: 'pierce' }] },
            { id: 'ghoul-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, save: { ab: 'con', dc: 10 }, cond: [{ id: 'paralyzed', dur: '1 min' }], dmg: [{ d: '2d4 + 2', t: 'slash' }], note: 'цель — не эльф и не нежить — спасается Телосложением Сл 10 или парализована на минуту; повторяет спасбросок в конце каждого своего хода' },
        ],
    },
    {
        id: 'ghast', n: 'Вурдалак', en: 'Ghast', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ce',
        ac: 13, hp: '8d8', hpAvg: 36, speed: { walk: 30 },
        ab: { str: 16, dex: 17, con: 10, int: 11, wis: 10, cha: 8 },
        res: ['necro'], imm: ['poi'], cimm: ['charmed', 'exhaustion', 'poisoned'],
        senses: { darkvision: 60, pp: 10 }, langs: ['common'], cr: 2, xp: 450,
        traits: [
            { id: 'ghast-stench', n: 'Смрад', note: 'кто начал ход в 5 футах — спасбросок Телосложения Сл 10, провал — отравлен до начала своего следующего хода; успех — сутки не боится этого смрада' },
            { id: 'ghast-defiance', n: 'Упорство против изгнания', note: 'он и гули в 30 футах с преимуществом спасаются от изгнания нежити' },
        ],
        actions: [
            { id: 'ghast-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '2d8 + 3', t: 'pierce' }] },
            { id: 'ghast-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, save: { ab: 'con', dc: 10 }, cond: [{ id: 'paralyzed', dur: '1 min' }], dmg: [{ d: '2d6 + 3', t: 'slash' }], note: 'цель — не нежить — спасается Телосложением Сл 10 или парализована на минуту; повторяет спасбросок в конце каждого своего хода' },
        ],
    },
    {
        id: 'wight', n: 'Умертвие', en: 'Wight', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ne',
        ac: 14, acNote: 'проклёпанный кожаный доспех', hp: '6d8 + 18', hpAvg: 45, speed: { walk: 30 },
        ab: { str: 15, dex: 14, con: 16, int: 10, wis: 13, cha: 15 },
        skills: { perception: 3, stealth: 4 },
        res: ['necro'], imm: ['poi'], cimm: ['exhaustion', 'poisoned'],
        senses: { darkvision: 60, pp: 13 }, langs: ['common'], cr: 3, xp: 700, note: 'говорит на языках, которые знало при жизни (Общий стоит как самый частый)',
        traits: [
            { id: 'wight-nonmagic', prop: { nm: { but: 'silver' } }, n: 'Мёртвая плоть', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия, кроме посеребрённого' },
            SUN('wight-sun'),
        ],
        actions: [
            { id: 'wight-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'wight-longsword', n: 2 }], note: 'две атаки длинным мечом' },
            { id: 'wight-multi-drain', n: 'Мультиатака с высасыванием', cost: 'action', multi: [{ a: 'wight-longsword', n: 1 }, { a: 'wight-drain', n: 1 }], note: 'вместо одной из двух атак мечом — Высасывание жизни' },
            { id: 'wight-multi-bow', n: 'Мультиатака луком', cost: 'action', multi: [{ a: 'wight-longbow', n: 2 }], note: 'две атаки длинным луком' },
            { id: 'wight-drain', n: 'Высасывание жизни', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, save: { ab: 'con', dc: 13 }, dmg: [{ d: '1d6 + 2', t: 'necro' }], note: 'цель спасается Телосложением Сл 13 или её максимум хитов уменьшается на полученный урон до продолжительного отдыха; на 0 максимума — умирает; убитый гуманоид через 24 часа встаёт зомби под властью умертвия (не больше 12)' },
            { id: 'wight-longsword', n: 'Длинный меч', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'slash' }], onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d10 + 2', t: 'slash' }] }], note: 'двумя руками — 1к10 + 2' },
            { id: 'wight-longbow', n: 'Длинный лук', cost: 'action', atk: 'ranged-weapon', hit: 4, range: 150, dmg: [{ d: '1d8 + 2', t: 'pierce' }], note: 'дальность 150/600 футов' },
        ],
    },
    {
        id: 'specter', n: 'Призрак', en: 'Specter', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ce',
        ac: 12, hp: '5d8', hpAvg: 22, speed: { walk: 0, fly: 50, hover: true },
        ab: { str: 1, dex: 14, con: 11, int: 10, wis: 10, cha: 11 },
        res: ['acid', 'cold', 'fire', 'elec', 'snd'], imm: ['necro', 'poi'], cimm: ['charmed', 'exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'],
        senses: { darkvision: 60, pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'specter-nonmagic', prop: { nm: {} }, n: 'Призрачная плоть', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия' },
            { id: 'specter-incorporeal', n: 'Бестелесное движение', note: 'проходит сквозь существ и предметы, как через труднопроходимую местность; закончив ход внутри предмета, получает 1к10 урона силовым полем' },
            SUN('specter-sun'),
        ],
        actions: [
            { id: 'specter-drain', n: 'Вытягивание жизни', cost: 'action', atk: 'melee-spell', hit: 4, reach: 5, dmg: [{ d: '3d6', t: 'necro' }], save: { ab: 'con', dc: 10 }, note: 'цель спасается Телосложением Сл 10 или её максимум хитов уменьшается на полученный урон до продолжительного отдыха; на 0 максимума умирает' },
            { id: 'specter-stuck', n: 'Закончил ход внутри предмета', cost: 'free', dmg: [{ d: '1d10', t: 'force' }], note: 'урон самому призраку; запишите его в «Хиты»' },
        ],
        note: 'понимает языки, которые знал при жизни, но не говорит',
    },
    {
        id: 'mummy', n: 'Мумия', en: 'Mummy', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'le',
        ac: 11, acNote: 'природный доспех', hp: '9d8 + 18', hpAvg: 58, speed: { walk: 20 },
        ab: { str: 16, dex: 8, con: 15, int: 6, wis: 10, cha: 12 }, saves: { wis: 2 },
        vuln: ['fire'], imm: ['necro', 'poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'],
        senses: { darkvision: 60, pp: 10 }, langs: ['common'], cr: 3, xp: 700,
        traits: [{ id: 'mummy-nonmagic', prop: { nm: {} }, n: 'Высохшая плоть', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия' }],
        actions: [
            { id: 'mummy-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'mummy-glare', n: 1 }, { a: 'mummy-fist', n: 1 }], note: 'Жуткий взгляд и удар гниющим кулаком' },
            { id: 'mummy-fist', n: 'Гниющий кулак', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, save: { ab: 'con', dc: 12 }, dmg: [{ d: '2d6 + 3', t: 'blunt' }, { d: '3d6', t: 'necro' }], note: 'цель спасается Телосложением Сл 12 или проклята мумийной гнилью: не лечится, максимум хитов −3к6 каждые 24 часа, на 0 — умирает прахом; снимает «Снятие проклятия» и подобная магия' },
            { id: 'mummy-glare', n: 'Жуткий взгляд', cost: 'action', range: 60, save: { ab: 'wis', dc: 11 }, cond: [{ id: 'frightened' }], note: 'существо в 60 футах, которое мумия видит: спасбросок Мудрости, провал — испугано до конца следующего хода мумии, провал на 5 и больше — ещё и парализовано на то же время; успех — сутки не боится взгляда мумий и мумий-лордов' },
            { id: 'mummy-rot', n: 'Мумийная гниль: раз в сутки', cost: 'free', dmg: [{ d: '3d6', t: 'none' }], note: 'на столько меньше максимум хитов проклятого за каждые 24 часа; на 0 он умирает прахом' },
        ],
        note: 'говорит на языках, которые знала при жизни (Общий стоит как самый частый)',
    },
];
