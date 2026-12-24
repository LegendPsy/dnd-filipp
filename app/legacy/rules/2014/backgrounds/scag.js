// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/scag.js
import { feat, langAny, toolPick, skillPick, named, MENTAL_SKILLS, GAMING, MUSIC, ARTISAN, TALK } from './common.js';
const b = { book: 'scag' };
export const scag = [
    {
        ...b, id: 'mercenary-veteran', n: 'Ветеран наёмник', en: 'Mercenary Veteran', skills: ['athletics', 'persuasion'], tools: ['vehicles-land'],
        choose: [toolPick('mercenary-gaming', 'gaming', 'Игровой набор')],
        equip: [named('Униформа вашего отряда (по качеству как дорожная одежда)'), named('Знак отличия вашего ранга'), { any: 'gaming' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('mercenary-life', 'Жизнь наёмника', TALK)],
    },
    {
        ...b, id: 'urban-bounty-hunter', n: 'Городской охотник за головами', en: 'Urban Bounty Hunter',
        skills: [],
        choose: [
            skillPick('bounty-hunter-skills', ['deception', 'insight', 'persuasion', 'stealth'], 2),
            {
                id: 'bounty-hunter-profs', n: 'Два владения', count: 2, from: {
                    opts: [
                        { id: 'gaming', n: 'Игровой набор', choose: [toolPick('bounty-hunter-gaming', 'gaming', 'Игровой набор')] },
                        { id: 'music', n: 'Музыкальный инструмент', choose: [toolPick('bounty-hunter-music', 'music', 'Музыкальный инструмент')] },
                        { id: 'thieves', n: 'Воровские инструменты', mods: [{ k: 'prof.tool.thieves-tools' }] },
                    ],
                },
            },
        ],
        equip: [named('Одежда, соответствующая вашей специализации'), { id: 'pouch' }],
        gold: '20 gp', feats: [feat('ear-to-the-ground', 'Ухо к земле', TALK)],
    },
    {
        ...b, id: 'city-watch', n: 'Городской стражник', en: 'City Watch', skills: ['athletics', 'insight'], choose: [langAny('city-watch-langs', 2)],
        equip: [named('Униформа вашего подразделения со знаками отличия'), named('Рожок, которым можно позвать на помощь'), { id: 'manacles' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('watchers-eye', 'Намётанный глаз', TALK)],
    },
    {
        ...b, id: 'city-watch-investigator', n: 'Сыщик', en: 'Investigator (City Watch)', note: 'Разновидность городского стражника: навык Анализ вместо Атлетики',
        skills: ['investigation', 'insight'], choose: [langAny('city-watch-investigator-langs', 2)],
        equip: [named('Униформа вашего подразделения со знаками отличия'), named('Рожок, которым можно позвать на помощь'), { id: 'manacles' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('watchers-eye-investigator', 'Намётанный глаз', TALK)],
    },
    {
        ...b, id: 'far-traveler', n: 'Дальний путешественник', en: 'Far Traveler', skills: ['insight', 'perception'],
        choose: [toolPick('far-traveler-tool', [...MUSIC, ...GAMING], 'Музыкальный инструмент или игровой набор'), langAny('far-traveler-lang')],
        equip: [{ id: 'travelers-clothes' }, { or: [[{ any: 'music' }], [{ any: 'gaming' }]] }, named('Схематичная карта с вашей родины'), named('Небольшое ювелирное украшение стоимостью 10 зм в стиле вашей родины'), { id: 'pouch' }],
        gold: '5 gp', feats: [feat('all-eyes-on-you', 'Все взгляды прикованы к вам', TALK)],
    },
    {
        ...b, id: 'waterdhavian-noble', n: 'Дворянин Глубоководья', en: 'Waterdhavian Noble', skills: ['history', 'persuasion'],
        choose: [toolPick('waterdhavian-tool', [...GAMING, ...MUSIC], 'Игровой набор или музыкальный инструмент'), langAny('waterdhavian-lang')],
        equip: [{ id: 'fine-clothes' }, named('Перстень или брошь'), named('Свиток с родословной'), named('Бурдюк с отличным ззаром или вином'), { id: 'pouch' }],
        gold: '20 gp', feats: [feat('kept-in-style', 'Поддержание стиля')],
    },
    {
        ...b, id: 'clan-crafter', n: 'Клановый ремесленник', en: 'Clan Crafter', skills: ['history', 'insight'],
        choose: [toolPick('clan-crafter-tool', 'artisan', 'Ремесленные инструменты'), {
                id: 'clan-crafter-lang', n: 'Язык', from: {
                    opts: [
                        { id: 'clan-dwarvish', n: 'Дварфийский', mods: [{ k: 'lang.dwarvish' }] },
                        { id: 'clan-other-lang', n: 'Другой: дварфийский я уже знаю', choose: [langAny('clan-crafter-other-lang')] },
                    ],
                },
            }],
        equip: [{ any: 'artisan' }, named('Специальное долото с меткой вашего клана'), { id: 'travelers-clothes' }, named('Самоцвет стоимостью 10 зм'), { id: 'pouch' }],
        gold: '5 gp', feats: [feat('respect-of-the-stout-folk', 'Уважение крепкого народа', TALK)],
    },
    {
        ...b, id: 'inheritor', n: 'Наследник', en: 'Inheritor', skills: ['survival'],
        choose: [skillPick('inheritor-skill', ['arcana', 'history', 'religion']), toolPick('inheritor-tool', [...MUSIC, ...GAMING], 'Музыкальный инструмент или игровой набор'), langAny('inheritor-lang')],
        equip: [named('Ваше наследство'), { id: 'travelers-clothes' }, { or: [[{ any: 'music' }], [{ any: 'gaming' }]] }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('inheritance', 'Наследие')],
    },
    {
        ...b, id: 'faction-agent', n: 'Представитель фракции', en: 'Faction Agent', skills: ['insight'],
        choose: [skillPick('faction-agent-skill', MENTAL_SKILLS), langAny('faction-agent-langs', 2)],
        equip: [named('Значок или эмблема вашей фракции'), named('Копия устава вашей организации (или шифр-книга)'), { id: 'common-clothes' }, { id: 'pouch' }],
        gold: '15 gp', feats: [feat('faction-safe-haven', 'Убежище', TALK)],
    },
    {
        ...b, id: 'courtier', n: 'Придворный', en: 'Courtier', skills: ['insight', 'persuasion'], choose: [langAny('courtier-langs', 2)],
        equip: [{ id: 'fine-clothes' }, { id: 'pouch' }],
        gold: '5 gp', feats: [feat('court-functionary', 'Придворный функционер', TALK)],
    },
    {
        ...b, id: 'knight-of-the-order', n: 'Рыцарь ордена', en: 'Knight of the Order', skills: ['persuasion'],
        choose: [skillPick('knight-order-skill', ['arcana', 'history', 'nature', 'religion']), toolPick('knight-order-tool', [...GAMING, ...MUSIC], 'Игровой набор или музыкальный инструмент'), langAny('knight-order-lang')],
        equip: [{ id: 'travelers-clothes' }, { or: [[{ id: 'signet-ring' }], [named('Знамя, показывающее ваш ранг в ордене')], [named('Печать, показывающая ваш ранг в ордене')]] }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('knightly-connections', 'Рыцарские связи', TALK)],
    },
    {
        ...b, id: 'uthgardt-tribe-member', n: 'Утгардтский соплеменник', en: 'Uthgardt Tribe Member', skills: ['athletics', 'survival'],
        choose: [toolPick('uthgardt-tool', [...MUSIC, ...ARTISAN], 'Музыкальный инструмент или ремесленные инструменты'), langAny('uthgardt-lang')],
        equip: [{ id: 'hunting-trap' }, named('Фигурка тотема или татуировки племени'), { id: 'travelers-clothes' }, { id: 'pouch' }],
        gold: '10 gp', feats: [feat('uthgardt-heritage', 'Утгардтское наследие')],
    },
    {
        ...b, id: 'cloistered-scholar', n: 'Учёный-затворник', en: 'Cloistered Scholar', skills: ['history'],
        choose: [skillPick('cloistered-scholar-skill', ['arcana', 'nature', 'religion']), langAny('cloistered-scholar-langs', 2)],
        equip: [named('Ряса учёного из вашего монастыря'), named('Набор писца'), named('Временно взятая книга по предмету вашего изучения'), { id: 'pouch' }],
        gold: '10 gp', feats: [feat('library-access', 'Доступ к библиотеке')],
    },
];
