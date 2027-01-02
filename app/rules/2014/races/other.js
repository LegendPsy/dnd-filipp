// Остальные расы 2014: гит (MTF), грунг и тортл (TOA), локата (LR), чейнджлинг, калаштар, кованый, шифтер (ERLW),
// сказочный (фэйри) и зайцегон (WBtW), дампир, ведьмовская кровь и возрождённый (VRGR), совлин (SCC), кендер (DSotDQ),
// своё происхождение (TCE). Тред E2; сверено с dnd.su. Ряды «Маленький или Средний» решает игрок (parts.sizeChoice).

import { skillOrToolPlain } from '../feats/parts.js';
import { dark, resist, skills, sp, once, noComp, saying, plus, anyLang, except, flexPlus, sizeChoice, wings } from './parts.js';

const M = { size: 'medium', type: 'humanoid' };

/** Гит (MTF): гитъянки и гитцераи. @type {any} */
export const gith = {
  id: 'gith', n: 'Гит', en: 'Gith', book: 'mtf', ...M,
  speed: { walk: 30 }, asi: { int: 1 }, langs: ['common', 'gith'],
  subs: [
    {
      id: 'githyanki', n: 'Гитъянки', en: 'Githyanki', asi: { str: 2 },
      feats: [
        { id: 'decadent-mastery', n: 'Декадентское мастерство', en: 'Decadent Mastery', note: 'один язык на выбор и владение одним навыком или инструментом на выбор' },
        { id: 'martial-prodigy', n: 'Воинское воспитание', en: 'Martial Prodigy', mods: [{ k: 'prof.armor.light' }, { k: 'prof.armor.medium' }, ...['shortsword', 'longsword', 'greatsword'].map((w) => ({ k: `prof.weapon.${w}` }))] },
        {
          id: 'githyanki-psionics', n: 'Псионика гитъянки', en: 'Githyanki Psionics',
          spells: [saying(noComp(sp('mage-hand', 'int')), 'рука невидима'), noComp(once('jump', 'int', 3)), noComp(once('misty-step', 'int', 5))],
          note: 'без компонентов; «Волшебная рука» невидима',
        },
      ],
      choose: [
        anyLang('decadent-language'),
        { ...skillOrToolPlain('decadent-skill', 1), n: 'Навык или инструмент' },
      ],
    },
    {
      id: 'githzerai', n: 'Гитцераи', en: 'Githzerai', asi: { wis: 2 },
      feats: [
        { id: 'monastic-training-mental-discipline', n: 'Ментальная дисциплина', en: 'Mental Discipline', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:frightened' }] },
        {
          id: 'githzerai-psionics', n: 'Псионика гитцераев', en: 'Githzerai Psionics',
          spells: [saying(noComp(sp('mage-hand', 'wis')), 'рука невидима'), noComp(once('shield', 'wis', 3)), noComp(once('detect-thoughts', 'wis', 5))],
          note: 'без компонентов; «Волшебная рука» невидима',
        },
      ],
    },
  ],
};

/** Грунг (TOA). @type {any} */
export const grung = {
  id: 'grung', n: 'Грунг', en: 'Grung', book: 'toa', size: 'small', type: 'humanoid',
  speed: { walk: 25, climb: 25 }, asi: { dex: 2, con: 1 }, langs: ['grung'],
  feats: [
    skills('arboreal-alertness', 'Древесная бдительность', 'Arboreal Alertness', ['perception']),
    { id: 'grung-amphibious', n: 'Амфибия', en: 'Amphibious', mods: [{ k: 'breathe.water' }] },
    { id: 'poison-immunity', n: 'Иммунитет к ядам', en: 'Poison Immunity', mods: [{ k: 'imm.poi' }, { k: 'cimm.poisoned' }] },
    {
      id: 'poisonous-skin', n: 'Ядовитая кожа', en: 'Poisonous Skin',
      acts: [
        { id: 'poisonous-skin-touch', n: 'Ядовитая кожа: коснулись', cost: 'free', save: { ab: 'con', dc: 12 }, cond: [{ id: 'poisoned', dur: '1 min' }], note: 'существо схватило вас или коснулось вашей кожи; когда касания уже нет, оно повторяет спасбросок в конце каждого своего хода' },
        { id: 'poisonous-skin-blade', n: 'Ядовитая кожа: яд на оружии', cost: 'free', when: 'my-hit', if: 'atk:weapon & type:pierce', save: { ab: 'con', dc: 12 }, dmg: [{ d: '2d4', t: 'poi' }], note: 'колющее оружие, смазанное вашим ядом при этой же атаке: провал — 2к4 урона ядом' },
      ],
      note: 'существо, схватившее вас или коснувшееся кожи, проходит спасбросок Телосложения Сл 12 или отравлено на 1 минуту; колющее оружие можно смазать: при попадании спасбросок Сл 12 или 2к4 урона ядом',
    },
    { id: 'standing-leap', n: 'Прыжок с места', en: 'Standing Leap', mods: [{ k: 'say.speed', v: 'прыжок в длину до 25 футов, в высоту до 15 футов, с разбегом или без' }], note: 'прыжок в длину до 25 футов, в высоту до 15 футов, с разбегом или без' },
    { id: 'water-dependency', n: 'Зависимость от воды', en: 'Water Dependency', note: 'если за день вы не провели в воде хотя бы 1 час, в конце дня получаете степень истощения; снимается магией или часом в воде' },
  ],
  note: 'говорит, читает и пишет только на языке грунгов',
};

/** Локата (LR). @type {any} */
export const locathah = {
  id: 'locathah', n: 'Локата', en: 'Locathah', book: 'lr', ...M,
  speed: { walk: 30, swim: 30 }, asi: { str: 2, dex: 1 }, langs: ['common', 'aquan'],
  feats: [
    { id: 'locathah-natural-armor', n: 'Природный доспех', en: 'Natural Armor', mods: [{ k: 'ac.natural', v: '12 + mod.dex' }], note: 'КД 12 + мод. Ловкости без доспеха или если он даёт меньше; щит прибавляется как обычно' },
    skills('observant-athletic', 'Наблюдательный и спортивный', 'Observant & Athletic', ['perception', 'athletics']),
    {
      id: 'leviathan-will', n: 'Воля Левиафана', en: 'Leviathan Will',
      mods: ['frightened', 'poison', 'charmed', 'stunned', 'paralyzed', 'sleep-magic'].map((t) => ({ k: 'adv.save', if: `vs:${t}` })),
      note: 'преимущество на спасброски от испуга, отравления, очарования, ошеломления, паралича и усыпления',
    },
    { id: 'limited-amphibiousness', n: 'Частичная земноводность', en: 'Limited Amphibiousness', mods: [{ k: 'breathe.water' }], note: 'нужно погружаться в воду хотя бы раз в 4 часа, иначе вы начинаете задыхаться' },
  ],
};

/** Тортл (TOA). @type {any} */
export const tortle = {
  id: 'tortle', n: 'Тортл', en: 'Tortle', book: 'toa', ...M,
  speed: { walk: 30 }, asi: { str: 2, wis: 1 }, langs: ['aquan', 'common'],
  feats: [
    { id: 'tortle-claws', n: 'Когти', en: 'Claws', mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.slash' }], note: 'безоружный удар когтями: рубящий урон 1к4 + мод. Силы' },
    { id: 'tortle-hold-breath', n: 'Задерживание дыхания', en: 'Hold Breath', note: 'можно не дышать 1 час' },
    { id: 'tortle-natural-armor', n: 'Природный доспех', en: 'Natural Armor', mods: [{ k: 'ac.natural', v: '17' }, { k: 'ac.armor.none' }], note: 'КД 17, Ловкость не учитывается; доспехи вам не помогают, щит работает как обычно' },
    {
      id: 'shell-defense', n: 'Панцирная защита', en: 'Shell Defense',
      acts: [{
        id: 'shell-defense', cost: 'action',
        eff: { id: 'shell-defense', dur: 'disp', mods: [{ k: 'ac', v: 4 }, { k: 'adv.save-str' }, { k: 'adv.save-con' }, { k: 'dis.save-dex' }, { k: 'speed.mul', v: 0 }, { k: 'no.reaction' }, { k: 'no.action' }], cond: ['prone'], quit: 'bonus' },
        note: 'пока вы в панцире: лежите, скорость 0, нет реакций, единственное возможное действие — бонусным вылезти',
      }],
    },
    skills('survival-instinct', 'Инстинкт выживания', 'Survival Instinct', ['survival']),
  ],
};

/** Чейнджлинг (ERLW). @type {any} */
export const changeling = {
  id: 'changeling', n: 'Чейнджлинг', en: 'Changeling', book: 'erlw', ...M,
  speed: { walk: 30 }, asi: { cha: 2 }, langs: ['common'],
  feats: [
    plus('changeling-asi', 1, except('cha')),
    { id: 'shapechanger', where: ['talk'], n: 'Перевёртыш', en: 'Shapechanger', acts: [{ id: 'shapechanger', cost: 'action', note: 'изменить внешность и голос или вернуться в свой облик; игровые характеристики и снаряжение не меняются, облик существа, которого вы не видели, скопировать нельзя' }] },
  ],
  choose: [
    { id: 'changeling-instincts', n: 'Инстинкты чейнджлинга', from: { skills: ['intimidation', 'deception', 'insight', 'persuasion'] }, count: 2 },
    anyLang('changeling-languages', 2),
  ],
};

/** Калаштар (ERLW). @type {any} */
export const kalashtar = {
  id: 'kalashtar', n: 'Калаштар', en: 'Kalashtar', book: 'erlw', ...M,
  speed: { walk: 30 }, asi: { wis: 2, cha: 1 }, langs: ['common', 'quori'],
  feats: [
    { id: 'dual-mind', n: 'Двойственность разума', en: 'Dual Mind', mods: [{ k: 'adv.save-wis' }] },
    resist('mental-discipline', 'Ментальная дисциплина', 'Mental Discipline', 'psy'),
    { id: 'mind-link', n: 'Связь разумов', en: 'Mind Link', acts: [{ id: 'mind-link', cost: 'free', range: 'sight', note: 'телепатическая речь с видимым существом на расстоянии до уровень × 10 футов; действием можно позволить ему отвечать вам на 1 час (только одному существу)' }] },
    { id: 'severed-from-dreams', n: 'Отделённый от снов', en: 'Severed from Dreams', note: 'иммунитет к заклинаниям и эффектам, влияющим на сны («Сновидение» и т. п.), но не к усыплению' },
  ],
  choose: [anyLang('kalashtar-language')],
};

/** Кованый (ERLW). @type {any} */
export const warforged = {
  id: 'warforged', n: 'Кованый', en: 'Warforged', book: 'erlw', ...M,
  speed: { walk: 30 }, asi: { con: 2 }, langs: ['common'],
  feats: [
    plus('warforged-asi', 1, except('con')),
    {
      id: 'warforged-resilience', n: 'Стойкость кованых', en: 'Constructed Resilience',
      mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }, { k: 'immune.disease' }, { k: 'immune.sleep-magic' }],
      note: 'не нужно есть, пить и дышать; не нужно спать',
    },
    { id: 'sentrys-rest', n: 'Отдых стража', en: "Sentry's Rest", mods: [{ k: 'rest.long.h', v: 6 }], note: 'продолжительный отдых: 6 часов неподвижности и бездействия вместо сна, вы остаётесь в сознании и всё видите и слышите' },
    {
      id: 'integrated-protection', n: 'Встроенная защита', en: 'Integrated Protection', mods: [{ k: 'ac', v: 1 }],
      note: 'надеть или снять доспех (кроме щита) можно за 1 час, встроив его в тело; встроенный доспех нельзя забрать против вашей воли, пока вы живы',
    },
  ],
  choose: [
    { id: 'specialized-design-skill', n: 'Специальная сборка: навык', from: { skills: 'any' } },
    { id: 'specialized-design-tool', n: 'Специальная сборка: инструмент', from: { tools: 'any' } },
    anyLang('warforged-language'),
  ],
};

/**
 * Шифтер (ERLW): «смена формы» общая, бонусы каждой разновидности свои.
 * @param {string} p @param {any[]} mods @param {string} note @param {{thp?: string, acts?: any[]}} [more] лишние временные хиты и действия, пока форма изменена
 */
const shifting = (p, mods, note, more = {}) => ({
  id: `${p}-shifting`, n: 'Смена формы', en: 'Shifting',
  acts: [{
    id: `${p}-shifting`, cost: 'bonus', use: { n: 1, on: ['short', 'long'] }, thp: `max(1, lvl + mod.con)${more.thp ? ` + ${more.thp}` : ''}`, tgt: { self: 'only' },
    eff: { id: `${p}-shifting`, dur: '1 min', quit: 'bonus', mods, ...(more.acts ? { acts: more.acts } : {}) },
    note: `временные хиты, равные уровню + мод. Телосложения (минимум 1); форма держится 1 минуту; ${note}; прекратить раньше можно бонусным действием`,
  }],
});

/** @type {any} */
export const shifter = {
  id: 'shifter', n: 'Шифтер', en: 'Shifter', book: 'erlw', ...M,
  speed: { walk: 30 }, langs: ['common'],
  feats: [dark('shifter')],
  subs: [
    {
      id: 'beasthide', n: 'Зверошкур', en: 'Beasthide', asi: { con: 2, str: 1 },
      feats: [
        skills('beasthide-tough', 'Крепкий', 'Tough', ['athletics']),
        shifting('beasthide', [{ k: 'ac', v: 1 }], '+1 к КД, пока форма изменена; ещё 1к6 временных хитов', { thp: '1d6' }),
      ],
    },
    {
      id: 'longtooth', n: 'Длиннозуб', en: 'Longtooth', asi: { str: 2, dex: 1 },
      feats: [
        skills('longtooth-fierce', 'Жестокость', 'Fierce', ['intimidation']),
        shifting('longtooth', [], 'пока форма изменена, бонусным действием безоружный удар клыками: колющий урон 1к6 + мод. Силы', {
          acts: [{ id: 'longtooth-fangs', n: 'Удар клыками', cost: 'bonus', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'pierce' }], note: 'безоружный удар клыками, пока форма изменена' }],
        }),
      ],
    },
    {
      id: 'swiftstride', n: 'Быстроног', en: 'Swiftstride', asi: { dex: 2, cha: 1 },
      feats: [
        skills('swiftstride-graceful', 'Грация', 'Graceful', ['acrobatics']),
        shifting('swiftstride', [{ k: 'speed.walk.add', v: 10 }], 'скорость ходьбы +10 футов; реакцией сдвинуться на 10 футов, когда существо заканчивает ход в 5 футах (без провоцированных атак)', {
          acts: [{ id: 'swiftstride-step', n: 'Отскок', cost: 'reaction', when: 'end-turn-near', note: 'существо закончило ход в 5 футах от вас: переместитесь до 10 футов без провоцированных атак' }],
        }),
      ],
    },
    {
      id: 'wildhunt', n: 'Дикий охотник', en: 'Wildhunt', asi: { wis: 2, dex: 1 },
      feats: [
        skills('wildhunt-natural-tracker', 'Следопыт от природы', 'Natural Tracker', ['survival']),
        shifting('wildhunt', [{ k: 'adv.check-wis' }, { k: 'noadv.attacked', if: '!cond:incapacitated' }], 'проверки Мудрости с преимуществом; существа в 30 футах не могут атаковать вас с преимуществом, пока вы дееспособны'),
      ],
    },
  ],
};

/** Сказочный / фэйри (WBtW): фея. Заклинательная характеристика на выбор. @type {any} */
export const fairy = {
  id: 'fairy', n: 'Фэйри', en: 'Fairy', book: 'wbtw', size: 'small', type: 'fey',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    flexPlus('fairy-asi'),
    {
      id: 'fairy-magic', n: 'Магия фей', en: 'Fairy Magic',
      choose: [{
        id: 'fairy-magic-ab', n: 'Заклинательная характеристика',
        from: { opts: ['int', 'wis', 'cha'].map((a) => ({
          id: a, n: { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' }[a], spells: [sp('druidcraft', a), { ...once('faerie-fire', a, 3), slots: true }, { ...once('enlarge-reduce', a, 5), slots: true }],
        })) },
      }],
    },
    wings('fairy-flight', 'speed.walk'),
  ],
  choose: [anyLang('fairy-language')],
};

/** Зайцегон (WBtW). @type {any} */
export const harengon = {
  id: 'harengon', n: 'Зайцегон', en: 'Harengon', book: 'wbtw', size: 'small', type: 'humanoid',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    flexPlus('harengon-asi'),
    { id: 'hare-trigger', n: 'Заячье сердце', en: 'Hare-Trigger', mods: [{ k: 'init', v: 'pb' }] },
    skills('leporine-senses', 'Длинные уши', 'Leporine Senses', ['perception']),
    {
      id: 'lucky-footwork', n: 'Сильные ноги', en: 'Lucky Footwork',
      acts: [{ id: 'lucky-footwork', cost: 'reaction', when: 'fail-save', roll: '1d4', hook: 'add-to-roll', if: 'ab:dex & !cond:prone', note: 'только спасбросок Ловкости; нельзя, если вы сбиты с ног или скорость 0' }],
    },
    { id: 'rabbit-hop', n: 'Кроличий прыжок', en: 'Rabbit Hop', acts: [{ id: 'rabbit-hop', cost: 'bonus', use: { n: 'pb', on: 'long' }, note: 'прыжок на пятикратный бонус мастерства футов без провоцированных атак; нужна скорость больше 0' }] },
  ],
  choose: [sizeChoice('harengon-size'), anyLang('harengon-language')],
};

/** Возможные «наследия» VRGR: ряд общих кирпичей. @param {string} p */
const lineageBase = (p) => [flexPlus(`${p}-asi`), {
  id: `${p}-ancestral-legacy`, n: 'Наследие предков', en: 'Ancestral Legacy',
  note: 'если вы заменяете расу, можно сохранить навыки и скорости лазания, полёта и плавания прежней расы; иначе два навыка на выбор',
  choose: [{ id: `${p}-skills`, n: 'Два навыка на выбор', from: { skills: 'any' }, count: 2 }],
}];

/** Дампир (VRGR). @type {any} */
export const dhampir = {
  id: 'dhampir', n: 'Дампир', en: 'Dhampir', book: 'vrgr', size: 'small', type: 'humanoid',
  speed: { walk: 35, climb: 35 }, langs: ['common'],
  feats: [
    ...lineageBase('dhampir'),
    dark('dhampir'),
    { id: 'undead-nature', n: 'Природа нежити', en: 'Deathless Nature', note: 'вам не нужно дышать' },
    { id: 'spider-climb', n: 'Паучье лазание', en: 'Spider Climb', note: 'с 3 уровня можно двигаться по вертикальным поверхностям и потолкам, оставляя руки свободными' },
    {
      id: 'vampiric-bite', n: 'Укус вампира', en: 'Vampiric Bite',
      // VRGR: клыки — природное оружие, простое рукопашное с владением, 1к4 колющего, Телосложение вместо Силы; при хитах не больше
      // половины — преимущество на атаки укусом; попали не по конструкту и не по нежити — бонус мастерства раз за продолжительный отдых
      // восстановить хиты, равные урону, или бонус к следующей проверке или атаке, равный урону
      mods: [{ k: 'adv.attack', if: 'hp:half & with:vampiric-bite' }],
      acts: [
        { id: 'vampiric-bite', cost: 'action', atk: 'melee-weapon', hit: 'pb + mod.con', dmg: [{ d: '1d4 + mod.con', t: 'pierce' }], note: 'укус клыками — простое рукопашное оружие, одна из атак действия Атака; преимущество при хитах не больше половины' },
        { id: 'vampiric-bite-drain', n: 'Укус вампира: подпитка', cost: 'free', when: 'my-dmg', if: 'with:vampiric-bite', hitOne: 'vampiric-bite', use: { n: 'pb', on: 'long' }, drain: 'last', note: 'цель не конструкт и не нежить, урон укуса уже брошен: восстановите столько же хитов' },
        { id: 'vampiric-bite-power', n: 'Укус вампира: прилив сил', cost: 'free', when: 'my-dmg', if: 'with:vampiric-bite', hitOne: 'vampiric-bite', pay: [{ res: 'vampiric-bite-drain' }], tgt: { self: 'only' },
          eff: { id: 'vampiric-bite-power', dur: 'disp', end: 'used-up', acts: [{ id: 'vampiric-bite-add', n: 'Прилив сил', cost: 'free', when: ['miss', 'check', 'fail-check'], use: { n: 1, on: 'never' }, hook: 'add-to-roll', roll: 'n', upTo: { n: '8 + mod.con', ask: 'Сколько урона нанёс укус?' }, note: 'ваша следующая проверка характеристики или атака: к броску прибавляется урон того укуса' }] },
          note: 'вместо хитов: бонус к следующей проверке характеристики или броску атаки, равный урону укуса' },
      ],
    },
  ],
  choose: [sizeChoice('dhampir-size'), anyLang('dhampir-language')],
};

/** Ведьмовская кровь (VRGR): фея. @type {any} */
export const hexblood = {
  id: 'hexblood', n: 'Ведьмовская кровь', en: 'Hexblood', book: 'vrgr', size: 'small', type: 'fey',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    ...lineageBase('hexblood'),
    dark('hexblood'),
    {
      id: 'eerie-token', n: 'Жуткий сувенир', en: 'Eerie Token',
      acts: [{ id: 'eerie-token', cost: 'bonus', use: { n: 1, on: 'long' }, tgt: { self: 'only' },
        eff: {
          id: 'eerie-token', dur: 'disp', end: 'rest-long',
          acts: [
            { id: 'eerie-token-word', n: 'Жуткий сувенир: послание', cost: 'action', note: 'мысленное послание до 25 слов тому, кто держит или носит сувенир, пока он не дальше 10 миль' },
            { id: 'eerie-token-trance', n: 'Жуткий сувенир: транс', cost: 'action', ends: 'eerie-token', tgt: { self: 'only' }, eff: { id: 'eerie-token-trance', dur: '1 min', end: 'incapacitated', cond: ['blinded', 'deafened'] }, note: 'до минуты видите и слышите от сувенира, будто вы там; к тому, что вокруг вас, вы слепы и глухи; потом сувенир рассыпается' },
          ],
        },
        note: 'отделить прядь волос, ноготь или зуб; до продолжительного отдыха, пока сувенир не дальше 10 миль: действием послать мысленное послание (до 25 слов) тому, кто его держит, или действием войти в транс до 1 минуты и видеть и слышать от сувенира, будто вы там; в трансе вы слепы и глухи к тому, что вокруг вас, а после него сувенир безвредно разрушается' }],
    },
    {
      id: 'hex-magic', n: 'Ведьмовская магия', en: 'Hex Magic',
      choose: [{
        id: 'hex-magic-ab', n: 'Заклинательная характеристика',
        from: { opts: ['int', 'wis', 'cha'].map((a) => ({
          id: a, n: { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' }[a],
          spells: [{ ...once('disguise-self', a, 1), slots: true }, { ...once('hex', a, 1), slots: true }],
        })) },
      }],
      note: 'каждое без ячейки раз до продолжительного отдыха и сколько угодно раз ячейками',
    },
  ],
  choose: [sizeChoice('hexblood-size'), anyLang('hexblood-language')],
};

/** Возрождённый (VRGR). @type {any} */
export const reborn = {
  id: 'reborn', n: 'Возрождённый', en: 'Reborn', book: 'vrgr', size: 'small', type: 'humanoid',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    ...lineageBase('reborn'),
    {
      id: 'deathless-nature', n: 'Бессмертная природа', en: 'Deathless Nature',
      mods: [{ k: 'adv.save', if: 'vs:disease' }, { k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }, { k: 'adv.death' }, { k: 'immune.sleep-magic' }, { k: 'rest.long.h', v: 4 }],
      note: 'не нужно есть, пить, дышать и спать; продолжительный отдых за 4 часа неподвижности в сознании',
    },
    {
      id: 'knowledge-from-a-past-life', n: 'Знания из прошлой жизни', en: 'Knowledge from a Past Life',
      acts: [{ id: 'knowledge-from-a-past-life', when: 'check', kinds: ['skill'], cost: 'free', use: { n: 'pb', on: 'long' }, roll: '1d6', hook: 'add-to-roll', note: 'проверка характеристики с навыком: бросить к6 сразу после к20 и прибавить' }],
    },
  ],
  choose: [sizeChoice('reborn-size'), anyLang('reborn-language')],
};

/** Совлин (SCC). @type {any} */
export const owlin = {
  id: 'owlin', n: 'Совлин', en: 'Owlin', book: 'scc', size: 'small', type: 'humanoid',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    flexPlus('owlin-asi'),
    dark('owlin', 120),
    wings('owlin-flight', 'speed.walk'),
    skills('silent-feathers', 'Тихие перья', 'Silent Feathers', ['stealth']),
  ],
  choose: [sizeChoice('owlin-size'), anyLang('owlin-language')],
};

/** Кендер (DSotDQ). @type {any} */
export const kender = {
  id: 'kender', n: 'Кендер', en: 'Kender', book: 'dsotdq', size: 'small', type: 'humanoid',
  speed: { walk: 30 }, langs: ['common'],
  feats: [
    flexPlus('kender-asi'),
    { id: 'fearless', n: 'Бесстрашие', en: 'Fearless', mods: [{ k: 'adv.save', if: 'vs:frightened' }], acts: [{ id: 'fearless', cost: 'free', when: 'fail-save', if: 'vs:frightened', hook: 'roll-pass', use: { n: 1, on: 'long' }, note: 'проваленный спасбросок от испуга становится успешным' }] },
    {
      id: 'taunt', n: 'Насмешка', en: 'Taunt',
      acts: [{ id: 'taunt', cost: 'bonus', range: 60, use: { n: 'pb', on: 'long' }, save: { ab: 'wis', dc: '8 + pb + max(mod.int, mod.wis, mod.cha)' }, note: 'слышащее вас существо, которое вас понимает: провал — помеха на броски атаки по всем, кроме вас, до начала вашего следующего хода; Сл по лучшей из ваших Интеллекта, Мудрости и Харизмы' }],
    },
  ],
  choose: [
    { id: 'kender-curiosity', n: 'Любопытство кендеров', from: { skills: ['insight', 'investigation', 'sleight', 'stealth', 'survival'] } },
    anyLang('kender-language'),
  ],
};

/** Своё происхождение (TCE): +2 к одной характеристике, черта, тёмное зрение или навык. @type {any} */
export const customLineage = {
  id: 'custom-lineage', n: 'Своё происхождение', en: 'Custom Lineage', book: 'tce', size: 'small', type: 'humanoid',
  speed: { walk: 30 }, langs: ['common'],
  choose: [
    sizeChoice('custom-lineage-size'),
    { id: 'custom-lineage-feat', n: 'Черта', from: { feats: 'any' } },
    {
      id: 'custom-lineage-ab', n: 'Увеличение характеристики (+2)',
      from: { opts: ['str', 'dex', 'con', 'int', 'wis', 'cha'].map((a) => ({ id: a, n: { str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' }[a], mods: [{ k: `ab.${a}`, v: 2 }] })) },
    },
    {
      id: 'custom-lineage-variable', n: 'Выборочная особенность',
      from: { opts: [dark('custom-lineage'), { id: 'custom-lineage-skill', n: 'Владение навыком', en: 'Skill Proficiency', choose: [{ id: 'custom-lineage-skill-pick', n: 'Навык', from: { skills: 'any' } }] }] },
    },
    anyLang('custom-lineage-language'),
  ],
  note: 'считается «своим происхождением» для умений, требующих определённой расы',
};

export const other = [gith, grung, locathah, tortle, changeling, kalashtar, warforged, shifter, fairy, harengon, dhampir, hexblood, reborn, owlin, kender, customLineage];
