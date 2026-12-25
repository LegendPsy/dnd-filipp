// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/fiends.js
import { innate } from './innate.js';
const INNATE = {
    babau: innate('babau', { ab: 'wis', dc: 11, mod: 1 }, { 0: ['darkness', 'dispel-magic', 'fear', 'heat-metal', 'levitate'] }),
    barlgura: innate('barlgura', { ab: 'wis', dc: 13, mod: 2 }, { 1: ['entangle', 'phantasmal-force'], 2: ['disguise-self', 'invisibility'] }, { invisibility: 'только на себя; кончается, когда он атакует или накладывает заклинание' }),
    glabrezu: innate('glabrezu', { ab: 'int', dc: 16, mod: 4 }, { 0: ['darkness', 'detect-magic', 'dispel-magic'], 1: ['confusion', 'fly', 'power-word-stun'] }),
    yochlol: innate('yochlol', { ab: 'cha', dc: 14, mod: 2 }, { 0: ['detect-thoughts', 'web'], 1: ['dominate-person'] }),
};
const RES = ['cold', 'fire', 'elec'];
const NONMAGIC = (id) => ({ id, prop: { nm: {} }, n: 'Шкура исчадия', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' });
const MAGICRES = (id) => ({ id, prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' });
const MAGICWEAP = (id) => ({ id, prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' });
const TELE = (id, feet = 120) => ({ id, n: `Телепатия ${feet} футов`, note: 'мысленно говорит с существами, понимающими Язык Бездны' });
const after = (id, n, dmg, note, o = {}) => ({ id, n, cost: 'free', dmg, note, ...o });
const melee = (id, n, hit, dmg, o = {}) => ({ id, n, cost: 'action', atk: 'melee-weapon', hit, reach: 5, dmg, ...o });
export const fiends = [
    {
        id: 'manes', n: 'Манес', en: 'Manes', book: 'mm', size: 'small', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 9, acNote: 'природный доспех', hp: '2d6 + 2', hpAvg: 9, speed: { walk: 20 },
        ab: { str: 10, dex: 9, con: 13, int: 3, wis: 8, cha: 4 }, res: RES, imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'],
        senses: { darkvision: 60, pp: 9 }, cr: 0.125, xp: 25,
        traits: [{ id: 'manes-speech', n: 'Понимает Язык Бездны', note: 'понимает Язык Бездны, но не говорит' }],
        actions: [melee('manes-claws', 'Когти', 2, [{ d: '2d4', t: 'slash' }])],
    },
    {
        id: 'dretch', n: 'Дретч', en: 'Dretch', book: 'mm', srd: true, size: 'small', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 11, acNote: 'природный доспех', hp: '4d6 + 4', hpAvg: 18, speed: { walk: 20 },
        ab: { str: 11, dex: 11, con: 12, int: 5, wis: 8, cha: 3 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 60, pp: 9 }, langs: ['abyssal'], cr: 0.25, xp: 50,
        traits: [{ id: 'dretch-telepathy', n: 'Телепатия 60 футов', note: 'мысленно говорит с существами, понимающими Язык Бездны' }],
        actions: [
            { id: 'dretch-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dretch-bite', n: 1 }, { a: 'dretch-claws', n: 1 }], note: 'укус и когти' },
            melee('dretch-bite', 'Укус', 2, [{ d: '1d6', t: 'pierce' }]),
            melee('dretch-claws', 'Когти', 2, [{ d: '2d4', t: 'slash' }]),
            { id: 'dretch-cloud', n: 'Зловонное облако', cost: 'action', use: { n: 1, on: 'long' }, area: { shape: 'sphere', size: 10 }, save: { ab: 'con', dc: 11 }, cond: [{ id: 'poisoned' }], note: 'раз в день: облако газа радиусом 10 футов на минуту (лёгкая скрытость); начавший там ход спасается Телосложением или отравлен до начала своего следующего хода и может в свой ход делать только действие или только бонусное действие, без реакций' },
        ],
    },
    {
        id: 'rutterkin', n: 'Руттеркин', en: 'Rutterkin', book: 'mtf', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 12, hp: '5d8 + 15', hpAvg: 37, speed: { walk: 20 },
        ab: { str: 14, dex: 15, con: 17, int: 5, wis: 12, cha: 6 }, res: RES, imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'],
        senses: { darkvision: 120, pp: 11 }, cr: 2, xp: 450,
        traits: [
            { id: 'rutterkin-speech', n: 'Понимает Язык Бездны', note: 'понимает Язык Бездны, но не говорит' },
            { id: 'rutterkin-fear', n: 'Парализующий ужас', note: 'не-демон, начавший ход в 30 футах от трёх и более руттеркинов, спасается Мудростью Сл 11 (с помехой, если их шесть и больше): успех — неуязвим к этому страху 24 часа, провал — испуган и опутан на минуту, повторяя спасбросок в конце своих ходов' },
        ],
        actions: [{
                ...melee('rutterkin-bite', 'Укус', 4, [{ d: '3d6 + 2', t: 'pierce' }]), save: { ab: 'con', dc: 13 }, cond: [{ id: 'poisoned' }],
                note: 'и спасбросок Телосложения Сл 13 против болезни или отравлен: после каждого продолжительного отдыха повторяет спасбросок; умерший отравленным становится живым абиссальным несчастным (вернуть может только исполнение желания)',
            }],
    },
    {
        id: 'bulezau', n: 'Булезау', en: 'Bulezau', book: 'mtf', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 14, acNote: 'природный доспех', hp: '7d8 + 21', hpAvg: 52, speed: { walk: 40 },
        ab: { str: 15, dex: 14, con: 17, int: 8, wis: 9, cha: 6 }, res: RES, imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'],
        senses: { darkvision: 120, pp: 9 }, langs: ['abyssal'], cr: 3, xp: 700,
        traits: [
            TELE('bulezau-telepathy', 60),
            { id: 'bulezau-rot', n: 'Гнилостное присутствие', note: 'не-демон, начавший ход в 30 футах от булезау, спасается Телосложением Сл 13 или получает 1к6 некротического урона плюс 1 за каждого булезау в 30 футах от него' },
            { id: 'bulezau-leap', n: 'Прыжок с места', note: 'прыгает в длину на 20 футов и в высоту на 10, даже без разбега' },
            { id: 'bulezau-sure', n: 'Твёрдо стоит на ногах', mods: [{ k: 'adv.save-str', if: 'vs:prone' }, { k: 'adv.save-dex', if: 'vs:prone' }], note: 'преимущество на спасброски Силы и Ловкости против того, что собьёт с ног' },
        ],
        actions: [{
                ...melee('bulezau-tail', 'Колючий хвост', 4, [{ d: '1d12 + 2', t: 'pierce' }]), save: { ab: 'con', dc: 13 }, cond: [{ id: 'poisoned' }],
                note: 'и спасбросок Телосложения Сл 13 против болезни или отравлен (нарывы, гниющая кожа): раз в сутки повторяет спасбросок; провал — максимум хитов меньше на 1к8, при 0 умирает',
            },
            { id: 'bulezau-rot-harm', n: 'Гнилостное присутствие', cost: 'free', save: { ab: 'con', dc: 13 }, dmg: [{ d: '1d6 + 1', t: 'necro' }], note: 'не-демон начал ход в 30 футах; если булезау рядом с ним несколько, прибавьте по 1 за каждого следующего' },
            after('bulezau-disease', 'Болезнь: раз в сутки', [{ d: '1d8', t: 'none' }], 'больной провалил ежедневный спасбросок: на столько меньше максимум его хитов')],
    },
    {
        id: 'babau', n: 'Бабау', en: 'Babau', book: 'vgm', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 16, acNote: 'природный доспех', hp: '11d8 + 33', hpAvg: 82, speed: { walk: 40 },
        ab: { str: 19, dex: 16, con: 16, int: 11, wis: 12, cha: 13 }, skills: { perception: 5, stealth: 5 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 120, pp: 15 }, langs: ['abyssal'], cr: 4, xp: 1100,
        traits: [
            NONMAGIC('babau-nonmagic'),
            ...INNATE.babau.traits,
        ],
        actions: [
            { id: 'babau-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'babau-claw', n: 2 }, { a: 'babau-gaze', n: 1 }], note: 'две рукопашные атаки и до или после них Ослабляющий взгляд' },
            { id: 'babau-multi-spear', n: 'Мультиатака копьём', cost: 'action', multi: [{ a: 'babau-spear', n: 2 }, { a: 'babau-gaze', n: 1 }], note: 'два удара копьём и Ослабляющий взгляд' },
            { id: 'babau-multi-both', n: 'Мультиатака когтем и копьём', cost: 'action', multi: [{ a: 'babau-claw', n: 1 }, { a: 'babau-spear', n: 1 }, { a: 'babau-gaze', n: 1 }], note: 'коготь, копьё и Ослабляющий взгляд' },
            melee('babau-claw', 'Коготь', 6, [{ d: '1d8 + 4', t: 'slash' }]),
            melee('babau-spear', 'Копьё', 6, [{ d: '1d6 + 4', t: 'pierce' }], { note: 'двумя руками в ближнем бою 1к8 + 4; метание 20/60 футов', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d8 + 4', t: 'pierce' }] }] }),
            { id: 'babau-gaze', n: 'Ослабляющий взгляд', cost: 'action', range: 20, save: { ab: 'con', dc: 13 }, note: 'видимая цель в 20 футах спасается Телосложением: провал — на минуту наносит половину урона оружием, использующим Силу; повторяет спасбросок в конце каждого своего хода' },
            ...INNATE.babau.actions,
        ],
    },
    {
        id: 'shadow-demon', n: 'Теневой демон', en: 'Shadow Demon', book: 'mm', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 13, hp: '12d8 + 12', hpAvg: 66, speed: { walk: 30, fly: 30 },
        ab: { str: 1, dex: 17, con: 12, int: 14, wis: 13, cha: 14 }, saves: { dex: 5, cha: 4 }, skills: { stealth: 7 },
        res: ['acid', 'fire', 'necro', 'snd'], imm: ['cold', 'elec', 'poi'], vuln: ['rad'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained'],
        senses: { darkvision: 120, pp: 11 }, langs: ['abyssal'], cr: 4, xp: 1100,
        traits: [
            NONMAGIC('shadow-demon-nonmagic'),
            TELE('shadow-demon-telepathy'),
            { id: 'shadow-demon-incorporeal', n: 'Бестелесное движение', note: 'проходит сквозь существ и предметы, как через трудную местность; закончив ход внутри предмета, получает 1к10 урона силовым полем' },
            { id: 'shadow-demon-light', n: 'Боязнь света', mods: [{ k: 'dis.attack', if: 'light:bright|sun' }, { k: 'dis.skill-perception', if: 'light:bright|sun & sense:sight' }], note: 'при ярком свете помеха на атаки и на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [melee('shadow-demon-claws', 'Когти', 5, [{ d: '2d6 + 3', t: 'psy' }], { onHit: [{ id: 'adv', n: 'с преимуществом', adv: true, dmg: [{ d: '4d6 + 3', t: 'psy' }] }], note: 'если у демона было преимущество на бросок атаки — 4к6 + 3 психической энергии' }),
            after('shadow-demon-stuck', 'Закончил ход внутри предмета', [{ d: '1d10', t: 'force' }], 'урон самому демону; запишите его в «Хиты»')],
        bonus: [{ id: 'shadow-demon-stealth', n: 'Теневая скрытность', cost: 'bonus', note: 'только в тусклом свете или темноте: прячется (Засада) бонусным действием' }],
    },
    {
        id: 'barlgura', n: 'Барлгура', en: 'Barlgura', book: 'mm', size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '8d10 + 24', hpAvg: 68, speed: { walk: 40, climb: 40 },
        ab: { str: 18, dex: 15, con: 16, int: 7, wis: 14, cha: 9 }, saves: { dex: 5, con: 6 }, skills: { perception: 5, stealth: 5 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { blindsight: 30, darkvision: 120, pp: 15 }, langs: ['abyssal'], cr: 5, xp: 1800,
        traits: [
            TELE('barlgura-telepathy'),
            { id: 'barlgura-reckless', n: 'Безрассудство', note: 'в начале своего хода может получить преимущество на все рукопашные атаки оружием в этом ходу, но атаки по нему до начала его следующего хода тоже с преимуществом' },
            { id: 'barlgura-leap', n: 'Прыжок с разбега', note: 'с разбега прыгает в длину на 40 футов и в высоту на 20' },
            ...INNATE.barlgura.traits,
        ],
        actions: [
            { id: 'barlgura-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'barlgura-bite', n: 1 }, { a: 'barlgura-fist', n: 2 }], note: 'укус и два удара кулаком' },
            melee('barlgura-bite', 'Укус', 7, [{ d: '2d6 + 4', t: 'pierce' }]),
            melee('barlgura-fist', 'Кулак', 7, [{ d: '1d10 + 4', t: 'blunt' }]),
            ...INNATE.barlgura.actions,
            after('barlgura-phantasm', 'Воображаемая сила: вред', [{ d: '1d6', t: 'psy' }], 'раз в раунд, если выдумка опасна и цель рядом с ней'),
        ],
    },
    {
        id: 'chasme', n: 'Часма', en: 'Chasme', book: 'mm', size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '13d10 + 13', hpAvg: 84, speed: { walk: 20, fly: 60 },
        ab: { str: 15, dex: 15, con: 12, int: 11, wis: 14, cha: 10 }, saves: { dex: 5, wis: 5 }, skills: { perception: 5 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { blindsight: 10, darkvision: 120, pp: 15 }, langs: ['abyssal'], cr: 6, xp: 2300,
        traits: [
            TELE('chasme-telepathy'),
            { id: 'chasme-drone', n: 'Жужжание', note: 'демоны к нему неуязвимы; любой другой, начавший ход в 30 футах и слышащий жужжание, спасается Телосложением Сл 12 или засыпает на 10 минут (просыпается от урона или если окропить святой водой); спасшийся или проснувшийся неуязвим к жужжанию 24 часа' },
            MAGICRES('chasme-magic-res'),
            { id: 'chasme-climb', n: 'Паучье лазание', note: 'лазает по любым поверхностям, в том числе вверх ногами по потолку, без проверок' },
        ],
        actions: [{
                ...melee('chasme-proboscis', 'Хоботок', 5, [{ d: '4d6 + 2', t: 'pierce' }, { d: '7d6', t: 'necro' }]),
                note: 'и 7к6 некротического урона; максимум хитов цели уменьшается на столько же до окончания продолжительного отдыха (или высшего восстановления); при 0 цель умирает',
            }],
    },
    {
        id: 'vrock', n: 'Врок', en: 'Vrock', book: 'mm', srd: true, size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '11d10 + 44', hpAvg: 104, speed: { walk: 40, fly: 60 },
        ab: { str: 17, dex: 15, con: 18, int: 8, wis: 13, cha: 8 }, saves: { dex: 5, wis: 4, cha: 2 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 120, pp: 11 }, langs: ['abyssal'], cr: 6, xp: 2300,
        traits: [
            NONMAGIC('vrock-nonmagic'),
            TELE('vrock-telepathy'),
            MAGICRES('vrock-magic-res'),
        ],
        actions: [
            { id: 'vrock-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'vrock-beak', n: 1 }, { a: 'vrock-talons', n: 1 }], note: 'клюв и когти' },
            melee('vrock-beak', 'Клюв', 6, [{ d: '2d6 + 3', t: 'pierce' }]),
            melee('vrock-talons', 'Когти', 6, [{ d: '2d10 + 3', t: 'slash' }]),
            { id: 'vrock-spores', n: 'Споры', cost: 'action', recharge: 6, area: { shape: 'sphere', size: 15 }, save: { ab: 'con', dc: 14 }, cond: [{ id: 'poisoned' }], note: 'облако ядовитых спор радиусом 15 футов: каждый спасается Телосложением или отравлен и в начале каждого своего хода получает 1к10 яда; повторяет спасбросок в конце хода; святая вода на цель прекращает' },
            after('vrock-spores-harm', 'Споры растут', [{ d: '1d10', t: 'poi' }], 'в начале каждого хода того, кого отравили Споры'),
            { id: 'vrock-screech', n: 'Оглушающий визг', cost: 'action', use: { n: 1, on: 'long' }, area: { shape: 'sphere', size: 20 }, save: { ab: 'con', dc: 14 }, cond: [{ id: 'stunned' }], note: 'раз в день: каждый не-демон в 20 футах, слышащий визг, спасается Телосложением или ошеломлён до конца следующего хода врока' },
        ],
    },
    {
        id: 'armanite', n: 'Арманит', en: 'Armanite', book: 'mtf', size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 16, acNote: 'природный доспех', hp: '8d10 + 40', hpAvg: 84, speed: { walk: 60 },
        ab: { str: 21, dex: 18, con: 21, int: 8, wis: 12, cha: 13 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 120, pp: 11 }, langs: ['abyssal'], cr: 7, xp: 2900,
        traits: [TELE('armanite-telepathy'), MAGICRES('armanite-magic-res'), MAGICWEAP('armanite-magic-weapons')],
        actions: [
            { id: 'armanite-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'armanite-hooves', n: 1 }, { a: 'armanite-claws', n: 1 }, { a: 'armanite-tail', n: 1 }], note: 'копыта, когти и зазубренный хвост' },
            melee('armanite-hooves', 'Копыта', 8, [{ d: '2d6 + 5', t: 'blunt' }]),
            melee('armanite-claws', 'Когти', 8, [{ d: '2d4 + 5', t: 'slash' }]),
            melee('armanite-tail', 'Зазубренный хвост', 8, [{ d: '2d10 + 5', t: 'slash' }], { reach: 10 }),
            { id: 'armanite-lance', n: 'Копьё молнии', cost: 'action', recharge: 5, area: { shape: 'line', size: 60 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '6d8', t: 'elec' }], note: 'молния линией 60 футов шириной 10' },
        ],
    },
    {
        id: 'maurezhi', n: 'Маурежи', en: 'Maurezhi', book: 'mtf', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '16d8 + 16', hpAvg: 88, speed: { walk: 30 },
        ab: { str: 14, dex: 17, con: 12, int: 11, wis: 12, cha: 15 }, skills: { deception: 5 }, res: [...RES, 'necro'], imm: ['poi'], cimm: ['charmed', 'exhaustion', 'poisoned'],
        senses: { darkvision: 120, pp: 11 }, langs: ['abyssal', 'elvish'], cr: 7, xp: 2900,
        traits: [
            NONMAGIC('maurezhi-nonmagic'),
            TELE('maurezhi-telepathy'),
            { id: 'maurezhi-form', n: 'Чужой облик', note: 'принимает облик любого съеденного Среднего гуманоида на 1к6 дней, облик постепенно гниёт' },
            MAGICRES('maurezhi-magic-res'),
        ],
        actions: [
            { id: 'maurezhi-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'maurezhi-bite', n: 1 }, { a: 'maurezhi-claws', n: 1 }], note: 'укус и когти' },
            { ...melee('maurezhi-bite', 'Укус', 6, [{ d: '2d10 + 3', t: 'pierce' }]), note: 'у гуманоида Харизма снижена на 1к4 до окончания короткого или продолжительного отдыха; при 0 он умирает и через сутки встаёт гулем' },
            after('maurezhi-hunger', 'Укус: Харизма гуманоида', [{ d: '1d4', t: 'none' }], 'на столько меньше Харизма укушенного гуманоида до конца короткого или продолжительного отдыха'),
            { ...melee('maurezhi-claws', 'Когти', 6, [{ d: '2d8 + 3', t: 'slash' }]), save: { ab: 'con', dc: 12 }, cond: [{ id: 'paralyzed', dur: '1 min' }], note: 'и существо не нежить спасается Телосложением Сл 12 или парализовано на минуту (повтор в конце каждого своего хода)' },
            { id: 'maurezhi-raise', n: 'Поднять гуля', cost: 'action', recharge: 5, range: 30, note: 'мёртвый гуль или гаст в 30 футах оживает со всеми хитами' },
        ],
    },
    {
        id: 'hezrou', n: 'Хезру', en: 'Hezrou', book: 'mm', srd: true, size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 16, acNote: 'природный доспех', hp: '13d10 + 65', hpAvg: 136, speed: { walk: 30 },
        ab: { str: 19, dex: 17, con: 20, int: 5, wis: 12, cha: 13 }, saves: { str: 7, con: 8, wis: 4 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 120, pp: 11 }, langs: ['abyssal'], cr: 8, xp: 3900,
        traits: [
            NONMAGIC('hezrou-nonmagic'),
            TELE('hezrou-telepathy'),
            MAGICRES('hezrou-magic-res'),
            { id: 'hezrou-stench', n: 'Зловоние', note: 'начавший ход в 10 футах от хезру спасается Телосложением Сл 14 или отравлен до начала своего следующего хода; спасшийся неуязвим к зловонию 24 часа' },
        ],
        actions: [
            { id: 'hezrou-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'hezrou-bite', n: 1 }, { a: 'hezrou-claws', n: 2 }], note: 'укус и два удара когтями' },
            melee('hezrou-bite', 'Укус', 7, [{ d: '2d10 + 4', t: 'pierce' }]),
            melee('hezrou-claws', 'Когти', 7, [{ d: '2d6 + 4', t: 'slash' }]),
        ],
    },
    {
        id: 'glabrezu', n: 'Глабрезу', en: 'Glabrezu', book: 'mm', srd: true, size: 'large', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 17, acNote: 'природный доспех', hp: '15d10 + 75', hpAvg: 157, speed: { walk: 40 },
        ab: { str: 20, dex: 15, con: 21, int: 19, wis: 17, cha: 16 }, saves: { str: 9, con: 9, wis: 7, cha: 7 }, res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { truesight: 120, pp: 13 }, langs: ['abyssal'], cr: 9, xp: 5000,
        traits: [
            NONMAGIC('glabrezu-nonmagic'),
            TELE('glabrezu-telepathy'),
            MAGICRES('glabrezu-magic-res'),
            ...INNATE.glabrezu.traits,
        ],
        actions: [
            { id: 'glabrezu-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'glabrezu-pincer', n: 2 }, { a: 'glabrezu-fist', n: 2 }], note: 'две клешни и два кулака; вместо двух кулаков — заклинание' },
            { ...melee('glabrezu-pincer', 'Клешня', 9, [{ d: '2d10 + 5', t: 'blunt' }], { reach: 10 }), cond: [{ id: 'grappled' }], note: 'Средний или меньше схвачен (освободиться Сл 15); каждая клешня держит одну цель' },
            melee('glabrezu-fist', 'Кулак', 9, [{ d: '2d4 + 2', t: 'blunt' }]),
            ...INNATE.glabrezu.actions,
        ],
    },
    {
        id: 'yochlol', n: 'Йохлол', en: 'Yochlol', book: 'mm', size: 'medium', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '16d8 + 64', hpAvg: 136, speed: { walk: 30, climb: 30 },
        ab: { str: 15, dex: 14, con: 18, int: 13, wis: 15, cha: 15 }, saves: { dex: 6, int: 5, wis: 6, cha: 6 }, skills: { deception: 10, insight: 6 },
        res: RES, imm: ['poi'], cimm: ['poisoned'],
        senses: { darkvision: 120, pp: 12 }, langs: ['abyssal', 'elvish', 'undercommon'], cr: 10, xp: 5900,
        traits: [
            NONMAGIC('yochlol-nonmagic'),
            MAGICRES('yochlol-magic-res'),
            { id: 'yochlol-climb', n: 'Паучье лазание', note: 'лазает по любым поверхностям без проверок' },
            { id: 'yochlol-web', n: 'Ходок по паутине', note: 'паутина его не стесняет' },
            ...INNATE.yochlol.traits,
        ],
        actions: [
            { id: 'yochlol-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'yochlol-slam', n: 2 }], note: 'две рукопашные атаки' },
            melee('yochlol-slam', 'Удар (укус в облике паука)', 6, [{ d: '1d6 + 2', t: 'blunt' }, { d: '6d6', t: 'poi' }], { reach: 10, note: 'досягаемость 10 футов в облике демона, 5 в облике паука; в облике паука урон колющий' }),
            { id: 'yochlol-shape', n: 'Перевёртыш', cost: 'action', note: 'принимает облик, похожий на женщину-дроу или гигантского паука, или возвращается в свой; числа те же; снаряжение не меняется' },
            ...INNATE.yochlol.actions,
            { id: 'yochlol-mist', n: 'Облик тумана', cost: 'action', note: 'превращается в ядовитый туман (полёт 30, парит, проходит всюду, где не герметично; недееспособен, не говорит; преимущество на спасброски Силы, Ловкости, Телосложения; неуязвим к немагическому урону) или возвращается; войдя в пространство существа, отравляет его: спасбросок Телосложения Сл 14 в начале его хода' },
        ],
    },
];
