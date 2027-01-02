// Таинственные воззвания колдуна (группа «invocation»): «Книга игрока» 2014 стр. 110–111, «Руководство Занатара» стр. 56–57 (14),
// «Котёл Таши» стр. 70–71 (необязательные умения класса). Внесено заново из правил (этап F, тред «Сделать класс колдуна»).
// Сверка: английский оригинал (зеркало 5etools, optionalfeatures, featureType EI). Русские названия — по памяти dnd.su, ждут сверки.
// Требование уровня — уровень колдуна (lvl); требование договора — pre.has; требование заговора или заклинания — pre.spell.
// «Один раз ячейкой колдуна» — Grant pact: true (use раз до продолжительного отдыха, накладывается ячейкой договора на её круге).

import { CLASS_IDS } from '../../../engine/format/dict.js';

/** Заклинание по желанию, без ячейки (и без материальных компонентов, если сказано в заметке). @param {string} id */
const atWill = (id) => ({ id, how: 'innate', cls: 'warlock' });
/** Раз ячейкой колдуна до продолжительного отдыха. @param {string} id */
const onceBySlot = (id) => ({ id, how: 'innate', cls: 'warlock', use: { n: 1, on: 'long' }, pact: true });
/** Раз без ячейки до продолжительного отдыха. @param {string} id */
const onceFree = (id) => ({ id, how: 'innate', cls: 'warlock', use: { n: 1, on: 'long' } });

/** Списки всех классов: «любого класса». */
const ALL_LISTS = Object.keys(CLASS_IDS);

/** Кого-то вы уже прокляли: «Сглазом» или умением колдуна. */
const CURSED = 'act:hex|hexblades-curse|bestow-curse';
const BLAST = { spell: ['eldritch-blast'] };
const BLADE = { has: ['pact-of-the-blade'] };
const CHAIN = { has: ['pact-of-the-chain'] };
const TOME = { has: ['pact-of-the-tome'] };
const TALISMAN = { has: ['pact-of-the-talisman'] };
/** «Заклинание Сглаз или умение колдуна, которое проклинает» (Проклятие Ведьмовского клинка, Знак дурного предзнаменования). */
const CURSE = { or: [{ spell: ['hex'] }, { has: ['hexblades-curse', 'sign-of-ill-omen'] }] };

/** @param {string} id @param {string} n @param {string} en @param {any} body */
const phb = (id, n, en, body) => ({ id, n, en, book: 'phb', page: 110, grp: 'invocation', ...body });
/** @param {string} id @param {string} n @param {string} en @param {any} body */
const xge = (id, n, en, body) => ({ id, n, en, book: 'xge', page: 56, grp: 'invocation', ...body });
/** @param {string} id @param {string} n @param {string} en @param {any} body */
const tce = (id, n, en, body) => ({ id, n, en, book: 'tce', page: 70, opt: 'tce', grp: 'invocation', ...body });

/** @type {any[]} */
export const invocations = [
  // ——— «Книга игрока» ———
  phb('agonizing-blast', 'Мучительный взрыв', 'Agonizing Blast', { pre: BLAST, mods: [{ k: 'dmg.spell', v: 'mod.cha', if: 'spell:eldritch-blast' }], note: 'модификатор Харизмы к урону каждого попавшего луча' }),
  phb('armor-of-shadows', 'Доспех теней', 'Armor of Shadows', { spells: [{ ...atWill('mage-armor'), self: true }], note: 'Доспех мага на себя по желанию, без ячейки и материальных компонентов' }),
  phb('ascendant-step', 'Восходящий шаг', 'Ascendant Step', { lvl: 9, spells: [{ ...atWill('levitate'), self: true }], note: 'Левитация на себя по желанию, без ячейки и материальных компонентов' }),
  phb('beast-speech', 'Звериная речь', 'Beast Speech', { spells: [atWill('speak-with-animals')] }),
  phb('beguiling-influence', 'Чарующее влияние', 'Beguiling Influence', { mods: [{ k: 'skill.prof.deception' }, { k: 'skill.prof.persuasion' }] }),
  phb('bewitching-whispers', 'Колдовской шёпот', 'Bewitching Whispers', { lvl: 7, spells: [onceBySlot('compulsion')] }),
  phb('book-of-ancient-secrets', 'Книга древних секретов', 'Book of Ancient Secrets', {
    pre: TOME,
    // два ритуала 1 круга любых списков в Книгу теней; накладываются только ритуалом, пока книга в руках
    choose: [{ id: 'ancient-secrets-rituals', n: 'Ритуалы в Книгу теней', from: { spells: { lists: ALL_LISTS, lvl: [1], ritual: true } }, count: 2, how: 'book' }],
    copies: { key: 'warlock', lists: 'any', by: 'cls' },
    mods: [{ k: 'ritual.book' }],
    note: 'известные заклинания колдуна с пометкой ритуала тоже можно ритуалом; найденный ритуал круга не выше половины уровня колдуна (вверх) можно переписать в книгу: 50 зм и 2 часа за круг',
  }),
  phb('chains-of-carceri', 'Цепи Карцери', 'Chains of Carceri', {
    lvl: 15, pre: CHAIN, spells: [{ ...atWill('hold-monster'), say: 'без ячейки и материала, но только на небожителя, исчадие или элементаля; на то же существо снова лишь после продолжительного отдыха' }],
    note: 'Удержание чудовища по желанию, без ячейки и материальных компонентов, только на небожителя, исчадие или элементаля; на то же существо снова — после продолжительного отдыха',
  }),
  phb('devils-sight', 'Дьявольское зрение', "Devil's Sight", { mods: [{ k: 'sense.devil', v: 120 }], note: 'видите в магической и обычной тьме как при свете на 120 футов' }),
  phb('dreadful-word', 'Ужасное слово', 'Dreadful Word', { lvl: 7, spells: [onceBySlot('confusion')] }),
  phb('eldritch-sight', 'Таинственное зрение', 'Eldritch Sight', { spells: [atWill('detect-magic')] }),
  phb('eldritch-spear', 'Таинственное копьё', 'Eldritch Spear', { pre: BLAST, mods: [{ k: 'spell.range', v: 300, if: 'spell:eldritch-blast' }], note: 'дальность Мистического заряда 300 футов' }),
  phb('eyes-of-the-rune-keeper', 'Глаза хранителя рун', 'Eyes of the Rune Keeper', { note: 'вы читаете любые письмена' }),
  phb('fiendish-vigor', 'Дьявольская живучесть', 'Fiendish Vigor', { spells: [{ ...atWill('false-life'), self: true }], note: 'Псевдожизнь на себя по желанию как заклинание 1 круга, без ячейки и материальных компонентов' }),
  phb('gaze-of-two-minds', 'Взгляд двух разумов', 'Gaze of Two Minds', {
    acts: [{ id: 'gaze-of-two-minds', n: 'Взгляд двух разумов', cost: 'action', range: 'touch', eff: { id: 'gaze-of-two-minds', dur: 'next-turn-end', cond: ['blinded', 'deafened'] }, note: 'согласный гуманоид: до конца вашего следующего хода вы воспринимаете его чувствами, сами ослеплены и оглохли; действием в следующие ходы — продлить' }],
  }),
  phb('lifedrinker', 'Пожиратель жизни', 'Lifedrinker', {
    lvl: 12, pre: BLADE,
    acts: [{ id: 'lifedrinker', n: 'Пожиратель жизни', cost: 'auto', if: 'item:pact', when: 'my-hit', dmg: [{ d: 'max(1, mod.cha)', t: 'necro' }], note: 'при каждом попадании оружием договора' }],
  }),
  phb('mask-of-many-faces', 'Маска многих лиц', 'Mask of Many Faces', { spells: [atWill('disguise-self')] }),
  phb('master-of-myriad-forms', 'Мастер множества обличий', 'Master of Myriad Forms', { lvl: 15, spells: [atWill('alter-self')] }),
  phb('minions-of-chaos', 'Прислужники хаоса', 'Minions of Chaos', { lvl: 9, spells: [onceBySlot('conjure-elemental')] }),
  phb('mire-the-mind', 'Трясина разума', 'Mire the Mind', { lvl: 5, spells: [onceBySlot('slow')] }),
  phb('misty-visions', 'Туманные видения', 'Misty Visions', { spells: [atWill('silent-image')], note: 'без ячейки и материальных компонентов' }),
  phb('one-with-shadows', 'Единство с тенями', 'One with Shadows', {
    lvl: 5,
    acts: [{ id: 'one-with-shadows', n: 'Единство с тенями', cost: 'action', eff: { id: 'one-with-shadows', dur: 'special', end: ['acted', 'attack', 'cast'], cond: ['invisible'] }, note: 'только в тусклом свете или темноте; невидимы до действия или реакции; если сдвинулись с места, снимите сами' }],
  }),
  phb('otherworldly-leap', 'Потусторонний прыжок', 'Otherworldly Leap', { lvl: 9, spells: [{ ...atWill('jump'), self: true }], note: 'Прыжок на себя по желанию, без ячейки и материальных компонентов' }),
  phb('repelling-blast', 'Отталкивающий взрыв', 'Repelling Blast', { pre: BLAST, mods: [{ k: 'say.dmg', v: 'каждого, в кого попал луч, можно оттолкнуть на 10 футов по прямой от вас', if: 'spell:eldritch-blast' }], note: 'попавший луч Мистического заряда может оттолкнуть существо на 10 футов по прямой от вас' }),
  phb('sculptor-of-flesh', 'Скульптор плоти', 'Sculptor of Flesh', { lvl: 7, spells: [onceBySlot('polymorph')] }),
  phb('sign-of-ill-omen', 'Знак дурного предзнаменования', 'Sign of Ill Omen', { lvl: 5, spells: [onceBySlot('bestow-curse')] }),
  phb('thief-of-five-fates', 'Вор пяти судеб', 'Thief of Five Fates', { spells: [onceBySlot('bane')] }),
  phb('thirsting-blade', 'Жаждущий клинок', 'Thirsting Blade', { lvl: 5, pre: BLADE, mods: [{ k: 'attacks', v: 2, if: 'item:pact' }], note: 'две атаки действием Атака вместо одной, обе оружием договора: сначала призовите его' }),
  phb('visions-of-distant-realms', 'Видения далёких миров', 'Visions of Distant Realms', { lvl: 15, spells: [atWill('arcane-eye')] }),
  phb('voice-of-the-chain-master', 'Голос повелителя цепи', 'Voice of the Chain Master', {
    pre: CHAIN, note: 'телепатия с фамильяром и его чувства на том же плане; глядя его чувствами, можно говорить его голосом вашими словами',
  }),
  phb('whispers-of-the-grave', 'Шёпот могилы', 'Whispers of the Grave', { lvl: 9, spells: [atWill('speak-with-dead')] }),
  phb('witch-sight', 'Ведьмино зрение', 'Witch Sight', { lvl: 15, note: 'видите истинный облик перевёртышей и существ под иллюзией или преобразованием в 30 футах и в прямой видимости' }),

  // ——— «Руководство Занатара обо всём» ———
  xge('aspect-of-the-moon', 'Облик луны', 'Aspect of the Moon', { pre: TOME, mods: [{ k: 'immune.sleep' }], note: 'не нужно спать и нельзя усыпить ничем; продолжительный отдых — 8 часов лёгких занятий' }),
  xge('cloak-of-flies', 'Плащ из мух', 'Cloak of Flies', {
    lvl: 5,
    acts: [{
      id: 'cloak-of-flies', n: 'Плащ из мух', cost: 'bonus', use: { n: 1, on: 'short' },
      eff: {
        id: 'cloak-of-flies', dur: 'special', end: 'incapacitated', quit: 'bonus',
        // помеха — на все проверки Харизмы, кроме Запугивания
        mods: [{ k: 'adv.skill-intimidation' }, { k: 'dis.check-cha', if: '!skill:intimidation' }],
        acts: [{ id: 'cloak-of-flies-poison', n: 'Рой мух жалит', cost: 'free', when: 'start-turn-near', range: 5, dmg: [{ d: 'max(0, mod.cha)', t: 'poi' }], note: 'любое другое существо, которое начинает ход в 5 футах от вас' }],
      },
      note: 'аура 5 футов вокруг вас (не сквозь полное укрытие): кто начинает в ней ход, получает урон ядом; прекратить — бонусным действием',
    }],
  }),
  xge('eldritch-smite', 'Таинственная кара', 'Eldritch Smite', {
    lvl: 5, pre: BLADE,
    acts: [{ id: 'eldritch-smite', n: 'Таинственная кара', cost: 'free', if: 'item:pact', when: 'my-hit', use: { n: 1, on: 'each-turn' }, pay: [{ res: 'pact-slots' }], dmg: [{ d: '(1 + pact)d8', t: 'force' }], note: 'раз в ход при попадании оружием договора; цель размера Огромный и меньше можно сбить с ног' }],
  }),
  xge('ghostly-gaze', 'Призрачный взгляд', 'Ghostly Gaze', {
    lvl: 7,
    acts: [{ id: 'ghostly-gaze', n: 'Призрачный взгляд', cost: 'action', use: { n: 1, on: 'short' }, eff: { id: 'ghostly-gaze', dur: '1 min', conc: true, mods: [{ k: 'sense.darkvision', v: 30 }] }, note: 'видите сквозь твёрдые предметы на 30 футов; концентрация как на заклинании' }],
  }),
  xge('gift-of-the-depths', 'Дар глубин', 'Gift of the Depths', {
    lvl: 5, mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }], spells: [onceFree('water-breathing')],
  }),
  xge('gift-of-the-ever-living-ones', 'Дар вечноживущих', 'Gift of the Ever-Living Ones', {
    pre: CHAIN, mods: [{ k: 'heal.mine.max', if: 'sum:find-familiar' }], note: 'пока ваш фамильяр в 100 футах, любые кости, которые лечат вас, считаются наибольшими; лист считает, что призванный фамильяр рядом',
  }),
  xge('grasp-of-hadar', 'Хватка Хадара', 'Grasp of Hadar', { pre: BLAST, mods: [{ k: 'say.dmg', v: 'раз в свой ход одно существо, в которое попал луч, можно притянуть на 10 футов к вам по прямой', if: 'spell:eldritch-blast & !turn:other' }], note: 'раз в свой ход попавший луч Мистического заряда притягивает существо на 10 футов к вам по прямой' }),
  xge('improved-pact-weapon', 'Улучшенное оружие договора', 'Improved Pact Weapon', {
    pre: BLADE, note: 'оружие договора — фокус для заклинаний колдуна; +1 к атаке и урону, если у него нет своего бонуса; может быть коротким или длинным луком, лёгким или тяжёлым арбалетом',
  }),
  xge('lance-of-lethargy', 'Копьё летаргии', 'Lance of Lethargy', { pre: BLAST, mods: [{ k: 'say.dmg', v: 'раз в свой ход у одного существа, в которое попал луч, скорость можно снизить на 10 футов до конца вашего следующего хода', if: 'spell:eldritch-blast & !turn:other' }], note: 'раз в свой ход попавший луч Мистического заряда снижает скорость существа на 10 футов до конца вашего следующего хода' }),
  xge('maddening-hex', 'Сводящий с ума сглаз', 'Maddening Hex', {
    lvl: 5, pre: CURSE,
    acts: [{ id: 'maddening-hex', n: 'Сводящий с ума сглаз', cost: 'bonus', if: CURSED, range: 30, dmg: [{ d: 'max(1, mod.cha)', t: 'psy' }], note: 'по проклятой вами цели, которую видите, и по существам на ваш выбор в 5 футах от неё' }],
  }),
  xge('relentless-hex', 'Неотступный сглаз', 'Relentless Hex', {
    lvl: 7, pre: CURSE,
    acts: [{ id: 'relentless-hex', n: 'Неотступный сглаз', cost: 'bonus', if: CURSED, note: 'телепорт до 30 футов в свободное видимое место в 5 футах от проклятой вами цели, которую видите' }],
  }),
  xge('shroud-of-shadow', 'Покров тени', 'Shroud of Shadow', { lvl: 15, spells: [atWill('invisibility')] }),
  xge('tomb-of-levistus', 'Гробница Левистуса', 'Tomb of Levistus', {
    lvl: 5,
    acts: [{
      id: 'tomb-of-levistus', n: 'Гробница Левистуса', cost: 'reaction', when: 'damage', use: { n: 1, on: 'short' }, tgt: { self: 'only' }, thp: '10 * lvl.warlock', hook: 'soak-dmg',
      eff: { id: 'tomb-of-levistus', dur: 'next-turn-end', temp: true, mods: [{ k: 'vuln.fire' }, { k: 'speed.mul', v: 0 }], cond: ['incapacitated'] },
      note: 'временные хиты принимают урон, вызвавший реакцию; лёд тает в конце вашего следующего хода, с ним уходят уязвимость, неподвижность, недееспособность и остаток временных хитов',
    }],
  }),
  xge('tricksters-escape', 'Побег обманщика', "Trickster's Escape", { lvl: 7, spells: [{ ...onceFree('freedom-of-movement'), self: true }], note: 'только на себя' }),

  // ——— «Котёл Таши» (необязательные умения класса) ———
  tce('bond-of-the-talisman', 'Связь талисмана', 'Bond of the Talisman', {
    lvl: 12, pre: TALISMAN,
    acts: [{ id: 'bond-of-the-talisman', n: 'Связь талисмана', cost: 'action', use: { n: 'pb', on: 'long' }, note: 'телепорт в ближайшее свободное место к носящему ваш талисман на том же плане; носящий может так же к вам' }],
  }),
  tce('eldritch-mind', 'Таинственный разум', 'Eldritch Mind', { mods: [{ k: 'adv.conc' }] }),
  tce('far-scribe', 'Далёкий писец', 'Far Scribe', {
    lvl: 5, pre: TOME, spells: [atWill('sending')],
    note: 'Послание без ячейки и материальных компонентов, только тем, чьи имена на странице Книги теней (имён столько, каков бонус мастерства); послание пишется на странице',
  }),
  tce('gift-of-the-protectors', 'Дар защитников', 'Gift of the Protectors', {
    lvl: 9, pre: TOME,
    acts: [{ id: 'gift-of-the-protectors', n: 'Дар защитников', cost: 'free', when: ['zero', 'ally-damage'], tgt: { n: 1, self: true }, use: { n: 1, on: 'long' }, heal: '1', note: 'существо, чьё имя на странице Книги теней, упало до 0 хитов, но не погибло сразу: у него 1 хит' }],
    note: 'имена на странице Книги теней (столько, каков бонус мастерства): первый из них, чьи хиты упали до 0 без мгновенной смерти, остаётся с 1 хитом; снова — после вашего продолжительного отдыха',
  }),
  tce('investment-of-the-chain-master', 'Наделение повелителя цепи', 'Investment of the Chain Master', {
    pre: CHAIN,
    acts: [{ id: 'chain-master-shield', n: 'Сопротивление фамильяру', cost: 'reaction', when: 'ally-damage', note: 'фамильяр получает урон: сопротивление этому урону' }],
    note: 'фамильяр получает скорость полёта или плавания 40 футов; бонусным действием — его действие Атака; его оружие магическое; Сл его спасбросков — ваша Сл заклинаний',
  }),
  tce('protection-of-the-talisman', 'Защита талисмана', 'Protection of the Talisman', {
    lvl: 7, pre: TALISMAN,
    acts: [{ id: 'talisman-save', n: 'Талисман: +к4 к спасброску', hook: 'add-to-roll', cost: 'free', when: 'fail-save', use: { n: 'pb', on: 'long' }, roll: '1d4', note: 'носящий талисман провалил спасбросок: прибавить к4' }],
  }),
  tce('rebuke-of-the-talisman', 'Возмездие талисмана', 'Rebuke of the Talisman', {
    pre: TALISMAN,
    acts: [{ id: 'rebuke-of-the-talisman', n: 'Возмездие талисмана', cost: 'reaction', when: ['hit', 'ally-hit'], range: 30, dmg: [{ d: 'pb', t: 'psy' }], note: 'по носящему талисман попал видимый вами атакующий в 30 футах: урон ему и толчок до 10 футов от носящего' }],
  }),
  tce('undying-servitude', 'Бессмертное служение', 'Undying Servitude', { lvl: 5, spells: [onceFree('animate-dead')] }),
];
