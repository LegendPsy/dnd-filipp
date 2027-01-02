// Последняя сверка волшебных вещей «Руководства мастера» с английской книгой (ведомость items-dmg, 2026-12-24).
//
// Слой ложится последним, поверх всех прежних и поверх бросков (index.js, withCheck). Здесь только то, чего не хватало
// или что было неверно; что у вещи уже верно, не повторяется.
//
// DMG[id вещи]:
//   drop     — ключи изменений листа, которые убрать; mods — новые изменения;
//   act      — поправки готовых кнопок по id (undefined убирает поле); dropActs — убрать кнопки; acts — новые кнопки;
//   when, base, weapon, lb, holds — поля вещи (null убирает); magic — поправки поля magic (undefined убирает); curse — дописать к проклятию.
//
// Слова ядра, появившиеся вместе с этой сверкой: `set` у кнопки с заклинанием (какое существо вызывает вещь), `summon.die`
// (существо выбирает кость кнопки), условие `gear:<id>` (другая вещь тоже на герое), `magic.free` (что работает без настройки),
// изменения `ab.<ab>.top`, `speed.mul.<move>`, `prof.worn`, `hd.max`, механики `pact-one` и `charge-slot`; цена
// `{charges: 'n', gain: true}` (вещь копит заряды), `magic.charges.start` (с чем приходит), переменная `charges` (сколько
// осталось), `base.prof` (чьё владение подходит), `store.time` (свиток читают столько, сколько колдуют само заклинание).
// Лишний урон только по своей цели (`target:`) пишется изменением, а кнопку после попадания делает index.js (withFoeDice).
// Числа — из книги, страницы у самих вещей.

import { retribution } from './check-kit.js';

/** @typedef {{drop?: string[], mods?: any[], act?: Record<string, any>, dropActs?: string[], acts?: any[], when?: string, near?: string[], base?: any, weapon?: any, lb?: number, armor?: any, cat?: string, contains?: any[], charges?: any, holds?: string[], inForm?: true, magic?: any, curse?: any}} Check */

/** @type {Record<string, Check>} */
export const DMG = {};

/** Раз в день, до рассвета (продолжительный отдых). */
const DAWN = { n: 1, on: 'dawn' };

/** Дописать к вещи. @param {string|string[]} ids @param {Check} c */
const put = (ids, c) => {
  for (const id of [ids].flat()) {
    const o = DMG[id] || {};
    DMG[id] = {
      ...o, ...c,
      ...(o.drop || c.drop ? { drop: [...(o.drop || []), ...(c.drop || [])] } : {}),
      ...(o.mods || c.mods ? { mods: [...(o.mods || []), ...(c.mods || [])] } : {}),
      ...(o.acts || c.acts ? { acts: [...(o.acts || []), ...(c.acts || [])] } : {}),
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
const fix = (id, a, p) => put(id, { act: { [`${id}-${a}`]: { ...(DMG[id]?.act?.[`${id}-${a}`] || {}), ...p } } });

// ——— семьи: одно правило на все похожие вещи ———

/** Метательный молот (Дварфийский метатель и такие же): бросок 20/60, при броске +1к8, по великану ещё +1к8. @param {string} id @param {any} weapon */
const thrower = (id, weapon) => put(id, {
  weapon,
  mods: [
    { k: 'dmg.dice.weapon', v: '1d8', t: weapon.t, if: `with:${id} & atk:throw` },
    { k: 'dmg.dice.weapon', v: '1d8', t: weapon.t, if: `with:${id} & atk:throw & target:giant` },
    { k: 'weapon.returns' },
  ],
});
const HAMMER = { cat: 'martial', range: 'melee', d: '1d8', vers: '1d10', t: 'blunt', props: ['versatile', 'thrown'], rng: [20, 60] };

/** Вызов только своего элементаля: вещь сама называет существо. @param {string} id @param {string} kind @param {any} [more] */
const elemental = (id, kind, more = {}) => fix(id, 'cast-conjure-elemental', { set: { creature: `${kind}-elemental` }, ...more });

/** Статуэтка чудесной силы: настоящий призыв. @param {string} id @param {string} creature @param {string} dur @param {string} who кем становится @param {string} back когда снова @param {string} [more] */
const figurine = (id, creature, dur, who, back, more = '') => fix(`figurine-of-wondrous-power-${id}`, 'b1', {
  summon: { creature, turn: 'own-init' }, eff: { dur },
  note: `скажите слово и бросьте статуэтку в точку на земле в 60 футах: она становится ${who}. ${more}Слушается ваших слов; без приказов только защищается. Нет места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сама. Снова ${back}`,
});

/** Поясы силы великана: любой из них вместе с рукавицами будит Молот грома. */
const GIANT_BELTS = ['hill', 'stone', 'frost', 'fire', 'cloud', 'storm'].map((g) => `belt-of-${g}-giant-strength`).join('|');

// ——— жезлы, амулеты, доспехи (А) ———
for (const n of [1, 2, 3]) {
  add(`plus-${n}-rod-of-the-pact-keeper`, 'Вернуть ячейку договора', 'action', 'держа жезл, верните одну потраченную ячейку заклинаний колдуна', { use: { n: 1, on: 'long' }, hook: 'pact-one' });
}
fix('amulet-of-the-planes', 'b1', { eff: { dur: '1 round', end: 'turn-end', acts: [{ id: 'amulet-of-the-planes-shift', cost: 'free', spell: 'plane-shift', note: 'только после успеха проверки Интеллекта: заклинание накладывает амулет' }] }, note: 'назовите знакомое место на другом плане и проверьте Интеллект Сл 15. Успех: нажмите «Уход в иной мир» рядом, это уже оплачено. Провал: вы, все существа и предметы в 15 футах попадаете в случайное место: к100, 1–60 — на названном плане, 61–100 — на случайном плане' });
fix('animated-shield', 'b1', {
  eff: { dur: '1 min', end: 'incapacitated', mods: [{ k: 'ac', v: 2, if: '!shield' }] },
  note: 'держа щит, скажите слово: он взмывает и сам прикрывает вас, как в руке. Уберите его из руки на «Экипировке»: +2 к КД останется, а руки свободны. Минуту; раньше закончить можно бонусным действием. Потом щит падает на землю или в свободную руку',
});
put('animated-shield', { when: 'carried' });
put('apparatus-of-kwalish', { acts: [
  act('apparatus-of-kwalish', 'Удар клешнями', 'action', 'рычаг 5 вверх, клешни выдвинуты (рычаг 4): обе бьют, досягаемость 5 футов', { atk: 'melee-weapon', hit: 8, rep: 2, reach: 5, dmg: [{ d: '2d6', t: 'blunt' }] }),
  act('apparatus-of-kwalish', 'Захват клешнями', 'action', 'рычаг 5 вниз, клешни выдвинуты: при попадании цель схвачена, вырваться Сл 15', { atk: 'melee-weapon', hit: 8, rep: 2, reach: 5 }),
] });
fix('armor-of-invulnerability', 'm1', { eff: { dur: '10 min', mods: ['blunt', 'pierce', 'slash', 'fire', 'cold', 'elec', 'snd', 'acid', 'poi', 'necro', 'rad', 'psy', 'force'].map((t) => ({ k: `imm.${t}`, if: 'vs:nonmagical' })) }, note: '10 минут или пока доспех на вас: любой немагический урон вам не страшен' });
elemental('axe-of-the-dwarvish-lords', 'earth', { cost: 'action' });
thrower('axe-of-the-dwarvish-lords', { ...HAMMER, t: 'slash' });
put('axe-of-the-dwarvish-lords', {
  mods: [
    { k: 'imm.poi', if: 'race:dwarf' }, { k: 'sense.darkvision.or', v: 60, if: 'race:dwarf' },
    ...['smiths-tools', 'brewers-supplies', 'masons-tools'].map((t) => ({ k: `prof.tool.${t}`, if: 'race:dwarf' })),
    // как Пояс дварфов
    { k: 'ab.con', v: 2 }, { k: 'adv.skill-persuasion', if: 'vs:dwarf' }, { k: 'sense.darkvision', v: 60, if: '!race:dwarf' }, { k: 'lang.dwarvish', if: '!race:dwarf' },
    { k: 'res.poi', if: '!race:dwarf' }, { k: 'adv.save', if: '!race:dwarf & vs:poison' },
  ],
  acts: [act('axe-of-the-dwarvish-lords', 'Пройти глубинами', 'action', 'коснитесь топором неподвижной каменной кладки дварфов: топор накладывает «Телепортацию». Место назначения под землёй — переноситесь без ошибки. Снова не раньше чем через 3 дня', { spell: 'teleport' })],
});

// ——— сумки и бусины (Б) ———
fix('bag-of-beans', 'm1', { note: 'все бобы сразу высыпаны на землю: взрыв в радиусе 10 футов, вы тоже в области. Горючее, которое никто не несёт, загорается' });
put('bag-of-beans', { when: 'carried', acts: [act('bag-of-beans', 'Посадить боб', 'action', 'закопайте боб в землю или песок и полейте: через минуту случится выпавшее', {
  roll: '1d100',
  table: [
    [1, 1, '5к4 поганок. Кто съест, бросает любую кость. Нечёт: спасбросок Телосложения Сл 15, при провале 5к6 урона ядом и отравление на час. Чёт: 5к6 временных хитов на час'],
    [2, 10, 'гейзер на 30 футов из воды, пива, ягодного сока, чая, уксуса, вина или масла: к12 раундов'],
    [11, 20, 'вырастает треант; половина за то, что он злой и нападёт'],
    [21, 30, 'встаёт каменная статуя с вашим лицом и угрожает вам; уйдёте — расскажет врагам, где вы. Сутки, потом неподвижна'],
    [31, 40, 'костёр синего пламени на сутки, пока не потушат'],
    [41, 50, '1к6 + 6 визгунов'],
    [51, 60, '1к4 + 8 ярко-розовых жаб: тронутая становится на минуту чудовищем не крупнее Большого по выбору мастера'],
    [61, 70, 'голодная булетта вырывается из земли и нападает'],
    [71, 80, 'плодовое дерево: 1к10 + 20 плодов, 1к8 из них действуют как случайные зелья, один как яд. Через час дерево исчезает, плоды хранятся 30 дней'],
    [81, 90, 'гнездо, в нём 1к4 + 3 яйца: съели — спасбросок Телосложения Сл 20, успех навсегда +1 к самой низкой характеристике, провал 10к6 урона силовым полем'],
    [91, 99, 'пирамида 60 на 60 футов, внутри саркофаг с повелителем мумий и его сокровищем'],
    [100, 100, 'гигантский бобовый стебель, вершина ведёт туда, куда решит мастер'],
  ],
})] });
for (const [id, list] of /** @type {[string, string[]][]} */ ([
  ['gray', ['weasel', 'giant-rat', 'badger', 'boar', 'panther', 'giant-badger', 'dire-wolf', 'giant-elk']],
  ['rust', ['rat', 'owl', 'mastiff', 'goat', 'giant-goat', 'giant-boar', 'lion', 'brown-bear']],
  ['tan', ['jackal', 'ape', 'baboon', 'axe-beak', 'black-bear', 'giant-weasel', 'giant-hyena', 'tiger']],
])) {
  const NAMES = { gray: 'куница, гигантская крыса, барсук, кабан, пантера, гигантский барсук, лютый волк, гигантский лось', rust: 'крыса, сова, мастиф, козёл, гигантский козёл, гигантский кабан, лев, бурый медведь', tan: 'шакал, человекообразная обезьяна, бабуин, топороклюв, чёрный медведь, гигантская куница, гигантская гиена, тигр' }[id] || '';
  fix(`bag-of-tricks-${id}`, 'b1', {
    range: 20, summon: { creature: list, die: true, keep: true, turn: 'my-turn', order: 'bonus' },
    table: NAMES.split(', ').map((n, i) => [i + 1, i + 1, n]),
    note: `достаньте пушистый комок и бросьте до 20 футов: он становится существом по к8 (${NAMES}). Оно дружелюбно, ходит в ваш ход; приказ — бонусным действием, без приказа действует по своему нраву. Исчезает на следующем рассвете или при 0 хитов. Три комка — до рассвета больше нельзя`,
  });
  put(`bag-of-tricks-${id}`, { when: 'carried' });
}
fix('bead-of-force', 'use', { note: 'провал: урон и заперты внутри прозрачной сферы на минуту. Сквозь неё проходит только воздух: ни атаки, ни другие эффекты; изнутри её можно катить, снаружи поднять, весит всего фунт. Успех или не поместился: оттолкнуло наружу' });
put('belt-of-dwarvenkind', { mods: [{ k: 'sense.darkvision', v: 60, if: '!race:dwarf' }, { k: 'lang.dwarvish', if: '!race:dwarf' }] });

// ——— доспехи из чешуи драконов: чешуйчатый доспех и чутьё на своего дракона ———
for (const [c, w] of Object.entries({ black: 'чёрного', blue: 'синего', brass: 'латунного', bronze: 'бронзового', copper: 'медного', gold: 'золотого', green: 'зелёного', red: 'красного', silver: 'серебряного', white: 'белого' })) {
  put(`${c}-dragon-scale-mail`, { base: { cat: 'armor', of: ['scale-mail'] }, acts: [act(`${c}-dragon-scale-mail`, 'Почувствовать дракона', 'action', `сосредоточьтесь: мастер называет расстояние и сторону до ближайшего ${w} дракона в 30 милях`, { use: DAWN })] });
}

// ——— разумные клинки, книги, сапоги (Б–В) ———
fix('blackrazor', 'cast-haste', { cost: 'free', noConc: true, tgt: { self: 'only' }, note: 'когда наложить, решает сам меч: на вас, без вашей концентрации' });
put('blackrazor', {
  drop: ['adv.attack', 'adv.save', 'adv.check'],
  acts: [
    act('blackrazor', 'Пожрать душу', 'free', 'меч опустил хиты существа до 0 (не нежить и не конструкт): душа съедена, воскресить можно только «Исполнением желаний». Впишите себе временные хиты, равные максимуму хитов убитого; пока они есть и меч в руке, атаки, проверки и спасброски с преимуществом. Не дольше суток', {
      when: 'kill', if: 'with:blackrazor', eff: { dur: '24 h', end: 'temp-out', mods: ['attack', 'save', 'check'].map((k) => ({ k: `adv.${k}`, if: 'wield:blackrazor' })) },
    }),
    act('blackrazor', 'Удар по нежити', 'free', 'попали этим мечом по нежити: выпавшее получаете вы некротическим уроном, а цель столько же хитов восстанавливает', { when: 'my-hit', if: 'with:blackrazor & target:undead', roll: '1d10' }),
  ],
});
put('book-of-exalted-deeds', { acts: [
  act('book-of-exalted-deeds', 'Нимб', 'bonus', 'после прочтения книги: яркий свет на 10 футов и тусклый ещё 10. С нимбом у вас преимущество Убеждения с добрыми и Запугивания со злыми, а исчадия и нежить в ярком свете бьют вас с помехой. Убрать — тоже бонусным действием', {
    eff: { dur: 'disp', mods: [{ k: 'dis.attacked', if: 'target:fiend|undead' }, { k: 'adv.skill-persuasion', if: 'vs:good' }, { k: 'adv.skill-intimidation', if: 'vs:evil' }] },
  }),
] });
fix('book-of-exalted-deeds', 'l1', { eff: { dur: 'disp', mods: [{ k: 'ab.wis', v: 2 }, { k: 'ab.wis.cap', v: 24 }] } });
const ABS = /** @type {[string, string][]} */ ([['str', 'Сила'], ['dex', 'Ловкость'], ['con', 'Телосложение'], ['int', 'Интеллект'], ['wis', 'Мудрость'], ['cha', 'Харизма']]);
fix('book-of-vile-darkness', 'a1', {
  n: 'Изучить книгу: что выросло',
  eff: { dur: 'disp', ask: 'какая характеристика растёт?', pick: ABS.map(([a, n]) => ({ id: a, n: `${n} +2`, mods: [{ k: `ab.${a}`, v: 2 }, { k: `ab.${a}.cap`, v: 24 }] })), mods: [{ k: 'adv.skill-persuasion', if: 'vs:evil' }, { k: 'adv.skill-intimidation', if: 'vs:not-evil' }] },
  note: 'после 80 часов чтения: одна характеристика +2, до 24, и знак тьмы на теле. Вторую, которая убывает, отметьте кнопкой рядом. Блага уходят, если 10 дней не было злого дела или вы сделали доброе',
});
put('book-of-vile-darkness', { when: 'carried', acts: [
  act('book-of-vile-darkness', 'Изучить книгу: что убыло', 'special', 'вместе с прочтением: другая характеристика −2, не ниже 3; отдельно от роста, один раз', { eff: { dur: 'disp', ask: 'какая характеристика убывает?', pick: ABS.map(([a, n]) => ({ id: a, n: `${n} −2`, mods: [{ k: `ab.${a}`, v: -2 }] })) } }),
  act('book-of-vile-darkness', 'Тёмная речь', 'action', 'после прочтения, книга при себе: каждое не злое существо в 15 футах, которое вас слышит, получает урон. Вам за это 1к12 психической энергией: хиты уменьшатся сами', { dmg: [{ d: '3d6', t: 'psy' }], hurts: { d: '1d12', t: 'psy' } }),
] });
fix('boots-of-levitation', 'cast-levitate', { tgt: { self: 'only' } });
fix('boots-of-speed', 'b1', {
  use: { n: 10, on: 'long' },
  eff: { dur: '1 min', mods: [{ k: 'speed.mul.walk', v: 2 }, { k: 'dis.attacked', if: 'vs:opportunity' }] },
  note: 'скорость ходьбы вдвое больше, провоцированные атаки по вам с помехой; щёлкнуть ещё раз бонусным действием — закончить. Одно нажатие — минута; всего 10 минут, потом сапоги молчат до продолжительного отдыха',
});
put('boots-of-striding-and-springing', { mods: [{ k: 'armor.str.none' }] });
for (const [id, k] of [['bowl-of-commanding-water-elementals', 'water'], ['brazier-of-commanding-fire-elementals', 'fire'], ['censer-of-controlling-air-elementals', 'air'], ['stone-of-controlling-earth-elementals', 'earth']]) {
  elemental(id, k);
  put(id, { when: 'carried' });
}

// ——— брошь, свеча, плащи, шары, куб (Б–К) ———
put('brooch-of-shielding', { mods: [{ k: 'immune.magic-missile' }] });
fix('candle-of-invocation', 'cast-gate', { use: undefined, pay: [{ item: 1 }], note: 'впервые зажигая свечу, вместо её света наложите ею «Врата»: свеча сгорает целиком' });
fix('candle-of-invocation', 'a1', { note: 'тусклый свет на 30 футов. Кто в нём и того же мировоззрения, что и свеча, бросает атаки, проверки и спасброски с преимуществом; жрец или друид этого мировоззрения накладывает в её свете подготовленные заклинания 1 круга без ячеек (на 1 круге). Горит 4 часа, можно погасить раньше' });
put('candle-of-invocation', { when: 'carried' });
fix('cloak-of-arachnida', 'cast-web', { note: 'паутина плаща занимает вдвое большую область: куб 40 футов' });
put('cloak-of-displacement', { drop: ['dis.attacked'], mods: [{ k: 'dis.attacked', if: '!act:cloak-of-displacement-l1 & !cond:incapacitated|restrained|grappled' }] });
fix('cloak-of-displacement', 'l1', { eff: { dur: '1 round', end: 'turn-start' }, note: 'вы получили урон: до начала вашего следующего хода плащ не помогает, атаки по вам без помехи. Когда вы недееспособны, опутаны или не можете двигаться, лист сам её убирает' });
fix('cloak-of-the-bat', 'cast-polymorph', { tgt: { self: 'only' }, set: { creature: 'bat' }, note: 'в тусклом свете или темноте: превращаетесь в летучую мышь. Интеллект, Мудрость и Харизма остаются вашими' });
add('cloak-of-the-bat', 'Лететь на плаще', 'free', 'в тусклом свете или темноте возьмитесь за края плаща обеими руками: полёт 40 футов, пока держитесь и пока темно. Отпустили или стало светло — нажмите «Закончить»', { eff: { dur: 'disp', mods: [{ k: 'speed.fly', v: 40 }] } });
put('cloak-of-the-manta-ray', { mods: [{ k: 'breathe.water' }] });
fix('crystal-ball', 'l1', { cost: '10 min' });
fix('crystal-ball-of-mind-reading', 'b1', { n: 'Наблюдение', cost: '10 min' });
fix('crystal-ball-of-true-seeing', 'l1', { cost: '10 min' });
fix('crystal-ball-of-telepathy', 'cast-suggestion', { note: 'пока наблюдаете шаром, говорите мыслями с существами в 30 футах от чувствительной точки; внушение — одному из них, без концентрации, кончится вместе с наблюдением' });
put('crystal-ball-of-telepathy', { when: 'held' });
/** Грани куба силы: барьер на минуту за заряды грани. Их же даёт трезубец «Волна» (выбором эффекта). @param {string} id */
const cubeFaces = (id) => {
  const face = (/** @type {number} */ n, /** @type {string} */ name, /** @type {string} */ what) => act(id, `Грань ${n}: ${name}`, 'action', `невидимый куб со стороной 15 футов вокруг вас, движется с вами, минуту. ${what} Новая грань заменяет прежнюю`, { pay: [{ charges: 1, n }], eff: { dur: '1 min', tags: ['force-cube'], cap: { tag: 'force-cube', n: 1 } } });
  return [
    face(1, 'газы', 'Не проходят газы, ветер и туман.'),
    face(2, 'предметы', 'Не проходит неживое; стены, полы и потолки — по вашему желанию.'),
    face(3, 'живое', 'Не проходит живая материя.'),
    face(4, 'заклинания', 'Не проходят эффекты заклинаний.'),
    face(5, 'всё', 'Не проходит ничего; стены, полы и потолки — по вашему желанию.'),
    act(id, 'Грань 6: убрать барьер', 'action', 'барьер исчезает, заряды не тратятся: закончите эффект грани в «Действует сейчас»'),
    act(id, 'Барьер теряет заряды', 'free', 'по барьеру попали заклинанием или задели его: «Распад» 1к12, «Рог взрыва» 1к10, «Создание прохода» 1к6, «Радужные брызги» 1к20, «Огненная стена» 1к4. Столько зарядов уходит, снимите их у куба', { roll: '1d4' }),
  ];
};
put('cube-of-force', { dropActs: ['cube-of-force-p1'], acts: cubeFaces('cube-of-force') });
fix('cubic-gate', 'p1', { spell: 'gate', note: 'нажмите грань один раз: врата на план этой грани' });
add('cubic-gate', 'Уход в иной мир', 'action', 'нажмите грань дважды: заклинание куба переносит на план этой грани', { spell: 'plane-shift', dc: 17, pay: [{ charges: 1 }] });
put('daerns-instant-fortress', { when: 'carried' });

// ——— кинжал, доспех, сфера, камни (К–К) ———
add('dagger-of-venom', 'Отравить клинок', 'action', 'густой чёрный яд покрывает клинок на минуту или до первого попадания этим кинжалом', {
  use: DAWN,
  eff: { dur: '1 min', acts: [{ id: 'dagger-of-venom-hit', n: 'Яд кинжала', cost: 'auto', when: 'my-hit', next: true, if: 'with:dagger-of-venom', save: { ab: 'con', dc: 15 }, dmg: [{ d: '2d10', t: 'poi' }], note: 'провал: урон и отравлен на минуту; успех — ничего' }] },
});
put('demon-armor', {
  mods: [{ k: 'lang.abyssal' }, { k: 'unarmed.die', v: 8 }, { k: 'unarmed.type.slash' }, { k: 'atk.unarmed', v: 1 }, { k: 'dmg.unarmed', v: 1 }, { k: 'atk.magic', if: 'atk:unarmed' }],
  curse: { mods: [{ k: 'dis.attack', if: 'target:demon' }, { k: 'dis.save', if: 'vs:demon' }] },
});
fix('driftglobe', 'cast-daylight', { cost: 'free', note: 'скажите командное слово в 60 футах от сферы' });
fix('driftglobe', 'cast-light', { cost: 'free', note: 'скажите командное слово в 60 футах от сферы' });
put('driftglobe', { when: 'carried', acts: [act('driftglobe', 'Поднять сферу', 'action', 'светящаяся сфера парит в 5 футах над землёй, пока вы или другой не схватите её. Уйдёте дальше 60 футов — летит за вами, оставаясь в 60 футах; не может — мягко опускается и гаснет')] });
thrower('dwarven-thrower', HAMMER);
fix('efreeti-bottle', 'cast-wish', { cost: 'free', note: 'только если при открытии выпало 91–100: ифрит исполняет три ваших желания, потом исчезает, и бутылка теряет силу' });
put('efreeti-bottle', { when: 'carried', acts: [act('efreeti-bottle', 'Открыть бутылку', 'action', 'из бутылки валит дым, и в 30 футах появляется ифрит', { use: DAWN, roll: '1d100', table: [
  [1, 10, 'ифрит нападает и бьётся 5 раундов, потом исчезает; бутылка теряет силу'],
  [11, 90, 'ифрит служит вам час и возвращается в бутылку. Снова открыть через сутки, служит ещё два раза; на четвёртый раз сбегает навсегда'],
  [91, 100, 'ифрит исполнит три ваших желания: кнопка «Исполнение желаний» рядом'],
] })] });
for (const [id, k, n] of [['blue-sapphire', 'air', 'воздуха'], ['emerald', 'water', 'воды'], ['red-corundum', 'fire', 'огня'], ['yellow-diamond', 'earth', 'земли']]) {
  fix(`elemental-gem-${id}`, 'use', { spell: 'conjure-elemental', set: { creature: `${k}-elemental` }, note: `камень разбит, его магия кончилась; элементаль ${n} приходит, как от «Призыва элементаля»` });
}
put('elven-chain', { mods: [{ k: 'prof.worn' }] });
put('eye-of-vecna', {
  mods: [
    { k: 'sense.truesight', v: 120 },
    { k: 'imm.poi', if: 'gear:hand-of-vecna' }, { k: 'cimm.poisoned', if: 'gear:hand-of-vecna' }, { k: 'immune.disease', if: 'gear:hand-of-vecna' }, { k: 'immune.surprised', if: 'gear:hand-of-vecna' },
  ],
  act: { 'eye-of-vecna-cast-clairvoyance': { cost: 'action' } },
  acts: [
    act('eye-of-vecna', 'Видеть насквозь', 'action', 'видите сквозь твёрдое на 30 футов, как с Кольцом рентгеновского зрения, но без истощения; закончить можно бонусным действием', { eff: { dur: 'disp' } }),
    act('eye-of-vecna', 'Цена заклинания Глаза', 'free', 'после каждого заклинания из Глаза: 5% (выпало 1–5), что прежний хозяин вырвет вашу душу и займёт тело; тогда вы становитесь персонажем мастера', { roll: '1d100', table: [[1, 5, 'душа вырвана, тело занято'], [6, 100, 'обошлось']] }),
    act('eye-of-vecna', 'Глаз и Рука: заживление', 'free', 'начало вашего хода, и у вас есть хотя бы 1 хит', { when: 'turn-start', if: 'gear:hand-of-vecna', heal: '1d10', tgt: { self: 'only' } }),
    act('eye-of-vecna', 'Глаз и Рука: кости в кисель', 'action', 'касание существа со скелетом: рукопашная атака, бонус какой у вас лучше, от оружия или от заклинаний. Попали: спасбросок Телосложения Сл 18 или хиты цели падают до 0', { if: 'gear:hand-of-vecna', atk: 'melee-spell', hit: 'max(spell.atk, pb + max(mod.str, mod.dex))', reach: 5, save: { ab: 'con', dc: 18 } }),
    act('eye-of-vecna', 'Глаз и Рука: Исполнение желаний', 'action', 'снова не раньше чем через 30 дней', { if: 'gear:hand-of-vecna', spell: 'wish' }),
  ],
});

// ——— статуэтки чудесной силы ———
figurine('bronze-griffon', 'griffon', '6 h', 'грифоном на срок до 6 часов', 'не раньше чем через 5 дней');
fix('figurine-of-wondrous-power-ebony-fly', 'b1', { eff: { dur: '12 h' }, note: 'скажите слово и бросьте статуэтку в точку на земле в 60 футах: она становится гигантской мухой на срок до 12 часов, на ней можно ехать. Её числа ведёт мастер. Слушается ваших слов; без приказов только защищается. Нет места — не превращается. Вернуть раньше: действием сказать слово, касаясь; при 0 хитов возвращается сама. Снова не раньше чем через 2 дня' });
figurine('golden-lions', 'lion', '1 h', 'львом на срок до часа', 'не раньше чем через 7 дней', 'Статуэток две, можно одну или обе разом. ');
fix('figurine-of-wondrous-power-golden-lions', 'b1', { ...(DMG['figurine-of-wondrous-power-golden-lions'].act || {})['figurine-of-wondrous-power-golden-lions-b1'], n: 'Бросить одного льва', summon: { creature: 'lion', turn: 'own-init', keep: true } });
add('figurine-of-wondrous-power-golden-lions', 'Бросить обоих львов', 'action', 'обе статуэтки разом: два льва на срок до часа. Правила те же, что у одного', { summon: { creature: 'lion', n: 2, turn: 'own-init' }, eff: { dur: '1 h' } });
figurine('marble-elephant', 'elephant', '24 h', 'слоном на срок до суток', 'не раньше чем через 7 дней');
fix('figurine-of-wondrous-power-obsidian-steed', 'b1', { eff: { dur: '24 h' } });
figurine('onyx-dog', 'mastiff', '6 h', 'мастифом на срок до 6 часов', 'не раньше чем через 7 дней', 'Его Интеллект 8, говорит на Общем, тёмное зрение 60 футов, и в этих пределах видит невидимое. ');
figurine('serpentine-owl', 'giant-owl', '8 h', 'гигантской совой на срок до 8 часов', 'не раньше чем через 2 дня', 'Сова говорит с вами мыслями на любом расстоянии, пока вы на одном плане. ');
figurine('silver-raven', 'raven', '12 h', 'вороном на срок до 12 часов', 'не раньше чем через 2 дня', 'Пока он ворон, можно наложить на него «Посыльное животное» кнопкой рядом. ');
add('figurine-of-wondrous-power-silver-raven', 'Послать ворона', 'action', 'пока статуэтка в облике ворона: накладываете на неё «Посыльное животное» сколько угодно раз', { spell: 'animal-messenger', if: 'act:figurine-of-wondrous-power-silver-raven-b1' });
put('figurine-of-wondrous-power-ivory-goats', { when: 'carried', acts: [
  act('figurine-of-wondrous-power-ivory-goats', 'Козёл странствий', 'action', 'становится Большим козлом с числами ездовой лошади. Каждый начатый час — ещё заряд, снимите его у статуэтки; заряды кончились — козёл снова статуэтка, и через 7 дней все 24 заряда возвращаются', { pay: [{ charges: 1 }], summon: { creature: 'riding-horse', turn: 'own-init' }, eff: { dur: '1 h' } }),
  act('figurine-of-wondrous-power-ivory-goats', 'Козёл трудов', 'action', 'становится гигантским козлом на срок до 3 часов. Снова не раньше чем через 30 дней', { summon: { creature: 'giant-goat', turn: 'own-init' }, eff: { dur: '3 h' } }),
  act('figurine-of-wondrous-power-ivory-goats', 'Козёл ужаса', 'action', 'становится гигантским козлом на срок до 3 часов; сам не атакует, но пугает, а его рога снимаются и служат оружием. Снова не раньше чем через 15 дней', {
    summon: { creature: 'giant-goat', turn: 'own-init' },
    eff: { dur: '3 h', acts: [
      { id: 'ivory-goat-terror', n: 'Аура ужаса', cost: 'free', area: { shape: 'emanation', size: 30 }, save: { ab: 'wis', dc: 15 }, note: 'враждебное существо начало ход в 30 футах от козла: провал — испугано на минуту или пока козёл не станет статуэткой; спасбросок повторяет в конце своего хода, успех — сутки не страшно' },
      { id: 'ivory-goat-lance', n: 'Рог-копьё', cost: 'action', atk: 'melee-weapon', hit: 'pb + mod.str + 1', reach: 10, dmg: [{ d: '1d12 + mod.str + 1', t: 'pierce' }], note: 'рыцарское копьё +1, если владеете им; снять рог — действие. Вблизи, в 5 футах, с помехой' },
      { id: 'ivory-goat-sword', n: 'Рог-меч', cost: 'action', atk: 'melee-weapon', hit: 'pb + mod.str + 2', reach: 5, dmg: [{ d: '1d8 + mod.str + 2', t: 'slash' }], note: 'длинный меч +2, если владеете им; снять рог — действие. Двумя руками кость 1к10' },
    ] },
  }),
] });

// ——— камни, кожаный доспех, Молот грома ———
add('gem-of-brightness', 'Светить', 'action', 'яркий свет на 30 футов и тусклый ещё 30, заряд не тратится; погасить — бонусным действием, гаснет и от луча или вспышки', { eff: { dur: 'disp' } });
fix('gem-of-seeing', 'p1', { eff: { dur: '10 min', mods: [{ k: 'sense.truesight', v: 120 }] } });
add('glamoured-studded-leather', 'Сменить вид доспеха', 'bonus', 'доспех выглядит обычной одеждой или любым другим доспехом, цвет и украшения на ваш вкус; числа и вес прежние. Вид держится, пока не смените или не снимете');
{
  const id = 'hammer-of-thunderbolts';
  const both = `gear:${GIANT_BELTS} & gear:gauntlets-of-ogre-power`;
  put(id, {
    magic: { attune: true, free: ['atk.weapon', 'dmg.weapon'] },
    mods: [{ k: 'ab.str.top', v: 4, if: both }],
    acts: [act(id, 'Погибель великанов', 'free', 'выпало 20 на атаке этим молотом по великану: спасбросок Телосложения Сл 17 или он умирает', { when: 'crit', if: `with:${id} & target:giant & ${both}`, save: { ab: 'con', dc: 17 } })],
  });
  fix(id, 'p1', {
    cost: 'action', if: both, atk: 'ranged-weapon', hit: 'pb + mod.str + 1', range: 20, dmg: [{ d: '2d6 + mod.str + 1', t: 'blunt' }],
    note: 'дальнобойная атака молотом, 20/60 футов. Попали: гром слышен на 300 футов, цель и все в 30 футах от неё спасаются или ошеломлены до конца вашего следующего хода',
  });
}

// ——— рука, шлемы, рога (Р–Ш) ———
{
  const id = 'hand-of-vecna';
  const price = 'после каждого заклинания Рука накладывает на вас «Внушение» (Сл 18): требует злого поступка, какого — решает мастер или вы';
  for (const s of ['sleep', 'slow', 'teleport', 'finger-of-death']) fix(id, `cast-${s}`, { note: price });
  add(id, 'Холод Руки', 'free', 'удар сделан Рукой или оружием, которое держит она: рукопашная атака заклинанием или оружием наносит ещё 2к8 холодом', { when: 'my-hit', if: 'atk:melee', dmg: [{ d: '2d8', t: 'cold' }] });
}
{
  const id = 'helm-of-brilliance';
  for (const [s, gem, n] of [['prismatic-spray', 'бриллиант', '1к10'], ['wall-of-fire', 'рубин', '2к10'], ['fireball', 'огненный опал', '3к10'], ['daylight', 'опал', '4к10']]) {
    fix(id, `cast-${s}`, { note: `сгорает ${gem}. Сколько таких камней в вашем шлеме, сказал мастер (${n}); в листе стоит наибольшее число` });
  }
  put(id, { acts: [
    act(id, 'Пылающее оружие', 'action', 'пока в шлеме есть огненный опал: оружие в руке горит, яркий свет 10 футов и тусклый ещё 10. Попадания им наносят ещё 1к6 огнём. Погасить — бонусным действием; гаснет, если уронить или убрать', { eff: { dur: 'disp', weapon: {}, mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire' }] } }),
    act(id, 'Свет бриллиантов', 'free', 'пока в шлеме есть бриллиант: нежить, которая начинает ход в 30 футах от вас, получает урон', { when: 'start-turn-near', dmg: [{ d: '1d6', t: 'rad' }] }),
    act(id, 'Шлем раскалился', 'free', 'вы провалили спасбросок от заклинания и получили урон огнём: к20, на 1 шлем взрывается лучами. Все в 60 футах, кроме вас, спасаются или получают излучением столько, сколько камней осталось в шлеме; шлем и камни уничтожены', { when: 'damage', roll: '1d20', save: { ab: 'dex', dc: 17 } }),
  ] });
}
add('helm-of-telepathy', 'Мысленное послание', 'bonus', 'существу, на котором вы сосредоточены «Обнаружением мыслей»; ответить оно может своим бонусным действием', { if: 'act:detect-thoughts' });
fix('helm-of-telepathy', 'cast-suggestion', { note: 'только на существо, на котором вы сосредоточены «Обнаружением мыслей» шлема' });
add('horn-of-blasting', 'Не взорвался ли рог', 'free', 'после каждого применения', { roll: '1d100', table: [[1, 20, 'рог взорвался и уничтожен: вам 10к6 огнём, бросьте кнопкой рядом'], [21, 100, 'рог цел']] });
add('horn-of-blasting', 'Рог взорвался', 'free', 'урон получаете вы, рог уничтожен', { tgt: { self: 'only' }, pay: [{ item: 1 }], hurts: { d: '10d6', t: 'fire' } });
for (const m of ['brass', 'bronze', 'iron', 'silver']) put(`horn-of-valhalla-${m}`, { when: 'held' });

// ——— инструменты бардов: одно правило на семь ———
{
  const CHARM = 'animal-friendship|charm-person|charm-monster|crown-of-madness|hypnotic-pattern|dominate-beast|dominate-person|dominate-monster|geas|modify-memory|fast-friends|incite-greed|enemies-abound';
  for (const k of ['anstruth-harp', 'canaith-mandolin', 'cli-lyre', 'doss-lute', 'fochlucan-bandore', 'mac-fuirmidh-cittern', 'ollamh-harp']) {
    const id = `instrument-of-the-bards-${k}`;
    add(id, 'Чарующая мелодия', 'free', 'вы играете, накладывая заклинание, которое очаровывает: цели спасаются с помехой. Только если у заклинания есть соматический или материальный компонент', { when: 'cast', if: `spell:${CHARM}`, alter: [{ k: 'save.dis', v: 1 }] });
  }
  // «действием сыграть и наложить»: время действия, а не заклинания
  for (const k of ['anstruth-harp', 'ollamh-harp']) fix(`instrument-of-the-bards-${k}`, 'cast-control-weather', { cost: 'action' });
  fix('instrument-of-the-bards-fochlucan-bandore', 'cast-shillelagh', { cost: 'action' });
  fix('instrument-of-the-bards-canaith-mandolin', 'cast-protection-from-energy', { set: { way: 'elec' }, note: 'только от электричества' });
  fix('instrument-of-the-bards-doss-lute', 'cast-protection-from-energy', { set: { way: 'fire' }, note: 'только от огня' });
}

// ——— камни Йоун: поглощение и запас ———
for (const [id, max, lvl] of /** @type {[string, number, number][]} */ ([['ioun-stone-absorption', 20, 4], ['ioun-stone-greater-absorption', 50, 8]])) {
  put(id, { magic: { charges: { max } } });
  fix(id, 'b1', { pay: [{ charges: 'n', min: 1, max: lvl }], note: `камень на орбите: заклинание до ${lvl} круга от видимого существа, нацеленное только на вас, отменено. Зарядов уходит столько, какого круга заклинание (заговор не считается); выше остатка камень не отменит. Кончились все ${max} — камень сгорел` });
}
fix('ioun-stone-reserve', 'b1', { n: 'Заклинание из камня', store: { max: 3, time: true }, note: 'накладываете заклинание, запасённое в камне (1–3 круг): круг ячейки, Сл и атака того, кто его вложил (лист считает своими). Всего в камне до 3 кругов. Вложить: любое существо касается камня, накладывая заклинание 1–3 круга' });

// ——— фляга, копьё молнии, булавы, медальон, мази (Ф–М) ———
put('iron-flask', { when: 'carried', acts: [act('iron-flask', 'Выпустить пленника', 'action', 'вынимаете пробку: существо появляется, час дружелюбно и слушается вас; без приказов или на смертельный приказ только защищается. Потом ведёт себя по своему нраву')] });
fix('javelin-of-lightning', 'l1', {
  cost: 'free',
  eff: { dur: '1 round', end: 'turn-end', acts: [{ id: 'javelin-of-lightning-hit', n: 'Молния копья', cost: 'auto', when: 'my-hit', next: true, if: 'with:javelin-of-lightning', dmg: [{ d: '4d6', t: 'elec' }] }] },
  note: 'метая копьё, скажите слово: линия молнии шириной 5 футов до цели в 120 футах, все в ней, кроме вас и цели, спасаются. Потом бросьте само копьё обычной атакой: попали — урон копья и ещё 4к6 электричеством, лист добавит',
});
fix('keoghtoms-ointment', 'use', { tgt: { n: 1, self: true }, range: 'touch' });
put('mace-of-smiting', {
  mods: [{ k: 'atk.weapon', v: 2, if: 'with:mace-of-smiting & target:construct' }, { k: 'dmg.weapon', v: 2, if: 'with:mace-of-smiting & target:construct' }],
  acts: [
    act('mace-of-smiting', 'Кара', 'free', 'выпало 20 на атаке этой булавой', { when: 'crit', if: 'with:mace-of-smiting', dmg: [{ d: '7', t: 'blunt', apart: true }] }),
    act('mace-of-smiting', 'Кара конструкта', 'free', 'выпало 20 по конструкту: вместо семи — 14 дробящего; осталось 25 хитов или меньше — он уничтожен', { when: 'crit', if: 'with:mace-of-smiting & target:construct', dmg: [{ d: '14', t: 'blunt', apart: true }] }),
  ],
});
fix('medallion-of-thoughts', 'cast-detect-thoughts', { use: undefined, pay: [{ charges: 1 }] });
add('manual-of-clay-golems', 'Прочесть, не умея', 'special', 'читать может только заклинатель с двумя ячейками 5 круга или выше; любой другой получает этот урон', { dmg: [{ d: '6d6', t: 'psy' }] });
for (const g of ['flesh', 'iron', 'stone']) add(`manual-of-${g}-golems`, 'Прочесть, не умея', 'special', 'читать может только заклинатель с двумя ячейками 5 круга или выше; любой другой получает этот урон', { dmg: [{ d: '6d6', t: 'psy' }] });

// ——— Лунный клинок: руны, которые назвал мастер ———
{
  const id = 'moonblade';
  const only = 'если такая руна на вашем клинке есть: какие есть, говорит мастер';
  const rune = (/** @type {string} */ n, /** @type {string} */ what, /** @type {any[]} */ mods) => act(id, `Руна: ${n}`, 'special', `${what}; ${only}. Включите один раз`, { eff: { dur: 'disp', mods } });
  const self = `with:${id}`;
  put(id, { acts: [
    rune('ещё +1', 'бонус клинка +2', [{ k: 'atk.weapon', v: 1, if: self }, { k: 'dmg.weapon', v: 1, if: self }]),
    rune('и ещё +1', 'бонус клинка +3, вместе с прошлой руной', [{ k: 'atk.weapon', v: 1, if: self }, { k: 'dmg.weapon', v: 1, if: self }]),
    rune('фехтовальное', 'можно бить Ловкостью', [{ k: 'weapon.finesse.longsword' }]),
    rune('крит с 19', 'критическое попадание на 19 и 20', [{ k: 'crit.range', v: 19, if: self }]),
    rune('острая', 'каждое попадание ещё 1к6 рубящего', [{ k: 'dmg.dice.weapon', v: '1d6', t: 'slash', if: self }]),
    act(id, 'Руна: гроза врага', 'free', `попали по существу того вида, который назван на клинке: ещё 1к6 вида урона, что назван там же; ${only}`, { when: 'my-hit', if: self, dmg: [{ d: '1d6', t: ['acid', 'cold', 'fire', 'elec', 'snd'] }] }),
    act(id, 'Руна: вспышка', 'bonus', `каждое существо в 30 футах, которое вас видит, спасается или ослеплено на минуту (спасбросок снова в конце его хода); ${only}`, { use: { n: 1, on: 'short' }, save: { ab: 'con', dc: 15 } }),
    act(id, 'Руна: тень эльфа', 'action', `в 120 футах появляется тень эльфа, если её ещё нет: нейтральная, ходит и бьёт по вашему слову, её числа ведёт мастер. Отпустить — действием; ${only}`),
  ] });
}

// ——— ожерелья ———
put('necklace-of-fireballs', { magic: { charges: { max: 9 } } });
fix('necklace-of-fireballs', 'cast-fireball', { use: undefined, pay: [{ charges: 'n', min: 1, max: 7 }], slot: '2 + n', note: 'сколько бусин бросить сразу: одна — «Огненный шар» 3 круга, каждая лишняя повышает круг на 1. Бросок до 60 футов. На ожерелье 1к6 + 3 бусины, сколько у вас, сказал мастер; в листе стоит наибольшее число, новых не появится' });
fix('necklace-of-prayer-beads', 'l7', { spell: 'wind-walk' });

// ——— масла, Око дракона, свирели, зелья (М–З) ———
fix('oil-of-etherealness', 'use', { eff: undefined, spell: 'etherealness', spellDur: '1 h', note: 'натёртый (вы или другое существо Среднего размера и меньше; за размер больше — ещё один флакон) час в «Эфирности»' });
fix('plate-armor-of-etherealness', 'cast-etherealness', { spellDur: '10 min', note: '10 минут; раньше — снять доспех или ещё раз сказать слово действием' });
fix('oil-of-sharpness', 'use', { eff: { dur: '1 h', weapon: {}, mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }, { k: 'atk.magic' }] }, note: 'рубящее или колющее оружие в руке: час волшебное, +3 к броскам атаки и урону. Вместо него можно смазать до 5 таких боеприпасов' });
fix('oil-of-slipperiness', 'use', { eff: { dur: '8 h', mods: [{ k: 'immune.magic-slow' }, { k: 'cimm.paralyzed', if: 'vs:magic' }, { k: 'cimm.restrained', if: 'vs:magic' }] }, note: 'натёртое существо Среднего размера и меньше (за размер больше — ещё флакон) 8 часов под «Свободой перемещения»: труднопроходимая местность не мешает, магия не замедляет и не держит, 5 футов движения — выбраться из захвата или оков' });
add('oil-of-slipperiness', 'Вылить на землю', 'action', 'квадрат 10 на 10 футов на 8 часов как под заклинанием «Скольжение»', { pay: [{ item: 1 }], spell: 'grease', spellDur: '8 h' });
fix('orb-of-dragonkind', 'cast-scrying', { cost: 'action' });
put('orb-of-dragonkind', { when: 'carried', acts: [
  act('orb-of-dragonkind', 'Подчинить Око', 'action', 'проверка Харизмы Сл 15. Успех: вы управляете Оком, пока настроены, и заклинания ниже ваши. Провал: Око очаровало вас, пока вы настроены; снять настройку сами вы не можете, и оно внушает вам свои злые цели («Внушение», Сл 18)', { check: { skill: 'cha', dc: 15 } }),
  act('orb-of-dragonkind', 'Зов драконов', 'action', 'если вы управляете Оком: злые драконы в 40 милях чувствуют, что должны прийти, и могут за это невзлюбить. Снова не раньше чем через час'),
] });
fix('philter-of-love', 'use', { eff: { dur: '1 h', cond: ['charmed'] }, note: 'первое существо, которое вы увидите в течение 10 минут, очарует вас на час; подходящее по вкусам вы считаете настоящей любовью. Никого не увидели — закончите эффект' });
fix('pipes-of-the-sewers', 'p1', { pay: [{ charges: 'n', min: 1, max: 3 }], note: 'играя действием: за каждый заряд идёт один рой крыс, если в полумиле хватает крыс (решает мастер). Сами по себе рои вам не подчиняются' });
add('pipes-of-the-sewers', 'Увлечь рой', 'free', 'рой крыс подошёл на 30 футов, пока вы играете: ваша Харизма против его Мудрости. Больше у вас — рой дружелюбен и слушается, пока вы каждый раунд действием играете. Нет — сутки не поддаётся', { check: { skill: 'cha' } });
fix('potion-of-animal-friendship', 'use', { eff: { dur: '1 h', acts: [{ id: 'potion-of-animal-friendship-cast', cost: 'action', spell: 'animal-friendship', dc: 13, note: 'пока действует зелье, сколько угодно раз, без ячейки и компонентов' }] } });
fix('potion-of-clairvoyance', 'use', { eff: undefined, spell: 'clairvoyance', note: 'действует «Подсматривание»: невидимый орган чувств в месте, которое вы знаете' });
fix('potion-of-diminution', 'use', { note: 'вы уменьшились вдвое: −1к4 к урону своим оружием, но не меньше 1; без концентрации, длится 1к4 часа', eff: { rolled: '1d4 h', mods: [{ k: 'size', v: -1 }, { k: 'dis.check-str' }, { k: 'dis.save-str' }] } });
fix('potion-of-fire-breath', 'use', { eff: { dur: '1 h', acts: [{ id: 'potion-of-fire-breath-breathe', n: 'Дохнуть огнём', cost: 'bonus', range: 30, use: { n: 3, on: 'never' }, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '4d6', t: 'fire' }], note: 'три раза за одно зелье' }] } });

// ——— зелья (П–Я) ———
fix('potion-of-growth', 'use', { eff: { rolled: '1d4 h', mods: [{ k: 'size', v: 1 }, { k: 'dmg.dice.weapon', v: '1d4' }, { k: 'adv.check-str' }, { k: 'adv.save-str' }] } });
fix('potion-of-mind-reading', 'use', { eff: undefined, spell: 'detect-thoughts', dc: 13, note: 'действует «Обнаружение мыслей», Сл 13: до минуты, пока держите концентрацию' });
fix('potion-of-speed', 'use', { note: 'минуту действует «Ускорение» без концентрации: в каждый ход лишнее действие — одна атака оружием, Рывок, Отход, Засада или Использование предмета. Кончилось — до конца следующего хода вы не двигаетесь и не действуете' });
fix('potion-of-vitality', 'use', { eff: { dur: '24 h', mods: [{ k: 'hd.max' }] }, note: 'снимает истощение, яд и болезнь; сутки каждая потраченная кость хитов лечит по максимуму, лист считает сам' });
fix('potion-of-poison', 'use', {
  eff: { dur: 'disp', acts: [
    { id: 'potion-of-poison-t3', n: 'Яд: 3к6 в начале хода', cost: 'free', roll: '3d6', note: 'столько урона ядом вы получаете. В конце хода спасбросок Телосложения Сл 13, успех — дальше на 1к6 меньше' },
    { id: 'potion-of-poison-t2', n: 'Яд: 2к6 в начале хода', cost: 'free', roll: '2d6', note: 'после первого успешного спасброска' },
    { id: 'potion-of-poison-t1', n: 'Яд: 1к6 в начале хода', cost: 'free', roll: '1d6', note: 'после второго успешного спасброска; третий успех — яд кончился, закончите эффект' },
  ] },
  note: 'выглядит как целебное зелье. Провал спасброска: отравлены, кнопки урона по ходам появятся рядом; в конце каждого хода повторяйте спасбросок, успех снимает 1к6. Спаслись сразу — закончите эффект',
});

// ——— волшебные перья ———
fix('quaals-feather-token-whip', 'use', {
  eff: { dur: '1 h', acts: [{ id: 'quaals-feather-token-whip-hit', n: 'Удар кнута', cost: 'bonus', atk: 'melee-spell', hit: 9, dmg: [{ d: '1d6 + 5', t: 'force' }], note: 'кнут летит до 20 футов и бьёт существо в 10 футах от себя' }] },
  note: 'парящий кнут в точке до 10 футов от вас, на час. Бонусным действием он бьёт: кнопка «Удар кнута». Исчезает, если вы отпустите его действием, потеряете дееспособность или умрёте',
});

// ——— кольца командования элементалями: Сл 17, язык плана, свойства после победы над элементалем ———
/** @param {string} kind @param {string} who кого убить @param {string} lang @param {any[]} always @param {string} what что открылось @param {any[]} mods @param {string[]} spells */
const command = (kind, who, lang, always, what, mods, spells) => {
  const id = `ring-of-${kind}-elemental-command`;
  put(id, { mods: [{ k: `lang.${lang}` }, ...always] });
  const own = act(id, `Победа над ${who}`, 'special', `вы помогли убить такого элементаля, пока были настроены на кольцо: ${what}, и открываются остальные заклинания кольца. Включите один раз`, { eff: { dur: 'disp', mods } });
  put(id, { acts: [own] });
  fix(id, 'cast-dominate-monster', { dc: 17, note: `только на элементаля: им и повелевает кольцо` });
  for (const s of spells) fix(id, `cast-${s}`, { dc: 17, if: `act:${own.id}` });
};
command('air', 'воздушным элементалем', 'auran', [{ k: 'immune.falling' }], 'сопротивление электричеству, полёт со скоростью ходьбы и парение', [{ k: 'res.elec' }, { k: 'speed.fly', v: 'speed.walk' }], ['wind-wall', 'gust-of-wind', 'chain-lightning']);
command('earth', 'земляным элементалем', 'terran', [], 'сопротивление кислоте и движение сквозь землю и камень как по труднопроходимой местности', [{ k: 'res.acid' }], ['stone-shape', 'stoneskin', 'wall-of-stone']);
command('fire', 'огненным элементалем', 'ignan', [], 'иммунитет к огню', [{ k: 'imm.fire' }], ['burning-hands', 'fireball', 'wall-of-fire']);
command('water', 'водяным элементалем', 'aquan', [], 'дыхание под водой и плавание со скоростью ходьбы', [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }], ['create-or-destroy-water', 'ice-storm', 'control-water', 'wall-of-ice']);

// ——— остальные кольца ———
put('ring-of-animal-influence', { when: 'worn' });
fix('ring-of-animal-influence', 'cast-fear', { note: 'только на зверей с Интеллектом 3 и ниже' });
put('ring-of-free-action', { mods: [{ k: 'cimm.paralyzed', if: 'vs:magic' }, { k: 'cimm.restrained', if: 'vs:magic' }] });
fix('ring-of-invisibility', 'b1', { eff: { dur: 'disp', cond: ['invisible'], end: ['attack', 'cast'] } });
fix('ring-of-invisibility', 'b2', { note: 'вы снова видимы: закончите невидимость в «Действует сейчас»' });
put('ring-of-jumping', { when: 'worn' });
fix('ring-of-jumping', 'cast-jump', { cost: 'bonus', note: 'только на себя, сколько угодно раз' });
put('ring-of-telekinesis', { when: 'worn' });
fix('ring-of-telekinesis', 'cast-telekinesis', { note: 'только на предметы, которые никто не носит и не держит; сколько угодно раз' });
fix('ring-of-shooting-stars', 'cast-faerie-fire', { dc: undefined });
fix('ring-of-shooting-stars', 'p1', {
  eff: { dur: '1 min', conc: true, acts: [['1', '4d12'], ['2', '5d4'], ['3', '2d6'], ['4', '2d4']].map(([n, d]) => ({
    id: `ring-of-shooting-stars-ball${n}`, n: `Сфера бьёт: создано ${n}`, cost: 'free', save: { ab: 'dex', dc: 15 }, dmg: [{ d, t: 'elec' }], note: 'существо, кроме вас, подошло к сфере на 5 футов: сфера исчезает',
  })) },
  note: 'от одной до четырёх сфер в 120 футах, пока держите концентрацию (до минуты); бонусным действием сдвинуть каждую до 30 футов. Чем их больше, тем слабее: удар выбирайте по числу созданных',
});
fix('ring-of-shooting-stars', 'p2', { pay: [{ charges: 'n', min: 1, max: 3 }], note: 'за каждый заряд пылинка света в точку в 60 футах: каждое существо в кубе 15 футов от неё — спасбросок Ловкости Сл 15, 5к4 огнём, успех — половина. Урон каждой пылинки бросайте отдельно' });
fix('ring-of-the-ram', 'p1', { pay: [{ charges: 'n', min: 1, max: 3 }], dmg: [{ d: '(2 * n)d10', t: 'force' }], note: 'существо в 60 футах: за каждый заряд 2к10 силовым полем и толчок на 5 футов от вас' });
add('ring-of-the-ram', 'Сломать предмет', 'action', 'предмет в 60 футах, который никто не носит: кольцо само делает проверку Силы, +5 за каждый заряд. Сложность называет мастер', { pay: [{ charges: 'n', min: 1, max: 3 }], roll: '1d20 + 5 * n' });
put('ring-of-three-wishes', { magic: { charges: { max: 3 } } });
fix('ring-of-three-wishes', 'b1', { n: undefined, spell: 'wish', use: undefined, pay: [{ charges: 1 }], note: 'потрачен последний заряд — кольцо становится обычным' });

// ——— мантии ———
fix('robe-of-scintillating-colors', 'p1', { eff: { dur: 'next-turn-end', mods: [{ k: 'dis.attacked' }] }, cond: [{ id: 'stunned', dur: 'next-turn-end' }] });
add('robe-of-stars', 'Уйти в Астрал', 'action', 'вы со всем, что на вас и при вас, уходите на Астральный план; действием возвращаетесь на прежнее место или в ближайшее свободное');

// ——— жезлы и верёвки ———
put('rod-of-absorption', { magic: { charges: { max: 50, start: 0 } }, acts: [
  act('rod-of-absorption', 'Ячейка из жезла', 'free', 'накопленные круги становятся вашей ячейкой того же круга: не выше 5 и не выше ваших ячеек. Накладывайте ею подготовленные или известные заклинания', { pay: [{ charges: 'n', min: 1, max: 5 }], hook: 'charge-slot' }),
] });
fix('rod-of-absorption', 'b1', { pay: [{ charges: 'n', min: 1, max: 9, gain: true }], note: 'заклинание целится только в вас и без области: оно отменено, а его круги копятся в жезле. За всё время жезл поглощает 50 кругов, потом больше не может. В найденном жезле уже 1к10 кругов: добавьте их у зарядов' });
fix('rod-of-lordly-might', 'b1', {
  eff: { dur: 'disp', tags: ['rod-button'], cap: { tag: 'rod-button', n: 1 }, ask: 'какая кнопка?', pick: [
    { id: 'flame', n: '1: Язык пламени', mods: [{ k: 'dmg.dice.weapon', v: '2d6', t: 'fire', if: 'with:rod-of-lordly-might' }, { k: 'atk.weapon', v: -3, if: 'with:rod-of-lordly-might' }, { k: 'dmg.weapon', v: -3, if: 'with:rod-of-lordly-might' }, { k: 'weapon.die', v: 8, if: 'with:rod-of-lordly-might' }], note: 'пылающий меч: ещё 2к6 огнём, без +3' },
    { id: 'axe', n: '2: боевой топор +3', mods: [{ k: 'weapon.die', v: 8, if: 'with:rod-of-lordly-might' }], note: 'рубящий урон 1к8, двумя руками 1к10' },
    { id: 'spear', n: '3: копьё +3', note: 'колющий урон 1к6, двумя руками 1к8; можно метать на 20/60' },
    { id: 'pole', n: '4: шест-лестница', note: 'до 50 футов, держит 4000 фунтов' },
    { id: 'ram', n: '5: таран', mods: [{ k: 'check.str', v: 10, if: 'vs:barrier' }], note: '+10 к проверкам Силы, чтобы ломать двери и преграды' },
  ] },
  note: 'нажмите кнопку жезла: держится, пока не нажмёте другую или эту же снова. Шестая — обычный вид: показывает магнитный север и вашу глубину или высоту над землёй',
});
put('rod-of-resurrection', { magic: { charges: { max: 5, on: 'dawn', back: '1', last: [{ on: [1, 1], gone: true }] } } });
fix('rod-of-resurrection', 'cast-resurrection', { cost: 'action' });
add('rope-of-entanglement', 'Отпустить', 'bonus', 'скажите второе слово: опутанное существо свободно');
put('scarab-of-protection', { when: 'carried' });
add('scimitar-of-speed', 'Быстрый удар', 'bonus', 'каждый ход одна атака этим скимитаром бонусным действием', { grant: { n: 1, only: 'with:scimitar-of-speed' } });
for (const [id, who] of /** @type {[string, string][]} */ ([['aberrations', 'аберрации'], ['beasts', 'звери'], ['celestials', 'небожители'], ['elementals', 'элементали'], ['fey', 'феи'], ['fiends', 'исчадия'], ['plants', 'растения'], ['undead', 'существа-нежить']])) {
  fix(`scroll-of-protection-from-${id}`, 'use', { note: `невидимый барьер вокруг вас: цилиндр радиусом 5 и высотой 10 футов, ходит с вами. ${who[0].toUpperCase()}${who.slice(1)} не могут войти в него и действовать на то, что внутри. Сдвинулись так, что такое существо оказалось внутри, — барьер исчез. Существо может действием пройти проверку Харизмы Сл 15 и перестать его замечать` });
}
put('shield-of-missile-attraction', { when: 'worn', mods: [{ k: 'res.all', if: 'vs:ranged' }] });
put('sovereign-glue', { when: 'carried', magic: { charges: { max: 7, last: [{ on: [1, 20], gone: true }] } }, acts: [act('sovereign-glue', 'Склеить', 'action', 'унция клея на квадратный фут; схватывается за минуту и держит навсегда: снимают только Универсальный растворитель, Масло эфирности или «Исполнение желаний». В найденной ёмкости 1к6 + 1 унций: лишние спишите у зарядов', { pay: [{ charges: 1 }] })] });

// ——— посохи ———
for (const id of ['staff-of-power', 'staff-of-the-magi']) put(id, { acts: retribution(act, id) });
fix('staff-of-the-magi', 'cast-conjure-elemental', { cost: 'action' });
fix('staff-of-the-magi', 'r1', { pay: [{ charges: 'n', min: 1, max: 9, gain: true }], note: 'другое существо накладывает заклинание только на вас: оно не действует, а посох получает столько зарядов, какой у него круг. Стало бы больше 50 — посох взрывается, как при ответном ударе' });
fix('staff-of-the-woodlands', 'cast-awaken', { cost: 'action' });
fix('staff-of-swarming-insects', 'p1', { eff: { dur: '10 min' } });
put('staff-of-the-adder', { when: 'held', acts: [act('staff-of-the-adder', 'Оживить змею', 'bonus', 'навершие посоха минуту живая голова ядовитой змеи: КД 15, 20 хитов, на нуле посох уничтожен. Слово ещё раз бонусным действием — снова обычный посох, хиты целы', {
  eff: { dur: '1 min', acts: [
    { id: 'staff-of-the-adder-bite', n: 'Укус змеи', cost: 'action', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6', t: 'pierce' }], note: 'досягаемость 5 футов; попали — следом яд' },
    { id: 'staff-of-the-adder-venom', n: 'Яд змеи', cost: 'free', save: { ab: 'con', dc: 15 }, dmg: [{ d: '3d6', t: 'poi' }], note: 'змея попала укусом' },
  ] },
})] });
put('staff-of-the-python', { when: 'held', acts: [
  act('staff-of-the-python', 'Бросить посох', 'action', 'скажите слово и бросьте посох в 10 футах: он становится гигантским удавом, ходит в свою очередь. В свой ход мысленно приказывайте ему в 60 футах. Упал до 0 хитов — посох разбит', { summon: { creature: 'giant-constrictor-snake', turn: 'own-init' }, eff: { dur: 'disp' } }),
  act('staff-of-the-python', 'Вернуть посох', 'bonus', 'скажите слово: удав снова посох, на его месте, а потерянные хиты возвращаются. Отзовите удава в «Призванных»'),
] });
{
  const id = 'staff-of-thunder-and-lightning';
  put(id, { acts: [
    act(id, 'Гром', 'free', 'вы попали посохом: удар грома слышно на 300 футов. Провал — цель ошеломлена до конца вашего следующего хода', { when: 'my-hit', if: `atk:melee & with:${id}`, use: DAWN, save: { ab: 'con', dc: 17 } }),
    act(id, 'Удар молнии', 'action', 'линия шириной 5 и длиной 120 футов', { use: DAWN, area: { shape: 'line', size: 120, w: 5 }, save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '9d6', t: 'elec' }] }),
    act(id, 'Раскат грома', 'action', 'каждое существо в 60 футах, кроме вас: провал — ещё и оглохло на минуту; успех — половина урона', { use: DAWN, save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '2d6', t: 'snd' }] }),
    act(id, 'Гром и молния', 'action', 'удар молнии и раскат грома разом, их собственные разы не тратятся: сначала линия молнии, следом кнопка грома', {
      use: DAWN, area: { shape: 'line', size: 120, w: 5 }, save: { ab: 'dex', dc: 17, half: true }, dmg: [{ d: '9d6', t: 'elec' }],
      eff: { dur: '1 round', acts: [{ id: `${id}-both`, n: 'Раскат грома следом', cost: 'free', save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '2d6', t: 'snd' }], note: 'каждое существо в 60 футах, кроме вас: провал — ещё и оглохло на минуту' }] },
    }),
  ] });
}
put('sun-blade', {
  weapon: { cat: 'martial', range: 'melee', d: '1d8', vers: '1d10', t: 'rad', props: ['finesse', 'versatile'] },
  base: { cat: 'weapon', of: ['longsword'], prof: ['shortsword'] },
  acts: [
    act('sun-blade', 'Клинок света', 'bonus', 'из рукояти вырастает клинок или исчезает. Он светит солнечным светом: ярко на 15 футов и тускло ещё на 15'),
    act('sun-blade', 'Ярче или тусклее', 'action', 'оба радиуса света на 5 футов больше или меньше: не больше 30 и не меньше 10 футов каждый'),
  ],
});

// ——— Меч Каса, талисманы, жезл щупалец, палочки ———
for (const s of ['call-lightning', 'divine-word', 'finger-of-death']) fix('sword-of-kas', `cast-${s}`, { dc: 18, cost: 'action' });
put('sword-of-kas', { mods: [{ k: 'init', v: '1d10' }], acts: [
  act('sword-of-kas', 'Бонус атаки в КД', 'free', 'когда действием бьёте этим мечом: часть или весь +3 к броску атаки уходит в КД до начала вашего следующего хода', { if: 'turn:own', eff: { dur: '1 round', end: 'turn-start', ask: 'сколько перенести?', pick: [1, 2, 3].map((n) => ({ id: `ac${n}`, n: `+${n} к КД`, mods: [{ k: 'ac', v: n }, { k: 'atk.weapon', v: -n, if: 'with:sword-of-kas' }] })) } }),
  act('sword-of-kas', 'Жажда крови: успех', 'free', 'меч обнажён минуту и не испачкан кровью: спасбросок Харизмы Сл 15. Успех — этот урон психической энергией получаете вы. Провал — меч подчиняет вас, как «Подчинение чудовища», пока не получит крови', { tgt: { self: 'only' }, hurts: { d: '3d6', t: 'psy' } }),
] });
add('tentacle-rod', 'Попали все три щупальца', 'free', 'провал: минуту скорость вдвое меньше, помеха на спасброски Ловкости, нет реакций, а в свой ход либо действие, либо бонусное. Повтор спасброска в конце каждого своего хода', { save: { ab: 'con', dc: 15 } });
fix('universal-solvent', 'use', { note: 'мгновенно растворяет до квадратного фута клея в пределах досягаемости, в том числе Превосходного клея' });
fix('wand-of-enemy-detection', 'p1', { eff: { dur: '1 min' } });
fix('wand-of-fear', 'p1', { note: 'конус янтарного света 60 футов: при провале испуган вами на минуту (повтор в конце каждого своего хода). Он бежит от вас, не подходит ближе 30 футов, реакций нет; действием только Рывок или вырваться, а бежать некуда — Уклонение' });
put('ring-of-spell-turning', { mods: [{ k: 'say.save-20', v: 'заклинание до VII круга, нацеленное только на вас, вам не вредит и летит в того, кто его наложил' }] });
put('mariners-armor', { mods: [{ k: 'say.zero', v: 'если вы под водой, доспех поднимает вас на 60 футов к поверхности' }] });
fix('wand-of-orcus', 'cast-animate-dead', { cost: 'action' });
add('wand-of-orcus', 'Призвать нежить', 'action', 'скелеты и зомби встают в 300 футах от вас: сколько поместится в 500 хитов при средних хитах каждого. Слушаются до гибели или до рассвета следующего дня', { use: DAWN });

// ——— Волна, Сокрушитель, веер, крылья ———
put('wave', {
  magic: { charges: { max: 36, on: 'dawn', back: '1d20' } },
  mods: [{ k: 'adv.init' }, { k: 'immune.surprised' }, { k: 'breathe.water' }, { k: 'lang.aquan' }],
  acts: [
    act('wave', 'Удар Волны', 'free', 'критическое попадание: цель получает ещё некротический урон, половину своего максимума хитов. Число называет мастер', { when: 'crit', if: 'with:wave' }),
    act('wave', '', 'action', 'на зверя, который умеет плавать от природы', { n: undefined, spell: 'dominate-beast', dc: 15, use: { n: 3, on: 'dawn' } }),
    ...cubeFaces('wave'),
  ],
});
put('whelm', {
  drop: ['dmg.dice.weapon'], mods: [{ k: 'lang.dwarvish' }, { k: 'lang.giant' }, { k: 'lang.goblin' }],
  acts: [
    act('whelm', 'Ударная волна', 'action', 'ударьте молотом по земле: каждое существо на земле в 60 футах, какое выберете. Провал — ошеломлено на минуту, повтор спасброска в конце каждого своего хода', { use: DAWN, save: { ab: 'con', dc: 15 } }),
    act('whelm', 'Вижу дневное небо', 'special', 'со следующего рассвета после первой атаки Сокрушителем вы боитесь открытого неба, пока настроены: помеха на атаки, спасброски и проверки, пока видите дневное небо. Ушли под крышу — закончите эффект', { eff: { dur: 'disp', mods: [{ k: 'dis.attack' }, { k: 'dis.save' }, { k: 'dis.check' }] } }),
  ],
});
thrower('whelm', HAMMER);
put('wind-fan', { when: 'held' });
add('wind-fan', 'Рискнуть до рассвета', 'action', 'после первого раза за день: каждое новое применение — 20% с накоплением (20, 40, 60…), что веер порвётся. Бросьте к100: выпало больше — «Порыв ветра» сработал, накладывайте', { roll: '1d100', spell: 'gust-of-wind', dc: 13 });
fix('wings-of-flying', 'b1', { eff: { dur: '1 h', mods: [{ k: 'speed.fly', v: 60 }] } });
add('wings-of-flying', 'Когда вернутся крылья', 'free', 'крылья исчезли: столько часов их не вызвать снова', { roll: '1d12' });

// ——— оружие-основа: любое оружие значит и арбалеты; добавки мечей ———
/** «Оружие (любое)», кроме сети: арбалеты забыли. */
const ANY_WEAPON = ['battleaxe', 'blowgun', 'club', 'dagger', 'dart', 'flail', 'glaive', 'greataxe', 'greatclub', 'greatsword', 'halberd', 'hand-crossbow', 'handaxe', 'heavy-crossbow', 'javelin', 'lance', 'light-crossbow', 'light-hammer', 'longbow', 'longsword', 'mace', 'maul', 'morningstar', 'pike', 'quarterstaff', 'rapier', 'scimitar', 'shortbow', 'shortsword', 'sickle', 'sling', 'spear', 'trident', 'war-pick', 'warhammer', 'whip'];
put(['plus-1-weapon', 'plus-2-weapon', 'plus-3-weapon', 'vicious-weapon', 'drow-plus-1-weapon', 'drow-plus-2-weapon', 'drow-plus-3-weapon', 'silvered-weapon', 'vicious-plus-1-weapon'], { base: { cat: 'weapon', of: ANY_WEAPON } });
fix('arrow-of-slaying', 'use', {
  n: 'Выстрелить', cost: 'free',
  eff: { dur: 'disp', mods: [{ k: 'atk.magic' }], acts: [{ id: 'arrow-of-slaying-hit', n: 'Стрела убийства', cost: 'auto', when: 'my-hit', next: true, if: 'atk:ranged & atk:weapon', save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '6d10', t: 'pierce', apart: true }], note: 'только существу, против которого сделана стрела; другому добавки нет' }] },
  note: 'следующее попадание из лука или арбалета: если цель того вида, против которого сделана стрела, спасбросок Телосложения Сл 17, 6к10 колющего, успех — половина',
});
/** Другое оружие в руках проклятого. */
const OTHER = (/** @type {string} */ id) => ({ k: 'dis.attack', if: `!with:${id} & atk:weapon` });
put('berserker-axe', { curse: { lock: ['part'], mods: [{ k: 'hp.max', v: 'lvl' }, OTHER('berserker-axe')], note: 'помеха на атаки любым другим оружием, если рядом в 60 футах есть враг; когда враг ранит вас, спасбросок Мудрости Сл 15 или ярость: каждый ход бьёте ближайшего топором, пока в начале хода никого нет в 60 футах' } });
put('sword-of-vengeance', { curse: { lock: ['part'], mods: [OTHER('sword-of-vengeance')], note: 'помеха на атаки любым другим оружием; получив урон в бою, спасбросок Мудрости Сл 15, иначе бьёте того, кто ранил, пока кто-то из вас не упадёт или он не уйдёт из досягаемости. Кроме обычных способов, проклятие снимает «Изгнание» на меч: останется меч +1' } });
fix('dancing-sword', 'l1', { grant: { n: 1, only: 'with:dancing-sword' }, note: 'подбросьте меч со словом: он летит до 30 футов и бьёт существо в 5 футах от себя вашей атакой. Каждый следующий ход бонусным действием летит ещё до 30 футов и бьёт снова; после четвёртой атаки возвращается в руку. Падает, если рук нет, вы схватили его или ушли дальше 30 футов' });
put('dragon-slayer', { mods: [{ k: 'dmg.dice.weapon', v: '3d6', if: 'with:dragon-slayer & target:dragon' }] });
put('giant-slayer', { mods: [{ k: 'dmg.dice.weapon', v: '2d6', if: 'with:giant-slayer & target:giant' }] });
add('giant-slayer', 'Свалить великана', 'free', 'попали по великану: провал — падает ничком', { when: 'my-hit', if: 'with:giant-slayer & target:giant', save: { ab: 'str', dc: 15 } });
add('frost-brand', 'Погасить пламя', 'free', 'доставая меч: гаснет всё немагическое пламя в 30 футах. Не чаще раза в час');
put('luck-blade', { magic: { charges: { max: 3 } }, acts: [
  act('luck-blade', 'Удача клинка', 'free', 'перебросить свою атаку, проверку или спасбросок; второй результат обязателен', { when: ['miss', 'fail-save', 'fail-check'], use: DAWN, hook: 'reroll-fail' }),
  act('luck-blade', '', 'action', 'раз в день, пока есть заряды; в найденном мече их 1к4 − 1: лишние спишите у зарядов', { n: undefined, spell: 'wish', use: DAWN, pay: [{ charges: 1 }] }),
] });
put('nine-lives-stealer', { magic: { charges: { max: 9 } }, acts: [
  act('nine-lives-stealer', 'Вырвать жизнь', 'free', 'критическое попадание по существу, у которого меньше 100 хитов (не конструкт и не нежить): провал — мгновенная смерть. Погибло — спишите заряд кнопкой «Жизнь забрана»', { when: 'crit', if: 'with:nine-lives-stealer', save: { ab: 'con', dc: 15 } }),
  act('nine-lives-stealer', 'Жизнь забрана', 'free', 'меч убил существо своим свойством. В найденном мече 1к8 + 1 зарядов: лишние спишите у зарядов; кончились — остаётся меч +2', { pay: [{ charges: 1 }] }),
] });
put('vorpal-sword', { mods: [{ k: 'ignore.res.slash', if: 'with:vorpal-sword' }], acts: [
  act('vorpal-sword', 'Отсечь голову', 'free', 'на к20 выпало 20: вы отсекаете существу голову, и оно умирает, если без неё не живёт. Не действует на тех, кто не ранится рубящим, без головы, с легендарными действиями или слишком велик: тем кнопка «Голова цела»', { when: 'crit', if: 'with:vorpal-sword' }),
  act('vorpal-sword', 'Голова цела', 'free', 'на к20 выпало 20, но отсечь голову нельзя: ещё 6к8 рубящего урона', { when: 'crit', if: 'with:vorpal-sword', dmg: [{ d: '6d8', t: 'slash' }] }),
] });
// заклинание из кольца накладывается, будто его наложили вы: и время — самого заклинания
fix('ring-of-spell-storing', 'l1', { store: { max: 5, time: true } });
// свиток читают столько же, сколько накладывают заклинание
for (const l of ['cantrip', '1st-level', '2nd-level', '3rd-level', '4th-level', '5th-level', '6th-level', '7th-level', '8th-level', '9th-level']) fix(`spell-scroll-${l}`, 'use', { note: 'заклинание должно быть в списке вашего класса; время накладывания — его собственное. Выше ваших ячеек — проверка вашей характеристики Сл 10 + круг, провал сжигает свиток впустую' });
// карту тянут случайно: кнопка сама называет, чья иллюзия поднялась
fix('deck-of-illusions', 'b1', {
  roll: '1d34', table: [
    'взрослый красный дракон', 'рыцарь и 4 стражника', 'суккуб', 'друид', 'облачный великан', 'эттин', 'багбир', 'гоблин',
    'многоглазый ужас', 'верховный маг и ученик мага', 'ночная карга', 'убийца', 'огненный великан', 'они', 'гнолл', 'кобольд',
    'лич', 'жрец и 2 послушника', 'медуза', 'ветеран', 'ледяной великан', 'тролль', 'хобгоблин', 'гоблин',
    'железный голем', 'главарь бандитов и 3 бандита', 'эриния', 'берсерк', 'холмовой великан', 'огр', 'орк', 'кобольд',
  ].map((x, i) => [i + 1, i + 1, `${['черви', 'бубны', 'пики', 'трефы'][Math.floor(i / 8)]}, ${['туз', 'король', 'дама', 'валет', '10', '9', '8', '2'][i % 8]}: ${x}`]).concat([[33, 34, 'джокер: вы сами, владелец колоды']]),
  note: 'бросьте вытянутую карту на землю в 30 футах: над ней появляется иллюзия существ, которая ничего не может повредить. Пока вы в 120 футах и видите её, действием двигайте иллюзию на 30 футов от карты. Осмотр — Анализ Сл 15, иначе она кажется настоящей. Карту сдвинули или иллюзию развеяли — карту уже не использовать. В неполной колоде такой карты нет: тяните ещё раз',
});
