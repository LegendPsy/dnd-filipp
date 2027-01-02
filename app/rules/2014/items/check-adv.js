// Последняя сверка вещей из приключений (ведомость items-adventures, 2026-12-25) с английскими книгами. Такой же слой, как
// check-dmg.js: только то, чего не хватало или что было неверно. Числа — из книг, страницы у самих вещей.

import { layer, retribution, DAWN, ONCE, ONE } from './check-kit.js';

const { BOOK, put, act, add, fix, spend } = layer();
export const ADVENTURES = BOOK;

/** Цена: один заряд. */
const CH = [{ charges: 1 }];
/** Последний заряд: на 1 вещь становится обычной или исчезает. @param {any} o */
const last = (o) => [{ on: [1, 1], ...o }];

// ——— А–Б ———
put('abracadabrus', { magic: { charges: { max: 20, on: 'dawn', back: '1d20', last: last({ into: 'chest' }) } } });
{
  const id = 'accounting-and-valuation-of-all-things';
  put(id, { when: 'attuned', mods: [{ k: 'skill.persuasion', v: 5, if: 'vs:barter' }], acts: [
    act(id, 'Оценить душу', 'free', 'открыли книгу в 10 футах от существа с душой. Провал — в книге его самое сильное желание и цена его души; успех — вопросительный знак, и больше его не оценить', { save: { ab: 'wis', dc: 22 } }),
    act(id, 'Пусть говорит книга', 'action', 'минуту за вас торгуется книга: +12 к Убеждению и преимущество. Потом вы становитесь жаднее и злее, а если вы не злой, получаете урон', { roll: '1d20 + 12', eff: { dur: '1 min', mods: [{ k: 'adv.skill-persuasion' }], acts: [
      { id: `${id}-toll`, n: 'Расплата за торг', cost: 'free', tgt: { self: 'only' }, hurts: { d: '6d6', t: 'necro' }, note: 'минута прошла, а ваше мировоззрение не злое: этот урон получаете вы' },
    ] } }),
  ] });
}
add('amulet-of-harmony', 'Вернуть цвета', 'special', 'в 10 футах от источника, вслух', { roll: '1d6', table: [[1, 1, 'источник проснулся, но вы засыпаете на год: разбудит только «Снятие проклятья» или похожая магия'], [2, 6, 'сила источника восстановлена']] });
add('amulet-of-harmony', 'Погасить источник', 'special', 'в 10 футах от источника, вслух', { roll: '1d6', table: [[1, 2, 'сила источника осталась, а вы обратились в статую из чёрного камня: поможет только «Исполнение желаний»'], [3, 6, 'источник погас']] });
add('amulet-of-the-black-skull', 'Череп хохочет', 'free', 'вы не нежить и провалили спасбросок Телосложения Сл 16 при переносе: что с вами стало', { roll: '1d100', table: [
  [1, 20, 'на теле выжжен знак: пока его не снимет «Снятие проклятья», магия не возвращает вам хиты'], [21, 35, 'вы на час увеличились, как от «Увеличения/уменьшения»'], [36, 50, 'вы на час уменьшились, как от «Увеличения/уменьшения»'],
  [51, 70, 'на вас остался один амулет, остальные вещи лежат в свободных местах в 100 футах'], [71, 95, 'вы парализованы на минуту или пока не поможет «Малое восстановление»'], [96, 100, 'вы окаменели: поможет только «Высшее восстановление»'],
] });
fix('amulet-of-the-black-skull', 'p1', { note: 'вы со всем, что на вас, переноситесь в знакомое место в 100 футах на том же плане; видеть его не нужно. Вы не нежить — спасбросок Телосложения Сл 16, при провале нажмите «Череп хохочет»' });
put('amulet-of-the-inferno', { mods: [{ k: 'breathe.water' }, { k: 'ignore.res.fire' }], acts: ['fire-bolt', 'produce-flame'].map((s) => ({ id: `amulet-of-the-inferno-cast-${s}`, cost: 'bonus', spell: s, ab: 'int', note: 'не умеете колдовать — характеристика заклинания Интеллект. Ваш магический огонь не замечает и иммунитета к огню, а уязвимым к огню или некротической энергии наносит двойной урон' })) });
fix('azuredge', 'p1', { cost: 'action', atk: 'ranged-weapon', hit: 'pb + mod.str + 3', range: 60, dmg: [{ d: '1d8 + mod.str + 3', t: 'slash' }], note: 'дальнобойная атака топором, 60/180 футов. Попал или нет, в конце хода топор возвращается в руку или к ногам. Одна из атак действия «Атака»' });
fix('banner-of-the-krig-rune', 'b1', { eff: { dur: '10 min', mods: [{ k: 'cimm.frightened' }] }, note: 'коснитесь развёрнутого знамени: вы и союзники в 20 футах от него невосприимчивы к испугу, пока знамя не свернут' });
fix('banner-of-the-krig-rune', 'b2', { eff: { dur: '1 min', mods: [{ k: 'dis.attacked', if: 'vs:ranged' }] } });
add('banner-of-the-krig-rune', 'Освятить место', 'special', '8 часов работы рядом со знаменем: сфера радиусом 500 футов, в ней выбранные вами существа не боятся и получают +1 к атакам и КД. Знамя уничтожено', { pay: ONE });
for (const c of ['black', 'blue', 'green', 'red', 'white']) fix(`${c}-chromatic-rose`, 'l1', { range: 'self', area: { shape: 'cone', size: 20 } });
put('black-crystal-tablet', { when: 'attuned', act: { 'black-crystal-tablet-cast-eyebite': { dc: undefined }, 'black-crystal-tablet-cast-gate': { dc: undefined, note: 'врата ведут только в Дальние Пределы' } } });

/** Драконьи маски: слепое зрение, перезарядка дыхания, легендарное сопротивление. @param {string} id @param {number} n сколько раз в день сопротивление */
const mask = (id, n) => put(id, { acts: [
  act(id, 'Драконье зрение', 'free', '5 минут слепое зрение на 30 футов', { use: DAWN, eff: { dur: '5 min', mods: [{ k: 'sense.blindsight', v: 30 }] } }),
  act(id, 'Легендарное сопротивление', 'free', 'провалили спасбросок: он успешный', { when: 'fail-save', use: { n, on: 'dawn' }, hook: 'roll-pass' }),
  act(id, 'Вернуть дыхание', 'free', 'начало вашего хода, а ваше оружие дыхания уже потрачено', { roll: '1d6', table: [[1, 5, 'дыхание ещё не вернулось'], [6, 6, 'дыхание снова готово']] }),
] });
mask('black-dragon-mask', 1);
{
  const id = 'blackstaff';
  fix(id, 'cast-dispel-magic', { cost: 'bonus', note: 'на существо, предмет или эффект, которого коснулись кончиком посоха; противника сначала нужно ударить посохом' });
  put(id, { acts: [
    act(id, 'Вытянуть магию', 'bonus', 'попали посохом вблизи по существу с ячейками заклинаний: оно тратит впустую одну ячейку самого высокого круга, какая у него осталась', { pay: CH }),
    act(id, 'Оживить статуи', 'action', 'в своём городе: по одной ходячей статуе за заряд ожить или замереть. Приказывает им дух в посохе', { pay: [{ charges: 'n', min: 1, max: 8 }] }),
    act(id, 'Мастер чар: проверка', 'free', 'накладываете заклинание Очарования: Сл 10 + его круг. Успех — ячейка не тратится', { check: { skill: 'arcana' } }),
    ...retribution(act, id),
  ] });
}
put('blade-of-avernus', { mods: [{ k: 'ignore.res.slash' }], acts: [
  { id: 'blade-of-avernus-cast-word-of-recall', cost: 'action', spell: 'word-of-recall', note: 'перенесённые появляются в 30 футах от правителя подземного мира; правите им вы — в вашем святилище' },
  act('blade-of-avernus', 'Отсечь голову', 'free', 'выпало 20: голова отрублена, и без неё существо умирает. Иммунные к рубящему урону, безголовые, слишком большие и с легендарными действиями вместо этого получают урон', { when: 'crit', if: 'with:blade-of-avernus', dmg: [{ d: '6d8', t: 'slash' }] }),
  act('blade-of-avernus', 'Приказать дьяволу', 'action', 'видимый дьявол: час исполняет ваши приказы. Самоубийственный приказ обрывает чары, и больше его так не подчинить', { range: 60, save: { ab: 'cha', dc: 22 }, cond: [{ id: 'charmed', dur: '1 h' }] }),
] });
add('blood-spear', 'Напиться крови', 'free', 'удар этим копьём вблизи опустил существо до 0 хитов', { when: 'kill', thp: '2d6', tgt: { self: 'only' } });
{
  const id = 'book-of-vile-darkness-variant';
  const AB = /** @type {[string, string][]} */ ([['str', 'Сила'], ['dex', 'Ловкость'], ['con', 'Телосложение'], ['int', 'Интеллект'], ['wis', 'Мудрость'], ['cha', 'Харизма']]);
  put(id, { when: 'attuned', acts: [
    { id: `${id}-cast-circle-of-death`, cost: 'action', spell: 'circle-of-death', dc: 20, use: DAWN, note: 'потом бросьте к6: 6 — свойство не потрачено' },
    act(id, 'Изучить книгу: что выросло', 'special', 'после 80 часов чтения, один раз: одна характеристика +2, до 24, и на теле знак тьмы', { eff: { dur: 'disp', ask: 'какая характеристика растёт?', pick: AB.map(([a, n]) => ({ id: a, n: `${n} +2`, mods: [{ k: `ab.${a}`, v: 2 }, { k: `ab.${a}.cap`, v: 24 }] })), mods: [{ k: 'adv.skill-persuasion', if: 'vs:evil' }, { k: 'adv.skill-intimidation', if: 'vs:not-evil' }] } }),
    act(id, 'Изучить книгу: что убыло', 'special', 'вместе с прочтением: другая характеристика −2, не ниже 3', { eff: { dur: 'disp', ask: 'какая характеристика убывает?', pick: AB.map(([a, n]) => ({ id: a, n: `${n} −2`, mods: [{ k: `ab.${a}`, v: -2 }] })) } }),
    act(id, 'Тёмная речь', 'action', 'книга при себе: каждое не злое существо в 15 футах получает урон. Вам за это 1к12: хиты уменьшатся сами', { dmg: [{ d: '3d6', t: 'psy' }], hurts: { d: '1d12', t: 'psy' } }),
    act(id, 'Тёмное знание', 'free', 'проверка Интеллекта, чтобы вспомнить что-то о зле: бонус мастерства удваивается', { roll: '1d20 + mod.int + 2 * pb' }),
  ] });
  fix(id, 'cast-dominate-monster', { note: 'держа книгу, только на злую цель' });
}
fix('bookmark', 'cast-dimension-door', { cost: 'bonus', dc: undefined });
fix('bookmark', 'cast-compulsion', { cost: 'bonus', note: 'дальность 90 футов, но только на пауков-зверей' });
add('bookmark', 'Свет или компас', 'bonus', 'кинжал обнажён: синий камень светит на 20 футов ярко и ещё на 20 тускло или гаснет; либо кинжал на ладони показывает на север');
put('bottled-breath', { dropActs: ['bottled-breath-use'] });
spend('bottled-breath', 'Выдохнуть ветер', 'action', 'вдохнули и сразу выдохнули: «Порыв ветра»', { spell: 'gust-of-wind' });
spend('bottled-breath', 'Задержать дыхание', 'action', 'час не нужно дышать. Можно закончить раньше, но выдоха уже не будет', { eff: { dur: '1 h', mods: [{ k: 'breathe.water' }] } });
fix('bracelet-of-rock-magic', 'cast-stone-shape', { dc: undefined, note: 'только когда три «Окаменения» потрачены; на тринадцатый раз браслет становится свинцовым' });

// ——— Б–К ———
put('bridle-of-capturing', { when: 'held', dropActs: ['bridle-of-capturing-cast-dominate-beast'] });
add('bridle-of-capturing', 'Набросить уздечку', 'action', 'видимый зверь. Провал — уздечка у него на шее, и он подчинён, как от «Подчинения зверя», без вашей концентрации; каждый рассвет проверка Харизмы Сл 17 освобождает его. Успех — до рассвета уздечка ему не страшна. Отпустить: бонусное действие', { range: 20, save: { ab: 'cha', dc: 17 }, cond: [{ id: 'charmed' }] });
add('canian-fork', 'Ещё один удар', 'bonus', 'каждый ход одна атака этим трезубцем бонусным действием', { grant: { n: 1, only: 'with:canian-fork' } });
fix('cape-of-enlargement', 'p1', { eff: { dur: '10 min', mods: [{ k: 'size', v: 1 }, { k: 'adv.check-str' }, { k: 'adv.save-str' }, { k: 'dmg.weapon', v: 'pb' }] } });
fix('charred-wand-of-magic-missiles', 'cast-magic-missile', { note: 'сначала бросьте к100: 1–50 — ничего не произошло, а заряды пропали' });
put('chime-of-exile', { when: 'held' });
fix('chime-of-exile', 'cast-banishment', { note: 'у цели 50 хитов или меньше — спасбросок проваливается сам' });
put('chip-of-creation', { when: 'attuned' });
add('claws-of-the-umber-hulk', 'Удар когтем', 'action', 'вы им владеете. В когтях нельзя брать предметы и колдовать заклинания с соматическим компонентом', { atk: 'melee-weapon', reach: 5, dmg: [{ d: '1d8', t: 'slash' }] });
fix('concertina', 'b1', { cond: [{ id: 'restrained', dur: '1 h' }] });
put('conch-of-safe-rest', { act: { 'conch-of-safe-rest-b1': { use: undefined, pay: ONE, spell: 'leomunds-tiny-hut', n: undefined, note: 'раковина звучит как рог и исчезает. Эффект кончится, если вы выйдете из области' } } });
put('conch-of-teleportation', { when: 'carried' });
fix('conch-of-teleportation', 'cast-teleport', { note: 'всегда в одно место, которое выбрал создатель раковины: без ошибок и промахов' });
fix('condensed-order', 'l1', { eff: { dur: '8 h', mods: [{ k: 'adv.save', if: 'vs:demon' }] } });
put('constantoris-portrait', { when: 'attuned', acts: [
  act('constantoris-portrait', 'Связаться с портретом', 'action', 'мысленно, на любом расстоянии на одном плане, пока держите концентрацию. Он помнит всё, что при нём говорили', { eff: { dur: 'disp', conc: true } }),
  { id: 'constantoris-portrait-cast-magic-missile', cost: 'special', spell: 'magic-missile', slot: 1, pay: CH, note: 'портрет сам стреляет во врага, которого вы ему назвали, когда тот начинает ход у него на виду' },
] });
add('cursed-luckstone', 'Расплата за удачу', 'free', 'проклятие: после помощи камня две следующие проверки характеристик с помехой, потом завершите эффект', { eff: { dur: 'disp', mods: [{ k: 'dis.check' }] } });

// ——— Д–Ж ———
/** Руна отдаёт силу другой вещи: восемь часов работы, прежняя вещь уничтожена. @param {string} id @param {string} what кому можно отдать */
const gift = (id, what) => add(id, 'Перенести магию', 'special', `8 часов работы, обе вещи в 5 футах друг от друга: сила переходит к немагической вещи (${what}), а эта уничтожена`, { pay: ONE });

{
  const id = 'daouds-wondrous-lanthorn';
  /** Заклинание лампады: топливо в сотнях золотых. @param {string} s @param {number} n @param {string} lens */
  const burn = (s, n, lens) => ({ id: `${id}-cast-${s}`, cost: 'action', spell: s, dc: 20, pay: [{ charges: n }], note: `линза: ${lens}; топлива на ${n * 100} зм. Цель или начало — в свете лампады` });
  put(id, {
    magic: { charges: { max: 100, start: 90 } }, dropActs: [`${id}-b2`],
    acts: [
      burn('reverse-gravity', 30, 'аметист'), burn('disintegrate', 20, 'алмаз'), burn('haste', 5, 'изумруд'), burn('flame-strike', 10, 'гиацинт'),
      burn('hold-monster', 10, 'рубин'), burn('fear', 5, 'сапфир'), burn('slow', 5, 'топаз'), burn('prismatic-wall', 50, 'любые четыре цвета'),
    ],
  });
}
put('dawnbringer', {
  weapon: { cat: 'martial', range: 'melee', d: '1d8', vers: '1d10', t: 'rad', props: ['finesse', 'versatile'] },
  base: { cat: 'weapon', of: ['longsword'], prof: ['shortsword'] },
  acts: [
    act('dawnbringer', 'Клинок света', 'bonus', 'из рукояти вырастает клинок или исчезает. Он светит солнечным светом: ярко на 15 футов и тускло ещё на 15'),
    act('dawnbringer', 'Ярче или тусклее', 'action', 'оба радиуса света на 5 футов больше или меньше: не больше 30 и не меньше 10 футов каждый'),
  ],
});
fix('dawnbringer', 'cast-lesser-restoration', { note: 'коснитесь существа клинком' });
for (const [k, n, note, more] of /** @type {[string, string, string, any][]} */ ([
  ['air', 'Буря: урон', 'час бури в радиусе мили: каждый, кто закончил ход под ветром', { save: { ab: 'con', dc: 18 }, dmg: [{ d: '1d4', t: 'blunt' }] }],
  ['earth', 'Землетрясение', 'сфера взорвалась: «Землетрясение» на минуту в радиусе мили', { spell: 'earthquake', dc: 18 }],
  ['fire', 'Пожар: урон', 'сутки жары в радиусе мили: каждый, кто впервые за ход оказался в 10 футах от пожара или начал там ход', { dmg: [{ d: '3d6', t: 'fire' }] }],
])) put(`devastation-orb-of-${k}`, { when: 'carried', acts: [{ ...act(`devastation-orb-of-${k}`, n, 'free', note, more), ...(more.spell ? { n: undefined } : {}) }] });
{
  const id = 'dodecahedron-of-doom';
  put(id, { acts: [
    act(id, 'Взрыв додекаэдра', 'free', 'выпало 1–2: все в 20 футах от кубика, сам он уничтожен', { pay: ONE, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '9d8', t: 'force' }] }),
    act(id, 'Коснуться додекаэдра', 'free', 'выпало 11–12, и вы коснулись кубика первым: временные хиты на час', { thp: '1d10', tgt: { self: 'only' } }),
  ] });
}
put('draakhorn', { when: 'held' });
add('draakhorn', 'Протрубить', 'action', 'рог держат двое Средних или один Большой, трубит третий: каждый, кто впервые за ход вошёл в конус перед рогом или начал там ход. Провал — ещё и сбит с ног', { area: { shape: 'cone', size: 150 }, save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '6d8', t: 'snd' }], cond: [{ id: 'prone' }] });
fix('dragongleam', 'cast-daylight', { use: undefined, pay: CH });
fix('dragonstaff-of-ahghairon', 'cast-command', { note: 'у дракона помеха на спасбросок' });
add('dragontooth-dagger', 'Враг драконьего культа', 'free', 'попали по врагу драконьего культа: ещё +1 к урону и 1к6 кислотой. К броску атаки по нему тоже ещё +1', { when: 'my-hit', if: 'with:dragontooth-dagger', dmg: [{ d: '1', t: 'pierce' }, { d: '1d6', t: 'acid' }] });

/** Оружие стихий: язык, власть над элементалем, ритуал в узле. @param {string} id @param {string} lang @param {string} who @param {string} orb */
const elemental = (id, lang, who, orb) => {
  put(id, { mods: [{ k: `lang.${lang}` }], acts: [act(id, 'Ритуал узла', 'special', `внутри узла своей стихии: ритуал создаёт «${orb}»`, { use: DAWN })] });
  fix(id, 'cast-dominate-monster', { note: `только на ${who} элементаля` });
};
elemental('drown', 'aquan', 'водяного', 'Сферу опустошения (вода)');
put('faerie-dust', { act: { 'faerie-dust-l1': { eff: { dur: '1 min', acts: [
  { id: 'faerie-dust-fly', n: 'Пыльца: полёт', cost: 'free', eff: { dur: '10 min', mods: [{ k: 'speed.fly', v: 60 }] }, note: 'выпало 01–70, и пыльца на вас: скорость полёта 60 футов' },
  { id: 'faerie-dust-hide', n: 'Пыльца: невидимость', cost: 'free', eff: { dur: '1 h', end: ['attack', 'cast', 'cast-dmg'], cond: ['invisible'] }, note: 'выпало 91–00, и пыльца на вас: вы невидимы, пока не атакуете, не раните и не наложите заклинание' },
] } } } });
put('fane-eater', { magic: { attune: 'злым жрецом или паладином' } });
fix('fane-eater', 'crit', { drain: 'all', cost: 'free', note: 'выпало 20 на атаке этим топором: добавьте урон, а вы восстанавливаете столько же хитов' });
put('feather-of-diatryma-summoning', { act: { 'feather-of-diatryma-summoning-b1': { range: 5, summon: { creature: ['axe-beak'], turn: 'my-turn', order: 'none' }, note: '6 часов: перо становится диатримой: она как топороклюв, но урон клюва колющий. Дружелюбна, слушается слов, на ней можно ездить верхом. Вернуть в перо — действием, касаясь птицы. Снова не раньше чем через 7 дней' } } });
add('flame-tongue-shortsword-of-greed', 'Найти драгоценности', 'action', 'мысленно прикажите мечу: узнаёте вид и число самоцветов и украшений в 60 футах от него');
add('flayer-slayer', 'Отпусти!', 'free', 'попали по аберрации, которая кого-то держит: провал — отпускает всех', { when: 'my-hit', if: 'with:flayer-slayer', save: { ab: 'str', dc: 15 } });
{
  const id = 'flying-citadel-helm';
  fix(id, 'b1', { note: 'коснитесь согласного заклинателя, можно и бонусным действием: он сразу настраивается на руль, ваша настройка кончается' });
  put(id, { acts: [
    act(id, 'Вести крепость', 'free', 'сидя в руле: крепость летит до 80 футов за раунд, а вы видите и слышите с её высшей точки. Без концентрации рулевого она стоит на месте', { eff: { dur: 'disp', conc: true } }),
    act(id, 'Крушение', 'free', 'руль разбит, крепость опустилась на землю: все на ней и в 120 футах от места посадки', { save: { ab: 'dex', dc: 20, half: true }, dmg: [{ d: '6d12', t: 'blunt' }] }),
  ] });
}
put('gauntlets-of-flaming-fury', { mods: [{ k: 'atk.magic', if: 'atk:weapon' }] });
fix('gauntlets-of-flaming-fury', 'b1', { eff: { dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire', if: 'atk:melee' }] } });
put('gavel-of-the-venn-rune', { when: 'carried' });
add('gavel-of-the-venn-rune', 'Щит арбитра', 'free', 'начался бой, молоток при вас: до начала вашего первого хода атаки по вам с помехой', { eff: { dur: 'special', end: 'turn-start', mods: [{ k: 'dis.attacked' }] } });
add('gavel-of-the-venn-rune', 'Дар правды', 'special', '8 часов работы, молоток в 5 футах: сфера радиусом 30 футов навсегда. Кто солжёт внутри, получает 5 урона психической энергией и вздрагивает. Молоток уничтожен', { pay: ONE });
fix('ghost-lantern', 'b2', { n: undefined, spell: 'mage-hand', note: 'дух выходит из фонаря и вернётся, когда заклинание кончится. Если вы потеряли сознание в 10 футах от фонаря, дух сам вас стабилизирует' });
{
  const id = 'gloves-of-soul-catching';
  fix(id, 'a1', { hitOne: id, eff: undefined, dmg: [{ d: '2d10', t: 'force' }], drain: 'all', note: 'попали безоружным ударом: ещё урон силовым полем, а вы восстанавливаете столько же хитов' });
  add(id, 'Поймать душу: преимущество', 'free', 'тот же урон, но вместо лечения преимущество на один бросок до конца вашего следующего хода', { hitOne: id, when: 'my-hit', if: 'atk:unarmed', dmg: [{ d: '2d10', t: 'force' }], eff: { dur: 'next-turn-end', once: true, spend: true, mods: [{ k: 'adv.attack' }, { k: 'adv.check' }, { k: 'adv.save' }] } });
}
fix('gnomengarde-grenade', 'l1', {
  range: 120, area: { shape: 'sphere', size: 60 }, dmg: [{ d: '8d6', t: 'fire' }],
  eff: { dur: '1 min', acts: [{ id: 'gnomengarde-grenade-boom', n: 'Граната: звук', cost: 'free', save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '8d6', t: 'snd' }], cond: [{ id: 'stunned', dur: 'next-turn-end' }], note: 'второй спасбросок тем же существам; провал — ещё и ошеломление до конца следующего хода' }] },
  note: 'взвели бонусным действием, взрыв в конце хода: сначала огонь, потом звук кнопкой рядом. И трижды таблица жезла чудес без повторов: её эффекты достаются всем в области',
});

// ——— З–К ———
put('blood-tree-staff', { when: 'held', acts: [
  act('blood-tree-staff', 'Выпить кровь', 'free', 'попали этим посохом: вы восстанавливаете столько хитов, сколько урона он нанёс. Посох сочится кровью: пройдите спасбросок Мудрости Сл 12 или получите кратковременное безумие', { when: 'my-dmg', if: 'with:blood-tree-staff', pay: CH, drain: 'last' }),
] });
put('gurts-greataxe', { weapon: { cat: 'martial', range: 'melee', d: '3d12', t: 'slash', props: ['heavy', 'two-handed'] } });
fix('gurts-greataxe', 'cast-heat-metal', { note: 'урон холодом, а не огнём' });
{
  const id = 'hazirawn';
  put(id, {
    drop: ['atk.weapon', 'dmg.weapon', 'dmg.dice.weapon'], magic: { free: ['atk.weapon', 'dmg.weapon', 'dmg.dice.weapon'] },
    // без настройки +1 и 1к6; настроились — +2 и 2к6
    mods: [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'dmg.dice.weapon', v: '1d6', t: 'necro' },
      { k: 'atk.weapon', v: 1, if: 'gear:hazirawn' }, { k: 'dmg.weapon', v: 1, if: 'gear:hazirawn' }, { k: 'dmg.dice.weapon', v: '1d6', t: 'necro', if: 'gear:hazirawn' }],
    acts: [
      act(id, 'Незаживающая рана', 'free', 'цель минуту не восстанавливает хиты. В конце каждого своего хода она бросает спасбросок, успех прекращает это раньше', { when: 'my-hit', if: `with:${id}`, save: { ab: 'con', dc: 15 } }),
    ],
  });
  for (const s of ['detect-evil-and-good', 'detect-magic', 'detect-thoughts']) fix(id, `cast-${s}`, { dc: undefined });
}
put('hell-hound-cloak', { when: 'worn' });
add('hell-hound-cloak', 'Стать адским псом', 'action', 'вы превращаетесь в адского пса, как от «Превращения». Вернуться можно бонусным действием. С шестого раза — спасбросок Харизмы Сл 15, иначе сами вернуться не сможете', { eff: { dur: '1 h', quit: 'bonus' } });
fix('helm-of-devil-command', 'cast-dominate-monster', { note: 'только на дьяволов. Все заряды вернутся через сутки после того, как потрачен последний' });
add('heretic', 'Лишить веры', 'free', 'провал — цель парализована до начала вашего следующего хода; у небожителей помеха на спасбросок. Раз в ход', { when: 'my-hit', if: 'with:heretic', use: { n: 1, on: 'each-turn' }, pay: CH, save: { ab: 'con', dc: 17 }, cond: [{ id: 'paralyzed', dur: '1 round' }] });
put('heretic', { magic: { attune: 'не добрым существом' } });
for (const s of ['detect-evil-and-good', 'fly', 'true-seeing']) fix('heretic', `cast-${s}`, { dc: undefined });
{
  const id = 'sunstone-holy-symbol';
  put(id, { when: 'held', magic: { attune: 'добрым жрецом или паладином' }, acts: [
    act(id, 'Удержать вампиров', 'action', 'все вампиры в 30 футах от символа. Спасбросок повторяют в конце каждого своего хода', { area: { shape: 'sphere', size: 30 }, pay: CH, save: { ab: 'wis', dc: 15 }, cond: [{ id: 'paralyzed', dur: '1 min' }] }),
    act(id, 'Сильное изгнание', 'free', 'изгоняете нежить или нечестивых своим умением: у нежити помеха на спасбросок от него', { pay: [{ charges: 3 }] }),
    act(id, 'Солнечный свет', 'action', '10 минут или пока не погасите: ярко на 30 футов и тускло ещё на 30', { pay: [{ charges: 5 }], eff: { dur: '10 min' } }),
  ] });
}
put('silver-holy-icon', { when: 'carried', magic: { attune: 'добрым существом', by: { align: ['lg', 'ng', 'cg'] } }, acts: [
  act('silver-holy-icon', 'Исцелить', 'action', 'держа икону: одно видимое существо, кроме нежити, конструктов и исчадий', { range: 30, use: DAWN, tgt: { n: 1, self: true }, heal: '3d8 + 3' }),
] });
fix('silver-holy-icon', 'cast-augury', { cost: 'action', note: 'без материальных компонентов' });
fix('silver-holy-icon', 'cast-protection-from-evil-and-good', { cost: 'free', note: 'действует само на всех в 30 футах от иконы, но только против исчадий и нежити' });
put('iggwilvs-cauldron', { when: 'carried', magic: { charges: undefined }, acts: [
  act('iggwilvs-cauldron', 'Эликсир', 'special', 'золотой котёл: вино, 10 минут помешивать. На галлон четверо получают временные хиты, через час эликсир исчезает', { use: DAWN, tgt: { n: 4, self: true }, thp: 10 }),
  act('iggwilvs-cauldron', 'Метла полёта', 'special', 'золотой котёл с водой: окуните щетину обычной метлы, и она 3 дня летает, как помело полёта', { use: DAWN }),
  act('iggwilvs-cauldron', 'Летучие мыши', 'action', 'железный котёл пуст: крикните в него. Стая ходит сразу после вас и слушается, через минуту исчезает', { use: DAWN, range: 5, eff: { dur: '1 min' } }),
  act('iggwilvs-cauldron', 'Чёрный дым', 'special', 'железный котёл: кровь, минуту помешивать. Гуманоиды в радиусе 100 футов на каждый галлон час без сознания, кроме настроенных на котёл и невосприимчивых к очарованию. Будит урон или действие соседа', { use: DAWN, cond: [{ id: 'unconscious', dur: '1 h' }] }),
  act('iggwilvs-cauldron', 'Жезл превращения', 'special', 'железный котёл с водой: окуните ветку с дохлой жабой, получится палочка превращения с 3 зарядами, без перезарядки. Снова через 8 дней'),
] });
fix('iggwilvs-horn', 'cast-arms-of-hadar', { dc: 13 });
for (const s of ['fog-cloud', 'gust-of-wind', 'web']) fix('iggwilvs-horn', `cast-${s}`, { pay: undefined, use: DAWN, dc: 13 });
put('infernal-puzzle-box', { when: 'carried', acts: [
  act('infernal-puzzle-box', 'Разгадать шкатулку', 'special', 'час держите её и ищете секрет: Сл 30. Провал на 5 и больше — нажмите «Кара шкатулки»', { check: { skill: 'investigation' } }),
  act('infernal-puzzle-box', 'Кара шкатулки: провал', 'free', 'провалили проверку на 5 и больше: ваш спасбросок Мудрости Сл 18. Провал — весь урон вам', { tgt: { self: 'only' }, hurts: { d: '12d6', t: 'psy' } }),
  act('infernal-puzzle-box', 'Кара шкатулки: успех', 'free', 'тот же спасбросок Мудрости Сл 18 удался — половина урона вам', { tgt: { self: 'only' }, hurts: { d: '12d6', t: 'psy', half: true } }),
] });
add('ingot-of-the-skold-rune', 'Щитовая связь', 'bonus', 'видимое существо, кроме вас: до конца вашего следующего хода любой урон по нему становится 1, а половину остального получаете вы, и уменьшить её нельзя', { range: 30, use: { n: 1, on: ['short', 'long'] }, eff: { dur: 'next-turn-end' } });
gift('ingot-of-the-skold-rune', 'щит или двуручное рукопашное оружие');
put('ironfang', { mods: [{ k: 'sense.tremorsense', v: 60 }], act: { 'ironfang-cast-shatter': { pay: CH } } });
elemental('ironfang', 'terran', 'земляного', 'Сферу опустошения (земля)');
put('jade-serpent-staff', { when: 'carried', acts: [
  act('jade-serpent-staff', 'Нефритовый змей', 'special', 'все изломы починены «Починкой»: посох оживает. Это конструкт с параметрами гигантской ядовитой змеи, невосприимчив к яду, слушается того, кто держал посох', { summon: { creature: ['giant-poisonous-snake'], keep: true, turn: 'my-turn', order: 'none' } }),
  act('jade-serpent-staff', 'Змей пал', 'free', 'хиты змея упали до 0', { roll: '1d6', table: [[1, 1, 'змей рассыпался в прах, посох уничтожен'], [2, 6, 'змей снова посох, но сломан на 1к4 + 1 частей: каждую чинит «Починка»']] }),
] });
/** Предательское оружие: дальше летит, лишняя кость при броске, возвращается; проклятие мешает другому оружию. @param {string} id @param {any} w */
const backbiting = (id, w) => put(id, {
  weapon: w, mods: [{ k: 'dmg.dice.weapon', v: w.d, t: 'pierce', if: `with:${id} & atk:throw` }, { k: 'weapon.returns' }],
  curse: { mods: [{ k: 'dis.attack', if: `atk:weapon & !with:${id}` }], note: 'помеха на атаки любым другим оружием. Выпало 1 на атаке этим: оно летит вам в спину, бросьте новую атаку с преимуществом против своего КД; попадание — урон вам' },
  acts: [act(id, 'Удар в спину', 'free', 'выпало 1 на атаке этим оружием: атака с преимуществом против вашего КД. Попала — урон, как от вашего удара, получаете вы', { roll: '1d20 + pb + mod.str + 2' })],
});
backbiting('javelin-of-backbiting', { cat: 'simple', range: 'melee', d: '1d6', t: 'pierce', props: ['thrown'], rng: [60, 150] });
backbiting('spear-of-backbiting', { cat: 'simple', range: 'melee', d: '1d6', vers: '1d8', t: 'pierce', props: ['thrown', 'versatile'], rng: [50, 90] });

// ——— Драгоценность трёх молитв: три ступени ———
for (const [n, st] of ['dormant', 'awakened', 'exalted'].entries()) {
  const id = `jewel-of-three-prayers-${st}`;
  put(id, { acts: [
    act(id, 'Зажечь свет', 'action', 'ярко на 15 футов и тускло ещё на 15; гаснет, когда захотите'),
    ...(n > 0 ? [
      act(id, 'Освободиться', 'free', 'снимите с себя одно состояние: схваченный, парализованный или опутанный', { pay: CH, cure: ['grappled', 'paralyzed', 'restrained'], tgt: { self: 'only' } }),
      act(id, 'Дать второй шанс', 'reaction', 'видимое существо провалило спасбросок: перебрасывает и берёт новое число', { when: 'ally-fail', range: 60, pay: CH }),
    ] : []),
    ...(n > 1 ? [act(id, 'Золотая вспышка', 'bonus', 'вы или согласное видимое существо в 15 футах переноситесь в свободное место в 15 футах от вас; выбранные вами существа в 5 футах от него делают спасбросок. Провал — ещё и ослеплены до начала вашего следующего хода', { range: 15, pay: CH, save: { ab: 'con', dc: 18, half: true }, dmg: [{ d: '4d10', t: 'rad' }], cond: [{ id: 'blinded', dur: '1 round' }], tags: ['teleport'] })] : []),
  ], ...(n > 1 ? { mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }] } : {}) });
}
fix('kagonesti-forest-shroud', 'm1', { eff: { dur: 'special', end: ['attack', 'turn-end'], mods: [{ k: 'adv.attack' }] } });
put('keystone-of-creation', { when: 'attuned', acts: ['mordenkainens-magnificent-mansion', 'mighty-fortress'].map((s) => ({ id: `keystone-of-creation-cast-${s}`, cost: 'special', spell: s, note: 'без ячейки и материальных компонентов. Новое сотворение камнем заменяет прежнее' })) });

// ——— Л–Н ———
fix('lightbringer', 'glow', { cost: 'free', eff: { dur: 'disp', acts: [{ id: 'lightbringer-foe', n: 'Урон по нежити', cost: 'free', when: 'my-hit', if: 'with:lightbringer & target:undead', dmg: [{ d: '1d6', t: 'rad' }], note: 'булава светится, и вы попали ею по нежити: добавьте этот урон' }] } });
put('loadstone', { curse: { mods: [{ k: 'speed.walk.add', v: -5 }, { k: 'carry.mul', v: 0.5 }] } });
fix('lords-ensemble', 'l1', { eff: { dur: 'disp', mods: [{ k: 'immune.divination' }, { k: 'immune.mind-read' }, { k: 'immune.magic-slow' }, { k: 'cimm.paralyzed', if: 'vs:magic' }, { k: 'cimm.restrained', if: 'vs:magic' }] } });
add('lost-crown-of-besilmer', 'Вдохновить', 'bonus', 'видимое существо, которое видит или слышит вас: до конца вашего следующего хода один раз прибавит к6 к проверке, атаке или спасброску', { range: 60, pay: CH });
fix('luminous-war-pick', 'cast-daylight', { cost: 'bonus', note: 'точка света на самом клевце' });
put('macuahuitl', { mods: [{ k: 'dmg.dice.weapon', v: '2d6', t: 'slash', if: 'with:macuahuitl & target:plant' }] });
{
  const id = 'mask-of-the-dragon-queen';
  put(id, { mods: [{ k: 'lang.draconic' }, { k: 'ac', v: 'max(0, mod.cha)', if: 'armor:none' }, { k: 'sense.darkvision.or', v: 60 }], acts: [
    act(id, 'Драконье зрение', 'free', '5 минут слепое зрение на 30 футов', { use: DAWN, eff: { dur: '5 min', mods: [{ k: 'sense.blindsight', v: 30 }] } }),
    act(id, 'Вернуть дыхание', 'free', 'начало вашего хода, а ваше оружие дыхания уже потрачено', { roll: '1d6', table: [[1, 5, 'дыхание ещё не вернулось'], [6, 6, 'дыхание снова готово']] }),
  ] });
}
add('matalotok', 'Волна холода', 'free', 'молот ранил существо: каждый в 30 футах от молота получает урон без спасброска, вы к холоду невосприимчивы', { when: 'my-hit', if: 'with:matalotok', area: { shape: 'sphere', size: 30 }, dmg: [{ d: '3d6', t: 'cold' }] });
fix('medal-of-the-conch', 'b1', { eff: { dur: '1 h', mods: [{ k: 'speed.swim', v: 'speed.walk' }] } });
fix('medal-of-the-wetlands', 'b1', { eff: { dur: '1 h' } });
fix('mindblasting-cap', 'l1', { area: { shape: 'cone', size: 60 }, cond: [{ id: 'stunned', dur: '1 min' }] });
fix('mirror-of-reflected-pasts', 'b1', { cond: [{ id: 'paralyzed' }] });
put('mudslick-tower', { when: 'carried' });
add('nether-scroll-of-azumar', 'Свиток не дался', 'free', 'провалили проверку Сл 25: урон получаете вы, новая попытка ещё через 30 дней', { tgt: { self: 'only' }, hurts: { d: '16d10', t: 'psy' } });
add('opal-of-the-ild-rune', 'Зажечь или погасить', 'action', 'в 10 футах: поджечь горючий предмет, круг до фута, или погасить открытое пламя, сколько захотите');
gift('opal-of-the-ild-rune', 'оружие или доспех');

// ——— О–П ———
fix('orb-of-the-stein-rune', 'cast-meld-into-stone', { cost: 'bonus', dc: undefined });
gift('orb-of-the-stein-rune', 'щит или сапоги');
put('orc-stone', { magic: { charges: { max: 3, last: [{ on: [1, 20], gone: true }] } } });
add('orcsplitter', 'Рассечь орка', 'free', 'выпало 20 по орку: провал — его хиты падают до 0', { when: 'crit', if: 'with:orcsplitter', save: { ab: 'con', dc: 17 } });
put('orcus-figurine', { when: 'carried', acts: [act('orcus-figurine', 'Помолиться демону', 'special', 'час молитвы со статуэткой в руках. Явившись, аватар нападает на всех, кроме нежити; снова не раньше чем через 30 дней', { roll: '1d100', table: [[1, 10, 'явился дымный аватар: характеристики призрака, на час или до 0 хитов'], [11, 100, 'никто не явился']] })] });
put('pennant-of-the-vind-rune', { when: 'carried', dropActs: ['pennant-of-the-vind-rune-cast-feather-fall'], acts: [
  act('pennant-of-the-vind-rune', 'Шаг ветра', 'action', 'пролетите до 20 футов; не приземлились в конце — падаете'),
  act('pennant-of-the-vind-rune', 'Хватка ветра', 'reaction', 'вы падаете: урона от падения нет', { when: 'fall', use: { n: 1, on: ['short', 'long'] } }),
] });
fix('pennant-of-the-vind-rune', 'cast-levitate', { cost: 'bonus' });
gift('pennant-of-the-vind-rune', 'доспех, сапоги или плащ');
put('pipe-of-remembrance', { when: 'carried', acts: [act('pipe-of-remembrance', 'Раскурить трубку', 'special', 'через 10 минут дым 5 минут показывает ваши самые героические дела', { use: DAWN })] });
fix('planar-key', 'l1', { n: undefined, note: 'касаясь ключа и только в одно место, к которому он привязан. Зарядов при находке 1к4 + 1 (лишние отметьте потраченными), не возвращаются; без зарядов ключ остаётся обычным' });
fix('potion-of-giant-size', 'use', { eff: { dur: '24 h', mods: [{ k: 'size', v: 2 }, { k: 'ab.str.min', v: 25 }, { k: 'hp.max.mul', v: 2 }] } });
for (const [w, spell] of [['beast', 'dominate-beast'], ['humanoid', 'dominate-person'], ['monster', 'dominate-monster']]) {
  const id = `potion-of-mind-control-${w}`;
  fix(id, 'use', {
    eff: { dur: 'next-turn-end', acts: [{ id: `${id}-cast`, cost: 'action', spell, dc: 15, noConc: true, spellDur: '1 h', note: 'действием, до конца вашего следующего хода; у цели помеха на новые спасброски' }] },
    note: 'зелье даёт наложить заклинание подчинения до конца вашего следующего хода. Не успели — оно пропало',
  });
}
for (const id of ['professor-orb', 'professor-skant']) {
  fix(id, 'cast-mage-hand', { note: 'шар двигает рукой только сам себя' });
  add(id, 'Спросить шар', 'free', 'вопрос по одной из четырёх наук, которые он знает', { roll: '1d20 + 9' });
}
fix('propeller-helm', 'b1', { n: undefined, spell: 'levitate', note: 'только вы сами, без компонентов; винт жужжит, пока заклинание не кончится' });
add('propeller-helm', 'Винт остановился', 'free', '«Левитация» от шлема кончилась', { roll: '1d100', table: [[1, 50, 'шлем стал обычным, без магии'], [51, 100, 'шлем цел']] });

// ——— Р ———
fix('radiance', 'cast-enhance-ability', { cost: 'bonus', note: 'только на себя' });
{
  const id = 'ranseur-of-torture';
  put(id, { weapon: { cat: 'martial', range: 'melee', d: '2d10', t: 'pierce', props: ['heavy', 'reach', 'two-handed'] }, acts: [
    act(id, 'Казнь', 'free', 'цель уже ранена: ещё колющий урон', { when: 'my-hit', if: `with:${id}`, dmg: [{ d: '1d10', t: 'pierce' }] }),
    act(id, 'Шаткость', 'free', 'цель делает спасбросок Телосложения, Сл равна нанесённому урону. Провал — её скорость на 5 футов меньше, и так с каждым ударом; возвращается она после продолжительного отдыха', { when: 'my-hit', if: `with:${id}` }),
  ] });
}
fix('ring-of-collecting', 'cast-leomunds-tiny-hut', { cost: 'action' });
fix('ring-of-treachery', 'p1', { hook: 'void-dmg' });
{
  const id = 'ring-of-winter';
  fix(id, 'cast-bigbys-hand', { note: 'рука изо льда: невосприимчива к холоду, а урон «Сжатого кулака» — дробящий' });
  fix(id, 'cast-flesh-to-stone', { note: 'цель превращается не в камень, а в лёд, твёрдый как камень' });
  fix(id, 'p1', { note: 'предмет изо льда без движущихся частей в кубе 10 футов, прочный как металл или камень' });
  put(id, { mods: [{ k: 'immune.divination' }], acts: [
    act(id, 'Охладить воздух', 'action', 'в 120 футах от вас станет холоднее на 20 градусов по Фаренгейту, но не ниже −30. Чтобы вернуть прежнее, нажмите ещё раз', { pay: CH }),
    act(id, 'Ледяное существо', 'action', 'лёд принимает вид зверя с показателем опасности до 2: те же числа, но уязвимо к огню и невосприимчиво к холоду и яду. Слушается вас; тает, когда хиты упали до 0', { pay: [{ charges: 4 }] }),
  ] });
}
fix('robe-of-serpents', 'm1', { pay: CH, summon: { creature: ['giant-poisonous-snake'], turn: 'after-me', order: 'none' } });
put('robe-of-serpents', { magic: { charges: { max: 7 } } });
for (const s of ['arcane-gate', 'commune', 'find-the-path', 'mirage-arcane', 'regenerate', 'reverse-gravity', 'simulacrum']) fix('rod-of-seven-parts', `cast-${s}`, { use: undefined, pay: CH, cost: 'action', ...(s === 'reverse-gravity' ? { dc: 18 } : {}) });
fix('rod-of-seven-parts', 'cast-detect-evil-and-good', { use: undefined });
fix('rod-of-the-vonindod', 'cast-locate-object', { note: 'золото, серебро и другие металлы ищет на милю, адамантин — на 10 миль' });
{
  const id = 'ruby-rod-of-asmodeus';
  const nine = [{ charges: 9 }];
  put(id, {
    weapon: { cat: 'martial', range: 'melee', d: '1d8', t: 'necro', props: [] },
    mods: [{ k: 'atk.weapon', v: 2 }, { k: 'dmg.weapon', v: 2 }, { k: 'dmg.dice.weapon', v: '2d12', t: 'necro', if: `with:${id} & target:good` }],
    acts: [
      act(id, 'Поклон владыке', 'action', 'каждое видимое существо по выбору кланяется и следующий час вам покорно; кто провалил на 5 и больше, служит ещё дольше: срок решает мастер', { range: 150, pay: [{ charges: 33 }], save: { ab: 'cha', dc: 21 }, cond: [{ id: 'charmed', dur: '1 h' }] }),
      act(id, 'Кислотная линия', 'action', 'все на линии', { area: { shape: 'line', size: 60, w: 5 }, pay: nine, save: { ab: 'dex', dc: 18, half: true }, dmg: [{ d: '12d8', t: 'acid' }] }),
      act(id, 'Конус холода', 'action', 'все в конусе', { area: { shape: 'cone', size: 60 }, pay: nine, save: { ab: 'con', dc: 19, half: true }, dmg: [{ d: '12d8', t: 'cold' }] }),
      act(id, 'Линия молнии', 'action', 'все на линии', { area: { shape: 'line', size: 90, w: 5 }, pay: nine, save: { ab: 'dex', dc: 19, half: true }, dmg: [{ d: '12d10', t: 'elec' }] }),
      act(id, 'Плата владыке', 'free', 'жезл взял своё: этот урон получаете вы', { tgt: { self: 'only' }, hurts: { d: '2d12', t: 'necro' } }),
    ],
  });
}
put('ruinblade', { acts: [{ id: 'ruinblade-cast-disintegrate', cost: 'action', spell: 'disintegrate', note: 'только немагический предмет или создание магической силы. Снова через 7 дней' }] });
put('ruinstone', { when: 'carried', acts: [act('ruinstone', 'Кто разрушит', 'bonus', 'к20: чей-то удар получает силу камня', { use: DAWN, roll: '1d20', table: [[1, 4, 'один из героев по выбору мастера'], [5, 20, 'союзник по вашему выбору']] })] });

// ——— С ———
put('sages-mirror', { when: 'held' });
for (const s of ['find-the-path', 'legend-lore']) fix('sages-mirror', `cast-${s}`, { cost: 'action' });
put('scorpion-armor', { when: 'worn', base: { cat: 'armor', of: ['plate-armor'] }, mods: [{ k: 'init', v: 5 }, { k: 'stealth.armor' }], acts: [
  act('scorpion-armor', 'Жало доспеха: провал', 'free', 'надели или сняли доспех: ваш спасбросок Телосложения Сл 15. Провал — весь урон вам', { tgt: { self: 'only' }, hurts: { d: '10d10 + 45', t: 'poi' } }),
  act('scorpion-armor', 'Жало доспеха: успех', 'free', 'тот же спасбросок Телосложения Сл 15 удался — половина урона вам', { tgt: { self: 'only' }, hurts: { d: '10d10 + 45', t: 'poi', half: true } }),
] });
{
  const id = 'scourge-of-shadow';
  put(id, { weapon: { cat: 'martial', range: 'melee', d: '3d4', t: 'slash', props: ['finesse', 'reach'] }, mods: [{ k: 'weapon.ab', v: 'mod.cha', if: `with:${id}` }, { k: 'init', v: 'mod.cha' }], acts: [
    act(id, 'Покров тени', 'bonus', 'пока держите бич: слепое зрение и преимущество на Скрытность', { eff: { dur: 'disp', mods: [{ k: 'sense.blindsight', v: 60 }, { k: 'adv.skill-stealth' }] } }),
  ] });
}
{
  const id = 'shard-of-the-ise-rune';
  put(id, { acts: [
    act(id, 'Морозное касание', 'action', 'коснитесь воды: замерзает куб 10 футов и держится сутки', { range: 'touch', use: { n: 1, on: ['short', 'long'] } }),
    act(id, 'Ледяной покров', 'action', 'на вас или на том, кого коснулись, корка льда: первый дробящий, колющий или рубящий урон ею поглощён', { range: 'touch', use: { n: 1, on: ['short', 'long'] }, eff: { dur: '10 min', acts: [
      { id: `${id}-void`, n: 'Лёд принял удар', cost: 'free', when: 'damage', if: 'type:blunt|pierce|slash', hook: 'void-dmg', note: 'урона нет, лёд рассыпался: завершите эффект' },
    ] } }),
  ] });
  gift(id, 'плащ или сапоги');
}
for (const g of ['black-sapphire', 'diamond', 'jacinth', 'rainbow-pearl', 'ruby']) {
  const id = `shard-solitaire-${g}`;
  put(id, { when: 'carried', acts: [
    act(id, 'Шаг сквозь разлом', 'bonus', 'вы со всем, что на вас, переноситесь в видимое свободное место в 30 футах. Можно и дальше, до 60 футов, но тогда ваш спасбросок Телосложения Сл 16: провалили — нажмите «Разлом жжёт»', { tags: ['teleport'], eff: { dur: '1 round', acts: [
      { id: `${id}-burn`, n: 'Разлом жжёт', cost: 'free', tgt: { self: 'only' }, hurts: { d: '3d10', t: 'force' }, note: 'перенеслись дальше 30 футов и провалили спасбросок Телосложения Сл 16: урон вам' },
    ] } }),
  ] });
  fix(id, 'cast-banishment', { note: 'цель на время заклинания оказывается внутри камня' });
}
fix('shard-solitaire-diamond', 'cast-simulacrum', { cost: 'action', note: 'у двойника столько же хитов, сколько у того, кого он повторяет' });
put('shield-guardian-amulet', { when: 'worn', acts: [act('shield-guardian-amulet', 'Перезапустить стража', 'action', 'в 5 футах от выключенного стража: Сл 20', { check: { skill: 'arcana' } })] });
add('shield-of-the-hidden-lord', 'Аура ужаса', 'action', 'включает сам щит, не вы: каждый враг, который начинает ход рядом. Спасбросок повторяют в конце своего хода', { use: DAWN, area: { shape: 'sphere', size: 60 }, save: { ab: 'wis', dc: 18 }, cond: [{ id: 'frightened', dur: '1 min' }] });
gift('shield-of-the-uven-rune', 'оружие');
put('smokepowder', { when: 'carried', acts: [
  act('smokepowder', 'Поджечь пакетик', 'free', 'порох горит или его бросили в огонь: все рядом с пакетиком', { pay: ONE, save: { ab: 'dex', dc: 12, half: true }, dmg: [{ d: '1d6', t: 'fire' }], area: { shape: 'sphere', size: 5 } }),
  act('smokepowder', 'Взорвать бочонок', 'free', 'бочонок пороха загорелся: все вокруг', { pay: ONE, save: { ab: 'dex', dc: 12, half: true }, dmg: [{ d: '9d6', t: 'fire' }], area: { shape: 'sphere', size: 20 } }),
] });
put('snicker-snack', { magic: { attune: 'не злым существом' }, mods: [{ k: 'ignore.res.slash', if: 'with:snicker-snack' }, { k: 'weapon.ab', v: 'mod.cha', if: 'with:snicker-snack' }, { k: 'prof.weapon.greatsword' }], acts: [
  act('snicker-snack', 'Отсечь голову', 'free', 'выпало 20: голова отрублена, и без неё существо умирает. Иммунные к рубящему урону, безголовые, слишком большие и с легендарными действиями вместо этого получают урон', { when: 'crit', if: 'with:snicker-snack', dmg: [{ d: '6d8', t: 'slash' }] }),
] });
put('spider-staff', { mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'poi' }] });
fix('staff-of-defense', 'cast-shield', { cost: 'action', when: undefined, note: 'из посоха «Щит» накладывают действием' });
{
  const id = 'staff-of-fate';
  const die = [{ k: 'check.all', v: '1d4' }, { k: 'atk.all', v: '1d4' }, { k: 'save.all', v: '1d4' }];
  put(id, { magic: { charges: { max: 6, last: [{ on: [1, 9], into: 'quarterstaff' }, { on: [10, 20], gain: '1d6' }] } } });
  fix(id, 'p1', { eff: { dur: '1 round', end: 'turn-start', once: true, spend: true, mods: die }, note: 'вам или видимому существу: к4 к одной проверке, атаке, урону или спасброску до начала вашего следующего хода. Не пригодился — пропал' });
}
{
  const id = 'staff-of-ruling';
  /** Взрыв шара. @param {number} n */
  const boom = (n) => ({ id: `${id}-boom${n}`, n: `Шар взорвался: ${n}к6`, cost: 'free', area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: `${n}d6`, t: 'elec' }], note: 'концентрация кончилась или кто-то вошёл в место шара либо начал там ход. Каждый конец вашего хода без взрыва — ещё 2к6, но не больше 10к6' });
  put(id, { when: 'held', acts: [
    act(id, 'Шаровая молния', 'action', 'шар в видимом свободном месте. Бонусным действием сдвиньте его на 20 футов', { range: 60, use: DAWN, eff: { dur: 'disp', conc: true, acts: [boom(6), boom(8), boom(10)] } }),
    act(id, 'Посох в змею', 'action', 'бросьте посох в свободное место в 10 футах. Приказывайте змее мысленно в 60 футах; вернуть посох — бонусное действие, отзовите её в «Призванных»', { range: 10, use: DAWN, summon: { creature: 'giant-poisonous-snake', turn: 'after-me', order: 'none' } }),
    act(id, 'Громовой раскат', 'action', 'каждый по вашему выбору вокруг вас: оглох и испуган до конца вашего следующего хода', { area: { shape: 'sphere', size: 30 }, use: DAWN, save: { ab: 'con', dc: 15 }, cond: [{ id: 'deafened', dur: 'next-turn-end' }, { id: 'frightened', dur: 'next-turn-end' }] }),
  ] });
}
{
  const id = 'staff-of-the-forgotten-one';
  put(id, { when: 'carried', mods: [{ k: 'dmg.dice.weapon', v: '3d6', t: 'necro' }, { k: 'skill.exp.arcana' }, { k: 'skill.exp.history' }], acts: [
    act(id, 'Забытый шевельнулся', 'free', 'вы потратили заряд', { roll: '1d100', table: [[1, 50, 'дух вселяется: спасбросок Харизмы Сл 20, при провале вами играет мастер'], [51, 100, 'дух молчит']] }),
    act(id, 'Сломать посох', 'action', 'посох уничтожен: взрыв вокруг него задевает и вас', { pay: ONE, area: { shape: 'sphere', size: 30 }, save: { ab: 'dex', dc: 18, half: true }, dmg: [{ d: '24d10', t: 'force' }] }),
  ] });
}
put('saints-statuette', { when: 'carried', mods: [{ k: 'save.all', v: 1 }] });
put('steel', { magic: { attune: 'добрым существом' } });
put('stone-of-creation', { when: 'attuned', mods: [{ k: 'prof.tool.masons-tools' }], acts: [
  act('stone-of-creation', 'Перестроить', '1 min', 'постройка или план от камня, в миле и на виду: минуту держите концентрацию, и она меняется или исчезает. Никому не вредит', { eff: { dur: '1 min', conc: true } }),
] });
put('stone-of-golorr', { when: 'held', acts: [act('stone-of-golorr', 'Расстаться с камнем', 'free', 'настройка кончилась: при провале вы забыли и камень, и всё, что он рассказал', { save: { ab: 'wis', dc: 16 } })] });
fix('stone-of-golorr', 'cast-legend-lore', { dc: undefined });
put('stonkys-ring', { when: 'worn' });
fix('stonkys-ring', 'cast-telekinesis', { note: 'только предметы, которые никто не несёт и не носит' });
fix('storm-boomerang', 'l1', { save: { ab: 'con', dc: 10, full: true }, cond: [{ id: 'stunned', dur: 'next-turn-end' }] });
{
  // рукоять с клинком из света: та же сталь, что у «Солнечного клинка»
  const id = 'sunsword';
  put(id, {
    weapon: { cat: 'martial', range: 'melee', d: '1d8', vers: '1d10', t: 'rad', props: ['finesse', 'versatile'] },
    base: { cat: 'weapon', of: ['longsword'], prof: ['shortsword'] },
    mods: [{ k: 'dmg.dice.weapon', v: '1d8', t: 'rad', if: `with:${id} & target:undead` }],
    acts: [
      act(id, 'Клинок света', 'bonus', 'из рукояти вырастает клинок или исчезает. Он светит солнечным светом: ярко на 15 футов и тускло ещё на 15'),
      act(id, 'Ярче или тусклее', 'action', 'оба радиуса света на 5 футов больше или меньше: не больше 30 и не меньше 10 футов каждый'),
    ],
  });
}
{
  const id = 'sword-of-zariel';
  put(id, {
    mods: [{ k: 'lang.celestial' }, { k: 'speed.fly', v: 90 }, { k: 'sense.truesight', v: 60 }, { k: 'dmg.dice.weapon', v: '2d8', t: 'rad', if: `with:${id} & !wield:two` }, { k: 'dmg.dice.weapon', v: '3d10', t: 'rad', if: `with:${id} & wield:two` }],
    acts: [
      act(id, 'Ослепить злого', 'free', 'злое существо получило излучение меча: провал — ослеплено до конца своего следующего хода', { when: 'my-hit', if: `with:${id}`, save: { ab: 'con', dc: 17 }, cond: [{ id: 'blinded', dur: 'next-turn-end' }] }),
      act(id, 'Усилить свет', 'bonus', 'ярко на 15 футов и тускло ещё на 15 вместо 5 и 5. У исчадий помеха на атаки, пока они в ярком свете', { eff: { dur: 'disp' } }),
    ],
  });
}

// ——— Т–Я ———
fix('tashas-creeping-keelboat', 'l1', { eff: { dur: 'disp', mods: [{ k: 'ac', v: 1 }] }, note: 'лодка 10 × 30 футов на четырёх ногах идёт по суше и воде, но не под водой: ходит и плавает со скоростью 20 футов. Выбранные вами на борту получают +1 к КД. До 1000 фунтов без помех, до 2000 — вдвое медленнее' });
put('tearulai', { when: 'held', magic: { attune: 'не злым существом' }, acts: [
  act('tearulai', 'Отсечь', 'free', 'выпало 20 на атаке по существу: ещё 14 рубящего урона; бросьте ещё к20. По предмету кости урона оружия всегда наибольшие', { when: 'crit', if: 'with:tearulai', dmg: [{ d: '14', t: 'slash' }], roll: '1d20', table: [[1, 19, 'конечность цела, только лишний урон'], [20, 20, 'вы отсекли конечность — что это значит, решает мастер']] }),
  act('tearulai', 'Свет клинка', 'free', 'по слову меч светит ярко на 10 футов и тускло ещё на 10; слово снова или ножны — гаснет'),
  act('tearulai', 'Меч не принял вас', 'free', 'вы злой и пытались настроиться: урон получаете вы', { tgt: { self: 'only' }, hurts: { d: '20', t: 'psy' } }),
] });
add('teleporter-ring', 'Перенестись', 'action', 'кольцо на вас: вы и до шести согласных существ в одном из двух связанных кругов оказываетесь в другом', { tags: ['teleport'] });
put('teleporter-ring', { when: 'worn' });
{
  const id = 'the-infernal-machine-of-lum-the-mad';
  /** Призыв машины. @param {string} s @param {string} note */
  const call = (s, note) => ({ id: `${id}-cast-${s}`, cost: 'action', spell: s, dc: 14, note: `${note}. Ваша Сл заклинаний выше 14 — берите её` });
  put(id, { when: 'attuned', acts: [
    ...['conjure-minor-elementals', 'conjure-woodland-beings', 'summon-greater-demon'].map((s) => call(s, 'снова через 7 дней')),
    ...['conjure-elemental', 'conjure-fey'].map((s) => call(s, 'снова через месяц')),
    act(id, 'Новые свойства', 'free', 'продолжительный отдых кончился: столько полезных свойств дала машина. Бросьте ещё раз — столько вредных, а какие именно, решают броски к100 по таблице книги', { roll: '1d4 + 1' }),
  ] });
  fix(id, 'cast-wish', { note: 'раз в месяц. С каждым разом шанс сбоя на 10% больше: сбой — неделя ремонта и деталей на 500 зм' });
  fix(id, 'cast-summon-lesser-demons', { dc: 14, note: 'ваша Сл заклинаний выше 14 — берите её' });
}
elemental('tinderstrike', 'ignan', 'огненного', 'Сферу опустошения (огонь)');
elemental('windvane', 'auran', 'воздушного', 'Сферу опустошения (воздух)');
put('windvane', { weapon: { cat: 'simple', range: 'melee', d: '1d6', vers: '1d8', t: 'pierce', props: ['finesse', 'thrown', 'versatile'], rng: [20, 60] } });
/** Помеха на атаки любым другим оружием. @param {string} id */
const other = (id) => ({ k: 'dis.attack', if: `!with:${id} & atk:weapon` });
/** Ярость после раны. @param {string} id */
const fury = (id) => act(id, 'Устоять перед яростью', 'free', 'враг ранил вас: провал — каждый ход бьёте ближайшего этим оружием, пока в начале хода никого не видите и не слышите в 60 футах', { when: 'damage', save: { ab: 'wis', dc: 15 } });
put('tloques-berserker-battleaxe', { mods: [{ k: 'hp.max', v: 'lvl' }], curse: { mods: [other('tloques-berserker-battleaxe')] }, acts: [fury('tloques-berserker-battleaxe')] });
fix('tloques-berserker-battleaxe', 'cast-burning-hands', { pay: [{ charges: 'n', min: 1, max: 9 }], slot: 'n', note: 'сколько зарядов, такого круга заклинание' });
for (const w of ['dagger', 'rapier']) {
  const id = `true-ice-shards-${w}`;
  const LONG = { n: 1, on: 'long' };
  put(id, {
    weapon: w === 'rapier' ? { cat: 'martial', range: 'melee', d: '1d8', t: 'cold', props: ['finesse'] } : { cat: 'simple', range: 'melee', d: '1d6', t: 'cold', props: ['finesse', 'light', 'thrown'], rng: [20, 60] },
    base: { cat: 'weapon', of: [w] }, mods: [{ k: 'ignore.res.cold', if: `with:${id}` }],
    acts: [act(id, 'Ниже нуля', 'bonus', 'существо, которое вы ранили осколками: провал — сутки уязвимо к холоду. Иммунитет к холоду осколкам тоже не помеха, а уязвимым они наносят тройной урон', { use: LONG, save: { ab: 'con', dc: 22 } })],
  });
  for (const s of ['find-the-path', 'scrying']) fix(id, `cast-${s}`, { use: LONG, ...(s === 'find-the-path' ? { dc: undefined } : {}), note: '«Наблюдение» и «Поиск пути» делят один раз до продолжительного отдыха на двоих' });
  fix(id, 'cast-detect-thoughts', { note: 'на любого, кого вы раньше встречали, на том же плане. Пока держите концентрацию, бонусным действием обменивайтесь с ним мыслями' });
  for (const s of ['locate-animals-or-plants', 'locate-creature', 'locate-object']) fix(id, `cast-${s}`, { dc: undefined, note: 'без предела дальности, но на том же плане' });
}
fix('vial-of-thought-capture', 'b1', { use: { n: 3, on: 'dusk' }, range: 10 });
fix('wand-of-viscid-globs', 'p1', { range: 60, cond: [{ id: 'restrained', dur: '1 h' }] });
add('wand-of-winter', 'Луч холода сильнее', 'action', 'дальнобойная атака заклинанием: скорость цели на 10 футов меньше до начала вашего следующего хода', { atk: 'ranged-spell', hit: 5, range: 60, pay: CH, dmg: [{ d: '2d8', t: 'cold' }] });
fix('watchful-helm', 'cast-see-invisibility', { cost: 'bonus' });
add('waythe', 'Свалить великана', 'free', 'попали этим мечом по великану: провал — он падает ничком', { when: 'my-hit', if: 'with:waythe & target:giant', save: { ab: 'str', dc: 15 }, cond: [{ id: 'prone' }] });
put('waythe', { magic: { charges: { max: 7, on: 'dawn', back: '7' } }, acts: [act('waythe', 'Найти врагов', 'action', 'минуту вы знаете, в какой стороне ближайшее враждебное существо в 60 футах (но не как далеко), даже эфирное, невидимое, переодетое или спрятавшееся', { pay: CH, eff: { dur: '1 min' } })] });
fix('wingwear', 'p1', { eff: { dur: 'disp', mods: [{ k: 'speed.fly', v: 30 }] }, note: 'пока не приземлитесь. В конце каждого хода высота на 5 футов меньше, а если не пролетели вперёд 30 футов — сразу падаете до земли. Заряды вернёт час в узле стихии воздуха' });
{
  const id = 'witchlight-vane';
  put(id, { mods: [{ k: 'vuln.elec' }], acts: [
    { id: `${id}-cast-dancing-lights`, cost: 'action', spell: 'dancing-lights', ab: 'cha', note: 'без компонентов' },
    { id: `${id}-cast-ray-of-frost`, cost: 'action', spell: 'ray-of-frost', ab: 'cha', note: 'без компонентов' },
    { id: `${id}-cast-polymorph`, cost: 'action', spell: 'polymorph', ab: 'cha', note: 'без компонентов. Потом бросьте «Флюгер устал?»' },
    act(id, 'Флюгер устал?', 'free', 'к8 после «Превращения»', { roll: '1d8', table: [[1, 2, 'можно снова'], [3, 3, '«Превращение» из флюгера недоступно до рассвета'], [4, 7, 'можно снова'], [8, 8, '«Превращение» из флюгера недоступно до рассвета']] }),
    act(id, 'Самый счастливый', 'action', 'на ярмарке: вы знаете, где сейчас самое счастливое существо'),
  ] });
}
fix('witchlight-watch', 'b4', { spell: 'message' });
for (const a of ['b2', 'b3', 'b4']) fix('witchlight-watch', a, { n: undefined });
{
  const id = 'wrought-iron-tower';
  put(id, { acts: [
    act(id, 'Вложить заряды', 'free', 'заявите до атаки: за каждый заряд ещё 2 огнём при попадании. При промахе заряды тоже уходят', { pay: [{ charges: 'n', min: 1, max: 10 }], dmg: [{ d: '2 * n', t: 'fire' }] }),
    act(id, 'Приказать', 'action', 'каждое видимое существо по выбору: провал — 8 часов считает вас вождём, пока вы и спутники ему не вредите. Успех — сутки невосприимчиво', { range: 120, pay: [{ charges: 3 }], save: { ab: 'wis', dc: 18 }, cond: [{ id: 'charmed', dur: '8 h' }] }),
  ] });
  fix(id, 'cast-searing-smite', { note: 'вместо урона огнём можно выбрать кислоту' });
}
add('wyllows-staff-of-flowers', 'Вырастить цветок', 'action', 'из земли в 5 футах или из самого посоха: любой обычный цветок, но вместо розы всегда ромашка', { pay: CH });
put('wyllows-staff-of-flowers', { when: 'held' });
{
  const id = 'wyrmskull-throne';
  put(id, { when: 'carried', acts: [
    act(id, 'Призрачный дракон', 'action', 'минуту вокруг вас и трона: в конце каждого вашего хода один укус и два удара когтями по вашим целям', { pay: [{ charges: 3 }], eff: { dur: '1 min', acts: [
      { id: `${id}-bite`, n: 'Укус призрака', cost: 'free', atk: 'melee-weapon', hit: 16, reach: 15, dmg: [{ d: '2d10 + 9', t: 'pierce' }, { d: '2d10', t: 'elec' }], note: 'конец вашего хода: один раз' },
      { id: `${id}-claw`, n: 'Когти призрака', cost: 'free', atk: 'melee-weapon', hit: 16, reach: 10, dmg: [{ d: '2d6 + 9', t: 'slash' }], note: 'конец вашего хода: дважды' },
    ] } }),
    act(id, 'Полёт трона', 'free', 'сидя на троне: он летит и парит, а вы вместе с ним проходите сквозь землю и камень', { eff: { dur: 'disp', mods: [{ k: 'speed.fly', v: 30 }] } }),
  ] });
}
put('hill-axe', { lb: 2, mods: [{ k: 'dmg.dice.weapon', v: '1d8', t: 'slash', if: 'with:hill-axe & target:plant' }], acts: [
  act('hill-axe', 'Шипы на рукояти', 'free', 'вы не добрый и ударили топором: урон получаете вы, он магический', { when: 'attack', tgt: { self: 'only' }, hurts: { d: '1', t: 'pierce' } }),
] });
fix('ythryn-mythallar', 'cast-control-weather', { dc: undefined, note: 'без компонентов и под крышей, на 50 миль вокруг. Все 10 минут будьте в 30 футах от шара' });
put('ythryn-mythallar', { when: 'attuned', acts: [
  act('ythryn-mythallar', 'Сдвинуть шар', 'action', 'на одном плане с ним: летит, куда скажете, 30 футов, а с ним и всё в 500 футах'),
  act('ythryn-mythallar', 'Подзарядить вещь', 'action', 'в 30 футах от шара: одна волшебная вещь у вас в руках получает все свои заряды обратно (впишите их у вещи). Ещё раз — только когда она зарядится сама'),
  act('ythryn-mythallar', 'Коснуться шара', 'free', 'кто коснулся, тот и получает урон; у нежити помеха на спасбросок', { save: { ab: 'con', dc: 22, half: true }, dmg: [{ d: '20d10 + 70', t: 'rad' }] }),
] });
put('demon-skin', { mods: [{ k: 'stealth.armor' }] });
put('demonbone-polearm', { curse: { mods: [other('demonbone-polearm')] }, acts: [fury('demonbone-polearm')] });
put('hellfire-weapon', { when: 'held' });
/** Порча руидия: единица на к20. @param {string} id @param {string} when @param {number} dc */
const ruidium = (id, when, dc) => add(id, 'Порча руидия: провал', 'free', `${when}: спасбросок Харизмы Сл ${dc}. Успех — ничего; провал — ступень истощения, и порча остаётся с вами`, { exh: 1 });
ruidium('ruidium-shield', 'отразили щитом психический урон', 20);
ruidium('ring-of-red-fury', 'включили «Ярость руидия»', 20);
ruidium('ruidium-armor', 'выпало 1 на спасброске в этом доспехе', 15);
// +2 оно получает, только когда руидий в мире уничтожен; пока цел — без прибавки (так и у персонажей книги)
ruidium('ruidium-weapon', 'выпало 1 на атаке этим оружием', 20);
put('ruidium-weapon', { drop: ['atk.weapon', 'dmg.weapon'], mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }], when: 'carried' });
put('stygian-spear', { drop: ['dmg.dice.weapon'], mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'pierce', if: 'with:stygian-spear & atk:throw' }, { k: 'weapon.returns' }], curse: { mods: [other('stygian-spear')] }, acts: [
  act('stygian-spear', 'Удар по союзнику', 'free', 'выпало 1: новая атака с преимуществом по ближайшему союзнику. Попали — к обычному урону ещё этот', { dmg: [{ d: '2d6', t: 'poi' }] }),
] });
put('sword-of-retribution', { curse: { mods: [other('sword-of-retribution')] }, acts: [
  act('sword-of-retribution', 'Проснуться от кошмара', 'free', 'после продолжительного отдыха: провал — отдых дал только то, что короткий', { when: 'rest-long', save: { ab: 'con', dc: 11 } }),
] });
add('weapon-of-agonizing-paralysis', 'Руны боли', 'free', 'удар опустил существо до 0 хитов: оно не умирает, а остаётся с 1 хитом. В начале каждого своего хода получает ступень истощения, пока его не освободит «Малое восстановление»', { when: 'kill', cond: [{ id: 'paralyzed' }] });
for (const [st, max] of /** @type {[string, number][]} */ ([['awakened', 5], ['exalted', 7]])) put(`jewel-of-three-prayers-${st}`, { magic: { charges: { max, on: 'dawn', back: `${max}` } } });
put('silver-dragon-shield', { mods: [{ k: 'init', v: 2 }] });
put('devlins-staff-of-striking', { curse: { note: 'за три дня вы превращаетесь в помесь человека и козла; снимают «Снятие проклятья» или «Высшее восстановление», а саму силу посоха — только «Исполнение желаний»' } });
add('iggwilvs-cauldron', 'Настроиться на котёл', 'special', 'любой гуманоид, который настраивается: провал — вы дряхлеете, нажмите «Дряхлость»', { save: { ab: 'con', dc: 15 }, eff: { dur: '1 h', acts: [
  { id: 'iggwilvs-cauldron-old', n: 'Дряхлость', cost: 'free', eff: { dur: 'disp', mods: [{ k: 'speed.mul', v: 0.5 }, { k: 'dis.attack' }, { k: 'dis.check' }, { k: 'dis.save' }] }, note: 'скорость вдвое меньше, видите и слышите на 30 футов, помеха на всё. Жить осталось 3к8 дней; спасёт только «Исполнение желаний» или божественное вмешательство' },
] } });
add('iggwilvs-cauldron', 'Остановить время', '1 min', 'рог единорога касается котла, а вы читаете его стих: все в 1000 футах, кроме настроенных, застывают во времени. Ничто не может их сдвинуть или ранить, пока вы не сделаете то же ещё раз');
add('shard-of-xeluan', 'Несчастье осколка', 'free', 'выпало 1 на атаке, проверке или спасброске, а прежнее несчастье уже кончилось', { roll: '1d6', eff: { dur: '1 min', acts: [
  { id: 'shard-of-xeluan-quake', n: 'Земля дрожит', cost: 'free', save: { ab: 'dex', dc: 16 }, cond: [{ id: 'prone' }], note: 'выпало 3: вы и все в 10 футах от вас' },
  { id: 'shard-of-xeluan-darts', n: 'Дротики осколка', cost: 'free', rep: 3, dmg: [{ d: '1d4 + 1', t: 'force' }], note: 'выпало 4: три дротика в случайное существо в 30 футах, а если рядом никого — в вас' },
] }, table: [[1, 1, 'вы порезались: отравлены до следующего рассвета'], [2, 2, 'видение гибели города: вы ошеломлены до конца следующего хода'], [3, 3, 'земля дрожит: кнопка рядом'], [4, 4, 'дротики силового поля: кнопка рядом'], [5, 5, 'до рассвета звери с Интеллектом 3 и ниже вам враждебны'], [6, 6, 'до рассвета у вас помеха на проверки характеристик']] });
fix('dodecahedron-of-doom', 'l1', { eff: { dur: '1 min', acts: [
  { id: 'dodecahedron-of-doom-ray', n: 'Додекаэдр: луч холода', cost: 'free', atk: 'ranged-spell', hit: 5, range: 60, dmg: [{ d: '1d8', t: 'cold' }], note: 'выпало 5–6: в случайное существо в 60 футах от кубика, его скорость на 10 футов меньше' },
  { id: 'dodecahedron-of-doom-grasp', n: 'Додекаэдр: электрошок', cost: 'free', atk: 'melee-spell', hit: 5, dmg: [{ d: '1d8', t: 'elec' }], note: 'выпало 7–8: по тому, кто первым его коснётся; он не может отвечать реакциями до своего хода' },
] } });

// ——— Что вещь «в руках» даёт и на поясе ———
// Книга различает «держа» и «пока вещь при вас» («пока вы настроены»): второе не пропадает, когда меч в ножнах.
/** Заклинания вещи. @param {string} id @param {string[]} spells */
const casts = (id, ...spells) => spells.map((s) => `${id}-cast-${s}`);
for (const [id, near] of /** @type {[string, string[]][]} */ ([
  ['luck-blade', ['save.all', 'luck-blade-k1']],
  ['sword-of-kas', ['init', ...casts('sword-of-kas', 'call-lightning', 'divine-word', 'finger-of-death')]],
  ['akmon-hammer-of-purphoros', casts('akmon-hammer-of-purphoros', 'animate-objects', 'fabricate', 'heat-metal', 'magic-weapon', 'mending', 'shatter')],
  ['mastix-whip-of-erebos', casts('mastix-whip-of-erebos', 'circle-of-death', 'dominate-monster')],
  ['witchlight-vane', ['cimm.blinded', 'cimm.deafened', 'cimm.petrified', 'cimm.stunned', ...casts('witchlight-vane', 'dancing-lights', 'ray-of-frost', 'polymorph'), 'witchlight-vane-v1', 'witchlight-vane-v2']],
  ['acheron-blade', ['immune.turn-undead']],
  ['scourge-of-shadow', ['res.necro', 'res.rad', 'adv.init', 'init']],
  ['axe-of-the-dwarvish-lords', ['imm.poi', 'sense.darkvision.or', 'prof.tool.smiths-tools', 'prof.tool.brewers-supplies', 'prof.tool.masons-tools']],
  ['tloques-berserker-battleaxe', ['hp.max', 'tloques-berserker-battleaxe-v1']],
  ['true-ice-shards-dagger', casts('true-ice-shards-dagger', 'detect-thoughts')],
  ['true-ice-shards-rapier', casts('true-ice-shards-rapier', 'detect-thoughts')],
  ['sword-of-zariel', ['ab.cha.min', 'res.necro', 'res.rad', 'adv.skill-insight', 'lang.celestial', 'speed.fly', 'sense.truesight']],
  ['wrought-iron-tower', ['ac', 'save.all']],
  ['piercer', ['hd.max']],
  ['snicker-snack', ['prof.weapon.greatsword']],
  ['blast-scepter', ['res.fire', 'res.elec']],
  ['lucent-destroyer', casts('lucent-destroyer', 'dancing-lights')],
  ['flame-tongue-shortsword-of-greed', ['flame-tongue-shortsword-of-greed-v1']],
])) put(id, { near });
for (const st of ['dormant', 'awakened', 'exalted']) {
  // оружие Предателей: языки и чутьё даёт настройка, а не рукоять в ладони
  for (const [id, near] of /** @type {[string, string[]][]} */ ([
    ['blade-of-broken-mirrors', ['lang.abyssal']],
    ['grovelthrash', ['lang.abyssal', 'lang.infernal', ...(st === 'dormant' ? [] : ['speed.burrow'])]],
    ['lash-of-shadows', ['lang.abyssal', 'lang.draconic']],
    ['mace-of-the-black-crown', ['lang.infernal']],
    ['ruins-wake', ['lang.abyssal', 'lang.orc']],
    ['silken-spite', ['lang.abyssal', 'lang.elvish', 'lang.undercommon', 'sense.darkvision.or', 'speed.climb']],
    ['the-bloody-end', ['lang.infernal']],
    ['will-of-the-talon', ['lang.draconic', 'lang.infernal', ...(st === 'dormant' ? [] : ['res.acid', 'res.cold', 'res.fire', 'res.elec', 'res.poi'])]],
  ])) put(`${id}-${st}`, { near });
}
