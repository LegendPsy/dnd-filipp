// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/avernus.js
import { feat, langAny, toolPick, named, TALK } from './common.js';
import { phb } from './phb.js';
const b = { book: 'bgdia' };
const base = (id) => (phb.find((x) => x.id === id)).feats[0];
export const avernus = [
    {
        ...b, id: 'baldurs-gate-entertainer', n: 'Артист Врат Балдура', en: "Baldur's Gate Entertainer", skills: ['acrobatics', 'performance'], tools: ['disguise-kit'],
        choose: [toolPick('bg-entertainer-music', 'music', 'Музыкальный инструмент')],
        equip: [{ any: 'music' }, named('Подарок от поклонницы (любовное письмо, локон волос или безделушка)'), { id: 'costume-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [base('entertainer'), feat('backstage-pass', 'Пропуск за кулисы', TALK)],
    },
    {
        ...b, id: 'faceless', n: 'Безликий', en: 'Faceless', skills: ['intimidation', 'deception'], tools: ['disguise-kit'], choose: [langAny('faceless-lang')],
        equip: [{ id: 'disguise-kit' }, { id: 'costume-clothes' }, { id: 'pouch' }], gold: '10 gp', feats: [feat('two-personas', 'Две личности', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-urchin', n: 'Беспризорник Врат Балдура', en: "Baldur's Gate Urchin", skills: ['sleight', 'stealth'], tools: ['thieves-tools', 'disguise-kit'],
        equip: [{ id: 'small-knife' }, named('Карта города, в котором вы выросли'), named('Ручная мышь'), named('Безделушка в память о родителях'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('urchin'), feat('lamplighter-ties', 'Связи с Привратниками')],
    },
    {
        ...b, id: 'baldurs-gate-noble', n: 'Благородный Врат Балдура', en: "Baldur's Gate Noble", skills: ['history', 'persuasion'],
        choose: [toolPick('bg-noble-gaming', 'gaming', 'Игровой набор'), langAny('bg-noble-lang')],
        equip: [{ id: 'fine-clothes' }, { id: 'signet-ring' }, named('Свиток с генеалогическим древом'), { id: 'pouch' }],
        gold: '25 gp', feats: [feat('patrician', 'Патриар', TALK)], alt: [base('noble')],
    },
    {
        ...b, id: 'baldurs-gate-guild-artisan', n: 'Гильдейский ремесленник Врат Балдура', en: "Baldur's Gate Guild Artisan", skills: ['insight', 'persuasion'],
        choose: [toolPick('bg-guild-artisan-tool', 'artisan', 'Ремесленные инструменты'), langAny('bg-guild-artisan-lang')],
        equip: [{ any: 'artisan' }, named('Рекомендательное письмо из гильдии'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [base('guild-artisan'), feat('professional-ties', 'Профессиональные связи', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-sailor', n: 'Моряк Врат Балдура', en: "Baldur's Gate Sailor", skills: ['athletics', 'perception'], tools: ['navigators-tools', 'vehicles-water'],
        equip: [{ id: 'club' }, { id: 'silk-rope' }, named('Талисман (кроличья лапка, камень с дыркой)'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('sailor'), feat('smugglers-instinct', 'Чутьё контрабандиста')],
    },
    {
        ...b, id: 'baldurs-gate-sage', n: 'Мудрец Врат Балдура', en: "Baldur's Gate Sage", skills: ['arcana', 'history'], choose: [langAny('bg-sage-langs', 2)],
        equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'small-knife' }, named('Письмо от погибшего коллеги с вопросом, на который вы пока не можете ответить'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('sage'), feat('rumormonger', 'Собиратель слухов', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-folk-hero', n: 'Народный герой Врат Балдура', en: "Baldur's Gate Folk Hero", skills: ['survival', 'animals'], tools: ['vehicles-land'],
        choose: [toolPick('bg-folk-hero-tool', 'artisan', 'Ремесленные инструменты')],
        equip: [{ any: 'artisan' }, { id: 'shovel' }, { id: 'iron-pot' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('folk-hero'), feat('class-vengeance', 'Классовая месть', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-hermit', n: 'Отшельник Врат Балдура', en: "Baldur's Gate Hermit", skills: ['medicine', 'religion'], tools: ['herbalism-kit'], choose: [langAny('bg-hermit-lang')],
        equip: [named('Контейнер для свитков с молитвами и изысканиями'), { id: 'blanket' }, { id: 'common-clothes' }, { id: 'herbalism-kit' }],
        gold: '5 gp', feats: [base('hermit'), feat('real-city', 'Настоящий город')],
    },
    {
        ...b, id: 'baldurs-gate-criminal', n: 'Преступник Врат Балдура', en: "Baldur's Gate Criminal", skills: ['deception', 'stealth'], tools: ['thieves-tools'],
        choose: [toolPick('bg-criminal-gaming', 'gaming', 'Игровой набор')],
        equip: [{ id: 'crowbar' }, named('Комплект обычной тёмной одежды с капюшоном'), { id: 'pouch' }],
        gold: '15 gp', feats: [base('criminal'), feat('criminal-ties', 'Преступные связи', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-acolyte', n: 'Прислужник Врат Балдура', en: "Baldur's Gate Acolyte", skills: ['insight', 'religion'], choose: [langAny('bg-acolyte-langs', 2)],
        equip: [{ any: 'holy-symbol' }, { or: [[named('Молитвенник')], [named('Молитвенный барабан')]] }, named('5 палочек благовоний'), { id: 'vestments' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [base('acolyte'), feat('religious-community', 'Религиозная община')],
    },
    {
        ...b, id: 'baldurs-gate-soldier', n: 'Солдат Врат Балдура', en: "Baldur's Gate Soldier", skills: ['athletics', 'intimidation'], tools: ['vehicles-land'],
        choose: [toolPick('bg-soldier-gaming', 'gaming', 'Игровой набор')],
        equip: [named('Знак отличия'), named('Трофей с убитого врага (кинжал, сломанный клинок или кусок знамени)'), { or: [[{ id: 'dice-set' }], [{ id: 'playing-card-set' }]] }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('soldier'), feat('city-guard', 'Городской стражник')], alt: [feat('honesty-sense', 'Чутьё на честность', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-outlander', n: 'Чужеземец Врат Балдура', en: "Baldur's Gate Outlander", skills: ['athletics', 'survival'],
        choose: [toolPick('bg-outlander-music', 'music', 'Музыкальный инструмент'), langAny('bg-outlander-lang')],
        equip: [{ id: 'quarterstaff' }, { id: 'hunting-trap' }, named('Трофей с убитого животного'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [base('outlander'), feat('immigrant-experience', 'Опыт иммигранта', TALK)],
    },
    {
        ...b, id: 'baldurs-gate-charlatan', n: 'Шарлатан Врат Балдура', en: "Baldur's Gate Charlatan", skills: ['sleight', 'deception'], tools: ['disguise-kit', 'forgery-kit'],
        equip: [
            { id: 'fine-clothes' }, { id: 'disguise-kit' },
            { or: [[named('Десять запечатанных бутылей с подкрашенной жидкостью')], [named('Набор шулерских костей')], [named('Колода краплёных карт')], [named('Кольцо с печатью воображаемого герцога')]] },
            { id: 'pouch' },
        ],
        gold: '15 gp', feats: [base('charlatan'), feat('missing-heir', 'Пропавший наследник', TALK)],
    },
];
