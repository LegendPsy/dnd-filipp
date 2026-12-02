// Бумажные правила: остальные шесть происхождений чародея из всех книг (кроме двух из «Книги игрока» в classes.js).
// Цель — показать, что формат описывает каждое умение без особых случаев в коде, кроме словаря HOOKS.
// Сверено с dnd.su (редакция 2014). Заклинания ниже — короткие записи: только то, что нужно проверке;
// полные записи (урон, спасброски, рост с ячейкой) пишет тред данных D2.

const SORC = 'sorcerer';
/** Все виды урона, кроме силового поля и излучения («Мрачная форма»). */
const NOT_FORCE_RAD = ['blunt', 'pierce', 'slash', 'fire', 'cold', 'elec', 'snd', 'acid', 'poi', 'necro', 'psy'];

/**
 * Заклинание подкласса: известно, не считается в лимите, можно заменить при новом уровне чародея.
 * @param {string} id @param {number} at @param {string[]} schools @param {object} [more]
 */
const known = (id, at, schools, more = {}) => ({
  id, how: 'known', cls: SORC, at, swap: { schools, lists: ['sorcerer', 'warlock', 'wizard'] }, ...more,
});

// ——— Божественная душа («Руководство Занатара») ———

const AFFINITY = [
  ['good', 'Добро', 'cure-wounds'],
  ['evil', 'Зло', 'inflict-wounds'],
  ['law', 'Закон', 'bless'],
  ['chaos', 'Хаос', 'bane'],
  ['neutral', 'Нейтралитет', 'protection-from-evil-and-good'],
];

export const divineSoul = {
  id: 'divine-soul', n: 'Божественная душа', en: 'Divine Soul', book: 'xge', cls: SORC,
  levels: { 1: ['divine-magic', 'favored-by-the-gods'], 6: ['empowered-healing'], 14: ['otherworldly-wings'], 18: ['unearthly-recovery'] },
  feats: [
    {
      id: 'divine-magic', n: 'Божественная магия',
      // новые заговоры и заклинания чародея можно брать и из списка жреца
      mods: [{ k: 'pool.sorcerer-cantrips', v: 'cleric' }, { k: 'pool.sorcerer-spells', v: 'cleric' }],
      choose: [{
        id: 'divine-affinity', n: 'Склонность',
        from: { opts: AFFINITY.map(([id, n, spell]) => ({ id, n, spells: [{ id: spell, how: 'known', cls: SORC }] })) },
      }],
    },
    {
      id: 'favored-by-the-gods', n: 'Любимчик богов',
      acts: [{ id: 'favored-by-the-gods', cost: 'free', when: ['fail-save', 'miss'], use: { n: 1, on: 'short' }, roll: '2d4', note: 'прибавить к спасброску или атаке' }],
    },
    {
      id: 'empowered-healing', n: 'Усиленное лечение',
      acts: [{
        id: 'empowered-healing', cost: 'free', when: 'heal-roll', range: 5, use: { n: 1, on: 'each-turn' },
        pay: [{ res: 'sorcery-points', n: 1 }], alter: [{ k: 'heal.reroll', v: 'any' }],
      }],
    },
    {
      id: 'otherworldly-wings', n: 'Крылья из другого мира',
      acts: [{ id: 'otherworldly-wings', cost: 'bonus', eff: { id: 'otherworldly-wings', dur: 'disp', mods: [{ k: 'speed.fly', v: 30 }] } }],
    },
    {
      id: 'unearthly-recovery', n: 'Неземное восстановление',
      acts: [{ id: 'unearthly-recovery', cost: 'bonus', if: 'hp:half', use: { n: 1, on: 'long' }, tgt: { self: 'only' }, heal: 'hp.max / 2' }],
    },
  ],
};

// ——— Теневая магия («Руководство Занатара») ———

export const shadowMagic = {
  id: 'shadow-magic', n: 'Теневая магия', en: 'Shadow Magic', book: 'xge', cls: SORC,
  levels: { 1: ['eyes-of-the-dark', 'strength-of-the-grave'], 6: ['hound-of-ill-omen'], 14: ['shadow-walk'], 18: ['umbral-form'] },
  feats: [
    {
      id: 'eyes-of-the-dark', n: 'Глаза тьмы',
      mods: [{ k: 'sense.darkvision', v: 120 }],
      spells: [{
        id: 'darkness', how: 'known', cls: SORC, at: 3,
        payAlt: [{ res: 'sorcery-points', n: 2 }], alter: [{ k: 'caster.sees', if: 'pay:alt' }],
      }],
    },
    {
      id: 'strength-of-the-grave', n: 'Сила могилы',
      acts: [{
        id: 'strength-of-the-grave', cost: 'auto', when: 'zero', if: '!type:rad', save: { ab: 'cha', dc: '5 + dmg' },
        use: { n: 1, on: 'long' }, hook: 'relentless', note: 'не от критического попадания; использование тратится только при успехе',
      }],
    },
    {
      id: 'hound-of-ill-omen', n: 'Гончая дурного знамения',
      acts: [{
        id: 'hound-of-ill-omen', cost: 'bonus', pay: [{ res: 'sorcery-points', n: 3 }], range: 120,
        summon: { creature: 'dire-wolf', thp: 'clvl / 2' }, eff: { id: 'hound-of-ill-omen', dur: '5 min' },
        note: 'Средняя, считается монстром; идёт только к цели; пока гончая рядом с целью, цель с помехой спасается от ваших заклинаний',
      }],
    },
    {
      id: 'shadow-walk', n: 'Хождение по теням',
      acts: [{ id: 'shadow-walk', cost: 'bonus', if: 'light:dim|dark', range: 120, tags: ['teleport'], note: 'в тусклый свет или темноту' }],
    },
    {
      id: 'umbral-form', n: 'Мрачная форма',
      acts: [{
        id: 'umbral-form', cost: 'bonus', pay: [{ res: 'sorcery-points', n: 6 }],
        eff: { id: 'umbral-form', dur: '1 min', mods: NOT_FORCE_RAD.map((t) => ({ k: `res.${t}` })) },
        note: 'проходит сквозь существ и предметы как по труднопроходимой местности',
      }],
    },
  ],
};

// ——— Штормовое колдовство («Руководство Занатара») ———

export const storm = {
  id: 'storm-sorcery', n: 'Штормовое колдовство', en: 'Storm Sorcery', book: 'xge', cls: SORC,
  levels: { 1: ['wind-speaker', 'tempestuous-magic'], 6: ['heart-of-the-storm', 'storm-guide'], 14: ['storms-fury'], 18: ['wind-soul'] },
  feats: [
    { id: 'wind-speaker', n: 'Уста ветра', mods: [{ k: 'lang.primordial' }], note: 'понимает диалекты: акван, ауран, игнан, терран' },
    {
      id: 'tempestuous-magic', n: 'Бурная магия',
      acts: [{ id: 'tempestuous-magic', cost: 'bonus', when: 'cast', if: 'lvl:1 & turn:own', range: 'self', note: 'отлететь на 10 футов без провоцированных атак' }],
    },
    {
      id: 'heart-of-the-storm', n: 'Сердце шторма',
      mods: [{ k: 'res.snd' }, { k: 'res.elec' }],
      acts: [{
        id: 'heart-of-the-storm', cost: 'auto', when: 'cast', if: 'lvl:1 & type:snd|elec',
        range: 'self', area: { shape: 'emanation', size: 10 }, dmg: [{ d: 'clvl / 2', t: ['snd', 'elec'] }],
      }],
    },
    {
      id: 'storm-guide', n: 'Управление штормом',
      acts: [
        { id: 'storm-guide-rain', n: 'Остановить дождь', cost: 'action', range: 'self', area: { shape: 'sphere', size: 20 }, eff: { id: 'storm-guide-rain', dur: 'disp' } },
        { id: 'storm-guide-wind', n: 'Повернуть ветер', cost: 'bonus', range: 'self', area: { shape: 'sphere', size: 100 }, eff: { id: 'storm-guide-wind', dur: '1 round' } },
      ],
    },
    {
      id: 'storms-fury', n: 'Ярость шторма',
      acts: [{ id: 'storms-fury', cost: 'reaction', when: 'hit-melee', dmg: [{ d: 'clvl', t: 'elec' }], save: { ab: 'str', full: true }, note: 'при провале отталкивает на 20 футов' }],
    },
    {
      id: 'wind-soul', n: 'Душа ветра',
      mods: [{ k: 'imm.snd' }, { k: 'imm.elec' }, { k: 'speed.fly', v: 60 }],
      acts: [{
        id: 'wind-soul', cost: 'action', use: { n: 1, on: 'short' }, range: 30, tgt: { n: '3 + mod.cha' },
        eff: { id: 'wind-soul', dur: '1 h', mods: [{ k: 'speed.fly', v: 30 }] }, note: 'ваша скорость полёта на этот час 30',
      }],
    },
  ],
};

// ——— Аберрантный разум («Котёл Таши») ———

const DIV_ENCH = ['divination', 'enchantment'];
/** Псионическое чародейство (6 уровень): вместо ячейки единицы по кругу, тогда без вербального, соматического и материального. */
const psionic = (/** @type {string} */ id, /** @type {number} */ at) =>
  known(id, at, DIV_ENCH, { payAlt: [{ res: 'sorcery-points', n: 'slot', at: 6 }], alter: [{ k: 'comp', v: 'VSM', if: 'pay:alt' }] });

/** Одно из преимуществ «Откровения во плоти»: каждое стоит единицу, можно взять несколько в одно бонусное действие. */
const flesh = (/** @type {string} */ id, /** @type {string} */ n, /** @type {any[]} */ mods, /** @type {string} */ note = '') => ({
  id: `revelation-${id}`, n, cost: 'bonus', combo: true, pay: [{ res: 'sorcery-points', n: 1 }],
  eff: { id: 'revelation-in-flesh', dur: '10 min', mods }, ...(note ? { note } : {}),
});

export const aberrantMind = {
  id: 'aberrant-mind', n: 'Аберрантный разум', en: 'Aberrant Mind', book: 'tce', cls: SORC,
  levels: { 1: ['psionic-spells', 'telepathic-speech'], 6: ['psionic-sorcery', 'psychic-defenses'], 14: ['revelation-in-flesh'], 18: ['warping-implosion'] },
  feats: [
    {
      id: 'psionic-spells', n: 'Псионические заклинания',
      spells: [
        known('mind-sliver', 1, DIV_ENCH),
        psionic('arms-of-hadar', 1), psionic('dissonant-whisper', 1),
        psionic('calm-emotions', 3), psionic('detect-thoughts', 3),
        psionic('hunger-of-hadar', 5), psionic('sending', 5),
        psionic('evards-black-tentacles', 7), psionic('summon-aberration', 7),
        psionic('rarys-telepathic-bond', 9), psionic('telekinesis', 9),
      ],
    },
    {
      id: 'telepathic-speech', n: 'Телепатическая речь',
      acts: [{ id: 'telepathic-speech', cost: 'bonus', range: 30, tgt: { n: 1 }, eff: { id: 'telepathic-speech', dur: 'special' }, note: 'минут — уровень чародея; миль — модификатор Харизмы (не меньше 1)' }],
    },
    { id: 'psionic-sorcery', n: 'Псионическое чародейство', note: 'цена в единицах чародейства — payAlt с at: 6 у заклинаний «Псионических заклинаний»' },
    { id: 'psychic-defenses', n: 'Психическая защита', mods: [{ k: 'res.psy' }, { k: 'adv.save', if: 'vs:charmed|frightened' }] },
    {
      id: 'revelation-in-flesh', n: 'Откровение во плоти',
      acts: [
        flesh('sight', 'Видеть невидимое', [{ k: 'sense.invisible', v: 60 }]),
        flesh('fly', 'Полёт', [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }]),
        flesh('swim', 'Плавание', [{ k: 'speed.swim', v: 'speed.walk * 2' }, { k: 'breathe.water' }]),
        flesh('slick', 'Скользкое тело', [], 'проходит в щель в 1 дюйм; 5 футов движения — вырваться из немагических пут или захвата'),
      ],
    },
    {
      id: 'warping-implosion', n: 'Искажающий взрыв',
      acts: [{
        id: 'warping-implosion', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
        range: 120, area: { shape: 'emanation', size: 30 }, save: { ab: 'str', half: true }, dmg: [{ d: '3d10', t: 'force' }],
        tags: ['teleport'], note: 'при провале притягивает к месту, где вы стояли',
      }],
    },
  ],
};

// ——— Заводная душа («Котёл Таши») ———

const ABJ_TRANS = ['abjuration', 'transmutation'];

export const clockworkSoul = {
  id: 'clockwork-soul', n: 'Заводная душа', en: 'Clockwork Soul', book: 'tce', cls: SORC,
  levels: { 1: ['clockwork-magic', 'restore-balance'], 6: ['bastion-of-law'], 14: ['trance-of-order'], 18: ['clockwork-cavalcade'] },
  feats: [
    {
      id: 'clockwork-magic', n: 'Заводная магия',
      spells: [
        known('alarm', 1, ABJ_TRANS), known('protection-from-evil-and-good', 1, ABJ_TRANS),
        known('aid', 3, ABJ_TRANS), known('lesser-restoration', 3, ABJ_TRANS),
        known('dispel-magic', 5, ABJ_TRANS), known('protection-from-energy', 5, ABJ_TRANS),
        known('freedom-of-movement', 7, ABJ_TRANS), known('summon-construct', 7, ABJ_TRANS),
        known('greater-restoration', 9, ABJ_TRANS), known('wall-of-force', 9, ABJ_TRANS),
      ],
    },
    {
      id: 'restore-balance', n: 'Восстановление баланса',
      acts: [{ id: 'restore-balance', cost: 'reaction', when: 'adv-roll', range: 60, use: { n: 'pb', on: 'long' }, note: 'бросок идёт без преимущества и помехи' }],
    },
    {
      id: 'bastion-of-law', n: 'Бастион закона',
      acts: [{
        id: 'bastion-of-law', cost: 'action', pay: [{ res: 'sorcery-points', n: 'n', min: 1, max: 5 }], range: 30, tgt: { n: 1, self: true },
        eff: {
          id: 'bastion-of-law', dur: 'special', end: 'rest-long',
          acts: [{ id: 'bastion-of-law-ward', cost: 'free', when: 'damage', roll: '(n)d8', note: 'щит из n к8: тратит сколько угодно костей, урон меньше на выпавшее' }],
        },
      }],
    },
    {
      id: 'trance-of-order', n: 'Медитация порядка',
      acts: [{
        id: 'trance-of-order', cost: 'bonus', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
        eff: { id: 'trance-of-order', dur: '1 min', mods: [{ k: 'noadv.attacked' }, { k: 'roll.min.attack', v: 10 }, { k: 'roll.min.check', v: 10 }, { k: 'roll.min.save', v: 10 }] },
      }],
    },
    {
      id: 'clockwork-cavalcade', n: 'Заводная кавалькада',
      acts: [{
        id: 'clockwork-cavalcade', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 7 }],
        range: 'self', area: { shape: 'cube', size: 30 }, heal: 100,
        note: '100 хитов делятся между существами по выбору; чинит предметы; заканчивает заклинания 6 круга и ниже',
      }],
    },
  ],
};

// ——— Лунное чародейство («Драконье копьё: Тень Королевы драконов») ———

/** Фаза → заклинания по уровням чародея 1, 3, 5, 7, 9 (таблица «Лунные заклинания»). @type {Record<string, string[]>} */
const LUNAR = {
  full: ['shield', 'lesser-restoration', 'dispel-magic', 'death-ward', 'rarys-telepathic-bond'],
  new: ['ray-of-sickness', 'blindness-deafness', 'vampiric-touch', 'confusion', 'hold-monster'],
  crescent: ['color-spray', 'alter-self', 'phantom-steed', 'hallucinatory-terrain', 'mislead'],
};
const PHASE = (/** @type {string} */ ph) => `mode:lunar-phase=${ph}`;
/** Школы, связанные с фазой («Лунные дары»). @type {Record<string, string>} */
const PHASE_SCHOOLS = { full: 'abjuration|divination', new: 'enchantment|necromancy', crescent: 'illusion|transmutation' };

/** @param {'full'|'new'|'crescent'} ph @param {object} more */
const phenomenon = (ph, more) => ({
  id: `lunar-phenomenon-${ph}`, cost: 'bonus', if: PHASE(ph), use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }], ...more,
});

export const lunar = {
  id: 'lunar-sorcery', n: 'Лунное чародейство', en: 'Lunar Sorcery', book: 'dsotdq', cls: SORC,
  levels: { 1: ['lunar-embodiment', 'moon-fire'], 6: ['lunar-boons', 'waxing-and-waning'], 14: ['lunar-empowerment'], 18: ['lunar-phenomenon'] },
  feats: [
    {
      id: 'lunar-embodiment', n: 'Лунное воплощение',
      spells: [
        ...Object.values(LUNAR).flatMap((list) => list.map((id, i) => ({ id, how: 'known', cls: SORC, at: 1 + 2 * i }))),
        // 1 круг своей фазы — раз до продолжительного отдыха без ячейки (с 6 уровня так у каждой фазы, пока фаза совпадает)
        ...Object.entries(LUNAR).map(([ph, list]) => ({ id: list[0], how: 'innate', cls: SORC, slot: 1, if: PHASE(ph), use: { n: 1, on: 'long' } })),
      ],
      modes: [{
        id: 'lunar-phase', n: 'Фаза луны', set: 'long',
        opts: [{ id: 'full', n: 'Полнолуние' }, { id: 'new', n: 'Новолуние' }, { id: 'crescent', n: 'Полумесяц' }],
        change: { id: 'waxing-and-waning', n: 'Сменить фазу', cost: 'bonus', at: 6, pay: [{ res: 'sorcery-points', n: 1 }] },
      }],
    },
    { id: 'moon-fire', n: 'Лунный огонь', spells: [{ id: 'sacred-flame', how: 'known', cls: SORC, alter: [{ k: 'tgt.near', v: 5 }] }] },
    {
      id: 'lunar-boons', n: 'Лунные дары',
      res: [{ id: 'lunar-boons', n: 'Лунные дары', max: 'pb', on: 'long' }],
      acts: Object.entries(PHASE_SCHOOLS).map(([ph, schools]) => ({
        id: `lunar-boons-${ph}`, cost: 'free', when: 'cast', if: `${PHASE(ph)} & school:${schools}`,
        pay: [{ res: 'lunar-boons' }], alter: [{ k: 'cost.down', v: 1 }],
      })),
    },
    { id: 'waxing-and-waning', n: 'Убывание и рост', note: 'смена фазы — modes.change у «Лунного воплощения» (с 6 уровня); 1 круг каждой фазы без ячейки — Grant.if' },
    {
      id: 'lunar-empowerment', n: 'Лунное усиление',
      mods: [
        { k: 'adv.skill-investigation', if: PHASE('full') }, { k: 'adv.skill-perception', if: PHASE('full') },
        { k: 'adv.skill-stealth', if: PHASE('new') }, { k: 'dis.attacked', if: `${PHASE('new')} & light:dark` },
        { k: 'res.necro', if: PHASE('crescent') }, { k: 'res.rad', if: PHASE('crescent') },
      ],
      acts: [{
        id: 'lunar-empowerment-light', n: 'Лунный свет', cost: 'bonus', if: PHASE('full'),
        eff: { id: 'lunar-light', dur: 'disp', tags: ['light'] }, note: 'яркий свет 10 футов и тусклый ещё 10; союзники рядом тоже с преимуществом',
      }],
    },
    {
      id: 'lunar-phenomenon', n: 'Лунный феномен',
      acts: [
        phenomenon('full', { range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'con' }, cond: [{ id: 'blinded', dur: '1 round' }], heal: '3d8', note: 'лечит одно существо по выбору' }),
        phenomenon('new', { range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'dex' }, dmg: [{ d: '3d10', t: 'necro' }], eff: { id: 'lunar-new-veil', dur: '1 round', end: ['attack', 'cast'], cond: ['invisible'] }, note: 'при провале скорость 0; невидимость — на вас' }),
        phenomenon('crescent', { range: 60, tags: ['teleport'], eff: { id: 'lunar-crescent-step', dur: '1 round', end: 'turn-start', mods: [{ k: 'res.all' }] }, note: 'можно взять одно согласное существо рядом' }),
      ],
    },
  ],
};

export const moreSorcererSubclasses = [divineSoul, shadowMagic, storm, aberrantMind, clockworkSoul, lunar];

// ——— Заклинания этих подклассов (коротко) ———

/** @param {string} id @param {string} n @param {string} en @param {number} lvl @param {string} school @param {string[]} lists @param {object} [more] */
const sp = (id, n, en, lvl, school, lists, more = {}) => ({
  id, n, en, book: 'phb', lvl, school, time: 'action', range: 60, comp: 'VS', dur: 'inst', lists, ...more,
});

export const moreSpells = [
  // жрец и склонность «Божественной души»
  sp('cure-wounds', 'Лечение ран', 'Cure Wounds', 1, 'evocation', ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger'], { srd: true, range: 'touch', heal: '(slot)d8 + spell.mod' }),
  sp('inflict-wounds', 'Нанесение ран', 'Inflict Wounds', 1, 'necromancy', ['cleric'], { srd: true, range: 'touch', atk: 'melee-spell', dmg: [{ d: '(slot+2)d10', t: 'necro' }] }),
  sp('bless', 'Благословение', 'Bless', 1, 'enchantment', ['cleric', 'paladin'], { srd: true, range: 30, comp: 'VSM', dur: '1 min', conc: true }),
  sp('bane', 'Порча', 'Bane', 1, 'enchantment', ['bard', 'cleric'], { srd: true, range: 30, comp: 'VSM', dur: '1 min', conc: true, save: { ab: 'cha' } }),
  sp('protection-from-evil-and-good', 'Защита от зла и добра', 'Protection from Evil and Good', 1, 'abjuration', ['cleric', 'paladin', 'warlock', 'wizard'], { srd: true, range: 'touch', comp: 'VSM', dur: '10 min', conc: true }),
  // «Псионические заклинания»
  sp('arms-of-hadar', 'Руки Хадара', 'Arms of Hadar', 1, 'conjuration', ['warlock'], { range: 'self', area: { shape: 'emanation', size: 10 }, save: { ab: 'str', half: true }, dmg: [{ d: '(slot+1)d6', t: 'necro' }] }),
  sp('dissonant-whisper', 'Диссонирующий шёпот', 'Dissonant Whisper', 1, 'enchantment', ['bard'], { comp: 'V', save: { ab: 'wis', half: true }, dmg: [{ d: '(slot+2)d6', t: 'psy' }] }),
  sp('calm-emotions', 'Умиротворение', 'Calm Emotions', 2, 'enchantment', ['bard', 'cleric'], { srd: true, dur: '1 min', conc: true, save: { ab: 'cha' } }),
  sp('detect-thoughts', 'Обнаружение мыслей', 'Detect Thoughts', 2, 'divination', ['bard', 'sorcerer', 'wizard'], { srd: true, range: 'self', comp: 'VSM', dur: '1 min', conc: true }),
  sp('hunger-of-hadar', 'Голод Хадара', 'Hunger of Hadar', 3, 'conjuration', ['warlock'], { range: 150, comp: 'VSM', dur: '1 min', conc: true, area: { shape: 'sphere', size: 20 } }),
  sp('sending', 'Послание', 'Sending', 3, 'evocation', ['bard', 'cleric', 'wizard'], { srd: true, range: 'unlimited', comp: 'VSM', dur: '1 round' }),
  sp('evards-black-tentacles', 'Эвардовы чёрные щупальца', "Evard's Black Tentacles", 4, 'conjuration', ['wizard'], { srd: true, range: 90, comp: 'VSM', dur: '1 min', conc: true, area: { shape: 'square', size: 20 } }),
  sp('summon-aberration', 'Призыв духа аберрации', 'Summon Aberration', 4, 'conjuration', ['warlock', 'wizard'], { book: 'tce', range: 90, comp: 'VSM', mat: { gp: 400 }, dur: '1 h', conc: true }),
  sp('rarys-telepathic-bond', 'Ментальная связь Рэри', "Rary's Telepathic Bond", 5, 'divination', ['wizard'], { srd: true, ritual: true, range: 30, comp: 'VSM', dur: '1 h' }),
  sp('telekinesis', 'Телекинез', 'Telekinesis', 5, 'transmutation', ['sorcerer', 'wizard'], { srd: true, dur: '10 min', conc: true }),
  // «Заводная магия»
  sp('alarm', 'Сигнал тревоги', 'Alarm', 1, 'abjuration', ['artificer', 'ranger', 'wizard'], { srd: true, ritual: true, time: '1 min', range: 30, comp: 'VSM', dur: '8 h' }),
  sp('aid', 'Подмога', 'Aid', 2, 'abjuration', ['artificer', 'cleric', 'paladin'], { srd: true, range: 30, comp: 'VSM', dur: '8 h' }),
  sp('lesser-restoration', 'Малое восстановление', 'Lesser Restoration', 2, 'abjuration', ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger'], { srd: true, range: 'touch' }),
  sp('dispel-magic', 'Рассеивание магии', 'Dispel Magic', 3, 'abjuration', ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'sorcerer', 'warlock', 'wizard'], { srd: true, range: 120 }),
  sp('protection-from-energy', 'Защита от энергии', 'Protection from Energy', 3, 'abjuration', ['artificer', 'cleric', 'druid', 'ranger', 'sorcerer', 'wizard'], { srd: true, range: 'touch', dur: '1 h', conc: true }),
  sp('freedom-of-movement', 'Свобода перемещения', 'Freedom of Movement', 4, 'abjuration', ['artificer', 'bard', 'cleric', 'druid', 'ranger'], { srd: true, range: 'touch', comp: 'VSM', dur: '1 h' }),
  sp('summon-construct', 'Призыв духа конструкта', 'Summon Construct', 4, 'conjuration', ['artificer', 'wizard'], { book: 'tce', range: 90, comp: 'VSM', mat: { gp: 400 }, dur: '1 h', conc: true }),
  sp('greater-restoration', 'Высшее восстановление', 'Greater Restoration', 5, 'abjuration', ['artificer', 'bard', 'cleric', 'druid'], { srd: true, range: 'touch', comp: 'VSM', mat: { gp: 100, eat: true } }),
  sp('wall-of-force', 'Силовая стена', 'Wall of Force', 5, 'evocation', ['wizard'], { srd: true, range: 120, comp: 'VSM', dur: '10 min', conc: true }),
  // «Лунные заклинания»
  sp('ray-of-sickness', 'Луч болезни', 'Ray of Sickness', 1, 'necromancy', ['sorcerer', 'wizard'], { atk: 'ranged-spell', dmg: [{ d: '(slot+1)d8', t: 'poi' }] }),
  sp('color-spray', 'Сверкающие брызги', 'Color Spray', 1, 'illusion', ['sorcerer', 'wizard'], { srd: true, range: 'self', area: { shape: 'cone', size: 15 }, comp: 'VSM', dur: '1 round' }),
  sp('blindness-deafness', 'Глухота/слепота', 'Blindness/Deafness', 2, 'necromancy', ['bard', 'cleric', 'sorcerer', 'wizard'], { srd: true, range: 30, comp: 'V', dur: '1 min', save: { ab: 'con' } }),
  sp('alter-self', 'Смена обличья', 'Alter Self', 2, 'transmutation', ['artificer', 'sorcerer', 'wizard'], { srd: true, range: 'self', dur: '1 h', conc: true }),
  sp('vampiric-touch', 'Прикосновение вампира', 'Vampiric Touch', 3, 'necromancy', ['warlock', 'wizard'], { srd: true, range: 'self', dur: '1 min', conc: true, atk: 'melee-spell', dmg: [{ d: '(slot)d6', t: 'necro' }] }),
  sp('phantom-steed', 'Призрачный скакун', 'Phantom Steed', 3, 'illusion', ['wizard'], { srd: true, ritual: true, time: '1 min', range: 30, dur: '1 h' }),
  sp('death-ward', 'Защита от смерти', 'Death Ward', 4, 'abjuration', ['cleric', 'paladin'], { srd: true, range: 'touch', dur: '8 h' }),
  sp('confusion', 'Смятение', 'Confusion', 4, 'enchantment', ['bard', 'druid', 'sorcerer', 'wizard'], { srd: true, range: 90, comp: 'VSM', dur: '1 min', conc: true, area: { shape: 'sphere', size: 10 }, save: { ab: 'wis' } }),
  sp('hallucinatory-terrain', 'Мираж', 'Hallucinatory Terrain', 4, 'illusion', ['bard', 'druid', 'warlock', 'wizard'], { srd: true, time: '10 min', range: 300, comp: 'VSM', dur: '24 h' }),
  sp('hold-monster', 'Удержание чудовища', 'Hold Monster', 5, 'enchantment', ['bard', 'sorcerer', 'warlock', 'wizard'], { srd: true, range: 90, comp: 'VSM', dur: '1 min', conc: true, save: { ab: 'wis' }, cond: [{ id: 'paralyzed' }] }),
  sp('mislead', 'Фальшивый двойник', 'Mislead', 5, 'illusion', ['bard', 'wizard'], { srd: true, range: 'self', comp: 'S', dur: '1 h', conc: true }),
  // для проверки замены «Псионических заклинаний»: очарование 1 круга из списка чародея
  sp('charm-person', 'Очарование личности', 'Charm Person', 1, 'enchantment', ['bard', 'druid', 'sorcerer', 'warlock', 'wizard'], { srd: true, range: 30, dur: '1 h', save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: '1 h' }] }),
];
