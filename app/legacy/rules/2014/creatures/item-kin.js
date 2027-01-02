// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/item-kin.js
import { innate } from './innate.js';
const CAST = {
    'cackler': innate('cackler', { ab: 'cha', dc: 11, mod: 1, hit: 3 }, { 0: ['fire-bolt'], 1: ['tashas-hideous-laughter'] }),
};
export const itemKin = [
    {
        id: 'berserker', n: 'Берсерк', en: 'Berserker', book: 'mm', srd: true, size: 'medium', type: 'humanoid', align: 'any',
        ac: 13, acNote: 'шкурный доспех', hp: '9d8 + 27', hpAvg: 67, speed: { walk: 30 },
        ab: { str: 16, dex: 12, con: 17, int: 9, wis: 11, cha: 9 }, senses: { pp: 10 }, cr: 2, xp: 450,
        traits: [
            { id: 'berserker-langs', n: 'Языки', note: 'любой один язык, обычно Общий' },
            { id: 'berserker-reckless', n: 'Безрассудство', note: 'в начале своего хода может решить: весь ход атакует вблизи с преимуществом, зато до начала его следующего хода и по нему атакуют с преимуществом' },
        ],
        actions: [
            { id: 'berserker-greataxe', n: 'Секира', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d12 + 3', t: 'slash' }] },
        ],
    },
    {
        id: 'cackler', n: 'Хохотун', en: 'Cackler', book: 'ggr', size: 'small', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 15, acNote: 'природный доспех', hp: '3d6', hpAvg: 10, speed: { walk: 30 },
        ab: { str: 9, dex: 16, con: 11, int: 11, wis: 7, cha: 12 }, skills: { deception: 3, perception: 0, performance: 3 }, res: ['cold', 'fire', 'elec'], imm: ['poi'], cimm: ['poisoned'], senses: { darkvision: 120, pp: 10 }, langs: ['abyssal', 'common'], cr: 0.5, xp: 100,
        traits: [
            { id: 'cackler-nonmagic', prop: { nm: {} }, n: 'Шкура исчадия', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'cackler-last-laugh', n: 'Последний смех', note: 'умирая, хохочет: каждый в 10 футах спасается Мудростью Сл 11 или получает 1к4 психического', prop: { burst: { near: 10, save: { ab: 'wis', dc: 11 }, dmg: [{ d: '1d4', t: 'psy' }] } } },
            { id: 'cackler-mimicry', n: 'Подражание', note: 'подражает любым звукам и голосам; распознать — Мудрость (Проницательность) Сл 11' },
            ...CAST.cackler.traits,
        ],
        actions: [
            { id: 'cackler-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'pierce' }] },
            { id: 'cackler-spiked-chain', n: 'Шипастая цепь', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 10, dmg: [{ d: '1d6 + 3', t: 'slash' }] },
            ...CAST.cackler.actions,
        ],
    },
    {
        id: 'krasis-1', n: 'Краза первой категории', en: 'Category 1 Krasis', book: 'ggr', size: 'medium', type: 'monstrosity', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '3d8 + 6', hpAvg: 19, speed: { walk: 30 },
        ab: { str: 16, dex: 15, con: 14, int: 2, wis: 13, cha: 8 }, senses: { pp: 11 }, cr: 1, xp: 200,
        traits: [
            { id: 'krasis-1-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'krasis-1-legs', n: 'Устойчивые ноги', mods: ['save', 'check'].flatMap((k) => ['str', 'dex'].map((a) => ({ k: `adv.${k}-${a}`, if: 'vs:prone' }))), note: 'преимущество на проверки и спасброски Силы и Ловкости, когда его пытаются сбить с ног' },
        ],
        actions: [
            { id: 'krasis-1-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'krasis-1-bite', n: 1 }, { a: 'krasis-1-claws', n: 1 }] },
            { id: 'krasis-1-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d10 + 3', t: 'pierce' }] },
            { id: 'krasis-1-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'slash' }], cond: [{ id: 'grappled' }], note: 'цель схвачена (вырваться: Сл 13); держит не больше двоих сразу' },
        ],
        note: 'с двумя приспособлениями, которые даёт ключ: хваткие когти и устойчивые ноги',
    },
    {
        id: 'veteran', n: 'Ветеран', en: 'Veteran', book: 'mm', srd: true, size: 'medium', type: 'humanoid', align: 'any',
        ac: 17, acNote: 'наборный доспех', hp: '9d8 + 18', hpAvg: 58, speed: { walk: 30 },
        ab: { str: 16, dex: 13, con: 14, int: 10, wis: 11, cha: 10 }, skills: { athletics: 5, perception: 2 }, senses: { pp: 12 }, cr: 3, xp: 700,
        traits: [
            { id: 'veteran-langs', n: 'Языки', note: 'любой один язык, обычно Общий' },
        ],
        actions: [
            { id: 'veteran-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'veteran-longsword', n: 2 }, { a: 'veteran-shortsword', n: 1 }], note: 'если короткий меч обнажён, ещё удар им' },
            { id: 'veteran-longsword', n: 'Длинный меч', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'slash' }], note: 'двумя руками 1к10 + 3 рубящего', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d10 + 3', t: 'slash' }] }] },
            { id: 'veteran-shortsword', n: 'Короткий меч', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'pierce' }] },
            { id: 'veteran-heavy-crossbow', n: 'Тяжёлый арбалет', cost: 'action', atk: 'ranged-weapon', hit: 3, range: 100, dmg: [{ d: '1d10 + 1', t: 'pierce' }], note: 'дальность 100/400 футов' },
        ],
    },
    {
        id: 'winged-thrull', n: 'Крылатый трулл', en: 'Winged Thrull', book: 'ggr', size: 'small', type: 'construct', align: 'none',
        ac: 12, hp: '7d6 + 7', hpAvg: 31, speed: { walk: 30, fly: 30 },
        ab: { str: 9, dex: 15, con: 12, int: 8, wis: 9, cha: 8 }, saves: { dex: 4 }, imm: ['poi'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60, pp: 9 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'winged-thrull-speech', n: 'Без речи', note: 'понимает Общий, но не говорит' },
        ],
        actions: [
            { id: 'winged-thrull-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'slash' }] },
            { id: 'winged-thrull-rock', n: 'Камень', cost: 'action', atk: 'ranged-weapon', hit: 4, range: 20, dmg: [{ d: '1d6 + 2', t: 'blunt' }], note: 'дальность 20/60 футов' },
        ],
        reactions: [
            { id: 'winged-thrull-self-sacrifice', n: 'Самопожертвование', cost: 'reaction', note: 'по существу в 5 футах попали атакой: меняется с ним местами, и удар достаётся труллу', when: 'ally-hit' },
        ],
    },
    {
        id: 'nightmare', n: 'Кошмар', en: 'Nightmare', book: 'mm', srd: true, size: 'large', type: 'fiend', align: 'ne',
        ac: 13, acNote: 'природный доспех', hp: '8d10 + 24', hpAvg: 68, speed: { walk: 60, fly: 90 },
        ab: { str: 18, dex: 15, con: 16, int: 10, wis: 13, cha: 15 }, imm: ['fire'], senses: { pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'nightmare-speech', n: 'Без речи', note: 'понимает Общий, Язык Бездны и Инфернальный, но не говорит' },
            { id: 'nightmare-confer-fire-resistance', n: 'Защита от огня', note: 'может дать всаднику сопротивление урону огнём' },
            { id: 'nightmare-illumination', n: 'Свечение', note: 'яркий свет 10 футов и тусклый ещё 10' },
        ],
        actions: [
            { id: 'nightmare-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }, { d: '2d6', t: 'fire' }] },
            { id: 'nightmare-ethereal-stride', n: 'Эфирный шаг', cost: 'action', note: 'вместе с тремя согласными существами в 5 футах уходит в Эфирный мир или возвращается' },
        ],
    },
    {
        id: 'guardian-wolf', n: 'Волк-страж', en: 'Guardian Wolf', book: 'egw', size: 'huge', type: 'monstrosity', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '7d12 + 21', hpAvg: 66, speed: { walk: 60 },
        ab: { str: 22, dex: 14, con: 16, int: 5, wis: 12, cha: 8 }, skills: { perception: 5, stealth: 4 }, senses: { pp: 15 }, langs: ['common', 'elvish'], cr: 4, xp: 1100,
        traits: [
            { id: 'guardian-wolf-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'guardian-wolf-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'guardian-wolf-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'guardian-wolf-bite', n: 1 }, { a: 'guardian-wolf-claws', n: 1 }] },
            { id: 'guardian-wolf-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '1d10 + 6', t: 'pierce' }], save: { ab: 'str', dc: 16 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 16 или падает ничком' },
            { id: 'guardian-wolf-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d8 + 6', t: 'pierce' }] },
        ],
    },
    {
        id: 'hell-hound', n: 'Адская гончая', en: 'Hell Hound', book: 'mm', srd: true, size: 'medium', type: 'fiend', align: 'le',
        ac: 15, acNote: 'природный доспех', hp: '7d8 + 14', hpAvg: 45, speed: { walk: 50 },
        ab: { str: 17, dex: 12, con: 14, int: 6, wis: 13, cha: 6 }, skills: { perception: 5 }, imm: ['fire'], senses: { darkvision: 60, pp: 15 }, cr: 3, xp: 700,
        traits: [
            { id: 'hell-hound-speech', n: 'Без речи', note: 'понимает Инфернальный, но не говорит' },
            { id: 'hell-hound-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'hell-hound-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'hell-hound-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d6', t: 'fire' }] },
            { id: 'hell-hound-fire-breath', n: 'Огненное дыхание', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 12, half: true }, dmg: [{ d: '6d6', t: 'fire' }], area: { shape: 'cone', size: 15 }, note: 'каждый в конусе спасается Ловкостью Сл 12, успех — половина' },
        ],
    },
    {
        id: 'roc', n: 'Птица рух', en: 'Roc', book: 'mm', srd: true, size: 'gargantuan', type: 'monstrosity', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '16d20 + 80', hpAvg: 248, speed: { walk: 20, fly: 120 },
        ab: { str: 28, dex: 10, con: 20, int: 3, wis: 10, cha: 9 }, saves: { dex: 4, con: 9, wis: 4, cha: 3 }, skills: { perception: 4 }, senses: { pp: 14 }, cr: 11, xp: 7200,
        traits: [
            { id: 'roc-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [
            { id: 'roc-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'roc-beak', n: 1 }, { a: 'roc-talons', n: 1 }] },
            { id: 'roc-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 13, reach: 10, dmg: [{ d: '4d8 + 9', t: 'pierce' }] },
            { id: 'roc-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 13, reach: 5, dmg: [{ d: '4d6 + 9', t: 'slash' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 19) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
        ],
    },
    {
        id: 'clay-golem', n: 'Глиняный голем', en: 'Clay Golem', book: 'mm', srd: true, size: 'large', type: 'construct', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '14d10 + 56', hpAvg: 133, speed: { walk: 20 },
        ab: { str: 20, dex: 9, con: 18, int: 3, wis: 8, cha: 1 }, imm: ['acid', 'poi', 'psy'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60, pp: 9 }, cr: 9, xp: 5000,
        traits: [
            { id: 'clay-golem-nonmagic', prop: { nm: { imm: true, but: 'adamantine' } }, n: 'Неуязвимость к простому оружию', note: 'неуязвим к дробящему, колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
            { id: 'clay-golem-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'clay-golem-acid-absorption', prop: { absorb: { t: 'acid' } }, n: 'Поглощение кислоты', note: 'кислота не ранит, а лечит на столько же' },
            { id: 'clay-golem-berserk', n: 'Неистовство', note: 'начал ход с 60 хитами или меньше: 1к6, на 6 звереет и бьёт ближайшего, кого видит, пока не уничтожен или не вылечен полностью' },
            { id: 'clay-golem-immutable', n: 'Неизменная форма', note: 'никакое заклинание или эффект не меняет его облик' },
            { id: 'clay-golem-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'clay-golem-magic-weapons', prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' },
        ],
        actions: [
            { id: 'clay-golem-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'clay-golem-slam', n: 2 }] },
            { id: 'clay-golem-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d10 + 5', t: 'blunt' }], save: { ab: 'con', dc: 15 }, note: 'существо спасается Телосложением Сл 15 или его максимум хитов меньше на этот урон, пока не снимет «Высшее восстановление»; максимум 0 — смерть' },
            { id: 'clay-golem-haste', n: 'Ускорение', cost: 'action', recharge: 5, note: 'до конца следующего хода +2 к КД, преимущество на спасброски Ловкости и удар бонусным действием' },
        ],
        bonus: [
            { id: 'clay-golem-slam-again', n: 'Удар вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d10 + 5', t: 'blunt' }], save: { ab: 'con', dc: 15 }, note: 'только под «Ускорением»' },
        ],
    },
    {
        id: 'flesh-golem', n: 'Голем из плоти', en: 'Flesh Golem', book: 'mm', srd: true, size: 'medium', type: 'construct', align: 'n',
        ac: 9, hp: '11d8 + 44', hpAvg: 93, speed: { walk: 30 },
        ab: { str: 19, dex: 9, con: 18, int: 6, wis: 10, cha: 5 }, imm: ['elec', 'poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60, pp: 10 }, cr: 5, xp: 1800,
        traits: [
            { id: 'flesh-golem-nonmagic', prop: { nm: { imm: true, but: 'adamantine' } }, n: 'Неуязвимость к простому оружию', note: 'неуязвим к дробящему, колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
            { id: 'flesh-golem-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'flesh-golem-berserk', n: 'Неистовство', note: 'начал ход с 40 хитами или меньше: 1к6, на 6 звереет и бьёт ближайшего, кого видит; создатель в 60 футах может успокоить действием: Харизма (Убеждение) Сл 15' },
            { id: 'flesh-golem-aversion-of-fire', n: 'Боится огня', note: 'получив урон огнём, до конца своего следующего хода атакует и проходит проверки с помехой' },
            { id: 'flesh-golem-immutable', n: 'Неизменная форма', note: 'никакое заклинание или эффект не меняет его облик' },
            { id: 'flesh-golem-lightning-absorption', prop: { absorb: { t: 'elec' } }, n: 'Поглощение молний', note: 'электричество не ранит, а лечит на столько же' },
            { id: 'flesh-golem-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'flesh-golem-magic-weapons', prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' },
        ],
        actions: [
            { id: 'flesh-golem-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'flesh-golem-slam', n: 2 }] },
            { id: 'flesh-golem-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }] },
        ],
    },
    {
        id: 'iron-golem', n: 'Железный голем', en: 'Iron Golem', book: 'mm', srd: true, size: 'large', type: 'construct', align: 'none',
        ac: 20, acNote: 'природный доспех', hp: '20d10 + 100', hpAvg: 210, speed: { walk: 30 },
        ab: { str: 24, dex: 9, con: 20, int: 3, wis: 11, cha: 1 }, imm: ['fire', 'poi', 'psy'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 120, pp: 10 }, cr: 16, xp: 15000,
        traits: [
            { id: 'iron-golem-nonmagic', prop: { nm: { imm: true, but: 'adamantine' } }, n: 'Неуязвимость к простому оружию', note: 'неуязвим к дробящему, колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
            { id: 'iron-golem-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'iron-golem-fire-absorption', prop: { absorb: { t: 'fire' } }, n: 'Поглощение огня', note: 'огонь не ранит, а лечит на столько же' },
            { id: 'iron-golem-immutable', n: 'Неизменная форма', note: 'никакое заклинание или эффект не меняет его облик' },
            { id: 'iron-golem-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'iron-golem-magic-weapons', prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' },
        ],
        actions: [
            { id: 'iron-golem-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'iron-golem-slam', n: 2 }] },
            { id: 'iron-golem-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'iron-golem-sword', n: 2 }] },
            { id: 'iron-golem-multi-3', n: 'Мультиатака', cost: 'action', multi: [{ a: 'iron-golem-slam', n: 1 }, { a: 'iron-golem-sword', n: 1 }] },
            { id: 'iron-golem-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 13, reach: 5, dmg: [{ d: '3d8 + 7', t: 'blunt' }] },
            { id: 'iron-golem-sword', n: 'Меч', cost: 'action', atk: 'melee-weapon', hit: 13, reach: 10, dmg: [{ d: '3d10 + 7', t: 'slash' }] },
            { id: 'iron-golem-poison-breath', n: 'Ядовитое дыхание', cost: 'action', recharge: 5, save: { ab: 'con', dc: 19, half: true }, dmg: [{ d: '10d8', t: 'poi' }], area: { shape: 'cone', size: 15 }, note: 'каждый в конусе спасается Телосложением Сл 19, успех — половина' },
        ],
    },
    {
        id: 'stone-golem', n: 'Каменный голем', en: 'Stone Golem', book: 'mm', srd: true, size: 'large', type: 'construct', align: 'none',
        ac: 17, acNote: 'природный доспех', hp: '17d10 + 85', hpAvg: 178, speed: { walk: 30 },
        ab: { str: 22, dex: 9, con: 20, int: 3, wis: 11, cha: 1 }, imm: ['poi', 'psy'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 120, pp: 10 }, cr: 10, xp: 5900,
        traits: [
            { id: 'stone-golem-nonmagic', prop: { nm: { imm: true, but: 'adamantine' } }, n: 'Неуязвимость к простому оружию', note: 'неуязвим к дробящему, колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
            { id: 'stone-golem-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'stone-golem-immutable', n: 'Неизменная форма', note: 'никакое заклинание или эффект не меняет его облик' },
            { id: 'stone-golem-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'stone-golem-magic-weapons', prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' },
        ],
        actions: [
            { id: 'stone-golem-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'stone-golem-slam', n: 2 }] },
            { id: 'stone-golem-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 10, reach: 5, dmg: [{ d: '3d8 + 6', t: 'blunt' }] },
            { id: 'stone-golem-slow', n: 'Замедление', cost: 'action', recharge: 5, save: { ab: 'wis', dc: 17 }, area: { shape: 'emanation', size: 10 }, note: 'видимые существа в 10 футах спасаются Мудростью Сл 17 или минуту: без реакций, скорость вдвое меньше, не больше одной атаки в ход и только действие или бонусное действие (повторяют спасбросок в конце своих ходов)' },
        ],
    },
    {
        id: 'shield-guardian', n: 'Щит-страж', en: 'Shield Guardian', book: 'mm', srd: true, size: 'large', type: 'construct', align: 'none',
        ac: 17, acNote: 'природный доспех', hp: '15d10 + 60', hpAvg: 142, speed: { walk: 30 },
        ab: { str: 18, dex: 8, con: 18, int: 7, wis: 10, cha: 3 }, imm: ['poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'], senses: { blindsight: 10, darkvision: 60, pp: 10 }, cr: 7, xp: 2900,
        traits: [
            { id: 'shield-guardian-speech', n: 'Без речи', note: 'понимает приказы на любом языке, но не говорит' },
            { id: 'shield-guardian-bound', n: 'Связь с амулетом', note: 'владелец амулета зовёт его мысленно, пока оба в одном мире; рядом, в 60 футах, половина урона владельца (вверх) достаётся стражу' },
            { id: 'shield-guardian-regeneration', n: 'Регенерация', note: 'в начале своего хода лечится на 10, если хитов больше 0 (плитка «Регенерация»)' },
            { id: 'shield-guardian-spell-storing', n: 'Хранит заклинание', note: 'владелец амулета может вложить в него заклинание до 4 круга: страж накладывает его по приказу или в условленный миг без компонентов; новое вытесняет прежнее' },
        ],
        actions: [
            { id: 'shield-guardian-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'shield-guardian-fist', n: 2 }] },
            { id: 'shield-guardian-fist', n: 'Кулак', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d6 + 4', t: 'blunt' }] },
            { id: 'shield-guardian-regen', n: 'Регенерация', cost: 'auto', heal: '10', note: 'в начале его хода, если хитов больше 0' },
        ],
        reactions: [
            { id: 'shield-guardian-shield', n: 'Щит', cost: 'reaction', note: 'атакуют владельца амулета в 5 футах от стража: +2 к КД владельца против этой атаки', when: 'ally-attacked' },
        ],
    },
    {
        id: 'orc-war-chief', n: 'Вождь орков', en: 'Orc War Chief', book: 'mm', size: 'medium', type: 'humanoid', sub: 'orc', align: 'ce',
        ac: 16, acNote: 'кольчуга', hp: '11d8 + 44', hpAvg: 93, speed: { walk: 30 },
        ab: { str: 18, dex: 12, con: 18, int: 11, wis: 11, cha: 16 }, saves: { str: 6, con: 6, wis: 2 }, skills: { intimidation: 5 }, senses: { darkvision: 60, pp: 10 }, langs: ['common', 'orc'], cr: 4, xp: 1100,
        traits: [
            { id: 'orc-war-chief-aggressive', n: 'Свирепость', note: 'бонусным действием бежит до своей скорости к видимому врагу' },
            { id: 'orc-war-chief-fury', n: 'Ярость орков', note: 'попав оружием, наносит ещё 1к8 (уже в уроне)' },
        ],
        actions: [
            { id: 'orc-war-chief-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'orc-war-chief-greataxe', n: 2 }] },
            { id: 'orc-war-chief-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'orc-war-chief-spear', n: 2 }] },
            { id: 'orc-war-chief-greataxe', n: 'Секира', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d12 + 4', t: 'slash' }, { d: '1d8', t: 'slash' }] },
            { id: 'orc-war-chief-spear', n: 'Копьё', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }, { d: '1d8', t: 'pierce' }], note: 'или метание 20/60 футов; двумя руками 2к8 + 4 колющего', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '2d8 + 4', t: 'pierce' }] }] },
            { id: 'orc-war-chief-battle-cry', n: 'Боевой клич', cost: 'action', use: { n: 1, on: 'long' }, note: 'выбранные существа в 30 футах, которые его слышат, атакуют с преимуществом до начала следующего хода вождя; сам он сразу атакует ещё раз бонусным действием' },
        ],
        bonus: [
            { id: 'orc-war-chief-aggressive-act', n: 'Свирепый рывок', cost: 'bonus', note: 'движется до своей скорости к видимому врагу' },
            { id: 'orc-war-chief-greataxe-again', n: 'Секира вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d12 + 4', t: 'slash' }, { d: '1d8', t: 'slash' }], note: 'только сразу после «Боевого клича»' },
        ],
    },
    {
        id: 'swarm-of-rats', n: 'Рой крыс', en: 'Swarm of Rats', book: 'mm', srd: true, size: 'medium', type: 'beast', sub: 'swarm', align: 'none',
        ac: 10, hp: '7d8 - 7', hpAvg: 24, speed: { walk: 30 },
        ab: { str: 9, dex: 11, con: 9, int: 2, wis: 10, cha: 3 }, res: ['blunt', 'pierce', 'slash'], cimm: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'], senses: { darkvision: 30, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'swarm-of-rats-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
            { id: 'swarm-of-rats-swarm', prop: { noHeal: true }, n: 'Рой', note: 'стоит в пространстве другого существа и проходит всюду, где пролезет крыса; не лечится и не получает временных хитов' },
        ],
        actions: [
            { id: 'swarm-of-rats-bites', n: 'Укусы', cost: 'action', atk: 'melee-weapon', hit: 2, dmg: [{ d: '2d6', t: 'pierce' }], note: 'только по цели в своём пространстве; хитов осталась половина или меньше — 1к6', onHit: [{ id: 'half', n: 'хитов половина или меньше', half: true, dmg: [{ d: '1d6', t: 'pierce' }] }] },
        ],
    },
    {
        id: 'swarm-of-bats', n: 'Рой летучих мышей', en: 'Swarm of Bats', book: 'mm', srd: true, size: 'medium', type: 'beast', sub: 'swarm', align: 'none',
        ac: 12, hp: '5d8', hpAvg: 22, speed: { walk: 0, fly: 30 },
        ab: { str: 5, dex: 15, con: 10, int: 2, wis: 12, cha: 4 }, res: ['blunt', 'pierce', 'slash'], cimm: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'], senses: { blindsight: 60, pp: 11 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'swarm-of-bats-echo', n: 'Эхолокация', note: 'оглохнув, теряет слепое зрение' },
            { id: 'swarm-of-bats-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух' },
            { id: 'swarm-of-bats-swarm', prop: { noHeal: true }, n: 'Рой', note: 'стоит в пространстве другого существа и проходит всюду, где пролезет летучая мышь; не лечится и не получает временных хитов' },
        ],
        actions: [
            { id: 'swarm-of-bats-bites', n: 'Укусы', cost: 'action', atk: 'melee-weapon', hit: 4, dmg: [{ d: '2d4', t: 'pierce' }], note: 'только по существу в своём пространстве; хитов осталась половина или меньше — 1к4', onHit: [{ id: 'half', n: 'хитов половина или меньше', half: true, dmg: [{ d: '1d4', t: 'pierce' }] }] },
        ],
    },
    {
        id: 'knight', n: 'Рыцарь', en: 'Knight', book: 'mm', srd: true, size: 'medium', type: 'humanoid', align: 'any',
        ac: 18, acNote: 'латы', hp: '8d8 + 16', hpAvg: 52, speed: { walk: 30 },
        ab: { str: 16, dex: 11, con: 14, int: 11, wis: 11, cha: 15 }, saves: { con: 4, wis: 2 }, senses: { pp: 10 }, cr: 3, xp: 700,
        traits: [
            { id: 'knight-langs', n: 'Языки', note: 'любой один язык, обычно Общий' },
            { id: 'knight-brave', n: 'Храбрость', mods: [{ k: 'adv.save', if: 'vs:frightened' }], note: 'преимущество на спасброски от испуга' },
        ],
        actions: [
            { id: 'knight-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'knight-greatsword', n: 2 }] },
            { id: 'knight-greatsword', n: 'Двуручный меч', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'slash' }] },
            { id: 'knight-heavy-crossbow', n: 'Тяжёлый арбалет', cost: 'action', atk: 'ranged-weapon', hit: 2, range: 100, dmg: [{ d: '1d10', t: 'pierce' }], note: 'дальность 100/400 футов' },
            { id: 'knight-leadership', n: 'Лидерство', cost: 'action', use: { n: 1, on: ['short', 'long'] }, note: 'минуту невраждебное существо в 30 футах, которое его слышит, прибавляет 1к4 к атаке или спасброску; кончается, если рыцарь недееспособен' },
        ],
        reactions: [
            { id: 'knight-parry', n: 'Парирование', cost: 'reaction', note: '+2 к КД против одной рукопашной атаки, которая попала бы; видит нападающего и держит оружие ближнего боя', when: 'hit-melee' },
        ],
    },
    {
        id: 'deck-defender', n: 'Защитник колоды', en: 'Deck Defender', book: 'bmt', size: 'medium', type: 'construct', align: 'none',
        ac: 16, acNote: 'природный доспех', hp: '5 + 5 * lvl', speed: { walk: 30 },
        ab: { str: 16, dex: 16, con: 14, int: 3, wis: 10, cha: 1 }, imm: ['poi'], cimm: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { blindsight: 60, pp: 10 }, cr: null, hd: '(lvl)d8', pb: 'pb',
        choose: [{ id: 'deck-form', n: 'Облик защитника', from: { opts: [{ id: 'acrobat', n: 'Акробат' }, { id: 'berserker', n: 'Берсерк' }, { id: 'guardian', n: 'Страж' }] } }],
        traits: [
            { id: 'deck-defender-speech', n: 'Без речи', note: 'понимает один из ваших языков, но не говорит' },
            { id: 'deck-defender-allied-knight', n: 'Ваш рыцарь', note: 'его числа считаются от того, кто вытянул карту Рыцаря' },
            { id: 'deck-defender-folded-versatility', n: 'Складной облик', note: 'после вашего продолжительного отдыха его можно сложить заново: акробат, берсерк или страж' },
            { id: 'deck-defender-fragile', n: 'Хрупкость', note: 'на 0 хитов рассыпается обычными картами, вернуть его нельзя' },
        ],
        actions: [
            { id: 'deck-defender-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'deck-defender-paper-cut', n: 'floor(pb / 2)' }], note: 'атак столько, сколько половина бонуса мастерства' },
            { id: 'deck-defender-paper-cut', n: 'Порез бумагой', cost: 'action', atk: 'melee-weapon', hit: '3 + pb', reach: 5, dmg: [{ d: '1d8 + 3', t: 'slash' }] },
            { id: 'deck-defender-reckless-strike', n: 'Безрассудный удар', cost: 'action', atk: 'melee-weapon', hit: '3 + pb', reach: 5, dmg: [{ d: '2d6 + 3', t: 'slash' }], note: 'только берсерк: бьёт с преимуществом, но и по нему до начала его следующего хода атакуют с преимуществом' },
        ],
        bonus: [
            { id: 'deck-defender-swift-step', n: 'Быстрый шаг', cost: 'bonus', note: 'только акробат: Рывок или Отход' },
        ],
        reactions: [
            { id: 'deck-defender-protection', n: 'Защита', cost: 'reaction', note: 'только страж: видимое существо в 5 футах от него атакует кого-то другого — атака с помехой', when: 'ally-attacked' },
        ],
    },
    {
        id: 'mighty-servant', n: 'Могучий слуга', en: 'Mighty Servant of Leuk-o', book: 'tce', size: 'huge', type: 'construct', align: 'none',
        ac: 22, acNote: 'природный доспех', hp: '27d12 + 135', hpAvg: 310, speed: { walk: 60 },
        ab: { str: 30, dex: 14, con: 20, int: 1, wis: 14, cha: 10 }, saves: { wis: 9, cha: 7 }, skills: { perception: 9 }, res: ['pierce', 'slash'], imm: ['acid', 'blunt', 'cold', 'fire', 'elec', 'necro', 'poi', 'psy', 'rad'], cimm: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'grappled', 'incapacitated', 'paralyzed', 'petrified', 'poisoned', 'restrained', 'stunned', 'unconscious'], senses: { blindsight: 120, pp: 19 }, cr: null,
        traits: [
            { id: 'mighty-servant-speech', n: 'Без речи', note: 'понимает языки тех, кто на него настроен, но не говорит' },
            { id: 'mighty-servant-immutable-existence', n: 'Неизменное бытие', note: 'никакая магия не меняет его облик и не переносит в другой мир' },
            { id: 'mighty-servant-magic-resistance', n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов; атаки заклинаниями по нему с помехой', prop: { magicRes: true } },
            { id: 'mighty-servant-regeneration', n: 'Регенерация', note: 'в начале своего хода лечится на 10 (плитка «Регенерация»); на 0 хитов перестаёт, пока его сутки не чинят или не ударит электричество' },
            { id: 'mighty-servant-leap', n: 'Прыжок с места', note: 'с разбега и без него прыгает в длину до 50 футов, в высоту до 25' },
            { id: 'mighty-servant-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'mighty-servant-destructive-fist', n: 'Разрушительный кулак', cost: 'action', atk: 'melee-weapon', hit: 17, reach: 10, dmg: [{ d: '4d12 + 10', t: 'force' }], note: 'или выстрел силой до 120 футов с тем же уроном; по предмету урон тройной' },
            { id: 'mighty-servant-crushing-leap', n: 'Сокрушительный прыжок', cost: 'action', save: { ab: 'dex', dc: 25, half: true }, dmg: [{ d: '4d12', t: 'blunt' }], cond: [{ id: 'prone' }], note: 'прыгнув не меньше чем на 25 футов, приземляется на чужие пространства: каждого там отталкивает на 5 футов, и он спасается Ловкостью Сл 25, провал — урон и падает ничком, успех — половина урона' },
            { id: 'mighty-servant-regen', n: 'Регенерация', cost: 'auto', heal: '10', note: 'в начале его хода, если хитов больше 0' },
        ],
    },
    {
        id: 'shadow', n: 'Тень', en: 'Shadow', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ce',
        ac: 12, hp: '3d8 + 3', hpAvg: 16, speed: { walk: 40 },
        ab: { str: 6, dex: 14, con: 13, int: 6, wis: 10, cha: 8 }, skills: { stealth: 4 }, res: ['acid', 'cold', 'fire', 'elec', 'snd'], imm: ['necro', 'poi'], vuln: ['rad'], cimm: ['exhaustion', 'frightened', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained'], senses: { darkvision: 60, pp: 10 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'shadow-nonmagic', prop: { nm: {} }, n: 'Стойкость к простому оружию', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'shadow-amorphous', n: 'Аморфный', note: 'проходит через щель шириной в дюйм, не протискиваясь' },
            { id: 'shadow-shadow-stealth', n: 'Тень в тени', note: 'в тусклом свете и темноте прячется бонусным действием, бонус Скрытности +6' },
            { id: 'shadow-sunlight-weakness', n: 'Слабость к солнцу', mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.check', if: 'light:sun' }, { k: 'dis.save', if: 'light:sun' }], note: 'под солнечным светом атаки, проверки и спасброски с помехой' },
        ],
        actions: [
            { id: 'shadow-strength-drain', n: 'Вытягивание силы', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'necro' }], note: 'Сила цели меньше на 1к4 до короткого или продолжительного отдыха; Сила 0 — смерть; из погибшего незлого гуманоида через 1к4 часа встаёт новая тень' },
        ],
        bonus: [
            { id: 'shadow-hide-act', n: 'Спрятаться в тени', cost: 'bonus', note: 'только в тусклом свете или темноте; Скрытность +6' },
        ],
    },
    {
        id: 'skitterwidget', n: 'Шустрик-механизм', en: 'Skitterwidget', book: 'cm', size: 'medium', type: 'construct', align: 'none',
        ac: 18, acNote: 'природный доспех', hp: '10d8 + 40', hpAvg: 85, speed: { walk: 30, climb: 30 },
        ab: { str: 16, dex: 14, con: 18, int: 3, wis: 10, cha: 1 }, imm: ['elec', 'poi'], cimm: ['blinded', 'deafened', 'exhaustion', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60, pp: 10 }, cr: 5, xp: 1800,
        traits: [
            { id: 'skitterwidget-langs', n: 'Языки', note: 'говорит только на языке своего рода' },
            { id: 'skitterwidget-lightning-absorption', prop: { absorb: { t: 'elec' } }, n: 'Поглощение молний', note: 'электричество не ранит, а лечит на столько же' },
            { id: 'skitterwidget-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'skitterwidget-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'skitterwidget-bite', n: 1 }, { a: 'skitterwidget-tail', n: 1 }] },
            { id: 'skitterwidget-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 3', t: 'pierce' }], cond: [{ id: 'grappled' }], note: 'существо схвачено (вырваться: Сл 13)' },
            { id: 'skitterwidget-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 3', t: 'pierce' }, { d: '3d6', t: 'elec' }], save: { ab: 'con', dc: 15 }, cond: [{ id: 'stunned' }], note: 'существо спасается Телосложением Сл 15 или ошеломлено до конца своего следующего хода' },
        ],
        reactions: [
            { id: 'skitterwidget-good-parent', n: 'Заботливый родитель', cost: 'reaction', note: 'атаке по его детёнышу в 5 футах даёт помеху', when: 'ally-attacked' },
        ],
    },
    {
        id: 'awakened-shrub', n: 'Пробуждённый куст', en: 'Awakened Shrub', book: 'mm', srd: true, size: 'small', type: 'plant', align: 'none',
        ac: 9, hp: '3d6', hpAvg: 10, speed: { walk: 20 },
        ab: { str: 3, dex: 8, con: 11, int: 10, wis: 10, cha: 6 }, res: ['pierce'], vuln: ['fire'], senses: { pp: 10 }, cr: 0, xp: 10,
        traits: [
            { id: 'awakened-shrub-langs', n: 'Языки', note: 'знает один из языков того, кто его пробудил' },
            { id: 'awakened-shrub-false-appearance', n: 'Ложный облик', note: 'пока не двигается, не отличить от обычного куста' },
        ],
        actions: [
            { id: 'awakened-shrub-rake', n: 'Цепкие лапы', cost: 'action', atk: 'melee-weapon', hit: 1, reach: 5, dmg: [{ d: '1d4 - 1', t: 'slash' }] },
        ],
    },
    {
        id: 'awakened-tree', n: 'Пробуждённое дерево', en: 'Awakened Tree', book: 'mm', srd: true, size: 'huge', type: 'plant', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '7d12 + 14', hpAvg: 59, speed: { walk: 20 },
        ab: { str: 19, dex: 6, con: 15, int: 10, wis: 10, cha: 7 }, res: ['blunt', 'pierce'], vuln: ['fire'], senses: { pp: 10 }, cr: 2, xp: 450,
        traits: [
            { id: 'awakened-tree-langs', n: 'Языки', note: 'знает один из языков того, кто его пробудил' },
            { id: 'awakened-tree-false-appearance', n: 'Ложный облик', note: 'пока не двигается, не отличить от обычного дерева' },
        ],
        actions: [
            { id: 'awakened-tree-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 10, dmg: [{ d: '3d6 + 4', t: 'blunt' }] },
        ],
    },
    {
        id: 'dragonnel', n: 'Дракониха-скакун', en: 'Dragonnel', book: 'ftd', size: 'large', type: 'dragon', align: 'n',
        ac: 13, acNote: 'природный доспех', hp: '9d10 + 9', hpAvg: 58, speed: { walk: 30, fly: 60 },
        ab: { str: 16, dex: 15, con: 12, int: 8, wis: 13, cha: 10 }, skills: { perception: 3 }, senses: { blindsight: 30, darkvision: 120, pp: 13 }, cr: 2, xp: 450,
        traits: [
            { id: 'dragonnel-speech', n: 'Без речи', note: 'понимает Общий и Драконий, но не говорит' },
            { id: 'dragonnel-flyby', n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' },
        ],
        actions: [
            { id: 'dragonnel-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dragonnel-rend', n: 2 }] },
            { id: 'dragonnel-rend', n: 'Разрывание', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'slash' }] },
        ],
    },
    {
        id: 'art-elemental-mascot', n: 'Талисман: дух искусства', en: 'Art Elemental Mascot', book: 'scc', size: 'small', type: 'elemental', align: 'n',
        ac: 11, hp: '4d6 + 4', hpAvg: 18, speed: { walk: 30 },
        ab: { str: 6, dex: 13, con: 12, int: 8, wis: 11, cha: 15 }, skills: { performance: 4 }, res: ['cold', 'fire'], imm: ['poi'], cimm: ['poisoned'], senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'art-elemental-mascot-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'art-elemental-mascot-death-burst', n: 'Взрыв при смерти', note: 'умирая, взрывается красками: каждый в 5 футах спасается Телосложением Сл 11 или ослеплён на минуту (повторяет спасбросок в конце своих ходов)', prop: { burst: { save: { ab: 'con', dc: 11 }, cond: ['blinded'] } } },
        ],
        actions: [
            { id: 'art-elemental-mascot-joyful-flare', n: 'Вспышка радости', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '2d4 + 1', t: 'fire' }] },
            { id: 'art-elemental-mascot-melancholic-bolt', n: 'Заряд печали', cost: 'action', atk: 'ranged-weapon', hit: 3, range: 30, dmg: [{ d: '2d4 + 1', t: 'cold' }] },
            { id: 'art-elemental-mascot-artistry', n: 'Чарующее искусство', cost: 'action', use: { n: 1, on: 'long' }, save: { ab: 'cha', dc: 12 }, cond: [{ id: 'charmed' }], range: 30, note: 'видимое существо в 30 футах спасается Харизмой Сл 12 или очаровано на минуту (повторяет спасбросок в конце своих ходов)' },
        ],
    },
    {
        id: 'fractal-mascot', n: 'Талисман: фрактал', en: 'Fractal Mascot', book: 'scc', size: 'small', type: 'construct', align: 'n',
        ac: 12, hp: '6d6 + 6', hpAvg: 27, speed: { walk: 30 },
        ab: { str: 12, dex: 14, con: 13, int: 7, wis: 10, cha: 5 }, imm: ['poi'], cimm: ['poisoned'], senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'fractal-mascot-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'fractal-mascot-relative-density', n: 'Относительная плотность', note: 'проходит сквозь существ и предметы, как по труднопроходимой местности; закончил ход внутри предмета — 1к10 силового' },
        ],
        actions: [
            { id: 'fractal-mascot-quantum-strike', n: 'Квантовый удар', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d4 + 1', t: 'force' }], note: 'Средний и крупнее бьёт на 2к4 + 1', onHit: [{ id: 'big', n: 'Средний и крупнее', dmg: [{ d: '2d4 + 1', t: 'force' }] }] },
        ],
        bonus: [
            { id: 'fractal-mascot-augment', n: 'Вырасти', cost: 'bonus', note: 'размер на ступень больше, не больше Огромного; Средний и крупнее проходит проверки и спасброски Силы с преимуществом' },
            { id: 'fractal-mascot-diminish', n: 'Уменьшиться', cost: 'bonus', note: 'размер на ступень меньше; Крошечный атакует, проходит проверки и спасброски Ловкости с преимуществом' },
        ],
    },
    {
        id: 'inkling-mascot', n: 'Талисман: чернильник', en: 'Inkling Mascot', book: 'scc', size: 'tiny', type: 'ooze', align: 'n',
        ac: 13, hp: '4d4 + 8', hpAvg: 18, speed: { walk: 10, hover: true, fly: 30 },
        ab: { str: 10, dex: 16, con: 14, int: 6, wis: 7, cha: 11 }, skills: { stealth: 5 }, imm: ['psy'], cimm: ['blinded', 'charmed', 'deafened', 'exhaustion', 'prone'], senses: { blindsight: 60, pp: 8 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'inkling-mascot-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'inkling-mascot-amorphous', n: 'Аморфный', note: 'проходит через щель шириной в дюйм, не протискиваясь' },
        ],
        actions: [
            { id: 'inkling-mascot-blot', n: 'Клякса', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'psy' }] },
            { id: 'inkling-mascot-ink-spray', n: 'Брызги чернил', cost: 'action', use: { n: 1, on: 'long' }, save: { ab: 'con', dc: 12 }, cond: [{ id: 'blinded' }], range: 15, note: 'существо в 15 футах спасается Телосложением Сл 12 или ослеплено до конца следующего хода чернильника' },
        ],
        bonus: [
            { id: 'inkling-mascot-shadow-stealth', n: 'Скрыться в тени', cost: 'bonus', note: 'прячется; только в тусклом свете или темноте' },
        ],
    },
    {
        id: 'pest-mascot', n: 'Талисман: вредитель', en: 'Pest Mascot', book: 'scc', size: 'tiny', type: 'monstrosity', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '4d4 + 12', hpAvg: 22, speed: { walk: 30 },
        ab: { str: 11, dex: 14, con: 17, int: 5, wis: 13, cha: 4 }, skills: { perception: 3 }, senses: { darkvision: 60, pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'pest-mascot-regeneration', n: 'Регенерация', note: 'в начале своего хода лечится на 5, если хитов больше 0 (плитка «Регенерация»); после урона огнём один ход не лечится' },
            { id: 'pest-mascot-spiny-hide', n: 'Колючая шкура', note: 'в начале каждого своего хода наносит 1к4 колющего тем, кого держит или кто держит его' },
        ],
        actions: [
            { id: 'pest-mascot-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
            { id: 'pest-mascot-regen', n: 'Регенерация', cost: 'auto', heal: '5', note: 'в начале его хода, если хитов больше 0 и не было урона огнём' },
            { id: 'pest-mascot-spines', n: 'Колючая шкура', cost: 'free', dmg: [{ d: '1d4', t: 'pierce' }], note: 'в начале каждого его хода тем, кого держит он или кто держит его' },
        ],
    },
    {
        id: 'spirit-statue-mascot', n: 'Талисман: статуя духа', en: 'Spirit Statue Mascot', book: 'scc', size: 'medium', type: 'construct', align: 'any',
        ac: 14, acNote: 'природный доспех', hp: '4d8 + 8', hpAvg: 26, speed: { walk: 30 },
        ab: { str: 14, dex: 9, con: 15, int: 12, wis: 13, cha: 8 }, skills: { arcana: 5, history: 5, perception: 3 }, senses: { pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'spirit-statue-mascot-langs', n: 'Языки', note: 'языки, которые знал при жизни' },
            { id: 'spirit-statue-mascot-death-burst', n: 'Взрыв при смерти', note: 'на 0 хитов статуя рассыпается белым пламенем: каждый в 5 футах спасается Телосложением Сл 12 или получает 1к6 излучения', prop: { burst: { save: { ab: 'con', dc: 12 }, dmg: [{ d: '1d6', t: 'rad' }] } } },
        ],
        actions: [
            { id: 'spirit-statue-mascot-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }] },
            { id: 'spirit-statue-mascot-counsel', n: 'Совет прошлого', cost: 'action', use: { n: 2, on: 'long' }, note: 'касается существа: раз за 10 минут оно, бросив к20, прибавит 1к4 к одной проверке характеристики' },
        ],
    },
    {
        id: 'intellect-devourer', n: 'Пожиратель интеллекта', en: 'Intellect Devourer', book: 'mm', size: 'tiny', type: 'aberration', align: 'le',
        ac: 12, hp: '6d4 + 6', hpAvg: 21, speed: { walk: 40 },
        ab: { str: 6, dex: 14, con: 13, int: 12, wis: 11, cha: 10 }, skills: { perception: 2, stealth: 4 }, cimm: ['blinded'], senses: { blindsight: 60, pp: 12 }, cr: 2, xp: 450,
        traits: [
            { id: 'intellect-devourer-nonmagic', prop: { nm: {} }, n: 'Стойкость к простому оружию', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
            { id: 'intellect-devourer-speech', n: 'Без речи', note: 'понимает Глубинную речь, но не говорит' },
            { id: 'intellect-devourer-telepathy', n: 'Телепатия 60 футов', note: 'мысленно говорит с существами в 60 футах' },
            { id: 'intellect-devourer-detect-sentience', n: 'Чутьё на разум', note: 'чувствует, где в 300 футах существа с Интеллектом от 3, сквозь любые преграды; «Сокрытие разума» от этого защищает' },
        ],
        actions: [
            { id: 'intellect-devourer-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'intellect-devourer-claws', n: 1 }], note: 'и сразу «Пожрать интеллект»' },
            { id: 'intellect-devourer-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'slash' }] },
            { id: 'intellect-devourer-devour-intellect', n: 'Пожрать интеллект', cost: 'action', save: { ab: 'int', dc: 12 }, dmg: [{ d: '2d10', t: 'psy' }], cond: [{ id: 'stunned' }], range: 10, note: 'видимое существо с мозгом в 10 футах спасается Интеллектом Сл 12 или получает урон, и 3к6: выпало не меньше его Интеллекта — Интеллект 0, и цель ошеломлена, пока не вернёт хоть единицу' },
            { id: 'intellect-devourer-body-thief', n: 'Похититель тел', cost: 'action', note: 'недееспособный гуманоид в 5 футах без защиты от зла: состязание Интеллекта, победа — пожиратель съедает мозг, вселяется в тело и знает всё, что знал хозяин; изгоняет «Защита от зла и добра»' },
        ],
    },
    {
        id: 'adult-gold-dragon', n: 'Взрослый золотой дракон', en: 'Adult Gold Dragon', book: 'mm', srd: true, size: 'huge', type: 'dragon', align: 'lg',
        ac: 19, acNote: 'природный доспех', hp: '19d12 + 133', hpAvg: 256, speed: { walk: 40, fly: 80, swim: 40 },
        ab: { str: 27, dex: 14, con: 25, int: 16, wis: 15, cha: 24 }, saves: { dex: 8, con: 13, wis: 8, cha: 13 }, skills: { insight: 8, perception: 14, persuasion: 13, stealth: 8 }, imm: ['fire'], senses: { blindsight: 60, darkvision: 120, pp: 24 }, langs: ['common', 'draconic'], cr: 17, xp: 18000,
        traits: [
            { id: 'adult-gold-dragon-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'adult-gold-dragon-legend-res', n: 'Легендарное сопротивление', note: '3 раза в день: провалив спасбросок, может считать его успешным (счёт за вами)' },
            { id: 'adult-gold-dragon-legendary', n: 'Легендарные действия', note: 'три очка на круг, тратит в конце чужого хода, по одному делу за раз: высмотреть (1), удар хвостом (1), взмах крыльями (2). Очки возвращаются в начале его хода' },
        ],
        legendary: {
            n: 3, pay: { 'adult-gold-dragon-wing': 2 },
            acts: [
                { id: 'adult-gold-dragon-detect', n: 'Высматривает', cost: 'auto', note: 'одно очко из трёх: проверка Мудрости (Восприятие)' },
                { id: 'adult-gold-dragon-tail-legend', n: 'Легендарный удар хвостом', cost: 'auto', atk: 'melee-weapon', hit: 14, reach: 15, dmg: [{ d: '2d8 + 8', t: 'blunt' }], note: 'одно очко из трёх' },
                { id: 'adult-gold-dragon-wing', n: 'Взмах крыльями', cost: 'auto', save: { ab: 'dex', dc: 22 }, dmg: [{ d: '2d6 + 8', t: 'blunt' }], cond: [{ id: 'prone' }], area: { shape: 'emanation', size: 10 }, note: 'два очка из трёх: каждый в 10 футах спасается Ловкостью Сл 22 или получает урон и падает ничком; потом дракон пролетает до половины скорости' },
            ],
        },
        actions: [
            { id: 'adult-gold-dragon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'adult-gold-dragon-bite', n: 1 }, { a: 'adult-gold-dragon-claw', n: 2 }], note: 'перед этим может «Ужасающий облик»' },
            { id: 'adult-gold-dragon-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 14, reach: 10, dmg: [{ d: '2d10 + 8', t: 'pierce' }] },
            { id: 'adult-gold-dragon-claw', n: 'Коготь', cost: 'action', atk: 'melee-weapon', hit: 14, reach: 5, dmg: [{ d: '2d6 + 8', t: 'slash' }] },
            { id: 'adult-gold-dragon-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 14, reach: 15, dmg: [{ d: '2d8 + 8', t: 'blunt' }] },
            { id: 'adult-gold-dragon-frightful-presence', n: 'Ужасающий облик', cost: 'action', save: { ab: 'wis', dc: 21 }, cond: [{ id: 'frightened' }], area: { shape: 'emanation', size: 120 }, note: 'выбранные существа в 120 футах спасаются Мудростью Сл 21 или испуганы минуту (повторяют спасбросок в конце своих ходов); успех — невосприимчивы сутки' },
            { id: 'adult-gold-dragon-breath', n: 'Огненное дыхание', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 21, half: true }, dmg: [{ d: '12d10', t: 'fire' }], area: { shape: 'cone', size: 60 }, note: 'каждый в конусе спасается Ловкостью Сл 21, успех — половина. Или ослабляющее дыхание тем же конусом (тратит ту же перезарядку): Сила Сл 21 или минуту атаки, проверки и спасброски Силы с помехой' },
            { id: 'adult-gold-dragon-change-shape', n: 'Смена облика', cost: 'action', note: 'принимает облик гуманоида или зверя с показателем опасности не выше своего или возвращается в свой; сохраняет хиты, владения, речь, Интеллект, Мудрость и Харизму' },
        ],
    },
    {
        id: 'demos-magen', n: 'Маген демос', en: 'Demos Magen', book: 'idrotf', size: 'medium', type: 'construct', align: 'none',
        ac: 16, acNote: 'кольчуга', hp: '6d8 + 24', hpAvg: 51, speed: { walk: 30 },
        ab: { str: 14, dex: 14, con: 18, int: 10, wis: 10, cha: 7 }, imm: ['poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'], senses: { pp: 10 }, cr: 2, xp: 450,
        traits: [
            { id: 'demos-magen-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'demos-magen-fiery-end', n: 'Огненный конец', note: 'погибнув, рассыпается безвредной вспышкой огня и дыма; вещи остаются' },
            { id: 'demos-magen-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'demos-magen-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'demos-magen-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'demos-magen-greatsword', n: 2 }], note: 'две рукопашные атаки' },
            { id: 'demos-magen-greatsword', n: 'Двуручный меч', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'slash' }] },
            { id: 'demos-magen-light-crossbow', n: 'Лёгкий арбалет', cost: 'action', atk: 'ranged-weapon', hit: 4, range: 80, dmg: [{ d: '1d8 + 2', t: 'pierce' }], note: 'дальность 80/320 футов' },
        ],
    },
    {
        id: 'galvan-magen', n: 'Маген галвен', en: 'Galvan Magen', book: 'idrotf', size: 'medium', type: 'construct', align: 'none',
        ac: 14, hp: '8d8 + 32', hpAvg: 68, speed: { walk: 30, hover: true, fly: 30 },
        ab: { str: 10, dex: 18, con: 18, int: 12, wis: 10, cha: 7 }, imm: ['elec', 'poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'], senses: { pp: 10 }, cr: 3, xp: 700,
        traits: [
            { id: 'galvan-magen-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'galvan-magen-fiery-end', n: 'Огненный конец', note: 'погибнув, рассыпается безвредной вспышкой огня и дыма; вещи остаются' },
            { id: 'galvan-magen-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'galvan-magen-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'galvan-magen-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'galvan-magen-shocking-touch', n: 2 }] },
            { id: 'galvan-magen-shocking-touch', n: 'Шоковое касание', cost: 'action', atk: 'melee-spell', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'elec' }], note: 'с преимуществом по цели в металлическом доспехе' },
            { id: 'galvan-magen-static-discharge', n: 'Разряд', cost: 'action', recharge: 5, save: { ab: 'dex', dc: 14, half: true }, dmg: [{ d: '4d10', t: 'elec' }], area: { shape: 'line', size: 60 }, note: 'каждый в линии шириной 5 футов; в металлическом доспехе спасбросок с помехой; успех — половина' },
        ],
    },
    {
        id: 'hypnos-magen', n: 'Маген гипнос', en: 'Hypnos Magen', book: 'idrotf', size: 'medium', type: 'construct', align: 'none',
        ac: 12, hp: '4d8 + 16', hpAvg: 34, speed: { walk: 30 },
        ab: { str: 10, dex: 14, con: 18, int: 14, wis: 10, cha: 7 }, imm: ['poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'], senses: { pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'hypnos-magen-speech', n: 'Без речи', note: 'понимает языки создателя, но не говорит' },
            { id: 'hypnos-magen-telepathy', n: 'Телепатия 30 футов', note: 'мысленно говорит с существами в 30 футах' },
            { id: 'hypnos-magen-fiery-end', n: 'Огненный конец', note: 'погибнув, рассыпается безвредной вспышкой огня и дыма; вещи остаются' },
            { id: 'hypnos-magen-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
            { id: 'hypnos-magen-nature', n: 'Необычная природа', note: 'ему не нужны воздух, еда, питьё и сон' },
        ],
        actions: [
            { id: 'hypnos-magen-psychic-lash', n: 'Психическая плеть', cost: 'action', save: { ab: 'wis', dc: 12 }, dmg: [{ d: '2d10', t: 'psy' }], range: 60, note: 'одно видимое существо' },
            { id: 'hypnos-magen-suggestion', n: 'Внушение', cost: 'action', save: { ab: 'wis', dc: 12 }, note: 'накладывает «Внушение» на того, с кем говорит телепатически; успех — сутки невосприимчив к этому заклинанию магена' },
        ],
    },
    {
        id: 'tressym', n: 'Трессим', en: 'Tressym', book: 'skt', size: 'tiny', type: 'monstrosity', align: 'any',
        ac: 12, hp: '2d4', hpAvg: 5, speed: { walk: 40, climb: 30, fly: 40 },
        ab: { str: 3, dex: 15, con: 10, int: 11, wis: 12, cha: 12 }, skills: { perception: 5, stealth: 4 }, imm: ['poi'], cimm: ['poisoned'], senses: { darkvision: 60, pp: 15 }, cr: 0, xp: 10,
        traits: [
            { id: 'tressym-speech', n: 'Без речи', note: 'понимает Общий, но не говорит' },
            { id: 'tressym-detect-invisibility', n: 'Видит невидимое', note: 'магическая невидимость в 60 футах от него ничего не прячет' },
            { id: 'tressym-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
            { id: 'tressym-poison-sense', n: 'Чутьё на яд', note: 'на вкус, ощупь или запах узнаёт, отравлено ли вещество' },
            { id: 'tressym-familiar', n: 'Фамильяр', note: '«Поиск фамильяра» зовёт его с разрешения мастера, вместо кошки' },
        ],
        actions: [
            { id: 'tressym-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 0, reach: 5, dmg: [{ d: '1', t: 'slash' }] },
        ],
    },
    {
        id: 'abyssal-chicken', n: 'Цыплёнок Бездны', en: 'Abyssal Chicken', book: 'bgdia', size: 'tiny', type: 'fiend', sub: 'demon', align: 'ce',
        ac: 13, acNote: 'природный доспех', hp: '3d4 + 3', hpAvg: 10, speed: { walk: 30, fly: 30 },
        ab: { str: 6, dex: 14, con: 13, int: 4, wis: 9, cha: 5 }, res: ['cold', 'fire', 'elec'], imm: ['poi'], cimm: ['blinded', 'poisoned'], senses: { blindsight: 30, pp: 9 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'abyssal-chicken-speech', n: 'Без речи', note: 'понимает Язык Бездны, но не говорит' },
            { id: 'abyssal-chicken-bad-flier', n: 'Плохой летун', note: 'в конце хода падает, если держится в воздухе только своими крыльями' },
            { id: 'abyssal-chicken-blind', n: 'Слепота', note: 'дальше 30 футов ничего не видит' },
            { id: 'abyssal-chicken-fam', n: 'Фамильяр', note: '«Поиск фамильяра» зовёт его с разрешения мастера, вместо ворона' },
        ],
        actions: [
            { id: 'abyssal-chicken-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'abyssal-chicken-bite', n: 1 }, { a: 'abyssal-chicken-claws', n: 1 }] },
            { id: 'abyssal-chicken-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
            { id: 'abyssal-chicken-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'slash' }] },
        ],
    },
];
