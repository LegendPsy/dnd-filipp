// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/ggr.js
import { feat, langAny, langOf, toolPick, named, MUSIC, ARTISAN, TALK } from './common.js';
const b = { book: 'ggr' };
const insignia = (g) => named(`Инсигния ${g}`);
export const ggr = [
    {
        ...b, id: 'azorius-functionary', n: 'Функционер Азориусов', en: 'Azorius Functionary', skills: ['insight', 'intimidation'], choose: [langAny('azorius-langs', 2)],
        equip: [insignia('Азориусов'), named('Свиток с текстом важного для вас закона'), named('Флакон синих чернил'), { id: 'ink-pen' }, { id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('law-representative', 'Представитель Закона', TALK)],
    },
    {
        ...b, id: 'boros-legionnaire', n: 'Легионер Боросов', en: 'Boros Legionnaire', skills: ['athletics', 'intimidation'],
        choose: [toolPick('boros-gaming', 'gaming', 'Игровой набор'), langOf('boros-lang', ['celestial', 'draconic', 'goblin', 'minotaur'])],
        equip: [named('Знак отличия Боросов'), named('Перо из крыла ангела'), named('Изодранная часть знамени Боросов'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '2 gp', feats: [feat('legion-station', 'Пункт легиона')],
    },
    {
        ...b, id: 'dimir-operative', n: 'Оперативник Димиров', en: 'Dimir Operative', skills: ['deception', 'stealth'], tools: ['disguise-kit'], choose: [langAny('dimir-lang')],
        equip: [insignia('Димиров'), { id: 'small-knife', n: 3 }, named('Комплект обычной тёмной одежды'), named('Стартовое снаряжение второстепенной гильдии')],
        feats: [feat('dimir-false-identity', 'Поддельная личность', TALK)],
    },
    {
        ...b, id: 'golgari-agent', n: 'Агент Голгари', en: 'Golgari Agent', skills: ['survival', 'nature'], tools: ['poisoners-kit'],
        choose: [langOf('golgari-lang', ['giant', 'elvish', 'kraul'])],
        equip: [insignia('Голгари'), { id: 'poisoners-kit' }, named('Питомец жук или паук'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('underground-paths', 'Подземные ходы')],
    },
    {
        ...b, id: 'gruul-anarch', n: 'Анарх Груулов', en: 'Gruul Anarch', skills: ['athletics', 'animals'], tools: ['herbalism-kit'],
        choose: [langOf('gruul-lang', ['giant', 'goblin', 'draconic', 'sylvan'])],
        equip: [insignia('Груулов'), { id: 'hunting-trap' }, { id: 'herbalism-kit' }, named('Череп кабана'), named('Шкура животного'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('ruins-refuge', 'Убежище среди руин')],
    },
    {
        ...b, id: 'izzet-engineer', n: 'Инженер Иззетов', en: 'Izzet Engineer', skills: ['arcana', 'investigation'],
        choose: [toolPick('izzet-tool', 'artisan', 'Ремесленные инструменты'), langOf('izzet-lang', ['vedalken', 'goblin', 'draconic'])],
        equip: [insignia('Иззетов'), { any: 'artisan' }, named('Обугленные и искривлённые остатки неудавшегося эксперимента'), { id: 'hammer' }, { id: 'block-and-tackle' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '5 gp', feats: [feat('urban-infrastructure', 'Городская инфраструктура')],
    },
    {
        ...b, id: 'orzhov-representative', n: 'Представитель Орзовов', en: 'Orzhov Representative', skills: ['intimidation', 'religion'], choose: [langAny('orzhov-langs', 2)],
        equip: [insignia('Орзовов'), named('Цепь длиной в фут из десяти золотых монет'), { id: 'robes' }, { id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '1 pp', feats: [feat('leverage', 'Рычаги давления', TALK)],
    },
    {
        ...b, id: 'rakdos-cultist', n: 'Культист Ракдоса', en: 'Rakdos Cultist', skills: ['acrobatics', 'performance'],
        choose: [toolPick('rakdos-music', 'music', 'Музыкальный инструмент'), langOf('rakdos-lang', ['giant', 'abyssal'])],
        equip: [insignia('Ракдоса'), { any: 'music' }, { id: 'costume-clothes' }, { id: 'hooded-lantern' }, named('Десятифутовая цепь с шипами'), { id: 'tinderbox' }, { id: 'torch', n: 10 }, { id: 'common-clothes' }, { id: 'pouch' }, named('Бутылка со сладким красным соком')],
        gold: '10 gp', feats: [feat('fearsome-reputation', 'Устрашающая репутация', TALK)],
    },
    {
        ...b, id: 'selesnya-initiate', n: 'Посвящённый Селезнии', en: 'Selesnya Initiate', skills: ['nature', 'persuasion'],
        choose: [toolPick('selesnya-tool', [...ARTISAN, ...MUSIC], 'Ремесленные или музыкальные инструменты'), langOf('selesnya-lang', ['sylvan', 'elvish', 'loxodon'])],
        equip: [insignia('Селезнии'), { id: 'healers-kit' }, { id: 'vestments' }, { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '5 gp', feats: [feat('conclave-sanctuary', 'Убежище Конклава')],
    },
    {
        ...b, id: 'simic-scientist', n: 'Учёный Симиков', en: 'Simic Scientist', skills: ['arcana', 'medicine'], choose: [langAny('simic-langs', 2)],
        equip: [
            insignia('Симиков'), { id: 'common-clothes' }, named('Книга с исследовательскими заметками'), { id: 'ink-pen' }, named('Бутылочка чернил осьминога'),
            { id: 'oil-flask' }, { id: 'acid-vial' }, named('Склянка с рыбьей чешуёй'), named('Склянка с морскими водорослями'), named('Склянка с жалом медузы'),
            named('Стеклянная бутылка с неопознанной слизью'), { id: 'pouch' },
        ],
        gold: '10 gp', feats: [feat('simic-researcher', 'Исследователь', TALK)],
    },
];
