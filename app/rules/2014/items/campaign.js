// Вещи книги приключения, которую ведёт мастер (этап И12): всё, что герои могут найти по книге — клады по местам
// (камни, украшения, предметы искусства), сюжетные и обычные вещи, свитки с уже записанным заклинанием, книги заклинаний
// со списком внутри, безделушки этой книги, гадальная колода. Волшебные вещи этой книги с числами — в magic.js (сборщик).
//
// Код книги `adv-g` (в dict.BOOKS — настоящее название; в списке кампаний это приключение adv-cos). У этих вещей нет английского имени и страницы, имена и id
// нейтральные: ни названия приключения, ни его мира, мест и жителей (мастер их не объявлял; репозиторий открытый).
// В поиске эти вещи скрыты из списков и фильтров и находятся только по набранному названию (HIDDEN_BOOKS в bag.js).
// Вещь, которая уже есть в правилах (зелье лечения, длинный меч, булава ужаса), здесь не повторяется: её ищут обычным
// поиском. Цены и веса — из книги приключения; где книга вес не называет, веса нет.
//
// Файл ведётся руками (сборщик build.py его не трогает).

import { weapons } from './weapons.js';
import { USE } from './use.js';

const B = 'adv-g';

/** Предмет искусства или украшение: продаётся за полную цену. @param {string} id @param {string} n @param {number} gp @param {any} [more] */
const art = (id, n, gp, more = {}) => ({ id: `advg-${id}`, n, book: B, cat: 'art', cost: `${gp} gp`, sell: 'full', ...more });
/** Драгоценный камень. @param {string} id @param {string} n @param {number} gp */
const gem = (id, n, gp) => ({ id: `advg-${id}`, n, book: B, cat: 'gem', cost: `${gp} gp`, sell: 'full' });
/** Обычная вещь (цена, если книга её называет). @param {string} id @param {string} n @param {string} [cost] @param {any} [more] */
const thing = (id, n, cost, more = {}) => ({ id: `advg-${id}`, n, book: B, cat: 'gear', ...(cost ? { cost } : {}), ...more });
/** Обычное оружие правил с особой отделкой. @param {string} id @param {string} n @param {string} of @param {string} [cost] */
const arm = (id, n, of, cost) => {
  const w = weapons.find((x) => x.id === of);
  if (!w) throw new Error(`campaign.js: нет оружия ${of}`);
  return { id: `advg-${id}`, n, book: B, cat: 'weapon', cost: cost || w.cost, lb: w.lb, weapon: w.weapon };
};

/** id свитка заклинания по кругу. */
const SCROLL_ID = ['spell-scroll-cantrip', 'spell-scroll-1st-level', 'spell-scroll-2nd-level', 'spell-scroll-3rd-level', 'spell-scroll-4th-level',
  'spell-scroll-5th-level', 'spell-scroll-6th-level', 'spell-scroll-7th-level', 'spell-scroll-8th-level', 'spell-scroll-9th-level'];
const SCROLL_RARITY = ['common', 'common', 'uncommon', 'uncommon', 'rare', 'rare', 'very-rare', 'very-rare', 'very-rare', 'legendary'];
/**
 * Свиток заклинания, найденный в книге приключения: заклинание уже записано (sp), кнопка «Прочесть» та же, что у свитка этого круга.
 * @param {string} spell id заклинания @param {string} name русское имя заклинания @param {number} lvl круг
 */
const scroll = (spell, name, lvl) => {
  const id = `advg-scroll-${spell}`;
  const u = USE[SCROLL_ID[lvl]];
  return {
    id, n: `Свиток заклинания: ${name}`, book: B, cat: 'scroll', magic: { rarity: SCROLL_RARITY[lvl] }, sp: spell,
    when: u.when, acts: u.acts.map((a) => ({ ...a, id: `${id}-use` })),
  };
};
/** Книга заклинаний волшебника, найденная в книге приключения: holds — какие заклинания в ней записаны. @param {string} id @param {string} n @param {string[]} holds */
const spellbook = (id, n, holds) => ({ id: `advg-${id}`, n, book: B, cat: 'gear', lb: 3, holds });

/** Безделушки этой книги (к100, 50 строк по 2). */
const TRINKETS = [
  'Рисунок воображаемого друга, нарисованный вами в детстве',
  'Замок, который открывается, если капнуть кровью в замочную скважину',
  'Одежда, снятая с огородного пугала',
  'Волчок с четырьмя вырезанными лицами: весёлым, грустным, гневным и мёртвым',
  'Ожерелье брата или сестры, умерших в день вашего рождения',
  'Парик человека, казнённого отсечением головы',
  'Нераспечатанное письмо вам от умирающего отца',
  'Карманные часы, которые каждую полночь час идут назад',
  'Зимнее пальто, снятое с умирающего солдата',
  'Бутылочка невидимых чернил, которые можно прочесть только на закате',
  'Бурдюк, который наполняется, если на ночь положить его в могилу к покойнику',
  'Столовое серебро, которым король ел свой последний ужин',
  'Подзорная труба, в которую мир всегда виден в страшную бурю',
  'Камея, на которой лицо в профиль соскоблено',
  'Фонарь с чёрной свечой, которая не догорает и горит зелёным пламенем',
  'Чашка из детского чайного сервиза, запачканная кровью',
  'Чёрная книжечка, которая записывает ваши сны, и только ваши, пока вы спите',
  'Ожерелье из сцепленных священных символов дюжины богов',
  'Петля висельника, которая тяжелее, чем должна быть',
  'Птичья клетка: маленькие птицы влетают в неё, но внутри не едят и не вылетают',
  'Коробка собирателя бабочек с мёртвыми мотыльками, у которых на крыльях узор черепа',
  'Банка маринованных языков гулей',
  'Деревянная рука знаменитого пирата',
  'Урна с прахом умершего родственника',
  'Ручное зеркальце с бронзовой медузой на обороте',
  'Бледные кожаные перчатки с ногтями из слоновой кости',
  'Кости, сделанные из костяшек пальцев известного шарлатана',
  'Связка ключей от забытых замков',
  'Гвозди из гроба убийцы',
  'Ключ от семейного склепа',
  'Букет похоронных цветов, который всегда выглядит и пахнет как свежий',
  'Розга, которой вас наказывали в детстве',
  'Музыкальная шкатулка, которая играет сама, когда держащий её танцует',
  'Трость с железным наконечником, высекающим искры о камень',
  'Флаг корабля, пропавшего в море',
  'Фарфоровая голова куклы, которая будто всегда смотрит на вас',
  'Серебряная волчья голова, которая заодно и свисток',
  'Маленькое зеркальце, в котором смотрящий видит себя гораздо старше',
  'Маленькая потрёпанная книжка детских стишков',
  'Мумифицированный коготь ворона',
  'Сломанная подвеска в виде серебряного дракона, всегда холодная на ощупь',
  'Запертая шкатулка, которая ночью тихо напевает чудесную мелодию, а утром вы её всегда забываете',
  'Чернильница, от взгляда на которую слегка мутит',
  'Старая куколка из тёмного плотного дерева без руки и ноги',
  'Чёрный капюшон палача',
  'Кошель из плоти со шнурком из жилы',
  'Крошечная катушка чёрной нитки, которая никогда не кончается',
  'Крошечная заводная фигурка танцовщицы: не хватает шестерёнки, и она не работает',
  'Чёрная деревянная трубка, дым которой складывается в черепа',
  'Флакон духов, запах которых чуют только некоторые существа',
];

/** Книги из собрания старинного замка (к12): какая книга попалась. */
const BOOKS = ['Трактат алхимика', 'Бестиарий странных чудовищ', 'Жизнеописание забытого короля или королевы', 'Книга диковинных рецептов',
  'Книга о геральдике', 'Книга о военном деле', 'Эпический роман', 'Путеводитель по хорошим винам', 'Еретический текст', 'Исторический труд',
  'Сборник стихов', 'Богословский трактат'];

/** Заклинания книг (только с 1 круга: заговоры в книгу не пишут). */
const MAGE = ['detect-magic', 'mage-armor', 'magic-missile', 'shield', 'misty-step', 'suggestion', 'counterspell', 'fireball', 'fly',
  'greater-invisibility', 'ice-storm', 'cone-of-cold'];

/** @type {any[]} */
export const campaignItems = [
  // клады: камни и украшения, которые книга называет только ценой
  gem('gem-50', 'Самоцвет ценой 50 зм', 50),
  gem('gem-100', 'Самоцвет ценой 100 зм', 100),
  gem('gem-500', 'Самоцвет ценой 500 зм', 500),
  gem('amber-tooth', 'Янтарный зуб', 100),
  art('cheap-jewelry-25', 'Дешёвое украшение', 25),
  art('cheap-jewelry-50', 'Простое украшение', 50),
  art('plain-gold-jewelry', 'Простое золотое украшение', 25),
  art('jewelry-250', 'Украшение', 250),
  art('fine-jewelry-250', 'Изысканное украшение', 250),
  art('gold-ring', 'Золотое кольцо', 25),

  // утварь и украшения старинного замка
  art('silver-platter', 'Потускневшее серебряное блюдо с крышкой', 25),
  art('silver-goblet', 'Серебряный кубок', 50),
  art('gold-candelabrum-3', 'Золотой канделябр на три свечи', 150),
  art('silk-handkerchief', 'Лиловый шёлковый платок с белыми оборками', 1),
  art('crystal-bell', 'Хрустальный обеденный колокольчик', 25),
  thing('leather-storybook', 'Сборник сказок в кожаном переплёте', '25 gp'),
  art('fur-cloak', 'Чёрный плащ на меху, расшитый золотой нитью', 250),
  art('ruby-necklace', 'Золотое ожерелье с рубиновой подвеской', 750),
  art('rose-ring', 'Платиновое кольцо с гравировкой из роз и шипов', 150),
  art('ruby-pendant', 'Подвеска из золота и рубинов', 750),
  art('jeweled-crown', 'Золотая корона с самоцветами на шёлковой подушке', 2500),
  art('battle-tapestry', 'Гобелен: король ведёт рыцарей в бой', 750, { lb: 10 }),
  art('jeweled-necklace', 'Ожерелье с самоцветами', 750),
  art('sun-holy-symbol', 'Священный символ в виде солнца', 25),
  art('gold-leaf', 'Листовое золото', 500, { cat: 'trade', lb: 10 }),
  art('jeweled-spork', 'Электрумовая ложка-вилка с рукоятью в самоцветах', 250),
  art('gold-holy-symbol', 'Золотой священный символ', 100),
  art('jeweled-holy-symbol', 'Золотой священный символ в мелких самоцветах', 750),
  thing('signet-ring-j', 'Перстень-печатка с буквой «J»', '25 gp'),
  art('gold-tiara', 'Золотая тиара', 750),
  art('gold-bracelet', 'Золотой браслет', 100),
  art('jeweled-scarf', 'Чёрно-алый шёлковый платок, расшитый самоцветами', 750),
  art('opal-necklace', 'Платиновое ожерелье с подвеской из чёрного опала', 1500),
  art('skull-mask', 'Платиновая маска, похожая на череп', 750),
  art('jeweled-ring', 'Платиновое кольцо с камнями', 250),
  thing('wedding-gown-white', 'Грязное белое свадебное платье'),
  thing('wedding-gown-red', 'Красное свадебное платье, рваное и в пятнах'),
  thing('wedding-gown-gold', 'Выцветшее золотое свадебное платье'),
  art('book-collection', 'Собрание из тысячи редких книг', 80000),
  ...BOOKS.map((n, i) => thing(`old-book-${i + 1}`, `Старинная книга: ${n.charAt(0).toLowerCase()}${n.slice(1)}`)),

  // городские дома, лавки и повозки
  art('silverware-set', 'Набор столового серебра', 150),
  art('gold-goblet', 'Золотой кубок', 250),
  art('crystal-decanter', 'Хрустальный графин для вина', 250),
  art('electrum-candelabra', 'Электрумовый канделябр', 25),
  art('bronze-urn', 'Бронзовая урна с расписными играющими детьми', 100),
  thing('family-pipe', 'Старая деревянная трубка, передаваемая от отца к сыну'),
  thing('land-deed', 'Дарственная на земельный участок'),
  thing('devil-manifesto', 'Рукопись стихотворного манифеста о поклонении дьяволам'),
  thing('black-treatise', 'Богохульный трактат в чёрной коже'),
  thing('old-thank-letter', 'Очень старое благодарственное письмо'),
  art('prayer-book', 'Молитвенник в зелёной коже с непонятными пометками', 50),
  art('silver-sun-holy-symbol', 'Деревянный священный символ-солнце с серебром', 50),
  arm('pearl-hand-crossbow', 'Ручной арбалет с перламутровой отделкой', 'hand-crossbow', '250 gp'),
  art('hunter-case', 'Потёртый кожаный футляр с золотыми пряжками', 100),
  thing('wooden-stake', 'Заострённый деревянный кол'),
  thing('garlic-sack', 'Мешок чеснока'),
  thing('salt-jar', 'Банка соли'),
  thing('holy-wafers', 'Коробка освящённых облаток'),
  art('bone-scroll-tube', 'Костяной тубус для свитков с серебряной пробкой и цепочкой', 25),
  thing('saint-bones', 'Мешок с мощами святого'),
  thing('toy-headless-doll', 'Безголовая кукла с мешком сменных голов', '9 cp'),
  thing('toy-gallows', 'Игрушечная виселица с люком и «повешенным»', '9 cp'),
  thing('toy-nesting-dolls', 'Деревянные матрёшки: самая маленькая — мумия', '9 cp'),
  thing('toy-bat-mobile', 'Подвеска из деревянных летучих мышей с машущими крыльями', '9 cp'),
  thing('toy-wolf-carousel', 'Заводная карусель: волки гонятся за детьми', '9 sp'),
  thing('toy-dummy', 'Кукла чревовещателя в виде знатного вампира', '9 sp'),
  art('onyx-jewelry-box', 'Ониксовая шкатулка с золотой филигранью', 250),
  art('crystal-vial', 'Хрустальный флакон без ярлыка', 100),
  art('gold-throne', 'Деревянный трон с золотой инкрустацией и камнями', 750),
  art('unicorn-rug', 'Ковёр десять на десять футов с единорогами', 750),
  { id: 'advg-gourd-elixir', n: 'Снадобье в тыкве-горлянке', book: B, cat: 'potion' },
  art('sun-hubcap', 'Колпак колеса «Золотое солнце»', 125),

  // мельница, руины, деревня в горах, лагерь охотницы, винодельня
  { id: 'advg-dream-pastry', n: 'Пирожок сновидений', book: B, cat: 'potion', cost: '1 gp' },
  { id: 'advg-elixir-youth', n: 'Снадобье с ярлыком «Молодость»', book: B, cat: 'potion' },
  { id: 'advg-elixir-laughter', n: 'Снадобье с ярлыком «Смех»', book: B, cat: 'potion' },
  { id: 'advg-elixir-milk', n: 'Снадобье с ярлыком «Материнское молоко»', book: B, cat: 'potion' },
  art('platinum-sun-symbol', 'Платиновый священный символ бога рассвета', 250),
  art('gold-sun-disk', 'Золотой солнечный диск', 750),
  art('electrum-flask', 'Флакон из хрусталя и электрума', 250),
  art('gold-candelabrum', 'Золотой канделябр', 250),
  thing('white-wedding-gown', 'Белое подвенечное платье знатной дамы'),
  art('golden-lyre', 'Лира с золотыми струнами', 50),
  art('silver-ewer-eggs', 'Серебряный кувшин с куриными яйцами', 100),
  art('copper-pots', 'Набор медных кастрюль и сковородок', 50),
  thing('harlequin-mask', 'Маска арлекина'),
  thing('wig', 'Парик'),
  thing('fortune-deck', 'Колода гадальных карт, завёрнутая в шёлк'),
  thing('valley-map', 'Карта долины со всеми памятными местами'),
  thing('journal-page', 'Обгоревшая страница из дневника охотника на чудовищ'),
  art('gold-locket', 'Золотой медальон с портретом красивой женщины', 25),

  // храм в горах
  art('pink-spectacles', 'Золотые очки с розовыми хрустальными стёклами', 250),
  art('v-amulet', 'Золотой амулет в виде перевёрнутой V', 1000),
  art('golden-hawk', 'Золотой ястреб', 250),
  art('child-sarcophagus', 'Детский саркофаг из чёрного дерева с золотом', 250),
  arm('pink-glass-rapier', 'Посеребрённая рапира с рукоятью из розового стекла', 'rapier', '110 gp'),
  art('gilded-chariot', 'Позолоченная колесница', 750),
  art('fine-dress', 'Нарядное платье', 25),
  art('saint-statue', 'Расписная керамическая статуя святого', 250, { lb: 50 }),
  art('iron-ingots', 'Груда железных слитков', 250, { cat: 'trade', lb: 2500 }),
  art('garnet-skull', 'Позолоченный череп с гранатами в глазницах', 250),
  art('crystal-ball-plain', 'Хрустальный шар (не волшебный)', 20),
  art('dragon-crown', 'Бронзовая корона с драконами на зубцах', 750),
  art('wooden-pony', 'Деревянный пони в натуральную величину', 25),
  art('marble-vase', 'Мраморная ваза', 100, { lb: 100 }),
  art('obsidian-scepter', 'Обсидиановый скипетр с золотой филигранью', 2500),
  thing('wooden-coin', 'Деревянная монета, крашенная золотом'),
  thing('snow-dwarf-book', 'Книга сказок «Снежный гном и семь умертвий» с подписью автора'),

  // логово оборотней
  art('electrum-flute', 'Электрумовая флейта', 250),
  art('jet-cloak-pin', 'Золотая застёжка для плаща с осколками гагата', 250),
  art('dryad-horn', 'Рог для питья из слоновой кости с дриадами и сатирами', 250),
  art('electrum-censer', 'Электрумовая курильница с платиновой филигранью', 750),

  // старый дом на краю деревни
  arm('windmill-longsword', 'Длинный меч с камеей-мельницей на рукояти', 'longsword'),
  art('blank-black-book', 'Чистая книга в чёрной кожаной обложке', 25),
  thing('house-deed', 'Дарственная на дом'),
  thing('windmill-deed', 'Дарственная на мельницу'),
  thing('family-will', 'Подписанное завещание'),
  art('silver-jewelry-box', 'Серебряная шкатулка с золотой филигранью', 75),
  art('topaz-necklace', 'Тонкое платиновое ожерелье с топазом', 750),
  art('carnelian-eyepatch', 'Чёрная кожаная повязка на глаз с сердоликом', 50),
  art('ivory-hairbrush', 'Щётка для волос из слоновой кости с серебряной щетиной', 25),
  thing('skin-pouch', 'Кошель из человеческой кожи'),
  thing('frog-on-stick', 'Высохшая лягушка, привязанная к палочке'),

  // свитки с записанным заклинанием
  scroll('bless', 'Благословение', 1),
  scroll('magic-weapon', 'Магическое оружие', 2),
  scroll('moonbeam', 'Лунный луч', 2),
  scroll('protection-from-poison', 'Защита от яда', 2),
  scroll('spiritual-weapon', 'Божественное оружие', 2),
  scroll('fireball', 'Огненный шар', 3),
  scroll('lightning-bolt', 'Молния', 3),
  scroll('magic-circle', 'Магический круг', 3),
  scroll('major-image', 'Образ', 3),
  scroll('remove-curse', 'Снятие проклятья', 3),
  scroll('revivify', 'Возрождение', 3),
  scroll('wall-of-fire', 'Огненная стена', 4),
  scroll('cone-of-cold', 'Конус холода', 5),
  scroll('mass-cure-wounds', 'Множественное лечение ран', 5),
  scroll('raise-dead', 'Оживление', 5),
  scroll('heroes-feast', 'Пир героев', 6),

  // книги заклинаний со списком внутри
  spellbook('black-velvet-spellbook', 'Книга заклинаний в чёрной бархатной обложке', ['comprehend-languages', 'fog-cloud', 'sleep', 'detect-thoughts',
    'gust-of-wind', 'mirror-image', 'animate-dead', 'fireball', 'nondetection', 'blight', 'greater-invisibility', 'polymorph', 'animate-objects', 'scrying']),
  spellbook('crumbling-spellbook', 'Ветхая книга заклинаний, готовая развалиться', ['burning-hands', 'charm-person', 'detect-magic', 'find-familiar', 'fog-cloud',
    'mage-armor', 'protection-from-evil-and-good', 'ray-of-sickness', 'sleep', 'tashas-hideous-laughter', 'unseen-servant', 'witch-bolt',
    'alter-self', 'arcane-lock', 'cloud-of-daggers', 'darkness', 'enlarge-reduce', 'invisibility', 'knock', 'misty-step']),
  spellbook('carved-spellbook', 'Книга заклинаний с резными деревянными обложками', ['detect-magic', 'identify', 'mage-armor', 'magic-missile', 'detect-thoughts',
    'mirror-image', 'misty-step', 'counterspell', 'fly', 'lightning-bolt', 'banishment', 'fire-shield', 'stoneskin', 'cone-of-cold', 'scrying',
    'wall-of-force', 'globe-of-invulnerability', 'teleport', 'mind-blank', 'time-stop']),
  spellbook('bronze-spellbook', 'Древняя книга заклинаний в бронзовом переплёте', ['detect-magic', 'magic-missile', 'shield', 'thunderwave', 'detect-thoughts',
    'invisibility', 'melfs-acid-arrow', 'mirror-image', 'animate-dead', 'counterspell', 'dispel-magic', 'fireball', 'blight', 'dimension-door',
    'cloudkill', 'scrying', 'disintegrate', 'globe-of-invulnerability', 'finger-of-death', 'plane-shift', 'dominate-monster', 'power-word-stun', 'power-word-kill']),
  spellbook('yellow-spellbook', 'Книга заклинаний в жёлтой кожаной обложке', ['disguise-self', 'identify', 'mage-armor', 'magic-missile',
    'protection-from-evil-and-good', 'darkvision', 'hold-person', 'invisibility', 'magic-weapon']),
  spellbook('leather-spellbook', 'Книга заклинаний в кожаном переплёте', [...MAGE, 'arcane-lock', 'comprehend-languages', 'hold-person', 'identify',
    'locate-object', 'nondetection', 'polymorph', 'protection-from-evil-and-good', 'wall-of-stone']),
  spellbook('young-mage-spellbook', 'Книга заклинаний юного мага', [...MAGE, 'animate-dead', 'blight', 'cloudkill', 'darkvision', 'glyph-of-warding',
    'levitate', 'remove-curse', 'thunderwave']),

  // безделушки этой книги
  ...TRINKETS.map((n, i) => ({ id: `advg-trinket-${i + 1}`, n, book: B, cat: 'trinket' })),
];
