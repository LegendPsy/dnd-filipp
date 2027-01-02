// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/beasts-more.js
import { innate } from './innate.js';
const CAST = {
    'deep-rothe': innate('deep-rothe', { ab: 'cha', dc: 7, mod: -3, comp: 'без компонентов' }, { 0: ['dancing-lights'] }),
};
export const beastsMore = [
    {
        id: 'boontu-monkey', n: 'Обезьяна бунту', en: 'Boontu Monkey', book: 'awm', size: 'medium', type: 'beast', align: 'none',
        ac: 12, hp: '3', speed: { walk: 20, climb: 20 },
        ab: { str: 8, dex: 14, con: 11, int: 5, wis: 12, cha: 6 }, senses: { pp: 11 }, cr: 0, xp: 10,
        traits: [
            { id: 'boontu-monkey-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'boontu-monkey-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 1, reach: 5, dmg: [{ d: '1d4 - 1', t: 'pierce' }] },
        ],
    },
    {
        id: 'space-hamster', n: 'Космический хомяк', en: 'Space Hamster', book: 'bam', size: 'tiny', type: 'monstrosity', align: 'ng',
        ac: 15, hp: '4d4', hpAvg: 10, speed: { walk: 20, burrow: 5 },
        ab: { str: 1, dex: 20, con: 10, int: 6, wis: 12, cha: 6 }, skills: { perception: 3, stealth: 7 }, senses: { pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'space-hamster-telepathy', n: 'Телепатия 5 футов', note: 'мысленно говорит с существами в 5 футах' },
        ],
        actions: [
            { id: 'space-hamster-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
            { id: 'space-hamster-go-for-the-eyes', n: 'Прямо в глаза!', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d6 + 5', t: 'pierce' }], recharge: 6, save: { ab: 'dex', dc: 15 }, cond: [{ id: 'blinded' }], note: 'цель спасается Ловкостью Сл 15 или ослеплена до начала следующего хода хомяка' },
        ],
        bonus: [
            { id: 'space-hamster-escape', n: 'Побег', cost: 'bonus', note: 'Рывок или Отход бонусным действием' },
        ],
    },
    {
        id: 'giant-space-hamster', n: 'Космический хомяк-гигант', en: 'Giant Space Hamster', book: 'bam', size: 'large', type: 'beast', align: 'none',
        ac: 11, hp: '4d10', hpAvg: 22, speed: { walk: 30, burrow: 10 },
        ab: { str: 14, dex: 12, con: 10, int: 2, wis: 12, cha: 4 }, senses: { pp: 11 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'giant-space-hamster-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'space-eel', n: 'Космический угорь', en: 'Space Eel', book: 'bam', size: 'small', type: 'beast', align: 'none',
        ac: 14, hp: '2d6', hpAvg: 7, speed: { walk: 10, fly: 30 },
        ab: { str: 12, dex: 18, con: 11, int: 1, wis: 10, cha: 1 }, senses: { darkvision: 60, pp: 10 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'space-eel-nature', n: 'Необычная природа', note: 'ему не нужны  и воздух' },
        ],
        actions: [
            { id: 'space-eel-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'space-eel-bite', n: 1 }, { a: 'space-eel-tail-spine', n: 1 }] },
            { id: 'space-eel-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'pierce' }], note: 'угорь присасывается: пока держится, не кусает, а в начале каждого своего хода наносит цели 1к6 + 1 колющего; отцепиться сам может бонусным действием, оторвать его — действием' },
            { id: 'space-eel-drain', n: 'Присосался', cost: 'free', dmg: [{ d: '1d6 + 1', t: 'pierce' }], note: 'в начале каждого его хода, пока держится на цели' },
            { id: 'space-eel-tail-spine', n: 'Хвостовой шип', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d4 + 1', t: 'pierce' }], save: { ab: 'con', dc: 10 }, cond: [{ id: 'poisoned' }, { id: 'paralyzed' }], note: 'цель спасается Телосложением Сл 10 или отравлена на минуту и парализована, пока отравлена (повторяет спасбросок в конце своих ходов)' },
        ],
    },
    {
        id: 'space-guppy', n: 'Космическая гуппи', en: 'Space Guppy', book: 'bam', size: 'small', type: 'beast', align: 'none',
        ac: 13, hp: '1d6', hpAvg: 3, speed: { walk: 0, fly: 30 },
        ab: { str: 3, dex: 16, con: 10, int: 1, wis: 10, cha: 1 }, senses: { darkvision: 60, pp: 10 }, cr: 0, xp: 10,
        traits: [
            { id: 'space-guppy-air-envelope', n: 'Воздушный пузырь', note: 'в пустоте держит вокруг себя воздух, пока жива: хватает ей и ещё одному Крошечному существу рядом' },
            { id: 'space-guppy-flyby', n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' },
        ],
        actions: [
            { id: 'space-guppy-tail-slap', n: 'Удар хвостом', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'blunt' }] },
        ],
    },
    {
        id: 'space-mollymawk', n: 'Космический альбатрос', en: 'Space Mollymawk', book: 'bam', size: 'small', type: 'beast', align: 'none',
        ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 10, fly: 50 },
        ab: { str: 6, dex: 14, con: 11, int: 3, wis: 12, cha: 3 }, skills: { perception: 5 }, senses: { pp: 15 }, cr: 0, xp: 10,
        traits: [
            { id: 'space-mollymawk-flyby', n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' },
            { id: 'space-mollymawk-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 15 минут' },
        ],
        actions: [
            { id: 'space-mollymawk-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'space-swine', n: 'Космическая свинья', en: 'Space Swine', book: 'bam', size: 'medium', type: 'beast', align: 'none',
        ac: 11, hp: '4d8 + 4', hpAvg: 22, speed: { walk: 40, fly: 40 },
        ab: { str: 12, dex: 12, con: 12, int: 4, wis: 10, cha: 3 }, skills: { perception: 4, survival: 4 }, senses: { pp: 14 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'space-swine-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'pierce' }] },
        ],
    },
    {
        id: 'hellwasp-grub', n: 'Личинка адской осы', en: 'Hellwasp Grub', book: 'bgdia', size: 'small', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '1d6 + 1', hpAvg: 4, speed: { walk: 30, climb: 30 },
        ab: { str: 5, dex: 14, con: 12, int: 1, wis: 7, cha: 3 }, senses: { blindsight: 30, pp: 8 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'hellwasp-grub-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }, { d: '3d6', t: 'poi', apart: true }], save: { ab: 'con', dc: 11 }, note: 'цель спасается Телосложением Сл 11 или получает 3к6 яда; если яд опустил до 0 хитов, она стабильна, но отравлена на час и парализована, пока отравлена' },
        ],
    },
    {
        id: 'peacock', n: 'Павлин', en: 'Peacock', book: 'bgdia', size: 'medium', type: 'beast', align: 'none',
        ac: 10, hp: '1d8 + 1', hpAvg: 5, speed: { walk: 10, fly: 50 },
        ab: { str: 7, dex: 10, con: 13, int: 2, wis: 12, cha: 4 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'peacock-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение или нюх' },
            { id: 'peacock-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'peacock-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 2, reach: 5, dmg: [{ d: '1d4', t: 'pierce' }] },
        ],
    },
    {
        id: 'spotted-lion', n: 'Пятнистый лев', en: 'Spotted Lion', book: 'bgg', size: 'huge', type: 'beast', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '7d12 + 21', hpAvg: 66, speed: { walk: 60 },
        ab: { str: 23, dex: 14, con: 17, int: 5, wis: 13, cha: 10 }, skills: { perception: 5, stealth: 6 }, senses: { darkvision: 60, pp: 15 }, cr: 3, xp: 700,
        traits: [
            { id: 'spotted-lion-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
            { id: 'spotted-lion-pounce', n: 'Прыжок на добычу', note: 'пробежал к цели не меньше 20 футов и попал: цель спасается Силой Сл 16 или падает ничком (тогда бонусным действием ещё «Разрывание вдогонку»)', prop: { charge: { a: ['spotted-lion-rend'], save: { ab: 'str', dc: 16 }, cond: ['prone'], bonus: 'spotted-lion-rend-again' } } },
        ],
        actions: [
            { id: 'spotted-lion-rend', n: 'Разрывание', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d8 + 6', t: 'pierce' }] },
        ],
        bonus: [
            { id: 'spotted-lion-rend-again', n: 'Разрывание вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d8 + 6', t: 'pierce' }], note: 'только после «Прыжка на добычу», если цель упала' },
        ],
    },
    {
        id: 'titanothere', n: 'Титанотерий', en: 'Titanothere', book: 'bgg', size: 'huge', type: 'beast', align: 'none',
        ac: 16, acNote: 'природный доспех', hp: '13d12 + 52', hpAvg: 136, speed: { walk: 50 },
        ab: { str: 25, dex: 10, con: 19, int: 2, wis: 12, cha: 6 }, senses: { pp: 11 }, cr: 5, xp: 1800,
        traits: [
            { id: 'titanothere-burden', n: 'Вьючное животное', note: 'считается на размер больше, когда считают, сколько он несёт' },
            { id: 'titanothere-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал: ещё 3к8 дробящего урона, а существо спасается Силой Сл 18 или падает ничком', prop: { charge: { a: ['titanothere-stomp'], dmg: [{ d: '3d8', t: 'blunt' }], save: { ab: 'str', dc: 18 }, cond: ['prone'] } } },
        ],
        actions: [
            { id: 'titanothere-stomp', n: 'Топот', cost: 'action', atk: 'melee-weapon', hit: 10, reach: 10, dmg: [{ d: '3d8 + 7', t: 'blunt' }] },
        ],
    },
    {
        id: 'rothe', n: 'Рофе', en: 'Rothé', book: 'coa', size: 'large', type: 'beast', sub: 'cattle', align: 'none',
        ac: 10, hp: '2d10 + 4', hpAvg: 15, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 14, int: 2, wis: 10, cha: 4 }, senses: { darkvision: 30, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'rothe-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона', prop: { charge: { a: ['rothe-gore'], dmg: [{ d: '2d6', t: 'pierce' }] } } },
        ],
        actions: [
            { id: 'rothe-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'young-horizonback-tortoise', n: 'Молодая черепаха-горизонт', en: 'Young Horizonback Tortoise', book: 'crcotn', size: 'huge', type: 'beast', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '8d12 + 16', hpAvg: 68, speed: { walk: 30 },
        ab: { str: 19, dex: 11, con: 15, int: 2, wis: 12, cha: 5 }, senses: { pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'young-horizonback-tortoise-speech', n: 'Без речи', note: 'понимает Гоблинский, но не говорит' },
            { id: 'young-horizonback-tortoise-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
        ],
        actions: [
            { id: 'young-horizonback-tortoise-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '4d6 + 4', t: 'pierce' }], save: { ab: 'str', dc: 14 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 14 или падает ничком' },
        ],
    },
    {
        id: 'giant-fly', n: 'Гигантская муха', en: 'Giant Fly', book: 'dmg', size: 'large', type: 'beast', align: 'none',
        ac: 11, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 30, fly: 60 },
        ab: { str: 14, dex: 13, con: 13, int: 2, wis: 10, cha: 3 }, senses: { darkvision: 60, pp: 10 }, cr: null,
    },
    {
        id: 'bristled-moorbounder', n: 'Щетинистый прыгун', en: 'Bristled Moorbounder', book: 'egw', size: 'large', type: 'beast', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '7d10 + 14', hpAvg: 52, speed: { walk: 70 },
        ab: { str: 18, dex: 14, con: 14, int: 2, wis: 13, cha: 5 }, senses: { darkvision: 60, pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'bristled-moorbounder-bladed-hide', n: 'Шкура из лезвий', note: 'в начале каждого своего хода наносит 2к4 колющего урона каждому, кто его держит' },
            { id: 'bristled-moorbounder-leap', n: 'Прыжок с места', note: 'с разбега и без него прыгает в длину до 40 футов, в высоту до 20' },
        ],
        actions: [
            { id: 'bristled-moorbounder-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'bristled-moorbounder-blades', n: 1 }, { a: 'bristled-moorbounder-claws', n: 1 }] },
            { id: 'bristled-moorbounder-blades', n: 'Лезвия', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 4', t: 'slash' }] },
            { id: 'bristled-moorbounder-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '4d4 + 4', t: 'slash' }] },
            { id: 'bristled-moorbounder-hide-harm', n: 'Шкура из лезвий', cost: 'free', dmg: [{ d: '2d4', t: 'pierce' }], note: 'в начале каждого его хода каждому, кто его держит' },
        ],
    },
    {
        id: 'moorbounder', n: 'Болотный прыгун', en: 'Moorbounder', book: 'egw', size: 'large', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '4d10 + 8', hpAvg: 30, speed: { walk: 70 },
        ab: { str: 18, dex: 14, con: 14, int: 2, wis: 13, cha: 5 }, senses: { darkvision: 60, pp: 11 }, cr: 1, xp: 200,
        traits: [
            { id: 'moorbounder-leap', n: 'Прыжок с места', note: 'с разбега и без него прыгает в длину до 40 футов, в высоту до 20' },
        ],
        actions: [
            { id: 'moorbounder-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '4d4 + 4', t: 'slash' }] },
        ],
    },
    {
        id: 'clawfoot', n: 'Когтелап', en: 'Clawfoot', book: 'erlw', size: 'medium', type: 'beast', align: 'none',
        ac: 13, hp: '3d8 + 6', hpAvg: 19, speed: { walk: 40 },
        ab: { str: 12, dex: 16, con: 14, int: 4, wis: 12, cha: 10 }, skills: { perception: 3, stealth: 5 }, senses: { pp: 13 }, cr: 1, xp: 200,
        traits: [
            { id: 'clawfoot-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
            { id: 'clawfoot-pounce', n: 'Прыжок на добычу', prop: { charge: { a: ['clawfoot-claws'], save: { ab: 'str', dc: 11 }, cond: ['prone'], bonus: 'clawfoot-bite-again' } }, note: 'пробежал к цели не меньше 20 футов и попал; цель спасается Силой Сл 11 или падает ничком (тогда бонусным действием ещё «Укус вдогонку»)' },
        ],
        actions: [
            { id: 'clawfoot-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'clawfoot-bite', n: 1 }, { a: 'clawfoot-claws', n: 1 }] },
            { id: 'clawfoot-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }] },
            { id: 'clawfoot-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'slash' }] },
        ],
        bonus: [
            { id: 'clawfoot-bite-again', n: 'Укус вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }], note: 'только после «Прыжок на добычу», если цель упала' },
        ],
    },
    {
        id: 'fastieth', n: 'Быстроног', en: 'Fastieth', book: 'erlw', size: 'medium', type: 'beast', align: 'none',
        ac: 14, hp: '2d8', hpAvg: 9, speed: { walk: 50 },
        ab: { str: 12, dex: 18, con: 10, int: 4, wis: 11, cha: 4 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'fastieth-quickness', n: 'Проворство', note: 'уклоняться может и бонусным действием, но потом ему нужна перезарядка (5–6 на к6 в начале хода)' },
        ],
        actions: [
            { id: 'fastieth-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'pierce' }] },
        ],
        bonus: [
            { id: 'fastieth-dodge', n: 'Уклонение бонусным действием', cost: 'bonus', recharge: 5, note: 'атаки по нему с помехой до начала его следующего хода' },
        ],
    },
    {
        id: 'giant-canary', n: 'Гигантская канарейка', en: 'Giant Canary', book: 'ftd', size: 'large', type: 'beast', align: 'none',
        ac: 12, hp: '4d10 + 4', hpAvg: 26, speed: { walk: 30, fly: 60 },
        ab: { str: 10, dex: 14, con: 12, int: 2, wis: 10, cha: 6 }, senses: { pp: 10 }, cr: 0.5, xp: 100,
        actions: [
            { id: 'giant-canary-peck', n: 'Клевок', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'fish', n: 'Рыба', en: 'Fish', book: 'gos', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { swim: 40 },
        ab: { str: 2, dex: 16, con: 9, int: 1, wis: 7, cha: 2 }, senses: { darkvision: 60, pp: 8 }, cr: 0, xp: 0,
        traits: [
            { id: 'fish-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
    },
    {
        id: 'giant-coral-snake', n: 'Гигантская коралловая змея', en: 'Giant Coral Snake', book: 'gos', size: 'large', type: 'beast', align: 'none',
        ac: 13, hp: '12d10 + 24', hpAvg: 90, speed: { walk: 30, swim: 30 },
        ab: { str: 12, dex: 16, con: 14, int: 2, wis: 10, cha: 3 }, skills: { perception: 2 }, senses: { blindsight: 10, pp: 12 }, cr: 4, xp: 1100,
        actions: [
            { id: 'giant-coral-snake-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'pierce' }], save: { ab: 'con', dc: 12 }, cond: [{ id: 'stunned' }], note: 'цель спасается Телосложением Сл 12 или ошеломлена до конца своего следующего хода, а потом 10 минут видит то, чего нет: краткое безумие по таблице мастера' },
        ],
    },
    {
        id: 'giant-sea-eel', n: 'Гигантский морской угорь', en: 'Giant Sea Eel', book: 'gos', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '3d10 + 3', hpAvg: 19, speed: { walk: 0, swim: 40 },
        ab: { str: 11, dex: 14, con: 12, int: 7, wis: 10, cha: 7 }, saves: { dex: 4 }, skills: { perception: 2, stealth: 4 }, senses: { darkvision: 60, pp: 12 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'giant-sea-eel-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
        actions: [
            { id: 'giant-sea-eel-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d10 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-white-moray-eel', n: 'Гигантская белая мурена', en: 'Giant White Moray Eel', book: 'gos', size: 'huge', type: 'beast', align: 'none',
        ac: 12, hp: '8d12 + 8', hpAvg: 60, speed: { walk: 0, swim: 40 },
        ab: { str: 19, dex: 14, con: 12, int: 1, wis: 10, cha: 3 }, skills: { perception: 2, stealth: 4 }, senses: { blindsight: 10, pp: 12 }, cr: 2, xp: 450,
        traits: [
            { id: 'giant-white-moray-eel-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
        actions: [
            { id: 'giant-white-moray-eel-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 10, dmg: [{ d: '2d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'chimeric-baboon', n: 'Химерный бабуин', en: 'Chimeric Baboon', book: 'idrotf', size: 'small', type: 'beast', align: 'none',
        ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 30, climb: 30 },
        ab: { str: 8, dex: 14, con: 11, int: 4, wis: 12, cha: 6 }, senses: { pp: 11 }, cr: 0, xp: 10,
        traits: [
            { id: 'chimeric-baboon-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'chimeric-baboon-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 1, reach: 5, dmg: [{ d: '1d4 - 1', t: 'pierce' }, { d: '1d6', t: 'poi' }] },
        ],
    },
    {
        id: 'chimeric-cat', n: 'Химерная кошка', en: 'Chimeric Cat', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 12, hp: '1d4', hpAvg: 2, speed: { walk: 40, climb: 30 },
        ab: { str: 3, dex: 15, con: 10, int: 3, wis: 12, cha: 7 }, skills: { perception: 3, stealth: 4 }, senses: { blindsight: 60, tremorsense: 60, pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'chimeric-cat-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
        ],
        actions: [
            { id: 'chimeric-cat-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 0, reach: 5, dmg: [{ d: '1', t: 'slash' }] },
        ],
    },
    {
        id: 'chimeric-fox', n: 'Химерная лиса', en: 'Chimeric Fox', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4', hpAvg: 2, speed: { walk: 30, burrow: 5 },
        ab: { str: 2, dex: 16, con: 11, int: 3, wis: 12, cha: 6 }, skills: { perception: 3, stealth: 5 }, senses: { darkvision: 60, pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'chimeric-fox-chimeric-creation', n: 'Химера', note: 'мех меняет цвет под окружение: преимущество на Ловкость (Скрытность)', mods: [{ k: 'adv.skill-stealth' }] },
            { id: 'chimeric-fox-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух' },
        ],
        actions: [
            { id: 'chimeric-fox-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'chimeric-hare', n: 'Химерный заяц', en: 'Chimeric Hare', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20, burrow: 5, fly: 30 },
        ab: { str: 1, dex: 17, con: 9, int: 2, wis: 11, cha: 4 }, skills: { perception: 2, stealth: 5 }, senses: { pp: 12 }, cr: 0, xp: 0,
        traits: [
            { id: 'chimeric-hare-escape', n: 'Побег', note: 'бонусным действием бежит, отходит или прячется' },
        ],
        bonus: [
            { id: 'chimeric-hare-escape-act', n: 'Побег', cost: 'bonus', note: 'Рывок, Отход или Засада бонусным действием' },
        ],
    },
    {
        id: 'chimeric-rat', n: 'Химерная крыса', en: 'Chimeric Rat', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 10, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20 },
        ab: { str: 2, dex: 11, con: 9, int: 2, wis: 10, cha: 4 }, senses: { darkvision: 30, pp: 10 }, cr: 0, xp: 10,
        traits: [
            { id: 'chimeric-rat-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
            { id: 'chimeric-rat-chimeric-creation', n: 'Химера', note: 'с жабрами и переливчатой чешуёй: дышит и воздухом, и под водой' },
        ],
        actions: [
            { id: 'chimeric-rat-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 0, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'chimeric-weasel', n: 'Химерная ласка', en: 'Chimeric Weasel', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 30 },
        ab: { str: 3, dex: 16, con: 8, int: 2, wis: 12, cha: 3 }, skills: { perception: 3, stealth: 5 }, senses: { pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'chimeric-weasel-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'chimeric-weasel-chimeric-creation', n: 'Химера', note: 'глаза светятся: яркий свет 20 футов и тусклый ещё 20' },
        ],
        actions: [
            { id: 'chimeric-weasel-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'fox', n: 'Лиса', en: 'Fox', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4', hpAvg: 2, speed: { walk: 30, burrow: 5 },
        ab: { str: 2, dex: 16, con: 11, int: 3, wis: 12, cha: 6 }, skills: { perception: 3, stealth: 5 }, senses: { darkvision: 60, pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'fox-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух' },
        ],
        actions: [
            { id: 'fox-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-walrus', n: 'Гигантский морж', en: 'Giant Walrus', book: 'idrotf', size: 'huge', type: 'beast', align: 'none',
        ac: 9, hp: '9d12 + 27', hpAvg: 85, speed: { walk: 20, swim: 40 },
        ab: { str: 22, dex: 9, con: 16, int: 3, wis: 11, cha: 4 }, senses: { darkvision: 60, pp: 10 }, cr: 4, xp: 1100,
        traits: [
            { id: 'giant-walrus-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 30 минут' },
        ],
        actions: [
            { id: 'giant-walrus-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-walrus-body-flop', n: 1 }, { a: 'giant-walrus-tusks', n: 1 }] },
            { id: 'giant-walrus-body-flop', n: 'Удар тушей', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d8 + 6', t: 'blunt' }] },
            { id: 'giant-walrus-tusks', n: 'Бивни', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '3d6 + 6', t: 'pierce' }] },
        ],
    },
    {
        id: 'hare', n: 'Заяц', en: 'Hare', book: 'idrotf', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20, burrow: 5 },
        ab: { str: 1, dex: 17, con: 9, int: 2, wis: 11, cha: 4 }, skills: { perception: 2, stealth: 5 }, senses: { pp: 12 }, cr: 0, xp: 0,
        traits: [
            { id: 'hare-escape', n: 'Побег', note: 'бонусным действием бежит, отходит или прячется' },
        ],
        bonus: [
            { id: 'hare-escape-act', n: 'Побег', cost: 'bonus', note: 'Рывок, Отход или Засада бонусным действием' },
        ],
    },
    {
        id: 'knucklehead-trout', n: 'Толстолобая форель', en: 'Knucklehead Trout', book: 'idrotf', size: 'small', type: 'beast', align: 'none',
        ac: 12, hp: '2d6', hpAvg: 7, speed: { walk: 0, swim: 30 },
        ab: { str: 14, dex: 14, con: 11, int: 1, wis: 6, cha: 1 }, senses: { darkvision: 60, pp: 8 }, cr: 0, xp: 10,
        traits: [
            { id: 'knucklehead-trout-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
        actions: [
            { id: 'knucklehead-trout-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
            { id: 'knucklehead-trout-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'blunt' }] },
        ],
    },
    {
        id: 'mountain-goat', n: 'Горный козёл', en: 'Mountain Goat', book: 'idrotf', size: 'medium', type: 'beast', align: 'none',
        ac: 11, hp: '2d8 + 4', hpAvg: 13, speed: { walk: 40, climb: 30 },
        ab: { str: 14, dex: 12, con: 14, int: 2, wis: 10, cha: 5 }, senses: { pp: 10 }, cr: 0.125, xp: 25,
        traits: [
            { id: 'mountain-goat-charge', n: 'Натиск', prop: { charge: { a: ['mountain-goat-ram'], dmg: [{ d: '1d6', t: 'blunt' }], save: { ab: 'str', dc: 12 }, cond: ['prone'] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 1к6 дробящего урона; цель спасается Силой Сл 12 или падает ничком' },
            { id: 'mountain-goat-sure', n: 'Устойчивый', mods: [{ k: 'adv.save-str', if: 'vs:prone' }, { k: 'adv.save-dex', if: 'vs:prone' }], note: 'преимущество на спасбросок Силы и Ловкости против падения ничком' },
        ],
        actions: [
            { id: 'mountain-goat-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }] },
        ],
    },
    {
        id: 'reindeer', n: 'Северный олень', en: 'Reindeer', book: 'idrotf', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 50 },
        ab: { str: 16, dex: 10, con: 12, int: 2, wis: 10, cha: 6 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'reindeer-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 дробящего урона, а существо спасается Силой Сл 13 или падает ничком', prop: { charge: { a: ['reindeer-ram'], dmg: [{ d: '2d6', t: 'blunt' }], save: { ab: 'str', dc: 13 }, cond: ['prone'] } } },
        ],
        actions: [
            { id: 'reindeer-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'blunt' }] },
            { id: 'reindeer-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'blunt' }], note: 'только по лежащей цели' },
        ],
    },
    {
        id: 'seal', n: 'Тюлень', en: 'Seal', book: 'idrotf', size: 'medium', type: 'beast', align: 'none',
        ac: 11, hp: '2d8', hpAvg: 9, speed: { walk: 20, swim: 40 },
        ab: { str: 10, dex: 12, con: 11, int: 3, wis: 12, cha: 5 }, senses: { darkvision: 60, pp: 11 }, cr: 0, xp: 10,
        traits: [
            { id: 'seal-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 15 минут' },
            { id: 'seal-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
        ],
        actions: [
            { id: 'seal-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 2, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'sperm-whale', n: 'Кашалот', en: 'Sperm Whale', book: 'idrotf', size: 'gargantuan', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '14d20 + 42', hpAvg: 189, speed: { walk: 0, swim: 60 },
        ab: { str: 26, dex: 8, con: 17, int: 3, wis: 12, cha: 5 }, senses: { blindsight: 120, pp: 11 }, cr: 8, xp: 3900,
        traits: [
            { id: 'sperm-whale-echo', n: 'Эхолокация', note: 'оглохнув, теряет слепое зрение' },
            { id: 'sperm-whale-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 90 минут' },
            { id: 'sperm-whale-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух' },
        ],
        actions: [
            { id: 'sperm-whale-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'sperm-whale-bite', n: 1 }, { a: 'sperm-whale-tail', n: 1 }] },
            { id: 'sperm-whale-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 11, reach: 5, dmg: [{ d: '3d8 + 8', t: 'pierce' }], save: { ab: 'dex', dc: 14 }, note: 'цель Большая или меньше спасается Ловкостью Сл 14 или проглочена: внутри она полностью укрыта от всего снаружи и получает 1к6 кислоты в начале каждого хода кита. Получил изнутри 30 урона за один ход: спасбросок Телосложения Сл 16, провал — все проглоченные выходят и падают ничком в 10 футах' },
            { id: 'sperm-whale-acid', n: 'Кислота внутри', cost: 'free', dmg: [{ d: '1d6', t: 'acid' }], note: 'в начале каждого хода кита каждому, кого он проглотил' },
            { id: 'sperm-whale-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 11, reach: 15, dmg: [{ d: '3d6 + 8', t: 'blunt' }], note: 'по предмету — 6к6 + 16' },
        ],
    },
    {
        id: 'walrus', n: 'Морж', en: 'Walrus', book: 'idrotf', size: 'large', type: 'beast', align: 'none',
        ac: 9, hp: '3d10 + 6', hpAvg: 22, speed: { walk: 20, swim: 40 },
        ab: { str: 15, dex: 9, con: 14, int: 3, wis: 11, cha: 4 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'walrus-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 10 минут' },
        ],
        actions: [
            { id: 'walrus-tusks', n: 'Бивни', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'two-headed-crocodile', n: 'Двухголовый крокодил', en: 'Two-Headed Crocodile', book: 'imr', size: 'large', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '3d10 + 3', hpAvg: 19, speed: { walk: 20, swim: 30 },
        ab: { str: 15, dex: 10, con: 13, int: 2, wis: 10, cha: 5 }, skills: { perception: 2, stealth: 2 }, senses: { pp: 12 }, cr: 1, xp: 200,
        traits: [
            { id: 'two-headed-crocodile-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 15 минут' },
            { id: 'two-headed-crocodile-two-heads', n: 'Две головы', note: 'преимущество на Мудрость (Восприятие) и на спасброски от ослепления, очарования, глухоты, испуга, ошеломления и потери сознания', mods: [{ k: 'adv.skill-perception' }] },
            { id: 'two-headed-crocodile-wakeful', n: 'Бодрствование', note: 'пока одна голова спит, другая настороже' },
        ],
        actions: [
            { id: 'two-headed-crocodile-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'two-headed-crocodile-bite', n: 2 }] },
            { id: 'two-headed-crocodile-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 12) и опутана, пока схвачена; эта голова другую цель не кусает, пока держит эту' },
        ],
    },
    {
        id: 'koi-prawn', n: 'Креветка-кои', en: 'Koi Prawn', book: 'jttrc', size: 'large', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '3d10', hpAvg: 16, speed: { walk: 0, swim: 40 },
        ab: { str: 12, dex: 15, con: 11, int: 2, wis: 12, cha: 5 }, senses: { pp: 11 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'koi-prawn-charge', n: 'Натиск', prop: { charge: { a: ['koi-prawn-ram'], dmg: [{ d: '2d6', t: 'blunt' }], save: { ab: 'str', dc: 11 }, cond: ['prone'] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 дробящего урона; цель спасается Силой Сл 11 или падает ничком' },
            { id: 'koi-prawn-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
        actions: [
            { id: 'koi-prawn-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'blunt' }] },
        ],
    },
    {
        id: 'rooster', n: 'Петух', en: 'Rooster', book: 'jttrc', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10 },
        ab: { str: 5, dex: 16, con: 8, int: 2, wis: 14, cha: 6 }, skills: { perception: 4 }, senses: { pp: 14 }, cr: 0, xp: 10,
        traits: [
            { id: 'rooster-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [
            { id: 'rooster-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'slash' }] },
        ],
    },
    {
        id: 'deep-spider', n: 'Глубинный паук', en: 'Deep Spider', book: 'mabjov', size: 'huge', type: 'beast', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '10d12 + 30', hpAvg: 95, speed: { walk: 30, climb: 30 },
        ab: { str: 20, dex: 14, con: 16, int: 6, wis: 12, cha: 4 }, skills: { stealth: 8 }, senses: { tremorsense: 60, pp: 11 }, cr: 7, xp: 2900,
        traits: [
            { id: 'deep-spider-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'deep-spider-web-sense', n: 'Чувство паутины', note: 'касаясь паутины, знает, где каждое существо на ней' },
            { id: 'deep-spider-web-walker', n: 'Хождение по паутине', note: 'паутина его не держит' },
        ],
        actions: [
            { id: 'deep-spider-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'deep-spider-bite', n: 1 }, { a: 'deep-spider-foreleg', n: 2 }] },
            { id: 'deep-spider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d8 + 5', t: 'pierce' }, { d: '4d8', t: 'poi', apart: true }], save: { ab: 'con', dc: 14, half: true }, note: 'и спасбросок Телосложения Сл 14: 4к8 яда, успех — половина; если яд опустил до 0 хитов, цель стабильна, но отравлена на час и парализована, пока отравлена' },
            { id: 'deep-spider-foreleg', n: 'Передняя лапа', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '4d6 + 5', t: 'slash' }] },
        ],
    },
    {
        id: 'sword-spider', n: 'Паук-мечник', en: 'Sword Spider', book: 'mabjov', size: 'large', type: 'beast', align: 'none',
        ac: 16, acNote: 'природный доспех', hp: '6d10 + 12', hpAvg: 45, speed: { walk: 30, climb: 30 },
        ab: { str: 16, dex: 16, con: 14, int: 6, wis: 12, cha: 4 }, skills: { stealth: 7 }, senses: { tremorsense: 60, pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'sword-spider-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'sword-spider-web-sense', n: 'Чувство паутины', note: 'касаясь паутины, знает, где каждое существо на ней' },
            { id: 'sword-spider-web-walker', n: 'Хождение по паутине', note: 'паутина его не держит' },
        ],
        actions: [
            { id: 'sword-spider-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'sword-spider-bite', n: 1 }, { a: 'sword-spider-foreleg', n: 2 }] },
            { id: 'sword-spider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d8', t: 'poi', apart: true }], save: { ab: 'con', dc: 12, half: true }, note: 'и спасбросок Телосложения Сл 12: 2к8 яда, успех — половина; если яд опустил до 0 хитов, цель стабильна, но отравлена на час и парализована, пока отравлена' },
            { id: 'sword-spider-foreleg', n: 'Передняя лапа', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'slash' }] },
        ],
    },
    {
        id: 'spiderfrog', n: 'Паукожаба', en: 'Spiderfrog', book: 'mgelft', size: 'small', type: 'beast', align: 'any',
        ac: 13, hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30, climb: 30 },
        ab: { str: 10, dex: 16, con: 14, int: 3, wis: 12, cha: 4 }, skills: { perception: 3, stealth: 7 }, senses: { blindsight: 10, darkvision: 60, pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'spiderfrog-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'spiderfrog-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'spiderfrog-leap', n: 'Прыжок с места', note: 'с разбега и без него прыгает в длину до 20 футов, в высоту до 10' },
        ],
        actions: [
            { id: 'spiderfrog-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 2, reach: 5, dmg: [{ d: '1d6 + 1', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 11) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
        ],
    },
    {
        id: 'dire-elephant-seal', n: 'Лютый морской слон', en: 'Dire Elephant Seal', book: 'mismv2', size: 'huge', type: 'beast', align: 'none',
        ac: 16, hp: '13d12 + 52', hpAvg: 136, speed: { walk: 30, swim: 60 },
        ab: { str: 22, dex: 11, con: 19, int: 2, wis: 12, cha: 8 }, senses: { pp: 11 }, cr: 6, xp: 2300,
        traits: [
            { id: 'dire-elephant-seal-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 1 час' },
            { id: 'dire-elephant-seal-stench', n: 'Зловоние', note: 'кто начинает ход в 5 футах от него (не тюлень), спасается Телосложением Сл 15 или отравлен до начала своего следующего хода; успех — час не чувствует вони лютых морских слонов' },
        ],
        actions: [
            { id: 'dire-elephant-seal-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'dire-elephant-seal-slam', n: 2 }] },
            { id: 'dire-elephant-seal-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 5, dmg: [{ d: '2d10 + 6', t: 'blunt' }] },
            { id: 'dire-elephant-seal-roar', n: 'Рёв', cost: 'action', recharge: 5, cond: [{ id: 'deafened' }], area: { shape: 'emanation', size: 30 }, save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '3d12 + 4', t: 'snd' }], note: 'каждый в 30 футах спасается Телосложением Сл 15: провал — 3к12 + 4 звука и глухота до начала следующего хода слона, успех — половина урона' },
        ],
    },
    {
        id: 'giant-ape', n: 'Гигантская обезьяна', en: 'Giant Ape', book: 'mm', srd: true, size: 'huge', type: 'beast', align: 'none',
        ac: 12, hp: '15d12 + 60', hpAvg: 157, speed: { walk: 40, climb: 40 },
        ab: { str: 23, dex: 14, con: 18, int: 7, wis: 12, cha: 7 }, skills: { athletics: 9, perception: 4 }, senses: { pp: 14 }, cr: 7, xp: 2900,
        actions: [
            { id: 'giant-ape-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-ape-fist', n: 2 }] },
            { id: 'giant-ape-fist', n: 'Кулак', cost: 'action', atk: 'melee-weapon', hit: 9, reach: 10, dmg: [{ d: '3d10 + 6', t: 'blunt' }] },
            { id: 'giant-ape-rock', n: 'Камень', cost: 'action', atk: 'ranged-weapon', hit: 9, range: 50, dmg: [{ d: '7d6 + 6', t: 'blunt' }], note: 'дальность 50/100 футов' },
        ],
    },
    {
        id: 'tyrannosaurus-rex', n: 'Тираннозавр', en: 'Tyrannosaurus Rex', book: 'mm', srd: true, size: 'huge', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '13d12 + 52', hpAvg: 136, speed: { walk: 50 },
        ab: { str: 25, dex: 10, con: 19, int: 2, wis: 12, cha: 9 }, skills: { perception: 4 }, senses: { pp: 14 }, cr: 8, xp: 3900,
        actions: [
            { id: 'tyrannosaurus-rex-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'tyrannosaurus-rex-bite', n: 1 }, { a: 'tyrannosaurus-rex-tail', n: 1 }] },
            { id: 'tyrannosaurus-rex-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 10, reach: 10, dmg: [{ d: '4d12 + 7', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель (Средняя или меньше) схвачена (вырваться: Сл 17) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
            { id: 'tyrannosaurus-rex-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 10, reach: 10, dmg: [{ d: '3d8 + 7', t: 'blunt' }] },
        ],
    },
    {
        id: 'cave-badger', n: 'Пещерный барсук', en: 'Cave Badger', book: 'oota', size: 'medium', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30, burrow: 15 },
        ab: { str: 13, dex: 10, con: 15, int: 2, wis: 12, cha: 5 }, senses: { darkvision: 30, tremorsense: 60, pp: 11 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'cave-badger-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
            { id: 'cave-badger-tunneler', n: 'Землекоп', note: 'роя землю, оставляет за собой ход' },
        ],
        actions: [
            { id: 'cave-badger-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'cave-badger-bite', n: 1 }, { a: 'cave-badger-claws', n: 1 }] },
            { id: 'cave-badger-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'pierce' }] },
            { id: 'cave-badger-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '2d4 + 1', t: 'slash' }] },
        ],
    },
    {
        id: 'female-steeder', n: 'Паук-скакун, самка', en: 'Female Steeder', book: 'oota', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '4d10 + 8', hpAvg: 30, speed: { walk: 30, climb: 30 },
        ab: { str: 15, dex: 16, con: 14, int: 2, wis: 10, cha: 3 }, skills: { stealth: 7 }, senses: { darkvision: 120, pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'female-steeder-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'female-steeder-leap', n: 'Прыжок', note: 'потратив всё движение хода, прыгает до 90 футов в длину или высоту, если его скорость не меньше 30 футов' },
        ],
        actions: [
            { id: 'female-steeder-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d8', t: 'acid', apart: true }], save: { ab: 'con', dc: 12, half: true }, note: 'и спасбросок Телосложения Сл 12: 2к8 кислоты, успех — половина' },
            { id: 'female-steeder-sticky-leg', n: 'Липкая лапа', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, cond: [{ id: 'grappled' }], note: 'цель Средняя или меньше: прилипла к лапе и схвачена (вырваться: Сл 12); снова, когда никого не держит' },
        ],
    },
    {
        id: 'male-steeder', n: 'Паук-скакун, самец', en: 'Male Steeder', book: 'oota', size: 'medium', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30, climb: 30 },
        ab: { str: 15, dex: 12, con: 14, int: 2, wis: 10, cha: 3 }, skills: { stealth: 5 }, senses: { darkvision: 120, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'male-steeder-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'male-steeder-leap', n: 'Прыжок', note: 'потратив всё движение хода, прыгает до 60 футов в длину или высоту, если его скорость не меньше 30 футов' },
        ],
        actions: [
            { id: 'male-steeder-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'pierce' }, { d: '1d8', t: 'acid', apart: true }], save: { ab: 'con', dc: 12, half: true }, note: 'и спасбросок Телосложения Сл 12: 1к8 кислоты, успех — половина' },
            { id: 'male-steeder-sticky-leg', n: 'Липкая лапа', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, cond: [{ id: 'grappled' }], note: 'цель Маленькая или Крошечная: прилипла к лапе и схвачена (вырваться: Сл 12); снова, когда никого не держит' },
        ],
    },
    {
        id: 'fiendish-giant-spider', n: 'Демонический паук-гигант', en: 'Fiendish Giant Spider', book: 'oota', size: 'medium', type: 'beast', align: 'none',
        ac: 13, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40, climb: 40 },
        ab: { str: 12, dex: 16, con: 13, int: 3, wis: 12, cha: 4 }, skills: { perception: 3, stealth: 7 }, res: ['cold', 'fire', 'elec'], imm: ['poi'], cimm: ['poisoned'], senses: { blindsight: 10, darkvision: 60, pp: 13 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'fiendish-giant-spider-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'fiendish-giant-spider-web-sense', n: 'Чувство паутины', note: 'касаясь паутины, знает, где каждое существо на ней' },
            { id: 'fiendish-giant-spider-web-walker', n: 'Хождение по паутине', note: 'паутина его не держит' },
        ],
        actions: [
            { id: 'fiendish-giant-spider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'pierce' }, { d: '2d6', t: 'poi', apart: true }], save: { ab: 'con', dc: 11, half: true }, note: 'и спасбросок Телосложения Сл 11: 2к6 яда, успех — половина; если яд опустил до 0 хитов, цель стабильна, но отравлена на час и парализована, пока отравлена' },
        ],
    },
    {
        id: 'giant-riding-lizard', n: 'Верховая ящерица-гигант', en: 'Giant Riding Lizard', book: 'oota', size: 'large', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '3d10 + 3', hpAvg: 19, speed: { walk: 30, climb: 30 },
        ab: { str: 15, dex: 12, con: 13, int: 2, wis: 10, cha: 5 }, senses: { darkvision: 30, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'giant-riding-lizard-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
        ],
        actions: [
            { id: 'giant-riding-lizard-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-rocktopus', n: 'Скальный осьминог', en: 'Giant Rocktopus', book: 'oota', size: 'large', type: 'beast', align: 'none',
        ac: 11, hp: '8d10 + 8', hpAvg: 52, speed: { walk: 20, climb: 10 },
        ab: { str: 17, dex: 13, con: 13, int: 4, wis: 10, cha: 4 }, skills: { perception: 4, stealth: 5 }, senses: { darkvision: 60, pp: 14 }, cr: 1, xp: 200,
        traits: [
            { id: 'giant-rocktopus-camouflage', n: 'Маскировка', note: 'преимущество на Ловкость (Скрытность)', mods: [{ k: 'adv.skill-stealth' }] },
        ],
        actions: [
            { id: 'giant-rocktopus-tentacles', n: 'Щупальца', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 15, dmg: [{ d: '2d6 + 3', t: 'blunt' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 16) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
            { id: 'giant-rocktopus-ink-cloud', n: 'Чернильное облако', cost: 'action', area: { shape: 'sphere', size: 20 }, use: { n: 1, on: ['short', 'long'] }, note: 'только под водой: вокруг в 20 футах ничего не видно минуту, течение рассеивает; после этого может бежать бонусным действием («Рывок в чернилах»)' },
        ],
        bonus: [
            { id: 'giant-rocktopus-ink-dash', n: 'Рывок в чернилах', cost: 'bonus', note: 'только в тот же ход, что и «Чернильное облако»' },
        ],
    },
    {
        id: 'sled-dog', n: 'Ездовая собака', en: 'Sled Dog', book: 'rot', size: 'medium', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40 },
        ab: { str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6 }, skills: { perception: 3, stealth: 4 }, senses: { pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'sled-dog-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'sled-dog-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'sled-dog-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'pierce' }], save: { ab: 'str', dc: 11 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 11 или падает ничком' },
        ],
    },
    {
        id: 'relic-sloth', n: 'Древний ленивец', en: 'Relic Sloth', book: 'scc', size: 'huge', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '8d12 + 24', hpAvg: 76, speed: { walk: 20, climb: 20 },
        ab: { str: 20, dex: 9, con: 17, int: 2, wis: 12, cha: 8 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 2, xp: 450,
        actions: [
            { id: 'relic-sloth-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '2d8 + 5', t: 'slash' }], cond: [{ id: 'grappled' }], note: 'цель схвачена (вырваться: Сл 15); держит не больше двоих сразу' },
        ],
        reactions: [
            { id: 'relic-sloth-slow-but-sturdy', n: 'Медленный, но крепкий', cost: 'reaction', note: 'когда что-то сдвинуло бы его с места или сбило с ног, остаётся стоять, где стоял', when: 'pushed' },
        ],
    },
    {
        id: 'giant-raven', n: 'Гигантский ворон', en: 'Giant Raven', book: 'skt', size: 'large', type: 'beast', align: 'ne',
        ac: 10, hp: '3d10 + 6', hpAvg: 22, speed: { walk: 10, fly: 60 },
        ab: { str: 15, dex: 10, con: 15, int: 6, wis: 12, cha: 7 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 1, xp: 200,
        traits: [
            { id: 'giant-raven-speech', n: 'Без речи', note: 'понимает Общий, но не говорит' },
            { id: 'giant-raven-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение или нюх' },
            { id: 'giant-raven-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'giant-raven-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-raven-beak', n: 1 }, { a: 'giant-raven-talons', n: 1 }] },
            { id: 'giant-raven-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'pierce' }] },
            { id: 'giant-raven-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'slash' }] },
        ],
    },
    {
        id: 'hulking-crab', n: 'Громадный краб', en: 'Hulking Crab', book: 'skt', size: 'huge', type: 'beast', align: 'none',
        ac: 17, acNote: 'природный доспех', hp: '8d12 + 24', hpAvg: 76, speed: { walk: 20, swim: 30 },
        ab: { str: 19, dex: 8, con: 16, int: 3, wis: 11, cha: 3 }, skills: { stealth: 2 }, senses: { blindsight: 30, pp: 10 }, cr: 5, xp: 1800,
        traits: [
            { id: 'hulking-crab-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'hulking-crab-shell-camouflage', n: 'Маскировка панциря', note: 'пока не двигается и втянул глаза и клешни, похож на скалу или кучу мусора; распознать в 30 футах — Интеллект (Природа) Сл 15' },
        ],
        actions: [
            { id: 'hulking-crab-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'hulking-crab-claw', n: 2 }] },
            { id: 'hulking-crab-claw', n: 'Клешня', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '3d10 + 4', t: 'blunt' }], cond: [{ id: 'grappled' }], note: 'цель схвачена (вырваться: Сл 15); клешней две, каждая держит одну цель' },
        ],
    },
    {
        id: 'ice-spider', n: 'Ледяной паук', en: 'Ice Spider', book: 'skt', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '4d10 + 4', hpAvg: 26, speed: { walk: 30, climb: 30 },
        ab: { str: 14, dex: 16, con: 12, int: 2, wis: 11, cha: 4 }, skills: { stealth: 7 }, res: ['cold'], senses: { blindsight: 10, darkvision: 60, pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'ice-spider-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'ice-spider-web-sense', n: 'Чувство паутины', note: 'касаясь паутины, знает, где каждое существо на ней' },
            { id: 'ice-spider-web-walker', n: 'Хождение по паутине', note: 'паутина его не держит' },
        ],
        actions: [
            { id: 'ice-spider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d8', t: 'poi', apart: true }], save: { ab: 'con', dc: 11, half: true }, note: 'и спасбросок Телосложения Сл 11: 2к8 яда, успех — половина; если яд опустил до 0 хитов, цель стабильна, но отравлена на час и парализована, пока отравлена' },
            { id: 'ice-spider-icy-web', n: 'Ледяная паутина', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 30, recharge: 5, cond: [{ id: 'restrained' }], note: 'дальность 30/60 футов; попал — цель опутана и получает 1 холодом в начале каждого своего хода; вырваться действием: Сила Сл 12; паутину можно разрубить (КД 10, 5 хитов, боится огня)' },
        ],
    },
    {
        id: 'pig', n: 'Свинья', en: 'Pig', book: 'skt', size: 'medium', type: 'beast', align: 'none',
        ac: 11, acNote: 'природный доспех', hp: '1d8 + 1', hpAvg: 5, speed: { walk: 30 },
        ab: { str: 13, dex: 11, con: 12, int: 2, wis: 9, cha: 5 }, senses: { pp: 9 }, cr: 0, xp: 0,
    },
    {
        id: 'sheep', n: 'Овца', en: 'Sheep', book: 'skt', size: 'small', type: 'beast', align: 'none',
        ac: 10, hp: '1d6', hpAvg: 3, speed: { walk: 30 },
        ab: { str: 12, dex: 10, con: 11, int: 2, wis: 10, cha: 5 }, senses: { pp: 10 }, cr: 0, xp: 0,
        traits: [
            { id: 'sheep-sure', n: 'Устойчивый', mods: [{ k: 'adv.save-str', if: 'vs:prone' }, { k: 'adv.save-dex', if: 'vs:prone' }], note: 'преимущество на спасбросок Силы и Ловкости против падения ничком' },
        ],
    },
    {
        id: 'yak', n: 'Як', en: 'Yak', book: 'skt', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 50 },
        ab: { str: 16, dex: 10, con: 12, int: 2, wis: 10, cha: 6 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'yak-charge', n: 'Натиск', note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 дробящего урона, а существо спасается Силой Сл 13 или падает ничком', prop: { charge: { a: ['yak-ram'], dmg: [{ d: '2d6', t: 'blunt' }], save: { ab: 'str', dc: 13 }, cond: ['prone'] } } },
        ],
        actions: [
            { id: 'yak-ram', n: 'Таран', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'blunt' }] },
            { id: 'yak-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'blunt' }], note: 'только по лежащей цели' },
        ],
    },
    {
        id: 'amphisbaena', n: 'Амфисбена', en: 'Amphisbaena', book: 'tftyp', size: 'huge', type: 'beast', align: 'none',
        ac: 12, hp: '8d12 + 8', hpAvg: 60, speed: { walk: 30, swim: 30 },
        ab: { str: 19, dex: 14, con: 12, int: 1, wis: 10, cha: 3 }, skills: { perception: 2 }, senses: { blindsight: 10, pp: 12 }, cr: 3, xp: 700,
        actions: [
            { id: 'amphisbaena-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'amphisbaena-bite', n: 1 }, { a: 'amphisbaena-constrict', n: 1 }], note: 'сжатие из двух атак только одно' },
            { id: 'amphisbaena-multi-2', n: 'Мультиатака', cost: 'action', multi: [{ a: 'amphisbaena-bite', n: 2 }] },
            { id: 'amphisbaena-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 10, dmg: [{ d: '2d6 + 4', t: 'pierce' }] },
            { id: 'amphisbaena-constrict', n: 'Сжатие', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 16) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
        ],
    },
    {
        id: 'elder-giant-lizard', n: 'Старая ящерица-гигант', en: 'Elder Giant Lizard', book: 'tftyp', size: 'huge', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '9d12 + 27', hpAvg: 85, speed: { walk: 30, climb: 30 },
        ab: { str: 21, dex: 9, con: 17, int: 2, wis: 10, cha: 7 }, skills: { stealth: 5 }, senses: { darkvision: 60, pp: 10 }, cr: 5, xp: 1800,
        traits: [
            { id: 'elder-giant-lizard-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 30 минут' },
        ],
        actions: [
            { id: 'elder-giant-lizard-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'elder-giant-lizard-bite', n: 1 }, { a: 'elder-giant-lizard-tail', n: 1 }] },
            { id: 'elder-giant-lizard-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '3d10 + 5', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 16) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
            { id: 'elder-giant-lizard-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d8 + 5', t: 'blunt' }], save: { ab: 'str', dc: 16 }, cond: [{ id: 'prone' }], note: 'не по той цели, которую держит; цель спасается Силой Сл 16 или падает ничком' },
        ],
    },
    {
        id: 'giant-crayfish', n: 'Гигантский рак', en: 'Giant Crayfish', book: 'tftyp', size: 'large', type: 'beast', align: 'none',
        ac: 15, acNote: 'природный доспех', hp: '7d10 + 7', hpAvg: 45, speed: { walk: 30, swim: 30 },
        ab: { str: 15, dex: 13, con: 13, int: 1, wis: 9, cha: 3 }, skills: { stealth: 3 }, senses: { blindsight: 30, pp: 9 }, cr: 2, xp: 450,
        traits: [
            { id: 'giant-crayfish-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
        ],
        actions: [
            { id: 'giant-crayfish-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-crayfish-claw', n: 2 }] },
            { id: 'giant-crayfish-claw', n: 'Клешня', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'blunt' }], cond: [{ id: 'grappled' }], note: 'цель схвачена (вырваться: Сл 12); клешней две, каждая держит одну цель' },
        ],
    },
    {
        id: 'giant-lightning-eel', n: 'Гигантский электроугорь', en: 'Giant Lightning Eel', book: 'tftyp', size: 'large', type: 'beast', align: 'none',
        ac: 13, hp: '5d10 + 15', hpAvg: 42, speed: { walk: 5, swim: 30 },
        ab: { str: 11, dex: 17, con: 16, int: 2, wis: 12, cha: 3 }, res: ['elec'], senses: { blindsight: 60, pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'giant-lightning-eel-water', n: 'Подводное дыхание', note: 'дышит только под водой' },
        ],
        actions: [
            { id: 'giant-lightning-eel-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-lightning-eel-bite', n: 2 }] },
            { id: 'giant-lightning-eel-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'pierce' }, { d: '1d8', t: 'elec' }] },
            { id: 'giant-lightning-eel-lightning-jolt', n: 'Разряд', cost: 'action', recharge: 5, save: { ab: 'con', dc: 12, half: true }, dmg: [{ d: '3d8', t: 'elec' }], cond: [{ id: 'stunned' }], area: { shape: 'emanation', size: 15 }, note: 'вне воды — одно существо, которого касается, в 5 футах; в воде — каждый в 15 футах. Спасбросок Телосложения Сл 12: провал — 3к8 электричеством и ошеломление до конца следующего хода угря, успех — половина урона' },
        ],
    },
    {
        id: 'giant-subterranean-lizard', n: 'Подземная ящерица-гигант', en: 'Giant Subterranean Lizard', book: 'tftyp', size: 'huge', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '7d12 + 21', hpAvg: 66, speed: { walk: 30, swim: 50 },
        ab: { str: 21, dex: 9, con: 17, int: 2, wis: 10, cha: 7 }, skills: { stealth: 3 }, senses: { pp: 10 }, cr: 4, xp: 1100,
        actions: [
            { id: 'giant-subterranean-lizard-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-subterranean-lizard-bite', n: 1 }, { a: 'giant-subterranean-lizard-tail', n: 1 }], note: 'одну атаку может заменить проглатыванием' },
            { id: 'giant-subterranean-lizard-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d10 + 5', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 15) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
            { id: 'giant-subterranean-lizard-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 10, dmg: [{ d: '2d6 + 5', t: 'blunt' }], save: { ab: 'str', dc: 15 }, cond: [{ id: 'prone' }], note: 'не по той цели, которую держит; цель спасается Силой Сл 15 или падает ничком' },
            { id: 'giant-subterranean-lizard-swallow', n: 'Проглатывание', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d10 + 5', t: 'pierce' }], cond: [{ id: 'blinded' }, { id: 'restrained' }], note: 'только по Средней или меньшей цели, которую держит: проглочена, захват кончается; внутри ослеплена и опутана, укрыта от всего снаружи и получает 3к6 кислоты в начале каждого хода ящерицы; проглотить может одну' },
            { id: 'giant-subterranean-lizard-acid', n: 'Кислота внутри', cost: 'free', dmg: [{ d: '3d6', t: 'acid' }], note: 'в начале каждого хода ящерицы тому, кого она проглотила' },
        ],
    },
    {
        id: 'huge-polar-bear', n: 'Огромный белый медведь', en: 'Huge Polar Bear', book: 'tftyp', size: 'huge', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '65', speed: { walk: 40, swim: 30 },
        ab: { str: 20, dex: 10, con: 16, int: 2, wis: 13, cha: 7 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 2, xp: 450,
        traits: [
            { id: 'huge-polar-bear-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
        ],
        actions: [
            { id: 'huge-polar-bear-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'huge-polar-bear-bite', n: 1 }, { a: 'huge-polar-bear-claws', n: 1 }] },
            { id: 'huge-polar-bear-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d8 + 5', t: 'pierce' }] },
            { id: 'huge-polar-bear-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d6 + 5', t: 'slash' }] },
        ],
    },
    {
        id: 'snow-leopard', n: 'Снежный барс', en: 'Snow Leopard', book: 'tftyp', size: 'large', type: 'beast', align: 'none',
        ac: 12, hp: '5d10 + 10', hpAvg: 37, speed: { walk: 40 },
        ab: { str: 17, dex: 15, con: 14, int: 3, wis: 12, cha: 8 }, skills: { perception: 3, stealth: 6 }, senses: { darkvision: 60, pp: 13 }, cr: 1, xp: 200,
        traits: [
            { id: 'snow-leopard-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
            { id: 'snow-leopard-pounce', n: 'Прыжок на добычу', prop: { charge: { a: ['snow-leopard-claw'], save: { ab: 'str', dc: 13 }, cond: ['prone'], bonus: 'snow-leopard-bite-again' } }, note: 'пробежал к цели не меньше 20 футов и попал; цель спасается Силой Сл 13 или падает ничком (тогда бонусным действием ещё «Укус вдогонку»)' },
        ],
        actions: [
            { id: 'snow-leopard-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d10 + 3', t: 'pierce' }] },
            { id: 'snow-leopard-claw', n: 'Коготь', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'slash' }] },
        ],
        bonus: [
            { id: 'snow-leopard-bite-again', n: 'Укус вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d10 + 3', t: 'pierce' }], note: 'только после «Прыжок на добычу», если цель упала' },
        ],
    },
    {
        id: 'young-winter-wolf', n: 'Молодой зимний волк', en: 'Young Winter Wolf', book: 'tftyp', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '5d10 + 10', hpAvg: 37, speed: { walk: 50 },
        ab: { str: 17, dex: 15, con: 15, int: 3, wis: 12, cha: 7 }, skills: { perception: 3, stealth: 4 }, senses: { pp: 13 }, cr: 1, xp: 200,
        traits: [
            { id: 'young-winter-wolf-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'young-winter-wolf-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'young-winter-wolf-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'pierce' }], save: { ab: 'str', dc: 13 }, cond: [{ id: 'prone' }], note: 'цель спасается Силой Сл 13 или падает ничком' },
        ],
    },
    {
        id: 'almiraj', n: 'Аль-мирадж', en: 'Almiraj', book: 'toa', size: 'small', type: 'beast', align: 'none',
        ac: 13, hp: '1d6', hpAvg: 3, speed: { walk: 50 },
        ab: { str: 2, dex: 16, con: 10, int: 2, wis: 14, cha: 10 }, skills: { perception: 4, stealth: 5 }, senses: { darkvision: 30, pp: 14 }, cr: 0, xp: 10,
        traits: [
            { id: 'almiraj-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|sight|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух, зрение или нюх' },
            { id: 'almiraj-familiar', n: 'Фамильяр', note: 'с разрешения мастера может прийти на «Поиск фамильяра»' },
        ],
        actions: [
            { id: 'almiraj-horn', n: 'Рог', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'pierce' }] },
        ],
    },
    {
        id: 'flying-monkey', n: 'Летающая обезьяна', en: 'Flying Monkey', book: 'toa', size: 'small', type: 'beast', align: 'none',
        ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 30, climb: 20, fly: 30 },
        ab: { str: 8, dex: 14, con: 11, int: 5, wis: 12, cha: 6 }, senses: { pp: 11 }, cr: 0, xp: 10,
        traits: [
            { id: 'flying-monkey-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
            { id: 'flying-monkey-familiar', n: 'Фамильяр', note: 'с разрешения мастера может прийти на «Поиск фамильяра»' },
        ],
        actions: [
            { id: 'flying-monkey-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 1, reach: 5, dmg: [{ d: '1d4 - 1', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-snapping-turtle', n: 'Каймановая черепаха', en: 'Giant Snapping Turtle', book: 'toa', size: 'large', type: 'beast', align: 'none',
        ac: 17, acNote: 'природный доспех', hp: '10d10 + 20', hpAvg: 75, speed: { walk: 30, swim: 40 },
        ab: { str: 19, dex: 10, con: 14, int: 2, wis: 12, cha: 5 }, senses: { darkvision: 60, pp: 11 }, cr: 3, xp: 700,
        traits: [
            { id: 'giant-snapping-turtle-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и под водой' },
            { id: 'giant-snapping-turtle-stable', n: 'Тяжело опрокинуть', note: 'когда что-то сбивает её с ног, спасается Телосложением Сл 10 и остаётся стоять; упала — лежит на спине: чтобы встать, нужна проверка Ловкости Сл 10 и всё движение хода' },
        ],
        actions: [
            { id: 'giant-snapping-turtle-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '4d6 + 4', t: 'slash' }] },
        ],
    },
    {
        id: 'jaculi', n: 'Якули', en: 'Jaculi', book: 'toa', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '3d10', hpAvg: 16, speed: { walk: 30, climb: 20 },
        ab: { str: 15, dex: 14, con: 11, int: 2, wis: 8, cha: 3 }, skills: { athletics: 4, perception: 1, stealth: 4 }, senses: { blindsight: 30, pp: 11 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'jaculi-camouflage', n: 'Маскировка', note: 'преимущество на Ловкость (Скрытность), чтобы спрятаться', mods: [{ k: 'adv.skill-stealth' }] },
            { id: 'jaculi-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на нюх' },
        ],
        actions: [
            { id: 'jaculi-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'pierce' }] },
            { id: 'jaculi-spring', n: 'Прыжок-бросок', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'pierce' }, { d: '2d6', t: 'pierce' }], note: 'прыгает по прямой до 30 футов и кусает: с преимуществом, если прыгнул не меньше чем на 10 футов; попал — ещё 2к6 колющего (уже в уроне)' },
        ],
    },
    {
        id: 'wild-dog', n: 'Дикая собака', en: 'Wild Dog', book: 'toa', size: 'small', type: 'beast', align: 'none',
        ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 40 },
        ab: { str: 8, dex: 15, con: 11, int: 3, wis: 12, cha: 6 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'wild-dog-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:hear|smell' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на слух или нюх' },
            { id: 'wild-dog-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'wild-dog-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 1, reach: 5, dmg: [{ d: '1d4 - 1', t: 'pierce' }] },
        ],
    },
    {
        id: 'zebra', n: 'Зебра', en: 'Zebra', book: 'toa', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 60 },
        ab: { str: 16, dex: 10, con: 12, int: 2, wis: 11, cha: 7 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'zebra-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'blunt' }] },
        ],
    },
    {
        id: 'whirlwyrm', n: 'Вихревой змей', en: 'Whirlwyrm', book: 'tofw', size: 'huge', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '9d12 + 27', hpAvg: 85, speed: { walk: 30, swim: 50 },
        ab: { str: 21, dex: 9, con: 17, int: 2, wis: 10, cha: 7 }, skills: { stealth: 5 }, senses: { pp: 10 }, cr: 5, xp: 1800,
        traits: [
            { id: 'whirlwyrm-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 30 минут' },
        ],
        actions: [
            { id: 'whirlwyrm-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'whirlwyrm-bite', n: 1 }, { a: 'whirlwyrm-tail', n: 1 }] },
            { id: 'whirlwyrm-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '3d10 + 5', t: 'pierce' }], cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (вырваться: Сл 16) и опутана, пока схвачена; другую цель так же не берёт, пока держит эту' },
            { id: 'whirlwyrm-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d8 + 5', t: 'blunt' }], save: { ab: 'str', dc: 16 }, cond: [{ id: 'prone' }], note: 'не по той цели, которую держит; цель спасается Силой Сл 16 или падает ничком' },
        ],
    },
    {
        id: 'two-headed-plesiosaurus', n: 'Двухголовый плезиозавр', en: 'Two-Headed Plesiosaurus', book: 'ttp', size: 'large', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '100', speed: { walk: 20, swim: 40 },
        ab: { str: 18, dex: 15, con: 16, int: 2, wis: 12, cha: 5 }, skills: { perception: 3, stealth: 4 }, senses: { pp: 13 }, cr: 4, xp: 1100,
        traits: [
            { id: 'two-headed-plesiosaurus-two-heads', n: 'Две головы', note: 'преимущество на Мудрость (Восприятие) и на спасброски от ослепления, очарования, глухоты, испуга, ошеломления и потери сознания', mods: [{ k: 'adv.skill-perception' }] },
            { id: 'two-headed-plesiosaurus-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 1 час' },
        ],
        actions: [
            { id: 'two-headed-plesiosaurus-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'two-headed-plesiosaurus-bite', n: 2 }] },
            { id: 'two-headed-plesiosaurus-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 10, dmg: [{ d: '3d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'cow', n: 'Корова', en: 'Cow', book: 'vgm', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 4', hpAvg: 15, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 14, int: 2, wis: 10, cha: 4 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'cow-charge', n: 'Натиск', prop: { charge: { a: ['cow-gore'], dmg: [{ d: '2d6', t: 'pierce' }] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона' },
        ],
        actions: [
            { id: 'cow-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'cranium-rat', n: 'Мозговая крыса', en: 'Cranium Rat', book: 'vgm', size: 'tiny', type: 'beast', align: 'le',
        ac: 12, hp: '1d4', hpAvg: 2, speed: { walk: 30 },
        ab: { str: 2, dex: 14, con: 10, int: 4, wis: 11, cha: 8 }, senses: { darkvision: 30, pp: 10 }, cr: 0, xp: 10,
        traits: [
            { id: 'cranium-rat-telepathy', n: 'Телепатия 30 футов', note: 'мысленно говорит с существами в 30 футах' },
            { id: 'cranium-rat-light', n: 'Свечение', note: 'мозг светится: тусклый свет 5 футов; зажигает и гасит бонусным действием' },
            { id: 'cranium-rat-telepathic-shroud', n: 'Закрытый разум', note: 'не поддаётся ничему, что считывает чувства и мысли, и заклинаниям прорицания' },
        ],
        actions: [
            { id: 'cranium-rat-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
        bonus: [
            { id: 'cranium-rat-light-act', n: 'Зажечь или погасить мозг', cost: 'bonus', note: 'тусклый свет 5 футов' },
        ],
    },
    {
        id: 'deep-rothe', n: 'Глубинный рофе', en: 'Deep Rothé', book: 'vgm', size: 'medium', type: 'beast', align: 'none',
        ac: 10, hp: '2d8 + 4', hpAvg: 13, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 14, int: 2, wis: 10, cha: 4 }, senses: { darkvision: 60, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'deep-rothe-charge', n: 'Натиск', prop: { charge: { a: ['deep-rothe-gore'], dmg: [{ d: '2d6', t: 'pierce' }] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона' },
            ...CAST['deep-rothe'].traits,
        ],
        actions: [
            { id: 'deep-rothe-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }] },
            ...CAST['deep-rothe'].actions,
        ],
    },
    {
        id: 'deinonychus', n: 'Дейноних', en: 'Deinonychus', book: 'vgm', size: 'medium', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '4d8 + 8', hpAvg: 26, speed: { walk: 40 },
        ab: { str: 15, dex: 15, con: 14, int: 4, wis: 12, cha: 6 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 1, xp: 200,
        traits: [
            { id: 'deinonychus-pounce', n: 'Прыжок на добычу', prop: { charge: { a: ['deinonychus-claw'], save: { ab: 'str', dc: 12 }, cond: ['prone'], bonus: 'deinonychus-bite-again' } }, note: 'пробежал к цели не меньше 20 футов и попал; цель спасается Силой Сл 12 или падает ничком (тогда бонусным действием ещё «Укус вдогонку»)' },
        ],
        actions: [
            { id: 'deinonychus-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'deinonychus-bite', n: 1 }, { a: 'deinonychus-claw', n: 2 }] },
            { id: 'deinonychus-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'pierce' }] },
            { id: 'deinonychus-claw', n: 'Коготь', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'slash' }] },
        ],
        bonus: [
            { id: 'deinonychus-bite-again', n: 'Укус вдогонку', cost: 'bonus', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'pierce' }], note: 'только после «Прыжок на добычу», если цель упала' },
        ],
    },
    {
        id: 'dimetrodon', n: 'Диметродон', en: 'Dimetrodon', book: 'vgm', size: 'medium', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '3d8 + 6', hpAvg: 19, speed: { walk: 30, swim: 20 },
        ab: { str: 14, dex: 10, con: 15, int: 2, wis: 10, cha: 5 }, skills: { perception: 2 }, senses: { pp: 12 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'dimetrodon-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d6 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'dolphin', n: 'Дельфин', en: 'Dolphin', book: 'vgm', size: 'medium', type: 'beast', align: 'none',
        ac: 12, acNote: 'природный доспех', hp: '2d8 + 2', hpAvg: 11, speed: { walk: 0, swim: 60 },
        ab: { str: 14, dex: 13, con: 13, int: 6, wis: 12, cha: 7 }, skills: { perception: 3 }, senses: { blindsight: 60, pp: 13 }, cr: 0.125, xp: 25,
        traits: [
            { id: 'dolphin-charge', n: 'Натиск', prop: { charge: { feet: 30, a: ['dolphin-slam'], dmg: [{ d: '1d6', t: 'blunt' }] } }, note: 'пробежал к цели не меньше 30 футов и попал: ещё 1к6 дробящего урона' },
            { id: 'dolphin-breath', n: 'Задержка дыхания', note: 'задерживает дыхание на 20 минут' },
        ],
        actions: [
            { id: 'dolphin-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }] },
        ],
    },
    {
        id: 'hadrosaurus', n: 'Гадрозавр', en: 'Hadrosaurus', book: 'vgm', size: 'large', type: 'beast', align: 'none',
        ac: 11, acNote: 'природный доспех', hp: '3d10 + 3', hpAvg: 19, speed: { walk: 40 },
        ab: { str: 15, dex: 10, con: 13, int: 2, wis: 10, cha: 5 }, skills: { perception: 2 }, senses: { pp: 12 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'hadrosaurus-tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d10 + 2', t: 'blunt' }] },
        ],
    },
    {
        id: 'ox', n: 'Бык', en: 'Ox', book: 'vgm', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 4', hpAvg: 15, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 14, int: 2, wis: 10, cha: 4 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'ox-charge', n: 'Натиск', prop: { charge: { a: ['ox-gore'], dmg: [{ d: '2d6', t: 'pierce' }] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона' },
            { id: 'ox-burden', n: 'Вьючное животное', note: 'считается на размер больше, когда считают, сколько он несёт' },
        ],
        actions: [
            { id: 'ox-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'stench-kow', n: 'Смердящая корова', en: 'Stench Kow', book: 'vgm', size: 'large', type: 'beast', align: 'none',
        ac: 10, hp: '2d10 + 4', hpAvg: 15, speed: { walk: 30 },
        ab: { str: 18, dex: 10, con: 14, int: 2, wis: 10, cha: 4 }, res: ['cold', 'fire', 'poi'], senses: { darkvision: 60, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'stench-kow-charge', n: 'Натиск', prop: { charge: { a: ['stench-kow-gore'], dmg: [{ d: '2d6', t: 'pierce' }] } }, note: 'пробежал к цели не меньше 20 футов и попал: ещё 2к6 колющего урона' },
            { id: 'stench-kow-stench', n: 'Зловоние', note: 'кто начинает ход в 5 футах от неё (не такая же корова), спасается Телосложением Сл 12 или отравлен до начала своего следующего хода; успех — час не чувствует вони таких коров' },
        ],
        actions: [
            { id: 'stench-kow-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d6 + 4', t: 'pierce' }] },
        ],
    },
    {
        id: 'velociraptor', n: 'Велоцираптор', en: 'Velociraptor', book: 'vgm', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, acNote: 'природный доспех', hp: '3d4 + 3', hpAvg: 10, speed: { walk: 30 },
        ab: { str: 6, dex: 14, con: 13, int: 4, wis: 12, cha: 6 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'velociraptor-pack', n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью союзник, который может действовать' },
        ],
        actions: [
            { id: 'velociraptor-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'velociraptor-bite', n: 1 }, { a: 'velociraptor-claws', n: 1 }] },
            { id: 'velociraptor-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'pierce' }] },
            { id: 'velociraptor-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'slash' }] },
        ],
    },
    {
        id: 'giant-dragonfly', n: 'Гигантская стрекоза', en: 'Giant Dragonfly', book: 'wbtw', size: 'large', type: 'beast', align: 'none',
        ac: 16, acNote: 'природный доспех', hp: '4d10', hpAvg: 22, speed: { walk: 10, fly: 60 },
        ab: { str: 15, dex: 18, con: 11, int: 3, wis: 10, cha: 3 }, senses: { pp: 10 }, cr: 0.5, xp: 100,
        traits: [
            { id: 'giant-dragonfly-drone', n: 'Гул', note: 'крылья слышно за 120 футов' },
        ],
        actions: [
            { id: 'giant-dragonfly-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d4 + 4', t: 'pierce' }] },
        ],
        reactions: [
            { id: 'giant-dragonfly-uncanny-dodge', n: 'Невероятное уклонение', cost: 'reaction', note: 'урон от атаки вдвое меньше; видит нападающего', when: 'hit' },
        ],
    },
    {
        id: 'giant-snail', n: 'Гигантская улитка', en: 'Giant Snail', book: 'wbtw', size: 'large', type: 'beast', align: 'none',
        ac: 11, acNote: 'природный доспех', hp: '4d10', hpAvg: 22, speed: { walk: 10, climb: 10 },
        ab: { str: 15, dex: 3, con: 11, int: 3, wis: 10, cha: 3 }, senses: { darkvision: 60, pp: 10 }, cr: 0.25, xp: 50,
        traits: [
            { id: 'giant-snail-salt-osmosis', n: 'Боится соли', note: 'начинает ход, касаясь фунта соли: 1к4 некротического; посыпать солью — действие: 1к4 сразу и ещё 1к4 в начале следующего хода улитки, если она не в раковине' },
        ],
        actions: [
            { id: 'giant-snail-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d6 + 2', t: 'blunt' }] },
            { id: 'giant-snail-shell-defense', n: 'Спрятаться в раковину', cost: 'action', note: '+4 к КД, пока не вылезет; вылезает бонусным действием' },
        ],
    },
    {
        id: 'giant-swan', n: 'Гигантский лебедь', en: 'Giant Swan', book: 'wbtw', size: 'large', type: 'beast', align: 'ng',
        ac: 13, hp: '4d10 + 4', hpAvg: 26, speed: { walk: 10, fly: 80 },
        ab: { str: 16, dex: 17, con: 13, int: 8, wis: 14, cha: 10 }, skills: { perception: 4 }, senses: { pp: 14 }, langs: ['auran', 'common'], cr: 1, xp: 200,
        traits: [
            { id: 'giant-swan-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [
            { id: 'giant-swan-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'giant-swan-beak', n: 2 }] },
            { id: 'giant-swan-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d6 + 3', t: 'pierce' }] },
        ],
    },
    {
        id: 'diatryma', n: 'Диатрима', en: 'Diatryma', book: 'wdh', size: 'large', type: 'beast', align: 'none',
        ac: 11, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 50 },
        ab: { str: 14, dex: 12, con: 12, int: 2, wis: 10, cha: 5 }, senses: { pp: 10 }, cr: 0.25, xp: 50,
        actions: [
            { id: 'diatryma-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d8 + 2', t: 'pierce' }] },
        ],
    },
    {
        id: 'falcon', n: 'Сокол', en: 'Falcon', book: 'wdh', size: 'tiny', type: 'beast', align: 'none',
        ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10, fly: 60 },
        ab: { str: 5, dex: 16, con: 8, int: 2, wis: 14, cha: 6 }, skills: { perception: 4 }, senses: { pp: 14 }, cr: 0, xp: 10,
        traits: [
            { id: 'falcon-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на Мудрость (Восприятие), если проверка полагается на зрение' },
        ],
        actions: [
            { id: 'falcon-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1', t: 'slash' }] },
        ],
    },
    {
        id: 'crow', n: 'Ворона', en: 'Crow', book: 'wdmm', size: 'tiny', type: 'beast', align: 'none',
        ac: 12, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10, fly: 50 },
        ab: { str: 2, dex: 14, con: 8, int: 2, wis: 12, cha: 6 }, skills: { perception: 3 }, senses: { pp: 13 }, cr: 0, xp: 10,
        traits: [
            { id: 'crow-mimicry', n: 'Подражание', note: 'подражает простым звукам и голосам; распознать — Мудрость (Проницательность) Сл 10' },
        ],
        actions: [
            { id: 'crow-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1', t: 'pierce' }] },
        ],
    },
    {
        id: 'giant-flying-spider', n: 'Гигантский летающий паук', en: 'Giant Flying Spider', book: 'wdmm', size: 'large', type: 'beast', align: 'none',
        ac: 14, acNote: 'природный доспех', hp: '4d10 + 4', hpAvg: 26, speed: { walk: 30, climb: 30, fly: 40 },
        ab: { str: 14, dex: 16, con: 12, int: 2, wis: 11, cha: 4 }, skills: { stealth: 7 }, senses: { blindsight: 10, darkvision: 60, pp: 10 }, cr: 1, xp: 200,
        traits: [
            { id: 'giant-flying-spider-climb', n: 'Паучье лазание', note: 'лазает по стенам и потолку без проверок' },
            { id: 'giant-flying-spider-web-sense', n: 'Чувство паутины', note: 'касаясь паутины, знает, где каждое существо на ней' },
            { id: 'giant-flying-spider-web-walker', n: 'Хождение по паутине', note: 'паутина его не держит' },
        ],
        actions: [
            { id: 'giant-flying-spider-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d8', t: 'poi', apart: true }], save: { ab: 'con', dc: 11, half: true }, note: 'и спасбросок Телосложения Сл 11: 2к8 яда, успех — половина; если яд опустил до 0 хитов, цель стабильна, но отравлена на час и парализована, пока отравлена' },
            { id: 'giant-flying-spider-web', n: 'Паутина', cost: 'action', atk: 'ranged-weapon', hit: 5, range: 30, recharge: 5, cond: [{ id: 'restrained' }], note: 'дальность 30/60 футов; попал — цель опутана; вырваться действием: Сила Сл 12; паутину можно разрубить (КД 10, 5 хитов, боится огня)' },
        ],
    },
];
