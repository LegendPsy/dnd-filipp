// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/phb.js
import { feat, langAny, toolPick, named, TALK } from './common.js';
const b = { book: 'phb' };
export const phb = [
    {
        ...b, id: 'entertainer', n: 'Артист', en: 'Entertainer', skills: ['acrobatics', 'performance'], tools: ['disguise-kit'],
        choose: [toolPick('entertainer-music', 'music', 'Музыкальный инструмент')],
        equip: [{ any: 'music' }, named('Подарок от поклонницы (любовное письмо, локон волос или безделушка)'), { id: 'costume-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('by-popular-demand', 'По многочисленным просьбам', TALK)],
    },
    {
        ...b, id: 'gladiator', n: 'Гладиатор', en: 'Gladiator', note: 'Разновидность артиста: вместо музыкального инструмента в снаряжении недорогое необычное оружие',
        skills: ['acrobatics', 'performance'], tools: ['disguise-kit'],
        choose: [toolPick('gladiator-music', 'music', 'Музыкальный инструмент')],
        equip: [{ or: [[{ id: 'trident' }], [{ id: 'net' }], [named('Другое недорогое необычное оружие')]] }, named('Подарок от поклонницы (любовное письмо, локон волос или безделушка)'), { id: 'costume-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('by-popular-demand-arena', 'По многочисленным просьбам', TALK)],
    },
    {
        ...b, id: 'urchin', n: 'Беспризорник', en: 'Urchin', skills: ['sleight', 'stealth'], tools: ['thieves-tools', 'disguise-kit'],
        equip: [{ id: 'small-knife' }, named('Карта города, в котором вы выросли'), named('Ручная мышь'), named('Безделушка в память о родителях'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('city-secrets', 'Городские тайны')],
    },
    {
        ...b, id: 'noble', n: 'Благородный', en: 'Noble', skills: ['history', 'persuasion'],
        choose: [toolPick('noble-gaming', 'gaming', 'Игровой набор'), langAny('noble-lang')],
        equip: [{ id: 'fine-clothes' }, { id: 'signet-ring' }, named('Свиток с генеалогическим древом'), { id: 'pouch' }],
        gold: '25 gp', feats: [feat('position-of-privilege', 'Привилегированность', TALK)],
        alt: [feat('retainers', 'Слуги')],
    },
    {
        ...b, id: 'knight', n: 'Рыцарь', en: 'Knight', note: 'Разновидность благородного: умение «Слуги» вместо «Привилегированности», один слуга — сквайр',
        skills: ['history', 'persuasion'],
        choose: [toolPick('knight-gaming', 'gaming', 'Игровой набор'), langAny('knight-lang')],
        equip: [{ id: 'fine-clothes' }, { id: 'signet-ring' }, named('Свиток с генеалогическим древом'), named('Знамя или подарок от леди (по желанию)'), { id: 'pouch' }],
        gold: '25 gp', feats: [feat('retainers-knight', 'Слуги')],
    },
    {
        ...b, id: 'guild-artisan', n: 'Гильдейский ремесленник', en: 'Guild artisan', skills: ['insight', 'persuasion'],
        choose: [toolPick('guild-artisan-tool', 'artisan', 'Ремесленные инструменты'), langAny('guild-artisan-lang')],
        equip: [{ any: 'artisan' }, named('Рекомендательное письмо из гильдии'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('guild-membership', 'Членство в гильдии', TALK)],
    },
    {
        ...b, id: 'guild-merchant', n: 'Гильдейский купец', en: 'Guild merchant',
        note: 'Разновидность гильдейского ремесленника: вместо ремесленных инструментов инструменты навигатора или ещё один язык; вместо инструментов в снаряжении может быть мул и телега',
        skills: ['insight', 'persuasion'],
        choose: [{
                id: 'guild-merchant-prof', n: 'Что освоил', from: {
                    opts: [
                        { id: 'artisan', n: 'Ремесленные инструменты', choose: [toolPick('guild-merchant-tool', 'artisan', 'Ремесленные инструменты')] },
                        { id: 'navigators', n: 'Инструменты навигатора', mods: [{ k: 'prof.tool.navigators-tools' }] },
                        { id: 'language', n: 'Ещё один язык', choose: [langAny('guild-merchant-extra-lang')] },
                    ],
                },
            }, langAny('guild-merchant-lang')],
        equip: [{ or: [[named('Мул и телега')], [{ any: 'artisan' }]] }, named('Рекомендательное письмо из гильдии'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('guild-membership-merchant', 'Членство в гильдии', TALK)],
    },
    {
        ...b, id: 'sailor', n: 'Моряк', en: 'Sailor', skills: ['athletics', 'perception'], tools: ['navigators-tools', 'vehicles-water'],
        equip: [{ id: 'club' }, { id: 'silk-rope' }, named('Талисман (кроличья лапка, камень с дыркой)'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('ships-passage', 'Поездка на корабле', TALK)], alt: [feat('bad-reputation-sailor', 'Дурная репутация', TALK)],
    },
    {
        ...b, id: 'pirate', n: 'Пират', en: 'Pirate', note: 'Разновидность моряка: умение «Дурная репутация» вместо «Поездки на корабле»',
        skills: ['athletics', 'perception'], tools: ['navigators-tools', 'vehicles-water'],
        equip: [{ id: 'club' }, { id: 'silk-rope' }, named('Талисман (кроличья лапка, камень с дыркой)'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('bad-reputation', 'Дурная репутация', TALK)],
    },
    {
        ...b, id: 'sage', n: 'Мудрец', en: 'Sage', skills: ['arcana', 'history'], choose: [langAny('sage-langs', 2)],
        equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'small-knife' }, named('Письмо от погибшего коллеги с вопросом, на который вы пока не можете ответить'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('researcher', 'Исследователь', TALK)],
    },
    {
        ...b, id: 'folk-hero', n: 'Народный герой', en: 'Folk hero', skills: ['survival', 'animals'], tools: ['vehicles-land'],
        choose: [toolPick('folk-hero-tool', 'artisan', 'Ремесленные инструменты')],
        equip: [{ any: 'artisan' }, { id: 'shovel' }, { id: 'iron-pot' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('rustic-hospitality', 'Деревенское гостеприимство', TALK)],
    },
    {
        ...b, id: 'hermit', n: 'Отшельник', en: 'Hermit', skills: ['medicine', 'religion'], tools: ['herbalism-kit'], choose: [langAny('hermit-lang')],
        equip: [named('Контейнер для свитков с молитвами и изысканиями'), { id: 'blanket' }, { id: 'common-clothes' }, { id: 'herbalism-kit' }],
        gold: '5 gp', feats: [feat('discovery', 'Откровение')],
    },
    {
        ...b, id: 'criminal', n: 'Преступник', en: 'Criminal', skills: ['deception', 'stealth'], tools: ['thieves-tools'],
        choose: [toolPick('criminal-gaming', 'gaming', 'Игровой набор')],
        equip: [{ id: 'crowbar' }, named('Комплект обычной тёмной одежды с капюшоном'), { id: 'pouch' }],
        gold: '15 gp', feats: [feat('criminal-contact', 'Криминальные связи', TALK)],
    },
    {
        ...b, id: 'spy', n: 'Шпион', en: 'Spy', note: 'Разновидность преступника: те же числа, шпионский уклон',
        skills: ['deception', 'stealth'], tools: ['thieves-tools'],
        choose: [toolPick('spy-gaming', 'gaming', 'Игровой набор')],
        equip: [{ id: 'crowbar' }, named('Комплект обычной тёмной одежды с капюшоном'), { id: 'pouch' }],
        gold: '15 gp', feats: [feat('criminal-contact-spy', 'Криминальные связи', TALK)],
    },
    {
        ...b, id: 'acolyte', n: 'Прислужник', en: 'Acolyte', skills: ['insight', 'religion'], choose: [langAny('acolyte-langs', 2)],
        equip: [{ any: 'holy-symbol' }, { or: [[named('Молитвенник')], [named('Молитвенный барабан')]] }, named('5 палочек благовоний'), { id: 'vestments' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('shelter-of-the-faithful', 'Приют для верующих', TALK)],
    },
    {
        ...b, id: 'soldier', n: 'Солдат', en: 'Soldier', skills: ['athletics', 'intimidation'], tools: ['vehicles-land'],
        choose: [toolPick('soldier-gaming', 'gaming', 'Игровой набор')],
        equip: [named('Знак отличия'), named('Трофей с убитого врага (кинжал, сломанный клинок или кусок знамени)'), { or: [[{ id: 'dice-set' }], [{ id: 'playing-card-set' }]] }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('military-rank', 'Воинское звание', TALK)],
    },
    {
        ...b, id: 'outlander', n: 'Чужеземец', en: 'Outlander', skills: ['athletics', 'survival'],
        choose: [toolPick('outlander-music', 'music', 'Музыкальный инструмент'), langAny('outlander-lang')],
        equip: [{ id: 'quarterstaff' }, { id: 'hunting-trap' }, named('Трофей с убитого животного'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('wanderer', 'Странник')],
    },
    {
        ...b, id: 'charlatan', n: 'Шарлатан', en: 'Charlatan', skills: ['sleight', 'deception'], tools: ['disguise-kit', 'forgery-kit'],
        equip: [
            { id: 'fine-clothes' }, { id: 'disguise-kit' },
            { or: [[named('Десять запечатанных бутылей с подкрашенной жидкостью')], [named('Набор шулерских костей')], [named('Колода краплёных карт')], [named('Кольцо с печатью воображаемого герцога')]] },
            { id: 'pouch' },
        ],
        gold: '15 gp', feats: [feat('false-identity', 'Поддельная личность', TALK)],
    },
];
