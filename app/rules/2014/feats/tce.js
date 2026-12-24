// Черты «Котла Таши со всякой всячиной» (15). Цифры сверены с английской книгой (стр. 79–81), названия — dnd.su.

import { FIGHTER_STYLES } from '../options/fighting-styles.js';
import { invocations } from '../options/invocations.js';

import { AB6, ALL_LISTS, abPick, half, sp, cantrip, spellPick, expertise } from './parts.js';

/** Воззвания без требований (уровня колдуна, договора, заговора): их может взять любой заклинатель (Адепт таинств). */
const FREE_INVOCATIONS = invocations.filter((o) => !o.lvl && !o.pre).map((o) => o.id);

/** @type {any[]} */
export const tce = [
  { id: 'artificer-initiate', n: 'Посвящённый в изобретательство', en: 'Artificer Initiate', book: 'tce', page: 79,
    choose: [
      spellPick('artificer-initiate-cantrip', 'Заговор изобретателя', { lists: ['artificer'], lvl: [0] }, { ab: 'int' }),
      spellPick('artificer-initiate-spell', 'Заклинание изобретателя 1 круга', { lists: ['artificer'], lvl: [1] }, { ab: 'int', use: 'long', slots: true }),
      { id: 'artificer-initiate-tool', n: 'Инструменты ремесленника', from: { tools: 'artisan' } },
    ],
    note: 'выбранными инструментами можно пользоваться как фокусировкой для заклинаний на Интеллекте' },
  { id: 'chef', n: 'Шеф-повар', en: 'Chef', book: 'tce', page: 79, asi: half('con', 'wis'),
    mods: [{ k: 'prof.tool.cooks-utensils' }],
    note: 'на коротком отдыхе еда на 4 + бонус мастерства существ: тратящий кости хитов восстанавливает ещё 1к8; за час или на продолжительном отдыхе — угощения по числу бонуса мастерства (8 часов): бонусным действием съесть одно — временные хиты, равные бонусу мастерства' },
  { id: 'crusher', n: 'Крушитель', en: 'Crusher', book: 'tce', page: 79, asi: half('str', 'con'),
    acts: [
      { id: 'crusher-push', n: 'Крушитель: сдвинуть', cost: 'free', when: 'my-hit', if: 'type:blunt', turnOnce: 'crusher', note: 'цель (не больше чем на размер крупнее вас) сдвигается на 5 футов в свободное место' },
      { id: 'crusher-crit', n: 'Крушитель: крит', cost: 'free', when: 'crit', if: 'type:blunt', note: 'атаки по цели с преимуществом до начала вашего следующего хода' },
    ],
    note: 'раз в ход, попав атакой с дробящим уроном: сдвинуть цель (не больше чем на размер крупнее вас) на 5 футов; критическое попадание дробящим — атаки по цели с преимуществом до начала вашего следующего хода' },
  { id: 'eldritch-adept', n: 'Адепт таинств', en: 'Eldritch Adept', book: 'tce', page: 79, pre: { cast: true },
    choose: [
      { id: 'eldritch-adept-invocation', n: 'Воззвание', from: { grp: 'invocation', only: FREE_INVOCATIONS, onlyNot: 'warlock' }, ab: '$eldritch-adept-ab.ab', swap: 'level' },
      abPick('eldritch-adept-ab'),
    ],
    note: 'одно воззвание колдуна без требований (воззвание с требованием — только колдуну, который ему отвечает); на каждом новом уровне можно заменить' },
  { id: 'fey-touched', n: 'Затронутый феями', en: 'Fey Touched', book: 'tce', page: 79, asi: half('int', 'wis', 'cha'),
    spells: [sp('misty-step', '$fey-touched', 'long', true)],
    choose: [spellPick('fey-touched-spell', 'Заклинание 1 круга (прорицание или очарование)', { lists: ALL_LISTS, lvl: [1], school: ['divination', 'enchantment'] }, { ab: '$fey-touched', use: 'long', slots: true })] },
  { id: 'fighting-initiate', n: 'Посвящённый в боевое искусство', en: 'Fighting Initiate', book: 'tce', page: 80, pre: { prof: 'weapon.martial' },
    choose: [{ id: 'fighting-initiate-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: FIGHTER_STYLES }, swap: 'asi' }],
    note: 'стиль, которого у вас ещё нет; на уровне с увеличением характеристик можно заменить' },
  { id: 'gunner', n: 'Знаток огнестрельного оружия', en: 'Gunner', book: 'tce', page: 80, asi: half('dex'),
    mods: [{ k: 'loading.none', if: 'prof & !with:light-crossbow|heavy-crossbow|hand-crossbow|blowgun' }],
    note: 'владение огнестрельным оружием; свойство «перезарядка» не мешает; враг в 5 футах не даёт помехи на дальнобойные атаки' },
  { id: 'metamagic-adept', n: 'Адепт метамагии', en: 'Metamagic Adept', book: 'tce', page: 80, pre: { cast: true },
    choose: [{ id: 'metamagic-adept-options', n: 'Два варианта метамагии', from: { grp: 'metamagic' }, count: 2, swap: 'asi' }],
    res: [{ id: 'metamagic-adept-points', n: 'Единицы чародейства (только на метамагию)', max: 2, on: 'long' }],
    note: 'на заклинание — только один вариант метамагии, если вариант не говорит иного' },
  { id: 'piercer', n: 'Пронзатель', en: 'Piercer', book: 'tce', page: 80, asi: half('str', 'dex'),
    mods: [{ k: 'crit.dice', v: 1, if: 'type:pierce' }],
    acts: [{ id: 'piercer-reroll', cost: 'free', when: 'my-dmg', if: 'type:pierce', turnOnce: 'piercer', hook: 'reroll-die', note: 'одна кость колющего урона заново, новое число остаётся' }],
    note: 'раз в ход, попав атакой с колющим уроном: перебросить одну кость урона (берёте новое); критическое попадание колющим — ещё одна кость урона' },
  { id: 'poisoner', n: 'Отравитель', en: 'Poisoner', book: 'tce', page: 80,
    mods: [{ k: 'ignore.res.poi' }, { k: 'prof.tool.poisoners-kit' }],
    acts: [{ id: 'poisoner-coat', cost: 'bonus', note: 'нанести яд на оружие или боеприпас' }],
    note: 'час работы с набором отравителя и 50 зм материалов: доз сильного яда по числу бонуса мастерства; на оружии держится минуту или до попадания; раненый — спасбросок Телосложения Сл 14 или 2к8 ядом и отравлен до конца вашего следующего хода' },
  { id: 'shadow-touched', n: 'Затронутый тенью', en: 'Shadow Touched', book: 'tce', page: 80, asi: half('int', 'wis', 'cha'),
    spells: [sp('invisibility', '$shadow-touched', 'long', true)],
    choose: [spellPick('shadow-touched-spell', 'Заклинание 1 круга (иллюзия или некромантия)', { lists: ALL_LISTS, lvl: [1], school: ['illusion', 'necromancy'] }, { ab: '$shadow-touched', use: 'long', slots: true })] },
  { id: 'skill-expert', n: 'Эксперт в навыке', en: 'Skill Expert', book: 'tce', page: 80, asi: half(...AB6),
    choose: [{ id: 'skill-expert-skill', n: 'Навык', from: { skills: 'any' } }, expertise('skill-expert-expertise')],
    note: 'компетентность — в навыке, которым вы уже владеете и в котором ещё нет удвоенного бонуса' },
  { id: 'slasher', n: 'Рубака', en: 'Slasher', book: 'tce', page: 81, asi: half('str', 'dex'),
    acts: [
      { id: 'slasher-slow', n: 'Рубака: замедлить', cost: 'free', when: 'my-hit', if: 'type:slash', turnOnce: 'slasher', note: 'скорость цели −10 футов до начала вашего следующего хода' },
      { id: 'slasher-crit', n: 'Рубака: крит', cost: 'free', when: 'crit', if: 'type:slash', note: 'у цели помеха на все атаки до начала вашего следующего хода' },
    ],
    note: 'раз в ход, попав атакой с рубящим уроном: скорость цели −10 футов до начала вашего следующего хода; критическое попадание рубящим — у цели помеха на все атаки до начала вашего следующего хода' },
  { id: 'telekinetic', n: 'Телекинетик', en: 'Telekinetic', book: 'tce', page: 81, asi: half('int', 'wis', 'cha'),
    spells: [cantrip('mage-hand', '$telekinetic')],
    acts: [{ id: 'telekinetic-shove', cost: 'bonus', range: 30, save: { ab: 'str', dc: '8 + pb + mod.$telekinetic' }, note: 'существо, которое вы видите: при провале сдвинуть на 5 футов к себе или от себя (можно провалить добровольно)' }],
    note: '«Волшебная рука» без вербального и соматического компонентов, рука может быть невидимой; если заговор уже был, его дальность +30 футов' },
  { id: 'telepathic', n: 'Телепат', en: 'Telepathic', book: 'tce', page: 81, asi: half('int', 'wis', 'cha'),
    spells: [sp('detect-thoughts', '$telepathic', 'long', true)],
    note: 'телепатически говорите с существом в 60 футах, которое видите, на известном вам языке (ответить так же оно не может); «Обнаружение мыслей» этой чертой — без ячейки и компонентов' },
];
