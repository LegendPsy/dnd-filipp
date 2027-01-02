// @ts-check
// Черты книги по Эберрону 2024 года (Eberron: Forge of the Artificer, с. 39–45): метки дракона. Сверка — по английскому оригиналу.
// В 2014 метка была разновидностью расы, теперь это черта: её id начинается с dragonmark-, чтобы не путаться с расой «с меткой».
// Метка у героя одна (solo). «Большая метка» меняет ту же метку: к4 становится к6 (base-прибавка уходит по !own:), остальное — своё.
import { AB6, MENTAL, abPick, cantrip, half, sp, spellPick } from '../../2014/feats/parts.js';
import { NO_MARK } from '../../2014/feats/other.js';
import { boon, feat, fresh } from './parts.js';

const EFA = 'efa';
const PB_LONG = { n: 'pb', on: 'long' };
/** Особая ячейка «Могучей метки дракона»: её круг — половина уровня вверх, не выше 5. */
const SLOT = [{ res: 'potent-dragonmark-slot', n: 1, as: 'min(5, (lvl + 1) / 2)' }];
/** «Заклинания метки» словами, одинаково у всех двенадцати. */
const LIST = '— Если вы умеете накладывать заклинания, заклинания этой метки входят в список вашего класса: их можно выучить или подготовить, как остальные.';
const CAST = 'Накладывать можно раз до продолжительного отдыха без ячейки и сколько угодно раз своими ячейками. Характеристика этих заклинаний: Интеллект, Мудрость или Харизма, выбираете вместе с чертой.';

/**
 * Метки: id, имя в родительном падеже, страница, как зовётся «интуиция», её навыки и инструмент; always — что всегда подготовлено с первого
 * уровня, at3 — с третьего, known — заговор; list — «Заклинания метки» по кругам 1–5.
 * @type {any[]}
 */
const MARKS = [
  {
    id: 'detection', n: 'обнаружения', en: 'Detection', page: 39, intuition: 'Дедуктивная интуиция', skills: ['investigation', 'insight'], on: 'к проверкам Анализа и Проницательности',
    always: ['detect-magic', 'detect-poison-and-disease'], at3: ['see-invisibility'],
    list: ['detect-evil-and-good', 'identify', 'detect-thoughts', 'find-traps', 'clairvoyance', 'nondetection', 'arcane-eye', 'divination', 'legend-lore'],
    s: 'К4 к Анализу и Проницательности, «Обнаружение магии» и «Обнаружение болезней и яда» всегда с вами.',
    f: '— «Обнаружение магии» и «Обнаружение болезней и яда» всегда подготовлены, с 3 уровня и «Видение невидимого».',
  },
  {
    id: 'finding', n: 'поиска', en: 'Finding', page: 39, intuition: 'Интуиция охотника', skills: ['perception', 'survival'], on: 'к проверкам Восприятия и Выживания',
    always: ['hunters-mark'], at3: ['locate-object'],
    list: ['faerie-fire', 'longstrider', 'locate-animals-or-plants', 'mind-spike', 'clairvoyance', 'speak-with-plants', 'divination', 'locate-creature', 'commune-with-nature'],
    s: 'К4 к Восприятию и Выживанию, «Метка охотника» всегда с вами.',
    f: '— «Метка охотника» всегда подготовлена, с 3 уровня и «Поиск предмета».',
  },
  {
    id: 'handling', n: 'ухода', en: 'Handling', page: 39, intuition: 'Дикая интуиция', skills: ['nature', 'animals'], on: 'к проверкам Природы и Ухода за животными',
    always: ['animal-friendship', 'speak-with-animals'], say: 'с 3 уровня и на чудовищ с Интеллектом 3 и ниже',
    list: ['command', 'find-familiar', 'beast-sense', 'calm-emotions', 'beacon-of-hope', 'conjure-animals', 'aura-of-life', 'dominate-beast', 'awaken'],
    s: 'К4 к Природе и Уходу за животными, дружба и разговор с животными всегда с вами.',
    f: '— «Дружба с животными» и «Разговор с животными» всегда подготовлены. С 3 уровня они действуют и на чудовищ с Интеллектом 3 и ниже.',
  },
  {
    id: 'healing', n: 'исцеления', en: 'Healing', page: 40, intuition: 'Врачебная интуиция', skills: ['medicine'], tool: 'набором травника', on: 'к проверкам Медицины и проверкам набором травника',
    always: ['cure-wounds'], at3: ['lesser-restoration'],
    list: ['false-life', 'healing-word', 'arcane-vigor', 'prayer-of-healing', 'aura-of-vitality', 'mass-healing-word', 'aura-of-life', 'aura-of-purity', 'greater-restoration'],
    s: 'К4 к Медицине, «Лечение ран» всегда с вами и раз в день без ячейки.',
    f: '— «Лечение ран» всегда подготовлено, с 3 уровня и «Малое восстановление».',
  },
  {
    id: 'hospitality', n: 'гостеприимства', en: 'Hospitality', page: 40, intuition: 'Всегда гостеприимен', skills: ['persuasion'], tool: 'инструментами пивовара или повара', on: 'к проверкам Убеждения и проверкам инструментами пивовара или повара',
    always: ['purify-food-and-drink', 'unseen-servant'], at3: ['calm-emotions'],
    list: ['goodberry', 'sleep', 'aid', 'enhance-ability', 'create-food-and-water', 'leomunds-tiny-hut', 'aura-of-purity', 'mordenkainens-private-sanctum', 'hallow'],
    s: 'К4 к Убеждению, чистая еда и «Невидимый слуга» всегда с вами.',
    f: '— «Очищение пищи и питья» и «Невидимый слуга» всегда подготовлены, с 3 уровня и «Умиротворение».',
  },
  {
    id: 'making', n: 'созидания', en: 'Making', page: 40, intuition: 'Интуиция ремесленника', skills: ['arcana'], tool: 'ремесленными инструментами', on: 'к проверкам Магии и проверкам ремесленными инструментами',
    known: 'mending', always: ['magic-weapon'],
    list: ['identify', 'tensers-floating-disk', 'continual-flame', 'spiritual-weapon', 'conjure-barrage', 'elemental-weapon', 'fabricate', 'stone-shape', 'creation'],
    s: 'К4 к Магии и ремеслу, заговор «Починка» и «Магическое оружие».',
    f: '— Вы знаете заговор «Починка». «Магическое оружие» всегда подготовлено.',
  },
  {
    id: 'passage', n: 'пути', en: 'Passage', page: 41, intuition: 'Интуитивное движение', skills: ['athletics', 'acrobatics'], on: 'к проверкам Атлетики и Акробатики',
    always: ['misty-step'], mods: [{ k: 'speed.walk.add', v: 5 }],
    list: ['expeditious-retreat', 'jump', 'find-steed', 'pass-without-trace', 'blink', 'phantom-steed', 'dimension-door', 'freedom-of-movement', 'teleportation-circle'],
    s: 'Скорость +5 футов, к4 к Атлетике и Акробатике, «Туманный шаг» всегда с вами.',
    f: '— Ваша скорость больше на 5 футов.\n— «Туманный шаг» всегда подготовлен.',
  },
  {
    id: 'scribing', n: 'письма', en: 'Scribing', page: 41, intuition: 'Талант писаря', skills: ['history'], tool: 'каллиграфическими принадлежностями', on: 'к проверкам Истории и проверкам каллиграфическими принадлежностями',
    known: 'message', always: ['comprehend-languages'], at3: ['magic-mouth'],
    list: ['command', 'illusory-script', 'animal-messenger', 'silence', 'sending', 'tongues', 'arcane-eye', 'confusion', 'dream'],
    s: 'К4 к Истории, заговор «Сообщение» и «Понимание языков».',
    f: '— Вы знаете заговор «Сообщение». «Понимание языков» всегда подготовлено, с 3 уровня и «Волшебные уста».',
  },
  {
    id: 'sentinel', n: 'стража', en: 'Sentinel', page: 41, intuition: 'Интуиция стража', skills: ['insight', 'perception'], on: 'к проверкам Проницательности и Восприятия',
    always: ['shield'],
    acts: [{ id: 'dragonmark-sentinel-swap', n: 'Бдительный страж', cost: 'reaction', when: 'ally-hit', range: 5, if: '!own:greater-mark-of-sentinel', use: PB_LONG, note: 'поменяться местами с существом, по которому попали, и принять удар на себя' }],
    list: ['compelled-duel', 'shield-of-faith', 'warding-bond', 'zone-of-truth', 'counterspell', 'protection-from-energy', 'death-ward', 'guardian-of-faith', 'bigbys-hand'],
    s: 'К4 к Проницательности и Восприятию, «Щит» всегда с вами, и вы закрываете собой соседа.',
    f: '— «Щит» всегда подготовлен.\n— Если по существу, которое вы видите в пределах 5 футов от себя, попали атакой, вы можете реакцией поменяться с ним местами, и удар достаётся вам. Так можно столько раз, каков ваш бонус мастерства, снова после продолжительного отдыха.',
  },
  {
    id: 'shadow', n: 'тени', en: 'Shadow', page: 42, intuition: 'Интуиция лукавого', skills: ['stealth', 'performance'], on: 'к проверкам Скрытности и Выступления',
    known: 'minor-illusion', always: ['invisibility'],
    list: ['disguise-self', 'silent-image', 'darkness', 'pass-without-trace', 'clairvoyance', 'major-image', 'greater-invisibility', 'hallucinatory-terrain', 'mislead'],
    s: 'К4 к Скрытности и Выступлению, заговор «Малая иллюзия» и «Невидимость».',
    f: '— Вы знаете заговор «Малая иллюзия». «Невидимость» всегда подготовлена.',
  },
  {
    id: 'storm', n: 'бури', en: 'Storm', page: 42, intuition: 'Интуиция ветродела', skills: ['acrobatics'], tool: 'инструментами навигатора', on: 'к проверкам Акробатики и проверкам инструментами навигатора',
    known: 'thunderclap', always: [], at3: ['gust-of-wind'], mods: [{ k: 'res.elec' }],
    list: ['feather-fall', 'fog-cloud', 'levitate', 'shatter', 'sleet-storm', 'wind-wall', 'conjure-minor-elementals', 'control-water', 'conjure-elemental'],
    s: 'К4 к Акробатике, сопротивление электричеству и заговор «Раскат грома».',
    f: '— У вас сопротивление электричеству.\n— Вы знаете заговор «Раскат грома». С 3 уровня «Порыв ветра» всегда подготовлен.',
  },
  {
    id: 'warding', n: 'защиты', en: 'Warding', page: 42, intuition: 'Интуиция надзирателя', skills: ['investigation'], tool: 'воровскими инструментами', on: 'к проверкам Анализа и проверкам воровскими инструментами',
    always: ['alarm', 'mage-armor'], at3: ['arcane-lock'],
    list: ['armor-of-agathys', 'sanctuary', 'knock', 'nystuls-magic-aura', 'glyph-of-warding', 'magic-circle', 'leomunds-secret-chest', 'mordenkainens-faithful-hound', 'antilife-shell'],
    s: 'К4 к Анализу, «Сигнал тревоги» и «Доспехи мага» всегда с вами.',
    f: '— «Сигнал тревоги» и «Доспехи мага» всегда подготовлены, с 3 уровня и «Магический замок».',
  },
];

const markId = (/** @type {string} */ id) => `dragonmark-${id}`;
const greatId = (/** @type {string} */ id) => `greater-mark-of-${id}`;
const abOf = (/** @type {string} */ id) => `$${markId(id)}-ab.ab`;

/** Какие заклинания даром даёт «Большая метка» вместо самой метки: чаще или будто ячейкой выше. @type {Record<string, any>} */
const BETTER = { healing: { id: 'cure-wounds', use: PB_LONG }, making: { id: 'magic-weapon', slot: 3 }, shadow: { id: 'invisibility', slot: 3 } };

/** Кость интуиции к навыкам метки и к проверке её инструментом. @param {any} m @param {string} die @param {string} [cond] */
const intuition = (m, die, cond) => ({
  mods: m.skills.map((/** @type {string} */ s) => ({ k: `skill.${s}`, v: `1${die}`, ...(cond ? { if: cond } : {}) })),
  acts: !m.tool ? [] : [{
    id: `${die === 'd4' ? markId(m.id) : greatId(m.id)}-tool`, n: `${m.intuition}: ${die.replace('d', 'к')}`, cost: 'free', when: 'check', kinds: ['check'], hook: 'add-to-roll', roll: `1${die}`, ...(cond ? { if: cond } : {}),
    note: `проверка ${m.tool}: бросьте характеристику, потом прибавьте ${die.replace('d', 'к')}; к навыку этой метки лист прибавляет кость сам`,
  }],
});

/** Сама метка. @param {any} m */
const mark = (m) => {
  const die = intuition(m, 'd4', `!own:${greatId(m.id)}`);
  const grants = [...m.always.map((/** @type {string} */ id) => ({ id })), ...(m.at3 || []).map((/** @type {string} */ id) => ({ id, at: 3 }))];
  return feat({ id: markId(m.id), n: `Метка ${m.n}`, en: `Mark of ${m.en}`, book: EFA, page: m.page }, 'mark', { not: NO_MARK }, {
    solo: 'dragonmark', choose: [abPick(`${markId(m.id)}-ab`)],
    mods: [...die.mods, ...(m.mods || [])],
    ...(die.acts.length || m.acts ? { acts: [...die.acts, ...(m.acts || [])] } : {}),
    spells: [
      ...(m.known ? [cantrip(m.known, abOf(m.id))] : []),
      ...grants.map((g) => ({ ...sp(g.id, abOf(m.id), 'long', true), ...(g.at ? { at: g.at } : {}), ...(m.say ? { say: m.say } : {}), ...(BETTER[m.id]?.id === g.id ? { if: `!own:${greatId(m.id)}` } : {}) })),
      ...m.list.map((/** @type {string} */ id) => ({ id, how: 'list' })),
    ],
    note: 'метка дракона у героя бывает только одна',
    s: m.s,
    only: 'Метка дракона у героя бывает только одна.',
    f: `— ${m.intuition}: ${m.on} вы прибавляете 1к4.\n${m.f} ${CAST}\n${LIST}`,
  });
};

/** «Большая метка»: +1 к любой характеристике, к6 вместо к4 и своё умение. @param {string} id @param {number} page @param {any} body */
const greater = (id, page, { s, f, mods = [], acts = [], ...body }) => {
  const m = MARKS.find((x) => x.id === id), die = intuition(m, 'd6');
  return fresh(greatId(id), `Большая метка ${m.n}`, `Greater Mark of ${m.en}`, EFA, page, { has: [markId(id)] }, {
    asi: half(...AB6), mods: [...die.mods, ...mods], ...(die.acts.length || acts.length ? { acts: [...die.acts, ...acts] } : {}),
    ...(BETTER[id] ? { spells: [{ ...sp(BETTER[id].id, abOf(id), 'long', true), ...BETTER[id] }] } : {}),
    ...body,
    s, need: `метка ${m.n}`,
    f: `— ${m.intuition}: вы прибавляете 1к6 вместо 1к4.\n${f}`,
  });
};

/** «Накладываете это заклинание меткой, без ячейки»: умение, которое открывается сразу после него. @param {string} id @param {string} n @param {string} spell @param {any} body */
const withGift = (id, n, spell, body) => ({ id, n, cost: 'free', when: 'cast', if: `spell:${spell} & pay:free`, ...body });

/** @type {Record<string, any>} */
export const efa = {
  // с. 39. Из черты 2014 года пропало +1 к Телосложению, появилась помощь проваленному спасброску
  'aberrant-dragonmark': (/** @type {any} */ r) => feat({ id: r.id, n: r.n, en: r.en, book: EFA, page: 39 }, 'mark', r.pre, {
    solo: 'dragonmark',
    choose: [
      spellPick('aberrant-dragonmark-cantrip', 'Заговор чародея', { lists: ['sorcerer'], lvl: [0] }, { ab: 'con' }),
      { ...spellPick('aberrant-dragonmark-spell', 'Заклинание чародея 1 круга', { lists: ['sorcerer'], lvl: [1] }, { ab: 'con', use: 'short', slots: true }), payAlt: SLOT },
    ],
    acts: [
      { id: 'aberrant-fortitude', n: 'Искажённая метка: стойкость', cost: 'reaction', when: 'fail-save', if: 'ab:con & !own:greater-aberrant-mark', use: { n: 1, on: 'long', name: 'Стойкость метки' }, roll: '1d4', hook: 'add-to-roll', note: 'провалили спасбросок Телосложения: прибавьте 1к4, провал может стать успехом' },
      { id: 'aberrant-surge', n: 'Искажённая метка: всплеск', cost: 'free', when: 'cast', if: 'spell:$aberrant-dragonmark-spell', pay: [{ hd: 1 }], tgt: { self: 'only' }, roll: '1d(die)', hook: 'aberrant-surge', note: 'накладываете заклинание этой черты: чётное даёт вам столько временных хитов, нечётное — столько урона силовым полем одному существу в 30 футах' },
      r.acts.find((/** @type {any} */ a) => a.id === 'aberrant-surge-back'),
    ],
    note: 'метка дракона у героя бывает только одна; никого нет в 30 футах — урон всплеска получаете вы',
    s: 'Заговор и заклинание чародея от Телосложения, а кость хитов превращает его во всплеск.',
    only: 'Метка дракона у героя бывает только одна.',
    f: '— Провалив спасбросок Телосложения, вы можете реакцией прибавить к нему 1к4, и провал может стать успехом. Снова после продолжительного отдыха.\n— Вы знаете один заговор чародея, а одно заклинание чародея 1 круга у вас всегда подготовлено. Раз до короткого или продолжительного отдыха вы накладываете его без ячейки, своими ячейками сколько угодно. Характеристика заклинания Телосложение.\n— Накладывая это заклинание, вы можете потратить и бросить кость хитов. Чётное: столько временных хитов вам. Нечётное: столько урона силовым полем одному существу в пределах 30 футов. Никого рядом нет, урон получаете вы.',
  }),
  ...Object.fromEntries([
    ...MARKS.map(mark),

    // ——— большие метки, с. 43–45 ———
    fresh('greater-aberrant-mark', 'Большая искажённая метка', 'Greater Aberrant Mark', EFA, 43, { has: ['aberrant-dragonmark'] }, {
      asi: half('con'),
      acts: [
        { id: 'greater-aberrant-fortitude', n: 'Искажённая метка: стойкость', cost: 'reaction', when: 'fail-save', if: 'ab:con', use: { n: 1, on: 'short', name: 'Стойкость метки' }, roll: '1d6', hook: 'add-to-roll', note: 'провалили спасбросок Телосложения: прибавьте 1к6, провал может стать успехом' },
        { id: 'greater-aberrant-burst', n: 'Искажённая метка: вдохновение', cost: 'free', when: 'cast', if: 'cantrip', use: { ...PB_LONG, name: 'Вдохновение метки' }, pay: [{ hd: 'n', min: 1, max: 2 }], tgt: { self: 'only' }, roll: '(n)d(die)', hook: 'roll-temp', thpPlus: 'mod.con', note: 'накладываете заговор: вам столько временных хитов, сколько выпало, и ещё модификатор Телосложения, а одному существу в 30 футах столько урона силовым полем, сколько выпало' },
      ],
      s: 'Стойкость метки крепче и чаще, а заговоры выпускают кости хитов наружу.',
      need: '«Искажённая метка дракона»',
      f: '— Стойкость метки даёт 1к6 вместо 1к4 и возвращается после короткого или продолжительного отдыха.\n— Накладывая заговор, вы можете бросить одну или две неистраченные кости хитов. Вы получаете столько временных хитов, сколько выпало, плюс модификатор Телосложения. Одно существо на ваш выбор в пределах 30 футов получает столько урона силовым полем, сколько выпало. Кости после этого потрачены. Так можно столько раз, каков ваш бонус мастерства, снова после продолжительного отдыха.',
    }),
    greater('detection', 43, {
      acts: [withGift('greater-mark-of-detection-share', 'Общее зрение', 'see-invisibility', { range: 30, note: 'бесплатное «Видение невидимого» метки: одно существо, которое вы видите в 30 футах, тоже видит невидимое, пока длится заклинание' })],
      s: 'Кость метки к6, а «Видением невидимого» вы делитесь с соседом.',
      f: '— Накладывая меткой «Видение невидимого» без ячейки, вы можете выбрать одно существо, которое видите в пределах 30 футов. Заклинание действует и на него.',
    }),
    greater('finding', 43, {
      acts: [withGift('greater-mark-of-finding-hunt', 'Усиленный поиск', 'hunters-mark', { note: 'бесплатная «Метка охотника»: дальность вдвое больше, 180 футов, и цель, пока длится заклинание, не получает пользы от невидимости' })],
      s: 'Кость метки к6, а «Метка охотника» бьёт вдвое дальше и срывает невидимость.',
      f: '— Накладывая «Метку охотника» меткой без ячейки, вы удваиваете её дальность. Вы можете сделать и так, что цель не получает пользы от невидимости, пока длится заклинание.',
    }),
    greater('handling', 43, {
      acts: [
        { id: 'greater-mark-of-handling-mount', n: 'Ответ скакуна', cost: 'free', when: 'my-hit', if: 'atk:melee', note: 'вы верхом и попали по цели в 5 футах от скакуна: он реакцией перемещается на свою скорость или совершает одну атаку' },
        { id: 'greater-mark-of-handling-subdue', n: 'Усмирить зверя', cost: 'action', range: 30, tgt: { n: 1, self: false }, use: PB_LONG, save: { ab: 'wis', dc: '8 + pb + mod.wis' }, cond: [{ id: 'frightened' }], note: 'зверь или чудовище, которое вы видите: при провале испугано до начала вашего следующего хода' },
      ],
      s: 'Кость метки к6, скакун отвечает вместе с вами, а зверя вы усмиряете взглядом.',
      f: '— Когда вы верхом и попали рукопашной атакой по цели в пределах 5 футов от скакуна, он сразу может реакцией переместиться на свою скорость или совершить одну атаку.\n— Действием вы приказываете одному зверю или чудовищу, которое видите в пределах 30 футов. Оно проходит {r|спасбросок Мудрости} со Сл 8 + бонус мастерства + модификатор Мудрости или испугано до начала вашего следующего хода. Так можно столько раз, каков ваш бонус мастерства, снова после продолжительного отдыха.',
    }),
    greater('healing', 44, {
      mods: [{ k: 'heal.die.min', v: 3, if: 'spell:cure-wounds' }],
      s: 'Кость метки к6, «Лечение ран» без ячейки несколько раз в день, и единиц с двойками в нём нет.',
      f: '— «Лечение ран» меткой без ячейки вы накладываете столько раз, каков ваш бонус мастерства, снова после продолжительного отдыха.\n— Бросая кости лечения «Лечения ран», вы считаете 1 и 2 как 3.',
    }),
    greater('hospitality', 44, {
      choose: [abPick('greater-mark-of-hospitality-ab')],
      acts: [{ id: 'greater-mark-of-hospitality-feast', n: 'Освежающий стол', cost: 'free', when: 'cast', if: 'spell:purify-food-and-drink', use: { n: 1, on: 'long' }, range: 30, tgt: { many: true, self: true }, unexh: 1, thp: 'pb + mod.$greater-mark-of-hospitality-ab.ab', note: 'вместо обычного действия «Очищения пищи и питья»: каждому на ваш выбор в 30 футах истощение на ступень меньше и временные хиты' }],
      s: 'Кость метки к6, а «Очищение пищи и питья» раз в день снимает усталость со всех.',
      f: '— Накладывая «Очищение пищи и питья», вы можете раз до продолжительного отдыха заменить его действие. Каждое существо на ваш выбор в пределах 30 футов становится бодрее: истощение на одну ступень меньше, и временные хиты, столько, каков ваш бонус мастерства плюс модификатор Интеллекта, Мудрости или Харизмы (выбираете вместе с чертой).',
    }),
    greater('making', 44, {
      s: 'Кость метки к6, а «Магическое оружие» метки будто наложено ячейкой 3 круга.',
      f: '— «Магическое оружие», которое вы накладываете меткой без ячейки, действует так, будто потрачена ячейка 3 круга.',
    }),
    greater('passage', 44, {
      acts: [withGift('greater-mark-of-passage-share', 'Шаг вместе', 'misty-step', { range: 30, note: 'бесплатный «Туманный шаг» метки: до двух согласных существ, которых вы видите в 30 футах, реакцией тоже телепортируются до 30 футов в свободное место, которое видят' })],
      s: 'Кость метки к6, а «Туманный шаг» делают с вами ещё двое.',
      f: '— Накладывая меткой «Туманный шаг» без ячейки, вы можете до прыжка выбрать до двух согласных существ, которых видите в пределах 30 футов. Каждое может реакцией тоже телепортироваться до 30 футов в свободное место, которое видит.',
    }),
    greater('scribing', 44, {
      acts: [{ id: 'greater-mark-of-scribing-share', n: 'Вдохновенное письмо', cost: 'free', when: 'cast', if: 'spell:comprehend-languages', use: { n: 1, on: 'long' }, range: 30, tgt: { n: 3, self: false }, note: '«Понимание языков» действует и на троих согласных существ в 30 футах; пока оно длится, вы все говорите мысленно друг с другом в пределах мили' }],
      s: 'Кость метки к6, а «Понимание языков» раз в день действует на четверых и связывает их мысли.',
      f: '— Накладывая «Понимание языков», вы можете раз до продолжительного отдыха выбрать до трёх согласных существ, которых видите в пределах 30 футов. Заклинание действует и на них, и, пока оно длится, вы все можете мысленно говорить друг с другом в пределах 1 мили.',
    }),
    greater('sentinel', 44, {
      acts: [{ id: 'greater-mark-of-sentinel-swap', n: 'Бдительный страж', cost: 'reaction', when: 'ally-hit', range: 5, pay: [{ res: 'dragonmark-sentinel-swap', n: 1 }], grant: { n: 1, only: 'weapon' }, note: 'поменяться местами с существом, по которому попали, принять удар на себя и той же реакцией ударить один раз оружием или без оружия' }],
      s: 'Кость метки к6, а закрыв собой соседа, вы той же реакцией бьёте в ответ.',
      f: '— Когда вы меняетесь местами с тем, по кому попали, вы можете той же реакцией совершить одну атаку оружием или безоружный удар.',
    }),
    greater('shadow', 45, {
      s: 'Кость метки к6, а «Невидимость» метки будто наложена ячейкой 3 круга.',
      f: '— «Невидимость», которую вы накладываете меткой без ячейки, действует так, будто потрачена ячейка 3 круга: ещё одна цель.',
    }),
    greater('storm', 45, {
      acts: [withGift('greater-mark-of-storm-fly', 'На крыльях бури', 'gust-of-wind', { eff: { id: 'greater-mark-of-storm-fly', dur: '1 min', with: 'gust-of-wind', mods: [{ k: 'speed.fly', v: 60 }] }, tgt: { self: 'only' }, note: 'бесплатный «Порыв ветра» метки: пока он длится, вы летаете со скоростью 60 футов' })],
      s: 'Кость метки к6, а «Порыв ветра» поднимает вас в воздух.',
      f: '— Накладывая меткой «Порыв ветра» без ячейки, вы, пока он длится, летаете со скоростью 60 футов.',
    }),
    greater('warding', 45, {
      acts: [{ id: 'greater-mark-of-warding-ward', n: 'Оберег метки', cost: 'reaction', when: ['attacked', 'ally-attacked'], range: 30, use: PB_LONG, note: 'существо бросает атаку по вам или по тому, кого вы видите в 30 футах: этот бросок с помехой' }],
      s: 'Кость метки к6, а чужую атаку рядом вы реакцией сбиваете помехой.',
      f: '— Когда существо бросает атаку по вам или по тому, кого вы видите в пределах 30 футов, вы можете реакцией дать этому броску помеху. Так можно столько раз, каков ваш бонус мастерства, снова после продолжительного отдыха.',
    }),
    // с. 45. Заклинания метки подготовлены у своего класса; ячейка метки идёт только на них
    fresh('potent-dragonmark', 'Могучая метка дракона', 'Potent Dragonmark', EFA, 45, { has: ['aberrant-dragonmark', ...MARKS.map((m) => markId(m.id))] }, {
      asi: { ...half('con', ...MENTAL), like: { 'aberrant-dragonmark': 'con', ...Object.fromEntries(MARKS.map((m) => [markId(m.id), abOf(m.id)])) } },
      res: [{ id: 'potent-dragonmark-slot', n: 'Ячейка метки дракона', max: 1, on: 'short' }],
      spells: MARKS.flatMap((m) => [
        ...[...m.always.map((/** @type {string} */ id) => [id, 1]), ...(m.at3 || []).map((/** @type {string} */ id) => [id, 3])].map(([id, at]) => ({ id, how: 'prepared', ab: abOf(m.id), at, if: `own:${markId(m.id)}`, payAlt: SLOT })),
        ...m.list.map((/** @type {string} */ id) => ({ id, how: 'prepared', cls: 'own', if: `own:${markId(m.id)}`, payAlt: SLOT })),
      ]),
      note: 'ячейка метки: круг — половина вашего уровня вверх, не выше 5; только для заклинаний, которые дала метка',
      s: 'Все заклинания метки подготовлены, и есть ещё одна ячейка только для них.',
      need: 'метка дракона',
      f: '— Поднимается та характеристика, которой вы накладываете заклинания метки.\n— «Заклинания метки» (если они есть) у вас всегда подготовлены, сверх обычного числа.\n— У вас есть ещё одна ячейка, только для заклинаний, которые дала метка. Её круг равен половине вашего уровня с округлением вверх, но не выше 5. Она возвращается после короткого или продолжительного отдыха.',
    }),
    // с. 45
    boon('boon-of-siberys', 'Дар Сиберис', 'Boon of Siberys', EFA, 45, {
      choose: [
        abPick('boon-of-siberys-ab'),
        {
          ...spellPick('boon-of-siberys-spell', 'Заклинание дара', {
            lists: ['sorcerer'], lvl: [1, 2, 3, 4, 5, 6, 7, 8],
            also: ['animal-shapes', 'control-weather', 'demiplane', 'heroes-feast', 'maze', 'mind-blank', 'plane-shift', 'project-image', 'regenerate', 'symbol', 'teleport', 'true-seeing'],
          }, { ab: '$boon-of-siberys-ab.ab', use: 'short', slots: true }), alter: [{ k: 'comp', v: 'VSME', if: 'pay:free' }],
        },
      ],
      s: 'Одно заклинание чародея до 8 круга без ячейки после каждого отдыха.',
      f: 'Выберите заклинание чародея 8 круга или ниже. Можно и одно из заклинаний меток: «Животные облики», «Власть над погодой», «Полуплоскость», «Пир героев», «Лабиринт», «Сокрытие разума», «Уход в иной мир», «Проекция», «Регенерация», «Знак», «Телепортация», «Истинное зрение». Оно всегда подготовлено. Раз до короткого или продолжительного отдыха вы накладываете его без ячейки и без компонентов, и сколько угодно раз своими ячейками подходящего круга. Характеристика этого заклинания: Интеллект, Мудрость или Харизма, выбираете вместе с чертой.',
    }),
  ].map((f) => [f.id, f])),
};
