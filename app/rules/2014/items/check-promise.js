// Обещания вещей (команда «Обещания», части Б6–Б8; разбор 2027-01-01): карточка обещает, а лист не делал.
//
// Слой ложится последним, поверх всех прежних (index.js). Здесь два рода поправок:
//   1) eff.off — что с эффектом вещи, когда её сняли, выпустили из рук или разорвали настройку (ядро: engine/core/item-off.js).
//      По умолчанию эффект кончается; список ниже называет тех, кто живёт сам ('stay') или молчит до возвращения вещи ('idle');
//   2) вещи, у которых дело было записано словами: урон самому герою (hurts), «выпало 20» (face), «кончает другое» (ends).
// plus у поправки кнопки дописывает к её эффекту (eff), а не заменяет его; изменения листа (mods) добавляются к прежним.
// Поля записи — в начале check-dmg.js, помощники — check-kit.js.

import { ONE, ONCE, layer } from './check-kit.js';

const { BOOK, put, act, add, fix } = layer('z');

/** Поправки вещей, найденные командой «Обещания». */
export const PROMISE = BOOK;

// ——— 1. Сняли вещь: что с её эффектом (ОЩ-127) ———
// Живёт сам: волшебство уже случилось, и сама вещь ему больше не нужна (карта вытянута, рог протрубил, книга прочитана,
// посох воткнут в землю, яд нанесён). Хвост id кнопки после имени вещи.
/** @type {Record<string, string>} */
const STAY = {
  'plus-1-all-purpose-tool': 'k1', 'plus-2-all-purpose-tool': 'k1', 'plus-3-all-purpose-tool': 'k1',
  'accounting-and-valuation-of-all-things': 'v2', 'amulet-of-the-planes': 'b1', 'baba-yagas-mortar-and-pestle': 'k2',
  blackrazor: 'k1', 'blade-of-the-medusa': 'k2', 'book-of-vile-darkness-variant': 'v1 v2', 'clockwork-amulet': 'l1', 'dagger-of-venom': 'k1',
  'silken-spite-dormant': 'k1', 'silken-spite-awakened': 'k1', 'silken-spite-exalted': 'k1',
  'deck-of-dimensions': 'k1', 'deck-of-many-more-things': 'k1', 'deck-of-many-things': 'k2', 'deck-of-several-things': 'k2', 'deck-of-wild-cards': 'b1',
  'deck-of-wonder': 'k1 k2 k3 k4 k5', 'dodecahedron-of-doom': 'l1', 'elemental-essence-shard-earth': 'b2', 'eldritch-staff': 'p4', 'far-gear': 'k1', 'fools-blade': 'a1',
  'ghost-step-tattoo': 'p1', 'gloves-of-soul-catching': 'v1', 'gauntlets-of-rage': 'l1', 'war-horn-of-valor': 'a1 a2', 'ruins-wake-exalted': 'k2',
  'throne-card': 'a1', 'staff-of-fate': 'p1', 'rod-of-alertness': 'aura', 'javelin-of-lightning': 'l1', 'libram-of-souls-and-flesh': 'p2', 'rotor-of-return': 'k1',
  'lubas-tarokka-of-souls': 'k2', 'medal-of-the-horizonback': 'm1', 'reapers-scream': 'k1', 'sapphire-buckler': 'k1', 'spindle-of-fate': 'p1 k1',
  'staff-of-the-adder': 'k1', 'staff-of-swarming-insects': 'p1', 'staff-of-thunder-and-lightning': 'k4', 'staff-of-ruling': 'v1', 'sword-of-the-planes': 'k1',
  'wand-of-wonder': 'p1', 'wand-of-binding': 'p1', whelm: 'k2', 'leather-golem-armor': 'k2', 'platinum-scarf': 'k1 k2', 'warriors-passkey': 'k1',
  'kagonesti-forest-shroud': 'm1', 'rogues-mantle': 'a1', 'ring-of-shooting-stars': 'p1', 'ring-of-puzzlers-wit': 'p1', 'antimagic-armor': 'a1', 'mizzium-apparatus': 'l1',
  'voidwalker-armor': 'k1', wave: 'k3 k4 k5 k6 k7',
};
// Настройка самой вещи: выбрана один раз и держится, сколько вещь у героя; сняли — молчит, надели снова — работает дальше.
/** @type {Record<string, string>} */
const IDLE = {
  'ring-of-air-elemental-command': 'k1', 'ring-of-earth-elemental-command': 'k1', 'ring-of-fire-elemental-command': 'k1', 'ring-of-water-elemental-command': 'k1',
  'helm-of-the-gods': 'k1', 'ioun-stone-language-knowledge': 'k1', 'living-gloves': 'l1', 'obviators-lenses': 'b1', moonblade: 'k1 k2 k3 k4 k5',
  'stirring-dragons-wrath-weapon': 'k1', 'wakened-dragons-wrath-weapon': 'k1', 'ascendant-dragons-wrath-weapon': 'k1', 'dragon-wing-bow': 'l1', 'gamblers-blade': 'k1',
  'wyrmreaver-gauntlets': 'k1', 'pariahs-shield': 'k1', 'rod-of-lordly-might': 'b1', 'dekella-bident-of-thassa': 'k1', 'lords-ensemble': 'l1',
};
put('starshot-crossbow', { act: { 'starshot-rogue': { plus: { off: 'stay' } } } });
for (const [off, list] of /** @type {[string, Record<string, string>][]} */ ([['stay', STAY], ['idle', IDLE]])) {
  for (const [id, acts] of Object.entries(list)) for (const a of acts.split(' ')) fix(id, a, { plus: { off } });
}

// ——— 2. Вещь ранит или лечит самого героя: хиты меняются сами (ОЩ-130) ———
for (const k of ['clay', 'flesh', 'iron', 'stone']) fix(`manual-of-${k}-golems`, 'k1', {
  dmg: undefined, hurts: { d: '6d6', t: 'psy' }, tgt: { self: 'only' },
  note: 'читать может только заклинатель с двумя ячейками 5 круга или выше. Вы не такой: получаете 6к6 психического урона, хиты уменьшатся сами',
});
fix('blackrazor', 'k2', {
  roll: undefined, hurts: { d: '1d10', t: 'necro' },
  note: 'попали этим мечом по нежити: вместо урона цель восстанавливает 1к10 хитов, а вы получаете столько же некротического урона, хиты уменьшатся сами',
});
// лечит только провал цели: сколько урона вышло, известно после её спасброска, поэтому хиты забирает своя кнопка
fix('rod-of-lordly-might', 'b2', {
  eff: { id: 'rod-of-lordly-might-life', dur: '1 round', end: 'used-up', off: 'stay', acts: [{
    id: 'rod-of-lordly-might-heal', n: 'Жезл: забрать хиты', cost: 'free', use: { n: 1, on: 'never' }, drain: 'last-half',
    note: 'цель провалила спасбросок: вы восстанавливаете половину выпавших 4к6',
  }] },
  note: 'вы попали жезлом в рукопашной: цель делает спасбросок Телосложения Сл 17, при провале ещё 4к6 некротического урона, а вы восстанавливаете половину этого урона кнопкой «Жезл: забрать хиты»',
});

// «Зелье яда»: урон получает выпивший всегда, спасбросок решает только, отравлен ли он (DMG, с. 188; ОЩ-129)
const SIP = 'выглядит как целебное зелье. Вы получаете 3к6 урона ядом, хиты уменьшатся сами';
/** Яд в начале хода. @param {number} n */
const sip = (n) => ({ id: `potion-of-poison-t${n}`, n: `Яд: ${n}к6 в начале хода`, cost: 'free', hurts: { d: `${n}d6`, t: 'poi' } });
put('potion-of-poison', { act: { 'potion-of-poison-use': {
  n: 'Выпить: спасбросок провален', dmg: undefined, save: undefined, hurts: { d: '3d6', t: 'poi' }, tgt: { self: 'only' },
  note: `${SIP}. Сначала бросьте спасбросок Телосложения Сл 13: он решает, отравлены ли вы. Провал — отравлены, и яд ранит в начале каждого вашего хода`,
  eff: { dur: 'disp', cond: ['poisoned'], acts: [
    { ...sip(3), note: 'пока ни один спасбросок не удался. В конце хода — спасбросок Телосложения Сл 13: успех, и дальше на 1к6 меньше' },
    { ...sip(2), note: 'после первого успешного спасброска' },
    { ...sip(1), note: 'после второго успешного спасброска; третий успех — яд кончился, закончите эффект' },
  ] },
} }, acts: [
  act('potion-of-poison', 'Выпить: спасбросок удался', 'action', `${SIP}. Спасбросок Телосложения Сл 13 удался: вы не отравлены, и на этом всё`, { pay: ONE, hurts: { d: '3d6', t: 'poi' }, tgt: { self: 'only' } }),
] });

// ——— 3. «Выпало 20»: именно на кубике, широкий крит не помогает (ОЩ-131); Зловещий Коготь — 19 и 20 (ОЩ-149) ———
for (const [id, a] of /** @type {[string, string][]} */ ([
  ['blade-of-avernus', 'v1'], ['dyrrns-tentacle-whip', 'k1'], ['fane-eater', 'crit'], ['hammer-of-thunderbolts', 'k1'], ['mace-of-smiting', 'k1'], ['mace-of-smiting', 'k2'],
  ['orcsplitter', 'v1'], ['reapers-scream', 'k1'], ['snicker-snack', 'v1'], ['tearulai', 'v1'], ['slumbering-dragons-wrath-weapon', 'l1'], ['stirring-dragons-wrath-weapon', 'l1'],
  ['wakened-dragons-wrath-weapon', 'l1'], ['ascendant-dragons-wrath-weapon', 'l1'], ['blade-of-the-medusa', 'k1'], ['polymorph-blade', 'k1'], ['sword-of-life-stealing', 'l1'],
  ['sword-of-sharpness', 'l1'], ['vicious-weapon', 'l1'], ['vicious-plus-1-weapon', 'k1'], ['vorpal-sword', 'k1'], ['vorpal-sword', 'k2'],
])) fix(id, a, { face: 20 });
fix('baleful-talon', 'k1', { face: 19 });

// подсказка к броску — только к своим навыкам: кубик и навык ядро знает (ОЩ-149)
for (const [id, a, kinds] of /** @type {[string, string, string[]][]} */ ([
  ['lorehold-primer', 'p1', ['history', 'religion']], ['prismari-primer', 'p1', ['acrobatics', 'performance']], ['quandrix-primer', 'p1', ['arcana', 'nature']],
  ['silverquill-primer', 'p1', ['intimidation', 'persuasion']], ['witherbloom-primer', 'p1', ['nature', 'survival']], ['uncommon-glamerweave', 'b2', ['performance', 'persuasion']],
])) fix(id, a, { kinds });

// вид урона выбран один раз, когда узнали, чей выдох в оружии (ОЩ-150)
for (const k of ['stirring', 'wakened', 'ascendant']) fix(`${k}-dragons-wrath-weapon`, 'l1', { typeBy: `${k}-dragons-wrath-weapon-k1` });
for (const k of ['wakened', 'ascendant']) fix(`${k}-dragons-wrath-weapon`, 'k2', { typeBy: `${k}-dragons-wrath-weapon-k1` });

// ——— 4. Кнопка «закончить» кончает сама (ОЩ-132) ———
fix('ring-of-invisibility', 'b2', { ends: 'ring-of-invisibility-b1', note: 'вы снова видимы: невидимость кончится сама' });
fix('staff-of-the-python', 'k2', { ends: 'staff-of-the-python-k1', note: 'скажите слово: удав снова посох, на его месте, а потерянные хиты возвращаются. Удав уйдёт из «Призванных» сам' });
fix('cube-of-force', 'k6', { ends: [1, 2, 3, 4, 5].map((n) => `cube-of-force-k${n}`), note: 'барьер исчезает, заряды не тратятся' });
fix('wave', 'k8', { ends: [3, 4, 5, 6, 7].map((n) => `wave-k${n}`), note: 'барьер исчезает, заряды не тратятся' });

// ——— 5. Осколки чародея: только после заклинания с метамагией (ОЩ-148) ———
for (const id of ['elemental-essence-shard-air', 'elemental-essence-shard-earth', 'elemental-essence-shard-fire', 'elemental-essence-shard-water',
  'outer-essence-shard-chaotic', 'outer-essence-shard-evil', 'outer-essence-shard-good', 'outer-essence-shard-lawful', 'far-realm-shard', 'feywild-shard', 'shadowfell-shard',
]) fix(id, 'b2', { afterAct: 'meta' });

// ——— 6. По одной ———
// погиб, а не упал: при 0 хитов кольцо не сгорает зря (ОЩ-147)
fix('ring-of-temporal-salvation', 'l1', { when: 'dead', unexh: 1, note: 'вы умерли: исчезаете и появляетесь в 5 футах живым, хиты 3к6 + Телосложение, истощение на ступень меньше. Кольцо рассыпается' });
// «когда хитов меньше половины», а не «половина и меньше» (ОЩ-146)
put('grovelthrash-exalted', { drop: ['dmg.dice.weapon'], mods: [{ k: 'dmg.dice.weapon', v: '2d6', t: 'blunt', if: 'hp:under' }] });
// −1к4 к урону оружия, как у заклинания «Увеличение/уменьшение» (ОЩ-135)
fix('potion-of-diminution', 'use', { plus: { mods: [{ k: 'dmg.dice.weapon', v: '-1d4' }] }, note: 'вы уменьшились вдвое: −1к4 к урону своим оружием, но не меньше 1; без концентрации, длится 1к4 часа' });
// временные хиты даны на срок зелья или руны: кончился срок — ушли и они (ОЩ-138)
fix('potion-of-heroism', 'use', { plus: { temp: true } });
fix('glowrune-pigment', 'l2', { plus: { temp: true }, note: '10 минут нарисовать: на 8 часов 10 временных хитов и преимущество на спасброски от смерти' });
// последний заряд: вещи больше нет (ОЩ-165)
const DUST = [{ on: [1, 20], gone: true }];
for (const [id, max] of /** @type {[string, number][]} */ ([['scarab-of-protection', 12], ['ioun-stone-absorption', 20], ['ioun-stone-greater-absorption', 50]])) put(id, { magic: { charges: { max, last: DUST } } });
// Интеллект, Мудрость и Харизма остаются свои, как у «Смены формы» (ОЩ-166)
fix('cloak-of-the-bat', 'cast-polymorph', { formKind: 'shapes' });
// 50 кругов за всё время, а не разом (ОЩ-167)
put('rod-of-absorption', { magic: { charges: { max: 50, start: 0, ever: 50 } } });
fix('rod-of-absorption', 'b1', { note: 'заклинание целится только в вас и без области: оно отменено, а его круги копятся в жезле. За всё время жезл поглощает 50 кругов, потом больше не может: лист считает сам. В найденном жезле уже 1к10 кругов: добавьте их у зарядов' });

// топор владык дварфов внутри ещё и меч остроты (ОЩ-139)
add('axe-of-the-dwarvish-lords', 'Отсечь', 'free', 'выпало 20 на атаке по существу: ещё 14 рубящего урона; бросьте ещё к20 — на 20 вы отсекаете конечность. По предмету кости урона оружия всегда наибольшие', {
  when: 'crit', face: 20, if: 'with:axe-of-the-dwarvish-lords', dmg: [{ d: '14', t: 'slash' }], roll: '1d20',
  table: [[1, 19, 'конечность цела, только лишний урон'], [20, 20, 'вы отсекли конечность — что это значит, решает мастер']],
});
// лунный клинок: четыре руны таблицы, которых не было, и отказ меча (DMG, с. 217)
const RUNE = 'Если такая руна на вашем клинке есть: какие есть, говорит мастер';
const MOON = 'with:moonblade';
add('moonblade', 'Руна: метательное', 'special', `меч можно метать на 20/60 футов. ${RUNE}. Включите один раз`, { eff: { dur: 'disp', off: 'idle', mods: [{ k: 'weapon.thrown', v: 20, if: MOON }] } });
add('moonblade', 'Руна: защитник', 'free', `при первой атаке в свой ход часть бонуса клинка уходит в КД до начала вашего следующего хода; больше, чем бонус у клинка, не взять. ${RUNE}`, {
  if: 'turn:own', eff: { dur: '1 round', end: 'turn-start', ask: 'Сколько бонуса отдать в КД?', pick: [1, 2, 3].map((n) => ({
    id: `ac-${n}`, n: `+${n} к КД`, mods: [{ k: 'ac', v: n }, { k: 'atk.weapon', v: -n, if: MOON }, { k: 'dmg.weapon', v: -n, if: MOON }],
  })) },
});
add('moonblade', 'Руна: заклинание из клинка', 'action', `клинок хранит заклинания, как кольцо хранения: всего до 5 кругов, круг ячейки, Сл и атака того, кто вложил. Вложить: наложить заклинание, касаясь клинка. ${RUNE}`, { store: { max: 5, time: true } });
add('moonblade', 'Руна: головоруб', 'free', `на к20 выпало 20: голова отрублена, и без неё существо умирает. Иммунные к рубящему урону, безголовые, слишком большие и с легендарными действиями вместо этого получают 6к8. ${RUNE}`, {
  when: 'crit', face: 20, if: MOON, dmg: [{ d: '6d8', t: 'slash' }],
});
add('moonblade', 'Клинок отверг вас', 'special', 'меч не принял вас: сутки помеха на проверки характеристик, атаки и спасброски', {
  eff: { dur: '24 h', off: 'stay', mods: [{ k: 'dis.check' }, { k: 'dis.attack' }, { k: 'dis.save' }] },
});

// топор берсерка: помеха другому оружию, только когда враг рядом (ОЩ-137)
put('berserker-axe', { curse: { mods: [{ k: 'hp.max', v: 'lvl' }, { k: 'dis.attack', if: '!with:berserker-axe & atk:weapon & near:60' }] } });

// цена настройки палочки: за настройку платят сразу (ОЩ-145)
add('wand-of-orcus', 'Цена настройки', 'special', 'вы настроились впервые и удачно бросили спасбросок Телосложения Сл 17: 10к6 некротического урона, хиты уменьшатся сами. Провал — смерть', {
  use: ONCE, hurts: { d: '10d6', t: 'necro' }, tgt: { self: 'only' },
});

// минута зрения видна в «Действует сейчас» (ОЩ-140)
fix('ring-of-x-ray-vision', 'b1', { eff: { dur: '1 min' } });
