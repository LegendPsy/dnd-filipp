// Создания заклинаний (волна 4, М5): то, что заклинание вызывает и что живёт на поле как призванный, но не существо из
// бестиария. made — создание заклинания (экран пишет «создание заклинания», а не вид существа); noHarm — ранить нельзя
// (по книге у него нет хитов). Цифры, которые заклинание не задаёт (например, характеристики Божественного оружия),
// взяты нейтральными (10) и в листе не участвуют: такое создание не делает спасбросков и проверок.
// Источники: «Книга игрока» 2014 (Божественное оружие, Пылающий шар, Пляшущие огоньки, Волшебная рука, Невидимый слуга,
// Призрачный скакун, Страж веры, Верный пёс, Оживление вещей, Могучая рука, Волшебный меч), «Руководство Занатара»
// (Исцеляющий дух, Пылевой вихрь, Крошечный слуга). Сверено с английским оригиналом; тексты свои.
// Нейтральные имена: «Верный пёс», «Могучая рука», «Волшебный меч» (без имён волшебников).

const FLAT = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };
const PP10 = { pp: 10 };
/** Создание, которое нельзя ранить. @param {any} o */
const thing = (o) => ({ book: 'phb', size: 'small', type: 'construct', align: 'none', ac: 10, hp: '1', speed: { fly: 0 }, ab: FLAT, senses: PP10, cr: null, made: true, noHarm: true, ...o });

/** Крошечный слуга: к каким состояниям неуязвим (у «Оживления вещей» книга такого не даёт). */
const SERVANT_CIMM = ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'];
/** Оживлённая вещь (Оживление вещей): КД, хиты, Сила, Ловкость и удар — от размера. */
/** @param {'tiny'|'small'|'medium'|'large'|'huge'} size @param {string} n @param {number} hp @param {number} ac @param {number} str @param {number} dex @param {number} hit @param {string} d */
function animated(size, n, hp, ac, str, dex, hit, d) {
  return {
    id: `animated-object-${size}`, n: `Оживлённая вещь (${n})`, en: `Animated Object (${size[0].toUpperCase() + size.slice(1)})`, book: 'phb',
    size, type: 'construct', align: 'none', ac, hp: String(hp), speed: { walk: 30 },
    ab: { str, dex, con: 10, int: 3, wis: 3, cha: 1 },
    senses: { blindsight: 30, pp: 6 }, cr: null, made: true,
    traits: [
      { id: `animated-${size}-blind`, n: 'Чутьё вещи', note: 'дальше 30 футов слепа' },
      { id: `animated-${size}-fly`, n: 'Без ног', note: 'вещь без ног или колёс вместо ходьбы летает на 30 футов и может зависать; надёжно закреплённая (цепь в стене) не двигается: скорость 0' },
      { id: `animated-${size}-back`, n: 'Снова вещь', note: 'на 0 хитов становится прежней вещью; лишний урон переходит на неё' },
    ],
    actions: [{ id: `animated-${size}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit, reach: 5, dmg: [{ d, t: 'blunt' }], note: 'мастер может решить, что острая вещь бьёт колющим или рубящим' }],
    note: 'конструкт; без вашего приказа только защищается',
  };
}

export const spellMade = [
  thing({
    id: 'spiritual-weapon', n: 'Божественное оружие', en: 'Spiritual Weapon', size: 'small', speed: { fly: 20, hover: true },
    actions: [{ id: 'spiritual-weapon-strike', n: 'Удар оружием', cost: 'action', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '(1 + floor((slot - 2) / 2))d8 + spell.mod', t: 'force' }], note: 'бонусным действием в свой ход сдвинуть на 20 футов и ударить существо в 5 футах от оружия' }],
    note: 'парящее призрачное оружие; вид оружия — на ваш выбор',
  }),
  thing({
    id: 'flaming-sphere', n: 'Пылающий шар', en: 'Flaming Sphere', size: 'medium', speed: { walk: 30 },
    traits: [{ id: 'flaming-sphere-near', n: 'Жар рядом', note: 'кто закончил ход в 5 футах от шара — спасбросок Ловкости, провал — урон огнём, успех — половина; поджигает ничьи горючие вещи в 5 футах; яркий свет 20 футов и тусклый ещё 20' }],
    actions: [{ id: 'flaming-sphere-ram', n: 'Таран', cost: 'action', save: { ab: 'dex', dc: 'spell', half: true }, dmg: [{ d: '(slot)d6', t: 'fire' }], note: 'бонусным действием катится на 30 футов; врезавшись в существо, останавливается: спасбросок Ловкости; перекатывается через преграды до 5 футов высотой и перепрыгивает ямы до 10 футов шириной' }],
  }),
  thing({
    id: 'dancing-lights', n: 'Пляшущие огоньки', en: 'Dancing Lights', size: 'tiny', speed: { fly: 60, hover: true },
    traits: [{ id: 'dancing-lights-glow', n: 'Огоньки', note: 'до четырёх огоньков (или одна светящаяся Средняя фигура), каждый — тусклый свет 10 футов; бонусным действием все сдвигаются на 60 футов; дальше 20 футов друг от друга не расходятся' }],
  }),
  thing({
    id: 'mage-hand', n: 'Волшебная рука', en: 'Mage Hand', size: 'tiny', speed: { fly: 30, hover: true },
    traits: [{ id: 'mage-hand-work', n: 'Призрачная рука', note: 'действием: поднять или передвинуть до 10 фунтов, открыть незапертую дверь или сосуд, достать вещь; не атакует, не трогает волшебные вещи; дальше 30 футов от вас исчезает' }],
  }),
  {
    id: 'unseen-servant', n: 'Невидимый слуга', en: 'Unseen Servant', book: 'phb', size: 'medium', type: 'construct', align: 'none',
    ac: 10, hp: '1', speed: { walk: 15 }, ab: { str: 2, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, senses: PP10, cr: null, made: true,
    traits: [{ id: 'unseen-servant-work', n: 'Простая работа', note: 'невидимая безликая сила; бонусным действием приказ: пройти 15 футов и сделать простую работу (принести, убрать, починить, сложить, разжечь, подать); не атакует; дальше 60 футов от вас исчезает' }],
    note: 'по книге заданы только КД 10, 1 хит и Сила 2',
  },
  {
    id: 'tiny-servant', n: 'Крошечный слуга', en: 'Tiny Servant', book: 'xge', size: 'tiny', type: 'construct', align: 'none',
    ac: 15, acNote: 'природный доспех', hp: '4d4', hpAvg: 10, speed: { walk: 30, climb: 30 }, ab: { str: 4, dex: 16, con: 10, int: 2, wis: 10, cha: 1 },
    imm: ['poi', 'psy'], cimm: SERVANT_CIMM, senses: { blindsight: 60, pp: 10 }, cr: null, made: true,
    traits: [{ id: 'tiny-servant-blind', n: 'Чутьё вещи', note: 'дальше 60 футов слеп' }],
    actions: [{ id: 'tiny-servant-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d4 + 3', t: 'blunt' }] }],
    note: 'оживлённый Крошечный немагический предмет; на 0 хитов снова вещь',
  },
  {
    // «Создание гомункула»: настоящее существо «Бестиария», живёт, пока не погибнет
    id: 'homunculus', n: 'Гомункул', en: 'Homunculus', book: 'mm', srd: true, size: 'tiny', type: 'construct', align: 'n',
    ac: 13, acNote: 'природный доспех', hp: '2d4', hpAvg: 5, speed: { walk: 20, fly: 40 },
    ab: { str: 4, dex: 15, con: 11, int: 10, wis: 10, cha: 7 }, imm: ['poi'], cimm: ['charmed', 'poisoned'],
    senses: { darkvision: 60, pp: 10 }, cr: 0, xp: 10,
    traits: [{ id: 'homunculus-bond', n: 'Телепатическая связь', note: 'пока вы на одном плане, передаёт вам то, что чувствует, и вы общаетесь мысленно' }],
    actions: [{ id: 'homunculus-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1', t: 'pierce' }], save: { ab: 'con', dc: 10 }, cond: [{ id: 'poisoned', dur: '1 min' }], note: 'и спасбросок Телосложения Сл 10 или отравлен на минуту; провал на 5 и больше — отравлен на 1к10 минут и всё это время без сознания' },
      { id: 'homunculus-sleep', n: 'Укус: сколько минут', cost: 'free', dmg: [{ d: '1d10', t: 'none' }], note: 'спасбросок от укуса провален на 5 и больше: столько минут цель отравлена и без сознания' }],
    note: 'понимает ваши языки, но не говорит',
  },
  {
    id: 'phantom-steed', n: 'Призрачный скакун', en: 'Phantom Steed', book: 'phb', size: 'large', type: 'beast', align: 'none',
    ac: 10, hp: '2d10 + 2', hpAvg: 13, speed: { walk: 100 }, ab: { str: 16, dex: 10, con: 12, int: 2, wis: 11, cha: 7 }, senses: PP10, cr: null, made: true,
    traits: [{ id: 'phantom-steed-fade', n: 'Призрачный', note: 'числа ездовой лошади, но скорость 100 футов и 10 миль в час; получив любой урон, исчезает (у ездока минута, чтобы спешиться); седло и упряжь из того же морока' }],
    actions: [{ id: 'phantom-steed-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'blunt' }] }],
  },
  thing({
    id: 'guardian-of-faith', n: 'Страж веры', en: 'Guardian of Faith', size: 'large', speed: { walk: 0 },
    pool: { n: 60, pay: { 'guardian-of-faith-strike': 20, 'guardian-of-faith-half': 10 } },
    traits: [{ id: 'guardian-of-faith-pool', n: 'Запас удара', note: 'исчезает, когда нанесёт всего 60 урона (счёт ведёт приложение); стоит на месте, занимает клетку; вид — ангел-воин вашей веры' }],
    actions: [{ id: 'guardian-of-faith-strike', n: 'Кара: не спаслось', cost: 'auto', save: { ab: 'dex', dc: 'spell' }, dmg: [{ d: '20', t: 'rad' }], note: 'враждебное существо впервые за ход подошло к стражу на 10 футов и провалило спасбросок Ловкости: 20 излучением' },
      { id: 'guardian-of-faith-half', n: 'Кара: спаслось', cost: 'auto', save: { ab: 'dex', dc: 'spell' }, dmg: [{ d: '10', t: 'rad' }], note: 'враждебное существо впервые за ход подошло к стражу на 10 футов и прошло спасбросок Ловкости: половина, 10 излучением' }],
  }),
  thing({
    id: 'faithful-hound', n: 'Верный пёс', en: 'Faithful Hound', size: 'medium', speed: { walk: 0 },
    senses: { truesight: 30, pp: 10 },
    traits: [{ id: 'faithful-hound-watch', n: 'Сторож', note: 'невидим для всех, кроме вас; громко лает, когда существо Маленького размера или больше подходит на 30 футов, не сказав пароль; видит невидимое и Эфирный план, иллюзии его не обманывают; исчезает, если вы дальше 100 футов' }],
    actions: [{ id: 'faithful-hound-bite', n: 'Укус', cost: 'auto', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '4d8', t: 'pierce' }], note: 'в начале вашего хода кусает враждебное существо в 5 футах от себя' }],
  }),
  thing({
    id: 'healing-spirit', n: 'Исцеляющий дух', en: 'Healing Spirit', book: 'xge', size: 'medium', speed: { fly: 30, hover: true },
    actions: [{ id: 'healing-spirit-heal', n: 'Лечение', cost: 'auto', heal: '(slot - 1)d6', use: { n: 'max(2, 1 + spell.mod)', on: 'long' }, note: 'кто впервые за ход вошёл в куб духа или начал там ход: вы решаете, лечить ли его; не лечит конструктов и нежить; бонусным действием дух летит на 30 футов; когда разы кончились, дух исчезает' }],
  }),
  thing({
    id: 'dust-devil', n: 'Пылевой вихрь', en: 'Dust Devil', book: 'xge', size: 'medium', type: 'elemental', speed: { walk: 30 },
    actions: [{ id: 'dust-devil-whirl', n: 'Вихрь', cost: 'auto', save: { ab: 'str', dc: 'spell', half: true }, dmg: [{ d: '(slot - 1)d8', t: 'blunt' }], note: 'кто закончил ход в 5 футах от вихря: спасбросок Силы, провал — урон и отброшен на 10 футов, успех — половина без толчка; бонусным действием вихрь сдвигается на 30 футов и над песком, пылью, сухой землёй или мелким гравием поднимает облако радиусом 10 футов до начала вашего следующего хода: местность в нём сильно заслонена' }],
  }),
  {
    id: 'arcane-hand', n: 'Могучая рука', en: 'Arcane Hand', book: 'phb', size: 'large', type: 'construct', align: 'none',
    ac: 20, hp: 'hp.max', speed: { fly: 60, hover: true }, ab: { str: 26, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, senses: PP10, cr: null, made: true,
    traits: [{ id: 'arcane-hand-form', n: 'Рука силы', note: 'хиты равны вашему максимуму хитов; на 0 хитов исчезает; не занимает пространство' }],
    actions: [
      { id: 'arcane-hand-fist', n: 'Сжатый кулак', cost: 'action', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '(4 + 2 * (slot - 5))d8', t: 'force' }], note: 'бьёт существо или предмет в 5 футах от руки' },
      { id: 'arcane-hand-push', n: 'Могучая длань', cost: 'action', note: 'толкает существо в 5 футах: проверка Силы руки («Броски» → «Сила») против Силы (Атлетики) цели, с преимуществом, если цель Средняя или меньше; победа — отталкивает на 5 футов + 5 × модификатор заклинательной характеристики и идёт следом' },
      { id: 'arcane-hand-grasp', n: 'Сжимающая длань', cost: 'action', note: 'хватает Огромное и меньше существо в 5 футах: проверка Силы руки («Броски» → «Сила») против Силы (Атлетики) или Ловкости (Акробатики) цели, с преимуществом, если цель Средняя или меньше; пока держит, может сдавливать' },
      { id: 'arcane-hand-crush', n: 'Сдавить схваченного', cost: 'action', note: 'в следующие ваши ходы, бонусным действием: рука давит того, кого держит', dmg: [{ d: '(2 + 2 * (slot - 5))d6 + spell.mod', t: 'blunt' }] },
      { id: 'arcane-hand-block', n: 'Преграждающая длань', cost: 'action', note: 'встаёт между вами и существом: вы в половинном укрытии от него, пока не прикажете другое; если его Сила не выше Силы руки (26), сквозь её пространство к вам не пройти; если выше, пройти можно, но это труднопроходимая местность' },
    ],
  },
  thing({
    id: 'arcane-sword', n: 'Волшебный меч', en: 'Arcane Sword', size: 'small', speed: { fly: 20, hover: true },
    actions: [{ id: 'arcane-sword-strike', n: 'Удар мечом', cost: 'action', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '3d10', t: 'force' }], note: 'бонусным действием в свой ход меч летит на 20 футов и снова бьёт существо в 5 футах от себя' }],
  }),
  animated('tiny', 'крошечная', 20, 18, 4, 18, 8, '1d4 + 4'),
  animated('small', 'маленькая', 25, 16, 6, 14, 6, '1d8 + 2'),
  animated('medium', 'средняя', 40, 13, 10, 12, 5, '2d6 + 1'),
  animated('large', 'большая', 50, 10, 14, 10, 6, '2d10 + 2'),
  animated('huge', 'огромная', 80, 10, 18, 6, 8, '2d12 + 4'),
];
