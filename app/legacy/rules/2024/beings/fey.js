// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/fey.js
import { act, either, hit, multi, save, shot, trait, AMPHIBIOUS, MAGIC_RES } from './make.js';
export const fey = [
    {
        alt: 'blink-dog', page: 46, srd: true, ac: 13, hp: '4d8 + 4', hpAvg: 22, speed: { walk: 40 }, ab: [12, 17, 12, 10, 13, 11], skills: { perception: 5, stealth: 5 },
        senses: { darkvision: 60 }, cr: .25, note: 'понимает эльфийский и сильван, но не говорит; говорит на языке мерцающих псов',
        actions: [hit('bite', 'Укус', 5, [['1d4 + 3', 'pierce']])],
        bonus: [act('teleport', 'Телепорт', 'bonus', 'переносится до 40 футов на свободное место, которое видит', { recharge: 4 })],
    },
    {
        alt: 'dryad', page: 107, srd: true, ac: 16, hp: '5d8', hpAvg: 22, speed: { walk: 30 }, ab: [10, 12, 11, 14, 15, 18], skills: { perception: 4, stealth: 5 }, senses: { darkvision: 60 },
        langs: ['elvish', 'sylvan'], cr: 1,
        magic: { ab: 'cha', dc: 14, mod: 4, list: { 0: ['animal-friendship', 'charm-monster', 'druidcraft'], 1: ['entangle', 'pass-without-trace'] }, note: { 'charm-monster': 'чары держатся сутки; прежняя цель свободна, когда дриада накладывает их снова' } },
        traits: [MAGIC_RES, trait('speak', 'Речь зверей и растений', 'говорит со зверями и растениями, будто у них один язык')],
        actions: [
            ...either([['lash', 1], ['charm-monster', 1]], [['thorns', 1], ['charm-monster', 1]]),
            hit('lash', 'Хлыст из лоз', 6, [['1d8 + 4', 'slash']], { reach: 10 }),
            shot('thorns', 'Град шипов', 6, 60, [['1d6 + 4', 'pierce']]),
        ],
        bonus: [act('stride', 'Шаг по деревьям', 'bonus', 'в 5 футах от дерева Большого размера или больше: переносится к другому такому же в 60 футах от первого')],
    },
    {
        alt: 'pixie', page: 244, ac: 15, hp: '6d4 - 6', hpAvg: 9, speed: { walk: 10, fly: 30 }, ab: [2, 20, 8, 10, 14, 15], skills: { perception: 4, stealth: 7 }, langs: ['sylvan'], cr: .25,
        magic: { ab: 'cha', dc: 12, mod: 2, list: { 0: ['dancing-lights', 'druidcraft', 'invisibility'], 1: ['detect-thoughts', 'fly', 'sleep'] }, note: { invisibility: 'только себя' } },
        traits: [MAGIC_RES],
        actions: [hit('dust', 'Пыльца', 4, [['1', 'rad']], { far: 60, note: 'цель очарована или отравлена (выбирает пикси) до начала следующего хода пикси' })],
    },
    {
        alt: 'satyr', page: 268, srd: true, ac: 13, hp: '7d8', hpAvg: 31, speed: { walk: 40 }, ab: [12, 16, 11, 12, 10, 14], skills: { perception: 2, performance: 6, stealth: 5 },
        langs: ['common', 'elvish', 'sylvan'], cr: .5,
        traits: [MAGIC_RES],
        actions: [
            hit('hooves', 'Копыта', 5, [['1d4 + 3', 'blunt']], { note: 'цель Среднего размера или меньше отлетает до 10 футов' }),
            save('mockery', 'Издёвка', 'wis', 12, [['1d6 + 2', 'psy']], { range: 90, note: 'одно видимое существо' }),
        ],
    },
    {
        alt: 'sea-hag', page: 271, srd: true, ac: 14, hp: '7d8 + 21', hpAvg: 52, speed: { walk: 30, swim: 40 }, ab: [16, 13, 16, 12, 12, 13], senses: { darkvision: 60 },
        langs: ['common', 'giant', 'aquan'], cr: 2,
        magic: { ab: 'con', dc: 13, list: { 0: ['disguise-self'] }, note: { 'disguise-self': 'держится сутки' } },
        traits: [
            AMPHIBIOUS,
            trait('horror', 'Жуткий облик', 'зверь или гуманоид, начавший ход в 30 футах и видящий её настоящий облик: Мудрость Сл 11, провал — испуган до начала своего следующего хода, успех — сутки не боится'),
            trait('coven', 'Магия шабаша', 'рядом с двумя союзными каргами в 30 футах может наложить одно из: «Гадание», «Поиск фамильяра», «Опознание», «Поиск предмета», «Наблюдение», «Невидимый слуга» (Интеллект, Сл 11); это же снова — после продолжительного отдыха'),
        ],
        actions: [
            hit('claw', 'Коготь', 5, [['2d6 + 3', 'slash']]),
            save('glare', 'Смертельный взгляд', 'wis', 11, [['3d8', 'psy']], { recharge: 5, range: 30, note: 'одно испуганное существо: хитов 20 или меньше — сразу 0, иначе урон' }),
        ],
    },
    {
        alt: 'green-hag', page: 156, srd: true, ac: 17, hp: '11d8 + 33', hpAvg: 82, speed: { walk: 30, swim: 30 }, ab: [18, 12, 16, 13, 14, 14],
        skills: { arcana: 5, deception: 4, perception: 4, stealth: 3 }, senses: { darkvision: 60 }, langs: ['common', 'elvish', 'sylvan'], cr: 3,
        magic: { ab: 'wis', dc: 12, hit: 4, mod: 2, list: { 0: ['dancing-lights', 'disguise-self', 'invisibility', 'minor-illusion', 'ray-of-sickness@3'] }, note: { 'disguise-self': 'держится сутки', invisibility: 'только себя; невидимая, не оставляет следов' } },
        traits: [
            AMPHIBIOUS,
            trait('mimicry', 'Подражание', 'подражает звукам зверей и голосам людей; подделку распознаёт Мудрость (Проницательность) Сл 14'),
            trait('coven', 'Магия шабаша', 'рядом с двумя союзными каргами в 30 футах может наложить одно из: «Гадание», «Поиск фамильяра», «Опознание», «Поиск предмета», «Наблюдение», «Невидимый слуга» (Интеллект, Сл 11); это же снова — после продолжительного отдыха'),
        ],
        actions: [multi(['claw', 2]), hit('claw', 'Коготь', 6, [['1d8 + 4', 'slash'], ['1d6', 'poi']])],
    },
    {
        alt: 'sprite', page: 298, srd: true, ac: 15, hp: '4d4', hpAvg: 10, speed: { walk: 10, fly: 40 }, ab: [3, 18, 10, 14, 13, 11], skills: { perception: 3, stealth: 8 },
        langs: ['common', 'elvish', 'sylvan'], cr: .25,
        magic: { ab: 'cha', comp: 'без компонентов', list: { 0: ['invisibility'] }, note: { invisibility: 'только себя' } },
        actions: [
            hit('needle', 'Меч-иголка', 6, [['1d4 + 4', 'pierce']]),
            shot('bow', 'Чарующий лук', 6, 40, [['1', 'pierce']], { long: 160, cond: [{ id: 'charmed', dur: '1 round' }], note: 'цель очарована до начала следующего хода спрайта' }),
            save('heart-sight', 'Взгляд в сердце', 'cha', 10, [], { note: 'одно видимое существо в 5 футах: провал — спрайт знает его чувства и мировоззрение; небожители, исчадия и нежить проваливают сами' }),
        ],
    },
    {
        alt: 'awakened-shrub', page: 23, srd: true, ac: 9, hp: '3d6', hpAvg: 10, speed: { walk: 20 }, ab: [3, 8, 11, 10, 10, 6], res: ['pierce'], vuln: ['fire'], langs: ['common'], cr: 0,
        note: 'знает ещё один язык',
        actions: [hit('rake', 'Цепкие ветки', 1, [['1', 'slash']])],
    },
    {
        alt: 'awakened-tree', page: 23, srd: true, ac: 13, hp: '7d12 + 14', hpAvg: 59, speed: { walk: 20 }, ab: [19, 6, 15, 10, 10, 7], res: ['blunt', 'pierce'], vuln: ['fire'],
        langs: ['common'], cr: 2, note: 'знает ещё один язык',
        actions: [hit('slam', 'Удар', 6, [['2d8 + 4', 'blunt']], { reach: 10 })],
    },
];
