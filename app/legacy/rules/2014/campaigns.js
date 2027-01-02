// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/campaigns.js
const U = ['phb', 'dmg', 'mm', 'xge', 'tce', 'vgm', 'mtf', 'mpmm', 'eepc', 'ftd', 'bgg', 'bmt', 'vrgr', 'gos', 'wbtw', 'wbw', 'llk', 'jttrc', 'kftgv', 'rhw', 'au'];
const FR = ['scag', 'pota', 'toa', 'ttp', 'oga', 'lr', 'ai', 'bgdia', 'idrotf', 'hotdq', 'rot', 'oota', 'wdh', 'wdmm', 'skt', 'lmop', 'pabtso', 'cm', 'frhof'];
const PHB_RACES = ['dwarf', 'elf', 'halfling', 'human', 'human-variant', 'dragonborn', 'gnome', 'half-elf', 'half-orc', 'tiefling'];
export const campaigns = [
    {
        id: 'any', kind: 'any', n: 'Не знаю / Общая', books: 'all',
        about: 'Мастер ещё не сказал, где будет игра, или разрешает всё. Видно всё из всех книг.',
    },
    {
        id: 'fr', kind: 'world', n: 'Забытые королевства', books: [...U, ...FR],
        about: 'Самый частый мир D&D: Побережье Мечей, Вотердип, Врата Балдура. Открыто общее и всё из книг этого мира.',
    },
    {
        id: 'greyhawk', kind: 'world', n: 'Грейхок', books: [...U],
        about: 'Классический мир из «Руководства мастера». Только общие книги, без вариантов других миров.',
    },
    {
        id: 'eberron', kind: 'world', n: 'Эберрон', books: [...U, 'erlw', 'efa'],
        races: [...PHB_RACES, 'changeling', 'kalashtar', 'orc', 'shifter', 'warforged', 'bugbear', 'goblin', 'hobgoblin',
            'human-mark-finding', 'human-mark-handling', 'human-mark-making', 'human-mark-passage', 'human-mark-sentinel',
            'half-elf-mark-detection', 'half-elf-mark-storm', 'half-orc-mark-finding', 'custom-lineage'],
        about: 'Мир магии и машин после Последней войны: метки драконов, кованые, перевёртыши, изобретатели.',
    },
    {
        id: 'ravnica', kind: 'world', n: 'Равника', books: [...U, 'ggr'],
        races: ['human', 'human-variant', 'elf', 'centaur', 'goblin', 'loxodon', 'minotaur', 'simic-hybrid', 'vedalken', 'custom-lineage'],
        about: 'Город размером с мир, которым правят десять гильдий. Народы только равникские.',
    },
    {
        id: 'theros', kind: 'world', n: 'Терос', books: [...U, 'mot'],
        races: ['human', 'human-variant', 'centaur', 'leonin', 'minotaur', 'satyr', 'triton', 'custom-lineage'],
        about: 'Мир мифов, похожий на Древнюю Грецию: боги рядом, герои ищут славы.',
    },
    {
        id: 'exandria', kind: 'world', n: 'Эксандрия', books: [...U, 'egw', 'crcotn'],
        about: 'Мир материка Уайлдмаунт: магия времени и тяжести, бледные эльфы, полурослики лотосовых болот.',
    },
    {
        id: 'strixhaven', kind: 'world', n: 'Стриксхейвен', books: [...U, 'scc'],
        about: 'Университет магии на пяти факультетах. Герои учатся, дружат и попадают в истории.',
    },
    {
        id: 'krynn', kind: 'world', n: 'Кринн (Драконье копьё)', books: [...U, 'dsotdq'],
        races: ['dwarf', 'elf', 'gnome', 'half-elf', 'human', 'human-variant', 'kender', 'minotaur', 'custom-lineage'],
        about: 'Мир войны с драконами и магов Высшего волшебства. Вместо полуросликов здесь кендеры.',
    },
    {
        id: 'spelljammer', kind: 'world', n: 'Спеллджаммер', books: [...U, 'aag', 'sais', 'bam', 'lox'], raceBooks: 'any',
        about: 'Корабли летят между мирами через Дикий космос и Астральное море. Встречаются народы всех миров.',
    },
    {
        id: 'planes', kind: 'world', n: 'Планы (Плейнскейп)', books: [...U, 'sato', 'paitm'], raceBooks: 'any',
        about: 'Город Сигил и Внешние земли, двери на все планы. Встречаются народы всех миров.',
    },
    { id: 'adv-lmop', kind: 'adv', world: 'fr', n: 'Затерянные шахты Фанделвера', about: 'Приключение для начинающих. Мир: Забытые королевства.' },
    { id: 'adv-pabtso', kind: 'adv', world: 'fr', n: 'Фанделвер и ниже: Разбитый обелиск', about: 'Мир: Забытые королевства.' },
    { id: 'adv-tod', kind: 'adv', world: 'fr', n: 'Тирания драконов', about: 'Охота за сокровищами Королевы драконов и Возвышение Тиамат. Мир: Забытые королевства.' },
    { id: 'adv-pota', kind: 'adv', world: 'fr', n: 'Принцы Апокалипсиса', about: 'Мир: Забытые королевства.' },
    { id: 'adv-oota', kind: 'adv', world: 'fr', n: 'Из бездны', about: 'Путешествие по Подземью. Мир: Забытые королевства.' },
    { id: 'adv-skt', kind: 'adv', world: 'fr', n: 'Гром Короля Штормов', about: 'Мир: Забытые королевства.' },
    { id: 'adv-toa', kind: 'adv', world: 'fr', n: 'Гробница Аннигиляции', about: 'Джунгли Чульта. Мир: Забытые королевства.' },
    { id: 'adv-wdh', kind: 'adv', world: 'fr', n: 'Вотердип: Похищение драконов', about: 'Мир: Забытые королевства.' },
    { id: 'adv-wdmm', kind: 'adv', world: 'fr', n: 'Подземелье Безумного Мага', about: 'Мир: Забытые королевства.' },
    { id: 'adv-bgdia', kind: 'adv', world: 'fr', n: 'Врата Балдура: Спуск в Авернус', about: 'Мир: Забытые королевства.' },
    { id: 'adv-idrotf', kind: 'adv', world: 'fr', n: 'Долина Ледяного Ветра: Иней Девы', about: 'Вечная зима на севере. Мир: Забытые королевства.' },
    { id: 'adv-cm', kind: 'adv', world: 'fr', n: 'Тайны Свечного замка', about: 'Мир: Забытые королевства.' },
    { id: 'adv-gos', kind: 'adv', world: 'greyhawk', n: 'Призраки Солёного Болота', about: 'Морские приключения. Мир: Грейхок.' },
    { id: 'adv-crcotn', kind: 'adv', world: 'exandria', n: 'Зов Незердипа', about: 'Мир: Эксандрия.' },
    { id: 'adv-lox', kind: 'adv', world: 'spelljammer', n: 'Свет Ксарикса', about: 'Мир: Спеллджаммер.' },
    { id: 'adv-wbtw', kind: 'adv', books: [...U], n: 'Ведьмосвет: Приключение в Стране фей', about: 'Страна фей, куда попадают из любого мира. Открыты общие книги.' },
    { id: 'adv-jttrc', kind: 'adv', books: [...U], n: 'Путешествия через Сияющую цитадель', about: 'Цитадель связывает разные миры. Открыты общие книги.' },
    { id: 'adv-cos', kind: 'adv', books: [...U, 'adv-g'], n: 'Проклятие Страда', about: 'Готический ужас: туманы уводят героев из любого мира в проклятую долину. Открыты общие книги, в том числе готические варианты и предыстория «Преследуемый».' },
    { id: 'adv-kftgv', kind: 'adv', books: [...U], n: 'Ключи от Золотого хранилища', about: 'Ограбления, годятся для любого мира. Открыты общие книги.' },
];
