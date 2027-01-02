// Последняя сверка волшебных вещей из остальных книг правил и миров (ведомость items-books, 2026-12-24) с английскими
// книгами. Такой же слой, как check-dmg.js, и поля те же (описаны там): только то, чего не хватало или что было неверно.
// Числа — из книг, страницы у самих вещей.

import { ANY_LANGS, LANGS } from '../../../engine/format/dict.js';
import { SURGE_ROWS } from '../classes/sorcerer/wild-surge.js';

/** @typedef {import('./check-dmg.js').Check} Check */

/** @type {Record<string, Check>} */
export const BOOKS = {};

/** Раз в день, до рассвета (продолжительный отдых). */
const DAWN = { n: 1, on: 'dawn' };

/** Дописать к вещи. @param {string|string[]} ids @param {Check} c */
const put = (ids, c) => {
  for (const id of [ids].flat()) {
    const o = BOOKS[id] || {};
    BOOKS[id] = {
      ...o, ...c,
      ...(o.drop || c.drop ? { drop: [...(o.drop || []), ...(c.drop || [])] } : {}),
      ...(o.mods || c.mods ? { mods: [...(o.mods || []), ...(c.mods || [])] } : {}),
      ...(o.acts || c.acts ? { acts: [...(o.acts || []), ...(c.acts || [])] } : {}),
      ...(o.dropActs || c.dropActs ? { dropActs: [...(o.dropActs || []), ...(c.dropActs || [])] } : {}),
      ...(o.act || c.act ? { act: { ...(o.act || {}), ...(c.act || {}) } } : {}),
    };
  }
};

/** Счётчик id новых кнопок. @type {Record<string, number>} */
const N = {};

/** Новая кнопка вещи. @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more] */
const act = (id, n, cost, note, more = {}) => {
  N[id] = (N[id] || 0) + 1;
  return { id: `${id}-k${N[id]}`, n, cost, ...more, note };
};

/** Новая кнопка сразу у вещи. @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more] */
const add = (id, n, cost, note, more) => put(id, { acts: [act(id, n, cost, note, more)] });

/** Поправка готовой кнопки. @param {string} id @param {string} a хвост id кнопки @param {any} p */
const fix = (id, a, p) => put(id, { act: { [`${id}-${a}`]: { ...(BOOKS[id]?.act?.[`${id}-${a}`] || {}), ...p } } });

// ——— семьи +1, +2, +3 ———

for (const n of [1, 2, 3]) {
  const tool = `plus-${n}-all-purpose-tool`;
  put(tool, { when: 'held' });
  add(tool, 'Заговор на 8 часов', 'action', 'сосредоточьтесь на инструменте и выберите заговор, которого не знаете, из списка любого класса: 8 часов он ваш и считается заговором изобретателя. Накладывайте его кнопкой «Заговор инструмента»', {
    use: DAWN,
    eff: { dur: '8 h', acts: [{ id: `${tool}-cantrip`, n: 'Заговор инструмента', cost: 'action', ab: 'int', store: { lvl: 0, keep: true, time: true }, note: 'тот заговор, который выбрали: один и тот же все 8 часов' }] },
  });
  add(`plus-${n}-amulet-of-the-devout`, 'Канал без траты', 'free', 'применили «Божественный канал», пока амулет на вас: потраченное использование возвращается', { use: DAWN, hook: 'regain', regain: { res: 'channel-divinity' } });
  // восстановление ячеек у всех трёх одинаково, +1 круг: растут только броски и Сл
  put(`plus-${n}-arcane-grimoire`, { when: 'held', mods: [{ k: 'x.recover_add', v: 1 }] });
  add(`plus-${n}-bloodwell-vial`, 'Вернуть 5 единиц', 'free', 'вы бросили кость хитов, чтобы восстановить хиты, и флакон при вас: возвращаются 5 единиц чародейства', { use: DAWN, when: 'rest-short', hook: 'regain', regain: { res: 'sorcery-points', n: 5 } });
  fix(`plus-${n}-dragonhide-belt`, 'm1', { roll: '1d(x.martial)', hook: 'regain', regain: { res: 'ki', n: 'roll' }, note: 'бросается кость Боевых искусств: столько очков ци вернулось' });
  put(`plus-${n}-fate-dealers-deck`, { when: 'held', acts: [
    act(`plus-${n}-fate-dealers-deck`, 'Карта света: урон', 'action', 'вытяните карту и потратьте кость хитов: видимое существо в 30 футах получает столько урона', { pay: [{ hd: 1 }], range: 30, dmg: [{ d: `1d(die) + ${n}`, t: 'rad' }] }),
    act(`plus-${n}-fate-dealers-deck`, 'Карта света: лечение', 'action', 'вытяните карту и потратьте кость хитов: видимое существо в 30 футах, можно вы сами, восстанавливает столько хитов', { pay: [{ hd: 1 }], range: 30, tgt: { n: 1, self: true }, heal: `1d(die) + ${n}` }),
  ] });
  put(`plus-${n}-moon-sickle`, { mods: [{ k: 'heal.spell', v: '1d4' }] });
  put(`plus-${n}-rhythm-makers-drum`, { when: 'held' });
  add(`plus-${n}-rhythm-makers-drum`, 'Сыграть ритм', 'action', 'возвращается одно использование «Вдохновения барда»', { use: DAWN, hook: 'regain', regain: { res: 'bardic-inspiration' } });
}

/**
 * Книга заклинаний волшебника («Котёл Таши»): служит вашей книгой, за минуту и заряд меняет подготовленное заклинание.
 * @param {string} id @param {string} swap хвост id кнопки замены @param {string|undefined} school какой школы новое @param {string[]} holds что записано
 */
const spellbook = (id, swap, school, holds) => {
  if (swap) fix(id, swap, { cost: '1 min', hook: 'swap-prep', swapPrep: { cls: 'wizard', ...(school ? { school } : {}) }, note: 'минута над книгой: одно подготовленное заклинание меняется на другое, записанное в ней' });
  put(id, { holds, acts: [act(id, 'Принять книгу как свою', 'free', 'книга служит вашей книгой заклинаний: записанное в ней по вашим кругам теперь можно готовить без переписывания. Вырос круг ячеек — нажмите ещё раз', { hook: 'book-take' })] });
};

/** Полёт со скоростью ходьбы и зависанием. */
const FLY = [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }];
/** Заклинание из вещи. @param {string} id @param {string} spell @param {any} more */
const cast = (id, spell, more = {}) => put(id, { acts: [{ id: `${id}-cast-${spell}`, cost: 'action', spell, ...more }] });

// ——— А ———
put('adze-of-annam', { mods: [{ k: 'dmg.dice.weapon', v: '3d12', t: 'force' }] });
fix('adze-of-annam', 'cast-fabricate', { cost: 'action' });
for (const s of ['animate-objects', 'fabricate', 'heat-metal', 'magic-weapon', 'mending', 'shatter']) fix('akmon-hammer-of-purphoros', `cast-${s}`, { cost: 'action', use: { n: 1, on: 'dusk' } });
put('akmon-hammer-of-purphoros', { mods: [{ k: 'prof.tool.smiths-tools' }, { k: 'adv.check', if: 'vs:this-tool' }] });
spellbook('alchemical-compendium', 'p1', 'transmutation', ['enlarge-reduce', 'feather-fall', 'flesh-to-stone', 'gaseous-form', 'magic-weapon', 'polymorph']);
fix('alchemical-compendium', 'p2', { pay: [{ charges: 'n', min: 1, max: 3 }], note: 'коснитесь немагического предмета, который никто не несёт и не носит: он становится другим, не дороже прежнего. За 1 заряд размер до 1 фута, за 2 до 3 футов, за 3 до 5 футов' });
fix('amethyst-lodestone', 'p1', { eff: { dur: '10 min', mods: [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }] }, note: 'держа камень: полёт со скоростью ходьбы, можно зависать' });
fix('amethyst-lodestone', 'p2', { range: 60, note: 'держа камень: видимое существо в 60 футах спасается Силой или его двигает до 20 футов в выбранную вами сторону' });
add('arcane-cannon', 'Кислота разъедает', 'free', 'кто провалил спасбросок от кислотной струи: в начале каждого своего хода, пока действием не смоет кислоту пинтой воды', { dmg: [{ d: '2d10', t: 'acid' }] });
fix('arcane-propulsion-arm', 'b1', { note: 'снять протез; кончится настройка — снимется сам, против вашей воли его не снять' });
put('arcane-propulsion-arm', { acts: [act('arcane-propulsion-arm', 'Удар протезом', 'action', 'в действии Атака, вблизи или броском на 20/60 футов: брошенный протез летит в цель и сразу возвращается на место. Вы им владеете, он волшебный', { atk: 'melee-weapon', props: ['thrown'], reach: 5, rng: [20, 60], magic: true, dmg: [{ d: '1d8', t: 'force' }] })] });

// ——— вещи из кладов драконов (FTD): дремлющая, пробуждающаяся, пробуждённая, вознёсшаяся ———
for (const [k, more, drinks] of /** @type {[string, string[], string][]} */ ([
  ['slumbering', [], 'эль или оливковое масло'],
  ['stirring', ['potion-of-greater-healing', 'potion-of-fire-breath'], 'эль, оливковое масло или медовуху'],
  ['wakened', ['potion-of-greater-healing', 'potion-of-superior-healing', 'potion-of-fire-breath', 'potion-of-flying'], 'эль, оливковое масло, медовуху или вино'],
  ['ascendant', ['potion-of-greater-healing', 'potion-of-superior-healing', 'potion-of-supreme-healing', 'potion-of-fire-breath', 'potion-of-flying', 'potion-of-dragons-majesty'], 'эль, оливковое масло, медовуху, вино или виски'],
])) {
  const id = `${k}-dragon-vessel`;
  fix(id, 'l1', { n: 'Наполнить зельем', hook: 'give', give: { from: ['potion-of-healing', 'potion-of-climbing', ...more], ask: 'Каким зельем наполнить сосуд?' }, note: 'пустой сосуд по слову наполняется зельем на выбор, оно ложится в сумку. Не выпить за 24 часа — теряет силу. Раз в день, вместе с напитком' });
  add(id, 'Наполнить напитком', 'bonus', `вместо зелья: ${drinks}`, { pay: [{ res: `${id}-l1` }] });
}
for (const k of ['wakened', 'ascendant']) {
  for (const [who, list] of /** @type {[string, string[]][]} */ ([['chroma', ['hold-monster', 'rimes-binding-ice']], ['gem', ['rarys-telepathic-bond', 'raulothims-psychic-lance']], ['metal', ['fizbans-platinum-shield', 'legend-lore']]])) {
    for (const s of list) fix(`${k}-dragon-touched-focus`, `cast-${s}`, { kin: who, note: 'держа фокусировку' });
  }
}
add('ascendant-dragon-touched-focus', 'Будто ячейкой 9 круга', 'free', 'держа фокусировку, накладываете заклинание 1 круга и выше: оно действует как от ячейки 9 круга, а тратится ваша', { when: 'cast', if: 'lvl:1', use: DAWN, alter: [{ k: 'slot.as', v: 9 }] });
put('ascendant-scaled-ornament', { mods: [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }] });

// ——— А–Б ———
spellbook('astromancy-archive', 'p1', 'divination', ['augury', 'divination', 'find-the-path', 'foresight', 'locate-creature', 'locate-object']);
spellbook('atlas-of-endless-horizons', 'p1', 'conjuration', ['arcane-gate', 'dimension-door', 'gate', 'misty-step', 'plane-shift', 'teleportation-circle', 'word-of-recall']);

/**
 * Рунный ключ гильдии: настоящий призыв вместо слов.
 * @param {string} id @param {string} creature @param {string} who кем становится @param {string} dur @param {string} rest через сколько снова @param {string} [more]
 */
const keyrune = (id, creature, who, dur, rest, more = '') => fix(id, 'b1', {
  summon: { creature, turn: 'own-init' }, eff: { dur },
  note: `скажите слово и поставьте ключ на землю в свободное место в 5 футах: он становится ${who}. ${more}Дружелюбен к вам, спутникам и членам гильдии, которые вам не враждебны; понимает ваши языки и слушается слов, без приказов уклоняется и избегает опасности. Мало места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сам. Снова не раньше чем через ${rest}`,
});
keyrune('azorius-keyrune', 'giant-eagle', 'гигантским орлом на срок до часа', '1 h', '36 часов');
add('azorius-keyrune', 'Глазами орла', 'action', 'орёл в миле от вас: до начала вашего следующего хода видите и слышите его чувствами, с его острым зрением, а сами слепы и глухи. Говорить с ним мыслями можно всё время', { if: 'act:azorius-keyrune-b1', eff: { dur: '1 round', end: 'turn-start', cond: ['blinded', 'deafened'] } });
{
  const id = 'baba-yagas-mortar-and-pestle';
  put(id, {
    base: { cat: 'weapon', of: ['quarterstaff'] }, when: 'held',
    mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }, { k: 'adv.check', if: 'vs:this-tool' }],
    acts: [
      act(id, 'Наполнить ступу', 'action', 'держа ступу и пест, назовите немагическое растение, минерал или жидкость ценой до 10 зм: ступа сразу полна', { use: { n: 1, on: ['short', 'long'] } }),
      act(id, 'Молоть', 'action', 'пест в 5 футах от вас минуту сам мелет то, что в ступе; остановить раньше — действием. Опустил хиты до 0 — осталась пыль или паста. Волшебным вещам не вредит', {
        eff: { dur: '1 min', acts: [{ id: `${id}-grind`, n: 'Перемолоть', cost: 'free', when: 'turn-start', dmg: [{ d: '4d10', t: 'force' }], note: 'начало вашего хода: всё, что лежит в ступе' }] },
      }),
      act(id, 'Лететь в ступе', 'action', 'вы в ступе с пестом в руках: назовите определённое место или существо в 1000 милях. Прибудете через час, ночью — через минуту. Высыпали молотое существо и назвали место на его родном плане или в его мире — минута пути в любую даль'),
    ],
  });
}
fix('balance-card', 'b1', { range: 30, note: 'видимое существо: провал — урон, а вы восстанавливаете столько же хитов', eff: { id: 'balance-card-life', dur: '1 round', end: 'used-up', acts: [{ id: 'balance-card-heal', n: 'Равновесие: забрать хиты', cost: 'free', use: { n: 1, on: 'never' }, drain: 'last', note: 'цель провалила спасбросок: вы восстанавливаете столько хитов, сколько урона выпало' }] } });
add('baleful-talon', 'Вспышка когтя', 'free', 'попали этим кинжалом, и на к20 выпало 19 или 20. Хиты цели упали до 0 — она рассыпается в прах', { when: 'my-hit', if: 'with:baleful-talon', save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '6d6', t: 'necro', apart: true }] });

// ——— Б–Г ———
put('belashyrras-beholder-crown', { mods: [{ k: 'sense.devil', v: 120 }], curse: { lock: ['attune', 'wear'], note: 'корона срослась с вами: снять её и прервать настройку нельзя, пока на вас не подействует заклинание, снимающее проклятие' } });
put('bell-branch', { when: 'held' });
add('bigbys-beneficent-bracelet', 'Силовая скульптура', '1 min', 'копия неволшебного предмета размера Большой или меньше в свободном месте в 10 футах: осязаемая, прозрачная, весит как настоящая, урон ей не страшен, развеять нельзя, только Распад. Исчезает через 8 часов или действием', { use: { n: 3, on: 'dawn' } });
for (const [k, dc] of /** @type {[string, number][]} */ ([['dormant', 0], ['awakened', 15], ['exalted', 17]])) {
  const id = `blade-of-broken-mirrors-${k}`;
  put(id, { mods: [{ k: 'lang.abyssal' }, { k: 'weapon.returns' }] });
  add(id, 'Принять облик убитого', 'action', 'держа кинжал: облик любого гуманоида, которого вы убили этим кинжалом. Меняется размер, остальные ваши числа и снаряжение нет. Вернуть свой вид — действием; погибнете — вернётся сам', { eff: { dur: 'disp', quit: 'action' } });
  if (dc) for (const s of ['fabricate', 'hallucinatory-terrain', 'major-image', 'phantasmal-killer']) fix(id, `cast-${s}`, { cost: 'action', dc });
}
add('blade-of-broken-mirrors-exalted', 'Стать невидимым', 'action', 'невидимы вы и всё, что на вас. Кончается, если выпустили кинжал из руки, атаковали или наложили заклинание, от которого делают спасбросок, либо бонусным действием по желанию', { eff: { dur: 'disp', end: ['attack', 'cast-save'], cond: ['invisible'], quit: 'bonus' } });
fix('blasted-goggles', 'p1', { range: 120, note: 'огненный луч в видимое существо в 120 футах. Выпало у цели на спасброске 20 — вспышка ослепляет вас на 24 часа' });
fix('blood-fury-tattoo', 'p1', { drain: 'all', note: 'попали атакой оружием: добавьте урон, а вы восстанавливаете столько же хитов' });
add('bloodaxe', 'Временные хиты', 'free', 'этим топором опустили до 0 хиты существа, не конструкта и не нежити', { when: 'kill', thp: '10', tgt: { n: 1, self: 'only' } });
put('bloodrage-greataxe', { drop: ['atk.weapon', 'dmg.weapon'], mods: [{ k: 'atk.weapon', v: 2, if: 'hp:half' }, { k: 'dmg.weapon', v: 2, if: 'hp:half' }] });
fix('breastplate-of-balance', 'cast-lesser-restoration', { cost: 'bonus' });
fix('butchers-bib', 'l1', { when: 'my-dmg', if: 'atk:melee & atk:weapon & !atk:unarmed', hook: 'reroll-dmg', use: undefined, turnOnce: 'butchers-bib', note: 'раз в ход, сразу после урона рукопашной атакой оружием: кости урона оружия бросаются заново, второй итог обязателен' });
put('card-sharps-deck', { when: 'held' });
add('card-sharps-deck', 'Метнуть карту', 'action', 'держа колоду: призрачная карта, бросок атаки по Ловкости', { atk: 'ranged-spell', hit: 'pb + mod.dex', range: 120, dmg: [{ d: '1d8', t: 'force' }] });

// ——— К–Д ———
fix('cauldron-of-rebirth', 'b1', { when: 'rest-long', use: { n: 1, on: 'long' }, hook: 'give', give: { from: ['potion-of-greater-healing'] }, note: 'закончили продолжительный отдых: котёл делает зелье большого лечения, оно ложится в сумку. Не выпить за 24 часа — теряет силу' });
fix('cauldron-of-rebirth', 'b2', { note: 'внутри может присесть Среднее существо; вернуть обычный размер — действием, всё, что не помещается, безвредно сдвигается в ближайшее свободное место' });
add('cauldron-of-rebirth', 'Вернуть к жизни', '8 h', 'тело гуманоида в большом котле засыпано 200 фунтами соли (10 зм) на 8 часов: соль пропадает, и на следующем рассвете он оживает, как от «Оживления». Снова не раньше чем через 7 дней');
add('chronolometer', 'Вор времени', 'free', 'начало вашего хода', { when: 'turn-start', use: DAWN, roll: '1d6', table: [[1, 3, 'время замедляется: в этот ход у вас ещё одно действие, а скорость вдвое больше'], [4, 6, 'вы предупредили себя: в следующий раз, когда провалите спасбросок, атаку или проверку, перебросьте и возьмите любой итог']] });
fix('clockwork-amulet', 'l1', { eff: { dur: 'inst', d20: 10, mods: [{ k: 'fate.attack' }] }, note: 'перед броском атаки: к20 не бросается, выпало 10' });
fix('coiling-grasp-tattoo', 'l1', { range: 15, note: 'видимое существо в 15 футах: провал — урон, и вы держите его в захвате. Вырваться: действием Атлетика или Акробатика Сл 14. Захват кончается, если вы отпустили цель, она дальше 15 футов или вы схватили другую' });
add('coin-of-decisionry', 'Подбросить монету', 'free', 'эмблемой вниз, а на другой стороне слово', { roll: '1d4', table: [[1, 1, 'Выгодно'], [2, 2, 'Хорошо для репутации'], [3, 3, 'Неопределённо'], [4, 4, 'Губительно']] });
fix('comet-card', 'b1', { range: 120, area: { shape: 'sphere', size: 20 }, note: 'поднимите карту: огненный метеор падает в видимую точку' });
{
  const id = 'crook-of-rao';
  put(id, { when: 'held', dropActs: [`${id}-cast-gate`] });
  add(id, 'Полное изгнание', '10 min', 'все исчадия в миле от вас с опасностью ниже 19 уходят на родной план и 100 лет не могут вернуться туда, откуда их изгнали. После этого сразу бросьте «Сбойную матрицу»');
  add(id, 'Сбойная матрица', 'free', 'после «Полного изгнания» и когда ушёл последний заряд. Кто появился, встаёт в случайных свободных местах в 60 футах и вас не слушается', { roll: '1d100', table: [
    [1, 25, 'портал на случайный план, закроется через 5 минут'], [26, 45, '2к4 беса и 2к4 квазита'], [46, 60, '1к8 суккубов или инкубов'], [61, 70, '1к10 шипастых дьяволов и 1к10 вроков'],
    [71, 80, 'арканалот, ночная карга и ракшас'], [81, 85, 'ледяной дьявол и мариллит'], [86, 90, 'балор и исчадие преисподней, или, как решит мастер, на 5 минут портал к архидьяволу или владыке демонов'], [91, 100, 'Порча: трость разрушается и становится порталом'],
  ] });
}
add('crown-of-the-wrath-bringer', 'Ярость короны', 'free', 'попали броском атаки по существу: потратьте и бросьте кость хитов', { when: 'my-hit', pay: [{ hd: 1 }], dmg: [{ d: '1d(die)', t: 'psy' }] });
fix('crown-of-whirling-comets', 'p1', { pay: [{ charges: 'n', min: 1, max: 6 }], range: 120, dmg: [{ d: '(2*n)d4', t: 'cold' }], note: 'стрел столько, сколько зарядов, каждая 2к4 и без броска попадает; цели видимые, одна или несколько. Бросок общий: по разным целям делите кости поровну на стрелу' });
add('crown-of-whirling-comets', 'Полёт по звёздам', 'bonus', 'скорость полёта равна скорости ходьбы, можно зависать; в полёте вы слабо светитесь', { pay: [{ charges: 1 }], eff: { dur: '10 min', mods: FLY } });
cast('crown-of-whirling-comets', 'ice-storm', { pay: [{ charges: 3 }], dc: 16 });
spellbook('crystalline-chronicle', 'p1', undefined, ['detect-thoughts', 'intellect-fortress', 'rarys-telepathic-bond', 'sending', 'telekinesis', 'tashas-mind-whip', 'tensers-floating-disk']);
fix('crystalline-chronicle', 'p2', { when: 'cast', if: 'cls:wizard', alter: [{ k: 'comp', v: 'VSME100' }], note: 'накладываете заклинание волшебника: без голоса, жестов и материального компонента ценой до 100 зм' });
for (const s of ['mage-hand', 'mind-sliver', 'message']) cast('crystalline-chronicle', s, { note: 'пока кристалл в руке, вы знаете этот заговор' });
put('cuddly-strixhaven-mascot', { when: 'carried', drop: ['adv.save'] });
add('cuddly-strixhaven-mascot', 'Прижать игрушку', 'free', 'перед спасброском против испуга: преимущество. Не вышло — игрушка снова готова, верните использование', { when: 'save', use: { n: 1, on: 'long' }, eff: { dur: 'inst', mods: [{ k: 'adv.save' }] } });
for (const k of ['awakened', 'exalted']) {
  const id = `danoths-visor-${k}`;
  put(id, { mods: [{ k: 'sense.invisible', v: 60 }] });
  add(id, 'Видеть насквозь', 'bonus', 'минуту твёрдое в 60 футах для вас прозрачно: до 1 фута камня, 1 дюйма обычного металла, 3 футов дерева или земли. Толще не видно, тонкий лист свинца тоже мешает', { use: DAWN, eff: { dur: '1 min' } });
  add(id, 'Подзорная труба', 'bonus', 'всё, на что смотрите, вдвое крупнее. Слово ещё раз — как прежде', { eff: { dur: 'disp' } });
}
put('danoths-visor-exalted', { mods: [{ k: 'immune.illusion' }] });
cast('danoths-visor-exalted', 'antimagic-field', { use: DAWN });
put('deck-of-dimensions', { when: 'held' });
add('deck-of-dimensions', 'Отметить карту', 'bonus', 'карта ложится в свободное место в 5 футах с невидимым знаком', { pay: [{ charges: 1 }], eff: { dur: '8 h', acts: [{ id: 'deck-of-dimensions-mark', n: 'К отмеченной карте', cost: 'action', note: 'назовите карту: вы со снаряжением телепортируетесь в ближайшее к ней свободное место, а карта возвращается в колоду' }] } });
cast('deck-of-dimensions', 'arcane-gate', { pay: [{ charges: 3 }], note: 'колода исчезает, кольца портала из карт; кончится заклинание — колода снова у вас' });

// ——— колоды: карту тянут броском, а то, что она дала надолго, отмечают кнопкой «Что дала карта» ———
/** Характеристика растёт на 2 до предела. @param {string} card @param {string} ab @param {number} cap @param {string} n */
const abCard = (card, ab, cap, n) => ({ id: `${card}-${ab}`, n, mods: [{ k: `ab.${ab}`, v: 2 }, { k: `ab.${ab}.cap`, v: cap }] });
const ABS = /** @type {[string, string][]} */ ([['str', 'Сила'], ['dex', 'Ловкость'], ['con', 'Телосложение'], ['int', 'Интеллект'], ['wis', 'Мудрость'], ['cha', 'Харизма']]);
/** Урон по видам для выбора мастера или игрока. @param {string} card @param {string} n @param {string} k res или imm @param {[string, string][]} list */
const dmgCard = (card, n, k, list) => list.map(([t, w]) => ({ id: `${card}-${t}`, n: `${n}: ${w}`, mods: [{ k: `${k}.${t}` }] }));
const FIVE = /** @type {[string, string][]} */ ([['acid', 'кислота'], ['cold', 'холод'], ['fire', 'огонь'], ['elec', 'электричество'], ['snd', 'звук']]);
/** Постоянные дары карт. @param {string} id @param {any[]} pick @param {string} [note] */
const gifts = (id, pick, note = 'карта действует долго: выберите её, и числа героя изменятся. Разные карты действуют вместе') => add(id, 'Что дала карта', 'special', note, {
  eff: { dur: 'disp', many: true, ask: 'Какая карта?', ...(pick.some((w) => w.mods.some((/** @type {any} */ m) => m.k === 'hp.max')) ? { grow: true } : {}), pick },
});
/** Заклинание, которое подарила карта. @param {string} id @param {string} spell @param {string} card @param {any} use @param {any} [more] */
const cardSpell = (id, spell, card, use, more = {}) => cast(id, spell, { ...(use ? { use } : {}), note: card, ...more });
/** Названия карт по порядку. @param {string} s */
const cards = (s) => s.split(', ').map((n, i) => [i + 1, i + 1, n]);

{
  const id = 'deck-of-many-more-things';
  fix(id, 'b1', { roll: '1d100', table: [...cards('Аберрация, Равновесие*, Зверь, Книга, Мост, Костёр, Пещера, Небожитель, Комета*, Конструкт, Труп, Перекрёсток, Тюрьма*, Дверь, Дракон, Стихия, Эвриала*, Эксперт, Судьба*, Фея, Исчадие, Огонь*, Дурак*, Драгоценность*, Великан, Гуманоид, Шут*, Ключ*, Рыцарь*, Копьё, Маг, Карта, Лабиринт, Шахта, Чудовище, Луна*, Слизь, Тропа, Яма, Растение, Жрец, Узник, Загадка*, Кольцо, Плут*, Руины*, Мудрец*, Щит, Корабль, Череп*, Посох, Лестница, Звезда*, Статуя, Солнце*, Когти*, Таверна, Храм, Трон*, Гробница, Башня, Дерево, Нежить, Пустота*, Воин, Колодец'), [67, 100, 'бросьте ещё раз']],
    note: 'сначала объявите, сколько карт тянете; каждую берите не позже часа после прошлой, иначе остальные взлетят и сработают разом. Карта со звёздочкой — из «Колоды многих вещей», действие остальных — в описании этой вещи' });
  gifts(id, [
    { id: 'cavern', n: 'Пещера: лазание со скоростью ходьбы', mods: [{ k: 'speed.climb', v: 'speed.walk' }] },
    { id: 'celestial', n: 'Небожитель: крылья, полёт 30', mods: [{ k: 'speed.fly', v: 30 }] },
    ...dmgCard('elemental', 'Стихия, иммунитет', 'imm', FIVE),
    { id: 'giant', n: 'Великан: хиты и максимум +20', mods: [{ k: 'hp.max', v: 20 }] },
    { id: 'lance', n: 'Копьё: все характеристики +1, до 20', mods: ABS.map(([a]) => ({ k: `ab.${a}`, v: 1 })) },
    { id: 'path', n: 'Тропа: скорость +10', mods: [{ k: 'speed.walk.add', v: 10 }] },
    { id: 'shield', n: 'Щит, вы не владеете доспехами: КД 12 + Ловкость', mods: [{ k: 'ac.calc', v: '12 + mod.dex', if: 'armor:none' }] },
    { id: 'tree', n: 'Дерево: КД 15 + Ловкость, уязвимость к огню', mods: [{ k: 'ac.calc', v: '15 + mod.dex', if: 'armor:none' }, { k: 'vuln.fire' }] },
    abCard('warrior', 'str', 22, 'Воин: Сила +2, до 22'), abCard('expert', 'dex', 22, 'Эксперт: Ловкость +2, до 22'), abCard('mage', 'int', 22, 'Маг: Интеллект +2, до 22'),
    abCard('priest', 'wis', 22, 'Жрец: Мудрость +2, до 22'), abCard('tavern', 'cha', 22, 'Таверна: Харизма +2, до 22'),
  ]);
  cardSpell(id, 'time-stop', 'карта «Мост»: столько раз, сколько выпало на 1к3', { n: 3, on: 'never' });
  cardSpell(id, 'gate', 'карта «Дверь»: столько раз, сколько выпало на 1к4, без материальных компонентов', { n: 4, on: 'never' });
  cardSpell(id, 'speak-with-plants', 'карта «Растение»: без ячейки раз в продолжительный отдых', { n: 1, on: 'long' });
  cardSpell(id, 'true-resurrection', 'карта «Гробница»: один раз в течение года, без ячейки и материальных компонентов', { n: 1, on: 'never' }, { cost: '1 h' });
}
{
  // в «Руководстве мастера» (стр. 162) это колода, из которой тянут; в BMT у каждой карты ещё и своё свойство
  const id = 'deck-of-many-things';
  put(id, { when: 'held' });
  add(id, 'Тянуть карту', 'action', 'сначала объявите, сколько карт тянете; каждую берите не позже часа после прошлой, иначе остальные взлетят и сработают разом. Что делает карта — в описании вещи. В колоде из 13 карт нет Визиря, Кометы, Судьбы, Драгоценности, Когтей, Идиота, Тюрьмы, Равновесия и Дурака', {
    roll: '1d22', table: cards('Визирь, Солнце, Луна, Звезда, Комета, Судьба, Трон, Ключ, Рыцарь, Драгоценность, Когти, Пустота, Огонь, Череп, Идиот, Тюрьма, Руины, Эвриала, Плут, Равновесие, Дурак, Шут'),
  });
  gifts(id, [
    ...ABS.map(([a, w]) => abCard('star', a, 24, `Звезда: ${w} +2, до 24`)),
    { id: 'throne', n: 'Трон: Убеждение, двойной бонус мастерства', mods: [{ k: 'skill.prof.persuasion' }, { k: 'skill.exp.persuasion' }] },
    ...[2, 3, 4, 5].map((n) => ({ id: `idiot-${n}`, n: `Идиот: Интеллект −${n} (1к4 + 1)`, mods: [{ k: 'ab.int', v: -n }] })),
    { id: 'euryale', n: 'Эвриала: −2 к спасброскам', mods: [{ k: 'save.all', v: -2 }] },
  ]);
  cardSpell(id, 'wish', 'карта «Луна»: столько раз, сколько выпало на 1к3', { n: 3, on: 'never' });
}
{
  const id = 'deck-of-several-things';
  put(id, { when: 'held' });
  add(id, 'Тянуть карту', 'action', 'сначала объявите, сколько карт тянете; каждую берите не позже часа после прошлой, иначе остальные взлетят и сработают разом. Что делает карта — в описании вещи', {
    roll: '1d22', table: cards('Визирь, Солнце, Луна, Звезда, Комета, Судьба, Трон, Ключ, Рыцарь, Драгоценность, Когти, Пустота, Огонь, Череп, Идиот, Тюрьма, Руины, Эвриала, Плут, Равновесие, Дурак, Шут'),
  });
  gifts(id, [
    ...ABS.map(([a, w]) => ({ id: `star-${a}`, n: `Звезда: ${w} +1, до 24`, mods: [{ k: `ab.${a}`, v: 1 }, { k: `ab.${a}.cap`, v: 24 }] })),
    { id: 'throne', n: 'Трон: Убеждение, двойной бонус мастерства', mods: [{ k: 'skill.prof.persuasion' }, { k: 'skill.exp.persuasion' }] },
    ...[2, 3, 4, 5].map((n) => ({ id: `idiot-${n}`, n: `Идиот: Интеллект −${n} (1к4 + 1)`, mods: [{ k: 'ab.int', v: -n }] })),
    { id: 'euryale', n: 'Эвриала: −1 к спасброскам', mods: [{ k: 'save.all', v: -1 }] },
  ], 'карта действует до конца приключения: выберите её, и числа героя изменятся. Разные карты действуют вместе');
}
{
  const id = 'deck-of-wonder';
  fix(id, 'b1', { roll: '1d22', table: cards('Канцлер, День, Ночь, Рассвет, Сумерки, Судьба, Корона, Замок, Чемпион, Монета, Стервятник, Хаос, Порядок, Начало, Тайна, Изоляция, Конец, Чудовище, Нож, Справедливость, Студент, Шалость') });
  gifts(id, [
    { id: 'champion', n: 'Чемпион: +1 к атаке и урону оружием, 8 часов', mods: [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }] },
    { id: 'dawn', n: 'Рассвет: бонус мастерства к инициативе, 8 часов', mods: [{ k: 'init', v: 'pb' }] },
    { id: 'day', n: 'День: +1 к спасброскам до продолжительного отдыха', mods: [{ k: 'save.all', v: 1 }] },
    { id: 'night', n: 'Ночь: тёмное зрение 300 футов, 8 часов', mods: [{ k: 'sense.darkvision', v: 300 }] },
    ...dmgCard('chaos', 'Хаос, сопротивление', 'res', FIVE),
    ...dmgCard('order', 'Порядок, сопротивление', 'res', [['force', 'силовое поле'], ['necro', 'некротическая энергия'], ['poi', 'яд'], ['psy', 'психический урон'], ['rad', 'излучение']]),
    ...[['wis', 'Мудрость'], ['int', 'Интеллект'], ['cha', 'Харизма']].map(([a, w]) => ({ id: `student-${a}`, n: `Студент: владение спасброском, ${w}`, mods: [{ k: `save.prof.${a}` }] })),
    { id: 'dusk', n: 'Сумерки: помеха на инициативу до продолжительного отдыха', mods: [{ k: 'dis.init' }] },
    { id: 'monster', n: 'Чудовище: −1к4 к спасброскам до продолжительного отдыха', mods: [{ k: 'save.all', v: '-1d4' }] },
    { id: 'mystery', n: 'Тайна: помеха на спасброски Интеллекта, 1 час', mods: [{ k: 'dis.save', if: 'ab:int' }] },
  ], 'карта действует часами или днями, срок назван: выберите её, и числа героя изменятся, а вышел срок — снимите эффект. Разные карты действуют вместе');
  add(id, 'Карта «Начало»', 'special', 'карта вытянута: хиты и максимум хитов больше на 2к10, максимум на 8 часов', { roll: '2d10', tgt: { n: 1, self: 'only' }, eff: { dur: '8 h', keep: true, grow: true, mods: [{ k: 'hp.max', v: 'n' }] } });
  add(id, 'Карта «Конец»', 'special', 'карта вытянута: вам 2к10 урона некротической энергией, и максимум хитов меньше на столько же (но не ниже 10) до продолжительного отдыха или «Снятия проклятья»', { hurts: { d: '2d10', t: 'necro' }, eff: { dur: 'disp', end: 'rest-long', keep: true, mods: [{ k: 'hp.max', v: '-n' }] } });
  add(id, 'Карта «Судьба»', 'special', 'карта вытянута: первый раз, когда урон опустил бы вас до 0 хитов, остаётся 1', { eff: { dur: 'disp', acts: [{ id: `${id}-destiny`, n: 'Судьба: остаться на 1 хите', cost: 'free', when: 'zero', use: { n: 1, on: 'never' }, hook: 'relentless', note: 'один раз; потом снимите эффект карты' }] } });
  add(id, 'Карта «Справедливость»', 'special', 'карта вытянута: 8 часов вы уравниваете броски', { eff: { dur: '8 h', acts: [{ id: `${id}-justice`, n: 'Справедливость: без преимущества и помехи', cost: 'reaction', when: 'adv-roll', range: 60, note: 'бросок к20 ваш или существа в 60 футах: преимущество и помеха на него не действуют' }] } });
  cardSpell(id, 'augury', 'карта «Канцлер»: один раз за 8 часов, без материальных компонентов', { n: 1, on: 'never' });
  cardSpell(id, 'friends', 'карта «Корона»: вы знаете этот заговор', null);
  cardSpell(id, 'knock', 'карта «Замок»: столько раз, сколько выпало на 1к3', { n: 3, on: 'never' });
}
put('deck-of-oracles', { when: 'held' });
add('deck-of-oracles', 'Погадать на день', '10 min', 'закончили продолжительный отдых: запишите выпавшее, ближайшие 8 часов один раз оно заменит чужой бросок к20', { when: 'rest-long', use: { n: 1, on: 'long' }, roll: '1d20' });
fix('deck-of-wild-cards', 'b1', { range: 30, note: 'случайная карта, бросок атаки по Ловкости; масть решает к4. Урон масти — кнопкой рядом. Карта сразу возвращается в колоду', eff: { dur: '1 round', end: 'turn-end', acts: [
  { id: 'deck-of-wild-cards-fire', n: '♣ Взрыв огня', cost: 'free', save: { ab: 'dex', dc: 15 }, dmg: [{ d: '2d8', t: 'fire' }], note: 'цель и все в 5 футах от неё; успех — урона нет' },
  { id: 'deck-of-wild-cards-elec', n: '♦ Молнии вокруг цели', cost: 'free', dmg: [{ d: '1d6', t: 'elec' }], note: 'цель провалила спасбросок Ловкости Сл 15: она ослеплена до конца вашего следующего хода, а все в 10 футах от неё получают урон' },
  { id: 'deck-of-wild-cards-cold', n: '♥ Лёд', cost: 'free', save: { ab: 'con', dc: 15 }, dmg: [{ d: '1d10', t: 'cold' }], note: 'урон в любом случае; провал — ещё и опутана до конца вашего следующего хода' },
  { id: 'deck-of-wild-cards-force', n: '♠ Удар силы', cost: 'free', save: { ab: 'str', dc: 15 }, dmg: [{ d: '1d6', t: 'force' }], note: 'цель и все в 5 футах: урон в любом случае; провал — ещё и падают ничком' },
] } });

// ——— Д ———
{
  const id = 'dekella-bident-of-thassa';
  add(id, 'Благословение глубин', 'special', 'вы почитаете богиню моря, набожность 10 или больше: дышите под водой и плаваете со скоростью 60 футов', { eff: { dur: 'disp', mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 60 }] } });
  add(id, 'Власть над морем', 'action', 'море в миле от вас: сильный ветер, ливень и жестокие волны либо, наоборот, шторм стихает. Через час погода прежняя', { use: { n: 1, on: 'dusk' } });
  cast(id, 'dominate-monster', { use: { n: 1, on: 'dusk' }, dc: 18, note: 'только зверь или чудовище, которое от природы плавает' });
  cast(id, 'true-polymorph', { use: { n: 1, on: 'dusk' }, dc: 18, note: 'только существо, и только в вид, который от природы плавает' });
}
add('delvers-claws', 'Воззвать к руне', 'action', 'выберите, сколько костей хитов потратить, не больше бонуса мастерства', { use: DAWN, pay: [{ hd: 'n', min: 1, max: 'pb' }], tgt: { n: 1, self: 'only' }, heal: '(n)d(die) + mod.con' });
{
  const id = 'demonomicon-of-iggwilv';
  put(id, { mods: [{ k: 'check.exp.int', if: 'vs:demon' }, { k: 'skill.exp.survival', if: 'vs:demon' }] });
  for (const s of ['magic-circle', 'planar-binding', 'magic-jar', 'planar-ally']) fix(id, `cast-${s}`, { cost: 'action' });
  fix(id, 'cast-magic-circle', { slot: 9, note: 'круг только против исчадий: действует как от ячейки 9 круга, и исчадие спасается с помехой' });
  fix(id, 'cast-planar-binding', { slot: 9, note: 'по исчадию: действует как от ячейки 9 круга, и оно спасается с помехой' });
  fix(id, 'cast-plane-shift', { note: 'только на слои Бездны' });
  add(id, 'Своё заклинание по исчадию', 'free', 'накладываете «Магический круг» только против исчадий или «Планарные узы» на исчадие: заклинание действует как от ячейки 9 круга, а тратится ваша; исчадие спасается с помехой', { when: 'cast', if: 'spell:magic-circle|planar-binding', alter: [{ k: 'slot.as', v: 9 }, { k: 'save.dis', v: 1 }] });
  add(id, 'Заточить исчадие', 'action', 'держа книгу: видимое исчадие в магическом круге спасается с помехой. Провал — оно заперто на пустой странице книги. Страниц всего 10', { use: DAWN, save: { ab: 'cha', dc: 20 } });
}
fix('devotees-censer', 'm1', { eff: { dur: '1 min', turn: { heal: '1d4' } }, note: 'минуту облако на 10 футов вокруг кистеня: в начале каждого вашего хода вы и все в облаке восстанавливаете по 1к4 хитов. Вам прибавится само' });
add('dimensional-loop', 'Сложить пространство', 'free', 'выберите видимое место в 60 футах: до конца хода оно будто в 5 футах от вас. Можно шагнуть туда без провоцированных атак, бить туда рукопашной, брать оттуда вещи', { use: DAWN });
fix('voyager-staff', 'cast-misty-step', { cost: 'action' });
add('docent', 'Жизнеобеспечение', 'free', 'конец вашего хода с 0 хитов: проверка Медицины самого шара. Итог 10 и больше — вы стабилизированы', { when: 'turn-end', if: 'hp:zero', roll: '1d20 + 6' });
fix('documancy-satchel', 'cast-comprehend-languages', { note: 'с 3 ранга: действием достаёте свиток, следующим действием читаете его; через 10 минут свиток исчезает' });
fix('donjon-card', 'b1', { range: 30 });
spellbook('duplicitous-manuscript', 'p1', 'illusion', ['hallucinatory-terrain', 'major-image', 'mirror-image', 'mislead', 'nystuls-magic-aura', 'phantasmal-force', 'silent-image']);
put('duskcrusher', { weapon: { cat: 'martial', range: 'melee', d: '1d8', vers: '1d10', t: 'rad', props: ['versatile'] } });
add('duskcrusher', 'Зажечь навершие', 'bonus', 'из стержня вырастает молот из света: светит солнечным светом, ярко на 15 футов и тускло ещё на 15. Без навершия это просто стержень: не бейте им и не колдуйте. Погасить — действием');

/** Симбионт: снять нельзя, пока на вас не подействует заклинание, снимающее проклятие. @param {string} id @param {string} it кто @param {any} [more] */
const symbiont = (id, it, more = {}) => put(id, { curse: { lock: ['attune', 'wear'], note: `${it}: снять и прервать настройку нельзя, пока на вас не подействует заклинание, снимающее проклятие` }, ...more });
symbiont('dyrrns-tentacle-whip', 'кнут врос вам в руку', { mods: [{ k: 'dis.attack', if: 'with:dyrrns-tentacle-whip & target:aberration' }] });
add('dyrrns-tentacle-whip', 'Выпало 20: ошеломить', 'free', 'на к20 этой атаки выпало 20: цель ошеломлена до конца своего следующего хода', { when: 'crit', if: 'with:dyrrns-tentacle-whip' });
add('dyrrns-tentacle-whip', 'Спрятать или достать', 'bonus', 'кнут втягивается в руку или выходит из неё');
put('ear-horn-of-hearing', { when: 'held' });

// ——— Э ———
symbiont('earworm', 'червь сросся с вашим черепом', { mods: [{ k: 'lang.deep' }] });
fix('earworm', 'cast-detect-thoughts', { note: 'всё, что вы узнали, червь передаёт ближайшему дейлкиру, сразу или через других червей' });
add('elemental-essence-shard', 'Какая стихия?', 'free', 'бросьте один раз, когда нашли осколок, и возьмите в сумку осколок этой стихии: у него есть свои кнопки', { roll: '1d4', table: [[1, 1, 'воздух'], [2, 2, 'земля'], [3, 3, 'огонь'], [4, 4, 'вода']] });
/** Осколок чародея: свойство срабатывает, когда к заклинанию применили метамагию. @param {string} id @param {any} p */
const shard = (id, p) => fix(id, 'b2', { when: 'cast', ...p });
shard('elemental-essence-shard-air', {});
shard('elemental-essence-shard-earth', { eff: { dur: '1 round', end: 'turn-start', ask: 'сопротивление какому урону?', pick: Object.entries({ acid: 'Кислота', blunt: 'Дробящий', cold: 'Холод', fire: 'Огонь', force: 'Силовое поле', elec: 'Электричество', necro: 'Некротическая энергия', pierce: 'Колющий', poi: 'Яд', psy: 'Психический', rad: 'Излучение', slash: 'Рубящий', snd: 'Звук' }).map(([t, n]) => ({ id: t, n, mods: [{ k: `res.${t}` }] })) } });
shard('elemental-essence-shard-fire', {});
shard('elemental-essence-shard-water', {});
shard('far-realm-shard', { range: 30, note: 'вы применили метамагию к заклинанию, держа или нося осколок: щупальце бьёт видимое существо в 30 футах. Провал — урон и страх перед вами до начала вашего следующего хода' });
put('elven-thrower', { mods: [
  { k: 'dmg.dice.weapon', v: '1d8', t: 'pierce', if: 'with:elven-thrower & atk:throw' },
  { k: 'dmg.dice.weapon', v: '1d8', t: 'pierce', if: 'with:elven-thrower & atk:throw & target:giant' },
  { k: 'weapon.returns' },
] });
{
  const id = 'ephixis-bow-of-nylea';
  const DUSK = { n: 1, on: 'dusk' };
  fix(id, 'cast-awaken', { n: 'Стрела весны: Пробуждение разума', cost: 'action', use: DUSK, dc: 18, noConc: true, spellDur: '8 h', note: 'выстрел в видимого зверя или растение в 320 футах: нужно попасть, урона нет, пробуждение на 8 часов' });
  add(id, 'Стрела лета', 'action', 'видимое свободное место на земле в 320 футах, без броска атаки: появляется рысь с числами тигра. Понимает ваши слова, ходит сразу после вас, через час исчезает', { use: DUSK, range: 320, summon: { creature: 'tiger', turn: 'after-me' }, eff: { dur: '1 h' } });
  fix(id, 'cast-wall-of-thorns', { use: DUSK, dc: 18, note: 'стрела осени: видимое место на земле в 320 футах, без броска атаки' });
  fix(id, 'cast-ice-storm', { use: DUSK, dc: 18, note: 'стрела зимы: видимое место в 320 футах, без броска атаки' });
}
fix('euryale-card', 'b1', { range: 30 });
add('euryales-aegis', 'Каменящий взгляд', 'bonus', 'видимое существо в 30 футах. Провал — опутано, тело каменеет; в начале своего следующего хода спасается ещё раз: провал — окаменело на 24 часа, успех — свободно', { use: DAWN, range: 30, save: { ab: 'con', dc: 20 } });
for (const s of ['fireball', 'lightning-bolt']) fix('failed-experiment-wand', `cast-${s}`, { note: 'какое из двух заклинаний вылетит, решает случай: бросьте к2, 1 — зелёный Огненный шар, 2 — синяя Молния' });
fix('far-gear', 'cast-bane', { note: 'на любое число существ в пределах дальности, на минуту' });
put('far-gear', { dropActs: ['far-gear-cast-conjure-celestial'] });
add('far-gear', 'Чужой союзник', '1 min', 'как «Призыв небожителя», но без концентрации и приходит аберрация с опасностью не выше 4: какая, решает мастер. Слушается ваших слов', { use: DAWN, eff: { dur: '1 h' } });
put('fate-cutter-shears', { drop: ['crit.range'] });
add('fate-cutter-shears', 'Обрезать нити', 'free', 'попали ножницами по существу: до конца его продолжительного отдыха любые атаки по нему, и ваши, и чужие, критуют на 19 и 20', { when: 'my-hit', if: 'with:fate-cutter-shears', use: DAWN, eff: { dur: '24 h', foe: {}, mods: [{ k: 'crit.range', v: 19, if: 'foe:fate-cutter-shears-k1' }] } });
fix('fates-card', 'm1', { range: 30 });
fix('feather-token', 'use', { when: 'fall' });

// ——— Ф ———
{
  // Осколок Страны Фей: таблица та же, что у чародея (книга игрока); происхождение «Дикая магия» снимает «раз до рассвета»
  const table = SURGE_ROWS.map((r) => [r.lo, r.hi, r.note ? `${r.n}: ${r.note}` : r.n]);
  const note = 'вы применили метамагию к заклинанию, держа или нося осколок: бросок по таблице волн дикой магии. Выпало заклинание — метамагия на него не действует, концентрация не нужна, длится полностью';
  fix('feywild-shard', 'b2', { when: 'cast', use: DAWN, roll: '1d100', table, note });
  put('feywild-shard', { mods: [{ k: 'free.feywild-shard-b2', if: 'own:wild-magic-surge' }] });
}
put('finders-goggles', { mods: [{ k: 'skill.insight', v: '1d4' }] });
fix('finders-goggles', 'cast-locate-creature', { check: { skill: 'insight', dc: 13 }, note: 'осмотрите предмет: Сл 13 + число дней с последнего касания. Успех — узнаёте вид того, кто касался его последним, и сразу ищете его; провал — попытка до рассвета потрачена' });
put('flail-of-tiamat', { mods: [{ k: 'dmg.dice.weapon', v: '5d4', t: ['acid', 'cold', 'fire', 'elec', 'poi'] }] });
add('flail-of-tiamat', 'Дыхание пяти голов', 'action', 'держа цеп, скажите слово; вид урона один, на выбор', { use: DAWN, area: { shape: 'cone', size: 90 }, save: { ab: 'dex', dc: 18, half: true }, dmg: [{ d: '14d6', t: ['acid', 'cold', 'fire', 'elec', 'poi'] }] });
fix('flying-chariot', 'l1', { cost: 'free' });
fix('fool-card', 'm1', { range: 30 });
spellbook('fulminating-treatise', 'p1', 'evocation', ['contingency', 'fireball', 'gust-of-wind', 'leomunds-tiny-hut', 'magic-missile', 'thunderwave', 'wall-of-force']);

// ——— Г ———
put('galders-bubble-pipe', { when: 'held' });
add('galders-bubble-pipe', 'Паровой мефит', 'action', 'держа трубку: дружелюбен к вам, слушается слов, ходит в свою очередь. Через минуту или закончив ход дальше 60 футов от трубки исчезает', { pay: [{ charges: 3 }], summon: { creature: 'steam-mephit', turn: 'own-init' }, eff: { dur: '1 min' } });
fix('ghost-step-tattoo', 'p1', {
  eff: { dur: 'next-turn-end', mods: [
    ...['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}`, if: 'vs:nonmagical' })), { k: 'cimm.grappled' }, { k: 'cimm.restrained' },
  ] },
  note: 'сквозь существ и предметы проходите как по труднопроходимой местности. Закончили ход внутри предмета — вы получаете 1к10 урона силовым полем; эффект кончился внутри — вас выталкивает в свободное место, 1к10 за каждые 5 футов',
});
{
  const id = 'glowrune-pigment';
  // действует только одна руна: новая ложится вместо прежней
  const rune = (/** @type {string} */ a, /** @type {any} */ p) => fix(id, a, { cost: '10 min', ...p });
  rune('l1', { eff: { id: `${id}-rune`, dur: '8 h' } });
  rune('l2', { eff: { id: `${id}-rune`, dur: '8 h', mods: [{ k: 'adv.death' }] }, tgt: { n: 1, self: true } });
  rune('l3', { eff: { id: `${id}-rune`, dur: '8 h', mods: [{ k: 'sense.darkvision.or', v: 30 }] } });
  rune('l4', { eff: { id: `${id}-rune`, dur: '8 h', mods: [{ k: 'cimm.prone' }, { k: 'adv.save-str' }, { k: 'adv.save-con' }] } });
  rune('l5', { eff: { id: `${id}-rune`, dur: '8 h', mods: [{ k: 'adv.save-dex', if: 'vs:damage' }] } });
}
fix('gold-canary-figurine-of-wondrous-power', 'b1', { range: 60 });
fix('gold-canary-figurine-of-wondrous-power', 'b2', { range: 60, if: 'hp:half' });
keyrune('golgari-keyrune', 'giant-scorpion', 'гигантским скорпионом на срок до 6 часов', '6 h', '36 часов', 'Интеллект 4; в 60 футах говорит с вами мыслями, но почти только о проходящей мимо добыче. ');
add('grasping-whip', 'Подтянуть', 'free', 'попали кнутом по существу или предмету не больше Большого: вместо урона он сдвигается на 5 футов к вам', { when: 'my-hit', if: 'with:grasping-whip' });
{
  const holds = ['alarm', 'antimagic-field', 'bigbys-hand', 'blight', 'charm-person', 'confusion', 'control-weather', 'create-undead', 'detect-thoughts', 'enlarge-reduce', 'fear', 'foresight', 'gaseous-form',
    'glyph-of-warding', 'legend-lore', 'leomunds-tiny-hut', 'mass-suggestion', 'mislead', 'misty-step', 'mordenkainens-faithful-hound', 'prismatic-spray', 'ray-of-enfeeblement', 'silent-image', 'teleport', 'thunderwave'];
  for (const s of ['dormant', 'awakened', 'exalted']) spellbook(`grimoire-infinitus-${s}`, '', undefined, holds);
}
{
  const LANGS = [{ k: 'lang.abyssal' }, { k: 'lang.infernal' }];
  const hit = (/** @type {string} */ id) => ({ id: `${id}-hit`, n: 'Сокрушить', cost: 'free', when: 'my-hit', if: `with:${id}`, dmg: [{ d: '2d6', t: 'blunt' }], hurts: { d: '1d6', t: 'psy' }, note: 'по желанию; за это вы сами получаете 1к6 психического урона: хиты уменьшатся сами' });
  const back = (/** @type {string} */ id) => act(id, 'Вернуть боль', 'reaction', 'с молотом в руках: видимое существо в 30 футах попало по вам атакой и получает столько же психического урона, сколько получили вы', { when: 'hit', use: DAWN, range: 30 });
  const LIE = { k: 'adv.skill-insight', if: 'vs:lie' };
  const BURROW = { k: 'speed.burrow', v: 'speed.walk' };
  put('grovelthrash-dormant', { mods: LANGS, dropActs: ['grovelthrash-dormant-hit'], acts: [hit('grovelthrash-dormant')] });
  put('grovelthrash-awakened', { mods: [...LANGS, LIE, BURROW], acts: [hit('grovelthrash-awakened'), back('grovelthrash-awakened')] });
  const id = 'grovelthrash-exalted';
  put(id, { mods: [...LANGS, LIE, BURROW, { k: 'dmg.dice.weapon', v: '2d6', t: 'blunt', if: 'hp:half' }], acts: [hit(id), back(id)] });
  for (const s of ['earthquake', 'meld-into-stone', 'stone-shape']) fix(id, `cast-${s}`, { pay: undefined, use: DAWN, dc: 17 });
}
keyrune('gruul-keyrune', 'rhinoceros', 'кератоком (числа носорога) на час', '1 h', '36 часов');

// ——— Х ———
{
  // +3 даёт не сам молот, а круг рун: вне круга это волшебный молот без бонуса
  const id = 'hammer-of-runic-focus';
  put(id, { drop: ['atk.weapon', 'dmg.weapon'] });
  fix(id, 'p1', { note: 'удар о землю: круг рун радиусом 15 футов на минуту. Вышли из круга — +3 нет, снимите эффект; новый круг гасит прежний, убрать его можно бонусным действием', eff: { dur: '1 min', mods: [{ k: 'atk.weapon', v: 3, if: `with:${id}` }, { k: 'dmg.weapon', v: 3, if: `with:${id}` }] } });
}
put('harkons-bite', { curse: { lock: ['attune', 'wear'], end: 'spell', note: 'ожерелье не снять, пока его не снимет сам хозяин или на вас не наложат «Снятие проклятья». Надевший или снявший его заражён ликантропией волка-оборотня до рассвета после ближайшего полнолуния; ожерелье ещё на вас — всё сначала' } });
put('harp-of-gilded-plenty', { when: 'carried', mods: [{ k: 'roll.min.check', v: 10, if: 'ab:cha' }] });
cast('harp-of-gilded-plenty', 'heroes-feast', { cost: '10 min', note: '10 минут игры на арфе; снова не раньше чем через 1к10 + 10 дней' });
spellbook('heart-weavers-primer', 'p1', 'enchantment', ['antipathy-sympathy', 'charm-person', 'dominate-person', 'enthrall', 'hypnotic-pattern', 'modify-memory', 'suggestion']);
add('helm-of-perfect-potential', 'Стрела стихийного хаоса', 'bonus', 'видимое существо; вид урона на выбор', { range: 90, save: { ab: 'dex', dc: 20, half: true }, dmg: [{ d: '4d6', t: ['acid', 'cold', 'fire', 'elec', 'snd'] }] });
for (const s of ['conjure-elemental', 'tsunami']) fix('helm-of-perfect-potential', `cast-${s}`, { cost: 'action' });
{
  const id = 'helm-of-the-gods';
  const GODS = /** @type {[string, string, string][]} */ ([
    ['athreos', 'Атреос', 'protection-from-evil-and-good'], ['ephara', 'Эфара', 'sanctuary'], ['erebos', 'Эреб', 'inflict-wounds'], ['heliod', 'Гелиод', 'guiding-bolt'], ['iroas', 'Ироас', 'heroism'],
    ['karametra', 'Карамета', 'goodberry'], ['keranos', 'Керанос', 'thunderous-smite'], ['klothys', 'Клотис', 'entangle'], ['kruphix', 'Крафикс', 'dissonant-whispers'], ['mogis', 'Могис', 'hellish-rebuke'],
    ['nylea', 'Нилея', 'faerie-fire'], ['pharika', 'Фарика', 'lesser-restoration'], ['phenax', 'Фенакс', 'charm-person'], ['purphoros', 'Пурфорос', 'searing-smite'], ['thassa', 'Тасса', 'identify'],
  ]);
  add(id, 'Помолиться богу', 'special', 'закончили продолжительный отдых в шлеме: он хранит заклинание этого бога, прежнее стирается. Каждое накладывание тратит заряд', {
    when: 'rest-long',
    eff: { dur: 'disp', ask: 'Какому богу помолиться?', pick: GODS.map(([g, n]) => ({ id: g, n })), acts: GODS.map(([g, , spell]) => ({ id: `${id}-cast-${spell}`, way: g, cost: ['thunderous-smite', 'searing-smite', 'sanctuary'].includes(spell) ? 'bonus' : spell === 'hellish-rebuke' ? 'reaction' : spell === 'identify' ? '1 min' : 'action', ...(spell === 'hellish-rebuke' ? { when: 'damage' } : {}), spell, pay: [{ charges: 1 }], dc: 13 })) },
  });
}
for (const [s, n] of /** @type {[string, number][]} */ ([['dormant', 1], ['awakened', 2], ['exalted', 3]])) {
  // в чужом облике доспех остаётся с героем: его КД и +1/+2/+3 к ударам облика
  const id = `hide-of-the-feral-guardian-${s}`;
  const MIND = { formKind: 'shapes', dc: undefined };
  put(id, { inForm: true, mods: ['atk.melee', 'dmg.melee'].map((k) => ({ k, v: n, if: 'form:wild|poly|shapes|shape' })) });
  fix(id, 'cast-polymorph', { n: 'Облик гигантской совы', ...MIND, tgt: { self: 'only' }, set: { creature: 'giant-owl' }, note: 'на себя; Интеллект, Мудрость и Харизма остаются вашими, доспех действует и в облике' });
  if (n > 1) put(id, { acts: [{ id: `${id}-bear`, n: 'Облик пещерного медведя', cost: 'action', spell: 'polymorph', pay: [{ res: `${id}-cast-polymorph` }], formKind: 'shapes', tgt: { self: 'only' }, set: { creature: 'cave-bear' }, note: 'вместо совы, та же попытка до рассвета' }] });
}

// ——— И ———
{
  // ключ и есть кинжал +1: пока он в руке, им бьют и бросают
  put('infiltrators-key-dormant', { when: 'held' });
  for (const s of ['awakened', 'exalted']) {
    const id = `infiltrators-key-${s}`;
    put(id, { when: 'held', base: { cat: 'weapon', of: ['dagger'] } });
    put(id, { mods: [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'weapon.returns' }] });
    add(id, 'Ключ или кинжал', 'bonus', 'ключ в руке становится кинжалом +1 или снова ключом. Брошенный кинжал сразу возвращается в руку');
  }
  add('infiltrators-key-exalted', 'Проём', 'bonus', 'коснитесь ключом пола, стены или потолка толщиной до 5 футов: проём до 10 на 10 футов держится, пока ключ не пройдёт сквозь него', { use: DAWN });
}
/** Какой язык дала вещь (выбирает мастер). */
const langPick = () => ANY_LANGS.filter((k) => k !== 'common').map((k) => ({ id: k, n: /** @type {Record<string, string>} */ (LANGS)[k], mods: [{ k: `lang.${k}` }] }));
put('ioun-stone-language-knowledge', { when: 'worn' });
add('ioun-stone-language-knowledge', 'Какой язык', 'special', 'язык называет мастер; кончилась настройка или камень убран — снимите эффект', { eff: { dur: 'disp', ask: 'Какой язык знает камень?', pick: langPick() } });
put('jester-card', { when: 'held' });
add('jesters-mask', 'Вверх тормашками', 'free', 'на к20 выпала 1: считайте, что выпало 20', { when: ['fail-check', 'fail-save', 'miss'], use: DAWN, hook: 'roll-twenty', nat: 1 });
fix('key-card', 'cast-knock', { use: undefined, pay: [{ charges: 1 }], note: 'само заклинание не издаёт звука' });
put('key-card', { when: 'held', magic: { charges: { max: 5, on: 'dawn', back: '5' } } });

// ——— К–Л ———
add('khrusor-spear-of-heliod', 'Благословение рассвета', 'special', 'вы почитаете бога солнца, набожность 3 или больше: каждый рассвет 15 временных хитов', { use: DAWN, thp: '15', tgt: { n: 1, self: 'only' } });
fix('knight-card', 'b1', { range: 60 });
symbiont('kyrzins-ooze', 'слизь внутри вас');
add('lash-of-immolation', 'Крит: огненные путы', 'free', 'критическое попадание этой плетью: цель ещё и опутана до начала вашего следующего хода', { when: 'crit', if: 'with:lash-of-immolation' });
for (const [s, dc] of /** @type {[string, number][]} */ ([['dormant', 13], ['awakened', 15], ['exalted', 17]])) {
  const id = `lash-of-shadows-${s}`;
  const hit = { hitOne: id, when: 'my-hit', if: `with:${id}`, save: { ab: 'con', dc } };
  put(id, { mods: [{ k: 'lang.abyssal' }, { k: 'lang.draconic' }] });
  add(id, 'Яд: Змеиный яд', 'free', 'попали плетью; этот яд без ограничения', { ...hit, save: { ...hit.save, half: true }, dmg: [{ d: '3d6', t: 'poi' }] });
  add(id, 'Яд: Мёртвые глаза', 'free', 'попали плетью: провал — цель отравлена на час и, пока отравлена, ослеплена', { ...hit, use: DAWN });
  if (dc >= 15) add(id, 'Яд: Кровь упыря', 'free', 'попали плетью: провал — цель отравлена на минуту и, пока отравлена, парализована; в конце каждого своего хода спасается ещё раз', { ...hit, use: DAWN });
  if (dc >= 17) add(id, 'Яд: Слёзы кокатриса', 'free', 'попали плетью: провал — цель каменеет и опутана; в конце своего следующего хода спасается ещё раз: успех — свободна, провал — окаменела на 24 часа', { ...hit, use: DAWN });
}
{
  const id = 'leather-golem-armor';
  put(id, { mods: [{ k: 'immune.form' }] });
  add(id, 'Поглощение молний', 'free', 'вы получили урон электричеством', { when: 'damage', if: 'type:elec', thp: '5', tgt: { n: 1, self: 'only' } });
  add(id, 'Боязнь огня', 'free', 'проклятие: вы получили урон огнём', { when: 'damage', if: 'type:fire', eff: { dur: 'next-turn-end', mods: [{ k: 'dis.attack' }, { k: 'dis.check' }] } });
  add(id, 'По вам крит: берсерк?', 'free', 'проклятие: берсерк в каждый свой ход бьёт ближайшее видимое существо, а если дойти не до кого — предмет; доспех не снять. Кончается, когда вы недееспособны или вас успокоили магией либо Убеждением Сл 15', { when: 'hit', roll: '1d6', table: [[1, 5, 'обошлось'], [6, 6, 'вы впадаете в ярость берсерка']] });
}
spellbook('libram-of-souls-and-flesh', 'p1', 'necromancy', ['animate-dead', 'circle-of-death', 'false-life', 'finger-of-death', 'speak-with-dead', 'summon-undead', 'vampiric-touch']);
fix('libram-of-souls-and-flesh', 'p2', { eff: { dur: '10 min', end: 'harm' } });
add('lifewell-tattoo', 'Защита жизни', 'auto', 'хиты опустились бы до 0: остаётся 1', { when: 'zero', use: DAWN, hook: 'relentless' });
{
  const id = 'living-gloves';
  const ART = /** @type {[string, string][]} */ ([['alchemists-supplies', 'алхимика'], ['potters-tools', 'гончара'], ['calligraphers-supplies', 'каллиграфа'], ['masons-tools', 'каменщика'], ['cartographers-tools', 'картографа'],
    ['leatherworkers-tools', 'кожевника'], ['smiths-tools', 'кузнеца'], ['brewers-supplies', 'пивовара'], ['carpenters-tools', 'плотника'], ['cooks-utensils', 'повара'], ['woodcarvers-tools', 'резчика по дереву'], ['tinkers-tools', 'ремонтника'],
    ['cobblers-tools', 'сапожника'], ['glassblowers-tools', 'стеклодува'], ['weavers-tools', 'ткача'], ['painters-supplies', 'художника'], ['jewelers-tools', 'ювелира']]);
  const MUS = /** @type {[string, string][]} */ ([['drum', 'Барабан'], ['viol', 'Виола'], ['bagpipes', 'Волынка'], ['lyre', 'Лира'], ['lute', 'Лютня'], ['horn', 'Рожок'], ['pan-flute', 'Свирель'], ['flute', 'Флейта'], ['dulcimer', 'Цимбалы'], ['shawm', 'Шалмей']]);
  const tool = (/** @type {string} */ t) => [{ k: `prof.tool.${t}` }, { k: `tool.exp.${t}` }];
  symbiont(id, 'перчатки срослись с кожей', { dropActs: [`${id}-l2`, `${id}-l3`] });
  fix(id, 'l1', { cost: 'special', note: 'выбирают один раз, при настройке: владение и двойной бонус мастерства', eff: { dur: 'disp', ask: 'Какое владение дают перчатки?', pick: [
    { id: 'sleight', n: 'Ловкость рук', mods: [{ k: 'skill.prof.sleight' }, { k: 'skill.exp.sleight' }] },
    { id: 'thieves-tools', n: 'Воровские инструменты', mods: tool('thieves-tools') },
    ...ART.map(([t, n]) => ({ id: t, n: `Инструменты ${n}`, mods: tool(t) })),
    ...MUS.map(([t, n]) => ({ id: t, n, mods: tool(t) })),
  ] } });
}
fix('living-loot-satchel', 'b2', { use: { n: 5, on: 'dawn' } });
put('longbow-of-the-healing-hearth', { weapon: { cat: 'martial', range: 'ranged', d: '1d8', t: 'pierce', props: ['ammunition', 'heavy', 'two-handed'], rng: [150, 600] } });
fix('longbow-of-the-healing-hearth', 'p1', { cost: 'action', instead: 'attack', use: { n: 1, on: 'turn' }, range: 150 });
/** Учебник Стриксхейвена: к4 к проверке за заряд и заклинание 1 круга на день. @param {string} id @param {string} skills @param {string} lists @param {string[]} cls */
const primer = (id, skills, lists, cls) => {
  fix(id, 'p1', { when: 'check', hook: 'add-to-roll', note: `держа учебник: проверка ${skills}, сразу после броска к20` });
  add(id, 'Заклинание учебника', 'action', `в конце продолжительного отдыха вы изучили учебник и выбрали заклинание 1 круга из списка ${lists}: до следующего отдыха накладываете его один раз без ячейки, держа учебник`, { use: { n: 1, on: 'long' }, ab: ['int', 'wis', 'cha'], store: { lvl: 1, keep: true, time: true, cls } });
};
primer('lorehold-primer', 'Истории или Религии', 'жреца или волшебника', ['cleric', 'wizard']);
{
  const id = 'lubas-tarokka-of-souls';
  put(id, { when: 'held', mods: [{ k: 'conc.keep', if: 'school:divination' }] });
  fix(id, 'cast-scrying', { cost: 'action' });
  add(id, 'Игра судьбы', 'action', 'видимое существо в 15 футах: благо — час преимущество на атаки, проверки и спасброски, или горе — час помеха на всё это. Выпала высокая карта — её душа вырвалась: до её гибели у неё благо, а у вас и у первой цели горе. Эта душа уже на воле — бросьте снова', {
    use: { n: 2, on: 'dawn' }, range: 15, roll: '1d100',
    table: [...['Артефакт: пылающий череп', 'Зверь: привидение', 'Сломленный: банши', 'Тёмный властелин: вампир', 'Башня: мумия', 'Палач: рыцарь смерти', 'Призрак: призрак', 'Всадник: повелитель мумий', 'Невинный: призрак', 'Марионетка: мумия', 'Туманы: привидение', 'Ворон: порождение вампира', 'Провидец: вампир', 'Искуситель: порождение вампира'].map((n, i) => [i + 1, i + 1, `вырвалась душа. ${n}`]), [15, 100, 'никто не вырвался']],
  });
  add(id, 'На мне горе', 'special', 'душа вырвалась: пока её не уничтожат, у вас помеха', { eff: { dur: 'disp', mods: [{ k: 'dis.attack' }, { k: 'dis.check' }, { k: 'dis.save' }] } });
}
// мушкет без боеприпасов и без перезарядки, бьёт излучением
put('lucent-destroyer', { weapon: { cat: 'martial', range: 'ranged', d: '1d12', t: 'rad', props: ['ammunition', 'firearm', 'two-handed'], rng: [40, 120] } });
fix('luxon-beacon', 'l1', { cost: '1 min', note: 'коснуться маяка и сосредоточиться: 8 часов рядом с вами частица. Одна частица за раз', eff: { dur: '8 h', acts: [
  { id: 'luxon-beacon-roll', n: 'Частица: ещё один к20', cost: 'free', when: ['fail-check', 'fail-save', 'attack'], pay: [{ res: 'luxon-beacon-bead' }], hook: 'lucky', note: 'ещё один к20 к своей атаке, проверке или спасброску: выбираете, какой взять. Частица тратится' },
  { id: 'luxon-beacon-bead', n: 'Частица: атака по вам', cost: 'free', when: 'attacked', use: { n: 1, on: 'never' }, roll: '1d20', hook: 'add-to-roll', note: 'бросьте к20 и скажите мастеру, какой из двух взять: ваш или атакующего. Частица тратится' },
] } });
put('lyre-of-building', { when: 'held' });
fix('lyre-of-building', 'cast-fabricate', { cost: 'action' });

// ——— М ———
for (const [s, n, devils] of /** @type {[string, number, [string, string][]][]} */ ([
  ['dormant', 1, [['imp', 'Бес']]],
  ['awakened', 2, [['imp', 'Бес'], ['bearded-devil', 'Бородатый дьявол']]],
  ['exalted', 3, [['imp', 'Бес'], ['bearded-devil', 'Бородатый дьявол'], ['barbed-devil', 'Шипастый дьявол']]],
])) {
  const id = `mace-of-the-black-crown-${s}`;
  put(id, { mods: [{ k: 'lang.infernal' }, ...(n > 1 ? [{ k: 'res.poi' }] : []), ...(n > 2 ? [{ k: 'res.fire' }, { k: 'ignore.res.fire', if: `with:${id}` }] : [])] });
  if (n > 1) put(id, { acts: [{ id: `${id}-fire`, n: 'Зажечь булаву', cost: 'bonus', eff: { id: `${id}-fire`, dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: `${n}d6`, t: 'fire', if: `with:${id}` }] }, note: 'горит, пока не скажете слово снова или не выпустите из руки: светит ярко на 40 футов и тускло ещё на 40' }] });
  else fix(id, 'fire', { note: 'горит, пока не скажете слово снова или не выпустите из руки: светит ярко на 40 футов и тускло ещё на 40' });
  devils.forEach(([c, name], i) => put(id, { acts: [{ id: `${id}-${c}`, n: `Призвать: ${name}`, cost: 'action', ...(i ? { pay: [{ res: `${id}-imp` }] } : { use: DAWN }), summon: { creature: c, turn: 'own-init' }, eff: { dur: '10 min' }, note: 'держа булаву: дьявол дружелюбен к вам и спутникам, слушается слов, через 10 минут возвращается в Девять Преисподних. Один дьявол до рассвета' }] }));
}
fix('masque-charm', 'cast-disguise-self', { use: { n: 1, on: 'dusk' }, note: 'раскусить облик: Сл 13. Кончится и раньше, если снять булавку' });
put('masque-charm', { acts: [{ id: 'masque-charm-long', n: 'Маскировка на 6 часов', cost: 'action', spell: 'disguise-self', dc: 13, spellDur: '6 h', pay: [{ res: 'masque-charm-cast-disguise-self' }], note: 'вместо часа; когда заклинание кончится, булавка навсегда теряет магию' }] });
{
  const id = 'mastix-whip-of-erebos';
  const DUSK = { n: 1, on: 'dusk' };
  add(id, 'Кнут мёртвых', 'free', 'попали этим кнутом: вы восстанавливаете половину нанесённого им некротического урона', { when: 'my-dmg', if: `with:${id}`, drain: 'last-half', drainT: 'necro' });
  add(id, 'Удар на 300 футов', 'free', 'атакуете кнутом в свой ход: эта атака достаёт на 300 футов', { use: DUSK });
  cast(id, 'circle-of-death', { use: DUSK, dc: 18 });
  cast(id, 'dominate-monster', { use: DUSK, dc: 18, note: 'только нежить' });
}
fix('mimir', 'cast-legend-lore', { cost: 'action', dc: undefined, note: 'мимир парит рядом: узнанное он произносит вслух' });
// плеть разума работает только в руках мозгоеда (аберрация): у остальных это обычный кнут, и настроиться им нельзя
put('mind-lash', { magic: { by: { type: ['aberration'] } } });
add('mind-lash', 'Плеть разума', 'free', 'попали плетью. Провал: минуту помеха на спасброски Интеллекта, Мудрости и Харизмы, в конце каждого своего хода цель спасается ещё раз. Урон в любом случае', { when: 'my-hit', if: 'with:mind-lash', dmg: [{ d: '2d4', t: 'psy' }], save: { ab: 'wis', dc: 15, full: true } });
add('mistral-mantle', 'Порыв ветра', 'free', 'вы подошли на 5 футов к существу. Провал — урон, и оно падает ничком; одно существо не чаще раза за ход', { range: 5, save: { ab: 'dex', dc: 14 }, dmg: [{ d: '1d6', t: 'cold' }] });
{
  const id = 'mizzium-apparatus';
  const TABLES = [
    'Огненные ладони, Снаряд хаоса, Сверкающие брызги, Огонь фей, Туманное облако, Волна грома', 'Размытый образ, Порыв ветра, Раскалённый металл, Кислотная стрела, Палящий луч, Дребезги',
    'Ужас, Притвориться мёртвым, Огненный шар, Газообразная форма, Метель, Зловонное облако', 'Смятение, Призыв малых элементалей, Чёрные щупальца, Град', 'Оживление вещей, Облако смерти, Конус холода, Небесный огонь',
  ];
  fix(id, 'l1', { pay: [{ slot: 'any' }], check: { skill: 'arcana' }, note: 'заклинание из списка вашего класса, которого вы не знаете и не подготовили, со всеми компонентами. Проверка Магии: Сл 10 + удвоенный круг ячейки. Успех и провал — кнопками, которые появятся', eff: { dur: '1 min', acts: [
    { id: `${id}-ok`, n: 'Успех: наложить', cost: 'free', store: { keep: true }, note: 'ячейка уже потрачена; Сл и атака ваши' },
    ...TABLES.map((t, i) => ({ id: `${id}-bad${i + 1}`, n: `Провал: таблица ${i + 1} круга`, cost: 'free', roll: `1d${t.split(', ').length}`, table: cards(t), note: `вместо задуманного накладывается выпавшее${i === 4 ? '; эта же таблица для ячеек 6 круга и выше' : ''}` })),
  ] } });
  add(id, 'Незнакомый заговор', 'action', 'заговор из списка вашего класса, которого вы не знаете. Успех — заговор наложен, провал — ничего не происходит', { check: { skill: 'arcana', dc: 10 } });
}
put('moodmark-paint', { when: 'carried' });
add('moodmark-paint', 'Нанести узоры', '1 min', '8 часов узоры на лице показывают ваше настроение: кто вас видит, проверкой Проницательности Сл 10 узнаёт чувство и его главную причину; у тёмных эльфов преимущество', { pay: [{ item: 1 }], eff: { dur: '8 h' } });
// «Внушение» накладывает сама сфера, владелец ею не управляет
put('murgaxors-orb', { dropActs: ['murgaxors-orb-cast-suggestion'] });

// ——— Н–О ———
fix('needle-of-mending', 'cast-mending', { cost: 'action' });
fix('nightfall-pearl', 'l1', { cost: '10 min' });
put('nightfall-pearl', { when: 'carried' });
add('nimbus-coronet', 'Облачная форма', 'action', 'руна венца: пока вы дееспособны или не закончите сами (действие не нужно)', { use: DAWN, eff: { dur: '1 min', mods: [{ k: 'speed.fly', v: 60 }, ...['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}` }))] } });
{
  const id = 'obviators-lenses';
  const eagle = { k: 'adv.skill-perception', if: 'sense:sight' }, minute = { k: 'adv.skill-investigation', if: 'sense:sight & near:1' };
  fix(id, 'b1', { note: 'глядя через линзы; выбор не меняется до рассвета. С 4 ранга работают и те, и другие', eff: { dur: 'disp', ask: 'Как работают линзы?', pick: [
    { id: 'eagle', n: 'Очки орлиного зрения', mods: [eagle] }, { id: 'minute', n: 'Очки детального зрения', mods: [minute] }, { id: 'both', n: 'И те, и другие (4 ранг)', mods: [eagle, minute] },
  ] } });
}
{
  const id = 'occultant-abacus';
  put(id, { when: 'carried' });
  fix(id, 'cast-augury', { dc: undefined, note: 'со 2 ранга: держа счёты в 5 футах от существа, убитого за последние сутки; вопрос может быть не о нём' });
  add(id, 'Прочесть убийство', '1 min', 'изучите существо, которое кто-то из вашего отделения убил за последние сутки: убийца в ближайший час один раз прибавит к10 к атаке, проверке или спасброску. Со 2 ранга возвращается и коротким отдыхом', { use: { n: 1, on: 'long' }, roll: '1d10' });
  add(id, 'Исправить баланс', 'action', 'с 4 ранга, в течение 7 дней после смерти существа. Успех — узнаёте, как обратить или смягчить последствия, и снова не раньше рассвета через 7 дней; провал — до рассвета', { use: DAWN, check: { skill: 'religion', dc: 15 } });
}
/** Заряды вместо дорогого материального компонента. @param {string} id @param {number} gp сколько зм за заряд */
const richComp = (id, gp) => {
  fix(id, 'p1', { n: `Компонент до ${gp} зм`, when: 'cast', alter: [{ k: 'comp', v: `ME${gp}` }], note: 'накладываете заклинание, держа вещь: материальный компонент с ценой не нужен' });
  for (const n of [2, 3]) add(id, `Компонент до ${gp * n} зм`, 'free', 'накладываете заклинание, держа вещь: материальный компонент с ценой не нужен', { when: 'cast', pay: [{ charges: n }], alter: [{ k: 'comp', v: `ME${gp * n}` }] });
};
richComp('orb-of-skoraeus', 300);
put('orb-of-skoraeus', { mods: [{ k: 'save.conc', v: 2 }, { k: 'sense.devil', v: 120 }] });
put('orb-of-the-veil', { drop: ['sense.darkvision'], mods: [{ k: 'sense.darkvision.or', v: 60 }] });
{
  const id = 'orrery-of-the-wanderer';
  put(id, { when: 'carried', mods: [{ k: 'ac', v: 1 }] });
  for (const s of ['contact-other-plane', 'teleportation-circle', 'plane-shift', 'demiplane', 'gate']) fix(id, `cast-${s}`, { cost: 'action', note: 'только когда в планетарии стоят все шесть деталей; вы его касаетесь' });
}
add('outer-essence-shard', 'Какая сущность?', 'free', 'бросьте один раз, когда нашли осколок, и возьмите в сумку осколок этой сущности: у него есть своя кнопка', { roll: '1d4', table: cards('закон, хаос, добро, зло') });
for (const k of ['lawful', 'chaotic', 'good', 'evil']) fix(`outer-essence-shard-${k}`, 'b2', { when: k === 'evil' || k === 'chaotic' ? 'cast-dmg' : 'cast' });
for (const k of ['lawful', 'good']) fix(`outer-essence-shard-${k}`, 'b2', { range: 30 });

// ——— П ———
add('pariahs-shield', 'Союзники рядом', 'free', 'сколько союзников в 5 футах от вас, пока щит в руке: по +1 к КД за каждых двух', { eff: { dur: 'disp', ask: 'Сколько союзников в 5 футах?', pick: [['2 или 3: КД +1', 1], ['4 или 5: КД +2', 2], ['6 и больше: КД +3', 3]].map(([n, v]) => ({ id: `ac-${v}`, n: String(n), mods: [{ k: 'ac', v }] })) } });
fix('pariahs-shield', 'b1', { note: 'видимое существо в 5 футах получает урон: вы получаете его вместо него, а вид урона становится силовым' });
fix('perfume-of-bewitching', 'use', { eff: { dur: '1 h', mods: [{ k: 'adv.check', if: 'ab:cha & vs:weak-humanoid' }] } });
put('piercer', { mods: [{ k: 'hd.max' }] });
spellbook('planecallers-codex', 'p1', 'conjuration', ['banishment', 'find-familiar', 'gate', 'magic-circle', 'planar-binding', 'summon-elemental']);
{
  const id = 'platinum-scarf';
  const SCALE = { pay: [{ res: `${id}-b2` }] };
  put(id, { dropActs: [`${id}-b1`] });
  fix(id, 'b2', { n: 'Чешуйка: дыхание жизни', use: { n: 3, on: 'dawn' }, pay: undefined, range: 'touch', tgt: { n: 1, self: true }, note: 'вы или существо, которого вы касаетесь. Три чешуйки на все свойства, на рассвете отрастают' });
  add(id, 'Чешуйка: платиновый щит', 'action', 'на час или пока не отпустите: щит +1 в вашей руке, другой щит с ним не носят. Можно отдать его другому', { ...SCALE, eff: { dur: '1 h', mods: [{ k: 'ac', v: 3, if: '!shield' }, { k: 'imm.rad' }] } });
  add(id, 'Чешуйка: лучистый молот', 'action', 'на час или пока не отпустите: волшебный лёгкий молот, можно отдать другому', { ...SCALE, eff: { dur: '1 h', acts: [
    { id: `${id}-hammer`, n: 'Лучистый молот', cost: 'action', atk: 'melee-weapon', props: ['light', 'thrown'], reach: 5, rng: [20, 60], magic: true, dmg: [{ d: '2d4', t: 'rad' }], note: 'в действии Атака; цветным драконам ещё 2к4 излучением' },
    { id: `${id}-chromatic`, n: 'Молот: цветной дракон', cost: 'free', when: 'my-hit', if: `with:${id}-hammer`, dmg: [{ d: '2d4', t: 'rad' }], note: 'попали молотом по цветному дракону' },
  ] } });
}
const ALL13 = ['blunt', 'pierce', 'slash', 'fire', 'cold', 'elec', 'snd', 'acid', 'poi', 'necro', 'rad', 'psy', 'force'];
fix('portfolio-keeper', 'l2', { note: 'с 3 ранга, через ваш камень послания: связаться с тем, у кого ваша визитка. Снова на рассвете через 7 дней' });
fix('potion-of-aqueous-form', 'use', { eff: { dur: '10 min', end: 'incapacitated', tags: ['form'], mods: [
  { k: 'no.attack' }, { k: 'no.cast' }, { k: 'no.speech' }, { k: 'no.item' }, { k: 'speed.only.swim', v: 30 }, ...['str', 'dex', 'con'].map((s) => ({ k: `adv.save-${s}` })),
  ...ALL13.map((t) => ({ k: `res.${t}`, if: 'vs:nonmagical' })),
] } });
/** Осколки возможности: лишний к20 к своему броску или против атаки по вам. @param {string} id @param {string} what @param {number} n */
const fragments = (id, what, n) => [
  { id: `${id}-roll`, n: `${what}: ещё один к20`, cost: 'free', when: ['fail-check', 'fail-save', 'attack'], pay: [{ res: `${id}-bead` }], hook: 'lucky', note: 'ещё один к20 к своей атаке, проверке или спасброску: выбираете, какой взять. Тратится одна' },
  { id: `${id}-bead`, n: `${what}: атака по вам`, cost: 'free', when: 'attacked', use: { n, on: 'never' }, roll: '1d20', hook: 'add-to-roll', note: 'бросьте к20 и скажите мастеру, какой из двух взять: ваш или атакующего. Тратится одна' },
];
fix('potion-of-possibility', 'use', { note: 'две частицы возможности рядом с вами на 8 часов. Пока есть хоть одна, других частиц не получить', eff: { dur: '8 h', acts: fragments('potion-of-possibility', 'Частица', 2) } });

/** Доисторические статуэтки: живое существо из игрового набора. @param {string} k @param {string} creature @param {string} who @param {string} dur @param {string} words @param {string} back @param {any} [eff] */
const prehistoric = (k, creature, who, dur, words, back, eff = {}) => fix(`prehistoric-figurine-of-wondrous-power-${k}`, 'b1', {
  range: 60, summon: { creature, turn: 'own-init' }, eff: { dur, ...eff },
  note: `скажите слово и бросьте статуэтку в точку на земле в 60 футах: она становится ${who} на срок до ${words}. Слушается ваших слов, без приказов только защищается. Нет места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сама. Снова через ${back}`,
});
prehistoric('carnelian-triceratops', 'triceratops', 'трицератопсом (можно ехать верхом)', '6 h', '6 часов', '10 дней');
prehistoric('kyanite-pteranodon', 'pteranodon', 'птеранодоном (Средний или меньше может лететь верхом)', '8 h', '8 часов', '7 дней');
prehistoric('pyrite-plesiosaurus', 'plesiosaurus', 'плезиозавром (можно плыть верхом)', '12 h', '12 часов', '4 дня', { acts: [{ id: 'plesiosaurus-water-breathing', cost: 'action', spell: 'water-breathing', note: 'пока едете на плезиозавре, сколько угодно раз' }] });
add('prehistoric-figurine-of-wondrous-power-jasper-tyrannosaurus-rex', 'Приказ тираннозавру', 'free', 'на каждый приказ, в том числе вернуться в статуэтку: выпало 1 — он враждебен вам и спутникам, пока не упадёт до 0 хитов', { roll: '1d20' });
primer('prismari-primer', 'Акробатики или Выступления', 'барда или чародея', ['bard', 'sorcerer']);
primer('quandrix-primer', 'Магии или Природы', 'друида или волшебника', ['druid', 'wizard']);
primer('silverquill-primer', 'Запугивания или Убеждения', 'барда или жреца', ['bard', 'cleric']);
primer('witherbloom-primer', 'Природы или Выживания', 'друида или волшебника', ['druid', 'wizard']);
spellbook('protective-verses', 'p1', 'abjuration', ['arcane-lock', 'dispel-magic', 'globe-of-invulnerability', 'glyph-of-warding', 'mordenkainens-private-sanctum', 'protection-from-evil-and-good', 'symbol']);
fix('protective-verses', 'p2', { range: 30 });
add('protective-verses', 'Запереть книгу', 'action', 'коснитесь обложки: книга заперта, как «Волшебным замком»');
{
  const id = 'powered-armor';
  put(id, { magic: { charges: { max: 20, start: 11 } } });
  const PAY = { pay: [{ charges: 1 }] };
  add(id, 'Силовое поле', 'bonus', 'временные хиты', { ...PAY, thp: '2d6 + 5', tgt: { n: 1, self: 'only' } });
  add(id, 'Ускорители', 'bonus', 'доспех поднимает вас в воздух', { ...PAY, eff: { dur: '1 min', mods: [{ k: 'speed.fly', v: 15 }] } });
  add(id, 'Лазер на руке', 'bonus', 'одна цель', { ...PAY, atk: 'ranged-weapon', hit: 8, rng: [120, 120], dmg: [{ d: '2d6', t: 'rad' }] });
  add(id, 'Перевести письмена', 'bonus', 'минуту понимаете написанное на любом немагическом языке, до тысячи слов', { ...PAY, eff: { dur: '1 min' } });
  add(id, 'Запас воздуха', 'bonus', 'до часа нормально дышите где угодно', { ...PAY, eff: { dur: '1 h', mods: [{ k: 'breathe.water' }] } });
  add(id, 'Тёмное зрение доспеха', 'bonus', 'до часа', { ...PAY, eff: { dur: '1 h', mods: [{ k: 'sense.darkvision', v: 60 }] } });
  add(id, 'Отдать 5 хитов', 'free', 'вместо заряда: 5 ваших хитов сразу становятся зарядом для одной из способностей доспеха', { pay: [{ hp: 5 }, { charges: 1, gain: true }] });
  add(id, 'Вставить элемент', 'special', 'новый энергетический элемент: сколько в нём зарядов (найденный — 2к10). Прежние заряды сначала доиграйте: в доспехе только один элемент', { pay: [{ charges: 'n', min: 1, max: 20, gain: true }] });
}
{
  const id = 'pyroconverger';
  // осечка наступает, когда к10 + число применений дают 11: десятое применение уже наверняка
  fix(id, 'b1', { use: { n: 10, on: 'long' }, note: 'конус 10 футов. После каждого применения — «Проверка осечки»' });
  add(id, 'Проверка осечки', 'free', 'прибавьте число применений с последнего продолжительного отдыха, считая это: 11 и больше — осечка', { roll: '1d10' });
  add(id, 'Осечка: урон вам', 'free', 'урон получаете вы, и до продолжительного отдыха огнемёт не работает', { tgt: { self: 'only' }, hurts: { d: '4d6', t: 'fire' } });
}
add('pyxis-of-pandemonium', 'Коснуться на минуту', '1 min', 'вы словно закончили короткий отдых (нажмите его), и на вас «Благословение» до следующего отдыха. Потом спасбросок Мудрости Сл 17 от шёпота: провал — час очарованы сосудом и делаете всё, чтобы его открыть; успех — сутки шёпот не действует', { use: { n: 1, on: 'long' }, eff: { dur: 'disp', end: ['rest-short', 'rest-long'], mods: [{ k: 'atk.all', v: '1d4' }, { k: 'save.all', v: '1d4' }] } });
add('pyxis-of-pandemonium', 'Открыть сосуд', 'action', 'Сл всех заклинаний сосуда 17. Через минуту он исчезает и через сутки появляется запечатанным в случайном месте этого плана', { roll: '1d8', table: cards('Людоедство: существа в 60 футах — Мудрость Сл 17 или минуту в исступлении, Жёлчная порча: «Вред» по существам в 30 футах, Потоп: «Цунами» в 120 футах, Взгляд медузы: «Окаменение» по существам в 30 футах, Лабиринт: «Лабиринт» по существам в 30 футах, Кошмар: 1к4 теневых демона, Рой: «Нашествие насекомых» радиусом 30 футов, Веселье: «Неудержимая пляска» по существам в 30 футах') });

// ——— Р ———
{
  const id = 'rakdos-riteknife';
  put(id, { magic: { charges: { max: 5, start: 0 } }, mods: [{ k: 'dmg.dice.weapon', v: '(charges)d4', t: 'necro' }] });
  add(id, 'Душа в кинжале', 'free', 'вы убили существо атакой этим кинжалом: его душа внутри (до пяти), и вернуть его к жизни может только «Исполнение желаний». Каждая душа — ещё 1к4 к урону', { when: 'kill', pay: [{ charges: 1, gain: true }] });
  add(id, 'Выпить души', 'bonus', 'выпустите сколько хотите душ: 1к10 хитов за каждую', { pay: [{ charges: 'n', min: 1, max: 5 }], heal: '(n)d10', tgt: { n: 1, self: 'only' } });
  fix(id, 'r1', { pay: [{ charges: 5 }], note: 'попали и ранили этим кинжалом, а в нём пять душ: выпустите все пять. Если у цели меньше 75 хитов, при провале она умирает, и до продолжительного отдыха повторить нельзя' });
}
{
  const id = 'reapers-scream';
  put(id, { weapon: { cat: 'martial', range: 'melee', d: '1d8', t: 'necro', props: [] } });
  add(id, 'Хиты Жнеца', 'free', 'на к20 атаки этим оружием выпало 20', { when: 'crit', if: `with:${id}`, thp: '10', tgt: { n: 1, self: 'only' }, eff: { dur: 'disp', end: 'temp-out', acts: [{ id: `${id}-burn`, n: 'Жнец отвечает', cost: 'free', dmg: [{ d: '10', t: 'necro' }], note: 'существо попало по вам рукопашной атакой, пока эти временные хиты держатся' }] } });
  add(id, 'Руна смерти', 'bonus', 'существа на ваш выбор в 60 футах: провал — ошеломлены до начала вашего следующего хода', { use: DAWN, range: 60, save: { ab: 'wis', dc: 15 } });
}
fix('ring-of-amity', 'b1', { range: 60 });
fix('rod-of-hellish-flames', 'cast-hellish-rebuke', { slot: 4 });
fix('rod-of-retribution', 'p1', { range: 60 });
put('rogues-mantle', { when: 'worn', mods: [{ k: 'sense.darkvision.or', v: 60 }] });
add('rotor-of-return', 'Одолжить предмет', 'free', 'обычный предмет до 50 зм из снаряжения «Книги игрока» появляется в руке или у ног и исчезает через 10 минут', { use: DAWN, eff: { dur: '10 min' } });
add('rotor-of-return', 'Точка возврата', 'action', 'ротор запомнил место, где вы стоите');
add('rotor-of-return', 'Вернуться к точке', 'bonus', 'телепорт в точку возврата, если до неё не больше 500 футов', { use: DAWN });
richComp('ruby-weave-gem', 500);
put('ruby-weave-gem', { when: 'held' });
add('ruby-weave-gem', 'Заклинание на день', 'action', 'в конце продолжительного отдыха вы выбрали одно заклинание любого класса, круг которого вам доступен: до следующего отдыха вы его знаете и накладываете своими ячейками', { pay: [{ slot: 'any' }], store: { keep: true, time: true, bySlot: true } });
for (const st of ['dormant', 'awakened', 'exalted']) {
  const id = `ruins-wake-${st}`, up = st !== 'dormant';
  put(id, { drop: up ? ['dmg.dice.weapon'] : undefined, mods: [{ k: 'weapon.returns' }, { k: 'lang.abyssal' }, { k: 'lang.orc' }, ...(up ? [{ k: 'dmg.dice.weapon', v: '2d8', t: 'pierce' }] : [])] });
  if (up) add(id, 'Копьё-молния', 'action', 'метните копьё со словом: линия шириной 5 футов до видимого существа в 120 футах, по всем в ней, кроме вас. Копьё возвращается в руку', { use: DAWN, range: 'self', area: { shape: 'line', size: 120, w: 5 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '8d6', t: 'elec' }] });
}
add('ruins-wake-exalted', 'Боевой клич', 'bonus', 'существа на ваш выбор в 30 футах: преимущество на атаки до начала вашего следующего хода', { use: DAWN, eff: { dur: '1 round', end: 'turn-start', mods: [{ k: 'adv.attack' }] } });
add('ruins-wake-exalted', 'Выпить жизнь', 'free', 'атака копьём опустила существо до 0 хитов: столько же хитов, сколько было урона', { when: 'kill', use: DAWN, drain: 'last' });
add('ruinous-flail', 'Цеп: отравить', 'free', 'попали этим цепом. Провал: минуту отравлено и в начале каждого своего хода получает 2к4 некротического урона; в конце каждого своего хода спасается ещё раз', { when: 'my-hit', if: 'with:ruinous-flail', use: DAWN, save: { ab: 'con', dc: 15 }, eff: { dur: '1 min', foe: {}, acts: [{ id: 'ruinous-flail-tick', n: 'Гниение от цепа', cost: 'free', dmg: [{ d: '2d4', t: 'necro' }], note: 'начало хода отравленной цели' }] } });

// ——— С ———
fix('sage-card', 'cast-contact-other-plane', { cost: 'action' });
for (const [k, list] of /** @type {[string, string[]][]} */ ([
  ['bear', ['enlarge-reduce', 'polymorph']], ['hart', ['aura-of-vitality', 'mass-cure-wounds']], ['lion', ['destructive-wave', 'fireball']],
  ['owl', []], ['raven', []], ['wolf', []],
])) {
  if (!list.length) continue;
  fix(`sages-signet-${k}`, 'cast-augury', { cost: 'action' });
  for (const s of list) fix(`sages-signet-${k}`, `cast-${s}`, { ab: 'int' });
}
for (const [k, list] of /** @type {[string, string[]][]} */ ([['serpent', ['fear', 'hex']], ['songbird', ['charm-person', 'hypnotic-pattern']], ['wolf', ['freedom-of-movement', 'pass-without-trace']]])) {
  fix(`sages-signet-${k}`, 'cast-augury', { cost: 'action' });
  for (const s of list) fix(`sages-signet-${k}`, `cast-${s}`, { ab: 'int' });
}
put('sanctum-amulet', { acts: [{ id: 'sanctum-amulet-quick', cost: 'bonus', spell: 'spare-the-dying', note: 'то же бонусным действием' }] });
add('sapphire-buckler', 'Искать аберраций', 'action', 'до конца вашего следующего хода: если в миле есть аберрации, щит коротко гудит, и вы знаете направление ко всем', { use: DAWN, eff: { dur: 'next-turn-end' } });
keyrune('selesnya-keyrune', 'dire-wolf', 'лютым волком на 8 часов', '8 h', '36 часов', 'Интеллект 6; в миле от вас говорите мыслями. ');
fix('sending-stone', 'l1', { note: 'только после удачной «Проверки связи»: штаб, знакомые секретари или ближайший из них. Снова после рассвета' });
add('sending-stone', 'Проверка связи', 'free', 'часть того же действия: успех — «Послание» уходит, провал — связи нет, но камень не потрачен', { check: { skill: 'arcana', dc: 15 } });
add('sending-stone', 'Слухи', 'special', 'со 2 ранга, когда франшиза начинает крупное задание: успех — до трёх слухов о его участниках; с 3 ранга мастер намекнёт, что в них неточно', { check: { skill: 'history', dc: 15 } });
fix('sensory-stone', 'b1', { range: 'touch' });
fix('sensory-stone', 'b3', { use: undefined, pay: [{ item: 1 }], if: 'cond:charmed|frightened', tgt: { self: 'only' }, cure: ['charmed', 'frightened'], cureOne: true, note: 'очарование или испуг с вас кончается. Камень разрушается' });
shard('shadowfell-shard', { note: 'к заклинанию применили метамагию, держа или нося осколок: выберите характеристику — у одной цели заклинания до конца вашего следующего хода помеха на её проверки и спасброски' });
{
  const id = 'shield-of-the-blazing-dreadnought';
  put(id, { dropActs: [`${id}-b2`, `${id}-b3`] });
  fix(id, 'b1', { use: DAWN, note: 'лава течёт по желобам щита минуту', eff: { dur: '1 min', mods: [{ k: 'imm.fire' }], acts: [
    { id: `${id}-cleanse`, n: 'Очищающий огонь', cost: 'action', range: 30, tgt: { n: 1, self: true }, cure: ['disease', 'blinded', 'charmed', 'deafened', 'poisoned'], cureOne: true, note: 'видимое существо (можно вы сами) избавляется от одной болезни или состояния на выбор: ослеплено, очаровано, оглохло или отравлено' },
    { id: `${id}-bash`, n: 'Удар щитом', cost: 'action', instead: 'attack', turnOnce: `${id}-bash`, range: 5, save: { ab: 'str', dc: '8 + pb + mod.str', half: true }, dmg: [{ d: '3d6', t: 'blunt' }, { d: '3d6', t: 'fire' }], note: 'вместо одной атаки действия «Атака», раз в ход. Провал — урон, и цель падает ничком' },
  ] } });
}
put('shield-of-the-tortoise', { curse: { lock: ['attune', 'part'], mods: [{ k: 'speed.mul', v: 0.5 }, { k: 'd20.set.init', v: 1 }], note: 'скорость вдвое меньше; на инициативе на к20 всегда считается 1, и изменить инициативу ничем нельзя' } });
// камень ночной карги: касание лечит любую болезнь; эфирный облик он даёт только карге
put('heartstone', { when: 'carried' });
add('heartstone', 'Коснуться камнем', 'action', 'касание камня излечивает любую болезнь. Уходить в эфир он помогает только ночной карге', { range: 'touch', tgt: { n: 1, self: true }, cure: ['disease'] });
fix('outer-essence-shard-lawful', 'b2', { tgt: { n: 1, self: true }, cure: ['charmed', 'blinded', 'deafened', 'frightened', 'poisoned', 'stunned'], cureOne: true });
// рог сам снимает с вас испуг
for (const a of ['a1', 'a2']) fix('war-horn-of-valor', a, { cure: ['frightened'] });
// где вещь работает: карту показывают, на инструменте играют и в рог трубят из руки; детали планетария и рули — по настройке;
// сосуды, шары и наборы — при себе (раньше все они считались одеждой)
put(['ruin-card', 'sage-card', 'skull-card', 'sun-card', 'emerald-pen', 'revelers-concertina', 'siren-song-lyre', 'war-horn-of-valor', 'warriors-passkey',
  ...['anstruth-harp', 'canaith-mandolin', 'cli-lyre', 'doss-lute', 'fochlucan-bandore', 'mac-fuirmidh-cittern', 'ollamh-harp'].map((x) => `instrument-of-the-bards-${x}`)], { when: 'held' });
put(['chronolometer', 'dimensional-loop', 'far-gear', 'rotor-of-return', 'timepiece-of-travel', 'wheel-of-stars', 'flying-citadel-helm', 'spelljamming-helm'], { when: 'attuned' });
put(['pyxis-of-pandemonium', 'documancy-satchel', 'sending-stones', 'voting-kit', 'vox-seeker', 'whisper-jar', 'witchlight-watch', 'orc-stone', 'professor-orb', 'professor-skant'], { when: 'carried' });
put('iggwilvs-horn', { when: 'held' });
// в книге у посоха есть имя, а было просто «Посох»
add('shiftweave', 'Сменить наряд', 'bonus', 'скажите слово: одежда на вас принимает другой из встроенных фасонов (до пяти)');
add('shrieking-greaves', 'Визг поножей', 'free', 'проклятие: вы начали ход испуганным. Спасаются вы и каждое существо в 10 футах; свой урон впишите через «Меня ранили»', { when: 'turn-start', if: 'cond:frightened', save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '2d8', t: 'snd' }] });
for (const [st, dc] of /** @type {[string, number][]} */ ([['dormant', 13], ['awakened', 15], ['exalted', 17]])) {
  const id = `silken-spite-${st}`;
  put(id, { mods: [...['abyssal', 'elvish', 'undercommon'].map((l) => ({ k: `lang.${l}` })), { k: 'sense.darkvision.or', v: 60 }, { k: 'speed.climb', v: 'speed.walk' }] });
  add(id, 'Яд на клинок', 'action', 'минуту или до первого попадания по существу', { eff: { dur: '1 min', acts: [{ id: `${id}-poison`, n: 'Яд рапиры', cost: 'auto', when: 'my-hit', next: true, if: `with:${id}`, save: { ab: 'con', dc }, note: 'провал: отравлено на час; не хватило 5 и больше — ещё и без сознания, пока его не ранят или не растолкают действием' }] } });
  if (st !== 'dormant') for (const s of ['cloudkill', 'darkness', 'levitate', 'web']) fix(id, `cast-${s}`, { dc });
}
add('silken-spite-exalted', 'Шаг паука', 'bonus', 'в тусклом свете или темноте, рапира в руке: телепорт до 60 футов в свободное видимое место, тоже в тусклом свете или темноте', { use: DAWN });
put('silver-sword', { base: { cat: 'weapon', of: ['greatsword'] } });
add('silver-sword', 'Перерубить нить', 'free', 'критическое попадание по цели в астральном теле: вместо урона рвётся серебристая нить, что связывает её с настоящим телом', { when: 'crit', if: 'with:silver-sword' });
for (const s of ['animal-friendship', 'charm-person', 'enthrall', 'suggestion']) fix('siren-song-lyre', `cast-${s}`, { dc: 13 });
fix('skull-card', 'cast-spirit-of-death', { slot: 6 });

/** Боеприпас: взяли к выстрелу, прибавки действуют на него, штука тратится. @param {string} id @param {any[]} mods @param {string} note @param {any[]} [acts] @param {any} [more] */
const shoot = (id, mods, note, acts, more = {}) => put(id, { dropActs: [`${id}-use`], acts: [{
  id: `${id}-use`, n: 'Выстрелить', cost: 'free', pay: [{ item: 1 }], note: `следующий выстрел — этим боеприпасом. ${note}`,
  eff: { dur: 'disp', ...(acts ? { acts } : { end: 'attack' }), mods }, ...more,
}] });
const MAGIC2 = [{ k: 'atk.ranged-weapon', v: 2 }, { k: 'dmg.ranged-weapon', v: 2 }, { k: 'atk.magic' }];
{
  const id = 'sling-bullets-of-althemone';
  const ball = (k, n, more) => ({ id: `${id}-${k}`, n, cost: 'free', when: 'my-hit', next: true, if: 'atk:ranged & atk:weapon', pay: [{ item: 1 }], hitOne: id, ...more });
  shoot(id, MAGIC2, 'Снаряд тратится только при попадании: промахнувшийся сам возвращается в мешочек. Попали — нажмите его свойство', [
    ball('banish', 'Снаряд изгнания', { save: { ab: 'cha', dc: 15 }, note: 'провал — цель изгнана, как заклинанием «Изгнание»' }),
    ball('bolt', 'Снаряд молнии', { dmg: [{ d: '2d8', t: 'elec' }], note: 'потом нажмите «Гром вокруг цели»' }),
    ball('stun', 'Снаряд ошеломления', { dmg: [{ d: '1d10', t: 'force' }], note: 'цель ошеломлена до конца вашего следующего хода' }),
    ball('track', 'Снаряд выслеживания', { note: 'на цели сутки светится руна: вы всегда знаете, в какой она стороне' }),
  ], { pay: undefined });
  add(id, 'Гром вокруг цели', 'free', 'снаряд молнии попал: все остальные в 10 футах от цели, провал — урон', { save: { ab: 'con', dc: 15 }, dmg: [{ d: '1d8', t: 'snd' }] });
  add(id, 'Какие снаряды?', 'special', 'мешочек только что найден (в нём 1к4 + 4 снаряда): бросьте за каждый', { roll: '1d4', table: cards('Изгнание, Молния, Ошеломление, Выслеживание') });
}
put('speaking-stone', { act: { 'speaking-stone-b1': { n: undefined, spell: 'sending', note: 'только гном с меткой письма, касаясь камня. Цель — другой камень общения, чьё место или знаки вы знаете; весть слышит существо в 5 футах от него' } } });
fix('spell-bottle', 'l2', { range: 60 });
add('spell-bottle', 'Поймать: 4 круг и выше', 'free', 'та же реакция, заклинание 4 круга или выше: Сл 10 + его круг. Успех — оно не действует и попало в бутылку', { check: { skill: 'int' } });
add('spelljamming-helm', 'Вести корабль', 'special', 'сидите в кресле и держите концентрацию: корабль идёт до своей скорости, а вы видите и слышите всё на нём и вокруг', { eff: { dur: 'disp', conc: true } });
fix('spies-murmur', 'b1', { eff: { dur: '1 h', end: 'incapacitated' } });
{
  const id = 'spindle-of-fate';
  add(id, 'Предчувствие боя', 'free', 'перед броском инициативы: прибавьте или вычтите бонус мастерства', { pay: [{ charges: 1 }], eff: { dur: '1 min', ask: 'Прибавить или вычесть?', pick: [{ id: 'up', n: 'Прибавить', mods: [{ k: 'init', v: 'pb' }] }, { id: 'down', n: 'Вычесть', mods: [{ k: 'init', v: '-pb' }] }] } });
  fix(id, 'p1', { range: 30, note: 'час или до следующей цели: пока оно на вашем плане, вы чувствуете, где оно и куда движется', eff: { dur: '1 h', foe: {}, acts: [{ id: `${id}-doom`, n: 'Предречённая гибель', cost: 'free', when: ['my-hit', 'my-dmg'], if: `foe:${id}-p1`, turnOnce: `${id}-doom`, dmg: [{ d: '1d6', t: 'weapon' }], note: 'раз в ход, нанося урон обречённому, хотя бы и заклинанием без броска атаки' }] } });
}
fix('spyglass-of-clairvoyance', 'b1', { note: 'смотрите на место в миле, заслонённое горой, замком или лесом. Проверка Мудрости с инструментами картографа (владеете ими — прибавьте бонус мастерства). Успех: на карте природный рельеф в трёх милях вокруг той точки, без существ и построек' });
fix('staff-of-birdcalls', 'p1', { note: 'посох издаёт крик птицы на выбор, слышный на 60 футов' });
fix('staff-of-dunamancy', 'cast-fortunes-favor', { cost: 'action' });
add('staff-of-dunamancy', 'Новая возможность', 'free', 'провалили спасбросок от заклинания, которое целится только в вас: он успешный', { when: 'fail-save', if: 'vs:spell', use: DAWN, hook: 'roll-pass' });
fix('staff-of-flowers', 'p1', { note: 'в 5 футах из земли или из самого посоха вырастает цветок на выбор: обычный, безвредный, растёт и вянет как всякий цветок' });
add('staff-of-the-rooted-hills', 'Призрачные лозы', 'free', 'первое попадание посохом в ваш ход. Провал — цель опутана до начала вашего следующего хода', { when: 'my-hit', if: 'with:staff-of-the-rooted-hills & turn:own', turnOnce: 'staff-of-the-rooted-hills-vines', save: { ab: 'str', dc: 12 } });
put('stonebreakers-breastplate', { mods: [{ k: 'cimm.prone' }] });
put('stonemaker-war-pick', { magic: { charges: { max: 7, start: 4 } } });
add('stonemaker-war-pick', 'Окаменение', 'free', 'критическое попадание киркой по существу, у которого меньше 100 хитов: провал — оно окаменело на 8 часов. Зарядов у найденной кирки 1к6 + 1, и они не возвращаются', { when: 'crit', if: 'with:stonemaker-war-pick', pay: [{ charges: 1 }], save: { ab: 'con', dc: 15 } });
for (const [st, str, n] of /** @type {[string, number, number][]} */ ([['dormant', 21, 3], ['awakened', 23, 4], ['exalted', 25, 5]])) {
  const id = `stormgirdle-${st}`;
  put(id, { drop: ['ab.str.min'], mods: [{ k: 'ab.str.min', v: str }] });
  add(id, 'Штормовой аватар', 'action', 'дробящий урон вашего оружия становится звуком, колющий и рубящий — электричеством', { use: DAWN, eff: { dur: '1 min', mods: [{ k: 'imm.elec' }, { k: 'imm.snd' }, { k: 'weapon.storm' }, ...(st === 'dormant' ? [] : [{ k: 'speed.fly', v: 30 }, { k: 'hover' }])],
    acts: [{ id: `${id}-bolt`, n: 'Удар молнии', cost: 'bonus', range: 30, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: `${n}d6`, t: 'elec' }], note: 'видимое существо' }] } });
}
fix('stormgirdle-exalted', 'cast-control-weather', { dc: undefined });
add('sun-staff', 'Солнечное сияние', 'bonus', 'яркий солнечный свет на 15 футов и тусклый ещё на 15; погасить — ещё одно бонусное действие', { eff: { dur: 'disp' } });
add('sunforger', 'Метнуть и взорвать', 'action', 'точка, которую вы видите. Молот исчезает во взрыве; если не вернуть, появится там через сутки', { use: { n: 1, on: ['short', 'long'] }, range: 120, area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '6d6', t: 'fire' }] });
add('sunforger', 'Вернуть молот', 'action', 'после взрыва молот снова в вашей пустой руке');
add('sword-of-the-paruns', 'Приказ меча', 'free', 'раз в ваш ход, сразу после действия, для одного существа в 60 футах: после «Атаки» этим мечом оно реакцией делает одну атаку оружием, после «Рывка» — проходит до своей скорости, после «Уклонения» — тоже уклоняется', { range: 60, if: 'turn:own', turnOnce: 'sword-of-the-paruns-order' });
{
  const id = 'teeth-of-dahlver-nar';
  put(id, { when: 'carried', magic: { charges: undefined }, dropActs: ['counterspell', 'create-undead', 'dominate-monster', 'evards-black-tentacles', 'eyebite'].map((s) => `${id}-cast-${s}`) });
  add(id, 'Вытянуть зуб', 'action', 'держа мешок. Зуб уже был — берите ближайший меньший неиспользованный. В тот же ход посейте его (союзники на 10 минут) или вживите; иначе в конце хода бросьте кость: чётное — существа появились врагами, нечётное — зуб вживился сам', { roll: '1d20', table: cards('Глазастые кошки: 9 кошек, Удивительный день: простолюдин, Золотой век: 10 гоблинов и гоблин-вожак, Убийства на мельничной дороге: 3 зелёные карги, Погибель Мальфегги: королева ящеролюдов и 4 ящеролюда, Тайна конюха: 2 инкуба, Сон осла: единорог, За скалой: 2 мозгоеда, Исчезновения в Хаф-Холлоу: 4 гигантские жабы, Легенды о призраках: гигантский осьминог и маг и призрак, Тысяча смертей: вампир, Кошмары Каггаша: многоглазый ужас, Три моста в небо: 3 они, Когти Драготы: взрослый красный драколич, Пепел веков: дао и джинн и ифрит и марид, Дочери Бела: исчадие преисподней, Почему кричит небо: древний синий дракон, Последний тарраск: тарраск на 1к4 раунда (вам не подчиняется), Зуб Инсендакса: древний красный дракон, Зуб Дальвер-Нара: жрец') });
  /** Кнопка вживлённого зуба: видна, только когда выбран этот зуб. */
  const tooth = (way, n, cost, more) => ({ id: `${id}-t${way}${more.spell ? `-${more.spell}` : ''}`, ...(more.spell ? {} : { n }), cost, way: `t${way}`, ...more });
  /** @param {number} n @param {string} what @param {any[]} [mods] */
  const t = (n, what, mods = []) => ({ id: `t${n}`, n: `${n}: ${what}`, mods });
  add(id, 'Вживить зуб', 'special', 'вживлённых не больше 1 + модификатор Телосложения (но 2 можно всегда); лишний случайно вытесняет один из прежних. Вынуть нельзя, пока вы настроены, а снять настройку сами вы не можете', { eff: { dur: 'disp', many: true, ask: 'Какой зуб вживлён?', pick: [
    t(1, 'возрождение'), t(2, 'убежище'), t(3, 'подставить союзника'), t(4, 'призрачные клинки'), t(5, 'чешуя, КД +2', [{ k: 'ac', v: 2 }]), t(6, 'к10 к Харизме'), t(7, 'рог единорога'),
    t(8, 'телепатия и чужие мысли', [{ k: 'dis.skill-insight' }, { k: 'dis.skill-perception' }]), t(9, 'прыжки на 30 и 15 футов'), t(10, 'чёрные щупальца'), t(11, 'укус вампира'), t(12, 'разящее око'),
    t(13, 'полёт', [{ k: 'speed.fly', v: 30 }]), t(14, 'сотворение нежити'), t(15, 'контрзаклинание'), t(16, 'подчинение чудовища'), t(17, 'электричество не страшно, звук опасен', [{ k: 'imm.elec' }, { k: 'vuln.snd' }]),
    t(18, 'двойной урон предметам'), t(19, 'огонь дракона', [{ k: 'imm.fire' }]), t(20, 'помощь богов'),
  ], acts: [
    tooth(1, '', 'action', { spell: 'revivify', use: { n: 8, on: 'never' }, note: '8 зарядов на всё время. Вы мертвы в начале своего хода — зуб сам тратит заряд и накладывает «Возрождение» на вас' }),
    tooth(2, '', 'special', { spell: 'sanctuary', dc: 18, spellDur: '24 h', noConc: true, tgt: { self: 'only' }, note: 'зуб накладывает его на вас в конце каждого продолжительного отдыха' }),
    tooth(3, 'Подставить союзника', 'reaction', { when: 'hit', use: { n: 1, on: ['short', 'long'] }, note: 'по вам попали, союзник в 5 футах: попадание достаётся ему' }),
    tooth(4, 'Призрачные клинки', 'free', { when: 'my-dmg', if: 'target:not-acted', dmg: [{ d: '3d10', t: 'slash' }], note: 'вы ранили цель, которая ещё не ходила в этом бою' }),
    tooth(5, 'Утро в чешуе: провал', 'special', { when: 'rest-long', exh: 1, note: 'в конце каждого продолжительного отдыха спасбросок Телосложения Сл 15. Провалили — нажмите: ступень истощения приложение поставит само' }),
    tooth(6, 'Сладкая улыбка', 'free', { when: 'check', if: 'ab:cha & vs:humanoid', roll: '1d10', hook: 'add-to-roll', note: 'проверка Харизмы против гуманоида; на следующем рассвете он станет вам враждебен' }),
    tooth(7, 'Рог единорога', 'action', { range: 'touch', use: { n: 3, on: 'dawn' }, tgt: { n: 1, self: true }, heal: '2d8 + 2', cure: ['disease', 'poisoned'], note: 'все болезни и яды на цели кончаются. Ваш новый недостаток: увидев зло в действии, вы обязаны ему противостоять' }),
    tooth(8, '', 'action', { spell: 'detect-thoughts', note: 'сколько угодно раз, без компонентов; говорить мыслями можно на 120 футов' }),
    tooth(10, '', 'action', { spell: 'evards-black-tentacles', dc: 18, use: DAWN }),
    tooth(11, 'Укус вампира', 'action', { atk: 'melee-weapon', props: ['finesse'], reach: 5, dmg: [{ d: '1d6', t: 'pierce' }], note: 'как безоружный удар, в действии Атака' }),
    tooth(11, 'Кровь вампира', 'free', { id: `${id}-blood`, when: 'my-hit', if: `with:${id}-t11`, dmg: [{ d: '3d6', t: 'necro' }], drain: 'all', note: 'попали укусом: столько же хитов вам. На солнце вы хиты не восстанавливаете' }),
    tooth(12, '', 'action', { spell: 'eyebite', use: DAWN, note: 'после каждого продолжительного отдыха бросьте к20: на 20 в 30 футах появляется аберрация и нападает' }),
    tooth(13, '', 'action', { spell: 'detect-magic', note: 'сколько угодно раз. Пока вы настроены меньше чем на 3 предмета, у вас лишняя степень истощения' }),
    tooth(14, '', '1 min', { spell: 'create-undead', use: DAWN, note: 'заодно в 5 милях от вас появляется скелет, зомби или упырь и ищет живых' }),
    tooth(15, '', 'reaction', { spell: 'counterspell', when: 'see-cast', slot: 9, use: DAWN, note: 'не отменили зубом ни одного заклинания до конца продолжительного отдыха — нажмите «Плата за бездействие»' }),
    tooth(15, 'Плата за бездействие', 'special', { id: `${id}-idle`, when: 'rest-long', roll: '2d10', eff: { dur: 'disp', keep: true, mods: [{ k: 'hp.max', v: '-n' }] }, note: 'с прошлого продолжительного отдыха зуб не отменил ни одного заклинания: максимум хитов меньше на 2к10. Опустился до 0 — вы умираете' }),
    tooth(16, '', 'action', { spell: 'dominate-monster', dc: 18, use: DAWN }),
    tooth(18, 'Ярость тарраска', 'free', { when: 'damage', note: 'за один ход вы получили 20 урона или больше: спасбросок Мудрости Сл 18, провал — следующий ход вы в ярости бьёте без оружия того, кто вас ранил' }),
    tooth(19, 'Огонь дракона', 'action', { area: { shape: 'cone', size: 90 }, save: { ab: 'dex', dc: 24, half: true }, dmg: [{ d: '26d6', t: 'fire' }], exh: 2, note: 'после выдоха у вас две ступени истощения, приложение поставит их само' }),
    tooth(20, 'Помощь богов', 'action', { note: 'опишите, какой помощи просите; что произойдёт, решает мастер. Снова через 7 дней' }),
  ] } });
}
add('telescopic-transporter', 'Отправиться к звёздам', '1 h', 'час наведения. Успех — вы и до восьми согласных существ, касаясь телескопа, переноситесь к цели; провал — «Происшествие»', { check: { skill: 'arcana', dc: 17 } });
add('telescopic-transporter', 'Происшествие', 'free', 'проверка не удалась (мастер может выбрать сам)', { roll: '1d6', table: cards('вы дрейфуете в Астральном море, вы на другом плане, взрыв: 8к6 некротического урона всем в 60 футах; выжившие гуманоиды — как после «Реинкарнации», рядом существо из Астрального моря, вы на другой планете у ближайшей к цели системы, вы у цели и покрыты безвредной слизью') });
for (const [st, dc, psy] of /** @type {[string, number, string][]} */ ([['dormant', 13, ''], ['awakened', 15, '1d6'], ['exalted', 17, '2d6']])) {
  const id = `the-bloody-end-${st}`;
  put(id, { mods: [{ k: 'lang.infernal' }, ...(psy ? [{ k: 'adv.skill-intimidation' }] : [])] });
  for (const s of ['charm-person', 'dominate-person', 'fear']) fix(id, `cast-${s}`, { dc });
  if (st === 'exalted') cast(id, 'dominate-monster', { use: DAWN, dc });
  if (!psy) continue;
  add(id, 'Ужас победителя', 'free', 'атака этим оружием опустила существо до 0 хитов: существа на ваш выбор в 15 футах, провал — испуганы вами до конца вашего следующего хода', { when: 'kill', use: DAWN, save: { ab: 'wis', dc } });
  add(id, 'Кровавый ответ', 'reaction', 'существо попало по вам рукопашной атакой: оно получает урон', { when: 'hit-melee', dmg: [{ d: psy, t: 'psy' }] });
}
put('throne-card', { dropActs: ['throne-card-cast-command'] });
fix('throne-card', 'a1', { note: 'минуту преимущество на Запугивание и Убеждение, и эту же минуту картой можно накладывать «Приказ»', eff: { dur: '1 min', mods: [{ k: 'adv.skill-intimidation' }, { k: 'adv.skill-persuasion' }], acts: [{ id: 'throne-card-command', cost: 'action', spell: 'command', dc: 17, note: 'пока держится эта минута' }] } });
put('thunderbuss', { weapon: { cat: 'martial', range: 'ranged', d: '1d10', t: 'snd', props: ['ammunition', 'firearm'], rng: [30, 90] } });
add('thunderbuss', 'Руна бури', 'bonus', 'шар энергии взрывается в видимой точке. Провал — ещё и без реакций до конца вашего следующего хода', { use: DAWN, range: 30, area: { shape: 'sphere', size: 10 }, save: { ab: 'con', dc: 14, half: true }, dmg: [{ d: '3d6', t: 'snd' }] });
fix('timepiece-of-travel', 'cast-longstrider', { tgt: { self: 'only' }, note: 'на себя, сколько угодно раз' });
add('timepiece-of-travel', 'Пошаговый маршрут', 'free', 'назовите место в 10 милях, известное кому-то в 10 милях от него (хотя бы вам): голос, слышный только вам, ведёт безопасным прямым путём. Об опасных существах, врагах, ловушках и запертых дверях он не знает', { use: DAWN });
put('topaz-annihilator', { base: null, when: 'carried', weapon: { cat: 'martial', range: 'ranged', d: '2d6', t: 'necro', props: ['ammunition', 'firearm', 'two-handed'], rng: [100, 300] } });
add('two-birds-sling', 'Рикошет', 'free', 'попали этой пращой: ещё одна дальнобойная атака по второй цели в 10 футах от первой', { when: 'my-hit', if: 'with:two-birds-sling', grant: { n: 1, only: 'with:two-birds-sling' } });
shoot('unbreakable-arrow', [{ k: 'atk.magic' }], 'Она не ломается: после боя подберите её', undefined, { pay: undefined });
fix('uncommon-glamerweave', 'b2', { when: 'check', hook: 'add-to-roll' });
put('ventilating-lungs', { mods: [{ k: 'immune.airless' }] });
for (const [st, beast, n] of /** @type {[string, string, string][]} */ ([['dormant', '', ''], ['awakened', 'giant-wasp', 'гигантской осы'], ['exalted', 'giant-scorpion', 'гигантского скорпиона']])) {
  // «свойства плаща остаются»: в облике крысы плащ действует
  const id = `verminshroud-${st}`, self = { formKind: 'shapes', tgt: { self: 'only' } };
  const pay = [{ res: `${id}-cast-polymorph` }];
  const form = (creature, what) => ({ id: `${id}-${creature}`, n: `Облик ${what}`, cost: 'action', spell: 'polymorph', pay, ...self, set: { creature }, note: 'та же попытка до рассвета; ум и свойства плаща остаются' });
  put(id, { inForm: true, acts: [form('rat', 'крысы'), ...(st === 'dormant' ? [] : [form('giant-wasp', 'гигантской осы')]), ...(st === 'exalted' ? [form(beast, n)] : [])] });
  fix(id, 'cast-polymorph', { n: 'Облик гигантской крысы', ...self, dc: undefined, set: { creature: 'giant-rat' }, note: 'на себя; Интеллект, Мудрость, Харизма и свойства плаща остаются' });
  if (st === 'dormant') continue;
  put(id, { mods: [{ k: 'res.poi' }, { k: 'sense.darkvision.or', v: 60 }, { k: 'adv.skill-perception', if: 'sense:smell' }] });
  fix(id, 'cast-insect-plague', { dc: 15 });
}
put('verminshroud-dormant', { drop: ['sense.darkvision'], mods: [{ k: 'sense.darkvision.or', v: 60 }] });
put('verminshroud-exalted', { mods: [{ k: 'speed.climb', v: 'speed.walk' }, { k: 'unarmed.die', v: 6 }, { k: 'unarmed.type.pierce' }] });
add('verminshroud-exalted', 'Укусить', 'bonus', 'безоружный удар острыми зубами бонусным действием', { grant: { n: 1, only: 'unarmed' } });
add('verminshroud-exalted', 'Яд укуса', 'free', 'укусили и ранили. Провал — отравлено на минуту; в конце каждого своего хода спасается ещё раз', { when: 'my-hit', if: 'atk:unarmed', save: { ab: 'con', dc: 17 } });
fix('veterans-cane', 'b1', { use: undefined, pay: [{ item: 1 }], hook: 'give', give: { from: ['longsword'] }, note: 'держа трость, скажите слово: она навсегда становится обычным длинным мечом' });
fix('void-card', 'b1', { range: 120, tgt: { n: 3 } });
add('voidwalker-armor', 'Проекция', 'bonus', 'ваш прозрачный двойник в свободном месте в 30 футах, ему ничего не вредит. До конца хода атакуйте и накладывайте заклинания (кроме тех, что на себя), будто стоите на его месте', { use: DAWN, eff: { dur: '1 round', end: 'turn-end' } });
add('voidwalker-armor', 'Шёпот пустоты', 'special', 'проклятие, после каждого продолжительного отдыха: спасбросок Харизмы Сл 11. Провал — душа заперта в предмете на другом плане, тело застыло', { when: 'rest-long' });
put('voidwalker-armor', { when: 'worn' });
add('voting-kit', 'Спрятать или достать набор', 'bonus', 'внутрь помещается один набор инструментов, которым вы владеете. Обыскивающий находит его проверкой Сл 20');
add('vox-seeker', 'Завести', 'action', 'каждый завод — минута работы, до 10 минут. Крабом управляет мастер');
fix('wand-of-conducting', 'p1', { note: 'музыка оркестра слышна на 60 футов и стихает, когда вы перестаёте махать палочкой' });
fix('wand-of-pyrotechnics', 'p1', { range: 60, note: 'безвредная разноцветная вспышка в видимой точке в 60 футах, яркая, как факел, на секунду; треск слышен на 300 футов' });
{
  const id = 'warriors-passkey', sword = `${id}-sword`;
  add(id, 'Стать мечом', 'bonus', 'ключ становится волшебным длинным мечом: +1 к атаке и урону, вы им владеете. Обратно — ещё одно бонусное действие, или если выпустили его из руки', { eff: { dur: 'disp',
    mods: [{ k: 'atk.weapon', v: 1, if: `with:${sword}` }, { k: 'dmg.weapon', v: 1, if: `with:${sword}` }],
    acts: [{ id: sword, n: 'Меч из ключа', cost: 'action', atk: 'melee-weapon', props: ['versatile'], reach: 5, magic: true, dmg: [{ d: '1d10', t: 'force' }], note: 'в действии Атака, пока ключ в облике меча' }] } });
}
fix('wheel-of-stars', 'cast-fly', { dc: undefined, tgt: { self: 'only' }, note: 'только на себя; одна попытка на Полёт и Левитацию' });
fix('wheel-of-stars', 'cast-levitate', { use: undefined, pay: [{ res: 'wheel-of-stars-cast-fly' }], note: 'одна попытка на Полёт и Левитацию' });
add('whisper-jar', 'Справка из сосуда', 'bonus', 'со 2 ранга: спросите о предмете. Успех — сосуд проиграет запись по этой теме', { use: DAWN, check: { skill: 'history', dc: 15 } });
add('whisper-jar', 'Предупреждающий шёпот', 'action', 'с 3 ранга: минуту сосуд шепчет, в какой стороне ближайший враг в 60 футах, даже скрытый или невидимый; расстояние не называет', { use: DAWN, eff: { dur: '1 min' } });
for (const s of ['detect-evil-and-good', 'detect-magic', 'detect-poison-and-disease', 'find-traps', 'identify', 'locate-animals-or-plants']) fix('whisper-jar', `cast-${s}`, { cost: 'action', dc: undefined, note: 'с 4 ранга: одно заклинание из сосуда до рассвета' });
for (const [s, dc, n] of /** @type {[string, number, number][]} */ ([['dormant', 13, 3], ['awakened', 15, 4], ['exalted', 17, 5]])) {
  const id = `will-of-the-talon-${s}`;
  put(id, { mods: [{ k: 'lang.draconic' }, { k: 'lang.infernal' }, ...(s === 'dormant' ? [] : ['acid', 'cold', 'fire', 'elec', 'poi'].map((t) => ({ k: `res.${t}` })))] });
  add(id, 'Устрашающий облик', 'bonus', 'выбранные существа в 30 футах, которые знают о вас. Провал — минуту испуганы вами, в конце каждого своего хода спасаются ещё раз; кто спасся, сутки к этому неуязвим', { use: DAWN, range: 30, save: { ab: 'wis', dc } });
  put(id, { acts: /** @type {[string, string, boolean, string][]} */ ([['acid', 'Дыхание кислотой', true, 'dex'], ['cold', 'Дыхание холодом', false, 'con'], ['fire', 'Дыхание огнём', false, 'dex'], ['elec', 'Дыхание молнией', true, 'dex'], ['poi', 'Дыхание ядом', false, 'con']])
    .map(([t, name, line, ab]) => ({ id: `${id}-${t}`, n: name, cost: 'action', use: DAWN, range: 'self', area: line ? { shape: 'line', size: 30, w: 5 } : { shape: 'cone', size: 15 }, save: { ab, dc, half: true }, dmg: [{ d: `${n}d6`, t }], note: 'каждый вид дыхания — раз до рассвета' })) });
}
add('wyrmreaver-gauntlets', 'Сопротивление на день', 'special', 'после продолжительного отдыха выберите вид урона: сопротивление держится до следующего', { when: 'rest-long', eff: { dur: 'disp', end: 'rest-long', ask: 'К какому урону?', pick: [['acid', 'кислота'], ['cold', 'холод'], ['fire', 'огонь'], ['elec', 'электричество'], ['poi', 'яд']].map(([t, n]) => ({ id: t, n, mods: [{ k: `res.${t}` }] })) } });
add('wyrmreaver-gauntlets', 'Призрачные кулаки', 'bonus', 'минуту в свой ход вы бьёте без оружия на 30 футов: кулаки летят к цели и возвращаются', { use: DAWN, eff: { dur: '1 min', end: 'incapacitated', acts: [{ id: 'wyrmreaver-gauntlets-prone', n: 'Кулак сбивает с ног', cost: 'free', when: 'my-hit', if: 'atk:unarmed', save: { ab: 'str', dc: '8 + pb + mod.str' }, note: 'только если попали безоружной провоцированной атакой: провал — цель падает ничком' }] } });
put('acheron-blade', { mods: [{ k: 'immune.turn-undead' }] });
add('acheron-blade', 'Тёмное благословение', 'action', 'держа меч', { use: { n: 1, on: 'dusk' }, thp: '1d4 + 4', tgt: { n: 1, self: 'only' } });
add('acheron-blade', 'Лишить духа', 'free', 'попали этим мечом: у цели помеха на следующий спасбросок до конца вашего следующего хода. Не действует на тех, кого нельзя испугать', { when: 'my-hit', if: 'with:acheron-blade', use: { n: 1, on: 'dusk' } });
shoot('adamantine-ammunition', [], 'Попали по предмету — попадание критическое');
fix('armor-of-fungal-spores', 'l1', { range: 'self', area: { shape: 'emanation', size: 10 }, note: 'споры заполняют 10 футов вокруг вас. Провал — отравлено до конца вашего следующего хода' });
put('armor-of-safeguarding', { mods: [{ k: 'hp.max', v: '10 + lvl' }] });
for (const s of ['jump', 'levitate']) fix('armor-of-weightlessness', `cast-${s}`, { tgt: { self: 'only' }, note: 'только на себя' });

/** Драконий выдох, который впитала вещь: вид урона называет мастер. */
const BREATH = ['acid', 'cold', 'fire', 'force', 'elec', 'necro', 'poi', 'psy', 'rad', 'snd'];
for (const [s, die, cone, dc, n] of /** @type {[string, number, number, number, number][]} */ ([['stirring', 1, 0, 0, 0], ['wakened', 2, 30, 16, 8], ['ascendant', 3, 60, 18, 12]])) {
  const id = `${s}-dragons-wrath-weapon`;
  add(id, 'Чей выдох в оружии', 'special', `вид урона называет мастер, выберите его один раз: каждое попадание этим оружием наносит ещё ${die}к6 такого урона`, { eff: { dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: `${die}d6`, t: BREATH, if: `with:${id}` }] } });
  put(id, { acts: [{ id: `${id}-l1`, n: 'Гнев дракона', cost: 'free', when: 'crit', if: `with:${id}`, dmg: [{ d: '5', t: BREATH, apart: true }], note: 'на к20 этой атаки выпало 20: столько получает каждое выбранное существо в 5 футах от цели' }] });
  if (cone) add(id, 'Выдох дракона', 'action', 'держа оружие; вид урона тот же, что у дракона', { use: DAWN, range: 'self', area: { shape: 'cone', size: cone }, save: { ab: 'dex', dc, half: true }, dmg: [{ d: `${n}d6`, t: BREATH }] });
}
{
  const id = 'blade-of-the-medusa';
  put(id, { when: 'held' });
  add(id, 'Взгляд медузы', 'free', 'на к20 этой атаки выпало 20. Провал — цель опутана и спасается в конце каждого своего хода: три успеха — свободна, три провала — окаменела на час. Не действует на бесплотных, на тех, у кого есть легендарные действия или иммунитет к урону меча', { when: 'crit', if: `with:${id}`, save: { ab: 'con', dc: 15 } });
  add(id, 'Выпала 1: каменею', 'special', 'проклятие: на к20 атаки этим мечом выпала 1, и вы провалили спасбросок Телосложения Сл 15. Спасайтесь в конце каждого своего хода: три успеха — снимите эффект, три провала — вы окаменели на час', { eff: { dur: 'disp', cond: ['restrained'] } });
}
put('bloodseeker-ammunition', { drop: ['adv.attack'] });
shoot('bloodseeker-ammunition', [{ k: 'adv.attack', if: 'atk:ranged & vs:bloodseeker' }, { k: 'atk.magic' }], 'Преимущество, если у цели не все хиты');
put('bloodshed-blade', { drop: ['dmg.weapon'], mods: [{ k: 'dmg.weapon', v: 'max(1, mod.con)' }] });
add('bloodshed-blade', 'Руна крови', 'free', 'атакуете этим мечом, можно уже увидев бросок: потратьте кость хитов и прибавьте её к броску атаки', { when: ['attack', 'miss'], if: 'with:bloodshed-blade', use: DAWN, pay: [{ hd: 1 }], hook: 'add-to-roll', roll: '1d(die)' });
add('bloodshed-blade', 'Руна крови: урон', 'free', 'атака с руной крови попала: потратьте сколько угодно костей хитов', { when: 'my-hit', if: 'with:bloodshed-blade', use: DAWN, pay: [{ hd: 'n', min: 1 }], dmg: [{ d: '(n)d(die)', t: 'weapon' }] });
fix('bow-of-melodies', 'l1', { note: 'до броска атаки этим луком, если владеете Выступлением. Одна мелодия на атаку', eff: { dur: '1 round', end: 'attack', ask: 'Насколько вы владеете Выступлением?', pick: [{ id: 'prof', n: 'Владение: +1 к атаке', mods: [{ k: 'atk.ranged-weapon', v: 1 }] }, { id: 'exp', n: 'Компетентность: +2 к атаке', mods: [{ k: 'atk.ranged-weapon', v: 2 }] }] } });
put('clockwork-armor', { when: 'worn' });
add('clockwork-armor', 'Точный ход', 'free', 'сделали любой бросок к20: замените выпавшее число на 10', { when: ['fail-check', 'fail-save', 'miss'], pay: [{ charges: 1 }], hook: 'roll-twenty', to: 10 });
put('corpse-slayer', { mods: [{ k: 'dmg.dice.weapon', v: '1d8', if: 'target:undead' }] });
add('crystal-blade', 'Вернуть свет', 'free', 'попали этим мечом по существу: сколько нанёс его урон излучением, столько хитов и вернулось', { when: 'my-dmg', if: 'with:crystal-blade', pay: [{ charges: 1 }], drain: 'last', drainT: 'rad' });
shoot('dried-leech', [], 'Попали — пиявка вцепилась: жмите «Пиявка грызёт» в начале каждого хода цели', [{ id: 'dried-leech-bite', n: 'Пиявка грызёт', cost: 'free', dmg: [{ d: '1d4', t: 'pierce', apart: true }], note: 'начало хода цели. Нанесла всего 10 урона или больше, цель умерла либо пиявку оторвали действием — снимите эффект' }]);
add('gamblers-blade', 'Поставить на меч', 'special', 'на рассвете выберите прибавку меча: на столько же хуже спасброски от смерти', { use: DAWN, eff: { dur: 'disp', ask: 'Какая прибавка?', pick: [1, 2, 3].map((v) => ({ id: `plus-${v}`, n: `+${v} к атаке и урону, −${v} к спасброскам от смерти`, mods: [{ k: 'atk.weapon', v, if: 'with:gamblers-blade' }, { k: 'dmg.weapon', v, if: 'with:gamblers-blade' }, { k: 'save.death', v: -v }] })) } });
add('glimmering-moonbow', 'Полупрозрачность', 'bonus', 'держа лук: сопротивление дробящему, колющему и рубящему урону до начала вашего следующего хода', { use: DAWN, eff: { dur: '1 round', end: 'turn-start', mods: ['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}` })) } });
symbiont('living-armor', 'доспех врос в вас');
add('living-armor', 'Накормить доспех', 'special', 'сразу после продолжительного отдыха: отдайте половину оставшихся костей хитов, округляя вверх. Не хотите — «Не кормить доспех»', { when: 'rest-long', use: DAWN, pay: [{ hd: 'n', min: 1 }] });
add('living-armor', 'Не кормить доспех', 'special', 'сразу после продолжительного отдыха, вместо костей хитов: одна ступень истощения', { when: 'rest-long', use: DAWN, exh: 1 });
put(['mithral-plus-1-armor', 'molten-bronze-skin'], { mods: [{ k: 'stealth.armor' }] });
put('mithral-plus-1-armor', { mods: [{ k: 'armor.str.none' }] });
{
  const id = 'polymorph-blade';
  const FORMS = ['тираннозавр', 'гигантская обезьяна', 'слон', 'гигантский скорпион', 'носорог', 'белый медведь', 'гигантская жаба', 'гигантский орёл', 'чёрный медведь', 'крокодил', 'волк', 'верховая лошадь', 'бык', 'гигантская лягушка', 'ядовитая змея', 'ястреб', 'осьминог', 'кошка', 'крыса', 'кролик'];
  const table = FORMS.map((n, i) => [i + 1, i + 1, n]);
  put(id, { when: 'held' });
  add(id, 'Обратить цель', 'free', 'на к20 этой атаки выпало 20. Провал — на цель действует «Превращение», облик по к20. Не действует на перевёртышей, на тех, у кого есть легендарные действия или иммунитет к урону меча', { when: 'crit', if: `with:${id}`, save: { ab: 'wis', dc: 15 }, roll: '1d20', table });
  add(id, 'Выпала 1: какой облик', 'special', 'проклятие: на к20 атаки этим мечом выпала 1, и на час вы превращаетесь. Узнайте облик и нажмите «Превратиться»', { roll: '1d20', table });
  add(id, 'Превратиться', 'special', 'проклятие меча, на час: выберите облик, который выпал. Тираннозавра, обезьяну или кролика, если их нет в списке, ведёт мастер', { spell: 'polymorph', tgt: { self: 'only' }, noConc: true, spellDur: '1 h' });
}
shoot('silvered-ammunition', [], 'Оно посеребрено: скажите об этом мастеру, если цель боится серебра');
add('sword-of-the-planes', 'Рассечь границу миров', 'action', 'держа меч: в свободном месте в 5 футах на минуту открывается разлом до 10 на 10 футов в другой план, в названное место или рядом с ним. Кто вошёл, оказывается там', { use: DAWN, eff: { dur: '1 min' } });
add('vicious-plus-1-weapon', 'Жестокий удар', 'free', 'на к20 атаки этим оружием выпало 20', { when: 'crit', if: 'with:vicious-plus-1-weapon', dmg: [{ d: '7', t: 'weapon', apart: true }] });
shoot('walloping-ammunition', [{ k: 'atk.magic' }], 'Попали — цель спасается', [{ id: 'walloping-ammunition-hit', n: 'Опрокинуть', cost: 'free', when: 'my-hit', next: true, if: 'atk:ranged & atk:weapon', save: { ab: 'str', dc: 10 }, note: 'провал — цель падает ничком' }]);
shoot('winged-ammunition', [{ k: 'cover.ignore', if: 'atk:ranged' }, { k: 'atk.magic' }], 'Дальняя дистанция ему не помеха, укрытия на половину и на три четверти не считаются');

// ——— найдено повторной сверкой ———
add('kyrzins-ooze', 'Бесформенность', 'action', 'минуту вы и всё, что на вас, проходите в щель шириной 1 дюйм, не протискиваясь', { use: DAWN, eff: { dur: '1 min' } });
add('kyrzins-ooze', 'Кислотное дыхание', 'action', 'вы выдыхаете кислоту линией шириной 5 футов', { use: DAWN, range: 'self', area: { shape: 'line', size: 30, w: 5 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '8d8', t: 'acid' }] });
put('murgaxors-orb', { when: 'held' });
add('murgaxors-orb', 'Коснуться гуманоида', 'special', 'коснулись гуманоида, держа сферу. Провал — проклят; что с ним сделает сфера, решает мастер', { range: 'touch', save: { ab: 'wis', dc: 10 } });
add('horizon-puzzle-cube', 'Решить головоломку', 'special', '30 минут работы. Успех — перед вами на 10 минут открывается портал на площадку демиплана', { check: { skill: 'investigation', dc: 25 } });
put('horizon-puzzle-cube', { when: 'held' });
add('mighty-servant-of-leuk-o', 'Приказать машине', 'action', 'сидя внутри: одно из действий самой машины или другое действие. Двигать её по скорости и раз в ход открыть или закрыть люк можно без действия');
add('mighty-servant-of-leuk-o', 'Удар кулаком вдогонку', 'reaction', 'сидя внутри: существо провоцирует атаку машины, и она один раз бьёт его Разрушительным кулаком', { when: 'enemy-leaves' });
add('mighty-servant-of-leuk-o', 'Взрыв машины', 'special', 'код самоуничтожения, три раунда подряд действиями двух пилотов: все в 100 футах от машины. Пилоты внутри погибают', { area: { shape: 'sphere', size: 100 }, save: { ab: 'dex', dc: 25, half: true }, dmg: [{ d: '25d6', t: 'force' }, { d: '25d6', t: 'elec' }, { d: '25d6', t: 'snd' }] });
put('mighty-servant-of-leuk-o', { when: 'carried' });

// ——— чего не хватало: арбалет звёздного выстрела («Книга многих вещей», стр. 38), основой любой из трёх арбалетов ———
const STAR = 'with:starshot-crossbow & atk:ranged';
const star = (/** @type {string} */ id, /** @type {string} */ n, /** @type {string} */ note, /** @type {any} */ eff) => ({
  id: `starshot-${id}`, n, cost: 'bonus', pay: [{ charges: 1 }], eff: { id: `starshot-${id}`, dur: 'next-turn-end', ...eff }, note,
});
put('starshot-crossbow', {
  when: 'held', mods: [{ k: 'loading.none', if: 'with:starshot-crossbow' }, { k: 'ammo.none', if: 'with:starshot-crossbow' }],
  acts: [
    star('balance', 'Созвездие Равновесия', 'до конца вашего следующего хода: когда попадёте из этого арбалета, вы или существо в 30 футах от вас восстановит хиты. Один раз', {
      acts: [{ id: 'starshot-balance-heal', n: 'Равновесие: вылечить', cost: 'free', when: 'my-hit', if: STAR, range: 30, tgt: { n: 1, self: true }, heal: '1d8 + pb', ends: 'starshot-balance', note: 'попали: лечите себя или существо в 30 футах от вас' }],
    }),
    star('flames', 'Созвездие Пламени', 'до конца вашего следующего хода каждое попадание из этого арбалета наносит ещё 2к8 урона огнём', { mods: [{ k: 'dmg.dice.weapon', v: '2d8', t: 'fire', if: STAR }] }),
    star('rogue', 'Созвездие Плута', 'до конца вашего следующего хода вы невидимы вместе со всем, что на вас. Атака невидимость не снимает', { cond: ['invisible'] }),
  ],
});
