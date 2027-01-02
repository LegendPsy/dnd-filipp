// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/fey-more.js
import { innate, caster } from './innate.js';
const both = (a, b) => ({ actions: [...a.actions, ...b.actions], bonus: [...a.bonus, ...b.bonus], reactions: [...a.reactions, ...b.reactions], traits: [...a.traits, ...b.traits] });
const CAST = {
    'chwinga': innate('chwinga', { ab: 'wis', dc: 13, mod: 3, comp: 'только жестами' }, { 0: ['druidcraft', 'guidance', 'pass-without-trace', 'resistance'] }),
    'dohwar': innate('dohwar', { ab: 'cha', dc: 11, mod: 1, comp: 'без компонентов' }, { 3: ['detect-thoughts'] }),
    'fate-hag': innate('fate-hag', { ab: 'wis', dc: 14, mod: 4 }, { 0: ['bless', 'guidance', 'silent-image'], 1: ['bane', 'bestow-curse', 'divination', 'scrying'] }, {}, ['scrying']),
    'naiad': innate('naiad', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['minor-illusion'], 3: ['phantasmal-force'], 1: ['fly', 'hypnotic-pattern'] }),
    'dusk-hag': innate('dusk-hag', { ab: 'cha', dc: 15, mod: 4 }, { 0: ['detect-magic', 'disguise-self'], 3: ['dream', 'hypnotic-pattern', 'sleep'], 1: ['legend-lore', 'scrying'] }, { sleep: 'усыпляет на 9к8 хитов' }),
    'conclave-dryad': innate('conclave-dryad', { ab: 'cha', dc: 17, mod: 5 }, { 0: ['druidcraft'], 3: ['dispel-magic', 'entangle', 'plant-growth', 'spike-growth'], 1: ['moonbeam', 'grasping-vine', 'wall-of-thorns'] }),
    'hamadryad': innate('hamadryad', { ab: 'cha', dc: 12, mod: 2 }, { 2: ['entangle'], 1: ['barkskin', 'grasping-vine', 'pass-without-trace'] }),
    'sirene': innate('sirene', { ab: 'cha', dc: 13, mod: 3 }, { 1: ['crown-of-madness', 'fog-cloud', 'invisibility'] }),
    'faerie-borrower': innate('faerie-borrower', { ab: 'cha', dc: 13, mod: 3 }, { 0: ['prestidigitation'], 1: ['silent-image'] }),
    'faerie-pathlighter': innate('faerie-pathlighter', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['dancing-lights', 'detect-magic', 'prestidigitation'], 1: ['locate-creature'] }),
    'faerie-pest': innate('faerie-pest', { ab: 'cha', dc: 12, mod: 2 }, { 1: ['blindness-deafness'], 2: ['bane', 'grease'] }),
    'forlarren': innate('forlarren', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['expeditious-retreat', 'false-life', 'minor-illusion', 'prestidigitation'], 3: ['aid', 'misty-step', 'tashas-hideous-laughter'], 1: ['heal', 'heat-metal', 'mirror-image'] }),
    'sludge-hag': innate('sludge-hag', { ab: 'cha', dc: 12, mod: 2 }, { 0: ['acid-splash', 'dancing-lights', 'minor-illusion'] }),
    'dandylion': innate('dandylion', { ab: 'cha', dc: 15, mod: 4 }, { 0: ['druidcraft', 'guidance', 'purify-food-and-drink'], 1: ['speak-with-plants'], 2: ['entangle', 'goodberry'] }),
    'alseid': innate('alseid', { ab: 'cha', dc: 14, mod: 4 }, { 3: ['cure-wounds', 'charm-person', 'sleep'], 1: ['calm-emotions', 'lesser-restoration', 'plant-growth'] }),
    'lampad': innate('lampad', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['gentle-repose'] }),
    'oread': innate('oread', { ab: 'cha', dc: 14, mod: 4, hit: 6 }, { 3: ['burning-hands'], 1: ['scorching-ray'] }),
    'bheur-hag': innate('bheur-hag', { ab: 'cha', dc: 14, mod: 3, hit: 6, tier: 2 }, { 0: ['hold-person', 'ray-of-frost'], 3: ['cone-of-cold', 'ice-storm', 'wall-of-ice'], 1: ['control-weather'] }),
    'firenewt-warlock': both(innate('firenewt-warlock', { ab: 'cha', dc: 12, mod: 2 }, { 0: ['mage-armor'] }), caster('firenewt-warlock', { ab: 'cha', dc: 12, mod: 2, hit: 4, lvl: 3, pact: true }, { 0: { ids: ['fire-bolt', 'guidance', 'light', 'mage-hand', 'prestidigitation'] }, 2: { n: 2, ids: ['burning-hands', 'flaming-sphere', 'hellish-rebuke', 'scorching-ray'] } })),
    'hobgoblin-devastator': caster('hobgoblin-devastator', { ab: 'int', dc: 13, mod: 3, hit: 5, lvl: 7 }, { 0: { ids: ['acid-splash', 'fire-bolt', 'ray-of-frost', 'shocking-grasp'] }, 1: { n: 4, ids: ['fog-cloud', 'magic-missile', 'thunderwave'] }, 2: { n: 3, ids: ['gust-of-wind', 'melfs-acid-arrow', 'scorching-ray'] }, 3: { n: 3, ids: ['fireball', 'fly', 'lightning-bolt'] }, 4: { n: 1, ids: ['ice-storm'] } }),
    'hobgoblin-iron-shadow': caster('hobgoblin-iron-shadow', { ab: 'int', dc: 12, mod: 2, hit: 4, lvl: 2 }, { 0: { ids: ['minor-illusion', 'prestidigitation', 'true-strike'] }, 1: { n: 3, ids: ['charm-person', 'disguise-self', 'expeditious-retreat', 'silent-image'] } }),
    'nilbog': innate('nilbog', { ab: 'cha', dc: 12, mod: 2, comp: 'обычными компонентами' }, { 0: ['mage-hand', 'tashas-hideous-laughter'] }),
    'korred': innate('korred', { ab: 'wis', dc: 13, mod: 2, comp: 'без компонентов' }, { 0: ['commune-with-nature', 'meld-into-stone', 'stone-shape'], 1: ['conjure-elemental', 'ottos-irresistible-dance'] }, { 'conjure-elemental': '6 кругом: только галеб дур, горгулья, земляной элементаль или ксорн' }),
    'leprechaun': innate('leprechaun', { ab: 'cha', dc: 14, mod: 4 }, { 0: ['mending', 'prestidigitation'], 2: ['invisibility', 'phantasmal-force'], 1: ['fabricate', 'mislead'] }, {}, ['mending', 'fabricate']),
    'brigganock': innate('brigganock', { ab: 'cha', dc: 11, mod: 1 }, { 0: ['minor-illusion', 'spare-the-dying'], 1: ['animal-friendship', 'faerie-fire', 'meld-into-stone', 'silence'] }),
};
export const feyMore = [
    {
        id: 'chwinga', n: 'Чвинга', en: 'Chwinga', book: 'toa', size: 'tiny', type: 'elemental', align: 'n',
        ac: 15, hp: '2d4', hpAvg: 5, speed: { walk: 20, climb: 20, swim: 20 },
        ab: { str: 1, dex: 20, con: 10, int: 14, wis: 16, cha: 16 }, skills: { acrobatics: 7, perception: 7, stealth: 7 }, senses: { blindsight: 60, pp: 17 }, cr: 0, xp: 10,
        traits: [
            { id: 'chwinga-unusual-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда и питьё; погибнув, становится горстью лепестков, пыльцой, каменной фигуркой, гладким камешком или лужицей чистой воды' },
            { id: 'chwinga-evasion', n: 'Увёртливость', note: 'спасбросок Ловкости на половину урона: успех — без урона, провал — половина' },
            ...CAST.chwinga.traits,
        ],
        actions: [
            { id: 'chwinga-magical-gift', n: 'Волшебный дар', cost: 'action', use: { n: 1, on: 'long' }, note: 'гуманоид в 5 футах получает сверхъестественное благо на выбор мастера' },
            { id: 'chwinga-natural-shelter', n: 'Природное укрытие', cost: 'action', note: 'прячется в камень, живое растение или пресную воду в своём пространстве: там его ничто не может выбрать целью; выходит действием; укрытие разрушили — появляется рядом невредимым' },
            ...CAST.chwinga.actions,
        ],
    },
    {
        id: 'dohwar', n: 'Довар', en: 'Dohwar', book: 'bam', size: 'small', type: 'fey', align: 'any',
        ac: 11, hp: '3d6', hpAvg: 10, speed: { walk: 20, swim: 20 },
        ab: { str: 5, dex: 12, con: 11, int: 11, wis: 14, cha: 13 }, saves: { dex: 3, wis: 4 }, skills: { deception: 3, insight: 4, persuasion: 3 }, senses: { pp: 12 }, langs: ['common'], cr: 0, xp: 10,
        traits: [
            { id: 'dohwar-langs', n: 'Языки', note: 'кроме Общего говорит на своём языке, доварском' },
            { id: 'dohwar-telepathy', n: 'Телепатия 30 футов', note: 'мысленно говорит с существами в 30 футах' },
            { id: 'dohwar-merging', n: 'Общий разговор', note: 'два довара мысленно говорят друг с другом и с третьим согласным существом, если все трое в 30 футах друг от друга' },
            ...CAST.dohwar.traits,
        ],
        actions: [
            { id: 'dohwar-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d4 + 1', t: 'pierce' }] },
            ...CAST.dohwar.actions,
        ],
    },
    {
        id: 'murder-comet', n: 'Комета-убийца', en: 'Murder Comet', book: 'bam', size: 'medium', type: 'elemental', align: 'ne',
        ac: 19, acNote: 'природный доспех', hp: '7d8 + 35', hpAvg: 66, speed: { walk: 0, fly: 120 },
        ab: { str: 15, dex: 15, con: 20, int: 6, wis: 10, cha: 6 }, imm: ['fire', 'poi'], cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'prone', 'unconscious'], senses: { darkvision: 240, pp: 10 }, langs: ['ignan', 'terran'], cr: 5, xp: 1800,
        traits: [
            { id: 'murder-comet-explode', n: 'Взрыв при смерти', note: 'на 0 хитов взрывается: каждый в 20 футах спасается Ловкостью Сл 16, провал — 8к6 огня, успех — половина', prop: { burst: { near: 20, save: { ab: 'dex', dc: 16, half: true }, dmg: [{ d: '8d6', t: 'fire' }] } } },
            { id: 'murder-comet-flyby', n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' },
            { id: 'murder-comet-illumination', n: 'Свечение', note: 'яркий свет 30 футов и тусклый ещё 30' },
            { id: 'murder-comet-siege', n: 'Осадное чудище', note: 'предметам и строениям урон двойной' },
            { id: 'murder-comet-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'murder-comet-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'murder-comet-slam', n: 1 }, { a: 'murder-comet-spit-fire', n: 1 }] },
            { id: 'murder-comet-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 2', t: 'blunt' }, { d: '2d6', t: 'fire' }] },
            { id: 'murder-comet-spit-fire', n: 'Огненный плевок', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 60, dmg: [{ d: '2d10 + 2', t: 'fire' }] },
        ],
    },
    {
        id: 'cinder-hulk', n: 'Пепельный громила', en: 'Cinder Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'ce',
        ac: 16, acNote: 'природный доспех', hp: '8d10 + 40', hpAvg: 84, speed: { walk: 40 },
        ab: { str: 20, dex: 12, con: 20, int: 9, wis: 14, cha: 10 }, saves: { dex: 4, con: 8, wis: 5 }, skills: { perception: 5 }, imm: ['fire', 'poi'], cimm: ['exhaustion', 'poisoned'], senses: { pp: 15 }, langs: ['giant', 'ignan'], cr: 7, xp: 2900,
        traits: [
            { id: 'cinder-hulk-death-burst', n: 'Взрыв при смерти', note: 'умирая, оставляет облако пепла и дыма радиусом 10 футов: в нём ничего не видно; кто входит впервые за ход или начинает там ход, спасается Телосложением Сл 16 или получает 3к6 огня; держится минуту, сильный ветер рассеивает', prop: { burst: { near: 10, save: { ab: 'con', dc: 16 }, dmg: [{ d: '3d6', t: 'fire' }] } } },
        ],
        actions: [
            { id: 'cinder-hulk-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'cinder-hulk-slam', n: 2 }] },
            { id: 'cinder-hulk-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d10 + 5', t: 'blunt' }, { d: '3d6', t: 'fire' }] },
            { id: 'cinder-hulk-wave-of-cinders', n: 'Волна пепла', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 16, half: true }, dmg: [{ d: '7d8', t: 'fire' }], cond: [{ id: 'blinded' }], area: { shape: 'cone', size: 30 }, note: 'каждый в конусе спасается Ловкостью Сл 16: провал — 7к8 огня и слепота до конца своего следующего хода, успех — половина урона' },
            { id: 'cinder-hulk-cloud', n: 'Облако пепла', cost: 'free', save: { ab: 'con', dc: 16 }, dmg: [{ d: '3d6', t: 'fire' }], note: 'после его смерти, минуту: кто входит в облако впервые за ход или начинает в нём ход, спасается Телосложением Сл 16 или получает урон' },
        ],
    },
    {
        id: 'dust-hulk', n: 'Пыльный громила', en: 'Dust Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'cn',
        ac: 16, acNote: 'природный доспех', hp: '8d10 + 24', hpAvg: 68, speed: { walk: 0, hover: true, fly: 30 },
        ab: { str: 15, dex: 19, con: 16, int: 10, wis: 12, cha: 8 }, imm: ['poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'restrained'], senses: { darkvision: 60, pp: 11 }, langs: ['giant', 'terran'], cr: 5, xp: 1800,
        traits: [
            { id: 'dust-hulk-air-form', n: 'Облик воздуха', note: 'может войти в пространство врага и остаться там; проходит через щель шириной в дюйм' },
            { id: 'dust-hulk-death-burst', n: 'Взрыв при смерти', note: 'умирая, рассыпается пылью: каждый в 10 футах спасается Телосложением Сл 14 или ослеплён на минуту (повторяет спасбросок в конце своих ходов)', prop: { burst: { near: 10, save: { ab: 'con', dc: 14 }, cond: ['blinded'] } } },
        ],
        actions: [
            { id: 'dust-hulk-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dust-hulk-slam', n: 3 }], note: 'одну из атак может заменить «Жгучая пыль»' },
            { id: 'dust-hulk-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '2d8 + 4', t: 'blunt' }] },
            { id: 'dust-hulk-stinging-dust', n: 'Жгучая пыль', cost: 'action', save: { ab: 'con', dc: 14, half: true }, dmg: [{ d: '3d6', t: 'blunt' }], cond: [{ id: 'blinded' }], note: 'вместо одной атаки мультиатаки; только по тому, кто в его пространстве: Телосложение Сл 14, провал — 3к6 дробящего и слепота до конца своего следующего хода, успех — половина урона' },
        ],
    },
    {
        id: 'lightning-hulk', n: 'Грозовой громила', en: 'Lightning Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'cn',
        ac: 15, hp: '12d10 + 36', hpAvg: 102, speed: { walk: 0, hover: true, fly: 90 },
        ab: { str: 18, dex: 21, con: 16, int: 14, wis: 14, cha: 15 }, saves: { dex: 9, con: 7, wis: 6, cha: 6 }, skills: { perception: 6 }, res: ['cold', 'snd'], imm: ['elec', 'poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained'], senses: { pp: 16 }, langs: ['auran', 'giant'], cr: 9, xp: 5000,
        traits: [
            { id: 'lightning-hulk-nonmagic', prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'lightning-hulk-illumination', n: 'Свечение', note: 'яркий свет 20 футов и тусклый ещё 20' },
            { id: 'lightning-hulk-lightning-form', n: 'Облик молнии', note: 'входит в пространство врага и остаётся там: при первом входе за ход и если начинает там свой ход — тому 2к6 электричеством; проходит через щель шириной в дюйм' },
            { id: 'lightning-hulk-heat', n: 'Тело из молний', note: 'кто коснулся его или попал ближним ударом из 5 футов, получает 2к6 электричеством', prop: { heat: { d: '2d6', t: 'elec' } } },
        ],
        actions: [
            { id: 'lightning-hulk-arc-lightning', n: 'Дуга молнии', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 10, dmg: [{ d: '4d8', t: 'elec' }], note: 'или с расстояния до 60 футов; цель без реакций до начала своего следующего хода; молния перескакивает на второе существо в 30 футах от цели: Ловкость Сл 18 или 4к8 электричеством' },
            { id: 'lightning-hulk-arc-second', n: 'Молния перескочила', cost: 'free', save: { ab: 'dex', dc: 18 }, dmg: [{ d: '4d8', t: 'elec' }], note: 'второе существо в 30 футах от цели спасается Ловкостью Сл 18 или получает урон' },
            { id: 'lightning-hulk-inside', n: 'Облик молнии', cost: 'free', dmg: [{ d: '2d6', t: 'elec' }], note: 'он вошёл в пространство врага впервые за ход, или враг начал там свой ход' },
        ],
    },
    {
        id: 'mist-hulk', n: 'Туманный громила', en: 'Mist Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'cn',
        ac: 15, hp: '9d10 + 45', hpAvg: 94, speed: { walk: 0, hover: true, fly: 40 },
        ab: { str: 18, dex: 21, con: 20, int: 11, wis: 13, cha: 16 }, saves: { con: 8, wis: 4, cha: 6 }, skills: { perception: 4, stealth: 8 }, res: ['snd'], imm: ['poi'], cimm: ['exhaustion', 'paralyzed', 'poisoned', 'restrained'], senses: { pp: 14 }, langs: ['auran', 'giant'], cr: 6, xp: 2300,
        traits: [
            { id: 'mist-hulk-air-form', n: 'Облик воздуха', note: 'может войти в пространство другого существа и остаться там; проходит через щель шириной в дюйм' },
            { id: 'mist-hulk-death-burst', n: 'Взрыв при смерти', note: 'умирая, расплёскивается волной: каждый в 10 футах спасается Ловкостью Сл 16, провал — 2к10 дробящего и падает ничком, успех — половина урона', prop: { burst: { near: 10, save: { ab: 'dex', dc: 16, half: true }, dmg: [{ d: '2d10', t: 'blunt' }], cond: ['prone'] } } },
        ],
        actions: [
            { id: 'mist-hulk-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'mist-hulk-slam', n: 2 }] },
            { id: 'mist-hulk-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d10 + 5', t: 'cold' }] },
            { id: 'mist-hulk-hideous-wailing', n: 'Жуткий вой', cost: 'action', recharge: 5, save: { ab: 'wis', dc: 14 }, dmg: [{ d: '4d6', t: 'psy' }], cond: [{ id: 'incapacitated' }], area: { shape: 'emanation', size: 30 }, note: 'каждый в 30 футах спасается Мудростью Сл 14 (в его пространстве — с помехой) или получает 4к6 психического и недееспособен минуту (повторяет спасбросок в конце своих ходов)' },
        ],
    },
    {
        id: 'mud-hulk', n: 'Грязевой громила', en: 'Mud Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'ce',
        ac: 13, acNote: 'природный доспех', hp: '8d10 + 24', hpAvg: 68, speed: { walk: 40 },
        ab: { str: 16, dex: 8, con: 16, int: 5, wis: 9, cha: 6 }, res: ['acid'], cimm: ['exhaustion', 'paralyzed'], senses: { pp: 9 }, langs: ['giant', 'terran'], cr: 3, xp: 700,
        traits: [
            { id: 'mud-hulk-amorphous', n: 'Аморфный', note: 'проходит через щель шириной в дюйм, не протискиваясь' },
            { id: 'mud-hulk-sticky-mud', n: 'Липкая грязь', note: 'земля в 15 футах вокруг — труднопроходимая местность для всех остальных' },
        ],
        actions: [
            { id: 'mud-hulk-enveloping-slam', n: 'Обволакивающий удар', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 10, dmg: [{ d: '1d12 + 3', t: 'blunt' }], save: { ab: 'str', dc: 13 }, cond: [{ id: 'restrained' }], note: 'цель Большая или меньше спасается Силой Сл 13 или втянута внутрь: не дышит, опутана и получает 1к12 кислоты в начале каждого своего хода; в конце своих ходов повторяет спасбросок, успех — вышла. Держит одну цель, и пока держит, сквозь щели не проходит' },
            { id: 'mud-hulk-acid', n: 'Кислота внутри', cost: 'free', dmg: [{ d: '1d12', t: 'acid' }], note: 'в начале каждого хода того, кого он втянул' },
            { id: 'mud-hulk-mud-splash', n: 'Грязевой ком', cost: 'action', save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '2d6 + 3', t: 'blunt' }], area: { shape: 'sphere', size: 10 }, range: 30, note: 'в точку до 30 футов: каждый в 10 футах от неё спасается Ловкостью Сл 13, успех — половина; там труднопроходимая местность до начала следующего хода громилы' },
        ],
    },
    {
        id: 'rime-hulk', n: 'Инеевый громила', en: 'Rime Hulk', book: 'bgg', size: 'large', type: 'elemental', align: 'ne',
        ac: 15, acNote: 'природный доспех', hp: '9d10 + 36', hpAvg: 85, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 18, int: 8, wis: 9, cha: 6 }, imm: ['cold', 'poi'], cimm: ['exhaustion', 'poisoned'], senses: { pp: 9 }, langs: ['aquan', 'giant'], cr: 5, xp: 1800,
        traits: [
            { id: 'rime-hulk-death-burst', n: 'Взрыв при смерти', note: 'умирая, взрывается морозом: каждый в 10 футах спасается Телосложением Сл 15 или получает 3к6 холода', prop: { burst: { near: 10, save: { ab: 'con', dc: 15 }, dmg: [{ d: '3d6', t: 'cold' }] } } },
        ],
        actions: [
            { id: 'rime-hulk-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'rime-hulk-slam', n: 2 }] },
            { id: 'rime-hulk-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '1d10 + 4', t: 'blunt' }, { d: '2d8', t: 'cold' }] },
            { id: 'rime-hulk-trail-of-frost', n: 'Морозный след', cost: 'action', recharge: 5, save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '4d10', t: 'cold' }], note: 'проходит до своей скорости, не провоцируя атак, и сквозь Средних и меньших: каждый, в чьё пространство вошёл, спасается Телосложением Сл 15, провал — 4к10 холода и скорость −10 футов до начала следующего хода громилы, успех — половина урона' },
        ],
    },
    {
        id: 'giant-goose', n: 'Гигантский гусь', en: 'Giant Goose', book: 'bgg', size: 'large', type: 'fey', align: 'n',
        ac: 13, hp: '8d10 + 16', hpAvg: 60, speed: { walk: 30, fly: 30 },
        ab: { str: 14, dex: 16, con: 15, int: 6, wis: 14, cha: 11 }, skills: { perception: 6 }, senses: { darkvision: 60, pp: 16 }, cr: 3, xp: 700,
        traits: [
            { id: 'giant-goose-speech', n: 'Без речи', note: 'понимает Сильван и Великаний, но не говорит' },
        ],
        actions: [
            { id: 'giant-goose-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-goose-beak', n: 1 }, { a: 'giant-goose-wing', n: 2 }] },
            { id: 'giant-goose-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 10, dmg: [{ d: '2d6 + 2', t: 'blunt' }] },
            { id: 'giant-goose-wing', n: 'Крыло', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'blunt' }], save: { ab: 'str', dc: 12 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 12 или падает ничком' },
            { id: 'giant-goose-thunderous-honk', n: 'Оглушительный гогот', cost: 'action', recharge: 5, save: { ab: 'con', dc: 12, half: true }, dmg: [{ d: '3d10', t: 'snd' }], cond: [{ id: 'deafened' }], area: { shape: 'emanation', size: 30 }, note: 'каждый другой в 30 футах спасается Телосложением Сл 12: провал — 3к10 звука и глухота до начала следующего хода гуся, успех — половина урона; слышно за 300 футов' },
        ],
    },
    {
        id: 'giant-lynx', n: 'Гигантская рысь', en: 'Giant Lynx', book: 'bgg', size: 'medium', type: 'fey', align: 'n',
        ac: 14, hp: '4d8 + 4', hpAvg: 22, speed: { walk: 30, climb: 30 },
        ab: { str: 14, dex: 18, con: 13, int: 12, wis: 14, cha: 10 }, skills: { perception: 6, stealth: 6 }, res: ['cold'], senses: { truesight: 60, pp: 16 }, langs: ['giant', 'sylvan'], cr: 0.5, xp: 100,
        traits: [
            { id: 'giant-lynx-sight', n: 'Взор рыси', note: 'раз в день накладывает «Подсматривание» без компонентов (Мудрость)' },
            { id: 'giant-lynx-woodland-camouflage', n: 'Лесная маскировка', mods: [{ k: 'adv.skill-stealth', if: 'terrain:undergrowth|snow' }], note: 'преимущество на Ловкость (Скрытность), чтобы спрятаться в зарослях или снегу' },
            { id: 'giant-lynx-pounce', n: 'Прыжок на добычу', note: 'пробежала к цели не меньше 20 футов и попала когтями: цель спасается Силой Сл 12 или падает ничком (тогда бонусным действием ещё «Когти вдогонку»)', prop: { charge: { a: ['giant-lynx-claws'], save: { ab: 'str', dc: 12 }, cond: ['prone'], bonus: 'giant-lynx-claws-again' } } },
        ],
        actions: [
            { id: 'giant-lynx-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'slash' }] },
        ],
        bonus: [
            { id: 'giant-lynx-claws-again', n: 'Когти вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'slash' }], note: 'только после «Прыжка на добычу», если цель упала' },
        ],
    },
    {
        id: 'giant-ox', n: 'Гигантский бык', en: 'Giant Ox', book: 'bgg', size: 'huge', type: 'fey', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '10d12 + 40', hpAvg: 105, speed: { walk: 40 },
        ab: { str: 22, dex: 10, con: 19, int: 4, wis: 11, cha: 9 }, senses: { pp: 10 }, cr: 3, xp: 700,
        traits: [
            { id: 'giant-ox-speech', n: 'Без речи', note: 'понимает Сильван и Великаний, но не говорит' },
            { id: 'giant-ox-burden', n: 'Вьючное животное', note: 'считается на размер больше, когда считают, сколько он несёт' },
            { id: 'giant-ox-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона, а цель спасается Силой Сл 16 или падает ничком', prop: { charge: { a: ['giant-ox-gore'], dmg: [{ d: '2d6', t: 'pierce' }], save: { ab: 'str', dc: 16 }, cond: ['prone'] } } },
        ],
        actions: [
            { id: 'giant-ox-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d6 + 6', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-ram', n: 'Гигантский баран', en: 'Giant Ram', book: 'bgg', size: 'large', type: 'fey', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '3d10 + 12', hpAvg: 28, speed: { walk: 50 },
        ab: { str: 19, dex: 12, con: 18, int: 3, wis: 14, cha: 10 }, res: ['cold', 'fire', 'elec'], senses: { pp: 12 }, cr: 1, xp: 200,
        traits: [
            { id: 'giant-ram-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'giant-ram-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал тараном: цель спасается Силой Сл 14 или падает ничком', prop: { charge: { a: ['giant-ram-ram'], save: { ab: 'str', dc: 14 }, cond: ['prone'] } } },
        ],
        actions: [
            { id: 'giant-ram-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d4 + 4', t: 'blunt' }, { d: '1d6', t: 'force' }] },
            { id: 'giant-ram-force-bolt', n: 'Силовой заряд', cost: 'action', atk: 'ranged-spell', hit: 4, range: 30, dmg: [{ d: '2d6', t: 'force' }] },
        ],
        reactions: [
            { id: 'giant-ram-absorbent-fleece', n: 'Впитывающее руно', cost: 'reaction', recharge: 6, note: 'выдержал спасбросок от заклинания или заклинание промахнулось по нему: сразу бьёт «Силовым зарядом»', when: 'save' },
        ],
    },
    {
        id: 'grinning-cat', n: 'Ухмыляющийся кот', en: 'Grinning Cat', book: 'bgg', size: 'large', type: 'fey', align: 'cn',
        ac: 12, hp: '7d10 + 7', hpAvg: 45, speed: { walk: 40, climb: 40 },
        ab: { str: 14, dex: 15, con: 13, int: 15, wis: 14, cha: 16 }, skills: { perception: 4, stealth: 6 }, senses: { darkvision: 60, pp: 14 }, langs: ['common', 'sylvan'], cr: 1, xp: 200,
        traits: [
            { id: 'grinning-cat-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
        ],
        actions: [
            { id: 'grinning-cat-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'pierce' }] },
            { id: 'grinning-cat-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'slash' }], save: { ab: 'str', dc: 12 }, cond: [{ id: 'prone' }], note: 'если был невидим перед атакой, цель спасается Силой Сл 12 или падает ничком (тогда бонусным действием ещё укус)' },
            { id: 'grinning-cat-fade-away', n: 'Растаять', cost: 'action', cond: [{ id: 'invisible' }], note: 'невидим час или пока не атакует; может оставить видимой часть себя: хвост, голову или одну улыбку; снаряжение исчезает с ним' },
        ],
        bonus: [
            { id: 'grinning-cat-fade-back', n: 'Проявиться', cost: 'bonus', note: 'становится видимым целиком или частью' },
            { id: 'grinning-cat-grinning-step', n: 'Шаг с улыбкой', cost: 'bonus', note: 'переносится до 60 футов в видимое свободное место' },
            { id: 'grinning-cat-bite-again', n: 'Укус вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'pierce' }], note: 'только если цель упала от когтей невидимого кота' },
        ],
    },
    {
        id: 'fate-hag', n: 'Карга судьбы', en: 'Fate Hag', book: 'bmt', size: 'medium', type: 'fey', align: 'n',
        ac: 14, acNote: 'природный доспех', hp: '13d8 + 13', hpAvg: 71, speed: { walk: 30 },
        ab: { str: 12, dex: 14, con: 13, int: 12, wis: 18, cha: 15 }, saves: { con: 3, wis: 6 }, skills: { arcana: 5, deception: 6, history: 5, perception: 6 }, cimm: ['charmed'], senses: { truesight: 60, pp: 16 }, cr: 4, xp: 1100,
        traits: [
            { id: 'fate-hag-langs', n: 'Языки', note: 'говорит на всех языках' },
            { id: 'fate-hag-legend-res', n: 'Легендарное сопротивление', note: '2 раза в день: провалив спасбросок, может считать его успешным (счёт за вами)' },
            { id: 'fate-hag-trace', n: 'Проследить нити', note: 'раз в день накладывает «Знание легенд» без материальных компонентов (Мудрость)' },
            { id: 'fate-hag-legendary', n: 'Легендарные действия', note: 'три очка на круг, тратит в конце чужого хода, по одному делу за раз: перенестись (1), спутать нити (1), проклятие судьбы (2). Очки возвращаются в начале её хода' },
            ...CAST['fate-hag'].traits,
        ],
        legendary: {
            n: 3, pay: { 'fate-hag-curse': 2 },
            acts: [
                { id: 'fate-hag-shift', n: 'Перенестись', cost: 'auto', note: 'одно очко из трёх: до 30 футов в видимое свободное место' },
                { id: 'fate-hag-tangle', n: 'Спутать нити', cost: 'auto', range: 60, save: { ab: 'str', dc: 14 }, note: 'одно очко из трёх: видимое существо в 60 футах спасается Силой Сл 14 или его скорость 0 до конца его следующего хода' },
                { id: 'fate-hag-curse', n: 'Проклятие судьбы', cost: 'auto', range: 60, save: { ab: 'wis', dc: 14 }, note: 'два очка из трёх: существо в 60 футах спасается Мудростью Сл 14 (с помехой, если ранило каргу за последнюю минуту) или минуту бросает проверки, атаки и спасброски с помехой; кончается после трёх успехов' },
            ],
        },
        actions: [
            { id: 'fate-hag-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fate-hag-shears', n: 2 }], note: 'одну атаку может заменить заклинанием' },
            { id: 'fate-hag-shears', n: 'Ножницы', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'force' }], note: 'существо атакует с помехой до конца следующего хода карги' },
            ...CAST['fate-hag'].actions,
            { id: 'fate-hag-curse-harm', n: 'Проклятие судьбы', cost: 'free', dmg: [{ d: '2d6', t: 'force' }], note: 'проклятый впервые за ход провалил проверку, атаку или спасбросок' },
        ],
    },
    {
        id: 'riffler', n: 'Пролистыватель', en: 'Riffler', book: 'bmt', size: 'small', type: 'fey', align: 'cn',
        ac: 15, acNote: 'природный доспех', hp: '20d6 + 20', hpAvg: 90, speed: { walk: 30, burrow: 20 },
        ab: { str: 8, dex: 16, con: 12, int: 11, wis: 15, cha: 17 }, saves: { dex: 6, cha: 6 }, skills: { arcana: 6, insight: 5, sleight: 9, stealth: 6 }, res: ['necro', 'rad'], senses: { darkvision: 60, pp: 12 }, langs: ['common', 'sylvan'], cr: 5, xp: 1800,
        traits: [
            { id: 'riffler-card-sense', n: 'Чутьё на карты', note: 'чует волшебные карты в миле от себя и знает, в какой они стороне; защита от прорицания мешает' },
            { id: 'riffler-riffling-step', n: 'Шаг сквозь колоду', note: 'роет любой немагический материал, кроме железа: он расходится, как карты, и смыкается за спиной' },
        ],
        actions: [
            { id: 'riffler-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'riffler-spectral-card', n: 2 }] },
            { id: 'riffler-spectral-card', n: 'Призрачная карта', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d10 + 3', t: 'force' }, { d: '1d10', t: ['rad', 'necro'] }], note: 'или с расстояния до 60 футов; к урону силовым полем ещё 1к10: на костях чётное — излучение, нечётное — некротический' },
            { id: 'riffler-card-spray', n: 'Веер карт', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 14, half: true }, dmg: [{ d: '5d10', t: 'force' }], cond: [{ id: 'restrained' }], area: { shape: 'cone', size: 30 }, note: 'каждый в конусе спасается Ловкостью Сл 14: провал — 5к10 силового и опутан картами на минуту (повторяет спасбросок в конце своих ходов), успех — половина урона' },
            { id: 'riffler-plane-shift', n: 'Уход в иной мир', cost: 'action', note: 'накладывает «Уход в иной мир» только на себя, без материальных компонентов (Харизма)' },
        ],
        reactions: [
            { id: 'riffler-shuffle-destiny', n: 'Перетасовать судьбу', cost: 'reaction', note: 'видимое существо в 30 футах бросает проверку, атаку или спасбросок: оно бросает ещё 1к6 и прибавляет или вычитает его, как решит пролистыватель', when: 'other-roll' },
        ],
    },
    {
        id: 'naiad', n: 'Наяда', en: 'Naiad', book: 'mot', size: 'medium', type: 'fey', align: 'cn',
        ac: 15, acNote: 'природный доспех', hp: '7d8', hpAvg: 31, speed: { walk: 30, swim: 30 },
        ab: { str: 10, dex: 16, con: 11, int: 15, wis: 10, cha: 18 }, skills: { persuasion: 6, sleight: 5 }, res: ['psy'], imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'], senses: { pp: 10 }, langs: ['common', 'sylvan'], cr: 2, xp: 450,
        traits: [
            { id: 'naiad-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'naiad-invisible-in-water', n: 'Невидимость в воде', note: 'полностью погружённая в воду, невидима' },
            { id: 'naiad-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.naiad.traits,
        ],
        actions: [
            { id: 'naiad-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'naiad-psychic-touch', n: 2 }] },
            { id: 'naiad-psychic-touch', n: 'Касание разума', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d10 + 4', t: 'psy' }] },
            ...CAST.naiad.actions,
        ],
    },
    {
        id: 'pech', n: 'Печ', en: 'Pech', book: 'qftis', size: 'small', type: 'elemental', align: 'ng',
        ac: 17, acNote: 'природный доспех', hp: '11d6 + 44', hpAvg: 82, speed: { walk: 30, burrow: 20 },
        ab: { str: 19, dex: 11, con: 18, int: 11, wis: 14, cha: 10 }, saves: { con: 6, wis: 4 }, skills: { athletics: 6, perception: 4, survival: 4 }, cimm: ['petrified'], senses: { darkvision: 120, tremorsense: 120, pp: 14 }, langs: ['common', 'terran'], cr: 4, xp: 1100,
        traits: [
            { id: 'pech-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'pech-sunlight-sensitivity', n: 'Чувствительность к солнцу', mods: [{ k: 'dis.attack', if: 'light:sun' }], note: 'под солнечным светом атакует с помехой' },
        ],
        actions: [
            { id: 'pech-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'pech-fortified-pickaxe', n: 2 }], note: 'попал обоими ударами по Большому или меньшему: тот спасается Силой Сл 14 или падает ничком' },
            { id: 'pech-fortified-pickaxe', n: 'Укреплённая кирка', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 4', t: 'force' }], note: 'по конструкту или предмету попадание всегда критическое' },
            { id: 'pech-stone-shape', n: 'Формовка камня', cost: 'action', use: { n: 3, on: 'long' }, note: 'накладывает заклинание «Изменение формы камня» без компонентов (Мудрость)' },
            { id: 'pech-communal', n: 'Общее колдовство', cost: 'action', use: { n: 2, on: 'long' }, note: 'дважды в день: рядом в 30 футах ещё три печа — «Каменная стена», ещё семь — «Высшее восстановление» (Мудрость, Сл 12, без компонентов); каждый участник тратит своё использование' },
        ],
    },
    {
        id: 'fume-drake', n: 'Дымный дрейк', en: 'Fume Drake', book: 'dosi', size: 'small', type: 'elemental', align: 'n',
        ac: 12, hp: '5d6 + 5', hpAvg: 22, speed: { walk: 30, fly: 30 },
        ab: { str: 6, dex: 14, con: 12, int: 6, wis: 10, cha: 11 }, imm: ['fire', 'poi'], cimm: ['poisoned'], senses: { darkvision: 60, pp: 10 }, langs: ['draconic', 'ignan'], cr: 0.25, xp: 50,
        traits: [
            { id: 'fume-drake-death-burst', n: 'Взрыв при смерти', note: 'умирая, взрывается ядовитым дымом: каждый в 5 футах спасается Телосложением Сл 11 или получает 1к8 яда', prop: { burst: { save: { ab: 'con', dc: 11 }, dmg: [{ d: '1d8', t: 'poi' }] } } },
            { id: 'fume-drake-nature', n: 'Необычная природа', note: 'ему не нужны еда, питьё и сон' },
        ],
        actions: [
            { id: 'fume-drake-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'fire' }] },
            { id: 'fume-drake-scalding-breath', n: 'Обжигающее дыхание', cost: 'action', recharge: 6, save: { ab: 'dex', dc: 11, half: true }, dmg: [{ d: '1d8', t: 'fire' }], area: { shape: 'cone', size: 15 }, note: 'каждый в конусе спасается Ловкостью Сл 11, успех — половина' },
        ],
    },
    {
        id: 'dusk-hag', n: 'Сумеречная карга', en: 'Dusk Hag', book: 'erlw', size: 'medium', type: 'fey', align: 'ne',
        ac: 17, acNote: 'природный доспех', hp: '15d8 + 15', hpAvg: 82, speed: { walk: 30 },
        ab: { str: 11, dex: 14, con: 12, int: 17, wis: 16, cha: 18 }, saves: { int: 6, wis: 6 }, skills: { deception: 7, insight: 6, perception: 6 }, cimm: ['blinded', 'charmed', 'frightened'], senses: { blindsight: 60, pp: 16 }, langs: ['common', 'giant', 'infernal'], cr: 6, xp: 2300,
        traits: [
            { id: 'dusk-hag-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST['dusk-hag'].traits,
        ],
        actions: [
            { id: 'dusk-hag-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dusk-hag-nightmare-touch', n: 2 }] },
            { id: 'dusk-hag-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 2', t: 'slash' }] },
            { id: 'dusk-hag-nightmare-touch', n: 'Касание кошмара', cost: 'action', atk: 'melee-spell', hit: 7, reach: 5, dmg: [{ d: '4d6 + 4', t: 'psy' }], note: 'цель без сознания получает ещё 3к6 психического и проклята, пока карга жива или проклятие не сняли: после каждого продолжительного отдыха максимум хитов −1к10', onHit: [{ id: 'asleep', n: 'цель без сознания', add: true, dmg: [{ d: '3d6', t: 'psy' }] }] },
            ...CAST['dusk-hag'].actions,
        ],
        reactions: [
            { id: 'dusk-hag-dream-eater', n: 'Пожирание сна', cost: 'reaction', save: { ab: 'wis', dc: 15 }, dmg: [{ d: '2d10', t: 'psy' }], note: 'видимое существо в 30 футах приходит в сознание: спасбросок Мудрости Сл 15 или 2к10 психического, а карга лечится на столько же', when: 'near-feel' },
        ],
    },
    {
        id: 'valenar-hawk', n: 'Валенарский ястреб', en: 'Valenar Hawk', book: 'erlw', size: 'tiny', type: 'fey', align: 'n',
        ac: 14, hp: '4d4', hpAvg: 10, speed: { walk: 10, fly: 60 },
        ab: { str: 8, dex: 18, con: 10, int: 9, wis: 16, cha: 11 }, skills: { perception: 5 }, senses: { pp: 15 }, langs: ['elvish'], cr: 0.125, xp: 25,
        traits: [
            { id: 'valenar-hawk-speech', n: 'Без речи', note: 'понимает Сильван, но не говорит' },
            { id: 'valenar-hawk-bonding', n: 'Узы', note: 'понаблюдав час за существом в 30 футах, связывается с ним: говорят мысленно до 100 футов, пока не выберет другого или тот не погибнет' },
            { id: 'valenar-hawk-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [
            { id: 'valenar-hawk-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d4 + 4', t: 'slash' }] },
        ],
    },
    {
        id: 'valenar-hound', n: 'Валенарская гончая', en: 'Valenar Hound', book: 'erlw', size: 'medium', type: 'fey', align: 'n',
        ac: 14, acNote: 'природный доспех', hp: '3d8 + 6', hpAvg: 19, speed: { walk: 40 },
        ab: { str: 17, dex: 15, con: 14, int: 10, wis: 15, cha: 11 }, skills: { perception: 4 }, senses: { pp: 14 }, langs: ['elvish'], cr: 0.5, xp: 100,
        traits: [
            { id: 'valenar-hound-speech', n: 'Без речи', note: 'понимает Сильван, но не говорит' },
            { id: 'valenar-hound-bonding', n: 'Узы', note: 'понаблюдав час за существом в 30 футах, связывается с ним: говорят мысленно до 100 футов, пока не выберет другого или тот не погибнет' },
            { id: 'valenar-hound-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
        ],
        actions: [
            { id: 'valenar-hound-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'pierce' }], save: { ab: 'str', dc: 13 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 13 или падает ничком' },
        ],
    },
    {
        id: 'valenar-steed', n: 'Валенарский скакун', en: 'Valenar Steed', book: 'erlw', size: 'large', type: 'fey', align: 'n',
        ac: 13, hp: '3d10 + 6', hpAvg: 22, speed: { walk: 60 },
        ab: { str: 14, dex: 16, con: 14, int: 10, wis: 15, cha: 11 }, skills: { perception: 4 }, senses: { pp: 14 }, langs: ['elvish'], cr: 0.5, xp: 100,
        traits: [
            { id: 'valenar-steed-speech', n: 'Без речи', note: 'понимает Сильван, но не говорит' },
            { id: 'valenar-steed-bonding', n: 'Узы', note: 'понаблюдав час за существом в 30 футах, связывается с ним: говорят мысленно до 100 футов, пока не выберет другого или тот не погибнет' },
        ],
        actions: [
            { id: 'valenar-steed-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'blunt' }] },
        ],
    },
    {
        id: 'animated-breath', n: 'Ожившее дыхание', en: 'Animated Breath', book: 'ftd', size: 'large', type: 'elemental', align: 'ne',
        ac: 15, acNote: 'природный доспех', hp: '10d10 + 40', hpAvg: 95, speed: { walk: 30, hover: true, fly: 30 },
        ab: { str: 19, dex: 11, con: 18, int: 6, wis: 10, cha: 5 }, cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'restrained', 'unconscious'], senses: { darkvision: 60, pp: 10 }, cr: 6, xp: 2300, res: '$breath-form.t',
        choose: [{ id: 'breath-form', n: 'Какое дыхание ожило', from: { opts: [{ id: 'acid', n: 'Кислота', data: { t: ['acid'] } }, { id: 'cold', n: 'Холод', data: { t: ['cold'] } }, { id: 'fire', n: 'Огонь', data: { t: ['fire'] } }, { id: 'lightning', n: 'Молния', data: { t: ['elec'] } }, { id: 'poison', n: 'Яд', data: { t: ['poi'] } }] } }],
        traits: [
            { id: 'animated-breath-speech', n: 'Без речи', note: 'понимает Драконий, но не говорит' },
            { id: 'animated-breath-chromatic-form', n: 'Цветной облик', note: 'облик по дыханию создателя: от него сопротивление, урон удара и особые умения; у холодного КД 17' },
            { id: 'animated-breath-fire-aura', n: 'Огненная аура', note: 'только огненный: в начале каждого его хода всем в 5 футах 1к6 огня; кто касается его или бьёт вблизи, получает 1к6 огня' },
            { id: 'animated-breath-putrid-aura', n: 'Гнилостная аура', note: 'только кислотный и ядовитый: кто начинает ход в 5 футах, спасается Телосложением Сл 15 или отравлен до начала своего следующего хода; кто касается его или бьёт вблизи, получает 1к6 кислоты' },
        ],
        actions: [
            { id: 'animated-breath-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'animated-breath-slam', n: 2 }] },
            { id: 'animated-breath-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }, { d: '2d10', t: '$breath-form.t' }] },
            { id: 'animated-breath-fire-aura-harm', n: 'Огненная аура', cost: 'free', dmg: [{ d: '1d6', t: 'fire' }], note: 'только огненный: в начале каждого его хода всем в 5 футах, и тому, кто коснулся его или попал вблизи' },
            { id: 'animated-breath-putrid-aura-harm', n: 'Кислотное тело', cost: 'free', dmg: [{ d: '1d6', t: 'acid' }], note: 'только кислотный и ядовитый: тому, кто коснулся его или попал вблизи' },
        ],
        bonus: [
            { id: 'animated-breath-lightning-burst', n: 'Бросок молнии', cost: 'bonus', dmg: [{ d: '1d6', t: 'elec' }], note: 'только грозовой: переносится до 30 футов в видимое место, и каждому в 5 футах от него 1к6 электричеством' },
        ],
    },
    {
        id: 'blistercoil-weird', n: 'Жгучий вихревик', en: 'Blistercoil Weird', book: 'ggr', size: 'medium', type: 'elemental', align: 'cn',
        ac: 13, hp: '7d8 + 14', hpAvg: 45, speed: { walk: 40, swim: 60 },
        ab: { str: 16, dex: 16, con: 15, int: 5, wis: 10, cha: 7 }, res: ['cold', 'fire'], imm: ['poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60, pp: 10 }, langs: ['draconic'], cr: 4, xp: 1100,
        traits: [
            { id: 'blistercoil-weird-nonmagic', prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'blistercoil-weird-feed-on-fire', n: 'Питается огнём', note: 'урон огнём от магии увеличивает его на размер; Большой и крупнее бросает проверки и спасброски Силы с преимуществом; начав ход Громадным, взрывается: каждый в 30 футах спасается Ловкостью Сл 12, провал — 8к6 огня, успех — половина, и он снова Средний' },
            { id: 'blistercoil-weird-form-of-fire-and-water', n: 'Облик огня и воды', note: 'проходит через щель в дюйм; входит в пространство врага: впервые за ход тому 1к10 огня, и он горит (1к10 огня в начале своих ходов, пока кто-то не потушит действием)' },
            { id: 'blistercoil-weird-heated-body', n: 'Раскалённое тело', note: 'кто коснулся его или попал ближним ударом из 5 футов, получает 1к10 огня', prop: { heat: { d: '1d10', t: 'fire' } } },
            { id: 'blistercoil-weird-illumination', n: 'Свечение', note: 'яркий свет 30 футов и тусклый ещё 30' },
        ],
        actions: [
            { id: 'blistercoil-weird-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'blunt' }, { d: '2d6', t: 'fire' }], note: 'Большой и крупнее бьёт на 2к8 + 3 дробящего и 4к6 огня', onHit: [{ id: 'big', n: 'Большой и крупнее', add: true, dmg: [{ d: '1d8', t: 'blunt' }, { d: '2d6', t: 'fire' }] }] },
            { id: 'blistercoil-weird-explode', n: 'Взрыв Громадного', cost: 'free', save: { ab: 'dex', dc: 12, half: true }, area: { shape: 'emanation', size: 30 }, dmg: [{ d: '8d6', t: 'fire' }], note: 'начал ход Громадным: каждый в 30 футах спасается Ловкостью Сл 12, успех — половина, и он снова Средний' },
            { id: 'blistercoil-weird-burning', n: 'Горит', cost: 'free', dmg: [{ d: '1d10', t: 'fire' }], note: 'он вошёл в пространство врага впервые за ход; потом в начале каждого хода горящего, пока кто-то не потушит действием' },
        ],
    },
    {
        id: 'conclave-dryad', n: 'Дриада конклава', en: 'Conclave Dryad', book: 'ggr', size: 'medium', type: 'fey', align: 'lg',
        ac: 16, acNote: 'природный доспех', hp: '22d8 + 44', hpAvg: 143, speed: { walk: 30 },
        ab: { str: 12, dex: 19, con: 14, int: 19, wis: 20, cha: 21 }, saves: { int: 8, wis: 9, cha: 9 }, skills: { arcana: 8, nature: 8, perception: 9 }, senses: { darkvision: 60, pp: 19 }, langs: ['common', 'elvish', 'sylvan'], cr: 9, xp: 5000,
        traits: [
            { id: 'conclave-dryad-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'conclave-dryad-speak-with-beasts-and-plants', n: 'Речь зверей и растений', note: 'говорит со зверями и растениями, как на общем языке' },
            ...CAST['conclave-dryad'].traits,
        ],
        actions: [
            { id: 'conclave-dryad-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'conclave-dryad-vine-staff', n: 3 }], note: 'посохом, луком или вперемешку' },
            { id: 'conclave-dryad-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'conclave-dryad-longbow', n: 3 }] },
            { id: 'conclave-dryad-multi-3', n: 'Мультиатака', cost: 'action', multi: [{ a: 'conclave-dryad-vine-staff', n: 2 }, { a: 'conclave-dryad-longbow', n: 1 }] },
            { id: 'conclave-dryad-multi-4', n: 'Мультиатака', cost: 'action', multi: [{ a: 'conclave-dryad-vine-staff', n: 1 }, { a: 'conclave-dryad-longbow', n: 2 }] },
            { id: 'conclave-dryad-vine-staff', n: 'Лозовый посох', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '2d6 + 5', t: 'blunt' }], save: { ab: 'dex', dc: 17 }, cond: [{ id: 'restrained' }], note: 'существо спасается Ловкостью Сл 17 или опутано лозой на минуту; вырваться действием: Сила (Атлетика) или Ловкость (Акробатика) Сл 17' },
            { id: 'conclave-dryad-longbow', n: 'Длинный лук', cost: 'action', atk: 'ranged-weapon', hit: 8, range: 150, dmg: [{ d: '1d8 + 4', t: 'pierce' }], note: 'дальность 150/600 футов' },
            { id: 'conclave-dryad-summon-mount', n: 'Призвать скакуна', cost: 'action', use: { n: 1, on: 'long' }, note: 'на 8 часов в 60 футах появляется скакун с числами лося: он растение, Интеллект 6, понимает Сильван; до мили говорит с дриадой мысленно' },
            { id: 'conclave-dryad-suppress-magic', n: 'Подавить магию', cost: 'action', recharge: 5, note: 'видимая волшебная вещь в 120 футах (не артефакт) на 10 минут теряет магию; кончается раньше, если дриада недееспособна, мертва или прекратила это сама' },
            ...CAST['conclave-dryad'].actions,
        ],
        bonus: [
            ...CAST['conclave-dryad'].bonus,
        ],
    },
    {
        id: 'fluxcharger', n: 'Потоковый заряжатель', en: 'Fluxcharger', book: 'ggr', size: 'large', type: 'elemental', align: 'cn',
        ac: 16, acNote: 'природный доспех', hp: '8d10 + 16', hpAvg: 60, speed: { walk: 0, fly: 60 },
        ab: { str: 15, dex: 18, con: 15, int: 6, wis: 10, cha: 7 }, res: ['snd'], imm: ['elec', 'poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60, pp: 10 }, langs: ['draconic'], cr: 7, xp: 2900,
        traits: [
            { id: 'fluxcharger-nonmagic', prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'fluxcharger-amplify-lightning', n: 'Усилитель молний', note: 'заклинание с уроном электричеством, задевшее его областью, наносит ещё 2к8 электричеством' },
        ],
        actions: [
            { id: 'fluxcharger-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fluxcharger-slam', n: 2 }] },
            { id: 'fluxcharger-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fluxcharger-arc-lightning', n: 2 }] },
            { id: 'fluxcharger-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '2d8 + 4', t: 'blunt' }, { d: '3d6', t: 'fire' }] },
            { id: 'fluxcharger-arc-lightning', n: 'Дуга молнии', cost: 'action', atk: 'ranged-spell', hit: 7, range: 30, dmg: [{ d: '3d10', t: 'elec' }], note: 'молния перескакивает на второе существо в 30 футах от цели: Ловкость Сл 15 или 3к8 электричеством; сам получает 1к10 силового' },
            { id: 'fluxcharger-arc-second', n: 'Молния перескочила', cost: 'free', save: { ab: 'dex', dc: 15 }, dmg: [{ d: '3d8', t: 'elec' }], note: 'второе существо в 30 футах от цели спасается Ловкостью Сл 15 или получает урон' },
        ],
    },
    {
        id: 'galvanice-weird', n: 'Гальваноледяной вихревик', en: 'Galvanice Weird', book: 'ggr', size: 'medium', type: 'elemental', align: 'cn',
        ac: 12, acNote: 'природный доспех', hp: '3d8 + 9', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 14, dex: 10, con: 17, int: 3, wis: 10, cha: 5 }, res: ['cold', 'elec'], imm: ['poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60, pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'galvanice-weird-nonmagic', prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'galvanice-weird-death-burst', n: 'Взрыв при смерти', note: 'умирая, взрывается льдом и молниями: каждый в 10 футах спасается Ловкостью Сл 13, провал — 2к6 электричеством, успех — половина', prop: { burst: { near: 10, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '2d6', t: 'elec' }] } } },
        ],
        actions: [
            { id: 'galvanice-weird-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }, { d: '2d4', t: 'elec' }], save: { ab: 'con', dc: 13 }, note: 'существо спасается Телосложением Сл 13 или без реакций до начала следующего хода вихревика' },
            { id: 'fluxcharger-arc-self', n: 'Отдача молнии', cost: 'free', dmg: [{ d: '1d10', t: 'force' }], note: 'после «Дуги молнии» столько получает он сам: запишите ему в «Хиты»' },
        ],
    },
    {
        id: 'wynling', n: 'Винлинг', en: 'Wynling', book: 'jttrc', size: 'tiny', type: 'fey', align: 'cn',
        ac: 15, hp: '6d4 + 6', hpAvg: 21, speed: { walk: 30, fly: 40 },
        ab: { str: 3, dex: 20, con: 13, int: 10, wis: 14, cha: 16 }, skills: { sleight: 7, stealth: 7 }, senses: { darkvision: 60, pp: 12 }, langs: ['sylvan'], cr: 0.5, xp: 100,
        actions: [
            { id: 'wynling-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d4 + 5', t: 'blunt' }] },
            { id: 'wynling-cloak-of-the-mountain', n: 'Плащ гор', cost: 'action', recharge: 4, cond: [{ id: 'invisible' }], note: 'невидим вместе со снаряжением минуту или пока не бросит атаку' },
        ],
        reactions: [
            { id: 'wynling-tricksters-flight', n: 'Полёт проказника', cost: 'reaction', note: 'видимое существо промахнулось по нему: пролетает до 30 футов, не провоцируя атак', when: 'missed-me' },
        ],
    },
    {
        id: 'hamadryad', n: 'Гамадриада', en: 'Hamadryad', book: 'mabjov', size: 'medium', type: 'fey', align: 'cn',
        ac: 13, hp: '5d8 + 10', hpAvg: 32, speed: { walk: 30 },
        ab: { str: 10, dex: 16, con: 14, int: 14, wis: 10, cha: 15 }, skills: { perception: 2, stealth: 6 }, senses: { darkvision: 60, pp: 12 }, langs: ['sylvan'], cr: 2, xp: 450, acNote: 'с «Дубовой корой» — 16',
        traits: [
            { id: 'hamadryad-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'hamadryad-speak-with-beasts-and-plants', n: 'Речь зверей и растений', note: 'говорит со зверями и растениями, как на общем языке' },
            { id: 'hamadryad-tree-stride', n: 'Шаг сквозь деревья', note: 'раз в свой ход за 10 футов движения входит в живое дерево рядом и выходит из другого в 60 футах; оба не меньше Большого размера' },
            ...CAST.hamadryad.traits,
        ],
        actions: [
            { id: 'hamadryad-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'hamadryad-claw', n: 2 }] },
            { id: 'hamadryad-claw', n: 'Коготь', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'slash' }, { d: '3d6', t: 'poi' }], note: 'или с расстояния до 5 футов' },
            ...CAST.hamadryad.actions,
        ],
        bonus: [
            ...CAST.hamadryad.bonus,
        ],
    },
    {
        id: 'sirene', n: 'Сирена', en: 'Sirene', book: 'mabjov', size: 'medium', type: 'fey', align: 'cn',
        ac: 14, hp: '14d8', hpAvg: 63, speed: { walk: 30, swim: 30 },
        ab: { str: 12, dex: 18, con: 11, int: 12, wis: 10, cha: 16 }, skills: { performance: 5, persuasion: 5, stealth: 6 }, senses: { darkvision: 60, pp: 10 }, langs: ['common', 'elvish', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'sirene-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'sirene-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.sirene.traits,
        ],
        actions: [
            { id: 'sirene-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'sirene-dagger', n: 2 }] },
            { id: 'sirene-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'sirene-shortbow', n: 2 }] },
            { id: 'sirene-dagger', n: 'Кинжал', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d4 + 4', t: 'pierce' }, { d: '1d6', t: 'cold' }], note: 'или с расстояния до 5 футов' },
            { id: 'sirene-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 6, range: 80, dmg: [{ d: '1d6 + 4', t: 'pierce' }], note: 'дальность 80/320 футов' },
            { id: 'sirene-song', n: 'Песня сирены', cost: 'action', use: { n: 2, on: 'long' }, save: { ab: 'wis', dc: 13 }, note: 'накладывает «Внушение» на всех, кого выберет, в пределах мили; спасаются с помехой' },
            ...CAST.sirene.actions,
        ],
    },
    {
        id: 'faerie-borrower', n: 'Фея-заимщик', en: 'Faerie Borrower', book: 'mcv4ec', size: 'tiny', type: 'fey', align: 'cn',
        ac: 15, hp: '5d4', hpAvg: 12, speed: { walk: 10, fly: 30 },
        ab: { str: 2, dex: 20, con: 10, int: 13, wis: 12, cha: 16 }, skills: { sleight: 7, stealth: 7 }, senses: { pp: 11 }, langs: ['common', 'sylvan'], cr: 0.5, xp: 100,
        traits: [
            { id: 'faerie-borrower-flyby', n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' },
            ...CAST['faerie-borrower'].traits,
        ],
        actions: [
            { id: 'faerie-borrower-needle-blade', n: 'Клинок-игла', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d4 + 5', t: 'pierce' }] },
            { id: 'faerie-borrower-magic-mockery', n: 'Волшебная насмешка', cost: 'action', save: { ab: 'wis', dc: 13 }, dmg: [{ d: '1d6', t: 'psy' }], range: 60, note: 'видимое существо в 60 футах спасается Мудростью Сл 13 или получает 1к6 психического и до начала следующего хода феи бросает атаки и проверки с помехой' },
            ...CAST['faerie-borrower'].actions,
        ],
        reactions: [
            { id: 'faerie-borrower-tricksy-parry', n: 'Ловкая отмашка', cost: 'reaction', note: 'получив урон, уменьшает его на 1к4', when: 'damage' },
        ],
    },
    {
        id: 'faerie-pathlighter', n: 'Фея-светоч', en: 'Faerie Pathlighter', book: 'mcv4ec', size: 'medium', type: 'fey', align: 'cg',
        ac: 12, hp: '7d8 + 7', hpAvg: 38, speed: { walk: 30, hover: true, fly: 30 },
        ab: { str: 10, dex: 14, con: 12, int: 13, wis: 17, cha: 18 }, skills: { insight: 5, perception: 5, survival: 5 }, senses: { pp: 15 }, langs: ['common', 'sylvan'], cr: 2, xp: 450,
        traits: [
            { id: 'faerie-pathlighter-faerie-illumination', n: 'Свечение', note: 'тусклый свет 15 футов' },
            ...CAST['faerie-pathlighter'].traits,
        ],
        actions: [
            { id: 'faerie-pathlighter-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'faerie-pathlighter-shining-strike', n: 2 }] },
            { id: 'faerie-pathlighter-shining-strike', n: 'Сияющий удар', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '2d6', t: 'rad' }], save: { ab: 'dex', dc: 14 }, note: 'или с расстояния до 30 футов; существо спасается Ловкостью Сл 14 или окутано светом до конца следующего хода феи: атаки по нему с преимуществом, невидимость ему не помогает' },
            ...CAST['faerie-pathlighter'].actions,
        ],
        bonus: [
            { id: 'faerie-pathlighter-guiding-light', n: 'Путеводный свет', cost: 'bonus', use: { n: 2, on: 'long' }, area: { shape: 'emanation', size: 30 }, note: 'сфера света вокруг феи на минуту: выбранные существа, начиная в ней ход, получают 5 временных хитов и преимущество на спасброски и проверки Мудрости до начала следующего хода; яркий свет 30 футов, тусклый ещё 30; развеивает тьму от заклинаний до 3 круга' },
        ],
    },
    {
        id: 'faerie-pest', n: 'Фея-вредина', en: 'Faerie Pest', book: 'mcv4ec', size: 'small', type: 'fey', align: 'ce',
        ac: 14, acNote: 'кожаный доспех', hp: '5d6 + 5', hpAvg: 22, speed: { walk: 30, fly: 30 },
        ab: { str: 8, dex: 16, con: 12, int: 10, wis: 12, cha: 14 }, skills: { perception: 3, stealth: 7 }, senses: { darkvision: 60, pp: 13 }, langs: ['common', 'sylvan'], cr: 1, xp: 200,
        traits: [
            ...CAST['faerie-pest'].traits,
        ],
        actions: [
            { id: 'faerie-pest-stingblade', n: 'Жалящий клинок', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'slash' }, { d: '2d4', t: 'poi' }], note: 'атаковала с преимуществом — ещё 1к6 рубящего', onHit: [{ id: 'adv', n: 'с преимуществом', add: true, adv: true, dmg: [{ d: '1d6', t: 'slash' }] }] },
            { id: 'faerie-pest-theft-of-nerves', n: 'Кража смелости', cost: 'action', use: { n: 1, on: 'long' }, save: { ab: 'int', dc: 12 }, cond: [{ id: 'frightened' }], area: { shape: 'cone', size: 15 }, note: 'каждый в конусе спасается Интеллектом Сл 12 или испуган минуту (повторяет спасбросок в конце своих ходов)' },
            ...CAST['faerie-pest'].actions,
        ],
        bonus: [
            { id: 'faerie-pest-mischievous-stealth', n: 'Шалость', cost: 'bonus', note: 'прячется бонусным действием' },
        ],
    },
    {
        id: 'forlarren', n: 'Форларрен', en: 'Forlarren', book: 'mff', size: 'medium', type: 'fey', align: 'cn',
        ac: 16, acNote: 'природный доспех', hp: '6d8 + 18', hpAvg: 45, speed: { walk: 40 },
        ab: { str: 14, dex: 16, con: 17, int: 12, wis: 11, cha: 18 }, skills: { acrobatics: 5, deception: 8, stealth: 5 }, senses: { darkvision: 30, pp: 10 }, langs: ['common', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'forlarren-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.forlarren.traits,
        ],
        actions: [
            { id: 'forlarren-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'forlarren-claw', n: 2 }, { a: 'forlarren-gore', n: 1 }] },
            { id: 'forlarren-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'forlarren-chromatic-ray', n: 3 }] },
            { id: 'forlarren-claw', n: 'Коготь', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'slash' }] },
            { id: 'forlarren-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }] },
            { id: 'forlarren-chromatic-ray', n: 'Разноцветный луч', cost: 'action', atk: 'ranged-spell', hit: 6, range: 60, dmg: [{ d: '1d6', t: 'elec' }, { d: '1d6', t: 'fire' }, { d: '1d6', t: 'cold' }] },
            ...CAST.forlarren.actions,
        ],
        bonus: [
            ...CAST.forlarren.bonus,
        ],
    },
    {
        id: 'khargra', n: 'Каргра', en: 'Khargra', book: 'mff', size: 'small', type: 'elemental', align: 'n',
        ac: 20, acNote: 'природный доспех', hp: '2d6 + 4', hpAvg: 11, speed: { walk: 5, fly: 30 },
        ab: { str: 13, dex: 10, con: 14, int: 5, wis: 11, cha: 6 }, skills: { perception: 2, stealth: 2 }, senses: { darkvision: 60, pp: 12 }, langs: ['terran'], cr: 0.125, xp: 25,
        traits: [
            { id: 'khargra-iron-scent', n: 'Чутьё на железо', note: 'чует чёрный металл в 30 футах' },
        ],
        actions: [
            { id: 'khargra-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d4 + 1', t: 'pierce' }], note: 'цель в металлическом доспехе или с металлическим щитом: каргра вцепляется в него и больше не атакует, а в начале каждого своего хода бросает к20: 10 и выше — доспех или щит навсегда теряет 1 КД. Отцепиться сама может за 5 футов движения, оторвать её — действием' },
            { id: 'khargra-earth-phasing', n: 'Полёт сквозь землю', cost: 'action', note: 'до конца своего следующего хода летит сквозь немагические землю и камень, не тревожа их; осталась внутри — 4к6 силового и выброшена наружу' },
        ],
        reactions: [
            { id: 'khargra-opportunistic-hunger', n: 'Голод по случаю', cost: 'reaction', note: 'видимое существо в 5 футах попало по ней металлическим оружием: кусает его', when: 'hit-melee' },
        ],
    },
    {
        id: 'killmoulis', n: 'Килмулис', en: 'Killmoulis', book: 'mff', size: 'tiny', type: 'fey', align: 'n',
        ac: 14, hp: '2d4 + 2', hpAvg: 7, speed: { walk: 30, climb: 30 },
        ab: { str: 4, dex: 19, con: 13, int: 12, wis: 14, cha: 13 }, skills: { history: 3, perception: 4, stealth: 8 }, senses: { darkvision: 30, pp: 14 }, langs: ['common', 'sylvan'], cr: 0, xp: 10,
        traits: [
            { id: 'killmoulis-telepathy', n: 'Телепатия 60 футов', note: 'мысленно говорит с существами в 60 футах' },
        ],
        actions: [
            { id: 'killmoulis-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: -1, reach: 5, dmg: [{ d: '1', t: 'blunt' }] },
            { id: 'killmoulis-blessing', n: 'Благословение щедрости', cost: 'action', use: { n: 1, on: 'long' }, note: 'до восьми видимых существ в 100 футах: закончив следующий продолжительный отдых, вернут все кости хитов и получат 10 временных хитов' },
            { id: 'killmoulis-curse', n: 'Проклятие негостеприимства', cost: 'action', use: { n: 1, on: 'long' }, note: 'до восьми видимых существ в 100 футах: следующий продолжительный отдых не вернёт им костей хитов' },
        ],
    },
    {
        id: 'mite', n: 'Мит', en: 'Mite', book: 'mff', size: 'small', type: 'fey', align: 'le',
        ac: 12, hp: '2d6', hpAvg: 7, speed: { walk: 30, burrow: 10, climb: 30 },
        ab: { str: 7, dex: 14, con: 11, int: 10, wis: 8, cha: 13 }, skills: { deception: 3, stealth: 6 }, senses: { darkvision: 60, pp: 9 }, langs: ['sylvan', 'undercommon'], cr: 0.25, xp: 50,
        traits: [
            { id: 'mite-vexing-presence', n: 'Докучливое соседство', note: 'существа в 30 футах, которых он видит, кроме фей, бросают проверки и спасброски Ловкости с помехой' },
        ],
        actions: [
            { id: 'mite-dagger', n: 'Кинжал', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }], note: 'или метание 20/60 футов' },
            { id: 'mite-blood-boiling-hex', n: 'Порча закипающей крови', cost: 'action', recharge: 6, range: 60, note: 'видимое существо в 60 футах, на минуту: бросая атаку, проверку или спасбросок, вычитает 1к6. Ударив реакцией союзника, до конца своего хода от порчи свободно. Спрятавшегося мита порча не выдаёт' },
        ],
    },
    {
        id: 'screaming-devilkin', n: 'Кричащий чертёнок', en: 'Screaming Devilkin', book: 'mff', size: 'small', type: 'fey', align: 'le',
        ac: 17, acNote: 'природный доспех', hp: '4d6 + 4', hpAvg: 18, speed: { walk: 0, fly: 40 },
        ab: { str: 4, dex: 16, con: 13, int: 5, wis: 8, cha: 11 }, senses: { darkvision: 30, pp: 9 }, langs: ['sylvan'], cr: 1, xp: 200,
        traits: [
            { id: 'screaming-devilkin-agile-flier', n: 'Ловкий летун', note: 'в полёте провоцированные атаки по нему с помехой' },
            { id: 'screaming-devilkin-ceaseless-screaming', n: 'Непрерывный крик', note: 'кто начинает ход в 30 футах и слышит его (не такой же чертёнок), спасается Мудростью Сл 10 или недееспособен до начала своего следующего хода' },
            { id: 'screaming-devilkin-stunted-legs', n: 'Слабые ноги', note: 'на земле атакует с помехой, а атаки по нему с преимуществом' },
        ],
        actions: [
            { id: 'screaming-devilkin-barbed-tail', n: 'Хвост с шипами', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'pierce' }] },
        ],
    },
    {
        id: 'sludge-hag', n: 'Илистая карга', en: 'Sludge Hag', book: 'mgelft', size: 'medium', type: 'fey', align: 'any',
        ac: 17, acNote: 'природный доспех', hp: '11d8 + 33', hpAvg: 82, speed: { walk: 30 },
        ab: { str: 18, dex: 12, con: 16, int: 13, wis: 14, cha: 14 }, skills: { arcana: 3, deception: 4, perception: 4, stealth: 3 }, senses: { darkvision: 60, pp: 14 }, langs: ['common', 'draconic', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'sludge-hag-amorphous', n: 'Аморфный', note: 'проходит через щель шириной в дюйм, не протискиваясь' },
            { id: 'sludge-hag-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            ...CAST['sludge-hag'].traits,
        ],
        actions: [
            { id: 'sludge-hag-false-appearance', n: 'Растечься лужей', cost: 'action', note: 'пока не двигается, не отличить от маслянистой лужи' },
            { id: 'sludge-hag-sludge-slap', n: 'Хлёсткая жижа', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 8', t: 'blunt' }, { d: '1d8', t: 'acid' }] },
            ...CAST['sludge-hag'].actions,
        ],
    },
    {
        id: 'dandylion', n: 'Одуванолев', en: 'Dandylion', book: 'mismv1', size: 'large', type: 'fey', align: 'cn',
        ac: 14, hp: '12d10 + 24', hpAvg: 90, speed: { walk: 50 },
        ab: { str: 22, dex: 19, con: 14, int: 16, wis: 17, cha: 18 }, saves: { str: 9, cha: 7 }, skills: { nature: 9, perception: 6, survival: 6 }, senses: { darkvision: 60, pp: 16 }, langs: ['common', 'sylvan'], cr: 6, xp: 2300,
        traits: [
            { id: 'dandylion-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'dandylion-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
            { id: 'dandylion-pounce', n: 'Прыжок на добычу', note: 'пробежал к цели не меньше 20 футов и попал когтями: цель спасается Силой Сл 17 или падает ничком (тогда бонусным действием ещё «Укус вдогонку»)', prop: { charge: { a: ['dandylion-claws'], save: { ab: 'str', dc: 17 }, cond: ['prone'], bonus: 'dandylion-bite-again' } } },
            ...CAST.dandylion.traits,
        ],
        actions: [
            { id: 'dandylion-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dandylion-bite', n: 1 }, { a: 'dandylion-claws', n: 1 }] },
            { id: 'dandylion-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '2d6 + 6', t: 'pierce' }] },
            { id: 'dandylion-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '4d6 + 6', t: 'slash' }] },
            { id: 'dandylion-seedpods', n: 'Целебные семена', cost: 'action', use: { n: 2, on: 'long' }, area: { shape: 'sphere', size: 10 }, note: 'выбранные существа в 10 футах могут избавиться от одного: слепота, глухота, паралич или отравление; земля вокруг год плодоносит вдвое' },
            ...CAST.dandylion.actions,
        ],
        bonus: [
            { id: 'dandylion-bite-again', n: 'Укус вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '2d6 + 6', t: 'pierce' }], note: 'только после «Прыжка на добычу», если цель упала' },
        ],
        reactions: [
            { id: 'dandylion-roar-of-pride', n: 'Гордый рёв', cost: 'reaction', save: { ab: 'wis', dc: 15 }, cond: [{ id: 'frightened' }], note: 'существо в 60 футах попало по нему атакой: спасается Мудростью Сл 15 или испугано до конца следующего хода одуванольва', when: 'hit' },
        ],
    },
    {
        id: 'alseid', n: 'Альсеида', en: 'Alseid', book: 'mot', size: 'medium', type: 'fey', align: 'cg',
        ac: 15, acNote: 'природный доспех', hp: '4d8 + 4', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 15, dex: 10, con: 12, int: 13, wis: 14, cha: 18 }, skills: { persuasion: 6 }, res: ['rad'], imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'], senses: { pp: 12 }, langs: ['common', 'sylvan'], cr: 1, xp: 200,
        traits: [
            { id: 'alseid-hide-in-plain-sight', n: 'Скрыться на виду', mods: [{ k: 'adv.skill-stealth', if: 'terrain:grassland' }], note: 'преимущество на Ловкость (Скрытность), чтобы спрятаться в поле или степи' },
            { id: 'alseid-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.alseid.traits,
        ],
        actions: [
            { id: 'alseid-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'alseid-radiant-touch', n: 2 }] },
            { id: 'alseid-radiant-touch', n: 'Сияющее касание', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d10 + 4', t: 'rad' }] },
            ...CAST.alseid.actions,
        ],
    },
    {
        id: 'lampad', n: 'Лампада', en: 'Lampad', book: 'mot', size: 'medium', type: 'fey', align: 'ne',
        ac: 15, acNote: 'природный доспех', hp: '8d8 + 16', hpAvg: 52, speed: { walk: 30 },
        ab: { str: 12, dex: 13, con: 14, int: 11, wis: 12, cha: 18 }, skills: { deception: 6, intimidation: 6 }, res: ['necro'], imm: ['poi'], cimm: ['charmed', 'frightened', 'poisoned'], senses: { pp: 11 }, langs: ['common', 'sylvan'], cr: 3, xp: 700,
        traits: [
            { id: 'lampad-corpse-stride', n: 'Шаг сквозь мёртвых', note: 'раз в свой ход за 10 футов движения входит в труп рядом и выходит из другого в 60 футах; оба не меньше Среднего размера' },
            { id: 'lampad-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.lampad.traits,
        ],
        actions: [
            { id: 'lampad-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'lampad-necrotic-touch', n: 2 }] },
            { id: 'lampad-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'lampad-chill-touch', n: 2 }] },
            { id: 'lampad-multi-3', n: 'Мультиатака', cost: 'action', multi: [{ a: 'lampad-necrotic-touch', n: 1 }, { a: 'lampad-chill-touch', n: 1 }] },
            { id: 'lampad-necrotic-touch', n: 'Некротическое касание', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d10 + 4', t: 'necro' }] },
            { id: 'lampad-chill-touch', n: 'Леденящее прикосновение', cost: 'action', atk: 'ranged-spell', hit: 6, range: 120, dmg: [{ d: '2d8', t: 'necro' }], note: 'попавшая цель не лечится до начала следующего хода лампады; нежить до конца её следующего хода атакует её с помехой' },
            ...CAST.lampad.actions,
        ],
    },
    {
        id: 'oread', n: 'Ореада', en: 'Oread', book: 'mot', size: 'medium', type: 'fey', align: 'ce',
        ac: 16, acNote: 'природный доспех', hp: '9d8 + 9', hpAvg: 49, speed: { walk: 30 },
        ab: { str: 14, dex: 14, con: 12, int: 11, wis: 13, cha: 18 }, skills: { acrobatics: 4, athletics: 4, performance: 6 }, imm: ['fire', 'poi'], cimm: ['charmed', 'frightened', 'poisoned'], senses: { pp: 11 }, langs: ['common', 'sylvan'], cr: 4, xp: 1100,
        traits: [
            { id: 'oread-invisible-in-fire', n: 'Невидимость в огне', note: 'полностью в огне невидима' },
            { id: 'oread-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            ...CAST.oread.traits,
        ],
        actions: [
            { id: 'oread-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'oread-fiery-touch', n: 2 }] },
            { id: 'oread-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'oread-fire-bolt', n: 2 }] },
            { id: 'oread-multi-3', n: 'Мультиатака', cost: 'action', multi: [{ a: 'oread-fiery-touch', n: 1 }, { a: 'oread-fire-bolt', n: 1 }] },
            { id: 'oread-fiery-touch', n: 'Огненное касание', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d10 + 4', t: 'fire' }] },
            { id: 'oread-fire-bolt', n: 'Огненный снаряд', cost: 'action', atk: 'ranged-spell', hit: 6, range: 120, dmg: [{ d: '1d10', t: 'fire' }] },
            ...CAST.oread.actions,
        ],
        reactions: [
            { id: 'oread-hellish-rebuke', n: 'Адское возмездие', cost: 'reaction', save: { ab: 'dex', dc: 14, half: true }, dmg: [{ d: '3d10', t: 'fire' }], range: 60, use: { n: 1, on: 'long' }, note: 'видимое существо в 60 футах ранило её: спасается Ловкостью Сл 14, успех — половина', when: 'damage' },
        ],
    },
    {
        id: 'satyr-reveler', n: 'Сатир-гуляка', en: 'Satyr Reveler', book: 'mot', size: 'medium', type: 'fey', align: 'cn',
        ac: 13, hp: '6d8 + 6', hpAvg: 33, speed: { walk: 40 },
        ab: { str: 12, dex: 16, con: 13, int: 12, wis: 10, cha: 16 }, skills: { acrobatics: 5, performance: 7, stealth: 5 }, senses: { pp: 10 }, langs: ['common', 'sylvan'], cr: 1, xp: 200,
        traits: [
            { id: 'satyr-reveler-enthralling-performance', n: 'Чарующее выступление', note: 'выступает не меньше минуты: до четырёх гуманоидов в 60 футах, видевших всё, спасаются Мудростью Сл 13 или очарованы на час и веселятся с сатиром; кончается от любого урона и если сатир ранит цель или её союзников' },
            { id: 'satyr-reveler-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'satyr-reveler-sleepless-reveler', n: 'Не уснёт', note: 'магия не может его усыпить' },
        ],
        actions: [
            { id: 'satyr-reveler-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'satyr-reveler-ram', n: 2 }] },
            { id: 'satyr-reveler-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'satyr-reveler-shortbow', n: 2 }] },
            { id: 'satyr-reveler-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '2d4 + 1', t: 'blunt' }] },
            { id: 'satyr-reveler-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 80, dmg: [{ d: '1d6 + 3', t: 'pierce' }], note: 'дальность 80/320 футов' },
        ],
    },
    {
        id: 'satyr-thornbearer', n: 'Сатир-шипоносец', en: 'Satyr Thornbearer', book: 'mot', size: 'medium', type: 'fey', align: 'cn',
        ac: 15, acNote: 'кожаный доспех', hp: '7d8 + 7', hpAvg: 38, speed: { walk: 40 },
        ab: { str: 12, dex: 18, con: 12, int: 11, wis: 13, cha: 14 }, skills: { perception: 5, performance: 6, stealth: 6 }, senses: { pp: 15 }, langs: ['common', 'sylvan'], cr: 2, xp: 450,
        traits: [
            { id: 'satyr-thornbearer-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'satyr-thornbearer-sleepless-reveler', n: 'Не уснёт', note: 'магия не может его усыпить' },
        ],
        actions: [
            { id: 'satyr-thornbearer-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'satyr-thornbearer-ram', n: 3 }] },
            { id: 'satyr-thornbearer-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'satyr-thornbearer-shortbow', n: 3 }] },
            { id: 'satyr-thornbearer-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '2d4 + 1', t: 'blunt' }] },
            { id: 'satyr-thornbearer-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 6, range: 80, dmg: [{ d: '1d6 + 4', t: 'pierce' }], note: 'дальность 80/320 футов' },
            { id: 'satyr-thornbearer-hail', n: 'Град стрел', cost: 'action', save: { ab: 'dex', dc: 14, half: true }, dmg: [{ d: '5d6', t: 'pierce' }], area: { shape: 'cone', size: 30 }, use: { n: 1, on: ['short', 'long'] }, note: 'каждый в конусе спасается Ловкостью Сл 14, успех — половина' },
        ],
    },
    {
        id: 'bheur-hag', n: 'Бурая карга', en: 'Bheur Hag', book: 'vgm', size: 'medium', type: 'fey', align: 'ce',
        ac: 17, acNote: 'природный доспех', hp: '14d8 + 28', hpAvg: 91, speed: { walk: 30 },
        ab: { str: 13, dex: 16, con: 14, int: 12, wis: 13, cha: 16 }, saves: { wis: 4 }, skills: { nature: 4, perception: 4, stealth: 6, survival: 4 }, imm: ['cold'], senses: { darkvision: 60, pp: 14 }, langs: ['auran', 'common', 'giant'], cr: 7, xp: 2900,
        traits: [
            { id: 'bheur-hag-graystaff-magic', n: 'Магия серого посоха', note: 'серый посох нужен ей для «Удержания личности», «Конуса холода», «Града» и «Ледяной стены»; на нём летает, как на метле; новый делает год и день' },
            { id: 'bheur-hag-ice-walk', n: 'Хождение по льду', note: 'ходит и лазает по льду без проверок; лёд и снег её не замедляют' },
            ...CAST['bheur-hag'].traits,
        ],
        actions: [
            { id: 'bheur-hag-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d8 + 1', t: 'blunt' }, { d: '1d6', t: 'cold' }] },
            { id: 'bheur-hag-maddening-feast', n: 'Безумный пир', cost: 'action', save: { ab: 'wis', dc: 15 }, cond: [{ id: 'frightened' }, { id: 'incapacitated' }], area: { shape: 'emanation', size: 60 }, note: 'ест врага, погибшего в 5 футах за последнюю минуту: выбранные существа в 60 футах, видящие это, спасаются Мудростью Сл 15 или испуганы минуту и пока испуганы, недееспособны и бредут куда попало (повторяют спасбросок в конце своих ходов); успех — невосприимчивы сутки' },
            ...CAST['bheur-hag'].actions,
        ],
    },
    {
        id: 'dolphin-delighter', n: 'Дельфин-весельчак', en: 'Dolphin Delighter', book: 'mpmm', size: 'medium', type: 'fey', align: 'cg',
        ac: 14, acNote: 'природный доспех', hp: '5d8 + 5', hpAvg: 27, speed: { walk: 0, swim: 60 },
        ab: { str: 14, dex: 13, con: 13, int: 11, wis: 12, cha: 16 }, saves: { wis: 3, cha: 5 }, skills: { perception: 3, performance: 5 }, senses: { blindsight: 60, pp: 13 }, langs: ['aquan'], cr: 3, xp: 700,
        traits: [
            { id: 'dolphin-delighter-telepathy', n: 'Телепатия 120 футов', note: 'мысленно говорит с существами в 120 футах' },
            { id: 'dolphin-delighter-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 20 минут' },
        ],
        actions: [
            { id: 'dolphin-delighter-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dolphin-delighter-dazzling-slam', n: 2 }] },
            { id: 'dolphin-delighter-dazzling-slam', n: 'Ослепительный удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }, { d: '2d6', t: 'psy' }], cond: [{ id: 'blinded' }], note: 'цель ослеплена до начала следующего хода дельфина' },
        ],
        bonus: [
            { id: 'dolphin-delighter-delightful-light', n: 'Радостный свет', cost: 'bonus', recharge: 5, area: { shape: 'emanation', size: 10 }, thp: '2d10', note: 'дельфин и выбранные существа в 10 футах получают 2к10 временных хитов' },
            { id: 'dolphin-delighter-fey-leap', n: 'Прыжок фей', cost: 'bonus', note: 'переносится до 30 футов в видимое место и может взять с собой согласное существо из 5 футов' },
        ],
    },
    {
        id: 'firenewt-warlock', n: 'Огненный тритон, колдун', en: 'Firenewt Warlock', book: 'vgm', size: 'medium', type: 'humanoid', sub: 'firenewt', align: 'ne',
        ac: 10, hp: '6d8 + 6', hpAvg: 33, speed: { walk: 30 },
        ab: { str: 13, dex: 11, con: 12, int: 9, wis: 11, cha: 14 }, imm: ['fire'], senses: { darkvision: 120, pp: 10 }, langs: ['draconic', 'ignan'], cr: 1, xp: 200,
        traits: [
            { id: 'firenewt-warlock-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'firenewt-warlock-blessing', n: 'Благословение огня', note: 'опустил врага до 0 хитов — получает 5 временных хитов' },
            ...CAST['firenewt-warlock'].traits,
        ],
        actions: [
            { id: 'firenewt-warlock-morningstar', n: 'Моргенштерн', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d8 + 1', t: 'pierce' }] },
            ...CAST['firenewt-warlock'].actions,
        ],
        reactions: [
            ...CAST['firenewt-warlock'].reactions,
        ],
    },
    {
        id: 'firenewt-warrior', n: 'Огненный тритон, воин', en: 'Firenewt Warrior', book: 'vgm', size: 'medium', type: 'humanoid', sub: 'firenewt', align: 'ne',
        ac: 16, acNote: 'кольчужная рубаха, щит', hp: '4d8 + 4', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 10, dex: 13, con: 12, int: 7, wis: 11, cha: 8 }, imm: ['fire'], senses: { pp: 10 }, langs: ['draconic', 'ignan'], cr: 0.5, xp: 100,
        traits: [
            { id: 'firenewt-warrior-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
        ],
        actions: [
            { id: 'firenewt-warrior-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'firenewt-warrior-scimitar', n: 2 }] },
            { id: 'firenewt-warrior-scimitar', n: 'Скимитар', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'slash' }] },
            { id: 'firenewt-warrior-spit-fire', n: 'Огненный плевок', cost: 'action', save: { ab: 'dex', dc: 11, half: true }, dmg: [{ d: '2d8', t: 'fire' }], range: 10, use: { n: 1, on: ['short', 'long'] }, note: 'существо в 10 футах спасается Ловкостью Сл 11, успех — половина' },
        ],
    },
    {
        id: 'flail-snail', n: 'Улитка-цеп', en: 'Flail Snail', book: 'vgm', size: 'large', type: 'elemental', align: 'none',
        ac: 16, acNote: 'природный доспех', hp: '5d10 + 25', hpAvg: 52, speed: { walk: 10 },
        ab: { str: 17, dex: 5, con: 20, int: 3, wis: 10, cha: 5 }, imm: ['fire', 'poi'], cimm: ['poisoned'], senses: { darkvision: 60, tremorsense: 60, pp: 10 }, cr: 3, xp: 700,
        traits: [
            { id: 'flail-snail-antimagic-shell', n: 'Антимагический панцирь', note: 'преимущество на спасброски от заклинаний, а атаки заклинаниями по ней с помехой; выдержала или по ней промахнулись — 1к6: 1–2 заклинание не действует, а нацеленное только на неё возвращается в мага; 5–6 каждый в 30 футах спасается Телосложением Сл 15, провал — 1к6 силового за круг заклинания, успех — половина' },
            { id: 'flail-snail-flail-tentacles', n: 'Щупальца-цепы', note: 'их пять; за каждый ход с 10 и больше урона одно отмирает (отрастают за 1к4 дня, пока осталось хоть одно); без щупалец прячется в панцирь и через 5к6 минут погибает, если не вернуть их магией' },
        ],
        actions: [
            { id: 'flail-snail-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'flail-snail-flail-tentacle', n: 5 }], note: 'столько ударов, сколько осталось щупалец, все по одной цели' },
            { id: 'flail-snail-flail-tentacle', n: 'Щупальце-цеп', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 10, dmg: [{ d: '1d6 + 3', t: 'blunt' }] },
            { id: 'flail-snail-scintillating-shell', n: 'Сверкающий панцирь', cost: 'action', save: { ab: 'wis', dc: 15 }, cond: [{ id: 'stunned' }], area: { shape: 'emanation', size: 30 }, use: { n: 1, on: ['short', 'long'] }, note: 'до конца своего следующего хода светит на 30 футов ярко и ещё на 30 тускло, атаки видящих её с помехой; каждый в ярком свете спасается Мудростью Сл 15 или ошеломлён, пока свет не погаснет' },
            { id: 'flail-snail-shell-defense', n: 'Спрятаться в панцирь', cost: 'action', note: '+4 к КД, пока не вылезет; вылезает бонусным действием' },
        ],
    },
    {
        id: 'frost-salamander', n: 'Морозная саламандра', en: 'Frost Salamander', book: 'mtf', size: 'huge', type: 'elemental', align: 'none',
        ac: 17, acNote: 'природный доспех', hp: '16d12 + 64', hpAvg: 168, speed: { walk: 60, burrow: 40, climb: 40 },
        ab: { str: 20, dex: 12, con: 18, int: 7, wis: 11, cha: 7 }, saves: { con: 8, wis: 4 }, skills: { perception: 4 }, imm: ['cold'], vuln: ['fire'], senses: { darkvision: 60, tremorsense: 60, pp: 14 }, langs: ['primordial'], cr: 9, xp: 5000,
        traits: [
            { id: 'frost-salamander-burning-fury', n: 'Огненная ярость', note: 'получив урон огнём, сразу перезаряжает «Морозное дыхание»' },
        ],
        actions: [
            { id: 'frost-salamander-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'frost-salamander-claws', n: 4 }, { a: 'frost-salamander-bite', n: 1 }] },
            { id: 'frost-salamander-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 10, dmg: [{ d: '1d6 + 5', t: 'pierce' }] },
            { id: 'frost-salamander-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 15, dmg: [{ d: '1d8 + 5', t: 'pierce' }, { d: '1d10', t: 'cold' }] },
            { id: 'frost-salamander-freezing-breath', n: 'Морозное дыхание', cost: 'action', recharge: 6, save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '8d10', t: 'cold' }], area: { shape: 'cone', size: 60 }, note: 'каждый в конусе спасается Телосложением Сл 17, успех — половина' },
        ],
    },
    {
        id: 'giant-strider', n: 'Гигантский бегун', en: 'Giant Strider', book: 'vgm', size: 'large', type: 'monstrosity', align: 'ne',
        ac: 14, acNote: 'природный доспех', hp: '3d10 + 6', hpAvg: 22, speed: { walk: 50 },
        ab: { str: 18, dex: 13, con: 14, int: 4, wis: 12, cha: 6 }, imm: ['fire'], senses: { pp: 11 }, cr: 1, xp: 200,
        traits: [
            { id: 'giant-strider-fire-absorption', prop: { absorb: { t: 'fire', half: true } }, n: 'Поглощение огня', note: 'огонь не ранит, а лечит на половину своего урона' },
        ],
        actions: [
            { id: 'giant-strider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'pierce' }] },
            { id: 'giant-strider-fire-burst', n: 'Огненный всплеск', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 12, half: true }, dmg: [{ d: '4d6', t: 'fire' }], area: { shape: 'sphere', size: 10 }, range: 60, note: 'в точку до 60 футов: каждый в 10 футах от неё спасается Ловкостью Сл 12, успех — половина; бесхозное загорается' },
        ],
    },
    {
        id: 'hobgoblin-devastator', n: 'Хобгоблин-опустошитель', en: 'Hobgoblin Devastator', book: 'vgm', size: 'medium', type: 'humanoid', sub: 'goblinoid', align: 'le',
        ac: 13, acNote: 'проклёпанная кожа', hp: '7d8 + 14', hpAvg: 45, speed: { walk: 30 },
        ab: { str: 13, dex: 12, con: 14, int: 16, wis: 13, cha: 11 }, skills: { arcana: 5 }, senses: { darkvision: 60, pp: 11 }, langs: ['common', 'goblin'], cr: 4, xp: 1100,
        traits: [
            { id: 'hobgoblin-devastator-arcane-advantage', n: 'Магический перевес', note: 'раз в ход: попал уроном атаки заклинанием по цели, рядом с которой его союзник, — ещё 2к6 того же урона' },
            { id: 'hobgoblin-devastator-army-arcana', n: 'Магия войска', note: 'накладывая заклинание с уроном или спасброском, выбирает себя и сколько угодно союзников: им не достаётся урона и они успешны в спасброске' },
            ...CAST['hobgoblin-devastator'].traits,
        ],
        actions: [
            { id: 'hobgoblin-devastator-quarterstaff', n: 'Боевой посох', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'blunt' }], note: 'двумя руками 1к8 + 1 дробящего', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d8 + 1', t: 'blunt' }] }] },
            ...CAST['hobgoblin-devastator'].actions,
        ],
    },
    {
        id: 'hobgoblin-iron-shadow', n: 'Хобгоблин, железная тень', en: 'Hobgoblin Iron Shadow', book: 'vgm', size: 'medium', type: 'humanoid', sub: 'goblinoid', align: 'le',
        ac: 15, hp: '5d8 + 10', hpAvg: 32, speed: { walk: 40 },
        ab: { str: 14, dex: 16, con: 15, int: 14, wis: 15, cha: 11 }, skills: { acrobatics: 5, athletics: 4, stealth: 5 }, senses: { darkvision: 60, pp: 12 }, langs: ['common', 'goblin'], cr: 2, xp: 450,
        traits: [
            { id: 'hobgoblin-iron-shadow-unarmored-defense', n: 'Защита без доспехов', note: 'без доспехов и щита к КД прибавляется Мудрость (уже в числе)' },
            ...CAST['hobgoblin-iron-shadow'].traits,
        ],
        actions: [
            { id: 'hobgoblin-iron-shadow-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'hobgoblin-iron-shadow-unarmed-strike', n: 4 }], note: 'вперемешку; до или после любой из атак ещё «Прыжок в тень»' },
            { id: 'hobgoblin-iron-shadow-unarmed-strike', n: 'Безоружный удар', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'blunt' }] },
            { id: 'hobgoblin-iron-shadow-dart', n: 'Дротик', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 20, dmg: [{ d: '1d4 + 3', t: 'pierce' }], note: 'дальность 20/60 футов' },
            { id: 'hobgoblin-iron-shadow-shadow-jaunt', n: 'Прыжок в тень', cost: 'action', note: 'переносится до 30 футов в видимое место; и там, и тут должен быть тусклый свет или темнота' },
            { id: 'hobgoblin-iron-shadow-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'hobgoblin-iron-shadow-dart', n: 4 }] },
            ...CAST['hobgoblin-iron-shadow'].actions,
        ],
        bonus: [
            ...CAST['hobgoblin-iron-shadow'].bonus,
        ],
    },
    {
        id: 'nilbog', n: 'Нилбог', en: 'Nilbog', book: 'mpmm', size: 'small', type: 'fey', sub: 'goblinoid', align: 'cn',
        ac: 13, acNote: 'кожаный доспех', hp: '2d6', hpAvg: 7, speed: { walk: 30 },
        ab: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 15 }, skills: { stealth: 6 }, senses: { darkvision: 60, pp: 9 }, langs: ['common', 'goblin'], cr: 1, xp: 200,
        traits: [
            { id: 'nilbog-nilbogism', n: 'Нильбогизм', note: 'кто хочет ему навредить, сперва спасается Харизмой Сл 12 или очарован до конца своего следующего хода и действием его восхваляет; лечиться нилбог может только «Поворотом судьбы»' },
            ...CAST.nilbog.traits,
        ],
        actions: [
            { id: 'nilbog-fools-scepter', n: 'Скипетр шута', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }] },
            { id: 'nilbog-mocking-word', n: 'Злая насмешка', cost: 'action', save: { ab: 'wis', dc: 12 }, dmg: [{ d: '2d4', t: 'psy' }], range: 60, note: 'видимое существо в 60 футах спасается Мудростью Сл 12 или получает 2к4 психического и следующую атаку до конца своего хода бросает с помехой' },
            ...CAST.nilbog.actions,
        ],
        bonus: [
            { id: 'nilbog-nimble-escape', n: 'Ловкий побег', cost: 'bonus', note: 'Отход или Засада бонусным действием' },
        ],
        reactions: [
            { id: 'nilbog-reversal-of-fortune', n: 'Поворот судьбы', cost: 'reaction', heal: '1d6', note: 'получив урон от другого существа, сводит его к 0 и лечится', when: 'damage' },
        ],
    },
    {
        id: 'korred', n: 'Корред', en: 'Korred', book: 'vgm', size: 'small', type: 'fey', align: 'cn',
        ac: 17, acNote: 'природный доспех', hp: '12d6 + 60', hpAvg: 102, speed: { walk: 30, burrow: 30 },
        ab: { str: 23, dex: 14, con: 20, int: 10, wis: 15, cha: 9 }, skills: { athletics: 9, perception: 5, stealth: 5 }, senses: { darkvision: 120, tremorsense: 120, pp: 15 }, langs: ['dwarvish', 'gnomish', 'sylvan', 'terran', 'undercommon'], cr: 7, xp: 2900,
        traits: [
            { id: 'korred-nonmagic', prop: { nm: {} }, n: 'Стойкость к простому оружию', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'korred-command-hair', n: 'Власть над волосами', note: 'носит верёвку из своих волос длиной 50 футов (КД 20, 20 хитов, сама чинится по 1 хиту в ход)' },
            { id: 'korred-stone-camouflage', n: 'Каменный камуфляж', mods: [{ k: 'adv.skill-stealth', if: 'terrain:rocky' }], note: 'преимущество на Ловкость (Скрытность), чтобы спрятаться в скалах' },
            { id: 'korred-stones-strength', n: 'Сила камня', note: 'стоя на земле, наносит оружием на две кости больше (уже в уроне)' },
            ...CAST.korred.traits,
        ],
        actions: [
            { id: 'korred-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'korred-greatclub', n: 2 }] },
            { id: 'korred-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'korred-rock', n: 2 }] },
            { id: 'korred-greatclub', n: 'Палица', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '3d8 + 6', t: 'blunt' }], note: 'не на земле — только 1к8 + 6', onHit: [{ id: 'off', n: 'не стоит на земле', dmg: [{ d: '1d8 + 6', t: 'blunt' }] }] },
            { id: 'korred-rock', n: 'Камень', cost: 'action', atk: 'ranged-weapon', hit: 9, range: 60, dmg: [{ d: '4d8 + 6', t: 'blunt' }], note: 'дальность 60/120 футов; не на земле — только 2к8 + 6', onHit: [{ id: 'off', n: 'не стоит на земле', dmg: [{ d: '2d8 + 6', t: 'blunt' }] }] },
            ...CAST.korred.actions,
        ],
        bonus: [
            { id: 'korred-command-hair-act', n: 'Опутать верёвкой', cost: 'bonus', save: { ab: 'dex', dc: 13 }, cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'верёвка в 30 футах ползёт до 20 футов и опутывает видимое существо не больше Большого: Ловкость Сл 13 или схвачено и опутано (вырваться: Сл 13); отпускает тоже бонусным действием' },
        ],
    },
    {
        id: 'leprechaun', n: 'Лепрекон', en: 'Leprechaun', book: 'qftis', size: 'small', type: 'fey', align: 'n',
        ac: 13, hp: '8d6 + 24', hpAvg: 52, speed: { walk: 30 },
        ab: { str: 6, dex: 17, con: 16, int: 12, wis: 14, cha: 18 }, saves: { con: 5, wis: 4 }, skills: { perception: 4, sleight: 7, stealth: 5 }, senses: { darkvision: 60, pp: 14 }, langs: ['common', 'sylvan'], cr: 4, xp: 1100,
        traits: [
            { id: 'leprechaun-industrious', n: 'Трудолюбие', note: 'владеет всеми инструментами ремесленников и прибавляет к проверкам с ними двойной бонус мастерства' },
            { id: 'leprechaun-reluctant-refusal', n: 'Трудно отказаться', note: 'кто зовёт его петь, плясать или пировать, того он час за часом считает другом: спасбросок Мудрости Сл 15 или очарован на сутки; кончается, если его обидели или обокрали' },
            ...CAST.leprechaun.traits,
        ],
        actions: [
            { id: 'leprechaun-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'leprechaun-cobblers-hammer', n: 2 }], note: 'и ещё одно заклинание' },
            { id: 'leprechaun-cobblers-hammer', n: 'Сапожный молоток', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'blunt' }, { d: '3d8', t: 'force' }], note: 'скорость существа вдвое меньше до начала следующего хода лепрекона' },
            { id: 'leprechaun-gift', n: 'Дар удачи', cost: 'action', use: { n: 1, on: 'long' }, note: 'касается существа: оно трижды может реакцией «Поразительная удача»; отобрать дар лепрекон может когда угодно' },
            ...CAST.leprechaun.actions,
        ],
        bonus: [
            { id: 'leprechaun-cunning-trick', n: 'Хитрый трюк', cost: 'bonus', note: 'Отход, Засада или проверка Ловкости (Ловкость рук) бонусным действием' },
        ],
        reactions: [
            { id: 'leprechaun-astonishing-luck', n: 'Поразительная удача', cost: 'reaction', note: 'провалив проверку, атаку или спасбросок, бросает ещё один к20 и выбирает лучший', when: 'fail-save' },
        ],
    },
    {
        id: 'four-armed-gargoyle', n: 'Четырёхрукая горгулья', en: 'Four-Armed Gargoyle', book: 'tftyp', size: 'medium', type: 'elemental', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '63', speed: { walk: 30, fly: 60 },
        ab: { str: 15, dex: 11, con: 16, int: 6, wis: 11, cha: 7 }, imm: ['poi'], cimm: ['exhaustion', 'petrified', 'poisoned'], senses: { darkvision: 60, pp: 10 }, langs: ['terran'], cr: 2, xp: 450,
        traits: [
            { id: 'four-armed-gargoyle-nonmagic', prop: { nm: { but: 'adamantine' } }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
            { id: 'four-armed-gargoyle-false-appearance', n: 'Ложный облик', note: 'пока не двигается, не отличить от обычного: статуя' },
        ],
        actions: [
            { id: 'four-armed-gargoyle-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'four-armed-gargoyle-bite', n: 1 }, { a: 'four-armed-gargoyle-claws', n: 2 }] },
            { id: 'four-armed-gargoyle-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'pierce' }] },
            { id: 'four-armed-gargoyle-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'slash' }] },
        ],
    },
    {
        id: 'nereid', n: 'Нереида', en: 'Nereid', book: 'tftyp', size: 'medium', type: 'fey', align: 'any',
        ac: 13, hp: '8d8 + 8', hpAvg: 44, speed: { walk: 30, swim: 60 },
        ab: { str: 10, dex: 17, con: 12, int: 13, wis: 14, cha: 16 }, skills: { acrobatics: 5, nature: 3, stealth: 5, survival: 4 }, senses: { darkvision: 60, pp: 12 }, langs: ['aquan', 'common', 'elvish', 'sylvan'], cr: 2, xp: 450,
        traits: [
            { id: 'nereid-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'nereid-aquatic-invisibility', n: 'Невидимость в воде', note: 'в воде становится невидимой бонусным действием, пока не выйдет из неё или сама не покажется' },
            { id: 'nereid-mantle-dependent', n: 'Дух в накидке', note: 'её дух живёт в накидке цвета морской пены (те же КД и хиты, пока надета — неуязвима); накидку уничтожили — нереида отравлена и погибает за час; ради украденной накидки согласна служить вору' },
            { id: 'nereid-shape-water', n: 'Власть над водой', note: 'сколько угодно раз накладывает «Власть над водами» без компонентов (Харизма): до 30 футов, куб воды не больше 30 футов' },
            { id: 'nereid-speak-with-animals', n: 'Речь зверей', note: 'понимает зверей и говорит с ними' },
        ],
        actions: [
            { id: 'nereid-blinding-acid', n: 'Слепящая кислота', cost: 'action', atk: 'melee-spell', hit: 5, reach: 5, dmg: [{ d: '2d12 + 3', t: 'acid' }], cond: [{ id: 'blinded' }], note: 'или с расстояния до 30 футов; цель ослеплена до начала следующего хода нереиды' },
            { id: 'nereid-drowning-kiss', n: 'Поцелуй утопленника', cost: 'action', recharge: 5, save: { ab: 'con', dc: 13 }, dmg: [{ d: '3d12 + 3', t: 'acid' }], note: 'касается видимого существа в 5 футах: Телосложение Сл 13 или урон, и минуту оно без воздуха и не может говорить (повторяет спасбросок в конце своих ходов)' },
            { id: 'nereid-water-lash', n: 'Плеть воды', cost: 'action', save: { ab: 'str', dc: 13, half: true }, dmg: [{ d: '4d6 + 3', t: 'blunt' }], cond: [{ id: 'prone' }], area: { shape: 'cube', size: 5 }, range: 60, note: 'вода в кубе 5 футов до 60 футов от неё бьёт видимую цель рядом: Сила Сл 13, провал — урон, и Большую или меньшую толкает до 15 футов или сбивает с ног; успех — половина урона' },
        ],
        bonus: [
            { id: 'nereid-aquatic-act', n: 'Исчезнуть или показаться в воде', cost: 'bonus', cond: [{ id: 'invisible' }], note: 'только в воде' },
        ],
    },
    {
        id: 'geonid', n: 'Геонид', en: 'Geonid', book: 'ttp', size: 'small', type: 'elemental', align: 'n',
        ac: 17, acNote: 'природный доспех', hp: '4d6 + 12', hpAvg: 26, speed: { walk: 30 },
        ab: { str: 12, dex: 10, con: 16, int: 9, wis: 14, cha: 11 }, skills: { perception: 4, stealth: 2 }, senses: { darkvision: 60, tremorsense: 30, pp: 14 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'geonid-boulder-guise', n: 'Прикинуться валуном', note: 'втянувшись в панцирь, ничего не видит, и его не отличить от небольшого валуна' },
        ],
        actions: [
            { id: 'geonid-club', n: 'Дубинка', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d4 + 1', t: 'blunt' }] },
            { id: 'geonid-stone-tell', n: 'Память камня', cost: 'action', note: 'касается камня и узнаёт, какие существа и сколько их были в 10 футах от него за сутки, но не кто именно' },
        ],
    },
    {
        id: 'brigganock', n: 'Бригганок', en: 'Brigganock', book: 'wbtw', size: 'tiny', type: 'fey', align: 'ng',
        ac: 12, hp: '2d4 + 4', hpAvg: 9, speed: { walk: 15 },
        ab: { str: 4, dex: 15, con: 14, int: 10, wis: 11, cha: 13 }, saves: { dex: 4, con: 4 }, cimm: ['exhaustion'], senses: { pp: 10 }, langs: ['common', 'sylvan'], cr: 0.125, xp: 25,
        traits: [
            { id: 'brigganock-fey-ancestry', n: 'Наследие фей', mods: [{ k: 'adv.save', if: 'vs:charmed' }], note: 'преимущество на спасброски от очарования; магия не может его усыпить' },
            { id: 'brigganock-soul-light', n: 'Огонёк души', note: 'рядом летает неуязвимый огонёк с его душой: яркий свет 10 футов и тусклый ещё 10; погасить нельзя, гаснет со смертью' },
            { id: 'brigganock-tunneler', n: 'Проходчик', note: 'с киркой роет камень на 5 футов за ход, оставляя узкий ход' },
            ...CAST.brigganock.traits,
        ],
        actions: [
            { id: 'brigganock-pickaxe', n: 'Кирка', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
            { id: 'brigganock-time-lapse', n: 'Ускорить время', cost: 'action', area: { shape: 'cube', size: 10 }, use: { n: 1, on: ['short', 'long'] }, note: 'за несколько секунд делает работу на час в кубе 10 футов; чужих существ и их вещей не касается' },
            ...CAST.brigganock.actions,
        ],
        bonus: [
            { id: 'brigganock-move-soul-light', n: 'Подвинуть огонёк', cost: 'bonus', note: 'огонёк летит до 30 футов в видимое место и в конце хода возвращается' },
        ],
    },
];
