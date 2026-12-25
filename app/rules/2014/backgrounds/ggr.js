// Предыстории «Руководства гильдмастера по Равнике» (10). Инсигния гильдии пишется вещью по имени.
import { feat, langAny, langOf, toolPick, named, MUSIC, ARTISAN, TALK } from './common.js';

const b = { book: 'ggr' };
const insignia = (/** @type {string} */ g) => named(`Инсигния ${g}`);

/**
 * Заклинания гильдий (GGR, таблицы «Guild Spells»): заговоры и круги 1–5. Только добавляются в список класса заклинателя.
 * У Димиров по книге есть ещё заговор «Кодирование мыслей»: в приложении такого заклинания нет.
 * @type {Record<string, string[]>}
 */
const GUILD_SPELLS = {
  azorius: ['friends', 'message', 'command', 'ensnaring-strike', 'arcane-lock', 'calm-emotions', 'hold-person', 'clairvoyance', 'counterspell', 'compulsion', 'divination', 'dominate-person'],
  boros: ['fire-bolt', 'sacred-flame', 'guiding-bolt', 'heroism', 'aid', 'scorching-ray', 'beacon-of-hope', 'blinding-smite', 'death-ward', 'wall-of-fire', 'flame-strike'],
  dimir: ['mage-hand', 'disguise-self', 'sleep', 'detect-thoughts', 'pass-without-trace', 'gaseous-form', 'meld-into-stone', 'nondetection', 'arcane-eye', 'freedom-of-movement', 'modify-memory'],
  golgari: ['dancing-lights', 'spare-the-dying', 'entangle', 'ray-of-sickness', 'protection-from-poison', 'ray-of-enfeeblement', 'spider-climb', 'animate-dead', 'plant-growth', 'giant-insect', 'grasping-vine', 'cloudkill', 'insect-plague'],
  gruul: ['fire-bolt', 'produce-flame', 'compelled-duel', 'speak-with-animals', 'thunderwave', 'beast-sense', 'shatter', 'conjure-animals', 'conjure-barrage', 'dominate-beast', 'stoneskin', 'destructive-wave'],
  izzet: ['produce-flame', 'shocking-grasp', 'chaos-bolt', 'create-or-destroy-water', 'unseen-servant', 'heat-metal', 'rope-trick', 'call-lightning', 'elemental-weapon', 'glyph-of-warding', 'conjure-minor-elementals', 'divination', 'otilukes-resilient-sphere', 'animate-objects', 'conjure-elemental'],
  orzhov: ['friends', 'guidance', 'command', 'illusory-script', 'enthrall', 'ray-of-enfeeblement', 'zone-of-truth', 'bestow-curse', 'speak-with-dead', 'spirit-guardians', 'blight', 'death-ward', 'leomunds-secret-chest', 'geas'],
  rakdos: ['fire-bolt', 'vicious-mockery', 'burning-hands', 'dissonant-whispers', 'hellish-rebuke', 'crown-of-madness', 'enthrall', 'flaming-sphere', 'fear', 'haste', 'confusion', 'wall-of-fire', 'dominate-person'],
  selesnya: ['druidcraft', 'friends', 'animal-friendship', 'charm-person', 'aid', 'animal-messenger', 'calm-emotions', 'warding-bond', 'plant-growth', 'speak-with-plants', 'aura-of-life', 'conjure-minor-elementals', 'awaken', 'commune-with-nature'],
  simic: ['acid-splash', 'druidcraft', 'detect-poison-and-disease', 'expeditious-retreat', 'jump', 'alter-self', 'enhance-ability', 'enlarge-reduce', 'gaseous-form', 'water-breathing', 'wind-wall', 'freedom-of-movement', 'polymorph', 'creation'],
};
/** @param {string} g */
const guild = (g) => ({ spells: GUILD_SPELLS[g].map((id) => ({ id, how: 'list' })) });

/** @type {any[]} */
export const ggr = [
  {
    ...b, id: 'azorius-functionary', n: 'Функционер Азориусов', en: 'Azorius Functionary', skills: ['insight', 'intimidation'], choose: [langAny('azorius-langs', 2)],
    equip: [insignia('Азориусов'), named('Свиток с текстом важного для вас закона'), named('Флакон синих чернил'), { id: 'ink-pen' }, { id: 'fine-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('law-representative', 'Представитель Закона', { ...TALK, ...guild('azorius') })],
  },
  {
    ...b, id: 'boros-legionnaire', n: 'Легионер Боросов', en: 'Boros Legionnaire', skills: ['athletics', 'intimidation'],
    choose: [toolPick('boros-gaming', 'gaming', 'Игровой набор'), langOf('boros-lang', ['celestial', 'draconic', 'goblin', 'minotaur'])],
    equip: [named('Знак отличия Боросов'), named('Перо из крыла ангела'), named('Изодранная часть знамени Боросов'), { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '2 gp', feats: [feat('legion-station', 'Пункт легиона', { ...guild('boros') })],
  },
  {
    ...b, id: 'dimir-operative', n: 'Оперативник Димиров', en: 'Dimir Operative', skills: ['deception', 'stealth'], tools: ['disguise-kit'], choose: [langAny('dimir-lang')],
    equip: [insignia('Димиров'), { id: 'small-knife', n: 3 }, named('Комплект обычной тёмной одежды'), named('Стартовое снаряжение второстепенной гильдии')],
    feats: [feat('dimir-false-identity', 'Поддельная личность', { ...TALK, ...guild('dimir') })],
  },
  {
    ...b, id: 'golgari-agent', n: 'Агент Голгари', en: 'Golgari Agent', skills: ['survival', 'nature'], tools: ['poisoners-kit'],
    choose: [langOf('golgari-lang', ['giant', 'elvish', 'kraul'])],
    equip: [insignia('Голгари'), { id: 'poisoners-kit' }, named('Питомец жук или паук'), { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('underground-paths', 'Подземные ходы', { ...guild('golgari') })],
  },
  {
    ...b, id: 'gruul-anarch', n: 'Анарх Груулов', en: 'Gruul Anarch', skills: ['athletics', 'animals'], tools: ['herbalism-kit'],
    choose: [langOf('gruul-lang', ['giant', 'goblin', 'draconic', 'sylvan'])],
    equip: [insignia('Груулов'), { id: 'hunting-trap' }, { id: 'herbalism-kit' }, named('Череп кабана'), named('Плащ из шкуры зверя'), { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('ruins-refuge', 'Убежище среди руин', { ...guild('gruul') })],
  },
  {
    ...b, id: 'izzet-engineer', n: 'Инженер Иззетов', en: 'Izzet Engineer', skills: ['arcana', 'investigation'],
    choose: [toolPick('izzet-tool', 'artisan', 'Ремесленные инструменты'), langOf('izzet-lang', ['vedalken', 'goblin', 'draconic'])],
    equip: [insignia('Иззетов'), { any: 'artisan' }, named('Обугленные и искривлённые остатки неудавшегося эксперимента'), { id: 'hammer' }, { id: 'block-and-tackle' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '5 gp', feats: [feat('urban-infrastructure', 'Городская инфраструктура', { ...guild('izzet') })],
  },
  {
    ...b, id: 'orzhov-representative', n: 'Представитель Орзовов', en: 'Orzhov Representative', skills: ['intimidation', 'religion'], choose: [langAny('orzhov-langs', 2)],
    equip: [insignia('Орзовов'), named('Цепь длиной в фут из десяти золотых монет'), { id: 'vestments' }, { id: 'fine-clothes' }, { id: 'pouch' }],
    gold: '1 pp', feats: [feat('leverage', 'Рычаги давления', { ...TALK, ...guild('orzhov') })],
  },
  {
    ...b, id: 'rakdos-cultist', n: 'Культист Ракдоса', en: 'Rakdos Cultist', skills: ['acrobatics', 'performance'],
    choose: [toolPick('rakdos-music', 'music', 'Музыкальный инструмент'), langOf('rakdos-lang', ['giant', 'abyssal'])],
    equip: [insignia('Ракдоса'), { any: 'music' }, { id: 'costume-clothes' }, { id: 'hooded-lantern' }, named('Десятифутовая цепь с шипами'), { id: 'tinderbox' }, { id: 'torch', n: 10 }, { id: 'common-clothes' }, { id: 'pouch' }, named('Бутылка со сладким красным соком')],
    gold: '10 gp', feats: [feat('fearsome-reputation', 'Устрашающая репутация', { ...TALK, ...guild('rakdos') })],
  },
  {
    ...b, id: 'selesnya-initiate', n: 'Посвящённый Селезнии', en: 'Selesnya Initiate', skills: ['nature', 'persuasion'],
    choose: [toolPick('selesnya-tool', [...ARTISAN, ...MUSIC], 'Ремесленные или музыкальные инструменты'), langOf('selesnya-lang', ['sylvan', 'elvish', 'loxodon'])],
    equip: [insignia('Селезнии'), { id: 'healers-kit' }, { id: 'robes' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '5 gp', feats: [feat('conclave-sanctuary', 'Убежище Конклава', { ...guild('selesnya') })],
  },
  {
    ...b, id: 'simic-scientist', n: 'Учёный Симиков', en: 'Simic Scientist', skills: ['arcana', 'medicine'], choose: [langAny('simic-langs', 2)],
    equip: [
      insignia('Симиков'), { id: 'common-clothes' }, named('Книга с исследовательскими заметками'), { id: 'ink-pen' }, named('Бутылочка чернил кальмара'),
      { id: 'oil-flask' }, { id: 'acid-vial' }, named('Склянка с рыбьей чешуёй'), named('Склянка с морскими водорослями'), named('Склянка с жалами медузы'),
      named('Стеклянная бутылка с неопознанной слизью'), { id: 'pouch' },
    ],
    gold: '10 gp', feats: [feat('simic-researcher', 'Исследователь', { ...TALK, ...guild('simic') })],
  },
];
