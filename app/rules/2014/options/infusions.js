// Вливания изобретателя (группа «artificer-infusion»), «Котёл Таши» 2014 стр. 20–23. Внесено заново из правил (этап F, тред «Сделать класс изобретателя»).
// Сверка: английский оригинал (зеркало 5etools, optionalfeatures, featureType AI). Русские названия — по памяти dnd.su, ждут сверки.
// Требование уровня — уровень изобретателя (lvl). Вливают после продолжительного отдыха касанием немагической вещи (действие «Вливание: …»):
// эффект eff с пределом cap — вещей одновременно не больше столбца «Вещи с вливанием», лишнее снимает самое старое.
// Цифры вещи работают на герое, когда эффект «на себя» (вещь носит сам изобретатель, opts.self); вливание в оружие — эффект на одном
// оружии (eff.weapon): прибавка идёт сама и только к его атакам. Отдал вещь союзнику — его лист считает её как волшебную вещь (ждёт тредов волшебных вещей).
// «Копия волшебной вещи» записана вариантом на каждую вещь таблиц: в книге её можно выучить много раз, каждый раз другую вещь.

import { INFUSED_MAX, INFUSED_SUIT, ALVL } from '../classes/artificer/parts.js';
import { items } from '../../2014/items/index.js';

/** +1, с 10 уровня изобретателя +2 (Улучшенная защита, Улучшенное оружие, Улучшенная фокусировка). */
const PLUS = `step(${ALVL}, 1:1, 10:2)`;

/** @param {string} id @param {string} n @param {string} en @param {any} body */
const inf = (id, n, en, body) => ({ id, n, en, book: 'tce', page: 20, grp: 'artificer-infusion', ...body });

/** Что оружие с нужным свойством не заменит: оружие модели мистического доспеха ни метательное, ни стреляет боеприпасами. */
const WEAPON = (/** @type {string} */ prop = '') => (prop ? { n: 'оружие', cat: ['weapon'], prop } : { n: 'оружие', cat: ['weapon'], part: 'weapon' });
/** В какую вещь ложится вливание (Effect.on): вид вещи, какие вещи книги под него подходят, какая это часть мистического доспеха. */
const ARMOR = { n: 'доспех', cat: ['armor'], part: 'chest' };
const SHIELD = { n: 'щит', cat: ['shield'] };
const BOOTS = { n: 'сапоги', ids: ['travelers-clothes'], loose: 'Ваши сапоги', part: 'boots' };
const HELM = { n: 'шлем', loose: 'Ваш шлем', part: 'helm' };
const RING = { n: 'кольцо', ids: ['signet-ring'], loose: 'Ваше кольцо' };
const WAND = { n: 'жезл, посох или палочка', ids: ['arcane-wand', 'arcane-rod', 'arcane-staff', 'wooden-staff', 'yew-wand'] };

/**
 * Действие «влить»: после продолжительного отдыха касанием немагической вещи; пока вливание держится — изменения mods.
 * @param {string} id @param {string} n @param {any[]} [mods] @param {string} [what] какая вещь
 * @param {any} [eff] ещё поля эффекта: on — в какую вещь, weapon — действует только на атаки этим оружием, gives — какую вещь даёт
 */
const infuse = (id, n, mods, what, eff = {}) => ({
  id: `infuse-${id}`, n: `Вливание: ${n}`, spot: 'window', cost: 'free', when: 'rest-long', range: 'touch', tgt: { n: 1, self: true },
  // att — вещи нужна настройка: носите сами — она занимает место настройки (настраиваетесь в момент вливания)
  eff: { id: `infusion-${id}`, dur: 'disp', tags: ['infusion'], cap: { tag: 'infusion', n: INFUSED_MAX, part: INFUSED_SUIT }, ...(mods ? { mods } : {}), ...(/с настройкой/.test(what || '') ? { att: true } : {}), ...eff },
  note: `${what ? `вещь: ${what}; ` : ''}на себя — если вещь носите вы; снять — кнопкой эффекта (или вливание кончится само, когда вещей станет больше предела)`,
});

/** То же действие без цели «на себя» (вещь не носят: гомункул, копии вещей). @param {any} a */
const noSelf = (a) => { const { tgt, ...rest } = a; void tgt; return rest; };

/**
 * То же действие на оружие: игрок называет, какое (своё или чужое), дальше лист прибавляет сам и только к нему.
 * Оружие становится волшебным. @param {string} id @param {string} n @param {any[]} mods @param {string} what @param {string} [prop] нужное свойство
 */
const infuseWeapon = (id, n, mods, what, prop) => {
  const { tgt, ...rest } = infuse(id, n, [...mods, { k: 'atk.magic' }], what, { weapon: { not: 'magic', other: true, ...(prop ? { prop } : {}) }, on: WEAPON(prop) });
  void tgt;
  return { ...rest, note: `${what ? `вещь: ${what}; ` : ''}прибавка идёт сама к атакам этим оружием; снять — кнопкой эффекта (или вливание кончится само, когда вещей станет больше предела)` };
};

/** Пока вливание держится (действия заряженных вещей). @param {string} id */
const ON = (id) => `act:infuse-${id}`;

/** Виды урона Устойчивого доспеха. */
const RESIST = ['acid', 'cold', 'fire', 'force', 'elec', 'necro', 'poi', 'psy', 'rad', 'snd'];

/** @type {any[]} */
const base = [
  inf('arcane-propulsion-armor', 'Доспех магического движения', 'Arcane Propulsion Armor', {
    lvl: 14,
    // доспех (настройка): +5 футов ходьбы; латные рукавицы — простое рукопашное оружие с владением, 1к8 силовым полем, метательное 20/60,
    // возвращается в руку; доспех не снять против воли, заменяет недостающие конечности
    acts: [
      infuse('arcane-propulsion-armor', 'Доспех магического движения', [{ k: 'speed.walk.add', v: 5, if: 'armor:any' }], 'доспех, с настройкой', { on: ARMOR }),
      { id: 'propulsion-gauntlet', n: 'Удар рукавицей доспеха', cost: 'action', if: ON('arcane-propulsion-armor'), atk: 'melee-weapon', props: ['thrown'], reach: 5, rng: [20, 60], magic: true, dmg: [{ d: '1d8', t: 'force' }], note: 'простое рукопашное оружие, вы им владеете, пока ничего в руке не держите; метательное 20/60 и возвращается в руку после броска' },
    ],
    note: 'доспех не снять против вашей воли; он заменяет недостающие руки и ноги',
  }),
  inf('armor-of-magical-strength', 'Доспех магической силы', 'Armor of Magical Strength', {
    // доспех (настройка): 6 зарядов; заряд — прибавить Интеллект к проверке или спасброску Силы; реакцией заряд — не быть сбитым с ног;
    // на рассвете 1к6 зарядов
    res: [{ id: 'magical-strength-charges', n: 'Заряды доспеха магической силы', max: 6, on: 'dawn', roll: '1d6' }],
    acts: [
      infuse('armor-of-magical-strength', 'Доспех магической силы', undefined, 'доспех, с настройкой', { on: ARMOR }),
      { id: 'magical-strength-boost', n: 'Магическая сила', hook: 'add-to-roll', cost: 'free', when: ['check', 'fail-check', 'save', 'fail-save'], if: `${ON('armor-of-magical-strength')} & ab:str`, pay: [{ res: 'magical-strength-charges' }], roll: 'mod.int', note: 'к проверке или спасброску Силы прибавляется модификатор Интеллекта' },
      { id: 'magical-strength-stand', n: 'Устоять на ногах', cost: 'reaction', when: 'pushed', if: ON('armor-of-magical-strength'), pay: [{ res: 'magical-strength-charges' }], note: 'вас не сбивают с ног' },
    ],
  }),
  inf('boots-of-the-winding-path', 'Сапоги извилистого пути', 'Boots of the Winding Path', {
    lvl: 6,
    acts: [
      infuse('boots-of-the-winding-path', 'Сапоги извилистого пути', undefined, 'сапоги, с настройкой', { on: BOOTS }),
      { id: 'winding-path-step', n: 'Извилистый путь', cost: 'bonus', if: ON('boots-of-the-winding-path'), range: 15, note: 'телепорт до 15 футов в свободное место, где вы были в этот ход' },
    ],
  }),
  inf('enhanced-arcane-focus', 'Улучшенная магическая фокусировка', 'Enhanced Arcane Focus', {
    // жезл, посох или волшебная палочка (настройка): +1 к атакам заклинаниями (+2 с 10 уровня), атака не замечает укрытия на половину
    acts: [infuse('enhanced-arcane-focus', 'Улучшенная магическая фокусировка', [{ k: 'spell.atk', v: PLUS }], 'жезл, посох или волшебная палочка, с настройкой', { on: WAND })],
    note: 'держащий её не замечает укрытия на половину при атаке заклинанием',
  }),
  inf('enhanced-defense', 'Улучшенная защита', 'Enhanced Defense', {
    acts: [infuse('enhanced-defense', 'Улучшенная защита', [{ k: 'ac', v: PLUS }], 'доспех или щит', { on: { ...ARMOR, n: 'доспех или щит', cat: ['armor', 'shield'] } })],
  }),
  inf('enhanced-weapon', 'Улучшенное оружие', 'Enhanced Weapon', {
    acts: [infuseWeapon('enhanced-weapon', 'Улучшенное оружие', [{ k: 'atk.weapon', v: PLUS }, { k: 'dmg.weapon', v: PLUS }], 'простое или воинское оружие')],
  }),
  inf('helm-of-awareness', 'Шлем бдительности', 'Helm of Awareness', {
    lvl: 10,
    acts: [infuse('helm-of-awareness', 'Шлем бдительности', [{ k: 'adv.init' }], 'шлем, с настройкой', { on: HELM })],
    note: 'пока не недееспособны, вас нельзя застать врасплох',
  }),
  inf('homunculus-servant', 'Слуга-гомункул', 'Homunculus Servant', {
    // самоцвет или кристалл не дешевле 100 зм: гомункул — дружественный, ходит после вас, без приказа только Уклонение; помощь вам
    acts: [{ ...noSelf(infuse('homunculus-servant', 'Слуга-гомункул', undefined, 'самоцвет или кристалл ценой от 100 зм')), summon: { creature: 'homunculus-servant', order: 'bonus' } }],
    note: 'гомункул: ходит сразу после вас; без вашего бонусного действия только Уклонение; реакцией может передать ваше заклинание с касанием',
  }),
  inf('mind-sharpener', 'Обостритель разума', 'Mind Sharpener', {
    // доспех или мантия: 4 заряда; провалили спасбросок Телосложения на концентрацию — реакцией заряд, и успех; на рассвете 1к4
    res: [{ id: 'mind-sharpener-charges', n: 'Заряды обострителя разума', max: 4, on: 'dawn', roll: '1d4' }],
    acts: [
      infuse('mind-sharpener', 'Обостритель разума', undefined, 'доспех или мантия', { on: { ...ARMOR, n: 'доспех или мантия', ids: ['robes'], loose: 'Ваша мантия' } }),
      { id: 'mind-sharpener', n: 'Обострить разум', hook: 'roll-pass', cost: 'reaction', when: 'fail-conc', if: ON('mind-sharpener'), pay: [{ res: 'mind-sharpener-charges' }], note: 'проваленный спасбросок Телосложения на концентрацию становится успехом' },
    ],
  }),
  inf('radiant-weapon', 'Сияющее оружие', 'Radiant Weapon', {
    lvl: 6,
    // простое или воинское оружие (настройка): +1 к атаке и урону; бонусным действием свет 30/30 и обратно; 4 заряда; по владельцу попали —
    // реакцией заряд: нападавший спасбросок Телосложения, провал — ослеплён до конца своего следующего хода; на рассвете 1к4
    res: [{ id: 'radiant-weapon-charges', n: 'Заряды сияющего оружия', max: 4, on: 'dawn', roll: '1d4' }],
    acts: [
      infuseWeapon('radiant-weapon', 'Сияющее оружие', [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }], 'простое или воинское оружие, с настройкой'),
      { id: 'radiant-weapon-light', n: 'Свет оружия', cost: 'bonus', if: ON('radiant-weapon'), note: 'яркий свет 30 футов и тусклый ещё 30; снова бонусным действием — гаснет' },
      { id: 'radiant-weapon-flash', n: 'Ослепляющая вспышка', cost: 'reaction', when: 'hit', if: ON('radiant-weapon'), pay: [{ res: 'radiant-weapon-charges' }], save: { ab: 'con' }, cond: [{ id: 'blinded', dur: 'special' }], note: 'атаковавший вас ослеплён до конца своего следующего хода' },
    ],
  }),
  inf('repeating-shot', 'Многозарядное оружие', 'Repeating Shot', {
    acts: [infuseWeapon('repeating-shot', 'Многозарядное оружие', [{ k: 'atk.weapon', v: 1, if: 'atk:ranged' }, { k: 'dmg.weapon', v: 1, if: 'atk:ranged' }, { k: 'loading.none' }], 'простое или воинское оружие со свойством «боеприпас», с настройкой; +1 только к дальнобойным атакам им', 'ammunition')],
    note: 'не нужно перезаряжать; без боеприпасов само создаёт их, и они исчезают после попадания или промаха',
  }),
  inf('repulsion-shield', 'Отталкивающий щит', 'Repulsion Shield', {
    lvl: 6,
    // щит (настройка): +1 к КД; 4 заряда; по вам попали рукопашной — реакцией заряд: оттолкнуть нападавшего до 15 футов; на рассвете 1к4
    res: [{ id: 'repulsion-shield-charges', n: 'Заряды отталкивающего щита', max: 4, on: 'dawn', roll: '1d4' }],
    acts: [
      infuse('repulsion-shield', 'Отталкивающий щит', [{ k: 'ac', v: 1, if: 'shield' }], 'щит, с настройкой', { on: SHIELD }),
      { id: 'repulsion-shield-push', n: 'Отталкивание', cost: 'reaction', when: 'hit-melee', if: ON('repulsion-shield'), pay: [{ res: 'repulsion-shield-charges' }], note: 'нападавший отлетает от вас до 15 футов' },
    ],
  }),
  inf('resistant-armor', 'Устойчивый доспех', 'Resistant Armor', {
    lvl: 6,
    // доспех (настройка): сопротивление одному виду урона, выбранному при вливании
    choose: [{ id: 'resistant-armor-type', n: 'Вид урона доспеха', from: { dmg: RESIST }, count: 1, swap: 'long' }],
    acts: [infuse('resistant-armor', 'Устойчивый доспех', [{ k: 'res.$resistant-armor-type', if: 'armor:any' }], 'доспех, с настройкой', { on: ARMOR })],
  }),
  inf('returning-weapon', 'Возвращающееся оружие', 'Returning Weapon', {
    acts: [infuseWeapon('returning-weapon', 'Возвращающееся оружие', [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'weapon.returns' }], 'простое или воинское оружие со свойством «метательное»', 'thrown')],
    note: 'брошенное, сразу после атаки возвращается в руку',
  }),
  inf('spell-refueling-ring', 'Кольцо восполнения заклинаний', 'Spell-Refueling Ring', {
    lvl: 6,
    acts: [
      infuse('spell-refueling-ring', 'Кольцо восполнения заклинаний', undefined, 'кольцо, с настройкой', { on: RING }),
      { id: 'spell-refueling', n: 'Восполнить ячейку', cost: 'action', if: ON('spell-refueling-ring'), use: { n: 1, on: 'dawn' }, hook: 'refuel-slot', note: 'вернуть одну потраченную ячейку не выше 3 круга' },
    ],
  }),
];

/**
 * «Копия волшебной вещи»: таблицы вещей по уровню изобретателя (2, 6, 10, 14). [id, имя, английское, настройка].
 * Можно выбрать и любую обычную (common) волшебную вещь, кроме зелий и свитков: COMMON ниже.
 * @type {Array<[number, Array<[string, string, string, boolean]>]>}
 */
const REPLICA = [
  [2, [
    ['alchemy-jug', 'Алхимический кувшин', 'Alchemy Jug', false], ['bag-of-holding', 'Сумка хранения', 'Bag of Holding', false],
    ['cap-of-water-breathing', 'Шапка подводного дыхания', 'Cap of Water Breathing', false], ['goggles-of-night', 'Ночные очки', 'Goggles of Night', false],
    ['rope-of-climbing', 'Верёвка лазания', 'Rope of Climbing', false], ['sending-stones', 'Камни послания', 'Sending Stones', false],
    ['wand-of-magic-detection', 'Волшебная палочка обнаружения магии', 'Wand of Magic Detection', false], ['wand-of-secrets', 'Волшебная палочка секретов', 'Wand of Secrets', false],
  ]],
  [6, [
    ['boots-of-elvenkind', 'Эльфийские сапоги', 'Boots of Elvenkind', false], ['cloak-of-elvenkind', 'Эльфийский плащ', 'Cloak of Elvenkind', true],
    ['cloak-of-the-manta-ray', 'Плащ ската', 'Cloak of the Manta Ray', false], ['eyes-of-charming', 'Очаровывающие линзы', 'Eyes of Charming', true],
    ['gloves-of-thievery', 'Воровские перчатки', 'Gloves of Thievery', false], ['lantern-of-revealing', 'Фонарь обнаружения', 'Lantern of Revealing', false],
    ['pipes-of-haunting', 'Свирель призраков', 'Pipes of Haunting', false], ['ring-of-water-walking', 'Кольцо хождения по воде', 'Ring of Water Walking', false],
  ]],
  [10, [
    ['boots-of-striding-and-springing', 'Сапоги ходьбы и прыжков', 'Boots of Striding and Springing', true], ['boots-of-the-winterlands', 'Сапоги зимних земель', 'Boots of the Winterlands', true],
    ['bracers-of-archery', 'Наручи стрельбы', 'Bracers of Archery', true], ['brooch-of-shielding', 'Брошь защиты', 'Brooch of Shielding', true],
    ['cloak-of-protection', 'Плащ защиты', 'Cloak of Protection', true], ['eyes-of-the-eagle', 'Линзы орлиного зрения', 'Eyes of the Eagle', true],
    ['gauntlets-of-ogre-power', 'Перчатки силы огра', 'Gauntlets of Ogre Power', true], ['gloves-of-missile-snaring', 'Перчатки ловли снарядов', 'Gloves of Missile Snaring', true],
    ['gloves-of-swimming-and-climbing', 'Перчатки плавания и лазания', 'Gloves of Swimming and Climbing', true], ['hat-of-disguise', 'Шляпа маскировки', 'Hat of Disguise', true],
    ['headband-of-intellect', 'Обруч интеллекта', 'Headband of Intellect', true], ['helm-of-telepathy', 'Шлем телепатии', 'Helm of Telepathy', true],
    ['medallion-of-thoughts', 'Медальон мыслей', 'Medallion of Thoughts', true], ['necklace-of-adaptation', 'Ожерелье адаптации', 'Necklace of Adaptation', true],
    ['periapt-of-wound-closure', 'Амулет закрытия ран', 'Periapt of Wound Closure', true], ['pipes-of-the-sewers', 'Свирель канализации', 'Pipes of the Sewers', true],
    ['quiver-of-ehlonna', 'Колчан Элонны', 'Quiver of Ehlonna', false], ['ring-of-jumping', 'Кольцо прыжков', 'Ring of Jumping', true],
    ['ring-of-mind-shielding', 'Кольцо защиты разума', 'Ring of Mind Shielding', true], ['slippers-of-spider-climbing', 'Туфли паучьего лазания', 'Slippers of Spider Climbing', true],
    ['ventilating-lungs', 'Вентилирующие лёгкие', 'Ventilating Lungs', true], ['winged-boots', 'Крылатые сапоги', 'Winged Boots', true],
  ]],
  [14, [
    ['amulet-of-health', 'Амулет здоровья', 'Amulet of Health', true], ['arcane-propulsion-arm', 'Магический протез руки', 'Arcane Propulsion Arm', true],
    ['belt-of-hill-giant-strength', 'Пояс силы холмового великана', 'Belt of Hill Giant Strength', true], ['boots-of-levitation', 'Сапоги левитации', 'Boots of Levitation', true],
    ['boots-of-speed', 'Сапоги скорости', 'Boots of Speed', true], ['bracers-of-defense', 'Наручи защиты', 'Bracers of Defense', true],
    ['cloak-of-the-bat', 'Плащ летучей мыши', 'Cloak of the Bat', true], ['dimensional-shackles', 'Межпространственные кандалы', 'Dimensional Shackles', false],
    ['gem-of-seeing', 'Самоцвет зрения', 'Gem of Seeing', true], ['horn-of-blasting', 'Рог взрыва', 'Horn of Blasting', false],
    ['ring-of-free-action', 'Кольцо свободы действий', 'Ring of Free Action', true], ['ring-of-protection', 'Кольцо защиты', 'Ring of Protection', true],
    ['ring-of-the-ram', 'Кольцо тарана', 'Ring of the Ram', true],
  ]],
];

/** Копия сапог или шлема может стать частью мистического доспеха (Бронник, «Модификации доспеха»); без этого она сама по себе. */
const PART = /** @type {Record<string, any>} */ (Object.fromEntries([
  ...['boots-of-elvenkind', 'boots-of-striding-and-springing', 'boots-of-the-winterlands', 'winged-boots', 'boots-of-levitation', 'boots-of-speed', 'boots-of-false-tracks'].map((id) => [id, { n: 'сапоги', part: 'boots', free: true }]),
  ...['helm-of-telepathy', 'dread-helm'].map((id) => [id, { n: 'шлем', part: 'helm', free: true }]),
]));

/**
 * Действие «создать копию»: вещь сама ложится в «Предметы» (eff.gives) и исчезает вместе с вливанием. @param {string} id @param {string} n @param {boolean} att
 */
const replica = (id, n, att) => ({
  ...noSelf(infuse(`replicate-${id}`, n, undefined, att ? 'по описанию вещи, с настройкой' : 'по описанию вещи', { gives: id, ...(PART[id] ? { on: PART[id] } : {}) })),
  note: `вещь появится в «Предметах»: ${att ? 'вы сразу на неё настроены, если есть свободное место; ' : ''}наденьте или возьмите её на «Экипировке»; исчезает вместе с вливанием`,
});

/** Вливание «Копия волшебной вещи» — вариант на каждую вещь таблиц. */
const replicas = REPLICA.flatMap(([lvl, list]) => list.map(([id, n, en, att]) => inf(`replicate-${id}`, `Копия: ${n}`, `Replicate Magic Item: ${en}`, {
  ...(lvl > 2 ? { lvl } : {}),
  acts: [replica(id, n, att)],
  note: `вещь «${n}» (${en}) — появляется в «Предметах», её свойства в карточке вещи${att ? '; нужна настройка' : ''}${['ventilating-lungs', 'arcane-propulsion-arm'].includes(id) ? '; описание — «Эберрон: Восстание после Последней войны», глава 5' : ''}`,
})));

/**
 * «Копия волшебной вещи»: любая обычная волшебная вещь, кроме зелий и свитков. Их больше сотни, поэтому это не вариант на
 * каждую, а одно вливание с вопросом «какая?». Вливание учат и второй раз ради другой вещи: для этого вторая запись.
 * @param {string} id @param {string} n @param {any} [more]
 */
const anyCommon = (id, n, more = {}) => inf(id, n, 'Replicate Magic Item: common', {
  ...more,
  choose: [{
    id: `${id}-item`, n: 'Обычная волшебная вещь',
    from: {
      opts: items.filter((x) => x.magic?.rarity === 'common' && !['potion', 'scroll'].includes(x.cat)).sort((a, b) => a.n.localeCompare(b.n, 'ru'))
        .map((x) => ({ id: `${id}-${x.id}`, n: x.n, ...(x.book ? { book: x.book } : {}), acts: [{ ...replica(`${x.id}`, x.n, !!x.magic.attune), id: `infuse-${id}-${x.id}` }] })),
    },
  }],
  note: 'обычная волшебная вещь на выбор, кроме зелий и свитков: появляется в «Предметах», её свойства в карточке вещи',
});
const common = [anyCommon('replicate-common', 'Копия: обычная волшебная вещь'), anyCommon('replicate-common-2', 'Копия: ещё одна обычная вещь')];

/** Все вливания: 16 из «Котла Таши» (15 своих + «Копия волшебной вещи» вариантами по вещам). @type {any[]} */
export const infusions = [...base, ...common, ...replicas];
