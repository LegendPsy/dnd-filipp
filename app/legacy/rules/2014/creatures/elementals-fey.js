// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/elementals-fey.js
import { innate } from './innate.js';
const MEPHIT = (id, spell, mod, note = {}) => innate(id, { ab: 'cha', dc: 10 + mod, mod }, { 1: [spell] }, note);
const INNATE = {
    dust: MEPHIT('dust-mephit', 'sleep', 0, { sleep: 'бросьте 5к8: столько хитов всего уснёт в шаре радиусом 20 футов, начиная с наименьших; нежить и невосприимчивые к очарованию не спят; будит урон или тряска' }),
    ice: MEPHIT('ice-mephit', 'fog-cloud', 1),
    magma: MEPHIT('magma-mephit', 'heat-metal', 0),
    smoke: MEPHIT('smoke-mephit', 'dancing-lights', 0),
    steam: MEPHIT('steam-mephit', 'blur', 1),
    dryad: innate('dryad', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['druidcraft'], 3: ['entangle', 'goodberry'], 1: ['barkskin', 'pass-without-trace', 'shillelagh'] }),
    pixie: innate('pixie', { ab: 'cha', dc: 12, mod: 2, comp: 'из компонентов нужна только её пыльца' }, {
        0: ['druidcraft'],
        1: ['confusion', 'dancing-lights', 'detect-evil-and-good', 'detect-thoughts', 'dispel-magic', 'entangle', 'fly', 'phantasmal-force', 'polymorph', 'sleep'],
    }, { sleep: 'бросьте 5к8: столько хитов всего уснёт в шаре радиусом 20 футов, начиная с наименьших; нежить и невосприимчивые к очарованию не спят; будит урон или тряска' }),
    greenHag: innate('green-hag', { ab: 'cha', dc: 12, mod: 2 }, { 0: ['dancing-lights', 'minor-illusion', 'vicious-mockery'] }),
    annis: innate('annis-hag', { ab: 'cha', dc: 13, mod: 2, comp: 'с обычными компонентами' }, { 3: ['disguise-self', 'fog-cloud'] }),
};
const melee = (id, n, hit, dmg, o = {}) => ({ id, n, cost: 'action', atk: 'melee-weapon', hit, reach: 5, dmg, ...o });
const after = (id, n, dmg, note, o = {}) => ({ id, n, cost: 'free', dmg, note, ...o });
const breath = (id, n, o) => ({ id, n, cost: 'action', recharge: 6, area: { shape: 'cone', size: 15 }, ...o });
const PIPES = [
    ['charm', 'Чарующая мелодия', 'charmed', 'очарован сатиром на минуту; вред от сатира или его спутников прекращает'],
    ['fear', 'Пугающий напев', 'frightened', 'испуган на минуту'],
    ['sleep', 'Нежная колыбельная', 'unconscious', 'засыпает на минуту; будит урон или встряска действием'],
];
const burst = (id, note, b = {}) => ({ id, n: 'Взрыв при смерти', prop: { burst: b }, note });
const NONMAGIC = (id) => ({ id, prop: { nm: {} }, n: 'Стойкость к простому оружию', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' });
const LIGHTSENS = (id) => ({ id, n: 'Чувствительность к свету', mods: [{ k: 'dis.attack', if: 'light:bright|sun' }, { k: 'dis.skill-perception', if: 'light:bright|sun & sense:sight' }], note: 'при ярком свете помеха на атаки и на Мудрость (Восприятие), если проверка полагается на зрение' });
const FALSE = (id, what) => ({ id, n: 'Ложный облик', note: `пока не двигается, не отличить от обычного: ${what}` });
const MAGICRES = (id) => ({ id, prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' });
const MEPHIT_CIMM = ['poisoned'];
export const elementalsFey = [
    {
        id: 'azer', n: 'Эйзер', en: 'Azer', book: 'mm', srd: true, size: 'medium', type: 'elemental', align: 'ln',
        ac: 17, acNote: 'природный доспех и щит', hp: '6d8 + 12', hpAvg: 39, speed: { walk: 30 },
        ab: { str: 17, dex: 12, con: 15, int: 12, wis: 13, cha: 10 }, saves: { con: 4 }, imm: ['fire', 'poi'], cimm: MEPHIT_CIMM,
        senses: { pp: 11 }, langs: ['ignan'], cr: 2, xp: 450,
        traits: [
            { id: 'azer-heated-body', prop: { heat: { d: '1d10', t: 'fire' } }, n: 'Раскалённое тело', note: 'тот, кто коснулся азера или попал по нему ближним ударом из 5 футов, получает 1к10 огня' },
            { id: 'azer-heated-weapons', n: 'Раскалённое оружие', note: 'металлическое оружие азера в ближнем бою добавляет 1к6 огня (в атаке уже учтено)' },
            { id: 'azer-light', n: 'Свечение', note: 'яркий свет 10 футов и тусклый ещё 10' },
        ],
        actions: [melee('azer-warhammer', 'Боевой молот', 5, [{ d: '1d8 + 3', t: 'blunt' }, { d: '1d6', t: 'fire' }], { note: 'двумя руками — 1к10 + 3 дробящего вместо 1к8 + 3', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d10 + 3', t: 'blunt' }] }] }),
            after('azer-heat', 'Коснулись азера', [{ d: '1d10', t: 'fire' }], 'существо коснулось азера или попало по нему ближним ударом из 5 футов')],
    },
    {
        id: 'dust-mephit', n: 'Пылевой мефит', en: 'Dust Mephit', book: 'mm', srd: true, size: 'small', type: 'elemental', align: 'ne',
        ac: 12, hp: '5d6', hpAvg: 17, speed: { walk: 30, fly: 30 },
        ab: { str: 5, dex: 14, con: 10, int: 9, wis: 11, cha: 10 }, skills: { perception: 2, stealth: 4 }, vuln: ['fire'], imm: ['poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 12 }, langs: ['auran', 'terran'], cr: 0.5, xp: 100,
        traits: [burst('dust-mephit-burst', 'умирая, рассыпается пылью: каждый в 5 футах спасается Телосложением Сл 10 или ослеплён на минуту (повторяет спасбросок в конце своих ходов)', { save: { ab: 'con', dc: 10 }, cond: ['blinded'] }), ...INNATE.dust.traits],
        actions: [
            melee('dust-mephit-claws', 'Когти', 4, [{ d: '1d4 + 2', t: 'slash' }]),
            breath('dust-mephit-breath', 'Слепящее дыхание', { save: { ab: 'dex', dc: 10 }, cond: [{ id: 'blinded', dur: '1 min' }], note: 'в конусе спасбросок Ловкости Сл 10 или ослеплён на минуту; в конце каждого своего хода можно повторить' }),
            ...INNATE.dust.actions,
            after('dust-mephit-sleep-hp', 'Усыпление: сколько хитов', [{ d: '5d8', t: 'none' }], 'столько хитов существ всего засыпает, начиная с наименьших'),
        ],
    },
    {
        id: 'ice-mephit', n: 'Ледяной мефит', en: 'Ice Mephit', book: 'mm', srd: true, size: 'small', type: 'elemental', align: 'ne',
        ac: 11, hp: '6d6', hpAvg: 21, speed: { walk: 30, fly: 30 },
        ab: { str: 7, dex: 13, con: 10, int: 9, wis: 11, cha: 12 }, skills: { perception: 2, stealth: 3 }, vuln: ['blunt', 'fire'], imm: ['cold', 'poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 12 }, langs: ['aquan', 'auran'], cr: 0.5, xp: 100,
        traits: [
            burst('ice-mephit-burst', 'умирая, взрывается льдом: каждый в 5 футах спасается Ловкостью Сл 10, провал — 1к8 рубящего, успех — половина', { save: { ab: 'dex', dc: 10, half: true }, dmg: [{ d: '1d8', t: 'slash' }] }),
            FALSE('ice-mephit-false', 'льдинка'),
            ...INNATE.ice.traits,
        ],
        actions: [
            melee('ice-mephit-claws', 'Когти', 3, [{ d: '1d4 + 1', t: 'slash' }, { d: '1d4', t: 'cold' }]),
            breath('ice-mephit-breath', 'Ледяное дыхание', { save: { ab: 'dex', dc: 10, half: true }, dmg: [{ d: '2d4', t: 'cold' }] }),
            ...INNATE.ice.actions,
        ],
    },
    {
        id: 'magma-mephit', n: 'Магмовый мефит', en: 'Magma Mephit', book: 'mm', srd: true, size: 'small', type: 'elemental', align: 'ne',
        ac: 11, hp: '5d6 + 5', hpAvg: 22, speed: { walk: 30, fly: 30 },
        ab: { str: 8, dex: 12, con: 12, int: 7, wis: 10, cha: 10 }, skills: { stealth: 3 }, vuln: ['cold'], imm: ['fire', 'poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 10 }, langs: ['ignan', 'terran'], cr: 0.5, xp: 100,
        traits: [
            burst('magma-mephit-burst', 'умирая, взрывается лавой: каждый в 5 футах спасается Ловкостью Сл 11, провал — 2к6 огня, успех — половина', { save: { ab: 'dex', dc: 11, half: true }, dmg: [{ d: '2d6', t: 'fire' }] }),
            FALSE('magma-mephit-false', 'груда магмы'),
            ...INNATE.magma.traits,
        ],
        actions: [
            melee('magma-mephit-claws', 'Когти', 3, [{ d: '1d4 + 1', t: 'slash' }, { d: '1d4', t: 'fire' }]),
            breath('magma-mephit-breath', 'Огненное дыхание', { save: { ab: 'dex', dc: 11, half: true }, dmg: [{ d: '2d6', t: 'fire' }] }),
            ...INNATE.magma.actions,
        ],
    },
    {
        id: 'mud-mephit', n: 'Грязевой мефит', en: 'Mud Mephit', book: 'mm', size: 'small', type: 'elemental', align: 'ne',
        ac: 11, hp: '6d6 + 6', hpAvg: 27, speed: { walk: 20, fly: 20, swim: 20 },
        ab: { str: 8, dex: 12, con: 12, int: 9, wis: 11, cha: 7 }, skills: { stealth: 3 }, imm: ['poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 10 }, langs: ['aquan', 'terran'], cr: 0.25, xp: 50,
        traits: [
            burst('mud-mephit-burst', 'умирая, взрывается липкой грязью: каждый Средний или меньше в 5 футах спасается Ловкостью Сл 11 или опутан до конца своего следующего хода', { save: { ab: 'dex', dc: 11 }, cond: ['restrained'] }),
            FALSE('mud-mephit-false', 'куча грязи'),
        ],
        actions: [
            melee('mud-mephit-fists', 'Кулаки', 3, [{ d: '1d6 + 1', t: 'blunt' }]),
            { id: 'mud-mephit-breath', n: 'Грязевая отрыжка', cost: 'action', recharge: 6, save: { ab: 'dex', dc: 11 }, cond: [{ id: 'restrained', dur: '1 min' }], note: 'одно существо в 5 футах; если оно Среднее или меньше, спасбросок Ловкости Сл 11 или опутано на минуту; в конце каждого своего хода можно повторить' },
        ],
    },
    {
        id: 'smoke-mephit', n: 'Дымовой мефит', en: 'Smoke Mephit', book: 'mm', size: 'small', type: 'elemental', align: 'ne',
        ac: 12, hp: '5d6 + 5', hpAvg: 22, speed: { walk: 30, fly: 30 },
        ab: { str: 6, dex: 14, con: 12, int: 10, wis: 10, cha: 11 }, skills: { perception: 2, stealth: 4 }, imm: ['fire', 'poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 12 }, langs: ['auran', 'ignan'], cr: 0.25, xp: 50,
        traits: [burst('smoke-mephit-burst', 'умирая, оставляет облако дыма шаром радиусом 5 футов; в нём ничего не видно, ветер рассеивает, иначе держится минуту'), ...INNATE.smoke.traits],
        actions: [
            melee('smoke-mephit-claws', 'Когти', 4, [{ d: '1d4 + 2', t: 'slash' }]),
            breath('smoke-mephit-breath', 'Дыхание золой', { save: { ab: 'dex', dc: 10 }, cond: [{ id: 'blinded' }], note: 'в конусе спасбросок Ловкости Сл 10 или ослеплён до конца следующего хода мефита' }),
            ...INNATE.smoke.actions,
        ],
    },
    {
        id: 'steam-mephit', n: 'Паровой мефит', en: 'Steam Mephit', book: 'mm', srd: true, size: 'small', type: 'elemental', align: 'ne',
        ac: 10, hp: '6d6', hpAvg: 21, speed: { walk: 30, fly: 30 },
        ab: { str: 5, dex: 11, con: 10, int: 11, wis: 10, cha: 12 }, imm: ['fire', 'poi'], cimm: MEPHIT_CIMM,
        senses: { darkvision: 60, pp: 10 }, langs: ['aquan', 'ignan'], cr: 0.25, xp: 50,
        traits: [burst('steam-mephit-burst', 'умирая, взрывается паром: каждый в 5 футах спасается Ловкостью Сл 10 или получает 1к8 огня', { save: { ab: 'dex', dc: 10 }, dmg: [{ d: '1d8', t: 'fire' }] }), ...INNATE.steam.traits],
        actions: [
            melee('steam-mephit-claws', 'Когти', 2, [{ d: '1d4', t: 'slash' }, { d: '1d4', t: 'fire' }]),
            breath('steam-mephit-breath', 'Паровое дыхание', { save: { ab: 'dex', dc: 10, half: true }, dmg: [{ d: '1d8', t: 'fire' }] }),
            ...INNATE.steam.actions,
        ],
    },
    {
        id: 'magmin', n: 'Магмин', en: 'Magmin', book: 'mm', srd: true, size: 'small', type: 'elemental', align: 'cn',
        ac: 14, acNote: 'природный доспех', hp: '2d6 + 2', hpAvg: 9, speed: { walk: 30 },
        ab: { str: 7, dex: 15, con: 12, int: 8, wis: 11, cha: 10 }, imm: ['fire'],
        senses: { darkvision: 60, pp: 10 }, langs: ['ignan'], cr: 0.5, xp: 100,
        traits: [
            NONMAGIC('magmin-tough'),
            burst('magmin-burst', 'умирая, взрывается огнём и магмой: каждый в 10 футах спасается Ловкостью Сл 11, провал — 2к6 огня, успех — половина; горючее ничьё загорается', { save: { ab: 'dex', dc: 11, half: true }, dmg: [{ d: '2d6', t: 'fire' }], near: 10 }),
        ],
        actions: [{ id: 'magmin-touch', n: 'Касание', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6', t: 'fire' }], note: 'существо или горючий предмет загорается; пока кто-то не потушит действием, в конце каждого своего хода цель получает 1к6 огня' },
            after('magmin-burn', 'Цель горит', [{ d: '1d6', t: 'fire' }], 'в конце каждого хода горящего, пока кто-нибудь не потушит его действием')],
        bonus: [{ id: 'magmin-flame', n: 'Разжигаемое пламя', cost: 'bonus', note: 'загорается или гасит себя; горя, светит ярко на 10 футов и тускло ещё на 10' }],
    },
    {
        id: 'fire-snake', n: 'Огненная змея', en: 'Fire Snake', book: 'mm', size: 'medium', type: 'elemental', align: 'ne',
        ac: 14, acNote: 'природный доспех', hp: '5d8', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 12, dex: 14, con: 11, int: 7, wis: 10, cha: 8 }, vuln: ['cold'], imm: ['fire'],
        senses: { darkvision: 60, pp: 10 }, note: 'понимает игнан, но не говорит', cr: 1, xp: 200,
        traits: [
            NONMAGIC('fire-snake-tough'),
            { id: 'fire-snake-heated-body', prop: { heat: { d: '1d6', t: 'fire' } }, n: 'Раскалённое тело', note: 'тот, кто коснулся змеи или попал по ней ближним ударом из 5 футов, получает 1к6 огня' },
        ],
        actions: [
            { id: 'fire-snake-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fire-snake-bite', n: 1 }, { a: 'fire-snake-tail', n: 1 }] },
            melee('fire-snake-bite', 'Укус', 3, [{ d: '1d4 + 1', t: 'pierce' }, { d: '1d6', t: 'fire' }]),
            melee('fire-snake-tail', 'Хвост', 3, [{ d: '1d4 + 1', t: 'blunt' }, { d: '1d6', t: 'fire' }]),
            after('fire-snake-heat', 'Коснулись змеи', [{ d: '1d6', t: 'fire' }], 'существо коснулось змеи или попало по ней ближним ударом из 5 футов'),
        ],
    },
    {
        id: 'gargoyle', n: 'Горгулья', en: 'Gargoyle', book: 'mm', srd: true, size: 'medium', type: 'elemental', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '7d8 + 21', hpAvg: 52, speed: { walk: 30, fly: 60 },
        ab: { str: 15, dex: 11, con: 16, int: 6, wis: 11, cha: 7 }, imm: ['poi'], cimm: ['exhaustion', 'petrified', 'poisoned'],
        senses: { darkvision: 60, pp: 10 }, langs: ['terran'], cr: 2, xp: 450,
        traits: [
            { id: 'gargoyle-tough', prop: { nm: { but: 'adamantine' } }, n: 'Каменная шкура', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия, если оно не адамантиновое (говорит мастер)' },
            FALSE('gargoyle-false', 'статуя'),
        ],
        actions: [
            { id: 'gargoyle-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'gargoyle-bite', n: 1 }, { a: 'gargoyle-claws', n: 1 }] },
            melee('gargoyle-bite', 'Укус', 4, [{ d: '1d6 + 2', t: 'pierce' }]),
            melee('gargoyle-claws', 'Когти', 4, [{ d: '1d6 + 2', t: 'slash' }]),
        ],
    },
    {
        id: 'blink-dog', n: 'Мерцающий пёс', en: 'Blink Dog', book: 'mm', srd: true, size: 'medium', type: 'fey', align: 'lg',
        ac: 13, hp: '4d8 + 4', hpAvg: 22, speed: { walk: 40 },
        ab: { str: 12, dex: 17, con: 12, int: 10, wis: 13, cha: 11 }, skills: { perception: 3, stealth: 5 },
        senses: { pp: 13 }, note: 'говорит на языке мерцающих собак, понимает сильван, но не говорит на нём', cr: 0.25, xp: 50,
        traits: [{ id: 'blink-dog-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' }],
        actions: [
            { id: 'blink-dog-multi', n: 'Телепорт с укусом', cost: 'action', multi: [{ a: 'blink-dog-teleport', n: 1 }, { a: 'blink-dog-bite', n: 1 }], note: 'укус до или после переноса, одним действием' },
            melee('blink-dog-bite', 'Укус', 3, [{ d: '1d6 + 1', t: 'pierce' }]),
            { id: 'blink-dog-teleport', n: 'Телепорт', cost: 'action', recharge: 4, range: 40, note: 'с вещами переносится до 40 футов в видимое свободное место; до или после переноса может раз укусить' },
        ],
    },
    {
        id: 'dryad', n: 'Дриада', en: 'Dryad', book: 'mm', srd: true, size: 'medium', type: 'fey', align: 'n',
        ac: 11, acNote: 'с «Корой» — 16', hp: '5d8', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 10, dex: 12, con: 11, int: 14, wis: 15, cha: 18 }, skills: { perception: 4, stealth: 5 },
        senses: { darkvision: 60, pp: 14 }, langs: ['elvish', 'sylvan'], cr: 1, xp: 200,
        traits: [
            MAGICRES('dryad-magic-res'),
            { id: 'dryad-speak', n: 'Речь зверей и растений', note: 'общается со зверями и растениями, как будто у них один язык' },
            { id: 'dryad-stride', n: 'Шаг по деревьям', note: 'раз за ход тратит 10 футов движения, чтобы шагнуть в живое дерево рядом и выйти из другого живого дерева в 60 футах от первого, у самого его ствола; оба дерева должны быть Большими или больше' },
            ...INNATE.dryad.traits,
        ],
        actions: [
            melee('dryad-club', 'Дубинка', 2, [{ d: '1d4', t: 'blunt' }]),
            melee('dryad-club-shillelagh', 'Дубинка под «Дубинкой»', 6, [{ d: '1d8 + 4', t: 'blunt' }], { note: 'пока действует её заклинание «Дубинка»: удар магический' }),
            { id: 'dryad-charm', n: 'Чарующая лесная прелесть', cost: 'action', range: 30, save: { ab: 'wis', dc: 14 }, cond: [{ id: 'charmed', dur: '24 h' }], note: 'гуманоид или зверь, который видит дриаду, спасается Мудростью или очарован на сутки: считает её другом и толкует её просьбы в лучшую сторону; при каждом вреде от дриады или её союзников повторяет спасбросок; прошедший его неуязвим к этому очарованию сутки; удерживает одного гуманоида и до трёх зверей; закончить очарование может бонусным действием' },
            ...INNATE.dryad.actions,
        ],
        bonus: INNATE.dryad.bonus,
    },
    {
        id: 'pixie', n: 'Пикси', en: 'Pixie', book: 'mm', size: 'tiny', type: 'fey', align: 'ng',
        ac: 15, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10, fly: 30 },
        ab: { str: 2, dex: 20, con: 8, int: 10, wis: 14, cha: 15 }, skills: { perception: 4, stealth: 7 },
        senses: { pp: 14 }, langs: ['sylvan'], cr: 0.25, xp: 50,
        traits: [MAGICRES('pixie-magic-res'), ...INNATE.pixie.traits],
        actions: [{ id: 'pixie-invisibility', n: 'Совершенная невидимость', cost: 'action', cond: [{ id: 'invisible' }], note: 'невидима, пока держит концентрацию, как заклинание; вместе со снаряжением' }, ...INNATE.pixie.actions,
            after('pixie-sleep-hp', 'Усыпление: сколько хитов', [{ d: '5d8', t: 'none' }], 'столько хитов существ всего засыпает, начиная с наименьших'),
            after('pixie-phantasm', 'Воображаемая сила: вред', [{ d: '1d6', t: 'psy' }], 'раз в раунд, если выдумка опасна и цель рядом с ней')],
    },
    {
        id: 'satyr', n: 'Сатир', en: 'Satyr', book: 'mm', srd: true, size: 'medium', type: 'fey', align: 'cn',
        ac: 14, acNote: 'кожаный доспех', hp: '7d8', hpAvg: 31, speed: { walk: 40 },
        ab: { str: 12, dex: 16, con: 11, int: 12, wis: 10, cha: 14 }, skills: { perception: 2, performance: 6, stealth: 5 },
        senses: { pp: 12 }, langs: ['common', 'elvish', 'sylvan'], cr: 0.5, xp: 100,
        traits: [MAGICRES('satyr-magic-res')],
        actions: [
            melee('satyr-ram', 'Таран', 3, [{ d: '2d4 + 1', t: 'blunt' }]),
            melee('satyr-shortsword', 'Короткий меч', 5, [{ d: '1d6 + 3', t: 'pierce' }]),
            { id: 'satyr-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 80, dmg: [{ d: '1d6 + 3', t: 'pierce' }], note: 'дальность 80/320 футов' },
            ...PIPES.map(([id, n, cond, note]) => ({
                id: `satyr-pipes-${id}`, n, cost: 'action', range: 60, save: { ab: 'wis', dc: 13 }, cond: [{ id: cond, dur: '1 min' }],
                note: `свирель (она есть не у каждого сатира, решает мастер): каждый в 60 футах, кто слышит, спасается Мудростью Сл 13 или ${note}; другие сатиры и те, кого нельзя очаровать, не поддаются; в конце каждого своего хода можно повторить; кто спасся, сутки не боится этой свирели`,
            })),
        ],
    },
    {
        id: 'sea-hag', n: 'Морская карга', en: 'Sea Hag', book: 'mm', srd: true, size: 'medium', type: 'fey', align: 'ce',
        ac: 14, acNote: 'природный доспех', hp: '7d8 + 21', hpAvg: 52, speed: { walk: 30, swim: 40 },
        ab: { str: 16, dex: 13, con: 16, int: 12, wis: 12, cha: 13 },
        senses: { darkvision: 60, pp: 11 }, langs: ['aquan', 'common', 'giant'], cr: 2, xp: 450,
        traits: [
            { id: 'sea-hag-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'sea-hag-horror', n: 'Жуткий облик', note: 'гуманоид, начавший ход в 30 футах и видящий истинный облик карги, спасается Мудростью Сл 11 или испуган на минуту; в конце каждого хода повторяет (с помехой, пока видит каргу); удачный спасбросок даёт неуязвимость к этому на сутки; можно отвести глаза — тогда помеха на атаки по карге до начала следующего хода' },
        ],
        actions: [
            melee('sea-hag-claws', 'Когти', 5, [{ d: '2d6 + 3', t: 'slash' }]),
            { id: 'sea-hag-glare', n: 'Смертельный взгляд', cost: 'action', range: 30, save: { ab: 'wis', dc: 11 }, note: 'испуганное существо в 30 футах, которое видит каргу, спасается Мудростью Сл 11 или падает до 0 хитов (магия)' },
            { id: 'sea-hag-illusion', n: 'Иллюзорная внешность', cost: 'action', note: 'накрывает себя иллюзией безобразного гуманоида того же размера; снимается бонусным действием или со смертью; на ощупь не держится; распознать — действием Интеллект (Анализ) Сл 16' },
        ],
    },
    {
        id: 'boggle', n: 'Боггл', en: 'Boggle', book: 'vgm', size: 'small', type: 'fey', align: 'cn',
        ac: 14, hp: '4d6 + 4', hpAvg: 18, speed: { walk: 30, climb: 30 },
        ab: { str: 8, dex: 18, con: 13, int: 6, wis: 12, cha: 7 }, skills: { perception: 3, sleight: 6, stealth: 6 }, res: ['fire'],
        senses: { darkvision: 60, pp: 13 }, langs: ['sylvan'], cr: 0.125, xp: 25,
        traits: [
            { id: 'boggle-oil', n: 'Масло боггла', note: 'выделяет негорючее масло: скользкое (преимущество на Ловкость (Акробатика), чтобы вырваться из пут, пролезть в узкое место, прекратить захват) или липкое (преимущество на Силу (Атлетика) для захвата и на удержание; лазает по любым поверхностям, в том числе вверх ногами)' },
            { id: 'boggle-smell', n: 'Редкостный нюх', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
        ],
        actions: [
            melee('boggle-pummel', 'Колотушка', 1, [{ d: '1d6 - 1', t: 'blunt' }]),
            { id: 'boggle-puddle', n: 'Скользкая лужа', cost: 'action', save: { ab: 'dex', dc: 11 }, cond: [{ id: 'prone' }], note: 'в своём пространстве лужа глубиной в дюйм на час, трудная для всех, кроме богглов; вошедший или начавший ход там спасается Ловкостью Сл 11 или падает ничком' },
            { id: 'boggle-puddle-sticky', n: 'Липкая лужа', cost: 'action', save: { ab: 'str', dc: 11 }, cond: [{ id: 'restrained' }], note: 'в своём пространстве лужа глубиной в дюйм на час, трудная для всех, кроме богглов; вошедший или начавший ход там спасается Силой Сл 11 или опутан; выпутаться действием: Сила Сл 11' },
        ],
        bonus: [
            { id: 'boggle-oil-change', n: 'Сменить масло', cost: 'bonus', note: 'масло боггла становится скользким или липким' },
            { id: 'boggle-rift', n: 'Складка пространства', cost: 'bonus', range: 30, note: 'создаёт невидимую неподвижную складку в проёме или раме в 5 футах (не больше 10 футов в стороне) и выводит её в любую видимую точку в 30 футах; пользоваться может только боггл; держится до конца его следующего хода' },
        ],
    },
    {
        id: 'darkling', n: 'Дарклинг', en: 'Darkling', book: 'vgm', size: 'small', type: 'fey', align: 'cn',
        ac: 14, acNote: 'кожаный доспех', hp: '3d6 + 3', hpAvg: 13, speed: { walk: 30 },
        ab: { str: 9, dex: 16, con: 12, int: 10, wis: 12, cha: 10 }, skills: { acrobatics: 5, deception: 2, perception: 5, stealth: 7 },
        senses: { blindsight: 30, darkvision: 120, pp: 15 }, langs: ['elvish', 'sylvan'], cr: 0.5, xp: 100,
        traits: [
            { id: 'darkling-flash', prop: { burst: { save: { ab: 'con', dc: 10 }, cond: ['blinded'], near: 10 } }, n: 'Вспышка при смерти', note: 'умирая, вспыхивает обычным светом в 10 футах, а тело и вещи (кроме металлических и магических) сгорают в пепел; видящий свет спасается Телосложением Сл 10 или ослеплён до конца своего следующего хода' },
            LIGHTSENS('darkling-light'),
        ],
        actions: [{ id: 'darkling-dagger', n: 'Кинжал', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'pierce' }], onHit: [{ id: 'adv', n: 'с преимуществом', add: true, adv: true, dmg: [{ d: '2d6', t: 'pierce' }] }], note: 'можно метать (20/60 футов); с преимуществом на бросок — ещё 2к6 колющего' }],
    },
    {
        id: 'darkling-elder', n: 'Старейшина дарклингов', en: 'Darkling Elder', book: 'vgm', size: 'medium', type: 'fey', align: 'cn',
        ac: 15, acNote: 'клёпаный кожаный доспех', hp: '5d8 + 5', hpAvg: 27, speed: { walk: 30 },
        ab: { str: 13, dex: 17, con: 12, int: 10, wis: 14, cha: 13 }, skills: { acrobatics: 5, deception: 3, perception: 6, stealth: 7 },
        senses: { blindsight: 30, darkvision: 120, pp: 16 }, langs: ['elvish', 'sylvan'], cr: 2, xp: 450,
        traits: [{ id: 'darkling-elder-burn', prop: { burst: { save: { ab: 'con', dc: 11, half: true }, dmg: [{ d: '2d6', t: 'rad' }], cond: ['blinded'], near: 10 } }, n: 'Сожжение при смерти', note: 'умирая, вспыхивает магическим светом в 10 футах, тело и вещи (кроме металлических и магических) сгорают; каждый там спасается Телосложением Сл 11: провал — 2к6 излучения и ослепление до конца следующего хода (если видит свет), успех — половина урона' }],
        actions: [
            { id: 'darkling-elder-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'darkling-elder-shortsword', n: 2 }] },
            melee('darkling-elder-shortsword', 'Короткий меч', 5, [{ d: '1d6 + 3', t: 'pierce' }], { onHit: [{ id: 'adv', n: 'с преимуществом', add: true, adv: true, dmg: [{ d: '3d6', t: 'pierce' }] }], note: 'с преимуществом на бросок — ещё 3к6 колющего' }),
            { id: 'darkling-elder-darkness', n: 'Тьма', cost: 'action', use: { n: 1, on: 'short' }, note: 'накладывает «Тьму» без компонентов (характеристика — Мудрость)' },
        ],
    },
    {
        id: 'meenlock', n: 'Минлок', en: 'Meenlock', book: 'vgm', size: 'small', type: 'fey', align: 'ne',
        ac: 15, acNote: 'природный доспех', hp: '7d6 + 7', hpAvg: 31, speed: { walk: 30 },
        ab: { str: 7, dex: 15, con: 12, int: 11, wis: 10, cha: 8 }, skills: { perception: 4, stealth: 6, survival: 2 }, cimm: ['frightened'],
        senses: { darkvision: 120, pp: 14 }, cr: 2, xp: 450,
        traits: [
            { id: 'meenlock-fear', n: 'Аура страха', note: 'зверь или гуманоид, начавший ход в 10 футах, спасается Мудростью Сл 11 или испуган до начала своего следующего хода' },
            LIGHTSENS('meenlock-light'),
        ],
        actions: [{ id: 'meenlock-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, save: { ab: 'con', dc: 11 }, cond: [{ id: 'paralyzed', dur: '1 min' }], dmg: [{ d: '2d4 + 2', t: 'slash' }], note: 'и спасбросок Телосложения Сл 11 или парализован на минуту; в конце каждого своего хода можно повторить' }],
        bonus: [{ id: 'meenlock-teleport', n: 'Телепорт в тени', cost: 'bonus', recharge: 5, range: 30, note: 'переносится в свободное место в 30 футах, если и он сам, и цель находятся в тусклом свете или темноте; видеть место не нужно' }],
        note: 'общается телепатией на 120 футов',
    },
    {
        id: 'quickling', n: 'Квиклинг', en: 'Quickling', book: 'vgm', size: 'tiny', type: 'fey', align: 'ce',
        ac: 16, hp: '3d4 + 3', hpAvg: 10, speed: { walk: 120 },
        ab: { str: 4, dex: 23, con: 13, int: 10, wis: 12, cha: 7 }, skills: { acrobatics: 8, perception: 5, sleight: 8, stealth: 8 },
        senses: { darkvision: 60, pp: 15 }, langs: ['common', 'sylvan'], cr: 1, xp: 200,
        traits: [
            { id: 'quickling-blur', n: 'Смазанное движение', mods: [{ k: 'dis.attacked' }], note: 'броски атаки против квиклинга с помехой, пока он не недееспособен и не опутан' },
            { id: 'quickling-evasion', n: 'Увёртливость', note: 'спасбросок Ловкости на половину урона: успех — без урона, провал — половина' },
        ],
        actions: [
            { id: 'quickling-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'quickling-dagger', n: 3 }] },
            melee('quickling-dagger', 'Кинжал', 8, [{ d: '1d4 + 6', t: 'pierce' }], { note: 'можно метать (20/60 футов)' }),
        ],
    },
    {
        id: 'green-hag', n: 'Зелёная карга', en: 'Green Hag', book: 'mm', srd: true, size: 'medium', type: 'fey', align: 'ne',
        ac: 17, acNote: 'природный доспех', hp: '11d8 + 33', hpAvg: 82, speed: { walk: 30 },
        ab: { str: 18, dex: 12, con: 16, int: 13, wis: 14, cha: 14 }, skills: { arcana: 3, deception: 4, perception: 4, stealth: 3 },
        senses: { darkvision: 60, pp: 14 }, langs: ['common', 'draconic', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'green-hag-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'green-hag-mimic', n: 'Подражание', note: 'подражает звукам зверей и голосам гуманоидов; распознать подделку — Мудрость (Проницательность) Сл 14' },
            ...INNATE.greenHag.traits,
        ],
        actions: [
            melee('green-hag-claws', 'Когти', 6, [{ d: '2d8 + 4', t: 'slash' }]),
            { id: 'green-hag-illusion', n: 'Иллюзорная внешность', cost: 'action', note: 'накрывает себя иллюзией другого гуманоида того же размера; снимается бонусным действием или со смертью; на ощупь не держится; распознать — действием Интеллект (Анализ) Сл 20' },
            { id: 'green-hag-invisible', n: 'Невидимый проход', cost: 'action', cond: [{ id: 'invisible' }], note: 'невидима, пока не атакует, не колдует или не потеряет концентрацию; следов не оставляет, выследить можно только магией' },
            ...INNATE.greenHag.actions,
        ],
    },
    {
        id: 'redcap', n: 'Красный колпак', en: 'Redcap', book: 'vgm', size: 'small', type: 'fey', align: 'ce',
        ac: 13, acNote: 'природный доспех', hp: '6d6 + 24', hpAvg: 45, speed: { walk: 25 },
        ab: { str: 18, dex: 13, con: 18, int: 10, wis: 12, cha: 9 }, skills: { athletics: 6, perception: 3 },
        senses: { darkvision: 60, pp: 13 }, langs: ['common', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'redcap-boots', n: 'Железные сапоги', mods: [{ k: 'dis.skill-stealth' }], note: 'двигаясь, действует с помехой на Ловкость (Скрытность)' },
            { id: 'redcap-strength', n: 'Не по росту сильный', note: 'для захвата считается Средним; тяжёлое оружие не даёт помехи на атаки' },
        ],
        actions: [
            { id: 'redcap-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'redcap-sickle', n: 3 }] },
            melee('redcap-sickle', 'Злой серп', 6, [{ d: '2d4 + 4', t: 'slash' }]),
            { id: 'redcap-pursuit', n: 'Погоня в железе', cost: 'action', save: { ab: 'dex', dc: 14 }, dmg: [{ d: '3d10 + 4', t: 'blunt' }], cond: [{ id: 'prone' }], note: 'бежит до скорости к видимому существу и бьёт сапогом; цель спасается Ловкостью Сл 14 или получает урон и падает ничком' },
        ],
    },
    {
        id: 'yeth-hound', n: 'Гончая йет', en: 'Yeth Hound', book: 'vgm', size: 'large', type: 'fey', align: 'ne',
        ac: 14, acNote: 'природный доспех', hp: '6d10 + 18', hpAvg: 51, speed: { walk: 40, fly: 40, hover: true },
        ab: { str: 18, dex: 17, con: 16, int: 5, wis: 12, cha: 7 }, cimm: ['charmed', 'exhaustion', 'frightened'],
        senses: { darkvision: 60, pp: 11 }, note: 'понимает общий, эльфийский и сильван, но не говорит', cr: 4, xp: 1100,
        traits: [
            { id: 'yeth-hound-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'yeth-hound-tough', prop: { nm: { imm: true, but: 'silver' } }, n: 'Неуязвимость к простому оружию', note: 'иммунитет к дробящему, колющему и рубящему урону от немагического оружия, если оно не посеребрено (говорит мастер)' },
            { id: 'yeth-hound-sun', n: 'Изгнание солнцем', note: 'начав ход под солнцем, переносится в Эфирное измерение и остаётся в Глубоком эфире, пока на то место светит солнце; после заката возвращается на то же место в Пограничный эфир; к хозяину или рядом стоящему стайному собрату в Пограничном эфире может вернуться действием' },
            { id: 'yeth-hound-bond', n: 'Телепатическая связь', note: 'пока на одном плане с хозяином, передаёт ему то, что чувствует, и общается с ним телепатией' },
        ],
        actions: [
            melee('yeth-hound-bite', 'Укус', 6, [{ d: '2d6 + 4', t: 'pierce' }], { onHit: [{ id: 'fear', n: 'по испуганной цели', add: true, dmg: [{ d: '4d6', t: 'psy' }] }], note: 'по испуганной цели ещё 4к6 психической энергии' }),
            { id: 'yeth-hound-bay', n: 'Зловещий вой', cost: 'action', range: 300, save: { ab: 'wis', dc: 13 }, cond: [{ id: 'frightened' }], note: 'каждый враг в 300 футах, слышащий вой, спасается Мудростью Сл 13 или испуган до конца следующего хода гончей; испуганный в 30 футах обязан весь ход уходить от неё и завершить движение до действия; удачный спасбросок — неуязвимость к вою всех гончих йет на сутки' },
        ],
    },
    {
        id: 'annis-hag', n: 'Карга аннис', en: 'Annis Hag', book: 'vgm', size: 'large', type: 'fey', align: 'ce',
        ac: 17, acNote: 'природный доспех', hp: '10d10 + 20', hpAvg: 75, speed: { walk: 40 },
        ab: { str: 21, dex: 12, con: 14, int: 13, wis: 14, cha: 15 }, saves: { con: 5 }, skills: { deception: 5, perception: 5 }, res: ['cold'],
        senses: { darkvision: 60, pp: 15 }, langs: ['common', 'giant', 'sylvan'], cr: 6, xp: 2300,
        traits: [NONMAGIC('annis-hag-tough'), ...INNATE.annis.traits],
        actions: [
            { id: 'annis-hag-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'annis-hag-bite', n: 1 }, { a: 'annis-hag-claw', n: 2 }] },
            melee('annis-hag-bite', 'Укус', 8, [{ d: '3d6 + 5', t: 'pierce' }]),
            melee('annis-hag-claw', 'Коготь', 8, [{ d: '3d6 + 5', t: 'slash' }]),
            melee('annis-hag-hug', 'Сокрушительное объятие', 8, [{ d: '9d6 + 5', t: 'blunt' }], { cond: [{ id: 'grappled' }], note: 'Большая или меньшая цель схвачена (вырваться: Сл 15) и в начале каждого хода карги получает ещё 9к6 + 5 дробящего; пока держит, другие атаки ей недоступны' }),
            after('annis-hag-crush', 'Держит в объятии', [{ d: '9d6 + 5', t: 'blunt' }], 'в начале каждого хода карги, пока она держит цель; других атак в это время не делает'),
            ...INNATE.annis.actions,
        ],
    },
];
