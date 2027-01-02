// Поправки данных вещей после сверки текстов с английской книгой (тред «Вернуть условия в тексты вещей», 2026-12-18).
// Надстройка поверх magic.js и всех остальных слоёв (magic.js собирает build.py, руками его не правим).
//
// FIX[id] = {drop?, mods?, cost?}:
//   drop — ключи изменений листа, которые у вещи были неверными (убираются все с таким ключом);
//   mods — верные изменения вместо них;
//   cost — цена хода кнопок вещи по id кнопки, где книга говорит иначе, чем записано.
//
// Время накладывания заклинаний из вещей не трогаем, если книга прямо не называет действие вещи
// (по правилам 2014 заклинание из вещи идёт со своим временем накладывания, пока вещь не скажет иначе).

/**
 * @typedef {{drop?: string[], mods?: any[], cost?: Record<string, string>, act?: Record<string, any>, acts?: any[],
 *   when?: string, weapon?: any, by?: any}} Fix
 * act — поля, которые надо дописать кнопке (по id): условие if, noConc, spellDur;
 * acts — новые кнопки; when — когда вещь работает; weapon — числа оружия (вещь бьёт как булава или посох);
 * by — кто может настроиться (magic.by целиком).
 */

/** @type {Record<string, Fix>} */
export const FIX = {
  // «+1 к КД и спасброскам»; +4 только к спасброскам и проверкам, чтобы не выронить вещь из руки (это в тексте).
  'netherese-ring-of-protection': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1 }] },
  // +1 доспехом он становится, только когда весь руидий уничтожен (решает мастер); до того — сопротивление, дыхание под водой и плавание.
  'ruidium-armor': { drop: ['ac'], mods: [{ k: 'speed.swim', v: 'speed.walk' }] },
  // +1 к спасброскам только против заклинаний и других магических эффектов.
  'leather-golem-armor': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1, if: 'vs:spell|magic' }] },
  // Заклинания бонусным действием; владение Запугиванием и Убеждением.
  'weapon-of-thrones-command': {
    mods: [{ k: 'skill.prof.intimidation' }, { k: 'skill.prof.persuasion' }],
    cost: Object.fromEntries(['command', 'zone-of-truth', 'banishment', 'compulsion', 'dominate-person'].map((s) => [`weapon-of-thrones-command-cast-${s}`, 'bonus'])),
  },
  // Прыжок и Левитация на себя бонусным действием.
  'armor-of-weightlessness': { cost: { 'armor-of-weightlessness-cast-jump': 'bonus', 'armor-of-weightlessness-cast-levitate': 'bonus' } },
  // Элементаль призывается действием (слово команды), а не за минуту, как само заклинание.
  'bowl-of-commanding-water-elementals': { cost: { 'bowl-of-commanding-water-elementals-cast-conjure-elemental': 'action' } },
  'brazier-of-commanding-fire-elementals': { cost: { 'brazier-of-commanding-fire-elementals-cast-conjure-elemental': 'action' } },
  'censer-of-controlling-air-elementals': { cost: { 'censer-of-controlling-air-elementals-cast-conjure-elemental': 'action' } },
  'stone-of-controlling-earth-elementals': { cost: { 'stone-of-controlling-earth-elementals-cast-conjure-elemental': 'action' } },
};

// ——— Сверка «что к чему применимо» (тред «Сверить волшебные предметы с условиями правил», 2026-12-19) ———
// Каждая строка сверена с английским текстом вещи (5etools, копия 2026-12-06). Проверка: tests/rules/items-fits.test.js.

/** Лишняя кость урона этим оружием; target — кому (вопрос в лотке, ядро цель не знает). @param {string} id @param {string} d @param {string} t @param {string} [target] */
const extra = (id, d, t, target) => ({ k: 'dmg.dice.weapon', v: d, t, ...(target ? { if: `with:${id} & target:${target}` } : {}) });
/** Прибавка к заклинаниям любого класса (книга не ограничивает классом). @param {number} v */
const spellAll = (v) => [{ k: 'spell.atk', v }, { k: 'spell.dc', v }];
/** Реакция на урон только этого вида (татуировки поглощения, сферы защиты). @param {string} id @param {string} t */
const typeOnly = (id, t) => ({ [id]: { if: `type:${t}` } });
/** Перенос бонуса защитника в КД: +n к КД, −n к атаке и урону этим мечом до начала следующего хода. @param {number} n */
const defender = (n) => ({
  id: `defender-ac${n}`, n: `Защитник: +${n} к КД`, cost: 'free', if: 'turn:own',
  eff: { id: `defender-ac${n}`, dur: '1 round', end: 'turn-start', mods: [{ k: 'ac', v: n }, { k: 'atk.weapon', v: -n, if: 'with:defender' }, { k: 'dmg.weapon', v: -n, if: 'with:defender' }] },
  note: `при первой атаке в свой ход: ${n} из бонуса +3 уходит в КД до начала вашего следующего хода`,
});
const ABSORB = { acid: 'acid', cold: 'cold', fire: 'fire', force: 'force', lightning: 'elec', necrotic: 'necro', poison: 'poi', psychic: 'psy', radiant: 'rad', thunder: 'snd' };
const ORBS = { 'fernian-basalt': 'fire', 'irian-quartz': 'rad', 'kythrian-skarn': 'acid|poi', 'lamannian-flint': 'elec|snd', 'mabaran-obsidian': 'necro', 'risian-shale': 'cold', 'shavarran-chert': 'force', 'xorian-marble': 'psy' };

/** @type {Record<string, Fix>} */
const APPLIES = {
  // — спасброски одной характеристики, а не все —
  chronolometer: { drop: ['save.all'], mods: [{ k: 'save.int', v: 1 }] },
  'dimensional-loop': { drop: ['save.all'], mods: [{ k: 'save.str', v: 1 }, { k: 'sense.darkvision.or', v: 30 }, { k: 'sense.darkvision.else', v: 30 }] },
  'far-gear': { drop: ['save.all'], mods: [{ k: 'save.cha', v: 1 }], act: { 'far-gear-cast-conjure-celestial': { noConc: true } } },
  'rotor-of-return': { drop: ['save.all'], mods: [{ k: 'save.con', v: 1 }] },
  'timepiece-of-travel': { drop: ['save.all'], mods: [{ k: 'save.dex', v: 1 }] },
  'wheel-of-stars': { drop: ['save.all'], mods: [{ k: 'save.wis', v: 1 }] },
  'ioun-stone-self-preservation': { drop: ['save.all'], mods: [{ k: 'save.int', v: 1 }] },
  // камень жизненной силы: +1 только к спасброскам от смерти
  'ioun-stone-of-vitality': { drop: ['save.all'], mods: [{ k: 'save.death', v: 1 }] },
  // +1 к проверкам характеристик и спасброскам
  'harkons-bite': { mods: [{ k: 'check.all', v: 1 }] },
  // жезл бдительности: +1 к КД и спасброскам только в свете воткнутого жезла (действием, 10 минут), не всегда
  'rod-of-alertness': {
    drop: ['save.all'],
    acts: [{ id: 'rod-of-alertness-aura', n: 'Защитная аура', cost: 'action', use: { n: 1, on: 'dawn' }, eff: { id: 'rod-of-alertness-aura', dur: '10 min', mods: [{ k: 'ac', v: 1 }, { k: 'save.all', v: 1 }] }, note: 'жезл воткнут в землю: в ярком свете 60 футов вы и союзники +1 к КД и спасброскам и чувствуете невидимых врагов; кончается, если жезл выдернут' }],
  },
  // — прибавка к заклинаниям всех классов героя: книга не ограничивает классом —
  'plus-1-amulet-of-the-devout': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(1) },
  'plus-2-amulet-of-the-devout': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(2) },
  'plus-3-amulet-of-the-devout': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(3) },
  'plus-1-fate-dealers-deck': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(1) },
  'plus-2-fate-dealers-deck': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(2) },
  'plus-3-fate-dealers-deck': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(3) },
  'robe-of-the-archmagi': { drop: ['spell.atk', 'spell.dc'], mods: spellAll(2) },
  blackstaff: { drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2 }] },
  'staff-of-power': { drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2 }] },
  'staff-of-the-magi': { drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2 }] },
  'staff-of-the-woodlands': { drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2 }] },
  'amulet-of-the-inferno': { mods: spellAll(3) },
  // маска шута: заклинания, у которых заклинательная характеристика Харизма (и паладин)
  'jesters-mask': { drop: ['spell.atk', 'spell.dc'], mods: [{ k: 'spell.atk', v: 3, if: 'cls:bard|paladin|sorcerer|warlock' }, { k: 'spell.dc', v: 3, if: 'cls:bard|paladin|sorcerer|warlock' }] },
  // — недостающие свойства —
  'belt-of-dwarvenkind': { drop: ['res.poi', 'adv.save'], mods: [{ k: 'res.poi', if: '!race:dwarf' }, { k: 'adv.save', if: '!race:dwarf & vs:poison' }] },
  'black-dragon-mask': { mods: [{ k: 'ac', v: 'max(0, mod.cha)', if: 'armor:none' }, { k: 'sense.darkvision.or', v: 60 }, { k: 'lang.draconic' }, { k: 'breathe.water' }] },
  'efreeti-chain': { mods: [{ k: 'lang.primordial' }] },
  'ruidium-armor': { mods: [{ k: 'breathe.water' }] },
  'helm-of-underwater-action': { mods: [{ k: 'sense.darkvision', v: 60 }, { k: 'breathe.water' }] },
  'ring-of-red-fury': { mods: [{ k: 'speed.swim', v: 'speed.walk' }] },
  'ruidium-shield': { mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }] },
  'shard-of-xeluan': { when: 'carried', mods: [{ k: 'ab.str', v: 4 }, { k: 'ab.str.cap', v: 22 }] },
  // зуб Дальвер-Нара: +2 к КД — только от вытянутого зуба «Рок Мальпегги», не всегда
  'teeth-of-dahlver-nar': { drop: ['ac'] },
  // кинжал «Истинного льда»: +3 к КД, только когда он во второй руке
  'true-ice-shards-dagger': { drop: ['ac'], mods: [{ k: 'ac', v: 3, if: 'wield:dual' }] },
  // защитник: бонус в КД — выбор в свой ход, а не всегда +1
  defender: { drop: ['ac'], acts: [defender(1), defender(2), defender(3)] },
  // — «пока при вас» (руны великанов): не надевается —
  'claw-of-the-wyrm-rune': { when: 'carried' },
  'ingot-of-the-skold-rune': { when: 'carried' },
  'opal-of-the-ild-rune': { when: 'carried' },
  'orb-of-the-stein-rune': { when: 'carried' },
  'orb-of-the-veil': { when: 'carried' },
  'shard-of-the-ise-rune': { when: 'carried' },
  // — вещь бьёт как оружие (книга: «действует как волшебная булава +3») —
  'rod-of-lordly-might': { weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: [] }, mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }] },
  'wand-of-orcus': { weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: [] }, mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }, { k: 'dmg.dice.weapon', v: '2d12', t: 'necro' }] },
  'witchlight-vane': { when: 'held', weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: [] }, mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }, { k: 'dmg.dice.weapon', v: '1d8', t: 'rad' }] },
  'rod-of-seven-parts': { weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: ['versatile'], vers: '1d8' }, mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }] },
  // огнестрельное оружие (BGG): мушкет и пистоль, а не «любое оружие»
  'lucent-destroyer': { weapon: { cat: 'martial', range: 'ranged', d: '1d12', t: 'pierce', props: ['ammunition', 'two-handed'], rng: [40, 120] } },
  thunderbuss: { weapon: { cat: 'martial', range: 'ranged', d: '1d10', t: 'pierce', props: ['ammunition'], rng: [30, 90] } },
  // — лишние кости урона оружием (было: не считались вовсе) —
  'akmon-hammer-of-purphoros': { mods: [extra('akmon-hammer-of-purphoros', '3d10', 'fire')] },
  'dekella-bident-of-thassa': { mods: [extra('dekella-bident-of-thassa', '2d10', 'cold')] },
  'dragontooth-dagger': { mods: [extra('dragontooth-dagger', '1d6', 'acid')] },
  drown: { mods: [extra('drown', '1d8', 'cold')] },
  'dyrrns-tentacle-whip': { mods: [extra('dyrrns-tentacle-whip', '1d6', 'psy')] },
  'fate-cutter-shears': { mods: [extra('fate-cutter-shears', '1d6', 'force')] },
  ironfang: { mods: [extra('ironfang', '1d8', 'snd')] },
  'khrusor-spear-of-heliod': { mods: [extra('khrusor-spear-of-heliod', '2d8', 'rad')] },
  'lash-of-immolation': { mods: [extra('lash-of-immolation', '1d6', 'fire')] },
  'mastix-whip-of-erebos': { mods: [extra('mastix-whip-of-erebos', '2d8', 'necro')] },
  'ruins-wake-dormant': { mods: [extra('ruins-wake-dormant', '1d8', 'pierce')] },
  'ruins-wake-awakened': { mods: [extra('ruins-wake-awakened', '1d8', 'pierce')] },
  'ruins-wake-exalted': { mods: [extra('ruins-wake-exalted', '1d8', 'pierce')] },
  'sun-staff': { mods: [extra('sun-staff', '1d8', 'fire')] },
  tinderstrike: { mods: [extra('tinderstrike', '2d6', 'fire')] },
  windvane: { mods: [extra('windvane', '1d6', 'elec')] },
  'crystal-blade': { mods: [extra('crystal-blade', '1d8', 'rad')] },
  'frost-brand': { mods: [extra('frost-brand', '1d6', 'cold')] },
  'glimmering-moonbow': { mods: [extra('glimmering-moonbow', '1d6', 'rad'), { k: 'ammo.none', if: 'with:glimmering-moonbow' }] },
  'ruidium-weapon': { mods: [extra('ruidium-weapon', '2d6', 'psy')] },
  'stygian-spear': { mods: [extra('stygian-spear', '2d6', 'poi')] },
  // Хазиравн настроенный: +2 и 2к6 некротической энергией
  hazirawn: { drop: ['atk.weapon', 'dmg.weapon'], mods: [{ k: 'atk.weapon', v: 2 }, { k: 'dmg.weapon', v: 2 }, extra('hazirawn', '2d6', 'necro')] },
  // по виду цели (вопрос в лотке: «цель — нежить?»)
  azuredge: { mods: [extra('azuredge', '2d6', 'rad', 'fiend|undead')] },
  bloodaxe: { mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'necro', if: 'with:bloodaxe & !target:construct|undead' }] },
  duskcrusher: { mods: [extra('duskcrusher', '1d8', 'rad', 'undead')] },
  'flayer-slayer': { mods: [extra('flayer-slayer', '1d12', 'slash', 'aberration')] },
  nepenthe: { mods: [extra('nepenthe', '2d10', 'rad', 'fiend|undead')] },
  'holy-avenger': { mods: [extra('holy-avenger', '2d10', 'rad', 'fiend|undead')] },
  'sun-blade': { mods: [extra('sun-blade', '1d8', 'rad', 'undead')] },
  ruinblade: { mods: [extra('ruinblade', '1d8', 'force', 'undead')] },
  'sword-of-kas': { mods: [extra('sword-of-kas', '2d10', 'slash', 'undead')] },
  waythe: { mods: [extra('waythe', '2d6', 'slash', 'giant')] },
  'woodcutters-axe': { mods: [extra('woodcutters-axe', '2d6', 'slash', 'plant')] },
  dragonlance: { mods: [extra('dragonlance', '3d6', 'force', 'dragon')] },
  'ranseur-of-torture': { mods: [extra('ranseur-of-torture', '1d10', 'necro', 'good')] },
  'scourge-of-shadow': { mods: [extra('scourge-of-shadow', '4d4', 'necro', 'good')] },
  'wrought-iron-tower': { mods: [extra('wrought-iron-tower', '3d6', 'fire', 'good')], act: { 'wrought-iron-tower-cast-searing-smite': { noConc: true, spellDur: '1 min' } } },
  'gurts-greataxe': { mods: [extra('gurts-greataxe', '2d12', 'slash', 'human')] },
  // — кости по нажатию: включить свечение, выбрать, на крите —
  lightbringer: { acts: [{ id: 'lightbringer-glow', n: 'Засиять', cost: 'bonus', eff: { id: 'lightbringer-glow', dur: 'disp', mods: [extra('lightbringer', '1d6', 'rad', 'undead')] }, note: 'булава светится: яркий свет 20 футов и тусклый ещё 20; гаснет по слову снова' }] },
  'mace-of-the-black-crown-dormant': { acts: [{ id: 'mace-of-the-black-crown-dormant-fire', n: 'Зажечь булаву', cost: 'bonus', eff: { id: 'mace-of-the-black-crown-dormant-fire', dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire', if: 'with:mace-of-the-black-crown-dormant' }] }, note: 'горит, пока не скажете слово снова или не выпустите из руки' }] },
  'staff-of-thunder-and-lightning': { acts: [{ id: 'staff-of-thunder-and-lightning-hit', n: 'Молния', cost: 'free', when: 'my-hit', if: 'atk:melee & with:staff-of-thunder-and-lightning', use: { n: 1, on: 'dawn' }, dmg: [{ d: '2d6', t: 'elec' }] }] },
  'grovelthrash-dormant': { acts: [{ id: 'grovelthrash-dormant-hit', n: 'Сокрушить', cost: 'free', when: 'my-hit', if: 'with:grovelthrash-dormant', dmg: [{ d: '2d6', t: 'blunt' }], note: 'вы сами получаете 1к6 психического урона' }] },
  'fane-eater': { by: { cls: ['cleric', 'paladin'], align: ['le', 'ne', 'ce'] }, acts: [{ id: 'fane-eater-crit', n: 'Пожиратель храмов', cost: 'auto', when: 'crit', if: 'with:fane-eater', dmg: [{ d: '2d8', t: 'necro' }], note: 'выпало 20 на атаке этим топором: вы восстанавливаете столько хитов, сколько нанесено некротическим уроном' }] },
  'staff-of-the-ivory-claw': { acts: [{ id: 'staff-of-the-ivory-claw-crit', n: 'Коготь', cost: 'auto', when: 'crit', if: 'atk:spell', dmg: [{ d: '3d6', t: 'rad' }] }] },
  // — кнопки: условие по виду урона и цели —
  ...Object.fromEntries(Object.entries(ABSORB).map(([en, t]) => [`${en}-absorbing-tattoo`, { act: typeOnly(`${en}-absorbing-tattoo-m1`, t) }])),
  ...Object.fromEntries(Object.entries(ORBS).map(([k, t]) => [`orb-of-shielding-${k}`, { act: typeOnly(`orb-of-shielding-${k}-l1`, t) }])),
  'mace-of-disruption': { act: { 'mace-of-disruption-l1': { if: 'with:mace-of-disruption & target:fiend|undead' } } },
  'saints-thighbone': { act: { 'saints-thighbone-l1': { if: 'with:saints-thighbone & target:fiend|undead' } } },
  'sling-of-giant-felling': { act: { 'sling-of-giant-felling-l1': { if: 'with:sling-of-giant-felling & target:giant' } } },
  // — заклинание из вещи без концентрации (книга так и говорит) —
  'balloon-pack': { act: { 'balloon-pack-cast-levitate': { noConc: true, spellDur: '10 min' } } },
  'bigbys-beneficent-bracelet': { act: { 'bigbys-beneficent-bracelet-cast-bigbys-hand': { noConc: true } } },
  'crown-of-the-wrath-bringer': { act: { 'crown-of-the-wrath-bringer-cast-fear': { noConc: true, spellDur: '1 min' } } },
  'shield-of-the-hidden-lord': { act: { 'shield-of-the-hidden-lord-cast-wall-of-fire': { noConc: true, spellDur: '1 min' } } },
  'armor-of-safeguarding': { act: { 'armor-of-safeguarding-cast-beacon-of-hope': { noConc: true, spellDur: '1 min' } } },
  'ring-of-obscuring': { act: { 'ring-of-obscuring-cast-fog-cloud': { noConc: true, spellDur: '1 min' } } },
  'crystal-ball-of-mind-reading': { act: { 'crystal-ball-of-mind-reading-b2': { noConc: true } } },
  'crystal-ball-of-telepathy': { act: { 'crystal-ball-of-telepathy-cast-suggestion': { noConc: true } } },
  // арфа: Умиротворение длится час, концентрация остаётся
  'harp-of-gilded-plenty': { act: { 'harp-of-gilded-plenty-cast-calm-emotions': { spellDur: '1 h' } } },
  // — кто может настроиться (DMG «Настройка»: раса, вид, мировоззрение, предыстория…) —
  orcsplitter: { by: { race: ['dwarf'], cls: ['fighter', 'paladin'], align: ['lg', 'ng', 'cg'] } },
  'petrified-grung-egg': { by: { caster: true } },
  'scissors-of-shadow-snipping': { by: { type: ['fey'], caster: true } },
  moonblade: { by: { race: ['elf', 'half-elf', 'half-elf-mark-detection', 'half-elf-mark-storm'], align: ['ng'] } },
  // кто может настроиться: раса и метка дракона
  'dwarven-thrower': { by: { race: ['dwarf'] } },
  'elven-thrower': { by: { race: ['elf'] } },
  whelm: { by: { race: ['dwarf'] }, mods: [{ k: 'dmg.dice.weapon', v: '1d8', t: 'blunt', if: 'with:whelm & atk:ranged' }, { k: 'dmg.dice.weapon', v: '1d8', t: 'blunt', if: 'with:whelm & atk:ranged & target:giant' }] },
  docent: { by: { race: ['warforged'] } },
  'wand-sheath': { by: { race: ['warforged'] } },
  armblade: { by: { race: ['warforged'] } },
  'finders-goggles': { by: { race: ['human-mark-finding', 'half-orc-mark-finding'] } },
  keycharm: { by: { race: ['dwarf-mark-of-warding'] } },
  'scribes-pen': { by: { race: ['gnome-mark-of-scribing'] } },
  // вид существа и размер
  'blade-of-broken-mirrors-dormant': { by: { type: ['humanoid'] } },
  'blade-of-broken-mirrors-awakened': { by: { type: ['humanoid'] } },
  'blade-of-broken-mirrors-exalted': { by: { type: ['humanoid'] } },
  'circlet-of-human-perfection': { by: { type: ['humanoid'] } },
  'maddgoths-helm': { by: { type: ['humanoid'] } },
  'shield-guardian-amulet': { by: { type: ['humanoid'] } },
  'lords-ensemble': { by: { type: ['humanoid'] } },
  'propeller-helm': { by: { type: ['humanoid'], size: ['small'] } },
  // навык, язык, Интеллект
  'black-crystal-tablet': { by: { skill: ['arcana'] } },
  'helm-of-devil-command': { by: { lang: ['infernal'] } },
  'psi-crystal': { by: { int: 3 } },
  // мировоззрение
  blackrazor: { by: { align: ['ng', 'n', 'ne', 'cg', 'cn', 'ce'] } },
  'book-of-exalted-deeds': { by: { align: ['lg', 'ng', 'cg'] } },
  dawnbringer: { by: { align: ['lg', 'ng', 'cg', 'ln', 'n', 'cn'] }, mods: [extra('dawnbringer', '1d8', 'rad', 'undead')] },
  heretic: { by: { align: ['ln', 'n', 'cn', 'le', 'ne', 'ce'] } },
  'infernal-tack': { by: { align: ['le', 'ne', 'ce'] } },
  'snicker-snack': { by: { align: ['lg', 'ng', 'cg', 'ln', 'n', 'cn'] } },
  steel: { by: { align: ['lg', 'ng', 'cg'] } },
  'talisman-of-pure-good': { by: { align: ['lg', 'ng', 'cg'] }, drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2, if: 'cls:cleric|paladin' }] },
  'talisman-of-ultimate-evil': { by: { align: ['le', 'ne', 'ce'] }, drop: ['spell.atk'], mods: [{ k: 'spell.atk', v: 2, if: 'cls:cleric|paladin' }] },
  ...Object.fromEntries(Object.entries({ answerer: 'cg', 'back-talker': 'ce', concluder: 'ln', 'last-quip': 'cn', rebutter: 'ng', replier: 'n', retorter: 'lg', scather: 'le', squelcher: 'ne' }).map(([k, a]) => [`sword-of-answering-${k}`, { by: { align: [a] } }])),
  // предыстория: член гильдии (Равника)
  ...Object.fromEntries(Object.entries({ azorius: 'azorius-functionary', boros: 'boros-legionnaire', dimir: 'dimir-operative', golgari: 'golgari-agent', gruul: 'gruul-anarch', izzet: 'izzet-engineer', orzhov: 'orzhov-representative', rakdos: 'rakdos-cultist', selesnya: 'selesnya-initiate', simic: 'simic-scientist' }).map(([g, bg]) => [`${g}-keyrune`, { by: { bg: [bg] } }])),
};

// поправки сверки ложатся поверх прежних (у вещи могут быть обе)
for (const [id, f] of Object.entries(APPLIES)) {
  const old = FIX[id];
  FIX[id] = old ? { ...old, ...f, drop: [...(old.drop || []), ...(f.drop || [])], mods: [...(old.mods || []), ...(f.mods || [])] } : f;
}
