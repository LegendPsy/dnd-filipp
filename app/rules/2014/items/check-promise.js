// Обещания вещей (команда «Обещания», части Б6–Б8; разбор 2027-01-01): карточка обещает, а лист не делал.
//
// Слой ложится последним, поверх всех прежних (index.js). Здесь два рода поправок:
//   1) eff.off — что с эффектом вещи, когда её сняли, выпустили из рук или разорвали настройку (ядро: engine/core/item-off.js).
//      По умолчанию эффект кончается; список ниже называет тех, кто живёт сам ('stay') или молчит до возвращения вещи ('idle');
//   2) вещи, у которых дело было записано словами: урон самому герою (hurts), «выпало 20» (face), «кончает другое» (ends).
// plus у поправки кнопки дописывает к её эффекту (eff), а не заменяет его; изменения листа (mods) добавляются к прежним.
// Поля записи — в начале check-dmg.js, помощники — check-kit.js.

import { ONE, ONCE, layer } from './check-kit.js';
import { RUNE_TO } from './runed.js';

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

// проклятие ждёт раны: спасбросок напоминает окно «Хиты» (ОЩ-137)
put('berserker-axe', { curse: { mods: [
  { k: 'hp.max', v: 'lvl' }, { k: 'dis.attack', if: '!with:berserker-axe & atk:weapon & near:60' },
  { k: 'say.hurt', v: 'вас ранил враг, спасбросок Мудрости Сл 15; провал — каждый ход бьёте топором ближайшего, пока в начале хода никого нет в 60 футах' },
] } });
put('sword-of-vengeance', { curse: { mods: [
  { k: 'dis.attack', if: '!with:sword-of-vengeance & atk:weapon' },
  { k: 'say.hurt', v: 'урон в бою, спасбросок Мудрости Сл 15; провал — бьёте только того, кто ранил, пока один из вас не упадёт или он не уйдёт из досягаемости' },
] } });
// «опасно настроиться» говорим до кнопки «Настроиться», а не после (ОЩ-145)
put('wand-of-orcus', { magic: { risk: 'Настройка опасна: сразу спасбросок Телосложения Сл 17. Успех — 10к6 некротического урона вам, провал — вы умираете и становитесь зомби. Это решает бросок, отменить нельзя.' } });

// ——— 7. Вещи приключений (ОЩ-168…175) ———
// кнопка говорит ровно то, что описание (ОЩ-168)
fix('shard-of-the-ise-rune', 'v1', { note: 'коснитесь воды: она замерзает на 10 футов вокруг точки касания' });
fix('shard-of-the-ise-rune', 'v2', { plus: { dur: '1 min' } });
put('shard-of-the-ise-rune', { drop: ['adv.skill-stealth'] }); // скрытность в снегу даёт плащ, созданный из осколка, а не сам осколок
fix('ranseur-of-torture', 'v2', { note: 'цель делает спасбросок Телосложения, Сл равна нанесённому урону. Провал — её скорость на 5 футов меньше до конца её следующего хода' });
fix('ruinstone', 'v1', { n: 'Кто исчезнет', table: [[1, 4, 'из мира исчезает один из героев'], [5, 20, 'из мира исчезает один из союзников того, кто применил камень']], note: 'цена камня: после каждого применения кто-то распадается, и вернуть его может только «Исполнение желаний»' });
fix('ruby-rod-of-asmodeus', 'v1', { cond: undefined, note: 'каждое видимое существо по выбору встаёт на колени на срок до часа; у невосприимчивых к очарованию преимущество. Получило урон — новый спасбросок. Касание жезла тоже поднимает' });
fix('shield-guardian-amulet', 'v1', { note: 'в 10 футах от выключенного стража: Сл 20' });
fix('shield-of-the-hidden-lord', 'v1', { cost: 'free', area: { shape: 'sphere', size: 20 }, cond: [{ id: 'frightened', dur: '1 round' }], note: 'минуту, включает сам щит, не вы: каждый враг, который начинает ход в 20 футах. Провал — испуг до начала его следующего хода, успех — сутки невосприимчив' });
fix('smokepowder', 'v1', { area: { shape: 'sphere', size: 20 }, note: 'порох горит или его бросили в огонь: все в 20 футах от пакетика' });
// великан: хиты, кости оружия и досягаемость (ОЩ-169)
fix('potion-of-giant-size', 'use', { plus: { grow: 'mul', mods: [{ k: 'reach', v: 5 }, { k: 'weapon.dice.mul', v: 3 }] }, note: 'если вы Среднего размера или меньше: становитесь Огромным, Сила 25, максимум и текущие хиты удвоены, досягаемость рукопашных атак +5 футов, костей урона у оружия втрое больше. Через сутки хиты сверх максимума станут временными' });
// вторая защита от того же урона — неуязвимость (ОЩ-170)
put('black-dragon-mask', { drop: ['res.acid'], mods: [{ k: 'res.acid.or' }] });
put('mask-of-the-dragon-queen', { drop: ['res.acid', 'res.cold', 'res.fire', 'res.elec', 'res.poi'], mods: ['acid', 'cold', 'fire', 'elec', 'poi'].map((t) => ({ k: `res.${t}.or` })) });
// «на кубике 1» (ОЩ-171)
for (const id of ['javelin-of-backbiting', 'spear-of-backbiting', 'stygian-spear', 'ruidium-weapon']) fix(id, 'v1', { when: 'nat1', if: `with:${id}` });
for (const id of ['blade-of-the-medusa', 'polymorph-blade']) fix(id, 'k2', { when: 'nat1', if: `with:${id}` });
fix('shard-of-xeluan', 'v1', { when: 'nat1' });
put('shard-of-xeluan', { mods: [{ k: 'say.save-1', v: 'бросьте «Несчастье осколка»' }, { k: 'say.check-1', v: 'бросьте «Несчастье осколка»' }] });
put('ruidium-armor', { mods: [{ k: 'say.save-1', v: 'порча руидия, спасбросок Харизмы Сл 15; провал — нажмите «Порча руидия: провал»' }] });
add('junky-plus-1-dagger', 'Кинжал сломался', 'free', 'выпало 1 на атаке этим кинжалом: он ломается, и вещь уходит из сумки', { when: 'nat1', if: 'with:junky-plus-1-dagger', pay: ONE });
// «снова через 7 дней» лист помнит: потрачено, пока вы не отметите, что срок прошёл (ОЩ-172)
const DAYS = { use: { n: 1, on: 'days' } };
for (const [id, a] of /** @type {[string, string][]} */ ([
  ['ruinblade', 'cast-disintegrate'], ...['wish', 'conjure-minor-elementals', 'conjure-woodland-beings', 'summon-greater-demon', 'conjure-elemental', 'conjure-fey'].map((s) => ['the-infernal-machine-of-lum-the-mad', `cast-${s}`]),
  ['cartographers-map-case', 'b2'], ['cauldron-of-rebirth', 'k1'], ['eye-of-vecna', 'k5'], ['feather-of-diatryma-summoning', 'b1'], ['harp-of-gilded-plenty', 'cast-heroes-feast'],
  ['axe-of-the-dwarvish-lords', 'k1'],
  ...['bronze-griffon', 'ebony-fly', 'serpentine-owl', 'silver-raven', 'marble-elephant', 'obsidian-steed', 'onyx-dog'].map((s) => [`figurine-of-wondrous-power-${s}`, 'b1']),
  ['figurine-of-wondrous-power-ivory-goats', 'k2'], ['figurine-of-wondrous-power-ivory-goats', 'k3'], ['horn-of-the-endless-maze', 'm1'],
  ...['brass', 'bronze', 'iron', 'silver'].map((s) => [`horn-of-valhalla-${s}`, 'm1']), ['iggwilvs-cauldron', 'v5'], ['night-caller', 'l1'], ['orcus-figurine', 'v1'], ['portfolio-keeper', 'l2'],
  ...['carnelian-triceratops', 'jasper-tyrannosaurus-rex', 'kyanite-pteranodon', 'pyrite-plesiosaurus'].map((s) => [`prehistoric-figurine-of-wondrous-power-${s}`, 'b1']), ['rod-of-security', 'b1'],
])) fix(id, a, DAYS);
// одно использование на два заклинания
for (const id of ['true-ice-shards-dagger', 'true-ice-shards-rapier']) fix(id, 'cast-find-the-path', { use: undefined, pay: [{ res: `${id}-cast-scrying`, n: 1 }] });
// переданное состояние уходит с героя (ОЩ-173)
fix('amulet-of-betrayal', 'b1', { tgt: { self: 'only' }, cure: ['blinded', 'deafened', 'frightened', 'poisoned', 'stunned', 'exhaustion'], cureOne: 'all', note: 'состояние уходит с вас к союзнику в 60 футах; истощение — все ступени разом. Союзник невосприимчив к нему — перенос не удаётся: тогда верните состояние себе в окне «Состояния»' });
// только добрым (ОЩ-174)
put('saints-statuette', { drop: ['save.all'], mods: [{ k: 'save.all', v: 1, if: 'align:lg|ng|cg' }] });
// силы, которых не было нигде, кроме текста (ОЩ-175)
fix('staff-of-fate', 'p1', { plus: { acts: [{ id: 'staff-of-fate-dmg', n: 'Удача к урону', cost: 'free', when: 'my-hit', dmg: [{ d: '1d4', t: 'weapon' }], ends: 'staff-of-fate-p1', note: 'к4 посоха уходит на этот урон' }] } });
add('ring-of-collecting', 'Забрать в коллекцию', 'bonus', 'немагическое произведение искусства (рисунок, картина, скульптура) не крупнее Среднего исчезает и появляется внутри вашей хижины. Вынесете его оттуда — пропадёт навсегда. За каждые 1000 зм собранного хижина на 1 фут шире и стоит на час дольше', { range: 60 });
add('psi-crystal', 'Телепатия', 'free', 'мысленно говорите с существом, которое знает хоть один язык. Дальность по вашему Интеллекту: 3–7 — 15 футов, 8–11 — 30, 12–15 — 60, 16 и выше — 120');
put('netherese-ring-of-protection', { mods: [{ k: 'save.all', v: 4, if: 'vs:drop-item' }, { k: 'check.all', v: 4, if: 'vs:drop-item' }] });
put('dragontooth-dagger', { mods: [{ k: 'atk.weapon', v: 1, if: 'with:dragontooth-dagger & target:dragon-cult' }] });
fix('dragontooth-dagger', 'v1', { if: 'with:dragontooth-dagger & target:dragon-cult' });
put('knaves-eye-patch', { mods: [{ k: 'immune.mind-read' }] });
// хорошая половина вещи: +2 к Сл и атаке заклинаний (ОЩ-182)
put('infernal-amulet', { when: 'worn', mods: [{ k: 'spell.dc', v: 2 }, { k: 'spell.atk', v: 2 }] });
// больше 10 урона своего вида после сопротивления: роза рассыпается вместо раны (ОЩ-183)
for (const [c, t] of [['black', 'acid'], ['blue', 'elec'], ['green', 'poi'], ['red', 'fire'], ['white', 'cold']]) put(`${c}-chromatic-rose`, { mods: [{ k: `dmg.void.${t}`, v: 10 }] });
// руна переходит на вещь, и эта вещь ложится в сумку (ОЩ-185)
const RUNE_HAS = { 'shard-of-the-ise-rune': 'v3', 'opal-of-the-ild-rune': 'v2', 'orb-of-the-stein-rune': 'v1', 'pennant-of-the-vind-rune': 'v3', 'ingot-of-the-skold-rune': 'v2', 'shield-of-the-uven-rune': 'v1' };
for (const [id, a] of Object.entries(RUNE_HAS)) fix(id, a, { hook: 'give', give: { from: RUNE_TO[id], ask: 'На что перенести руну?', onto: id === 'ingot-of-the-skold-rune' ? 'two-handed' : true } });
// дополнения Б8 к прежним находкам: удар по себе пишется в хиты (ОЩ-130)
for (const id of ['javelin-of-backbiting', 'spear-of-backbiting']) {
  add(id, 'Удар в спину: попало', 'free', 'бросок «Удар в спину» не ниже вашего КД: урон получаете вы, как от своего удара', { when: 'nat1', if: `with:${id}`, tgt: { self: 'only' }, hurts: { d: '1d6 + mod.str + 2', t: 'pierce' } });
}
fix('ythryn-mythallar', 'v3', { n: 'Коснуться шара: провал', save: undefined, dmg: undefined, tgt: { self: 'only' }, hurts: { d: '20d10 + 70', t: 'rad' }, note: 'вы коснулись шара: бросьте спасбросок Телосложения Сл 22. Провал — урон весь ваш' });
add('ythryn-mythallar', 'Коснуться шара: спаслись', 'free', 'спасбросок Телосложения Сл 22 удался: урона половина', { tgt: { self: 'only' }, hurts: { d: '20d10 + 70', t: 'rad', half: true } });
fix('staff-of-the-forgotten-one', 'v2', { pay: undefined, note: 'взрыв вокруг посоха. Бросьте урон остальным, потом сделайте свой спасбросок Ловкости Сл 18 и нажмите, что вышло: посох исчезнет из сумки' });
add('staff-of-the-forgotten-one', 'Взрыв посоха: вы провалили', 'free', 'спасбросок Ловкости Сл 18 провален: урон весь ваш. Посох уничтожен', { pay: ONE, tgt: { self: 'only' }, hurts: { d: '24d10', t: 'force' } });
add('staff-of-the-forgotten-one', 'Взрыв посоха: вы спаслись', 'free', 'спасбросок Ловкости Сл 18 удался: урона половина. Посох уничтожен', { pay: ONE, tgt: { self: 'only' }, hurts: { d: '24d10', t: 'force', half: true } });
// главное условие вещи звучит в нужную минуту (ОЩ-145)
put('canian-fork', { mods: [{ k: 'say.heal', v: 'если лечит магия, сначала спасбросок Телосложения Сл 15; провал — лечение не действует' }] });
put('amulet-of-duplicity', { when: 'worn', mods: [{ k: 'say.zero', v: 'если умрёте, вас перенесёт в укрытие, а через 24 часа вы вернётесь с 1 хитом и другим лицом' }] });
put('helm-of-the-scavenger', { when: 'attuned', mods: [{ k: 'say.cast', v: 'пока вы настроены, тратить свои ячейки нельзя' }] });
put('hew', { mods: [{ k: 'say.attack', v: 'по растению или деревянному предмету каждая кость урона — наибольшая', if: 'with:hew' }] });
put('tearulai', { mods: [{ k: 'say.attack', v: 'по предмету каждая кость урона — наибольшая', if: 'with:tearulai' }] });
put('shatterspike', { mods: [{ k: 'say.attack', v: 'попадание по предмету — всегда критическое', if: 'with:shatterspike' }] });
put('winters-dark-bite', { mods: [{ k: 'say.attack', v: 'против тессальгидры бонус +3, а в перевёрнутом мире +4 вместо +1: к броску добавьте сами, к урону — кнопкой', if: 'with:winters-dark-bite' }] });
add('winters-dark-bite', 'Урон по тессальгидре', 'free', 'попали по тессальгидре: бонус +3 вместо +1', { hitOne: 'winters-dark-bite', when: 'my-hit', if: 'with:winters-dark-bite', dmg: [{ d: '2', t: 'weapon' }] });
add('winters-dark-bite', 'Урон в перевёрнутом мире', 'free', 'вы в перевёрнутом мире: бонус +4 вместо +1', { hitOne: 'winters-dark-bite', when: 'my-hit', if: 'with:winters-dark-bite', dmg: [{ d: '3', t: 'weapon' }] });
put('radiance', { mods: [{ k: 'say.attack', v: 'укрытие цели не мешает атаке заклинанием', if: 'atk:spell' }] });
// огонь только на оружии, а не на кулаке (ОЩ-159)
fix('gauntlets-of-flaming-fury', 'b1', { eff: { dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire', if: 'atk:melee & atk:weapon & !atk:unarmed' }] } });
// силы, которых не было нигде, кроме текста (ОЩ-175)
add('azuredge', 'Свет топора', 'action', 'топор светится синим: ярко на 30 футов и тускло ещё на 30. Так же гаснет');
add('candle-mace', 'Свет булавы', 'action', 'навершие светит ярко на 5 футов и тускло ещё на 5. Так же гаснет');
add('reszur', 'Свет кинжала', 'free', 'назовите кинжал по имени: он тускло светит на 10 футов. Имя ещё раз — гаснет');
add('scourge-of-shadow', 'Крит: кости больше', 'free', 'критическое попадание: бросайте к6 вместо к4, и кости хлыста, и некротические по доброму', { when: 'crit', if: 'with:scourge-of-shadow' });
fix('true-ice-shards-rapier', 'r1', { plus: { mods: [{ k: 'atk.weapon', v: -3, if: 'with:true-ice-shards-rapier' }, { k: 'dmg.weapon', v: -3, if: 'with:true-ice-shards-rapier' }] } });
fix('robe-of-serpents', 'm1', { note: 'одна вышитая змея становится гигантской ядовитой змеёй рядом с вами, ходит в вашу инициативу и нападает на врагов; час или до 0 хитов; назад не возвращается. Змей на мантии 1к4 + 3: бросьте, когда нашли её, и лишние заряды отметьте потраченными' });
// мелочи счёта и слов (ОЩ-140, ОЩ-152)
put('dust-of-dryness', { magic: { charges: { max: 10 } } });
fix('dust-of-dryness', 'use', { pay: [{ charges: 1 }], note: 'щепотка превращает воду в кубе 15 футов в шарик; разбить его действием — вода вернётся. Водяной элементаль: спасбросок Телосложения Сл 13, 10к6 некротического урона, успех — половина. Щепоток в пакете 1к6 + 4: бросьте, когда нашли его, и лишние отметьте потраченными' });
put('staff-of-the-magi', { magic: { charges: { max: 50, on: 'dawn', back: '4d6 + 2', last: [{ on: [20, 20], gain: '1d12 + 1' }], full: 'Лишнее он не удержит и взорвётся, как при ответном ударе: нажмите «Ответный удар»' } } });
fix('alchemy-jug', 'b1', { note: 'назовите жидкость: сосуд делает её, потом действием откупорьте и лейте до 2 галлонов в минуту. Предел: кислота 8 унций, простой яд ½ унции, пиво 4 галлона, мёд 1, майонез 2, масло 1 кварта, уксус 2, пресная вода 8, солёная 12, вино 1 галлон. Другую жидкость, как и больше предела, — только со следующего рассвета' });
// ——— щит отверженного: урон принимаете вы, и хиты уменьшаются сами ———
fix('pariahs-shield', 'b1', { takes: { t: 'force' } });
