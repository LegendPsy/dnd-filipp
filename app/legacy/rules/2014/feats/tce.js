// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/feats/tce.js
import { FIGHTER_STYLES } from '../options/fighting-styles.js';
import { invocations } from '../options/invocations.js';
import { AB6, ALL_LISTS, abPick, half, sp, cantrip, spellPick, expertise } from './parts.js';
const FREE_INVOCATIONS = invocations.filter((o) => !o.lvl && !o.pre).map((o) => o.id);
export const tce = [
    { id: 'artificer-initiate', n: 'Посвящённый в изобретательство', en: 'Artificer Initiate', book: 'tce', page: 79,
        choose: [
            spellPick('artificer-initiate-cantrip', 'Заговор изобретателя', { lists: ['artificer'], lvl: [0] }, { ab: 'int' }),
            spellPick('artificer-initiate-spell', 'Заклинание изобретателя 1 круга', { lists: ['artificer'], lvl: [1] }, { ab: 'int', use: 'long', slots: true }),
            { id: 'artificer-initiate-tool', n: 'Инструменты ремесленника', from: { tools: 'artisan' } },
        ],
        note: 'выбранными инструментами можно пользоваться как фокусировкой для любого заклинания, которое вы накладываете Интеллектом' },
    { id: 'chef', n: 'Шеф-повар', en: 'Chef', book: 'tce', page: 79, asi: half('con', 'wis'),
        mods: [{ k: 'prof.tool.cooks-utensils' }, { k: 'say.rest-short', v: 'ваша еда лечит каждого, кто тратит кости хитов: ещё 1к8' }, { k: 'say.rest-long', v: 'приготовьте угощения: по числу бонуса мастерства' }],
        acts: [
            { id: 'chef-meal', n: 'Шеф-повар: еда на отдыхе', cost: 'free', when: 'rest-short', restHd: true, use: { n: 1, on: 'short' }, tgt: { n: 'pb + 4', self: true }, heal: '1d8', note: 'конец короткого отдыха: каждый, кто поел и потратил на лечение хотя бы одну кость хитов, восстанавливает ещё 1к8; хватает на 4 + бонус мастерства существ' },
            {
                id: 'chef-treats', n: 'Шеф-повар: угощения', cost: '1 h', tgt: { self: 'only' }, eff: {
                    id: 'chef-treats', dur: '8 h', end: 'used-up',
                    acts: [{ id: 'chef-treat', n: 'Съесть угощение', cost: 'bonus', use: { n: 'pb', on: 'never' }, tgt: { n: 1, self: true }, thp: 'pb', note: 'временные хиты, равные бонусу мастерства повара; съесть может любое существо, своим бонусным действием' }],
                },
                note: 'час работы или конец продолжительного отдыха: угощений по числу бонуса мастерства, годны 8 часов',
            },
        ],
        note: 'на коротком отдыхе еда на 4 + бонус мастерства существ: тратящий кости хитов восстанавливает ещё 1к8; за час или на продолжительном отдыхе — угощения по числу бонуса мастерства (8 часов): бонусным действием съесть одно — временные хиты, равные бонусу мастерства' },
    { id: 'crusher', n: 'Крушитель', en: 'Crusher', book: 'tce', page: 79, asi: half('str', 'con'),
        acts: [
            { id: 'crusher-push', n: 'Крушитель: сдвинуть', cost: 'free', when: 'my-hit', if: 'type:blunt', turnOnce: 'crusher', note: 'цель (не больше чем на размер крупнее вас) сдвигается на 5 футов в свободное место' },
            { id: 'crusher-crit', n: 'Крушитель: крит', cost: 'free', when: 'crit', if: 'type:blunt', eff: { id: 'crusher-crit', dur: '1 round', end: 'turn-start', foe: {}, mods: [{ k: 'adv.attack', if: 'foe:crusher-crit' }] }, note: 'атаки по цели с преимуществом до начала вашего следующего хода' },
        ],
        note: 'раз в ход, попав атакой с дробящим уроном: сдвинуть цель (не больше чем на размер крупнее вас) на 5 футов; критическое попадание дробящим — атаки по цели с преимуществом до начала вашего следующего хода' },
    { id: 'eldritch-adept', n: 'Адепт таинств', en: 'Eldritch Adept', book: 'tce', page: 79, pre: { cast: 'class' },
        choose: [
            { id: 'eldritch-adept-invocation', n: 'Воззвание', from: { grp: 'invocation', only: FREE_INVOCATIONS, onlyNot: 'warlock' }, ab: '$eldritch-adept-ab.ab', swap: 'level' },
            abPick('eldritch-adept-ab'),
        ],
        note: 'одно воззвание колдуна без требований (воззвание с требованием — только колдуну, который ему отвечает); на каждом новом уровне можно заменить' },
    { id: 'fey-touched', n: 'Затронутый феями', en: 'Fey Touched', book: 'tce', page: 79, asi: half('int', 'wis', 'cha'),
        spells: [sp('misty-step', '$fey-touched', 'long', true)],
        choose: [spellPick('fey-touched-spell', 'Заклинание I круга (прорицание или очарование)', { lists: ALL_LISTS, lvl: [1], school: ['divination', 'enchantment'] }, { ab: '$fey-touched', use: 'long', slots: true })] },
    { id: 'fighting-initiate', n: 'Посвящённый в боевое искусство', en: 'Fighting Initiate', book: 'tce', page: 80, pre: { prof: 'weapon.martial' },
        choose: [{ id: 'fighting-initiate-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: FIGHTER_STYLES }, swap: 'asi' }],
        note: 'стиль, которого у вас ещё нет; на уровне с увеличением характеристик можно заменить' },
    { id: 'gunner', n: 'Знаток огнестрельного оружия', en: 'Gunner', book: 'tce', page: 80, asi: half('dex'),
        mods: [{ k: 'prof.weapon.firearm' }, { k: 'loading.none', if: 'weapon:firearm' }, { k: 'range.near', if: 'atk:ranged' }],
        note: 'враг в 5 футах не даёт помехи на дальнобойные атаки' },
    { id: 'metamagic-adept', n: 'Адепт метамагии', en: 'Metamagic Adept', book: 'tce', page: 80, pre: { cast: 'class' },
        choose: [{ id: 'metamagic-adept-options', n: 'Два варианта метамагии', from: { grp: 'metamagic' }, count: 2, swap: 'asi' }],
        res: [{ id: 'metamagic-adept-points', n: 'Единицы чародейства (только на метамагию)', max: 2, on: 'long' }],
        note: 'на заклинание — только один вариант метамагии, если вариант не говорит иного' },
    { id: 'piercer', n: 'Пронзатель', en: 'Piercer', book: 'tce', page: 80, asi: half('str', 'dex'),
        mods: [{ k: 'crit.dice', v: 1, if: 'type:pierce' }],
        acts: [{ id: 'piercer-reroll', cost: 'free', when: 'my-dmg', if: 'type:pierce', turnOnce: 'piercer', hook: 'reroll-die', note: 'одна кость колющего урона заново, новое число остаётся' }],
        note: 'раз в ход, попав атакой с колющим уроном: перебросить одну кость урона (берёте новое); критическое попадание колющим — ещё одна кость урона' },
    { id: 'poisoner', n: 'Отравитель', en: 'Poisoner', book: 'tce', page: 80,
        mods: [{ k: 'ignore.res.poi' }, { k: 'prof.tool.poisoners-kit' }],
        acts: [{
                id: 'poisoner-brew', n: 'Отравитель: сильный яд', cost: '1 h', pay: [{ gp: 50 }], tgt: { self: 'only' },
                eff: {
                    id: 'poisoner-brew', dur: 'disp', end: 'used-up',
                    acts: [{
                            id: 'poisoner-coat', n: 'Нанести сильный яд', cost: 'bonus', use: { n: 'pb', on: 'never' }, tgt: { self: 'only' },
                            eff: { id: 'poisoner-coat', dur: '1 min', acts: [{ id: 'poisoner-hit', n: 'Сильный яд на оружии', cost: 'auto', when: 'my-hit', next: true, if: 'atk:weapon & !atk:unarmed', save: { ab: 'con', dc: 14 }, dmg: [{ d: '2d8', t: 'poi' }], cond: [{ id: 'poisoned', dur: 'next-turn-end' }], note: 'существо получило урон: провал — 2к8 ядом и отравлено до конца вашего следующего хода' }] },
                            note: 'одна доза на оружие или боеприпас; держится минуту или до попадания',
                        }],
                },
                note: 'час работы с набором отравителя и 50 зм материалов из кошелька: доз по числу бонуса мастерства',
            }],
        note: 'любой яд наносите на оружие бонусным действием; час работы с набором отравителя и 50 зм материалов: доз сильного яда по числу бонуса мастерства; на оружии держится минуту или до попадания; раненый — спасбросок Телосложения Сл 14 или 2к8 ядом и отравлен до конца вашего следующего хода' },
    { id: 'shadow-touched', n: 'Затронутый тенью', en: 'Shadow Touched', book: 'tce', page: 80, asi: half('int', 'wis', 'cha'),
        spells: [sp('invisibility', '$shadow-touched', 'long', true)],
        choose: [spellPick('shadow-touched-spell', 'Заклинание I круга (иллюзия или некромантия)', { lists: ALL_LISTS, lvl: [1], school: ['illusion', 'necromancy'] }, { ab: '$shadow-touched', use: 'long', slots: true })] },
    { id: 'skill-expert', n: 'Эксперт в навыке', en: 'Skill Expert', book: 'tce', page: 80, asi: half(...AB6),
        choose: [{ id: 'skill-expert-skill', n: 'Навык', from: { skills: 'any' } }, expertise('skill-expert-expertise')],
        note: 'компетентность — в навыке, которым вы уже владеете и в котором ещё нет удвоенного бонуса' },
    { id: 'slasher', n: 'Рубака', en: 'Slasher', book: 'tce', page: 81, asi: half('str', 'dex'),
        acts: [
            { id: 'slasher-slow', n: 'Рубака: замедлить', cost: 'free', when: 'my-hit', if: 'type:slash', turnOnce: 'slasher', eff: { id: 'slasher-slow', dur: '1 round', end: 'turn-start', foe: {} }, note: 'скорость цели −10 футов до начала вашего следующего хода' },
            { id: 'slasher-crit', n: 'Рубака: крит', cost: 'free', when: 'crit', if: 'type:slash', eff: { id: 'slasher-crit', dur: '1 round', end: 'turn-start', foe: {} }, note: 'у цели помеха на все атаки до начала вашего следующего хода' },
        ],
        note: 'раз в ход, попав атакой с рубящим уроном: скорость цели −10 футов до начала вашего следующего хода; критическое попадание рубящим — у цели помеха на все атаки до начала вашего следующего хода' },
    { id: 'telekinetic', n: 'Телекинетик', en: 'Telekinetic', book: 'tce', page: 81, asi: half('int', 'wis', 'cha'),
        spells: [{ ...cantrip('mage-hand', '$telekinetic'), alter: [{ k: 'comp', v: 'VS' }], say: 'руку можно сделать невидимой; знали заговор раньше — его дальность больше на 30 футов' }],
        acts: [{ id: 'telekinetic-shove', cost: 'bonus', range: 30, save: { ab: 'str', dc: '8 + pb + mod.$telekinetic' }, note: 'существо, которое вы видите: при провале сдвинуть на 5 футов к себе или от себя (можно провалить добровольно)' }],
        note: '«Волшебная рука» без вербального и соматического компонентов, рука может быть невидимой; если заговор уже был, его дальность +30 футов' },
    { id: 'telepathic', n: 'Телепат', en: 'Telepathic', book: 'tce', page: 81, asi: half('int', 'wis', 'cha'),
        spells: [{ ...sp('detect-thoughts', '$telepathic', 'long', true), say: 'раз в день без ячейки и без слов, жестов и материала' }],
        note: 'телепатически говорите с существом в 60 футах, которое видите, на известном вам языке (ответить так же оно не может); «Обнаружение мыслей» этой чертой — без ячейки и компонентов' },
];
