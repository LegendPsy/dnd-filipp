// Расходники редакции 2014 (этап И8): зелья, масла, свитки, яды, склянки, боеприпасы +N, пыль и другие вещи «на один раз».
// Что вещь делает, записано действием вещи (acts) с ценой «штука вещи» ({item: 1}): нажал — штука ушла из сумки,
// эффект лёг на героя (длительность, изменения), лечение и урон брошены, состояния сняты. Тексты вещей — этап И5,
// здесь только механика и короткая пометка note: что происходит, когда механика числом не выражается.
//
// Источники цифр: DMG гл. 7 («Potions», «Scrolls», «Poisons»), PHB гл. 5 («Снаряжение»), XGE, TCE, EGW, WDMM.
// Эти данные накладываются поверх записей magic.js, gear.js, gear-more.js при сборке `items` (index.js): сборщик
// волшебных вещей пересобирает magic.js, а этот файл остаётся в репозитории как есть.

import { CLOUD } from '../forms.js';

/** Цена всех расходников: одна штука вещи. */
const ONE = [{ item: 1 }];

/**
 * Действие расходника.
 * @param {string} id id вещи @param {string} word как называется кнопка @param {any} more остальное
 */
const act = (id, word, more = {}) => ({ id: `${id}-use`, n: word, cost: 'action', pay: ONE, ...more });

/** Выпить: действие, эффект на герое. @param {string} id @param {any} eff @param {any} [more] */
const drink = (id, eff, more = {}) => act(id, 'Выпить', { eff, ...more });

/** Зелье, которое просто лечит. @param {string} id @param {string} heal */
const heals = (id, heal) => act(id, 'Выпить', { tgt: { self: 'only' }, heal });

/** @type {Record<string, string>} вид урона зелья сопротивления → ключ вида урона приложения */
const RES = { acid: 'acid', cold: 'cold', fire: 'fire', force: 'force', lightning: 'elec', necrotic: 'necro', poison: 'poi', psychic: 'psy', radiant: 'rad', thunder: 'snd' };

/** @type {Record<string, number>} зелья силы великанов: до какого значения поднимается Сила */
const GIANT = { hill: 21, frost: 23, stone: 23, fire: 25, cloud: 27, storm: 29 };

/** Круги свитков: id вещи → круг. */
const SCROLLS = {
  'spell-scroll-cantrip': 0, 'spell-scroll-1st-level': 1, 'spell-scroll-2nd-level': 2, 'spell-scroll-3rd-level': 3, 'spell-scroll-4th-level': 4,
  'spell-scroll-5th-level': 5, 'spell-scroll-6th-level': 6, 'spell-scroll-7th-level': 7, 'spell-scroll-8th-level': 8, 'spell-scroll-9th-level': 9,
};

/** Существа, от которых защищает свиток защиты: id → «от кого». */
const PROTECT = { aberrations: 'аберраций', beasts: 'зверей', celestials: 'небожителей', elementals: 'элементалей', fey: 'фей', fiends: 'исчадий', plants: 'растений', undead: 'нежити' };

/** Яд на оружие: следующее попадание добавляет урон и спасбросок цели. @param {string} id @param {number} dc @param {string} d @param {string} when */
const coat = (id, dc, d, half = false, when = '1 min') => act(id, 'Нанести на оружие', {
  eff: { dur: when, acts: [{ id: `${id}-hit`, n: 'Яд на оружии', cost: 'auto', when: 'my-hit', next: true, if: 'atk:weapon & !atk:unarmed', save: { ab: 'con', dc, ...(half ? { half: true } : {}) }, dmg: [{ d, t: 'poi' }] }] },
});

/** Боеприпас +N: заряжаете им дальнобойное оружие, следующая атака получает +N к броску и к урону. @param {string} id @param {number} n */
const ammoPlus = (id, n) => act(id, 'Выстрелить', {
  cost: 'free',
  eff: { dur: 'disp', end: 'attack', mods: [{ k: 'atk.ranged-weapon', v: n }, { k: 'dmg.ranged-weapon', v: n }, { k: 'atk.magic' }] },
  note: `следующая атака дальнобойным оружием этим боеприпасом: +${n} к броску атаки и к урону, удар магический`,
});

/**
 * Действия расходников: id вещи → поля, которые накладываются на запись вещи.
 * @type {Record<string, {acts: any[], when?: string}>}
 */
export const USE = {};

/** @param {string} id @param {any[]} acts */
const put = (id, ...acts) => { USE[id] = { when: 'carried', acts }; };

// ——— лечение ———
put('potion-of-healing', heals('potion-of-healing', '2d4 + 2'));
put('potion-of-greater-healing', heals('potion-of-greater-healing', '4d4 + 4'));
put('potion-of-superior-healing', heals('potion-of-superior-healing', '8d4 + 8'));
put('potion-of-supreme-healing', heals('potion-of-supreme-healing', '10d4 + 20'));
put('keoghtoms-ointment', act('keoghtoms-ointment', 'Принять дозу', {
  tgt: { self: 'only' }, heal: '2d8 + 2', cure: ['poisoned', 'disease'], pay: [{ item: 1 }],
  note: 'в баночке 1к4 + 1 доз: одна доза за раз, в сумке считается штуками; снимает отравление и болезнь',
}));
put('elixir-of-health', act('elixir-of-health', 'Выпить', { cure: ['blinded', 'deafened', 'paralyzed', 'poisoned', 'disease'], note: 'заодно лечит любую болезнь' }));
put('potion-of-vitality', drink('potion-of-vitality', { dur: '24 h' }, {
  cure: ['poisoned', 'disease', 'exhaustion'],
  note: 'снимает истощение, яд и болезнь; сутки каждая потраченная кость хитов лечит по максимуму: возьмите наибольшее значение кости + модификатор Телосложения',
}));
put('antitoxin', drink('antitoxin', { dur: '1 h', mods: [{ k: 'adv.save', if: 'vs:poison' }] }));
put('blood-of-the-lycanthrope-antidote', act('blood-of-the-lycanthrope-antidote', 'Выпить', { note: 'снимает проклятие ликантропии, наложенное укусом ликантропа или похожим' }));
put('mummy-rot-antidote', act('mummy-rot-antidote', 'Выпить', { note: 'излечивает от мумийной гнили' }));
put('thessaltoxin-antidote', act('thessaltoxin-antidote', 'Выпить', { note: 'прекращает превращение, наложенное фессалтоксином' }));
put('healers-kit', act('healers-kit', 'Стабилизировать', {
  pay: undefined, use: { n: 10, on: 'never' },
  note: 'тратит одно из десяти применений: существо с 0 хитов становится стабильным без проверки Мудрости (Медицина)',
}));

// ——— сопротивления ———
for (const [name, key] of Object.entries(RES)) {
  const id = `potion-of-${name}-resistance`;
  put(id, drink(id, { dur: '1 h', mods: [{ k: `res.${key}` }] }));
}

// ——— сила великанов ———
for (const [name, score] of Object.entries(GIANT)) {
  const id = `potion-of-${name}-giant-strength`;
  put(id, drink(id, { dur: '1 h', mods: [{ k: 'ab.str.min', v: score }] }, { note: `Сила становится ${score}, если сейчас она ниже` }));
}

// ——— остальные зелья и масла ———
put('potion-of-advantage', drink('potion-of-advantage', { dur: '1 h' }, { note: 'один раз за час: преимущество на проверку, атаку или спасбросок по вашему выбору; воспользуетесь — снимите эффект вручную' }));
put('potion-of-animal-friendship', drink('potion-of-animal-friendship', { dur: '1 h' }, { note: 'час накладывайте «Дружбу с животными» (Сл 13) сколько угодно, без ячеек и компонентов' }));
put('potion-of-aqueous-form', drink('potion-of-aqueous-form', {
  dur: '10 min',
  mods: [{ k: 'no.attack' }, { k: 'no.cast' }, { k: 'no.speech' }, { k: 'no.item' }, { k: 'speed.only.swim', v: 30 }, { k: 'adv.save-str' }, { k: 'adv.save-dex' }, { k: 'adv.save-con' }, { k: 'res.blunt', if: 'vs:nonmagical' }, { k: 'res.pierce', if: 'vs:nonmagical' }, { k: 'res.slash', if: 'vs:nonmagical' }],
}, { note: 'вы лужа воды: нельзя говорить, атаковать и накладывать заклинания; кончается при недееспособности или смерти' }));
put('potion-of-clairvoyance', drink('potion-of-clairvoyance', { dur: '10 min' }, { note: 'действует «Подсматривание»: невидимый орган чувств в месте, которое вы знаете' }));
put('potion-of-climbing', drink('potion-of-climbing', { dur: '1 h', mods: [{ k: 'speed.climb', v: 'speed.walk' }, { k: 'adv.skill-athletics', if: 'terrain:climb' }] }, { note: 'преимущество на проверки Атлетики, чтобы лазать' }));
put('potion-of-comprehension', drink('potion-of-comprehension', { dur: '1 h' }, { note: 'действует «Понимание языков»' }));
put('potion-of-diminution', drink('potion-of-diminution', {
  rolled: '1d4 h',
  mods: [{ k: 'dmg.weapon', v: '-1d4' }, { k: 'dis.check-str' }, { k: 'dis.save-str' }],
}, { note: 'вы уменьшились вдвое; без концентрации, длится 1к4 часа' }));
put('potion-of-growth', drink('potion-of-growth', {
  rolled: '1d4 h',
  mods: [{ k: 'dmg.weapon', v: '1d4' }, { k: 'adv.check-str' }, { k: 'adv.save-str' }],
}, { note: 'вы выросли вдвое; без концентрации, длится 1к4 часа' }));
put('potion-of-dragons-majesty', drink('potion-of-dragons-majesty', { dur: '1 h' }, { note: 'вы взрослый дракон того же вида, что и чешуя в зелье: берите его показатели, но язык, характер и память свои; Облик, легендарные действия и логово недоступны' }));
put('potion-of-fire-breath', drink('potion-of-fire-breath', {
  dur: '1 h',
  acts: [{ id: 'potion-of-fire-breath-breathe', n: 'Дохнуть огнём', cost: 'bonus', range: 30, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '4d6', t: 'fire' }], note: 'не больше трёх раз; после третьего эффект кончается' }],
}, { note: 'час можно бонусным действием дохнуть огнём на цель в 30 футах, не больше трёх раз' }));
put('potion-of-flying', drink('potion-of-flying', { dur: '1 h', mods: [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }] }, { note: 'если зелье кончилось в воздухе, вы падаете' }));
put('potion-of-gaseous-form', drink('potion-of-gaseous-form', { dur: '1 h', mods: CLOUD }, { note: 'действует «Газообразная форма» без концентрации; кончить можно бонусным действием' }));
put('potion-of-giant-size', drink('potion-of-giant-size', {
  dur: '24 h',
  mods: [{ k: 'size', v: 1 }, { k: 'ab.str.min', v: 25 }, { k: 'hp.max.mul', v: 2 }],
}, { note: 'вы Огромный; максимум и текущие хиты удвоены, досягаемость рукопашных атак +5 футов, у оружия втрое больше костей урона; хиты сверх максимума потом станут временными' }));
put('potion-of-heroism', act('potion-of-heroism', 'Выпить', {
  tgt: { self: 'only' }, thp: '10',
  eff: { dur: '1 h', mods: [{ k: 'atk.all', v: '1d4' }, { k: 'save.all', v: '1d4' }] },
  note: '10 временных хитов на час и действует «Благословение» без концентрации',
}));
put('potion-of-invisibility', drink('potion-of-invisibility', { dur: '1 h', cond: ['invisible'], end: ['attack', 'cast'] }, { note: 'кончается раньше, если вы атакуете или накладываете заклинание' }));
put('potion-of-invulnerability', drink('potion-of-invulnerability', { dur: '1 min', mods: [{ k: 'res.all' }] }));
put('potion-of-longevity', act('potion-of-longevity', 'Выпить', { note: 'возраст уменьшается на 1к6 + 6 лет, не ниже 13; каждое следующее такое зелье с накопленной вероятностью 10% вместо этого состарит на столько же' }));
put('potion-of-maximum-power', drink('potion-of-maximum-power', {
  dur: '1 min', end: 'cast-dmg', alter: [{ k: 'dmg.max', if: 'has:dmg & !lvl:5' }],
}, { note: 'первое заклинание с уроном не выше 4 круга за минуту: каждая кость урона — наибольшая' }));
for (const [kind, who, dur] of [['beast', 'зверей', 'dominate-beast'], ['humanoid', 'гуманоидов', 'dominate-person'], ['monster', 'чудовищ', 'dominate-monster']]) {
  const id = `potion-of-mind-control-${kind}`;
  put(id, drink(id, { dur: '1 round' }, { note: `до конца следующего вашего хода выберите существо (${who}): наложите на него «${dur}» с Сл 15; не успели — зелье пропало; при провале цели действует час без концентрации, помеха цели на новые спасброски` }));
}
put('potion-of-mind-reading', drink('potion-of-mind-reading', { dur: '1 min' }, { note: 'действует «Чтение мыслей» (Сл 13)' }));
put('potion-of-poison', act('potion-of-poison', 'Выпить', {
  dmg: [{ d: '3d6', t: 'poi' }], save: { ab: 'con', dc: 13 },
  note: 'выглядит как целебное зелье. Провал спасброска: отравлены; в начале каждого своего хода — 3к6 урона ядом, в конце хода повторяйте спасбросок: успех уменьшает урон следующих ходов на 1к6, на нуле яд кончается',
}));
put('potion-of-polychromy', drink('potion-of-polychromy', { dur: '1 h' }, { note: 'бонусным действием меняйте цвет себя и всего при вас; под цвет окружения — преимущество на Скрытность' }));
put('potion-of-possibility', drink('potion-of-possibility', { dur: '8 h' }, { note: 'две частицы возможности: потратив частицу, бросьте лишний к20 к своей атаке, проверке или спасброску (или к атаке по вам) и выберите любой из двух; другого осколка с этого не получить' }));
put('potion-of-psionic-fortitude', drink('potion-of-psionic-fortitude', { dur: '1 h', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:stunned' }] }, { note: 'преимущество на спасброски, чтобы избежать или прекратить очарование и ошеломление' }));
put('potion-of-speed', drink('potion-of-speed', { dur: '1 min', mods: [{ k: 'ac', v: 2 }, { k: 'speed.mul', v: 2 }, { k: 'adv.save-dex' }] }, { note: 'действует «Ускорение» без концентрации: лишнее действие в ход, когда кончится — потеря следующего хода' }));
put('potion-of-watchful-rest', drink('potion-of-watchful-rest', { dur: '8 h', mods: [{ k: 'immune.sleep-magic' }] }, { note: 'магия не усыпит; можно не спать на продолжительном отдыхе и получить его пользу' }));
put('potion-of-water-breathing', drink('potion-of-water-breathing', { dur: '1 h', mods: [{ k: 'breathe.water' }] }));
put('bottled-breath', act('bottled-breath', 'Вдохнуть', { note: 'выдохните: «Порыв ветра»; или задержите: час не надо дышать (можно закончить раньше, но выдоха не будет)' }));
put('philter-of-love', drink('philter-of-love', { dur: '1 h' }, { note: 'первое существо, которое вы увидите в течение 10 минут, очарует вас на час; подходящее по вкусам вы считаете настоящей любовью' }));
put('oil-of-etherealness', act('oil-of-etherealness', 'Натереть', { cost: '10 min', eff: { dur: '1 h' }, note: 'натёртый (вы или другое существо Среднего размера и меньше; за размер больше — ещё один флакон) час в «Эфирности»' }));
put('oil-of-sharpness', act('oil-of-sharpness', 'Нанести на оружие', { cost: '1 min', eff: { dur: '1 h' }, note: 'одно рубящее или колющее оружие, либо до 5 боеприпасов: час волшебное, +3 к броскам атаки и урону — отметьте это на оружии как +3 вручную' }));
put('oil-of-slipperiness', act('oil-of-slipperiness', 'Натереть', { cost: '10 min', eff: { dur: '8 h', mods: [{ k: 'cimm.restrained' }, { k: 'cimm.grappled' }] }, note: 'натёртое существо Среднего размера и меньше 8 часов под «Свободой перемещения»; или вылить на землю действием: 10 футов «Скольжения» на 8 часов' }));

// ——— свитки ———
for (const [id, lvl] of Object.entries(SCROLLS)) {
  put(id, act(id, 'Прочесть', { scroll: lvl, note: 'заклинание должно быть в списке вашего класса; выше ваших ячеек — проверка вашей характеристики Сл 10 + круг, провал сжигает свиток впустую' }));
}
for (const [kind, who] of Object.entries(PROTECT)) {
  const id = `scroll-of-protection-from-${kind}`;
  put(id, act(id, 'Прочесть', { eff: { dur: '5 min' }, note: `невидимый барьер вокруг вас: цилиндр радиусом 5 и высотой 10 футов; ${who} не могут в него войти и действовать внутри. Если вы сами подвинетесь так, что существо окажется внутри, барьер исчезнет. Существо может действием проверкой Харизмы Сл 15 перестать подчиняться барьеру` }));
}
put('scroll-of-tarrasque-summoning', act('scroll-of-tarrasque-summoning', 'Прочесть', { note: 'тараск появляется в свободном месте в пределах мили, которое вы видите; он враждебен всем, кроме себя, и исчезает на 0 хитов' }));
put('scroll-of-the-comet', act('scroll-of-the-comet', 'Прочесть', {
  range: '1 mi', area: { shape: 'sphere', size: 500 }, save: { ab: 'dex', dc: 20, half: true }, dmg: [{ d: '30d10', t: 'force' }],
  note: 'нужно быть под открытым небом, иначе свиток пропадает впустую; кратер глубиной 50 футов, постройки и ненадетые немагические вещи в нём уничтожены',
}));

// ——— яды и склянки ———
put('basic-poison', coat('basic-poison', 10, '1d4'));
put('serpent-venom', coat('serpent-venom', 11, '3d6', true));
put('wyvern-poison', coat('wyvern-poison', 15, '7d6', true));
put('purple-worm-poison', coat('purple-worm-poison', 19, '12d6', true));
put('drow-poison', act('drow-poison', 'Нанести на оружие', {
  eff: { dur: '1 min', acts: [{ id: 'drow-poison-hit', n: 'Яд дроу на оружии', cost: 'auto', when: 'my-hit', next: true, if: 'atk:weapon & !atk:unarmed', save: { ab: 'con', dc: 13 }, note: 'провал: отравлен на час; провал на 5 и больше — ещё и без сознания, пока отравлен, проснётся от урона или если его растрясти действием' }] },
}));
put('oil-of-taggit', act('oil-of-taggit', 'Применить', { note: 'на кожу (Сл 13, Телосложение): провал — отравлен на 24 часа и без сознания, проснётся от урона' }));
put('essence-of-ether', act('essence-of-ether', 'Применить', { note: 'вдохнули (Сл 15, Телосложение): провал — отравлен на 8 часов и без сознания, проснётся от урона или если его растрясти' }));
put('malice', act('malice', 'Применить', { note: 'вдохнули (Сл 15, Телосложение): провал — отравлен на час и ослеплён' }));
put('burnt-othur-fumes', act('burnt-othur-fumes', 'Применить', { note: 'вдохнули (Сл 13, Телосложение): провал — 3к6 урона ядом, в начале каждого хода повторять; каждый следующий провал — 1к6, после трёх успехов яд кончается' }));
put('carrion-crawler-mucus', act('carrion-crawler-mucus', 'Применить', { note: 'через кожу (Сл 13, Телосложение): провал — отравлен на минуту и парализован, в конце каждого хода повторяет спасбросок' }));
put('assassins-blood', act('assassins-blood', 'Применить', { note: 'выпили (Сл 10, Телосложение): провал — 1к12 урона ядом и отравлен на 24 часа; успех — половина урона' }));
put('midnight-tears', act('midnight-tears', 'Применить', { note: 'выпили: до полуночи ничего; если яд не нейтрализован, в полночь спасбросок Телосложения Сл 17: провал — 9к6 урона ядом, успех — половина' }));
put('pale-tincture', act('pale-tincture', 'Применить', { note: 'выпили (Сл 16, Телосложение): провал — 1к6 урона ядом и отравлен; раз в сутки повторять, пока не будет семи успехов; пока яд держится, урон от него не лечится' }));
put('truth-serum', act('truth-serum', 'Применить', { note: 'выпили (Сл 11, Телосложение): провал — отравлен на час и не может сознательно лгать' }));
put('alchemists-fire', act('alchemists-fire', 'Бросить', {
  atk: 'ranged-weapon', hit: 'mod.dex', range: 20, dmg: [{ d: '1d4', t: 'fire' }],
  note: 'попадание: цель горит и в начале каждого своего хода получает 1к4 огня, пока кто-нибудь действием не потушит (проверка Ловкости Сл 10)',
}));
put('alchemists-doom', act('alchemists-doom', 'Бросить', {
  atk: 'ranged-weapon', hit: 'mod.dex', range: 20, dmg: [{ d: '2d6', t: 'fire' }],
  note: 'попадание: цель горит и в начале каждого своего хода получает 2к6 огня, пока действием не потушит (проверка Ловкости Сл 10)',
}));
put('acid-vial', act('acid-vial', 'Бросить', { atk: 'ranged-weapon', hit: 'mod.dex', range: 20, dmg: [{ d: '2d6', t: 'acid' }] }));
put('holy-water', act('holy-water', 'Бросить', {
  atk: 'ranged-weapon', hit: 'mod.dex', range: 20, dmg: [{ d: '2d6', t: 'rad' }],
  note: 'урон получает только исчадие или нежить; остальным вода безвредна',
}));
put('oil-flask', act('oil-flask', 'Бросить', {
  atk: 'ranged-weapon', hit: 'mod.dex', range: 20, dmg: [{ d: '5', t: 'fire' }],
  note: 'масло горит только если подожжено; облить существо или 5-футовую клетку: 5 огня при воспламенении, горящее масло горит 2 раунда',
}));
put('bomb', act('bomb', 'Бросить', { range: 60, area: { shape: 'sphere', size: 5 }, save: { ab: 'dex', dc: 12 }, dmg: [{ d: '3d6', t: 'fire' }] }));
put('blasting-powder', act('blasting-powder', 'Взорвать', { area: { shape: 'sphere', size: 5 }, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '3d6', t: 'blunt' }], note: 'несколько мешочков, связанные вместе: +1к6 урона и +5 футов радиуса за каждый следующий (до 10к6 и 20 футов)' }));
put('fragmentation-grenade', act('fragmentation-grenade', 'Бросить', { range: 60, area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d6', t: 'pierce' }] }));
put('concussion-grenade', act('concussion-grenade', 'Бросить', { range: 60, area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '6d6', t: 'force' }] }));
put('sleep-grenade', act('sleep-grenade', 'Бросить', { range: 60, area: { shape: 'sphere', size: 20 }, save: { ab: 'con', dc: 15 }, note: 'провал: без сознания на час; кончается от урона или если растрясти действием' }));
put('smoke-grenade', act('smoke-grenade', 'Бросить', { range: 60, note: 'через раунд после падения облако дыма радиусом 20 футов, всё в нём сильно затемнено; умеренный ветер развеивает за 4 раунда, сильный — за 1' }));
put('tangler-grenade', act('tangler-grenade', 'Бросить', { range: 60, area: { shape: 'sphere', size: 10 }, save: { ab: 'dex', dc: 15 }, note: 'провал: опутан липкой паутиной; освободиться — действием, проверка Силы (Атлетика) Сл 20; галлон спирта растворяет' }));

// ——— пыль, бусины, камни и прочее на один раз ———
put('dust-of-disappearance', act('dust-of-disappearance', 'Бросить в воздух', {
  eff: { rolled: '2d4 min', cond: ['invisible'], end: ['attack', 'cast'] },
  note: 'вы и каждое существо и предмет в 10 футах от вас невидимы на 2к4 минут; у кого атака или заклинание — невидимость кончается только у него',
}));
put('dust-of-corrosion', act('dust-of-corrosion', 'Бросить в воздух', { area: { shape: 'cube', size: 10 }, save: { ab: 'con', dc: 13, half: true }, dmg: [{ d: '4d8', t: 'necro' }], note: 'немагический железный металл в кубе рассыпается; существа из железа делают спасбросок' }));
put('dust-of-sneezing-and-choking', act('dust-of-sneezing-and-choking', 'Бросить в воздух', { area: { shape: 'sphere', size: 30 }, save: { ab: 'con', dc: 15 }, note: 'вы тоже в области: провал — недееспособен и задыхается; в конце каждого хода повторять; «Малое восстановление» снимает' }));
put('dust-of-dryness', act('dust-of-dryness', 'Посыпать', { note: 'щепотка превращает воду в кубе 15 футов в шарик; разбить его действием — вода вернётся; в пакете 1к6 + 4 щепоток; вода-элементаль: Сл 13 Телосложения, 10к6 некротического урона, успех — половина' }));
put('pixie-dust', act('pixie-dust', 'Посыпать', { tgt: { n: 1, self: true }, eff: { dur: '1 min', mods: [{ k: 'speed.fly', v: 30 }, { k: 'hover' }] }, note: 'вы или существо в 5 футах от вас: полёт 30 футов и парение минуту; в воздухе после этого безопасно опускаетесь' }));
put('bead-of-force', act('bead-of-force', 'Бросить', { range: 60, area: { shape: 'sphere', size: 10 }, save: { ab: 'dex', dc: 15 }, dmg: [{ d: '5d4', t: 'force' }], note: 'провал: урон и заперты внутри прозрачной сферы силы на минуту (держится 10 урона от всего, что бьёт снаружи); успех: оттолкнуло наружу' }));
put('bead-of-nourishment', act('bead-of-nourishment', 'Проглотить', { note: 'питает как рацион на день' }));
put('bead-of-refreshment', act('bead-of-refreshment', 'Растворить', { note: 'пинта жидкости становится свежей холодной питьевой водой (магические и ядовитые жидкости не меняются)' }));
put('perfume-of-bewitching', act('perfume-of-bewitching', 'Нанести', { eff: { dur: '1 h' }, note: 'час преимущество на проверки Харизмы против гуманоидов с показателем опасности 1 или ниже; они не знают, что их заворожили' }));
put('feather-token', act('feather-token', 'Упасть с жетоном', { cost: 'free', note: 'при падении с высоты 20 футов и больше вы опускаетесь на 60 футов за раунд и не получаете урона; жетон потом становится обычным' }));
put('universal-solvent', act('universal-solvent', 'Вылить', { note: 'растворяет до квадратного фута клея, в том числе «Превосходного клея»' }));
for (const [gem, creature] of [['blue-sapphire', 'воздуха'], ['emerald', 'воды'], ['red-corundum', 'огня'], ['yellow-diamond', 'земли']]) {
  const id = `elemental-gem-${gem}`;
  put(id, act(id, 'Разбить', { note: `появляется элементаль ${creature}, как после «Призыва элементаля»: подчиняется вам; камень теряет силу` }));
}
put('quaals-feather-token-anchor', act('quaals-feather-token-anchor', 'Приложить к судну', { note: 'судно сутки нельзя сдвинуть; повторное касание снимает' }));
put('quaals-feather-token-bird', act('quaals-feather-token-bird', 'Подбросить', { note: 'огромная птица с показателями рух: слушается простых команд, не атакует, несёт до 500 фунтов' }));
put('quaals-feather-token-fan', act('quaals-feather-token-fan', 'Подбросить', { note: 'на судне: гигантский веер надувает паруса, скорость +5 миль в час на 8 часов' }));
put('quaals-feather-token-swan-boat', act('quaals-feather-token-swan-boat', 'Приложить к воде', { note: 'лодка-лебедь 50 на 20 футов, 6 миль в час, вмещает 32 Средних существа; рассыпается через сутки' }));
put('quaals-feather-token-tree', act('quaals-feather-token-tree', 'Приложить к земле', { note: 'вырастает обычный дуб высотой 60 футов; только под открытым небом' }));
put('quaals-feather-token-whip', act('quaals-feather-token-whip', 'Бросить', { note: 'парящий кнут: бонусным действием атака заклинанием +9 в 10 футах, 1к6 + 5 урона силовым полем; можно двигать на 20 футов' }));
put('reincarnation-dust', act('reincarnation-dust', 'Посыпать', { note: 'на останки умершего гуманоида: если он согласен, возвращается к жизни в новом теле, как после «Реинкарнации»' }));
put('willowshade-oil', act('willowshade-oil', 'Нанести', { note: 'на существо, окаменевшее меньше минуты: окаменение кончается в начале его следующего хода' }));
put('vial-of-stardust', act('vial-of-stardust', 'Посыпать на себя', { note: 'один раз действием наложите «Усыпление» (Сл 15) без компонентов' }));

// ——— боеприпасы ———
put('plus-1-ammunition', ammoPlus('plus-1-ammunition', 1));
put('plus-2-ammunition', ammoPlus('plus-2-ammunition', 2));
put('plus-3-ammunition', ammoPlus('plus-3-ammunition', 3));
