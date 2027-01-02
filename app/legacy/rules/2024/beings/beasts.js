// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/beasts.js
import { act, after, day, either, hit, multi, save, shot, trait, AGILE, AMPHIBIOUS, BREATH, BURDEN, CLIMB, FLYBY, FRENZY, FURY, GILLS, GLOW, INK, LEAP, NARROW, NIMBLE, PACK, RUN, STAND, SWARM, WEB } from './make.js';
export const beasts = [
    {
        alt: 'ape', page: 348, srd: true, ac: 12, hp: '3d8 + 6', hpAvg: 19, speed: { walk: 30, climb: 30 }, ab: [16, 14, 14, 6, 12, 7], skills: { athletics: 5, perception: 3 }, cr: .5,
        actions: [multi(['fist', 2]), hit('fist', 'Кулак', 5, [['1d4 + 3', 'blunt']]), shot('rock', 'Камень', 5, 25, [['2d6 + 3', 'blunt']], { recharge: 6, long: 50 })],
    },
    {
        alt: 'axe-beak', page: 24, srd: true, type: 'monstrosity', ac: 11, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 50 }, ab: [14, 12, 12, 2, 10, 5], cr: .25,
        actions: [hit('beak', 'Клюв', 4, [['1d6 + 2', 'slash']])],
    },
    {
        alt: 'baboon', page: 349, srd: true, ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 30, climb: 30 }, ab: [8, 14, 11, 4, 12, 6], cr: 0,
        traits: [PACK],
        actions: [hit('bite', 'Укус', 1, [['1d4 - 1', 'pierce']])],
    },
    {
        alt: 'badger', page: 349, srd: true, ac: 11, hp: '1d4 + 3', hpAvg: 5, speed: { walk: 20, burrow: 5 }, ab: [10, 11, 16, 2, 12, 5], skills: { perception: 3 }, res: ['poi'],
        senses: { darkvision: 30 }, cr: 0,
        actions: [hit('bite', 'Укус', 2, [['1', 'pierce']])],
    },
    {
        alt: 'bat', page: 349, srd: true, ac: 12, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 5, fly: 30 }, ab: [2, 15, 8, 2, 12, 4], senses: { blindsight: 60 }, cr: 0,
        actions: [hit('bite', 'Укус', 4, [['1', 'pierce']])],
    },
    {
        alt: 'black-bear', page: 349, srd: true, ac: 11, hp: '3d8 + 6', hpAvg: 19, speed: { walk: 30, climb: 30, swim: 30 }, ab: [15, 12, 14, 2, 12, 7], skills: { perception: 5 },
        senses: { darkvision: 60 }, cr: .5,
        actions: [multi(['rend', 2]), hit('rend', 'Раздирание', 4, [['1d6 + 2', 'slash']])],
    },
    {
        alt: 'blood-hawk', page: 350, srd: true, ac: 12, hp: '2d6', hpAvg: 7, speed: { walk: 10, fly: 60 }, ab: [6, 14, 10, 3, 14, 5], skills: { perception: 6 }, cr: .125,
        traits: [PACK],
        actions: [hit('beak', 'Клюв', 4, [['1d4 + 2', 'pierce']], { onHit: [{ id: 'blood', n: 'У цели хитов половина или меньше', dmg: [{ d: '1d8 + 2', t: 'pierce' }] }] })],
    },
    {
        alt: 'boar', page: 350, srd: true, ac: 11, hp: '2d8 + 4', hpAvg: 13, speed: { walk: 40 }, ab: [13, 11, 14, 2, 9, 5], cr: .25,
        traits: [FURY, RUN({ a: 'gore', down: 'medium', dmg: ['1d6', 'pierce'] })],
        actions: [hit('gore', 'Бодание', 3, [['1d6 + 1', 'pierce']])],
    },
    {
        alt: 'brown-bear', page: 350, srd: true, ac: 11, hp: '3d10 + 6', hpAvg: 22, speed: { walk: 40, climb: 30 }, ab: [17, 12, 15, 2, 13, 7], skills: { perception: 3 },
        senses: { darkvision: 60 }, cr: 1,
        actions: [multi(['bite', 1], ['claw', 1]), hit('bite', 'Укус', 5, [['1d8 + 3', 'pierce']]), hit('claw', 'Коготь', 5, [['1d4 + 3', 'slash']], { down: 'large' })],
    },
    {
        alt: 'camel', page: 351, srd: true, ac: 10, hp: '2d10 + 6', hpAvg: 17, speed: { walk: 50 }, ab: [15, 8, 17, 2, 11, 5], saves: { con: 5 }, senses: { darkvision: 60 }, cr: .125,
        actions: [hit('bite', 'Укус', 4, [['1d4 + 2', 'blunt']])],
    },
    {
        alt: 'cat', page: 351, srd: true, ac: 12, hp: '1d4', hpAvg: 2, speed: { walk: 40, climb: 40 }, ab: [3, 15, 10, 3, 12, 7], saves: { dex: 4 }, skills: { perception: 3, stealth: 4 },
        senses: { darkvision: 60 }, cr: 0,
        traits: [trait('jumper', 'Прыгун', 'дальность прыжка считает по Ловкости, а не по Силе')],
        actions: [hit('scratch', 'Царапина', 4, [['1', 'slash']])],
    },
    {
        alt: 'constrictor-snake', page: 351, srd: true, ac: 13, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 30, swim: 30 }, ab: [15, 14, 12, 1, 10, 3], skills: { perception: 2, stealth: 4 },
        senses: { blindsight: 10 }, cr: .25,
        actions: [hit('bite', 'Укус', 4, [['1d8 + 2', 'pierce']]), save('constrict', 'Сжатие', 'str', 12, [['3d4', 'blunt']], { grab: ['medium', 12], note: 'одна видимая цель в 5 футах' })],
    },
    {
        alt: 'crab', page: 351, srd: true, ac: 11, hp: '1d4 + 1', hpAvg: 3, speed: { walk: 20, swim: 20 }, ab: [6, 11, 12, 1, 8, 2], skills: { stealth: 2 }, senses: { blindsight: 30 }, cr: 0,
        traits: [AMPHIBIOUS],
        actions: [hit('claw', 'Коготь', 2, [['1', 'blunt']])],
    },
    {
        alt: 'crocodile', page: 352, srd: true, ac: 12, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 20, swim: 30 }, ab: [15, 10, 13, 2, 10, 5], saves: { con: 3 }, skills: { stealth: 2 }, cr: .5,
        traits: [BREATH('час')],
        actions: [hit('bite', 'Укус', 4, [['1d8 + 2', 'pierce']], { grab: ['medium', 12, 'restrained'] })],
    },
    {
        alt: 'deer', page: 352, srd: true, ac: 13, hp: '1d8', hpAvg: 4, speed: { walk: 50 }, ab: [11, 16, 11, 2, 14, 5], skills: { perception: 4 }, senses: { darkvision: 60 }, cr: 0,
        traits: [AGILE],
        actions: [hit('ram', 'Таран', 2, [['1d4', 'blunt']])],
    },
    {
        alt: 'dire-wolf', page: 352, srd: true, ac: 14, hp: '3d10 + 6', hpAvg: 22, speed: { walk: 50 }, ab: [17, 15, 15, 3, 12, 7], skills: { perception: 5, stealth: 4 },
        senses: { darkvision: 60 }, cr: 1,
        traits: [PACK],
        actions: [hit('bite', 'Укус', 5, [['1d10 + 3', 'pierce']], { down: 'large' })],
    },
    {
        alt: 'draft-horse', page: 352, srd: true, ac: 10, hp: '2d10 + 4', hpAvg: 15, speed: { walk: 40 }, ab: [18, 10, 15, 2, 11, 7], cr: .25,
        actions: [hit('hooves', 'Копыта', 6, [['1d4 + 4', 'blunt']])],
    },
    {
        alt: 'eagle', page: 353, srd: true, ac: 12, hp: '1d6 + 1', hpAvg: 4, speed: { walk: 10, fly: 60 }, ab: [6, 15, 12, 2, 14, 7], skills: { perception: 6 }, cr: 0,
        actions: [hit('talons', 'Когти', 4, [['1d4 + 2', 'slash']])],
    },
    {
        alt: 'elk', page: 353, srd: true, ac: 10, hp: '2d10', hpAvg: 11, speed: { walk: 50 }, ab: [16, 10, 11, 2, 10, 6], skills: { perception: 2 }, senses: { darkvision: 60 }, cr: .25,
        traits: [RUN({ a: 'ram', down: 'large', dmg: ['1d6', 'blunt'] })],
        actions: [hit('ram', 'Таран', 5, [['1d6 + 3', 'blunt']])],
    },
    {
        alt: 'flying-snake', page: 353, srd: true, type: 'monstrosity', ac: 14, hp: '2d4', hpAvg: 5, speed: { walk: 30, fly: 60, swim: 30 }, ab: [4, 15, 11, 2, 12, 5], senses: { blindsight: 10 },
        cr: .125,
        traits: [FLYBY],
        actions: [hit('bite', 'Укус', 4, [['1', 'pierce'], ['2d4', 'poi']])],
    },
    {
        alt: 'frog', page: 354, srd: true, ac: 11, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20, swim: 20 }, ab: [1, 13, 8, 1, 8, 3], skills: { perception: 1, stealth: 3 },
        senses: { darkvision: 30 }, cr: 0,
        traits: [AMPHIBIOUS, STAND(10, 5)],
        actions: [hit('bite', 'Укус', 3, [['1', 'pierce']])],
    },
    {
        alt: 'giant-badger', page: 354, srd: true, ac: 13, hp: '2d8 + 6', hpAvg: 15, speed: { walk: 30, burrow: 10 }, ab: [13, 10, 17, 2, 12, 5], skills: { perception: 3 }, res: ['poi'],
        senses: { darkvision: 60 }, cr: .25,
        actions: [hit('bite', 'Укус', 3, [['2d4 + 1', 'pierce']])],
    },
    {
        alt: 'giant-bat', page: 355, srd: true, ac: 13, hp: '4d10', hpAvg: 22, speed: { walk: 10, fly: 60 }, ab: [15, 16, 11, 2, 12, 6], senses: { blindsight: 120 }, cr: .25,
        actions: [hit('bite', 'Укус', 5, [['1d6 + 3', 'pierce']])],
    },
    {
        alt: 'giant-centipede', page: 355, srd: true, ac: 14, hp: '2d6 + 2', hpAvg: 9, speed: { walk: 30, climb: 30 }, ab: [5, 14, 12, 1, 7, 3], senses: { blindsight: 30 }, cr: .25,
        actions: [hit('bite', 'Укус', 4, [['1d4 + 2', 'pierce']], { cond: [{ id: 'poisoned', dur: '1 round' }], note: 'цель отравлена до начала следующего хода существа' })],
    },
    {
        alt: 'giant-crab', page: 356, srd: true, ac: 15, hp: '3d8', hpAvg: 13, speed: { walk: 30, swim: 30 }, ab: [13, 13, 11, 1, 9, 3], skills: { stealth: 3 }, senses: { blindsight: 30 },
        cr: .125,
        traits: [AMPHIBIOUS],
        actions: [hit('claw', 'Коготь', 3, [['1d6 + 1', 'blunt']], { grab: ['medium', 11], note: 'клешней две: держит сразу двоих' })],
    },
    {
        alt: 'giant-eagle', page: 356, srd: true, type: 'celestial', ac: 13, hp: '4d10 + 4', hpAvg: 26, speed: { walk: 10, fly: 80 }, ab: [16, 17, 13, 8, 14, 10], skills: { perception: 6 },
        res: ['necro', 'rad'], langs: ['celestial'], cr: 1, note: 'понимает общий и ауран, но не говорит',
        actions: [multi(['rend', 2]), hit('rend', 'Раздирание', 5, [['1d4 + 3', 'slash'], ['1d6', 'rad']])],
    },
    {
        alt: 'giant-fire-beetle', page: 357, srd: true, ac: 13, hp: '1d6 + 1', hpAvg: 4, speed: { walk: 30, climb: 30 }, ab: [8, 10, 12, 1, 7, 3], res: ['fire'], senses: { blindsight: 30 },
        cr: 0,
        traits: [GLOW(10, 10)],
        actions: [hit('bite', 'Укус', 1, [['1', 'fire']])],
    },
    {
        alt: 'giant-frog', page: 357, srd: true, ac: 11, hp: '4d8', hpAvg: 18, speed: { walk: 30, swim: 30 }, ab: [12, 13, 11, 2, 10, 3], skills: { perception: 2, stealth: 3 },
        senses: { darkvision: 30 }, cr: .25,
        traits: [AMPHIBIOUS, STAND(20, 10)],
        actions: [
            hit('bite', 'Укус', 3, [['1d6 + 2', 'pierce']], { grab: ['medium', 11] }),
            act('swallow', 'Проглатывание', 'action', 'Маленькая или меньшая цель, которую жаба держит: больше не схвачена, но внутри ослеплена и опутана, снаружи её ничем не достать; пока держит её внутри, жаба не кусает; умерла жаба — цель выбирается наружу за 5 футов движения и падает ничком', { cond: [{ id: 'blinded' }, { id: 'restrained' }] }),
            after('acid', 'Кислота внутри', [['2d4', 'acid']], 'в конце следующего хода жабы: урон проглоченному; выжил — жаба его выплёвывает, и он падает ничком'),
        ],
    },
    {
        alt: 'giant-goat', page: 357, srd: true, ac: 11, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 40, climb: 30 }, ab: [17, 13, 12, 3, 12, 6], saves: { str: 5 }, skills: { perception: 3 },
        senses: { darkvision: 60 }, cr: .5,
        traits: [RUN({ a: 'ram', down: 'large', dmg: ['2d4', 'blunt'] })],
        actions: [hit('ram', 'Таран', 5, [['1d6 + 3', 'blunt']])],
    },
    {
        alt: 'giant-hyena', page: 357, srd: true, ac: 12, hp: '6d10 + 12', hpAvg: 45, speed: { walk: 50 }, ab: [16, 14, 14, 2, 12, 7], skills: { perception: 3 }, senses: { darkvision: 60 },
        cr: 1,
        actions: [hit('bite', 'Укус', 5, [['2d6 + 3', 'pierce']])],
        bonus: [
            act('rampage', 'Буйство', 'bonus', 'сразу после урона тому, у кого хитов и так была половина или меньше: проходит до половины скорости и кусает ещё раз', { ...day(1), atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'pierce' }] }),
        ],
    },
    {
        alt: 'giant-lizard', page: 358, srd: true, ac: 12, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 40, climb: 40 }, ab: [15, 12, 13, 2, 10, 5], saves: { dex: 3 }, senses: { darkvision: 60 },
        cr: .25,
        traits: [CLIMB],
        actions: [hit('bite', 'Укус', 4, [['1d8 + 2', 'pierce']])],
    },
    {
        alt: 'giant-octopus', page: 358, srd: true, ac: 11, hp: '7d10 + 7', hpAvg: 45, speed: { walk: 10, swim: 60 }, ab: [17, 13, 13, 5, 10, 4], skills: { perception: 4, stealth: 5 },
        senses: { darkvision: 60 }, cr: 1,
        traits: [trait('water-breathing', 'Подводное дыхание', 'дышит только под водой; вне воды задерживает дыхание на час')],
        actions: [hit('tentacles', 'Щупальца', 5, [['2d6 + 3', 'blunt']], { reach: 10, grab: ['medium', 13, 'restrained'] })],
        reactions: [INK(10)],
    },
    {
        alt: 'giant-owl', page: 358, srd: true, type: 'celestial', ac: 12, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 5, fly: 60 }, ab: [13, 15, 12, 10, 14, 10], saves: { wis: 4 },
        skills: { perception: 6, stealth: 6 }, res: ['necro', 'rad'], senses: { darkvision: 120 }, langs: ['celestial'], cr: .25, note: 'понимает общий, эльфийский и сильван, но не говорит',
        magic: { ab: 'wis', comp: 'без компонентов', list: { 0: ['detect-evil-and-good', 'detect-magic'], 1: ['clairvoyance'] } },
        traits: [FLYBY],
        actions: [hit('talons', 'Когти', 4, [['1d10 + 2', 'slash']])],
    },
    {
        alt: 'giant-poisonous-snake', page: 361, srd: true, ac: 14, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40, swim: 40 }, ab: [10, 18, 13, 2, 10, 3], skills: { perception: 2 },
        senses: { blindsight: 10 }, cr: .25,
        actions: [hit('bite', 'Укус', 6, [['1d4 + 4', 'pierce'], ['1d8', 'poi']], { reach: 10 })],
    },
    {
        alt: 'giant-rat', page: 358, srd: true, ac: 13, hp: '2d6', hpAvg: 7, speed: { walk: 30, climb: 30 }, ab: [7, 16, 11, 2, 10, 4], saves: { dex: 5 }, skills: { perception: 2 },
        senses: { darkvision: 60 }, cr: .125,
        traits: [PACK],
        actions: [hit('bite', 'Укус', 5, [['1d4 + 3', 'pierce']])],
    },
    {
        alt: 'giant-sea-horse', page: 359, srd: true, ac: 14, hp: '3d10', hpAvg: 16, speed: { walk: 5, swim: 40 }, ab: [15, 12, 11, 2, 12, 5], cr: .5,
        traits: [GILLS],
        actions: [hit('ram', 'Таран', 4, [['2d6 + 2', 'blunt']], { onHit: [{ id: 'run', n: 'Разбежался на 20 футов', dmg: [{ d: '2d8 + 2', t: 'blunt' }] }] })],
        bonus: [act('dash', 'Рывок в пузырях', 'bonus', 'под водой: проплывает до половины скорости плавания, не провоцируя атак')],
    },
    {
        alt: 'giant-spider', page: 359, srd: true, ac: 14, hp: '4d10 + 4', hpAvg: 26, speed: { walk: 30, climb: 30 }, ab: [14, 16, 12, 2, 11, 4], skills: { perception: 4, stealth: 7 },
        senses: { darkvision: 60 }, cr: 1,
        traits: [CLIMB, WEB],
        actions: [
            hit('bite', 'Укус', 5, [['1d8 + 3', 'pierce'], ['2d6', 'poi']]),
            save('web', 'Паутина', 'dex', 13, [], { recharge: 5, range: 60, cond: [{ id: 'restrained' }], note: 'одна видимая цель; опутана, пока паутину не разрушат: КД 10, 5 хитов, боится огня, яд и психический урон её не берут' }),
        ],
    },
    {
        alt: 'giant-toad', page: 360, srd: true, ac: 11, hp: '6d10 + 6', hpAvg: 39, speed: { walk: 30, swim: 30 }, ab: [15, 13, 13, 2, 10, 3], senses: { darkvision: 60 }, cr: 1,
        traits: [AMPHIBIOUS, STAND(20, 10)],
        actions: [
            hit('bite', 'Укус', 4, [['1d6 + 2', 'pierce'], ['2d4', 'poi']], { grab: ['medium', 12] }),
            act('swallow', 'Проглатывание', 'action', 'Средняя или меньшая цель, которую жаба держит: больше не схвачена, но внутри ослеплена и опутана, снаружи её ничем не достать; внутри помещается одна, и пока она там, жаба не кусает; умерла жаба — цель выбирается наружу за 5 футов движения и падает ничком', { cond: [{ id: 'blinded' }, { id: 'restrained' }] }),
            after('acid', 'Кислота внутри', [['3d6', 'acid']], 'в конце каждого хода жабы: урон проглоченному'),
        ],
    },
    {
        alt: 'giant-vulture', page: 361, srd: true, type: 'monstrosity', ac: 10, hp: '3d10 + 9', hpAvg: 25, speed: { walk: 10, fly: 60 }, ab: [15, 10, 16, 6, 12, 7], skills: { perception: 3 },
        res: ['necro'], senses: { darkvision: 60 }, cr: 1, note: 'понимает общий, но не говорит',
        traits: [PACK],
        actions: [hit('gouge', 'Выпад клювом', 4, [['2d6 + 2', 'pierce']], { cond: [{ id: 'poisoned', dur: '1 round' }], note: 'цель отравлена до конца своего следующего хода' })],
    },
    {
        alt: 'giant-wasp', page: 361, srd: true, ac: 13, hp: '5d8', hpAvg: 22, speed: { walk: 10, fly: 50 }, ab: [10, 14, 10, 1, 10, 3], cr: .5,
        traits: [FLYBY],
        actions: [hit('sting', 'Жало', 4, [['1d6 + 2', 'pierce'], ['2d4', 'poi']])],
    },
    {
        alt: 'giant-weasel', page: 361, srd: true, ac: 13, hp: '2d8', hpAvg: 9, speed: { walk: 40, climb: 30 }, ab: [11, 17, 10, 4, 12, 5], skills: { acrobatics: 5, perception: 3, stealth: 5 },
        senses: { darkvision: 60 }, cr: .125,
        actions: [hit('bite', 'Укус', 5, [['1d4 + 3', 'pierce']])],
    },
    {
        alt: 'giant-wolf-spider', page: 362, srd: true, ac: 13, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40, climb: 40 }, ab: [12, 16, 13, 3, 12, 4], skills: { perception: 3, stealth: 7 },
        senses: { blindsight: 10, darkvision: 60 }, cr: .25,
        traits: [CLIMB],
        actions: [hit('bite', 'Укус', 5, [['1d4 + 3', 'pierce'], ['2d4', 'poi']])],
    },
    {
        alt: 'goat', page: 362, srd: true, ac: 10, hp: '1d8', hpAvg: 4, speed: { walk: 40, climb: 30 }, ab: [11, 10, 11, 2, 10, 5], saves: { str: 2 }, skills: { perception: 2 },
        senses: { darkvision: 60 }, cr: 0,
        actions: [hit('ram', 'Таран', 2, [['1', 'blunt']], { onHit: [{ id: 'run', n: 'Разбежался на 20 футов', dmg: [{ d: '1d4', t: 'blunt' }] }] })],
    },
    {
        alt: 'hawk', page: 362, srd: true, ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10, fly: 60 }, ab: [5, 16, 8, 2, 14, 6], skills: { perception: 6 }, cr: 0,
        actions: [hit('talons', 'Когти', 5, [['1', 'slash']])],
    },
    {
        alt: 'hyena', page: 363, srd: true, ac: 11, hp: '1d8 + 1', hpAvg: 5, speed: { walk: 50 }, ab: [11, 13, 12, 2, 12, 5], skills: { perception: 3 }, senses: { darkvision: 60 }, cr: 0,
        traits: [PACK],
        actions: [hit('bite', 'Укус', 2, [['1d6', 'pierce']])],
    },
    {
        alt: 'jackal', page: 364, srd: true, ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 40 }, ab: [8, 15, 11, 3, 12, 6], skills: { perception: 5, stealth: 4 }, senses: { darkvision: 90 }, cr: 0,
        actions: [hit('bite', 'Укус', 1, [['1d4 - 1', 'pierce']])],
    },
    {
        alt: 'lion', page: 364, srd: true, ac: 12, hp: '4d10', hpAvg: 22, speed: { walk: 50 }, ab: [17, 15, 11, 3, 12, 8], skills: { perception: 3, stealth: 4 }, senses: { darkvision: 60 },
        cr: 1,
        traits: [PACK, LEAP],
        actions: [
            ...either([['rend', 2]], [['rend', 1], ['roar', 1]]),
            hit('rend', 'Раздирание', 5, [['1d8 + 3', 'slash']]),
            save('roar', 'Рёв', 'wis', 11, [], { range: 15, cond: [{ id: 'frightened', dur: '1 round' }], note: 'одно существо в 15 футах: провал — испугано до начала следующего хода льва' }),
        ],
    },
    {
        alt: 'lizard', page: 364, srd: true, ac: 10, hp: '1d4', hpAvg: 2, speed: { walk: 20, climb: 20 }, ab: [2, 11, 10, 1, 8, 3], senses: { darkvision: 30 }, cr: 0,
        traits: [CLIMB],
        actions: [hit('bite', 'Укус', 2, [['1', 'pierce']])],
    },
    {
        alt: 'mastiff', page: 365, srd: true, ac: 12, hp: '1d8 + 1', hpAvg: 5, speed: { walk: 40 }, ab: [13, 14, 12, 3, 12, 7], skills: { perception: 5 }, senses: { darkvision: 60 }, cr: .125,
        actions: [hit('bite', 'Укус', 3, [['1d6 + 1', 'pierce']], { down: 'medium' })],
    },
    {
        alt: 'mule', page: 365, srd: true, ac: 10, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40 }, ab: [14, 10, 13, 2, 10, 5], saves: { str: 4 }, cr: .125,
        traits: [BURDEN],
        actions: [hit('hooves', 'Копыта', 4, [['1d4 + 2', 'blunt']])],
    },
    {
        alt: 'octopus', page: 365, srd: true, ac: 12, hp: '1d6', hpAvg: 3, speed: { walk: 5, swim: 30 }, ab: [4, 15, 11, 3, 10, 4], skills: { perception: 2, stealth: 6 },
        senses: { darkvision: 30 }, cr: 0,
        traits: [NARROW, GILLS],
        actions: [hit('tentacles', 'Щупальца', 4, [['1', 'blunt']])],
        reactions: [INK(5, 'рядом')],
    },
    {
        alt: 'owl', page: 366, srd: true, ac: 11, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 5, fly: 60 }, ab: [3, 13, 8, 2, 12, 7], skills: { perception: 5, stealth: 5 },
        senses: { darkvision: 120 }, cr: 0,
        traits: [FLYBY],
        actions: [hit('talons', 'Когти', 3, [['1', 'slash']])],
    },
    {
        alt: 'panther', page: 366, srd: true, ac: 13, hp: '3d8', hpAvg: 13, speed: { walk: 50, climb: 40 }, ab: [14, 16, 10, 3, 14, 7], skills: { perception: 4, stealth: 7 },
        senses: { darkvision: 60 }, cr: .25,
        actions: [hit('rend', 'Раздирание', 5, [['1d6 + 3', 'slash']])],
        bonus: [NIMBLE],
    },
    {
        alt: 'poisonous-snake', page: 372, srd: true, ac: 12, hp: '2d4', hpAvg: 5, speed: { walk: 30, swim: 30 }, ab: [2, 15, 11, 1, 10, 3], senses: { blindsight: 10 }, cr: .125,
        actions: [hit('bite', 'Укус', 4, [['1d4 + 2', 'pierce'], ['1d6', 'poi']])],
    },
    {
        alt: 'pony', page: 367, srd: true, ac: 10, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40 }, ab: [15, 10, 13, 2, 11, 7], saves: { str: 4 }, cr: .125,
        actions: [hit('hooves', 'Копыта', 4, [['1d4 + 2', 'blunt']])],
    },
    {
        alt: 'quipper', page: 366, srd: true, ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 5, swim: 40 }, ab: [2, 16, 9, 1, 7, 2], senses: { darkvision: 60 }, cr: 0,
        traits: [GILLS, FRENZY],
        actions: [hit('bite', 'Укус', 5, [['1', 'pierce']])],
    },
    {
        alt: 'rat', page: 367, srd: true, ac: 10, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20, climb: 20 }, ab: [2, 11, 9, 2, 10, 4], skills: { perception: 2 }, senses: { darkvision: 30 }, cr: 0,
        traits: [AGILE],
        actions: [hit('bite', 'Укус', 2, [['1', 'pierce']])],
    },
    {
        alt: 'raven', page: 368, srd: true, ac: 12, hp: '1d4', hpAvg: 2, speed: { walk: 10, fly: 50 }, ab: [2, 14, 10, 5, 13, 6], skills: { perception: 3 }, cr: 0,
        traits: [trait('mimicry', 'Подражание', 'повторяет простые звуки, которые слышал: шёпот, цоканье; подделку распознаёт Мудрость (Проницательность) Сл 10')],
        actions: [hit('beak', 'Клюв', 4, [['1', 'pierce']])],
    },
    {
        alt: 'reef-shark', page: 368, srd: true, ac: 12, hp: '4d8 + 4', hpAvg: 22, speed: { walk: 5, swim: 30 }, ab: [14, 15, 13, 1, 10, 4], skills: { perception: 2 }, senses: { blindsight: 30 },
        cr: .5,
        traits: [PACK, GILLS],
        actions: [hit('bite', 'Укус', 4, [['2d4 + 2', 'pierce']])],
    },
    {
        alt: 'riding-horse', page: 368, srd: true, ac: 11, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 60 }, ab: [16, 13, 12, 2, 11, 7], cr: .25,
        actions: [hit('hooves', 'Копыта', 5, [['1d8 + 3', 'blunt']])],
    },
    {
        alt: 'scorpion', page: 369, srd: true, ac: 11, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 10 }, ab: [2, 11, 8, 1, 8, 2], senses: { blindsight: 10 }, cr: 0,
        actions: [hit('sting', 'Жало', 2, [['1', 'pierce'], ['1d6', 'poi']])],
    },
    {
        alt: 'sea-horse', page: 369, srd: true, ac: 12, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 5, swim: 20 }, ab: [1, 12, 8, 1, 10, 2], skills: { perception: 2, stealth: 5 }, cr: 0, xp: 0,
        traits: [GILLS],
        actions: [act('dash', 'Рывок в пузырях', 'action', 'под водой: проплывает до своей скорости плавания, не провоцируя атак')],
    },
    {
        alt: 'spider', page: 369, srd: true, ac: 12, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 20, climb: 20 }, ab: [2, 14, 8, 1, 10, 2], skills: { stealth: 4 }, senses: { darkvision: 30 }, cr: 0,
        traits: [CLIMB, WEB],
        actions: [hit('bite', 'Укус', 4, [['1', 'pierce'], ['1d4', 'poi']])],
    },
    {
        alt: 'stirge', page: 299, srd: true, type: 'monstrosity', ac: 13, hp: '2d4', hpAvg: 5, speed: { walk: 10, fly: 40 }, ab: [4, 16, 11, 2, 8, 6], senses: { darkvision: 60 }, cr: .125,
        actions: [
            hit('proboscis', 'Хоботок', 5, [['1d6 + 3', 'pierce']], { note: 'присасывается к цели и больше так не бьёт; отцепиться может сам за 5 футов движения, а снять его действием может цель или сосед в 5 футах' }),
            after('drain', 'Пьёт кровь', [['2d4', 'necro']], 'в начале каждого хода стирджа, пока он присосался'),
        ],
    },
    {
        alt: 'tiger', page: 371, srd: true, ac: 13, hp: '4d10 + 8', hpAvg: 30, speed: { walk: 40 }, ab: [17, 16, 14, 3, 12, 8], skills: { perception: 3, stealth: 7 }, senses: { darkvision: 60 },
        cr: 1,
        actions: [hit('rend', 'Раздирание', 5, [['2d6 + 3', 'slash']], { down: 'large' })],
        bonus: [NIMBLE],
    },
    {
        alt: 'vulture', page: 372, srd: true, ac: 10, hp: '1d8 + 1', hpAvg: 5, speed: { walk: 10, fly: 50 }, ab: [7, 10, 13, 2, 12, 4], skills: { perception: 3 }, cr: 0,
        traits: [PACK],
        actions: [hit('beak', 'Клюв', 2, [['1d4', 'pierce']])],
    },
    {
        alt: 'warhorse', page: 373, srd: true, ac: 11, hp: '3d10 + 3', hpAvg: 19, speed: { walk: 60 }, ab: [18, 12, 13, 2, 12, 7], saves: { wis: 3 }, cr: .5,
        traits: [RUN({ a: 'hooves', down: 'large', dmg: ['2d4', 'blunt'] })],
        actions: [hit('hooves', 'Копыта', 6, [['2d4 + 4', 'blunt']])],
    },
    {
        alt: 'weasel', page: 372, srd: true, ac: 13, hp: '1d4 - 1', hpAvg: 1, speed: { walk: 30, climb: 30 }, ab: [3, 16, 8, 2, 12, 3], skills: { acrobatics: 5, perception: 3, stealth: 5 },
        senses: { darkvision: 60 }, cr: 0,
        actions: [hit('bite', 'Укус', 5, [['1', 'pierce']])],
    },
    {
        alt: 'wolf', page: 373, srd: true, ac: 12, hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40 }, ab: [14, 15, 12, 3, 12, 6], skills: { perception: 5, stealth: 4 }, senses: { darkvision: 60 },
        cr: .25,
        traits: [PACK],
        actions: [hit('bite', 'Укус', 4, [['1d6 + 2', 'pierce']], { down: 'medium' })],
    },
    {
        alt: 'allosaurus', page: 348, srd: true, ac: 13, hp: '6d10 + 18', hpAvg: 51, speed: { walk: 60 }, ab: [19, 13, 17, 2, 12, 5], skills: { perception: 5 }, cr: 2,
        traits: [RUN({ a: 'claws', down: 'large', feet: 30, note: 'аллозавр тут же ещё раз кусает её', bonus: 'bite-again' })],
        actions: [hit('bite', 'Укус', 6, [['2d10 + 4', 'pierce']]), hit('claws', 'Когти', 6, [['1d8 + 4', 'slash']])],
        bonus: [{ ...hit('bite-again', 'Укус вдогонку', 6, [['2d10 + 4', 'pierce']], { note: 'сразу после Натиска когтями, хода не тратит' }), cost: 'free' }],
    },
    {
        alt: 'ankylosaurus', page: 348, srd: true, ac: 15, hp: '8d12 + 16', hpAvg: 68, speed: { walk: 30 }, ab: [19, 11, 15, 2, 12, 5], saves: { str: 6 }, cr: 3,
        actions: [multi(['tail', 2]), hit('tail', 'Хвост', 6, [['1d10 + 4', 'blunt']], { reach: 10, down: 'huge' })],
    },
    {
        alt: 'elephant', page: 353, srd: true, ac: 12, hp: '8d12 + 24', hpAvg: 76, speed: { walk: 40 }, ab: [22, 9, 17, 3, 11, 6], cr: 4,
        traits: [RUN({ a: 'gore', down: 'huge' })],
        actions: [multi(['gore', 2]), hit('gore', 'Бодание', 8, [['2d8 + 6', 'pierce']])],
        bonus: [save('trample', 'Топтать', 'dex', 16, [['2d10 + 6', 'blunt']], { half: true, cost: 'bonus', note: 'одно существо в 5 футах, которое лежит ничком' })],
    },
    {
        alt: 'giant-boar', page: 355, srd: true, ac: 13, hp: '5d10 + 15', hpAvg: 42, speed: { walk: 40 }, ab: [17, 10, 16, 2, 7, 5], saves: { str: 5 }, cr: 2,
        traits: [FURY, RUN({ a: 'gore', down: 'large', dmg: ['2d6', 'pierce'] })],
        actions: [hit('gore', 'Бодание', 5, [['2d6 + 3', 'pierce']])],
    },
    {
        alt: 'giant-constrictor-snake', page: 355, srd: true, ac: 12, hp: '8d12 + 8', hpAvg: 60, speed: { walk: 30, swim: 30 }, ab: [19, 14, 12, 1, 10, 3], skills: { perception: 2 },
        senses: { blindsight: 10 }, cr: 2,
        actions: [
            multi(['bite', 1], ['constrict', 1]),
            hit('bite', 'Укус', 6, [['2d6 + 4', 'pierce']], { reach: 10 }),
            save('constrict', 'Сжатие', 'str', 14, [['2d8 + 4', 'blunt']], { grab: ['large', 14], note: 'одна видимая цель в 10 футах' }),
        ],
    },
    {
        alt: 'giant-crocodile', page: 356, srd: true, ac: 14, hp: '9d12 + 27', hpAvg: 85, speed: { walk: 30, swim: 50 }, ab: [21, 9, 17, 2, 10, 7], skills: { stealth: 5 }, cr: 5,
        traits: [BREATH('час')],
        actions: [
            multi(['bite', 1], ['tail', 1]),
            hit('bite', 'Укус', 8, [['3d10 + 5', 'pierce']], { grab: ['large', 15, 'restrained'], note: 'пока держит, хвостом эту цель не бьёт' }),
            hit('tail', 'Хвост', 8, [['3d8 + 5', 'blunt']], { reach: 10, down: 'large' }),
        ],
    },
    {
        alt: 'giant-elk', page: 356, srd: true, type: 'celestial', ac: 14, hp: '5d12 + 10', hpAvg: 42, speed: { walk: 60 }, ab: [19, 18, 14, 7, 14, 10], saves: { str: 6, dex: 6 },
        skills: { perception: 4 }, res: ['necro', 'rad'], senses: { darkvision: 90 }, langs: ['celestial'], cr: 2, init: 6, note: 'понимает общий, эльфийский и сильван, но не говорит',
        traits: [RUN({ a: 'ram', down: 'huge', dmg: ['2d4', 'blunt'] })],
        actions: [hit('ram', 'Таран', 6, [['2d6 + 4', 'blunt'], ['2d4', 'rad']], { reach: 10 })],
    },
    {
        alt: 'giant-scorpion', page: 359, srd: true, ac: 15, hp: '7d10 + 14', hpAvg: 52, speed: { walk: 40 }, ab: [16, 13, 15, 1, 9, 3], senses: { blindsight: 60 }, cr: 3,
        actions: [
            multi(['claw', 2], ['sting', 1]),
            hit('claw', 'Коготь', 5, [['1d6 + 3', 'blunt']], { grab: ['large', 13], note: 'клешней две: держит сразу двоих' }),
            hit('sting', 'Жало', 5, [['1d8 + 3', 'pierce'], ['2d10', 'poi']]),
        ],
    },
    {
        alt: 'giant-shark', page: 359, srd: true, ac: 13, hp: '8d12 + 40', hpAvg: 92, speed: { walk: 5, swim: 60 }, ab: [23, 11, 21, 1, 10, 5], skills: { perception: 3 },
        senses: { blindsight: 60 }, cr: 5, init: 3,
        traits: [GILLS, FRENZY],
        actions: [multi(['bite', 2]), hit('bite', 'Укус', 9, [['3d10 + 6', 'pierce']])],
    },
    {
        alt: 'hunter-shark', page: 363, srd: true, ac: 12, hp: '6d10 + 12', hpAvg: 45, speed: { walk: 5, swim: 40 }, ab: [18, 14, 15, 1, 10, 4], skills: { perception: 2 },
        senses: { blindsight: 60 }, cr: 2,
        traits: [GILLS, FRENZY],
        actions: [hit('bite', 'Укус', 6, [['3d6 + 4', 'pierce']])],
    },
    {
        alt: 'killer-whale', page: 364, srd: true, ac: 12, hp: '12d12 + 12', hpAvg: 90, speed: { walk: 5, swim: 60 }, ab: [19, 14, 13, 3, 12, 7], skills: { perception: 3, stealth: 4 },
        senses: { blindsight: 120 }, cr: 3,
        traits: [BREATH('полчаса')],
        actions: [hit('bite', 'Укус', 6, [['5d6 + 4', 'pierce']])],
    },
    {
        alt: 'mammoth', page: 365, srd: true, ac: 13, hp: '11d12 + 55', hpAvg: 126, speed: { walk: 50 }, ab: [24, 9, 21, 3, 11, 6], saves: { str: 10, con: 8 }, cr: 6, init: 2,
        traits: [RUN({ a: 'gore', down: 'huge' })],
        actions: [multi(['gore', 2]), hit('gore', 'Бодание', 10, [['2d10 + 7', 'pierce']], { reach: 10 })],
        bonus: [save('trample', 'Топтать', 'dex', 18, [['4d10 + 7', 'blunt']], { half: true, cost: 'bonus', note: 'одно существо в 5 футах, которое лежит ничком' })],
    },
    {
        alt: 'plesiosaurus', page: 366, srd: true, ac: 13, hp: '8d10 + 24', hpAvg: 68, speed: { walk: 20, swim: 40 }, ab: [18, 15, 16, 2, 12, 5], skills: { perception: 3, stealth: 4 }, cr: 2,
        traits: [BREATH('час')],
        actions: [hit('bite', 'Укус', 6, [['2d6 + 4', 'pierce']], { reach: 10 })],
    },
    {
        alt: 'polar-bear', page: 367, srd: true, ac: 12, hp: '5d10 + 15', hpAvg: 42, speed: { walk: 40, swim: 40 }, ab: [20, 14, 16, 2, 13, 7], skills: { perception: 5, stealth: 4 },
        res: ['cold'], senses: { darkvision: 60 }, cr: 2,
        actions: [multi(['rend', 2]), hit('rend', 'Раздирание', 7, [['1d8 + 5', 'slash']])],
    },
    {
        alt: 'pteranodon', page: 367, srd: true, ac: 13, hp: '3d8', hpAvg: 13, speed: { walk: 10, fly: 60 }, ab: [12, 15, 10, 2, 9, 5], skills: { perception: 1 }, cr: .25,
        traits: [FLYBY],
        actions: [hit('bite', 'Укус', 4, [['1d8 + 2', 'pierce']])],
    },
    {
        alt: 'rhinoceros', page: 368, srd: true, ac: 13, hp: '6d10 + 12', hpAvg: 45, speed: { walk: 40 }, ab: [21, 8, 15, 2, 12, 6], cr: 2,
        traits: [RUN({ a: 'gore', down: 'large', dmg: ['2d8', 'pierce'] })],
        actions: [hit('gore', 'Бодание', 7, [['2d8 + 5', 'pierce']])],
    },
    {
        alt: 'saber-toothed-tiger', page: 369, srd: true, ac: 13, hp: '7d10 + 14', hpAvg: 52, speed: { walk: 40 }, ab: [18, 17, 15, 3, 12, 8], saves: { str: 6, dex: 5 },
        skills: { perception: 5, stealth: 7 }, senses: { darkvision: 60 }, cr: 2,
        traits: [LEAP],
        actions: [multi(['rend', 2]), hit('rend', 'Раздирание', 6, [['2d6 + 4', 'slash']])],
        bonus: [NIMBLE],
    },
    {
        alt: 'triceratops', page: 372, srd: true, ac: 14, hp: '12d12 + 36', hpAvg: 114, speed: { walk: 50 }, ab: [22, 9, 17, 2, 11, 5], cr: 5,
        traits: [RUN({ a: 'gore', down: 'huge', dmg: ['2d8', 'pierce'] })],
        actions: [multi(['gore', 2]), hit('gore', 'Бодание', 9, [['2d12 + 6', 'pierce']])],
    },
    {
        alt: 'giant-ape', page: 354, srd: true, ac: 12, hp: '16d12 + 64', hpAvg: 168, speed: { walk: 40, climb: 40 }, ab: [23, 14, 18, 5, 12, 7],
        skills: { athletics: 9, perception: 4, survival: 4 }, cr: 7, init: 5,
        actions: [
            multi(['fist', 2]),
            hit('fist', 'Кулак', 9, [['3d10 + 6', 'blunt']], { reach: 10 }),
            save('boulder', 'Бросок валуна', 'dex', 17, [['7d6', 'blunt']], { half: true, recharge: 6, range: 90, area: { shape: 'sphere', size: 5 }, down: 'large', note: 'каждый в шаре; успех — половина урона и на ногах' }),
        ],
        bonus: [act('leap', 'Скачок', 'bonus', 'прыгает до 30 футов, тратя 10 футов движения')],
    },
    {
        alt: 'tyrannosaurus-rex', page: 372, srd: true, ac: 13, hp: '13d12 + 52', hpAvg: 136, speed: { walk: 50 }, ab: [25, 10, 19, 2, 12, 9], saves: { str: 10, wis: 4 },
        skills: { perception: 4 }, cr: 8, init: 3,
        actions: [
            multi(['bite', 1], ['tail', 1]),
            hit('bite', 'Укус', 10, [['4d12 + 7', 'pierce']], { reach: 10, grab: ['large', 17, 'restrained'], note: 'пока держит, хвостом эту цель не бьёт' }),
            hit('tail', 'Хвост', 10, [['4d8 + 7', 'blunt']], { reach: 15, down: 'huge' }),
        ],
    },
    {
        alt: 'swarm-of-rats', page: 370, srd: true, ac: 10, hp: '4d8 - 4', hpAvg: 14, speed: { walk: 30, climb: 30 }, ab: [9, 11, 9, 2, 10, 3], res: ['blunt', 'pierce', 'slash'],
        cimm: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'], senses: { darkvision: 30 }, cr: .25,
        traits: [SWARM],
        actions: [hit('bites', 'Укусы', 2, [['2d4', 'pierce']], { onHit: [{ id: 'thin', n: 'Хитов половина или меньше', half: true, dmg: [{ d: '1d4', t: 'pierce' }] }] })],
    },
    {
        alt: 'swarm-of-bats', page: 370, srd: true, size: 'large', ac: 12, hp: '2d10', hpAvg: 11, speed: { walk: 5, fly: 30 }, ab: [5, 15, 10, 2, 12, 4], res: ['blunt', 'pierce', 'slash'],
        cimm: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'], senses: { blindsight: 60 }, cr: .25,
        traits: [SWARM],
        actions: [hit('bites', 'Укусы', 4, [['2d4', 'pierce']], { onHit: [{ id: 'thin', n: 'Хитов половина или меньше', half: true, dmg: [{ d: '1d4', t: 'pierce' }] }] })],
    },
    {
        alt: true, id: 'archelon', n: 'Архелон', en: 'Archelon', type: 'beast', size: 'huge', align: 'none', page: 349, srd: true, ac: 17, hp: '12d12 + 12', hpAvg: 90,
        speed: { walk: 20, swim: 80 }, ab: [18, 16, 13, 4, 14, 6], skills: { stealth: 5 }, cr: 4,
        traits: [AMPHIBIOUS],
        actions: [multi(['bite', 2]), hit('bite', 'Укус', 6, [['3d6 + 4', 'pierce']])],
    },
    {
        alt: true, id: 'giant-squid', n: 'Гигантский кальмар', en: 'Giant Squid', type: 'beast', size: 'huge', align: 'none', page: 360, ac: 12, hp: '16d12 + 16', hpAvg: 120,
        speed: { walk: 5, swim: 80 }, ab: [23, 14, 12, 5, 11, 4], saves: { str: 9, dex: 5 }, skills: { perception: 6 }, senses: { darkvision: 120 }, cr: 6,
        traits: [GILLS],
        actions: [
            multi(['bite', 1], ['tentacle', 1]),
            hit('bite', 'Укус', 9, [['4d10 + 6', 'pierce']]),
            hit('tentacle', 'Щупальце', 9, [['3d8 + 6', 'blunt']], { reach: 15, grab: ['huge', 16], note: 'и может подтянуть её до 10 футов; ловчих щупалец два: держит сразу двоих' }),
        ],
        reactions: [INK(15)],
    },
    {
        alt: true, id: 'hippopotamus', n: 'Бегемот', en: 'Hippopotamus', type: 'beast', size: 'large', align: 'none', page: 362, srd: true, ac: 14, hp: '11d10 + 22', hpAvg: 82,
        speed: { walk: 30, swim: 30 }, ab: [21, 7, 15, 2, 12, 4], saves: { str: 7 }, skills: { perception: 3 }, cr: 4,
        traits: [BREATH('10 минут')],
        actions: [multi(['bite', 2]), hit('bite', 'Укус', 7, [['2d10 + 5', 'pierce']])],
    },
];
