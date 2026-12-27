// Коллегии барда из других книг 2014: «Руководство Занатара» (Очарования, Мечей, Шёпотов), «Котёл Таши» (Созидания, Красноречия),
// «Руководство Ван Рихтена по Равенлофту» (Духов). Сверка: английский оригинал (зеркало 5etools, class-bard.json).
// Русские названия сверены со страницами dnd.su. Танцующий предмет (Созидание) — существо, ждёт тредов существ.

import { BARD, BI, BI_DIE, ALL_LISTS } from './parts.js';

/** Сколько раз — Харизма, не меньше одного. */
const CHA1 = 'max(1, mod.cha)';

/** Росчерк — только один за ход, какой бы ни был и чем бы ни оплачен (XGE, Коллегия мечей). */
const ONE_FLOURISH = { res: 'flourish-turn' };

/** @type {any} */
export const glamour = {
  id: 'glamour', n: 'Коллегия очарования', en: 'College of Glamour', book: 'xge', page: 14, cls: BARD,
  levels: { 3: ['mantle-of-inspiration', 'enthralling-performance'], 6: ['mantle-of-majesty'], 14: ['unbreakable-majesty'] },
  feats: [
    {
      // Бонусным действием потратить вдохновение: существа в 60 футах (Харизма, не меньше 1), которые видят вас, — временные хиты
      // 5 (8 с 5 уровня, 11 с 10, 14 с 15) и сразу реакцией могут переместиться на свою скорость без провоцированных атак.
      id: 'mantle-of-inspiration', n: 'Мантия вдохновения', en: 'Mantle of Inspiration',
      acts: [{ id: 'mantle-of-inspiration', n: 'Мантия вдохновения', cost: 'bonus', pay: BI, range: 60, tgt: { n: CHA1, self: true }, thp: 'step(clvl, 3:5, 5:8, 10:11, 15:14)', note: 'получив временные хиты, каждый может реакцией переместиться на свою скорость, не провоцируя атак' }],
    },
    {
      // Выступление не меньше минуты: гуманоиды в 60 футах, видевшие и слышавшие всё (Харизма, не меньше 1), — спасбросок Мудрости
      // или очарованы на час (кончается от урона, вашей атаки по нему или по его союзникам у него на глазах). Раз до короткого отдыха.
      id: 'enthralling-performance', n: 'Завораживающее выступление', en: 'Enthralling Performance',
      acts: [{ id: 'enthralling-performance', n: 'Завораживающее выступление', cost: '1 min', use: { n: 1, on: 'short' }, range: 60, tgt: { n: CHA1 }, save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: '1 h' }], note: 'только гуманоиды, видевшие и слышавшие выступление целиком; при успехе не догадываются о попытке' }],
    },
    {
      // Бонусным действием накладываете «Приказ» без ячейки и на минуту (концентрация) обретаете неземную красоту:
      // в каждый свой ход «Приказ» бонусным действием без ячейки. Очарованные вами проваливают спасбросок сами. Раз до продолжительного отдыха.
      id: 'mantle-of-majesty', n: 'Мантия величия', en: 'Mantle of Majesty',
      acts: [{
        id: 'mantle-of-majesty', n: 'Мантия величия', cost: 'bonus', use: { n: 1, on: 'long' },
        eff: { id: 'mantle-of-majesty', dur: '1 min', conc: true, acts: [{ id: 'mantle-of-majesty-command', n: 'Приказ мантии', cost: 'bonus', first: 'free', spell: 'command', note: 'без ячейки; очарованный вами проваливает спасбросок сам' }] },
        note: 'в то же бонусное действие сразу «Приказ» без ячейки (кнопка «Приказ мантии»), потом каждый ход бонусным действием',
      }],
    },
    {
      // Внешность навсегда неземная. Бонусным действием на минуту (пока дееспособны): кто впервые за ход атакует вас — спасбросок Харизмы;
      // провал — в этот ход атаковать вас не может, выбирает другую цель; успех — помеха на спасброски от ваших заклинаний в ваш следующий ход.
      id: 'unbreakable-majesty', n: 'Несокрушимое величие', en: 'Unbreakable Majesty',
      acts: [{ id: 'unbreakable-majesty', n: 'Несокрушимое величие', cost: 'bonus', use: { n: 1, on: 'short' }, eff: { id: 'unbreakable-majesty', dur: '1 min', end: 'incapacitated', acts: [{ id: 'unbreakable-majesty-save', n: 'Несокрушимое величие: спасбросок', cost: 'free', when: 'attacked', save: { ab: 'cha', dc: 'spell' }, note: 'существо впервые за ход атакует вас: провал — в этот ход вас атаковать не может, выбирает другую цель или теряет атаку; успех — помеха на спасброски от ваших заклинаний в ваш следующий ход' }] }, note: 'кончается раньше, если вы недееспособны; атакующий впервые за ход — спасбросок Харизмы против Сл заклинаний: провал — ищет другую цель, успех — помеха на спасброски от ваших заклинаний в ваш следующий ход' }],
    },
  ],
};

/** Защитный, режущий и подвижный росчерки: попали атакой оружием в действии Атака — потратить вдохновение, урон +кость. */
const FLOURISH_NOTE = 'один росчерк за ход; после попадания атакой оружием в действии Атака';

/** @type {any} */
export const swords = {
  id: 'swords', n: 'Коллегия мечей', en: 'College of Swords', book: 'xge', page: 15, cls: BARD,
  levels: { 3: ['swords-proficiencies', 'swords-fighting-style', 'blade-flourish'], 6: ['swords-extra-attack'], 14: ['masters-flourish'] },
  feats: [
    // Средние доспехи и скимитар; рукопашное оружие, которым владеете, — фокус заклинаний барда.
    { id: 'swords-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.armor.medium' }, { k: 'prof.weapon.scimitar' }], note: 'простое или воинское рукопашное оружие, которым владеете, — фокус заклинаний барда' },
    // Боевой стиль: Дуэлянт или Сражение двумя оружиями.
    { id: 'swords-fighting-style', n: 'Боевой стиль', en: 'Fighting Style', choose: [{ id: 'swords-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: ['dueling', 'two-weapon-fighting'] } }] },
    {
      // Действие Атака в свой ход: ходьба +10 футов до конца хода; попав атакой оружием — один росчерк за ход.
      id: 'blade-flourish', n: 'Росчерк клинка', en: 'Blade Flourish',
      res: [{ id: 'flourish-turn', n: 'Росчерк за ход', max: 1, on: 'turn' }],
      acts: [
        { id: 'blade-flourish', n: 'Росчерк клинка', cost: 'free', if: 'turn:own', afterAct: 'attack', eff: { id: 'blade-flourish', dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.walk.add', v: 10 }] }, note: 'когда в свой ход совершаете действие Атака' },
        // урон +кость и КД +выпавшее до начала вашего следующего хода
        { id: 'defensive-flourish', n: 'Защитный росчерк', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [...BI, ONE_FLOURISH], dmg: [{ d: '1d(die)', t: 'weapon' }], eff: { id: 'defensive-flourish', dur: '1 round', end: 'turn-start', keep: true, mods: [{ k: 'ac', v: 'n' }] }, note: `${FLOURISH_NOTE}; выпавшее и к КД до начала вашего следующего хода` },
        // урон +кость цели и любому видимому существу в 5 футах от вас
        { id: 'slashing-flourish', n: 'Режущий росчерк', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [...BI, ONE_FLOURISH], dmg: [{ d: '1d(die)', t: 'weapon' }], note: `${FLOURISH_NOTE}; столько же урона и другим выбранным существам в 5 футах от вас` },
        // урон +кость; толкнуть цель на 5 + выпавшее футов, реакцией подойти к ней на ходьбу
        { id: 'mobile-flourish', n: 'Подвижный росчерк', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [...BI, ONE_FLOURISH], dmg: [{ d: '1d(die)', t: 'weapon' }], note: `${FLOURISH_NOTE}; толкнуть цель на 5 футов + выпавшее, затем реакцией переместиться на ходьбу в 5 футов от неё` },
      ],
    },
    { id: 'swords-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Росчерк можно делать к6 вместо траты вдохновения.
      id: 'masters-flourish', n: 'Мастерский росчерк', en: "Master's Flourish", lifts: ['blade-flourish'],
      acts: [
        { id: 'masters-defensive-flourish', n: 'Защитный росчерк (к6)', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [ONE_FLOURISH], dmg: [{ d: '1d6', t: 'weapon' }], eff: { id: 'masters-defensive-flourish', dur: '1 round', end: 'turn-start', keep: true, mods: [{ k: 'ac', v: 'n' }] }, note: `${FLOURISH_NOTE}; без траты вдохновения; выпавшее и к КД до начала вашего следующего хода` },
        { id: 'masters-slashing-flourish', n: 'Режущий росчерк (к6)', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [ONE_FLOURISH], dmg: [{ d: '1d6', t: 'weapon' }], note: `${FLOURISH_NOTE}; без траты вдохновения; столько же урона другим выбранным существам в 5 футах от вас` },
        { id: 'masters-mobile-flourish', n: 'Подвижный росчерк (к6)', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & paid:attack', pay: [ONE_FLOURISH], dmg: [{ d: '1d6', t: 'weapon' }], note: `${FLOURISH_NOTE}; без траты вдохновения; толкнуть на 5 футов + выпавшее, реакцией подойти` },
      ],
    },
  ],
};

/** @type {any} */
export const whispers = {
  id: 'whispers', n: 'Коллегия шёпотов', en: 'College of Whispers', book: 'xge', page: 16, cls: BARD,
  levels: { 3: ['psychic-blades', 'words-of-terror'], 6: ['mantle-of-whispers'], 14: ['shadow-lore'] },
  feats: [
    {
      // Попали атакой оружием — потратить вдохновение: ещё 2к6 психической энергией (3к6 с 5 уровня, 5к6 с 10, 8к6 с 15). Раз в раунд, в свой ход.
      id: 'psychic-blades', n: 'Психические клинки', en: 'Psychic Blades',
      acts: [{ id: 'psychic-blades', n: 'Психические клинки', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon', use: { n: 1, on: 'round' }, pay: BI, dmg: [{ d: '(step(clvl, 3:2, 5:3, 10:5, 15:8))d6', t: 'psy' }], note: 'только атака оружием, раз в раунд в свой ход' }],
    },
    {
      // Наедине с гуманоидом не меньше минуты: спасбросок Мудрости или испуган вами (или другим по вашему выбору) на час. Раз до короткого отдыха.
      id: 'words-of-terror', n: 'Слова ужаса', en: 'Words of Terror',
      acts: [{ id: 'words-of-terror', n: 'Слова ужаса', cost: '1 min', use: { n: 1, on: 'short' }, tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 h' }], note: 'гуманоид, говорили наедине; кончается, если его атакуют или ранят или он видит такое с союзниками; при успехе не догадывается' }],
    },
    {
      // Реакцией: гуманоид умер в 30 футах — поймать его тень (до использования или продолжительного отдыха); раз до короткого отдыха.
      // Действием тень становится обликом умершего на час (бонусным действием снять): знаете то, что он сказал бы знакомому.
      id: 'mantle-of-whispers', n: 'Мантия шёпотов', en: 'Mantle of Whispers',
      acts: [
        { id: 'mantle-of-whispers-capture', n: 'Поймать тень', cost: 'reaction', spot: 'door', hook: 'shade', when: 'near-death', use: { n: 1, on: 'short' }, range: 30, eff: {
          dur: 'special', end: 'rest-long',
          acts: [{ id: 'mantle-of-whispers', n: 'Надеть тень', cost: 'action', spot: 'window', ends: 'mantle-of-whispers-capture', eff: { id: 'mantle-of-whispers', dur: '1 h', quit: 'bonus', mods: [{ k: 'skill.deception', v: 5, if: 'vs:as-other' }] }, note: 'облик умершего и его не тайные воспоминания на час; раскрыть — Мудрость (Проницательность) против вашей Харизмы (Обман), и к ней +5; снять — бонусным действием' }],
        }, note: 'гуманоид умер в 30 футах от вас; тень держится до использования или продолжительного отдыха' },
      ],
    },
    {
      // Действием шёпот одному существу в 30 футах: спасбросок Мудрости (успех сам, если нет общего языка или не слышит);
      // провал — очаровано на 8 часов, считает, что вы знаете его тайну. Раз до продолжительного отдыха.
      id: 'shadow-lore', n: 'Знание тени', en: 'Shadow Lore',
      acts: [{ id: 'shadow-lore', n: 'Знание тени', cost: 'action', use: { n: 1, on: 'long' }, range: 30, tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: '8 h' }], note: 'кончается, если вы или союзники атакуете, раните или заставите сделать спасбросок; слушается, но не рискует жизнью' }],
    },
  ],
};

/** @type {any} */
export const creation = {
  id: 'creation', n: 'Коллегия созидания', en: 'College of Creation', book: 'tce', page: 28, cls: BARD,
  levels: { 3: ['mote-of-potential', 'performance-of-creation'], 6: ['animating-performance'], 14: ['creative-crescendo'] },
  feats: [
    {
      // Давая кость вдохновения, создаёте частицу потенциала: проверка — бросить кость дважды и выбрать; атака — цель и выбранные в 5 футах
      // от неё спасбросок Телосложения или урон звуком, равный выпавшему; спасбросок — временные хиты: выпавшее + Харизма (не меньше 1).
      id: 'mote-of-potential', n: 'Частица потенциала', en: 'Mote of Potential', lifts: ['bardic-inspiration'],
      note: 'вместе с костью вдохновения: проверка — кость дважды, лучшая; атака — спасбросок Телосложения, звук = выпавшее; спасбросок — временные хиты выпавшее + Харизма',
    },
    {
      // Действием немагический предмет до Среднего размера (Большой с 6, Огромный с 14), цена не выше 20 × уровень барда в зм, в 10 футах.
      // Исчезает через часы по бонусу мастерства; только один такой. Раз до продолжительного отдыха, ещё — ячейкой 2 круга и выше.
      id: 'performance-of-creation', n: 'Созидательное выступление', en: 'Performance of Creation',
      acts: [{ id: 'performance-of-creation', n: 'Созидательное выступление', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 2 }], range: 10, note: 'немагический предмет: цена до 20 × уровень барда зм, размер Средний (Большой с 6, Огромный с 14); исчезает через бонус мастерства часов' }],
    },
    {
      // Действием оживить немагический предмет до Большого размера в 30 футах — Танцующий предмет на час. Раз до продолжительного отдыха,
      // ещё — ячейкой 3 круга и выше. Командовать — бонусным действием (и тем же, что Вдохновение барда).
      id: 'animating-performance', n: 'Оживляющее выступление', en: 'Animating Performance',
      acts: [{ id: 'animating-performance', n: 'Оживляющее выступление', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 3 }], range: 30, tags: ['summon'],
        summon: { creature: 'dancing-item', turn: 'after-me', order: 'bonus', mortal: true }, eff: { id: 'animating-performance', dur: '1 h' },
        note: 'немагический предмет до Большого, который никто не несёт, становится Танцующим предметом на 1 час; ходит сразу после вас, без приказа только уклоняется; приказ стоит бонусного действия, и то же бонусное действие может дать Вдохновение барда; новый предмет сменяет прежний' }],
    },
    {
      // Созидательное выступление создаёт сразу несколько предметов: Харизма (не меньше 2); только один максимального размера, остальные
      // Маленькие или Крошечные; ограничения по цене больше нет.
      id: 'creative-crescendo', n: 'Крещендо созидания', en: 'Creative Crescendo', lifts: ['performance-of-creation'],
      note: 'предметов за раз — Харизма (не меньше 2); один любого доступного размера, остальные Маленькие или Крошечные; цена без ограничения',
    },
  ],
};

/** @type {any} */
export const eloquence = {
  id: 'eloquence', n: 'Коллегия красноречия', en: 'College of Eloquence', book: 'tce', page: 29, cls: BARD,
  levels: { 3: ['silver-tongue', 'unsettling-words'], 6: ['unfailing-inspiration', 'universal-speech'], 14: ['infectious-inspiration'] },
  feats: [
    // Харизма (Убеждение) и Харизма (Обман): на к20 9 и меньше считается 10.
    { id: 'silver-tongue', n: 'Златоуст', en: 'Silver Tongue', mods: [{ k: 'roll.min.skill-persuasion', v: 10 }, { k: 'roll.min.skill-deception', v: 10 }] },
    {
      // Бонусным действием потратить вдохновение: видимое существо в 60 футах вычитает кость из следующего спасброска до начала вашего хода.
      id: 'unsettling-words', n: 'Тревожащие слова', en: 'Unsettling Words',
      acts: [{ id: 'unsettling-words', n: 'Тревожащие слова', cost: 'bonus', pay: BI, range: 60, tgt: { n: 1 }, roll: '1d(die)', note: 'выпавшее вычитается из следующего спасброска цели до начала вашего следующего хода' }],
    },
    // Кость вдохновения не помогла (бросок провален) — существо её сохраняет.
    { id: 'unfailing-inspiration', n: 'Неисчерпаемое вдохновение', en: 'Unfailing Inspiration', lifts: ['bardic-inspiration'], note: 'проваленный с вашей костью бросок не тратит её' },
    {
      // Действием существа в 60 футах (Харизма, не меньше 1) понимают вас на час, на каком бы языке вы ни говорили.
      // Раз до продолжительного отдыха, ещё — любой ячейкой.
      id: 'universal-speech', n: 'Универсальная речь', en: 'Universal Speech',
      acts: [{ id: 'universal-speech', n: 'Универсальная речь', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 1 }], range: 60, tgt: { n: CHA1 }, note: 'выбранные понимают вашу речь 1 час' }],
    },
    {
      // Реакцией: существо в 60 футах преуспело с вашей костью — другое существо (не вы) получает кость без траты вдохновения.
      // Харизма раз (не меньше 1) до продолжительного отдыха.
      id: 'infectious-inspiration', n: 'Заразительное вдохновение', en: 'Infectious Inspiration', lifts: ['bardic-inspiration'],
      acts: [{ id: 'infectious-inspiration', n: 'Заразительное вдохновение', cost: 'reaction', when: 'other-roll', use: { n: CHA1, on: 'long' }, range: 60, tgt: { n: 1 }, note: 'после успеха союзника с вашей костью вдохновения; новая кость другому существу, которое вас слышит' }],
    },
  ],
};

/** Рассказ духов (VRGR): действием на видимое существо в 30 футах, один раз за бросок таблицы. Сл — Сл заклинаний. */
const tale = (/** @type {number} */ n, /** @type {string} */ name, /** @type {any} */ x) => ({ id: `tale-${n}`, n: name, cost: 'action', first: 'only', range: 30, ...x });
/** Действует, пока не бросили новый рассказ. */
const TALE = 'tales-from-beyond';
/** Рассказ помогает: другому или себе. */
const FRIEND = { tgt: { n: 1, self: true } };
const FOE = { tgt: { n: 1 } };

/** Таблица «Истории духов»: бросок кости вдохновения, строка — рассказ, который держите в памяти. */
const TALES = [
  tale(1, 'История об умном животном', { ...FRIEND, eff: { id: 'tale-1', dur: '10 min', with: TALE, spend: true, mods: ['int', 'wis', 'cha'].map((a) => ({ k: `check.${a}`, v: `1d(${BI_DIE})` })) }, note: '10 минут: к каждой проверке Интеллекта, Мудрости и Харизмы цели — ещё одна такая же кость, как ваше вдохновение, сразу после к20' }),
  tale(2, 'История о знаменитом дуэлянте', { ...FOE, atk: 'melee-spell', dmg: [{ d: `2d(${BI_DIE}) + mod.cha`, t: 'force' }], note: 'рукопашная атака заклинанием по существу в 30 футах' }),
  tale(3, 'История о возлюбленных друзьях', { tgt: { n: 2, self: true }, thp: `1d(${BI_DIE}) + mod.cha`, note: 'цели и ещё одному существу в 5 футах от неё, на её выбор' }),
  tale(4, 'История о беглеце', { ...FRIEND, tags: ['teleport'], note: 'цель сразу реакцией телепортируется до 30 футов в видимое свободное место; с нею, той же своей реакцией, могут и видимые ей существа в 30 футах: столько, каков ваш модификатор Харизмы' }),
  tale(5, 'История о мстителе', { ...FRIEND, eff: { id: 'tale-5', dur: '1 min', with: TALE, acts: [{ id: 'tale-5-hit', n: 'Мститель: ответный урон', cost: 'auto', when: 'hit-melee', dmg: [{ d: `1d(${BI_DIE})`, t: 'force' }], note: 'существо попало по вам рукопашной атакой: оно получает этот урон' }] }, note: 'минуту каждый, кто попал по цели рукопашной атакой, получает урон силовым полем: кость вашего вдохновения' }),
  tale(6, 'История о путешественнике', { ...FRIEND, thp: `1d(${BI_DIE}) + clvl`, eff: { id: 'tale-6', dur: 'special', end: 'temp-out', with: TALE, mods: [{ k: 'speed.walk.add', v: 10 }, { k: 'ac', v: 1 }] }, note: 'пока у цели есть эти временные хиты: ходьба +10 футов и +1 к КД' }),
  tale(7, 'История об обольстителе', { ...FOE, save: { ab: 'wis' }, dmg: [{ d: `2d(${BI_DIE})`, t: 'psy' }], cond: [{ id: 'incapacitated', dur: 'next-turn-end' }], note: 'провал — урон, и цель недееспособна до конца своего следующего хода; успех — ничего' }),
  tale(8, 'История о фантоме', { ...FRIEND, eff: { id: 'tale-8', dur: 'next-turn-end', with: TALE, cond: ['invisible'], acts: [{ id: 'tale-8-hit', n: 'Фантом: удар', cost: 'auto', when: 'my-hit', ends: 'tale-8', dmg: [{ d: `1d(${BI_DIE})`, t: 'necro' }], cond: [{ id: 'frightened', dur: 'next-turn-end' }], note: 'попали атакой, пока невидимы: ещё урон, цель испугана вами до конца своего следующего хода, а невидимость кончается' }] }, note: 'цель невидима до конца своего следующего хода или пока не попадёт атакой; то попадание наносит ещё кость вдохновения некротической энергией и пугает' }),
  tale(9, 'История о звере', { ...FRIEND, save: { ab: 'str', half: true }, dmg: [{ d: `3d(${BI_DIE})`, t: 'snd' }], cond: [{ id: 'prone' }], note: 'спасбросок у существ на выбор цели, которых она видит в 30 футах от себя; провал — ещё и сбиты с ног' }),
  tale(10, 'История о драконе', { ...FRIEND, area: { shape: 'cone', size: 30 }, save: { ab: 'dex', half: true }, dmg: [{ d: `4d(${BI_DIE})`, t: 'fire' }], note: 'цель выдыхает огонь конусом 30 футов' }),
  tale(11, 'История об ангеле', { ...FRIEND, heal: `2d(${BI_DIE}) + mod.cha`, cure: ['blinded', 'deafened', 'paralyzed', 'petrified', 'poisoned'], cureOne: true, note: 'и снять с цели одно: ослепление, глухоту, паралич, окаменение или отравление' }),
  tale(12, 'История о повелителе разума', { ...FOE, save: { ab: 'int' }, dmg: [{ d: `3d(${BI_DIE})`, t: 'psy' }], cond: [{ id: 'stunned', dur: 'next-turn-end' }], note: 'провал — урон, и цель ошеломлена до конца своего следующего хода; успех — ничего' }),
];

/** @type {any} */
export const spirits = {
  id: 'spirits', n: 'Коллегия духов', en: 'College of Spirits', book: 'vrgr', page: 28, cls: BARD,
  levels: { 3: ['guiding-whispers', 'spiritual-focus', 'tales-from-beyond'], 6: ['spirit-session'], 14: ['mystical-connection'] },
  feats: [
    // Заговор «Указание», не в счёт известных заговоров барда; у вас дальность 60 футов.
    { id: 'guiding-whispers', n: 'Направляющий шёпот', en: 'Guiding Whispers', spells: [{ id: 'guidance', how: 'known', cls: BARD, range: 60 }], note: 'у вас «Указание» с дальностью 60 футов' },
    {
      // Фокус заклинаний барда: свеча, хрустальный шар, череп, доска для спиритических сеансов или колода таро.
      // С 6 уровня заклинание барда с уроном или лечением через этот фокус — к6 к одному броску урона или лечения.
      id: 'spiritual-focus', n: 'Спиритическая фокусировка', en: 'Spiritual Focus',
      acts: [{ id: 'spiritual-focus', n: 'Спиритическая фокусировка', cost: 'free', at: 6, when: ['dmg-roll', 'heal-roll'], if: 'cls:bard', roll: '1d6', hook: 'add-die', note: 'заклинание барда через духовный фокус; выпавшее — к одному броску урона или лечения' }],
      note: 'фокус: свеча, хрустальный шар, череп, доска для спиритических сеансов, колода таро',
    },
    {
      // Держа духовный фокус, бонусным действием потратить вдохновение и бросить кость по таблице; рассказ держите до использования
      // или отдыха; действием выбрать существо в 30 футах (можно себя). Новый бросок заменяет прежний рассказ.
      id: 'tales-from-beyond', n: 'Истории с того света', en: 'Tales from Beyond',
      acts: [{
        id: 'tales-from-beyond', n: 'Истории с того света', cost: 'bonus', pay: BI, roll: '1d(die)', twice: 'mystical-connection',
        table: TALES.map((a, i) => [i + 1, i + 1, a.n, a.id]),
        eff: { id: 'tales-from-beyond', dur: 'special', end: ['rest-short', 'rest-long'], rows: 'one', acts: TALES },
        note: 'в руке спиритическая фокусировка; рассказ держите, пока не расскажете (действием) или до отдыха; новый бросок заменяет прежний',
      }],
    },
    {
      // Часовой ритуал с согласными существами (не больше бонуса мастерства, с вами): до начала продолжительного отдыха знаете одно заклинание
      // любого класса школы прорицания или некромантии, круга не выше числа участников и доступного вам; не в счёт известных. Раз до отдыха.
      id: 'spirit-session', n: 'Спиритический сеанс', en: 'Spirit Session',
      choose: [{ id: 'spirit-session-spell', n: 'Заклинание сеанса', from: { spells: { lists: ALL_LISTS, lvl: 'slot', school: ['divination', 'necromancy'] } }, count: { 6: 1 }, swap: 'act' }],
      acts: [{ id: 'spirit-session', n: 'Спиритический сеанс', cost: '1 h', use: { n: 1, on: 'long' }, hook: 'pick-spell', pick: 'spirit-session-spell', pickMax: 'pb', note: 'с согласными существами (до бонуса мастерства, с вами); круг заклинания не выше числа участников; знаете его до начала продолжительного отдыха' }],
    },
    // Бросок по таблице дважды, выбрать; одинаковые — любой рассказ.
    { id: 'mystical-connection', n: 'Мистическая связь', en: 'Mystical Connection', lifts: ['tales-from-beyond'], note: 'бросая по таблице «Истории духов», бросьте дважды и выберите; дубль — любой рассказ' },
  ],
};

/** Коллегии других книг по порядку книг. @type {any[]} */
export const collegesOther = [glamour, swords, whispers, creation, eloquence, spirits];
