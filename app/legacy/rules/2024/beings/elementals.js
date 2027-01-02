// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/elementals.js
import { act, after, day, either, hit, mix, multi, save, shot, trait, AMPHIBIOUS, BURST, FLYBY, GLIDE, GLOW, MAGIC_RES, REBORN, RUN, SIEGE } from './make.js';
export const elementals = [
    {
        alt: 'air-elemental', page: 13, srd: true, ac: 15, hp: '12d10 + 24', hpAvg: 90, speed: { walk: 10, fly: 90, hover: true }, ab: [14, 20, 14, 6, 10, 6],
        res: ['blunt', 'elec', 'pierce', 'slash'], imm: ['poi', 'snd'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'],
        senses: { darkvision: 60 }, langs: ['auran'], cr: 5,
        traits: [trait('form', 'Облик воздуха', 'входит в пространство существа и может там остаться; проходит через щель шириной в дюйм')],
        actions: [
            multi(['slam', 2]),
            hit('slam', 'Громовой удар', 8, [['2d8 + 5', 'snd']], { reach: 10 }),
            save('whirlwind', 'Вихрь', 'str', 13, [['4d10 + 2', 'snd']], { half: true, recharge: 4, cond: [{ id: 'prone' }], note: 'одно существо Среднего размера или меньше в его пространстве: провал — отлетает до 20 футов и падает ничком; успех — только половина урона' }),
        ],
    },
    {
        alt: 'earth-elemental', page: 108, srd: true, ac: 17, hp: '14d10 + 70', hpAvg: 147, speed: { walk: 30, burrow: 30 }, ab: [20, 8, 20, 5, 10, 5], imm: ['poi'], vuln: ['snd'],
        cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'unconscious'], senses: { darkvision: 60, tremorsense: 60 }, langs: ['terran'], cr: 5,
        traits: [GLIDE, SIEGE],
        actions: [...mix(2, 'slam', 'rock'), hit('slam', 'Удар', 8, [['2d8 + 5', 'blunt']], { reach: 10 }), shot('rock', 'Бросок камня', 8, 60, [['1d6 + 5', 'blunt']], { down: 'large' })],
    },
    {
        alt: 'fire-elemental', page: 118, srd: true, ac: 13, hp: '11d10 + 33', hpAvg: 93, speed: { walk: 50 }, ab: [10, 17, 16, 6, 10, 7], res: ['blunt', 'pierce', 'slash'], imm: ['fire', 'poi'],
        cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60 }, langs: ['ignan'], cr: 5,
        traits: [
            trait('aura', 'Огненная аура', 'в конце каждого его хода всем в 10 футах 1к10 огнём; существа и горючие предметы загораются (плитка «Огненная аура»)'),
            trait('form', 'Облик огня', 'проходит через щель шириной в дюйм; входит в пространство существа и может там остаться: впервые за ход — 1к10 огнём этому существу'),
            GLOW(30, 30),
            trait('water', 'Боится воды', 'за каждые 5 футов пути в воде и за каждый галлон воды, вылитый на него, — 1к6 холодом'),
        ],
        actions: [
            multi(['burn', 2]),
            hit('burn', 'Ожог', 6, [['2d6 + 3', 'fire']], { note: 'цель загорается: 1к4 огнём в начале каждого своего хода, погасить — действием' }),
            after('aura-harm', 'Огненная аура', [['1d10', 'fire']], 'каждому в 10 футах в конце его хода; и тому, в чьё пространство он вошёл впервые за ход'),
            after('fire', 'Цель горит', [['1d4', 'fire']], 'в начале каждого хода загоревшегося, пока не погасит действием'),
        ],
    },
    {
        alt: 'water-elemental', page: 322, srd: true, ac: 14, hp: '12d10 + 48', hpAvg: 114, speed: { walk: 30, swim: 90 }, ab: [18, 14, 18, 5, 10, 8], res: ['acid', 'fire'], imm: ['poi'],
        cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60 }, langs: ['aquan'], cr: 5,
        traits: [
            trait('freeze', 'Замерзание', 'получил урон холодом — скорость на 20 футов меньше до конца своего следующего хода'),
            trait('form', 'Облик воды', 'входит в пространство врага и может там остаться; проходит через щель шириной в дюйм'),
        ],
        actions: [
            multi(['slam', 2]),
            hit('slam', 'Удар', 7, [['2d8 + 4', 'blunt']], { down: 'medium' }),
            save('whelm', 'Поглощение', 'str', 15, [['4d8 + 4', 'blunt']], { half: true, recharge: 4, grab: ['large', 14, 'restrained'], note: 'каждый в его пространстве; схваченный задыхается, если не дышит водой; держит одного Большого или двоих поменьше; сосед вытаскивает действием: Сила (Атлетика) Сл 14; успех — только половина урона' }),
            after('drown', 'Держит в воде', [['2d8', 'blunt']], 'в начале каждого хода элементаля: каждому, кого держит'),
        ],
    },
    {
        alt: 'dust-mephit', page: 206, srd: true, ac: 12, hp: '5d6', hpAvg: 17, speed: { walk: 30, fly: 30 }, ab: [5, 14, 10, 9, 11, 10], skills: { perception: 2, stealth: 4 }, imm: ['poi'],
        vuln: ['fire'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['auran', 'terran'], cr: .5,
        magic: { ab: 'cha', dc: 10, comp: 'без компонентов', list: { 1: ['sleep'] } },
        traits: [
            BURST('умирая, рассыпается пылью: каждый в 5 футах спасается Ловкостью Сл 10, провал — 2к4 дробящим, успех — половина', { near: 5, save: { ab: 'dex', dc: 10, half: true }, dmg: [['2d4', 'blunt']] }),
        ],
        actions: [
            hit('claw', 'Коготь', 4, [['1d4 + 2', 'slash']]),
            save('breath', 'Слепящее дыхание', 'dex', 10, [], { recharge: 6, area: { shape: 'cone', size: 15 }, cond: [{ id: 'blinded', dur: '1 round' }], note: 'провал — ослеплён до конца следующего хода мефита' }),
        ],
    },
    {
        alt: 'ice-mephit', page: 206, srd: true, ac: 11, hp: '6d6', hpAvg: 21, speed: { walk: 30, fly: 30 }, ab: [7, 13, 10, 9, 11, 12], skills: { perception: 2, stealth: 3 },
        imm: ['cold', 'poi'], vuln: ['fire'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['aquan', 'auran'], cr: .5,
        magic: { ab: 'cha', comp: 'без компонентов', list: { 1: ['fog-cloud'] } },
        traits: [
            BURST('умирая, взрывается льдом: каждый в 5 футах спасается Телосложением Сл 10, провал — 2к4 холодом, успех — половина', { near: 5, save: { ab: 'con', dc: 10, half: true }, dmg: [['2d4', 'cold']] }),
        ],
        actions: [
            hit('claw', 'Коготь', 3, [['1d4 + 1', 'slash'], ['1d4', 'cold']]),
            save('breath', 'Ледяное дыхание', 'con', 10, [['3d4', 'cold']], { half: true, recharge: 6, area: { shape: 'cone', size: 15 } }),
        ],
    },
    {
        alt: 'magma-mephit', page: 207, srd: true, ac: 11, hp: '4d6 + 4', hpAvg: 18, speed: { walk: 30, fly: 30 }, ab: [8, 12, 12, 7, 10, 10], skills: { stealth: 3 }, imm: ['fire', 'poi'],
        vuln: ['cold'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['ignan', 'terran'], cr: .5,
        traits: [
            BURST('умирая, взрывается лавой: каждый в 5 футах спасается Ловкостью Сл 11, провал — 2к6 огнём, успех — половина', { near: 5, save: { ab: 'dex', dc: 11, half: true }, dmg: [['2d6', 'fire']] }),
        ],
        actions: [
            hit('claw', 'Коготь', 3, [['1d4 + 1', 'slash'], ['1d6', 'fire']]),
            save('breath', 'Огненное дыхание', 'dex', 11, [['2d6', 'fire']], { half: true, recharge: 6, area: { shape: 'cone', size: 15 } }),
        ],
    },
    {
        alt: 'mud-mephit', page: 207, ac: 11, hp: '3d6 + 3', hpAvg: 13, speed: { walk: 20, fly: 20, swim: 20 }, ab: [8, 12, 12, 9, 11, 7], skills: { stealth: 3 }, imm: ['poi'],
        cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['aquan', 'terran'], cr: .25,
        traits: [
            BURST('умирая, взрывается липкой грязью: каждый в 5 футах спасается Ловкостью Сл 11 или опутан до конца своего следующего хода', { near: 5, save: { ab: 'dex', dc: 11 }, cond: ['restrained'] }),
        ],
        actions: [
            hit('slam', 'Удар', 3, [['1d6 + 1', 'blunt']]),
            save('breath', 'Грязевая отрыжка', 'dex', 11, [], { recharge: 6, range: 15, cond: [{ id: 'restrained', dur: '1 round' }], note: 'одно видимое существо: провал — опутано до конца следующего хода мефита' }),
        ],
    },
    {
        alt: 'smoke-mephit', page: 208, ac: 12, hp: '3d6 + 3', hpAvg: 13, speed: { walk: 30, fly: 30 }, ab: [6, 14, 12, 10, 10, 11], skills: { perception: 2, stealth: 4 }, imm: ['fire', 'poi'],
        cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['auran', 'ignan'], cr: .25,
        traits: [
            BURST('умирая, расходится дымом: каждый в 5 футах спасается Телосложением Сл 11 или отравлен до конца своего следующего хода', { near: 5, save: { ab: 'con', dc: 11 }, cond: ['poisoned'] }),
        ],
        actions: [
            hit('claw', 'Коготь', 4, [['1d4 + 2', 'slash']]),
            save('breath', 'Дыхание золой', 'dex', 11, [], { recharge: 6, range: 15, cond: [{ id: 'blinded', dur: '1 round' }], note: 'одно видимое существо: провал — ослеплено до конца следующего хода мефита' }),
        ],
    },
    {
        alt: 'steam-mephit', page: 208, srd: true, ac: 10, hp: '5d6', hpAvg: 17, speed: { walk: 30, fly: 30 }, ab: [5, 11, 10, 11, 10, 12], skills: { stealth: 2 }, imm: ['fire', 'poi'],
        cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60 }, langs: ['aquan', 'ignan'], cr: .25,
        traits: [
            trait('blur', 'Размытый образ', 'атаки по нему с помехой, пока он дееспособен'),
            BURST('умирая, взрывается паром: каждый в 5 футах спасается Ловкостью Сл 10, провал — 2к4 огнём, успех — половина', { near: 5, save: { ab: 'dex', dc: 10, half: true }, dmg: [['2d4', 'fire']] }),
        ],
        actions: [
            hit('claw', 'Коготь', 2, [['1d4', 'slash'], ['1d4', 'fire']]),
            save('breath', 'Паровое дыхание', 'con', 10, [['2d4', 'fire']], { half: true, recharge: 6, area: { shape: 'cone', size: 15 }, note: 'провал — ещё и скорость на 10 футов меньше до конца следующего хода мефита; вода от этого огня не спасает' }),
        ],
    },
    {
        alt: 'magmin', page: 200, srd: true, ac: 14, hp: '3d6 + 3', hpAvg: 13, speed: { walk: 30 }, ab: [7, 15, 12, 8, 11, 10], imm: ['fire'], senses: { darkvision: 60 }, langs: ['ignan'],
        cr: .5,
        traits: [
            BURST('умирая, взрывается: каждый в 10 футах спасается Ловкостью Сл 11, провал — 2к6 огнём, успех — половина', { near: 10, save: { ab: 'dex', dc: 11, half: true }, dmg: [['2d6', 'fire']] }),
        ],
        actions: [
            hit('touch', 'Касание', 4, [['2d4 + 2', 'fire']], { note: 'цель загорается: 1к4 огнём в начале каждого своего хода, погасить — действием' }),
            after('fire', 'Цель горит', [['1d4', 'fire']], 'в начале каждого хода загоревшегося, пока не погасит действием'),
        ],
        bonus: [act('flame', 'Вспыхнуть или погаснуть', 'bonus', 'горит: яркий свет 10 футов и тусклый ещё 10')],
    },
    {
        alt: 'gargoyle', page: 128, srd: true, ac: 15, hp: '9d8 + 27', hpAvg: 67, speed: { walk: 30, fly: 60 }, ab: [15, 11, 16, 6, 11, 7], skills: { stealth: 4 }, imm: ['poi'],
        cimm: ['exhaustion', 'petrified', 'poisoned'], senses: { darkvision: 60 }, langs: ['terran'], cr: 2, init: 2,
        traits: [FLYBY],
        actions: [multi(['claw', 2]), hit('claw', 'Коготь', 4, [['2d4 + 2', 'slash']])],
    },
    {
        alt: 'water-weird', page: 323, ac: 13, hp: '10d10 + 10', hpAvg: 65, speed: { walk: 5, swim: 60 }, ab: [17, 16, 13, 11, 10, 10], res: ['fire'], imm: ['poi'],
        cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { blindsight: 30 }, cr: 3, note: 'понимает первичный, но не говорит',
        traits: [trait('invisible', 'Невидим в воде', 'пока целиком под водой'), trait('bound', 'Привязан к воде', 'умирает, если покинет свою воду или её не станет')],
        actions: [hit('surge', 'Водяной вал', 5, [['3d6 + 3', 'cold']], { reach: 10, grab: ['medium', 13, 'restrained'] })],
    },
    {
        alt: 'salamander', page: 267, srd: true, ac: 15, hp: '12d10 + 24', hpAvg: 90, speed: { walk: 30, climb: 30 }, ab: [18, 14, 15, 11, 10, 12], imm: ['fire'], vuln: ['cold'],
        senses: { darkvision: 60 }, langs: ['ignan'], cr: 5,
        traits: [trait('aura', 'Огненная аура', 'в конце каждого её хода 2к6 огнём тем в 5 футах, кого она выберет (плитка «Огненная аура»)')],
        actions: [
            ...either([['spear', 2]], [['spear', 1], ['constrict', 1]]),
            hit('spear', 'Огненное копьё', 7, [['2d8 + 4', 'pierce'], ['2d6', 'fire']], { far: [20, 60] }),
            save('constrict', 'Сжатие', 'str', 15, [['2d6 + 4', 'blunt'], ['2d6', 'fire']], { grab: ['large', 14, 'restrained'], note: 'одна видимая цель в 10 футах' }),
            after('aura-harm', 'Огненная аура', [['2d6', 'fire']], 'в конце её хода тем в 5 футах, кого выберет'),
        ],
    },
    {
        alt: 'xorn', page: 338, srd: true, ac: 19, hp: '8d8 + 48', hpAvg: 84, speed: { walk: 20, burrow: 20 }, ab: [17, 10, 22, 11, 10, 11], skills: { perception: 6, stealth: 6 }, imm: ['poi'],
        cimm: ['paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60, tremorsense: 60 }, langs: ['terran'], cr: 5,
        traits: [GLIDE, trait('sense', 'Чутьё на сокровища', 'точно знает, где в 60 футах драгоценные металлы и камни')],
        actions: [multi(['bite', 1], ['claw', 3]), hit('bite', 'Укус', 6, [['4d6 + 3', 'pierce']]), hit('claw', 'Коготь', 6, [['1d10 + 3', 'slash']])],
        bonus: [act('rush', 'Рывок к врагу', 'bonus', 'проходит или прорывает до своей скорости прямо к врагу, которого чует')],
    },
    {
        alt: 'galeb-duhr', page: 127, ac: 16, hp: '13d8 + 65', hpAvg: 123, speed: { walk: 15 }, ab: [20, 14, 20, 11, 12, 11], imm: ['poi'],
        cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'], senses: { darkvision: 60, tremorsense: 60 }, langs: ['terran'], cr: 6,
        traits: [RUN({ a: 'slam', down: 'large', dmg: ['2d6', 'blunt'] }), trait('roll', 'Катится', 'скорость 30 футов, когда катится, и 60 под гору')],
        actions: [
            hit('slam', 'Удар лавиной', 8, [['2d6 + 5', 'blunt']]),
            act('boulders', 'Оживить валуны', 'action', 'один или два валуна в 60 футах, которые видит: числа те же, но Интеллект и Харизма 1 и оживлять не умеют; ходят сразу после него и слушаются минуту', day(1)),
        ],
    },
    {
        alt: 'invisible-stalker', page: 180, srd: true, size: 'large', ac: 14, hp: '13d10 + 26', hpAvg: 97, speed: { walk: 50, fly: 50, hover: true }, ab: [16, 19, 14, 10, 15, 11],
        skills: { perception: 8, stealth: 10 }, res: ['blunt', 'pierce', 'slash'], imm: ['poi'],
        cimm: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'], senses: { darkvision: 60 }, langs: ['common', 'auran'], cr: 6, init: 7,
        traits: [trait('form', 'Облик воздуха', 'входит в пространство врага и может там остаться; проходит через щель шириной в дюйм'), trait('invisible', 'Невидимость', 'всегда невидим')],
        actions: [
            ...either([['swipe', 3]], [['swipe', 2], ['vortex', 1]]),
            hit('swipe', 'Удар ветром', 7, [['2d6 + 4', 'force']]),
            save('vortex', 'Вихрь', 'con', 14, [['1d8 + 3', 'snd']], { grab: ['large', 13], note: 'цель в его пространстве; пока держит, она не накладывает заклинаний со словами' }),
            after('vortex-harm', 'Вихрь держит', [['2d6', 'snd']], 'в начале каждого его хода: тому, кого держит'),
        ],
    },
    {
        alt: 'djinni', page: 99, srd: true, ac: 17, hp: '19d10 + 114', hpAvg: 218, speed: { walk: 30, fly: 90, hover: true }, ab: [21, 15, 22, 15, 16, 20], saves: { dex: 6, wis: 7 },
        imm: ['elec', 'snd'], senses: { darkvision: 120 }, langs: ['auran'], cr: 11,
        magic: { ab: 'cha', dc: 17, mod: 5, list: { 0: ['detect-evil-and-good', 'detect-magic'], 2: ['create-food-and-water', 'tongues', 'wind-walk'], 1: ['creation', 'gaseous-form', 'invisibility', 'major-image', 'plane-shift'] } },
        traits: [REBORN('elemental'), MAGIC_RES, trait('wishes', 'Желания', 'с вероятностью 30 из 100 знает «Желание» и накладывает его только по просьбе не-джинна; трижды — и больше год не может')],
        actions: [
            ...mix(3, 'blade', 'bolt'),
            hit('blade', 'Грозовой клинок', 9, [['2d6 + 5', 'slash'], ['2d6', 'elec']]),
            shot('bolt', 'Грозовой снаряд', 9, 120, [['3d8', 'snd']], { down: 'large' }),
            save('create-whirlwind', 'Создать вихрь', 'str', 17, [], { range: 120, area: { shape: 'cylinder', size: 20 }, cond: [{ id: 'restrained' }], note: 'столб высотой 60 футов, держит концентрацию; в начале своего хода двигает до 20 футов; кто в нём оказался: провал — опутан и летит с вихрем, повторяет спасбросок в конце каждого своего хода' }),
            after('whirlwind-harm', 'Вихрь держит', [['6d6', 'snd']], 'в начале каждого хода опутанного вихрем'),
        ],
    },
    {
        alt: 'efreeti', page: 109, srd: true, ac: 17, hp: '17d10 + 119', hpAvg: 212, speed: { walk: 40, fly: 60, hover: true }, ab: [22, 12, 24, 16, 15, 19], saves: { wis: 6, cha: 8 },
        imm: ['fire'], senses: { darkvision: 120 }, langs: ['ignan'], cr: 11,
        magic: { ab: 'cha', dc: 16, mod: 4, list: { 0: ['detect-magic', 'elementalism'], 1: ['gaseous-form', 'invisibility', 'major-image', 'plane-shift', 'tongues', 'wall-of-fire@7'] } },
        traits: [REBORN('elemental'), MAGIC_RES, trait('wishes', 'Желания', 'с вероятностью 30 из 100 знает «Желание» и накладывает его только по просьбе не-джинна; трижды — и больше год не может')],
        actions: [...mix(3, 'blade', 'flame'), hit('blade', 'Раскалённый клинок', 10, [['2d6 + 6', 'slash'], ['2d12', 'fire']]), shot('flame', 'Метнуть пламя', 8, 120, [['7d6', 'fire']])],
    },
    {
        alt: 'dao', page: 89, ac: 18, hp: '16d10 + 112', hpAvg: 200, speed: { walk: 30, burrow: 30, fly: 30, hover: true }, ab: [23, 12, 24, 12, 13, 18], saves: { dex: 5, wis: 5 },
        cimm: ['petrified'], senses: { darkvision: 120 }, langs: ['terran'], cr: 11,
        magic: { ab: 'cha', dc: 16, mod: 4, list: { 0: ['detect-evil-and-good', 'detect-magic', 'stone-shape'], 1: ['gaseous-form', 'invisibility', 'move-earth', 'passwall', 'plane-shift', 'tongues', 'wall-of-stone'] } },
        traits: [
            GLIDE,
            REBORN('elemental'),
            MAGIC_RES,
            trait('wishes', 'Желания', 'с вероятностью 30 из 100 знает «Желание» и накладывает его только по просьбе не-джинна; трижды — и больше год не может'),
        ],
        actions: [
            ...either([['maul', 3]], [['burst', 2]]),
            hit('maul', 'Каменный молот', 10, [['4d6 + 6', 'blunt']], { down: 'large' }),
            shot('burst', 'Взрыв земли', 10, 120, [['2d8 + 6', 'blunt']], { note: 'и взрыв вокруг цели: каждый в 10 футах, и она тоже, спасается Ловкостью Сл 16 или получает 3к6 звуком (плитка «Осколки»)' }),
            { ...save('shards', 'Осколки', 'dex', 16, [['3d6', 'snd']], { note: 'каждый в 10 футах от цели «Взрыва земли», и она тоже' }), cost: 'free' },
        ],
    },
    {
        alt: 'marid', page: 203, ac: 17, hp: '17d10 + 136', hpAvg: 229, speed: { walk: 30, fly: 60, swim: 90 }, ab: [22, 12, 26, 18, 17, 18], saves: { dex: 5, cha: 8 },
        res: ['acid', 'cold', 'elec'], senses: { blindsight: 30, darkvision: 120 }, langs: ['aquan'], cr: 11, init: 5,
        magic: { ab: 'cha', dc: 16, mod: 4, list: { 0: ['create-or-destroy-water', 'detect-evil-and-good', 'detect-magic', 'purify-food-and-drink'], 1: ['control-water', 'gaseous-form', 'invisibility', 'plane-shift', 'tongues'] } },
        traits: [AMPHIBIOUS, REBORN('elemental'), trait('wishes', 'Желания', 'с вероятностью 30 из 100 знает «Желание» и накладывает его только по просьбе не-джинна; трижды — и больше год не может')],
        actions: [
            multi(['lash', 3]),
            hit('lash', 'Водяной хлыст', 10, [['2d8 + 6', 'slash'], ['2d8', 'cold']], { reach: 15 }),
            save('water-jet', 'Струя воды', 'dex', 18, [['9d6', 'cold']], { half: true, area: { shape: 'line', size: 60 }, down: 'huge', note: 'линия шириной 10 футов; провал — ещё и отлетает до 20 футов; успех — только половина урона' }),
        ],
        bonus: [act('veil', 'Туманная завеса', 'bonus', 'накладывает «Туманное облако»: держит концентрацию', { recharge: 5, range: 120, area: { shape: 'sphere', size: 20 } })],
    },
];
