// Предыстории остальных книг: Бигби, Книга многих вещей, Эберрон, Уайлдмаунт, Мифические одиссеи Тероса, Плейнскейп,
// Spelljammer, Ван Рихтен, Драконье копьё, Призраки Солёного Болота, Стриксхейвен, Гробница Аннигиляции, Ведьмосвет.
// Черты, которые предыстория даёт, — выбор черты (from.feats, тред E8); названная одна черта берётся сама.
// Заклинания факультетов Стриксхейвена: десять на факультет, как how: 'list' (добавляются в список класса заклинателя); все они есть в spells/.
import { feat, langAny, langOf, toolPick, skillPick, named, MUSIC, ARTISAN, TALK } from './common.js';

/** Заклинания факультета: только добавляются в список класса заклинателя. @param {string[]} ids */
const college = (ids) => ids.map((id) => ({ id, how: 'list' }));
const COLLEGE_SPELLS = {
  witherbloom: ['cure-wounds', 'inflict-wounds', 'lesser-restoration', 'wither-and-bloom', 'revivify', 'vampiric-touch', 'blight', 'death-ward', 'antilife-shell', 'greater-restoration'],
  quandrix: ['entangle', 'guiding-bolt', 'enlarge-reduce', 'vortex-warp', 'aura-of-vitality', 'haste', 'control-water', 'freedom-of-movement', 'circle-of-power', 'passwall'],
  lorehold: ['comprehend-languages', 'identify', 'borrowed-knowledge', 'locate-object', 'speak-with-dead', 'spirit-guardians', 'arcane-eye', 'stone-shape', 'flame-strike', 'legend-lore'],
  prismari: ['chromatic-orb', 'thunderwave', 'flaming-sphere', 'kinetic-jaunt', 'haste', 'water-walk', 'freedom-of-movement', 'wall-of-fire', 'cone-of-cold', 'conjure-elemental'],
  silverquill: ['dissonant-whispers', 'silvery-barbs', 'calm-emotions', 'darkness', 'beacon-of-hope', 'daylight', 'compulsion', 'confusion', 'dominate-person', 'rarys-telepathic-bond'],
};

/** Школьная униформа Стриксхейвена. */
const uniform = named('Школьная униформа');

/** Владение инструментами. @param {string[]} ids */
const tools = (ids) => ids.map((id) => ({ k: `prof.tool.${id}` }));
/** Дом Эберрона из таблицы владений инструментами «Агента Дома»: два владения; «один игровой набор» или «один музыкальный инструмент» — выбор. */
const house = (/** @type {string} */ id, /** @type {string} */ n, /** @type {string} */ en, /** @type {string[]} */ ids, /** @type {'gaming'|'music'|null} */ pick = null) => {
  /** @type {any} */
  const o = { id: `house-${id}`, n: `Дом ${n}`, en: `House ${en}`, mods: tools(ids) };
  if (pick) o.choose = [toolPick(`house-${id}-${pick}`, pick === 'music' ? MUSIC : 'gaming', pick === 'music' ? 'Музыкальный инструмент' : 'Игровой набор')];
  return o;
};
/** Таблица «Владения инструментами Домов» (ERLW, сверено с книгой). */
const HOUSES = [
  house('cannith', 'Каннит', 'Cannith', ['alchemists-supplies', 'tinkers-tools']),
  house('deneith', 'Денейт', 'Deneith', ['vehicles-land'], 'gaming'),
  house('ghallanda', 'Галланда', 'Ghallanda', ['brewers-supplies', 'cooks-utensils']),
  house('jorasco', 'Йораско', 'Jorasco', ['alchemists-supplies', 'herbalism-kit']),
  house('kundarak', 'Кундарак', 'Kundarak', ['thieves-tools', 'tinkers-tools']),
  house('lyrandar', 'Лирандар', 'Lyrandar', ['navigators-tools', 'vehicles-water', 'vehicles-air']),
  house('medani', 'Медани', 'Medani', ['disguise-kit', 'thieves-tools']),
  house('orien', 'Ориен', 'Orien', ['vehicles-land'], 'gaming'),
  house('phiarlan', 'Фиарлан', 'Phiarlan', ['disguise-kit'], 'music'),
  house('sivis', 'Сивис', 'Sivis', ['calligraphers-supplies', 'forgery-kit']),
  house('tharashk', 'Тарашк', 'Tharashk', ['thieves-tools'], 'gaming'),
  house('thuranni', 'Туранни', 'Thuranni', ['poisoners-kit'], 'music'),
  house('vadalis', 'Вадалис', 'Vadalis', ['herbalism-kit', 'vehicles-land']),
];

/** @type {any[]} */
export const other = [
  // ——— Бигби: Слава великанов ———
  {
    book: 'bgg', id: 'giant-foundling', n: 'Великаний подкидыш', en: 'Giant Foundling', skills: ['survival', 'intimidation'], langs: ['giant'],
    choose: [langAny('giant-foundling-lang')],
    equip: [{ id: 'backpack' }, { id: 'travelers-clothes' }, named('Небольшой камень или ветка, напоминающие вам о доме'), { id: 'pouch' }],
    gold: '10 gp', feats: [feat('giant-foundling-feat', 'Удар великанов', { choose: [{ id: 'giant-foundling-feat-pick', n: 'Черта', from: { feats: ['strike-of-the-giants'] } }] })],
  },
  {
    book: 'bgg', id: 'rune-carver', n: 'Резчик рун', en: 'Rune Carver', skills: ['perception', 'history'], langs: ['giant'],
    choose: [toolPick('rune-carver-tool', 'artisan', 'Ремесленные инструменты')],
    equip: [{ any: 'artisan' }, { id: 'small-knife' }, { id: 'whetstone' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('rune-carver-feat', 'Ваятель рун', { choose: [{ id: 'rune-carver-feat-pick', n: 'Черта', from: { feats: ['rune-shaper'] } }] })],
  },
  // ——— Книга многих вещей ———
  {
    book: 'bmt', id: 'rewarded', n: 'Награждённый', en: 'Rewarded', skills: ['insight', 'persuasion'],
    choose: [toolPick('rewarded-gaming', 'gaming', 'Игровой набор'), langAny('rewarded-lang')],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'paper', n: 5 }, { any: 'gaming' }, { id: 'signet-ring' }, { id: 'fine-clothes' }, { id: 'pouch' }],
    gold: '18 gp', feats: [feat('fortunes-grin', 'Улыбка Фортуны', { choose: [{ id: 'fortunes-grin-pick', n: 'Черта', from: { feats: ['lucky', 'magic-initiate', 'skilled'] } }] })],
  },
  {
    book: 'bmt', id: 'ruined', n: 'Разорённый', en: 'Ruined', skills: ['survival', 'stealth'],
    choose: [toolPick('ruined-gaming', 'gaming', 'Игровой набор'), langAny('ruined-lang')],
    equip: [named('Треснувшие песочные часы'), { id: 'manacles' }, named('Полупустая бутылка'), { id: 'hunting-trap' }, { any: 'gaming' }, { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '13 gp', feats: [feat('ill-survive', 'Я обязательно выживу', { choose: [{ id: 'ill-survive-pick', n: 'Черта', from: { feats: ['alert', 'skilled', 'tough'] } }] })],
  },
  // ——— Эберрон ———
  {
    book: 'erlw', id: 'house-agent', n: 'Агент Дома', en: 'House Agent', skills: ['investigation', 'persuasion'],
    choose: [{ id: 'house-agent-house', n: 'Ваш Дом', from: { opts: HOUSES } }],
    equip: [{ id: 'fine-clothes' }, { id: 'signet-ring' }, named('Документ, удостоверяющий личность'), { id: 'pouch' }],
    gold: '20 gp', feats: [feat('house-connections', 'Связь с Домом', TALK)],
  },
  // ——— Уайлдмаунт ———
  {
    book: 'egw', id: 'volstrucker-agent', n: 'Агент-Волстракер', en: 'Volstrucker Agent', skills: ['deception', 'stealth'], tools: ['poisoners-kit'], choose: [langAny('volstrucker-lang')],
    equip: [{ id: 'common-clothes' }, named('Чёрный плащ с капюшоном'), { id: 'poisoners-kit' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('shadow-network', 'Теневая сеть')],
  },
  {
    book: 'egw', id: 'grinner', n: 'Ухмылка', en: 'Grinner', skills: ['deception', 'performance'], tools: ['thieves-tools'],
    choose: [toolPick('grinner-music', 'music', 'Музыкальный инструмент')],
    equip: [{ id: 'fine-clothes' }, { id: 'disguise-kit' }, { any: 'music' }, named('Позолоченное кольцо с изображением улыбающегося лица'), { id: 'pouch' }],
    gold: '15 gp', feats: [feat('ballad-of-the-grinning-fool', 'Баллада об ухмыляющемся дураке', TALK)],
  },
  // ——— Мифические одиссеи Тероса ———
  {
    book: 'mot', id: 'athlete', n: 'Атлет', en: 'Athlete', skills: ['athletics', 'acrobatics'], tools: ['vehicles-land'], choose: [langAny('athlete-lang')],
    equip: [named('Бронзовый диск или кожаный мяч'), named('Талисман на удачу или трофей прошлого'), { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('echoes-of-victory', 'Отголоски победы', TALK)],
  },
  // ——— Плейнскейп: Приключения в Мультивселенной ———
  {
    book: 'paitm', id: 'planar-philosopher', n: 'Планарный философ', en: 'Planar Philosopher', skills: ['arcana'],
    choose: [skillPick('planar-philosopher-skill', 'any'), langAny('planar-philosopher-langs', 2)],
    note: 'Навык вашей фракции Сигила или любой другой. Атар — Религия; Мрачная клика — Проницательность; Стража рока — Природа; Обречённые — Запугивание; Братство порядка — История; Руки хаоса — Скрытность; Гармониум — Восприятие; Вестники праха — Медицина; Убийцы милосердия — Выживание; Око разума — Убеждение; Общество чувств — Выступление; Трансцендентный порядок — Атлетика',
    equip: [named('Портальный ключ'), named('Манифест с изложением вашей философии'), named('Комплект обычной одежды в стиле вашей фракции'), { id: 'pouch' }],
    gold: '10 gp', feats: [feat('planar-affirmation', 'Утверждение', { choose: [{ id: 'planar-affirmation-pick', n: 'Черта', from: { feats: ['scion-of-the-outer-planes'] } }] })],
  },
  {
    book: 'paitm', id: 'gate-warden', n: 'Хранитель врат', en: 'Gate Warden', skills: ['survival', 'persuasion'], choose: [langAny('gate-warden-langs', 2)],
    equip: [named('Связка ключей от неизвестных замков'), { id: 'book' }, { id: 'ink-pen' }, { id: 'ink' }, { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('planar-influence', 'Планарное влияние', { choose: [{ id: 'planar-influence-pick', n: 'Черта', from: { feats: ['scion-of-the-outer-planes'] } }] })],
  },
  // ——— Spelljammer ———
  {
    book: 'sais', id: 'astral-drifter', n: 'Астральный бродяга', en: 'Astral Drifter', skills: ['insight', 'religion'], choose: [langAny('astral-drifter-langs', 2)],
    equip: [{ id: 'travelers-clothes' }, named('Дневник'), { id: 'ink-pen' }, { id: 'ink' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('divine-contact', 'Божественный контакт', { choose: [{ id: 'divine-contact-pick', n: 'Черта', from: { feats: ['magic-initiate'], set: { 'magic-initiate-class': 'magic-initiate-cleric' } } }] })],
  },
  {
    book: 'sais', id: 'wildspacer', n: 'Дикий космонавт', en: 'Wildspacer', skills: ['athletics', 'survival'], tools: ['navigators-tools', 'vehicles-space'],
    equip: [{ id: 'club' }, { id: 'travelers-clothes' }, { id: 'grappling-hook' }, { id: 'hempen-rope' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('wildspace-adaptation', 'Адаптация Дикого космоса', { choose: [{ id: 'wildspace-adaptation-pick', n: 'Черта', from: { feats: ['tough'] } }], note: 'невесомость не даёт помехи в рукопашных атаках' })],
  },
  // ——— Ван Рихтен ———
  {
    book: 'vrgr', id: 'investigator', n: 'Следователь', en: 'Investigator', skills: [], tools: ['disguise-kit', 'thieves-tools'],
    choose: [skillPick('investigator-skills', ['perception', 'insight', 'investigation'], 2)],
    equip: [{ id: 'magnifying-glass' }, named('Улики из прошлого дела (одна на выбор или бросок по таблице ужасных безделушек)'), { id: 'common-clothes' }],
    gold: '10 gp', feats: [feat('official-inquiry', 'Официальный запрос', TALK)],
  },
  {
    book: 'vrgr', id: 'haunted-one', n: 'Преследуемый', en: 'Haunted One', skills: [],
    choose: [
      skillPick('haunted-one-skills', ['arcana', 'investigation', 'religion', 'survival'], 2),
      langOf('haunted-one-dark-lang', ['abyssal', 'celestial', 'deep', 'draconic', 'infernal', 'primordial', 'sylvan', 'undercommon']),
      langAny('haunted-one-lang'),
    ],
    equip: [
      { id: 'chest' }, { id: 'crowbar' }, { id: 'hammer' }, named('Деревянный кол', 3), { any: 'holy-symbol' }, { id: 'holy-water' }, { id: 'manacles' }, { id: 'steel-mirror' }, { id: 'oil-flask' }, { id: 'tinderbox' }, { id: 'torch', n: 3 },
      named('Безделушка особой важности (на выбор или бросок по таблице готических безделушек)'), { id: 'common-clothes' },
    ],
    gold: '1 sp', feats: [feat('heart-of-darkness', 'Сердце тьмы', TALK)],
  },
  // ——— Драконье копьё ———
  {
    book: 'dsotdq', id: 'mage-of-high-sorcery', n: 'Маг Высшего Волшебства', en: 'Mage of High Sorcery', skills: ['history', 'arcana'], choose: [langAny('high-sorcery-langs', 2)],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('high-sorcery-initiate', 'Посвящённый в Высшее волшебство', { choose: [{ id: 'high-sorcery-initiate-pick', n: 'Черта', from: { feats: ['initiate-of-high-sorcery'] } }] })],
  },
  {
    book: 'dsotdq', id: 'knight-of-solamnia', n: 'Соламнийский Рыцарь', en: 'Knight of Solamnia', skills: ['athletics', 'survival'], choose: [langAny('solamnia-langs', 2)],
    equip: [named('Знак отличия'), { id: 'playing-card-set' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('solamnic-squire', 'Оруженосец Соламнии', { choose: [{ id: 'solamnic-squire-pick', n: 'Черта', from: { feats: ['squire-of-solamnia'] } }] })],
  },
  // ——— Призраки Солёного Болота ———
  {
    book: 'gos', id: 'smuggler', n: 'Контрабандист', en: 'Smuggler', skills: ['athletics', 'deception'], tools: ['vehicles-water'],
    equip: [named('Модный кожаный жилет или пара кожаных ботинок'), { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '15 gp', feats: [feat('lay-low', 'Залечь на дно')],
  },
  {
    book: 'gos', id: 'shipwright', n: 'Корабел', en: 'Shipwright', skills: ['history', 'perception'], tools: ['carpenters-tools', 'vehicles-water'],
    equip: [{ id: 'carpenters-tools' }, { id: 'book' }, { id: 'ink' }, { id: 'ink-pen' }, { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('ill-patch-that-up', 'Я залатаю!')],
  },
  {
    book: 'gos', id: 'marine', n: 'Морской пехотинец', en: 'Marine', skills: ['athletics', 'survival'], tools: ['vehicles-water', 'vehicles-land'],
    equip: [{ id: 'dagger' }, named('Сложенный флаг с эмблемой вашего корабля или отряда'), { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('steady-march', 'Выносливый')],
  },
  {
    book: 'gos', id: 'fisher', n: 'Рыбак', en: 'Fisher', skills: ['history', 'survival'], choose: [langAny('fisher-lang')],
    equip: [{ id: 'fishing-tackle' }, { id: 'net' }, named('Любимая рыболовная приманка или промасленные болотные сапоги'), { id: 'travelers-clothes' }, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('bountiful-catch', 'Богатый улов')],
  },
  // ——— Стриксхейвен: факультеты. Каждая даёт черту «Поступивший в Стриксхейвен» и пять пар заклинаний в список класса ———
  {
    book: 'scc', id: 'witherbloom-student', n: 'Студент Визерблума', en: 'Witherbloom Student', skills: ['nature', 'survival'], tools: ['herbalism-kit'], choose: [langAny('witherbloom-lang')],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, named('Книга по идентификации растений'), { id: 'iron-pot' }, { id: 'herbalism-kit' }, uniform, { id: 'pouch' }],
    gold: '15 gp', feats: [feat('witherbloom-admission', 'Поступивший в Визерблум', { choose: [{ id: 'witherbloom-admission-pick', n: 'Черта', from: { feats: ['strixhaven-initiate'], set: { 'strixhaven-initiate-college': 'strixhaven-witherbloom' } } }], spells: college(COLLEGE_SPELLS.witherbloom), note: 'если вы заклинатель, десять заклинаний факультета добавляются в список вашего класса' })],
  },
  {
    book: 'scc', id: 'quandrix-student', n: 'Студент Квандрикса', en: 'Quandrix Student', skills: ['arcana', 'nature'],
    choose: [toolPick('quandrix-tool', 'artisan', 'Ремесленные инструменты'), langAny('quandrix-lang')],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'abacus' }, named('Книга по теории магии'), uniform, { id: 'pouch' }],
    gold: '15 gp', feats: [feat('quandrix-admission', 'Поступивший в Квандрикс', { choose: [{ id: 'quandrix-admission-pick', n: 'Черта', from: { feats: ['strixhaven-initiate'], set: { 'strixhaven-initiate-college': 'strixhaven-quandrix' } } }], spells: college(COLLEGE_SPELLS.quandrix), note: 'если вы заклинатель, десять заклинаний факультета добавляются в список вашего класса' })],
  },
  {
    book: 'scc', id: 'lorehold-student', n: 'Студент Лорхолда', en: 'Lorehold Student', skills: ['history', 'religion'], choose: [langAny('lorehold-langs', 2)],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { id: 'hammer' }, { id: 'hooded-lantern' }, { id: 'tinderbox' }, named('Том по истории'), uniform, { id: 'pouch' }],
    gold: '15 gp', feats: [feat('lorehold-admission', 'Поступление в Лорхолд', { choose: [{ id: 'lorehold-admission-pick', n: 'Черта', from: { feats: ['strixhaven-initiate'], set: { 'strixhaven-initiate-college': 'strixhaven-lorehold' } } }], spells: college(COLLEGE_SPELLS.lorehold), note: 'если вы заклинатель, десять заклинаний факультета добавляются в список вашего класса' })],
  },
  {
    book: 'scc', id: 'prismari-student', n: 'Студент Призмари', en: 'Prismari Student', skills: ['acrobatics', 'performance'],
    choose: [toolPick('prismari-tool', [...MUSIC, ...ARTISAN], 'Музыкальный инструмент или ремесленные инструменты'), langAny('prismari-lang')],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { or: [[{ any: 'artisan' }], [{ any: 'music' }]] }, uniform, { id: 'pouch' }],
    gold: '10 gp', feats: [feat('prismari-admission', 'Поступивший в Призмари', { choose: [{ id: 'prismari-admission-pick', n: 'Черта', from: { feats: ['strixhaven-initiate'], set: { 'strixhaven-initiate-college': 'strixhaven-prismari' } } }], spells: college(COLLEGE_SPELLS.prismari), note: 'если вы заклинатель, десять заклинаний факультета добавляются в список вашего класса' })],
  },
  {
    book: 'scc', id: 'silverquill-student', n: 'Студент Сильверквилла', en: 'Silverquill Student', skills: ['intimidation', 'persuasion'], choose: [langAny('silverquill-langs', 2)],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, named('Книга поэзии'), uniform, { id: 'pouch' }],
    gold: '15 gp', feats: [feat('silverquill-admission', 'Поступивший в Сильверквилл', { choose: [{ id: 'silverquill-admission-pick', n: 'Черта', from: { feats: ['strixhaven-initiate'], set: { 'strixhaven-initiate-college': 'strixhaven-silverquill' } } }], spells: college(COLLEGE_SPELLS.silverquill), note: 'если вы заклинатель, десять заклинаний факультета добавляются в список вашего класса' })],
  },
  // ——— Гробница Аннигиляции ———
  {
    book: 'toa', id: 'anthropologist', n: 'Антрополог', en: 'Anthropologist', skills: ['insight', 'religion'], choose: [langAny('anthropologist-langs', 2)],
    equip: [named('Дневник в кожаной обложке'), { id: 'ink' }, { id: 'ink-pen' }, { id: 'travelers-clothes' }, named('Безделушка особой важности'), { id: 'pouch' }],
    gold: '10 gp', feats: [feat('adept-linguist', 'Искусный лингвист', TALK)],
  },
  {
    book: 'toa', id: 'archaeologist', n: 'Археолог', en: 'Archaeologist', skills: ['history', 'survival'],
    choose: [toolPick('archaeologist-tool', ['cartographers-tools', 'navigators-tools'], 'Инструменты картографа или навигатора'), langAny('archaeologist-lang')],
    equip: [named('Деревянный тубус с картой затерянного города или подземелья'), { id: 'bullseye-lantern' }, { id: 'miners-pick' }, { id: 'travelers-clothes' }, { id: 'shovel' }, { id: 'tent' }, named('Безделушка с последних раскопок'), { id: 'pouch' }],
    gold: '25 gp', feats: [feat('historical-knowledge', 'Исторические знания')],
  },
  // ——— Ведьмосвет ———
  {
    book: 'wbw', id: 'witchlight-hand', n: 'Подручный Ведьмосвета', en: 'Witchlight Hand', skills: ['performance', 'sleight'],
    choose: [toolPick('witchlight-tool', ['disguise-kit', ...MUSIC], 'Набор для грима или музыкальный инструмент'), langAny('witchlight-lang')],
    equip: [{ or: [[{ id: 'disguise-kit' }], [{ any: 'music' }]] }, { id: 'playing-card-set' }, { id: 'costume-clothes' }, named('Безделушка (бросок по таблице фейских безделушек)'), { id: 'pouch' }],
    gold: '8 gp', feats: [feat('carnival-worker', 'Работник карнавала')],
  },
  {
    book: 'wbw', id: 'feylost', n: 'Потерявшийся в царстве фей', en: 'Feylost', skills: ['deception', 'survival'],
    choose: [toolPick('feylost-music', 'music', 'Музыкальный инструмент'), langOf('feylost-lang', ['elvish', 'gnomish', 'goblin', 'sylvan'])],
    equip: [{ any: 'music' }, { id: 'travelers-clothes' }, named('Три безделушки Страны Фей'), { id: 'pouch' }],
    gold: '8 gp', feats: [feat('feywild-connection', 'Связь с царством фей', TALK)],
  },
];
