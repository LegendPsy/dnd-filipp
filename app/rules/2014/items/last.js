// Последние волшебные вещи, которые до этапа И15 лежали «только текстом» (ни чисел, ни кнопок).
// Надстройка поверх magic.js, как more.js и buttons.js: сборщик волшебных вещей пересобирает magic.js, а этот файл остаётся.
//
// LAST — что лист считает сам: изменения листа (mods), кнопки (acts, с числами: спасбросок, урон, лечение, эффект, заклинание),
// заряды (charges), основа (base) и оружейные числа (weapon). Чего ядро не знает («только по исчадию», «в безвоздушном месте»),
// записано словами в условии (vs:/target:/terrain:) — такое изменение не применяется молча, а показывается подсказкой.
// TEXT_ONLY — вещи без механики для листа (сюжет приключения, транспорт для скакуна, свет и вид, решает мастер), с причиной.
//
// Правила: игровое время лист не считает. «До рассвета» — один раз до длинного отдыха (use: DAWN); «раз в 7 дней», «через час» —
// только словами в пометке. Каждое число сверено с английским текстом книги (DMG, XGE, TCE, EGW, ERLW, GGR, BMT, FTD, VGM, OotA,
// PotA, WDH, WDMM, IDRotF, ToA, SKT, BGDIA, AI, CoA, RoT, LLK, PaBTSO, BAM; английская база 5etools, копия 2026-12-06). Свои слова.

import { weapons } from './weapons.js';

/** @typedef {{mods?: any[], acts?: any[], when?: string, base?: any, cat?: string, weapon?: any, charges?: any}} Last */

/** @type {Record<string, Last>} */
export const LAST = {};

/** Счётчик id кнопок. @type {Record<string, number>} */
const N = {};
/** @param {string} id */
const aid = (id) => `${id}-l${(N[id] = (N[id] || 0) + 1)}`;

/** Раз в день, до рассвета (длинный отдых). */
const DAWN = { n: 1, on: 'dawn' };
/** Раз в короткий или длинный отдых. */
const REST = { n: 1, on: ['short', 'long'] };
/** Один раз: потратил — свойство ушло. */
const ONCE = { n: 1, on: 'never' };
/** Сама вещь расходуется. */
const ITEM = [{ item: 1 }];

/**
 * Добавить вещи изменения и поля.
 * @param {string} id @param {any[]} mods @param {Partial<Last>} [more]
 */
const put = (id, mods, more = {}) => {
  const r = (LAST[id] = LAST[id] || {});
  if (mods.length) r.mods = [...(r.mods || []), ...mods];
  if (more.acts) r.acts = [...(r.acts || []), ...more.acts];
  for (const [k, v] of Object.entries(more)) if (k !== 'acts') /** @type {any} */ (r)[k] = v;
};

/**
 * Кнопка вещи: время хода и что делает.
 * @param {string} id @param {string} n @param {string} cost @param {string} note @param {any} [more]
 */
const act = (id, n, cost, note, more = {}) => ({ id: aid(id), n, cost, ...more, note });

/** Одна кнопка у вещи. @param {string} id @param {string} when @param {string} n @param {string} cost @param {string} note @param {any} [more] */
const btn = (id, when, n, cost, note, more = {}) => put(id, [], { when, acts: [act(id, n, cost, note, more)] });

/** Рукопашное оружие для «сферы разрыва»: прикрепляется к любому. */
const MELEE = weapons.filter((w) => w.weapon?.range === 'melee').map((w) => w.id);

// ——— защита и чувства ———
put('amulet-of-proof-against-detection-and-location', [{ k: 'immune.divination' }], { when: 'worn' });
put('goggles-of-night', [{ k: 'sense.darkvision.or', v: 60 }], { when: 'worn' });
put('ring-of-feather-falling', [{ k: 'immune.falling' }], {
  when: 'worn',
  acts: [act('ring-of-feather-falling', 'Падение пёрышком', 'free', 'падая, вы опускаетесь на 60 футов за раунд и не получаете урона от падения', { when: 'fall' })],
});
put('ring-of-free-action', [{ k: 'immune.magic-slow' }], { when: 'worn' });
put('adamantine-armor', [{ k: 'immune.crit' }], { when: 'worn' });
put('mizzium-armor', [{ k: 'immune.crit' }, { k: 'immune.half-none' }], { when: 'worn' });
put('mithral-armor', [{ k: 'stealth.armor' }, { k: 'armor.str.none' }], { when: 'worn' });
put('vanraks-mithral-shirt', [{ k: 'stealth.armor' }, { k: 'armor.str.none' }, { k: 'sense.darkvision', v: 60 }], { when: 'worn' });
put('periapt-of-wound-closure', [{ k: 'death.stable.auto' }, { k: 'hd.heal.mul', v: 2 }], { when: 'worn' });
put('ear-horn-of-hearing', [{ k: 'cimm.deafened' }], { when: 'held' });
put('tankard-of-sobriety', [{ k: 'immune.alcohol' }], { when: 'held' });
put('cloak-of-displacement', [{ k: 'dis.attacked' }], {
  when: 'worn',
  acts: [act('cloak-of-displacement', 'Плащ сбит', 'free', 'вы получили урон: до начала вашего следующего хода атаки по вам без помехи; не работает и когда вы недееспособны, опутаны или не можете двигаться', { when: 'damage', eff: { dur: '1 round', end: 'turn-start', mods: [{ k: 'noadv.attacked' }] } })],
});
put('crown-of-the-forest', [{ k: 'check.fail', if: 'vs:illusion' }], { when: 'worn' });
put('fish-suit', [{ k: 'immune.gas' }, { k: 'immune.airless' }, { k: 'speed.swim', v: 'speed.walk', if: 'terrain:water' }], { when: 'worn' });
put('dagger-of-blindsight', [{ k: 'sense.blindsight', v: 30 }], { when: 'carried' });
put('draconic-longsword', [{ k: 'lang.draconic' }], { when: 'carried' });
put('travel-alchemical-kit', [{ k: 'prof.tool.poisoners-kit' }], { when: 'carried' });
put('mask-of-the-dragon-queen', [{ k: 'res.acid' }, { k: 'res.cold' }, { k: 'res.fire' }, { k: 'res.elec' }, { k: 'res.poi' }], {
  when: 'worn',
  acts: [act('mask-of-the-dragon-queen', 'Легендарное сопротивление', 'free', 'провалили спасбросок — можете считать, что преуспели', { when: 'fail-save', hook: 'roll-pass', use: { n: 5, on: 'dawn' } })],
});

// ——— разноцветные розы: сопротивление в руке, лепестки конусом ———
/** @param {string} id @param {string} t вид урона @param {string} what во что дует */
const rose = (id, t, what) => put(id, [{ k: `res.${t}` }], {
  when: 'held',
  acts: [act(id, 'Сдуть лепестки', 'action', `конус ${what} 20 футов: каждый в нём делает спасбросок Телосложения Сл 15, провал — 3к10, успех — половина. Роза рассыпается. Ещё она рассыпается сама, если за один раз вы получили бы больше 10 урона этого вида после сопротивления: тогда урона нет вовсе`, { save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '3d10', t }], pay: ITEM })],
});
rose('black-chromatic-rose', 'acid', 'кислоты');
rose('blue-chromatic-rose', 'elec', 'молний');
rose('green-chromatic-rose', 'poi', 'ядовитого газа');
rose('red-chromatic-rose', 'fire', 'пламени');
rose('white-chromatic-rose', 'cold', 'холода');

// ——— характеристики навсегда: справочники и фолианты (48 часов чтения за 6 дней) ———
/** @param {string} id @param {string} ab @param {string} what */
const tome = (id, ab, what) => btn(id, 'carried', 'Изучить книгу', 'special', `48 часов за 6 дней или меньше изучать и выполнять упражнения: ${what} +2, и предел этой характеристики тоже +2 (до 22). Книга теряет магию на сто лет`, {
  pay: ITEM,
  eff: { dur: 'disp', mods: [{ k: `ab.${ab}`, v: 2 }, { k: `ab.${ab}.cap`, v: 22 }] },
});
tome('manual-of-bodily-health', 'con', 'Телосложение');
tome('manual-of-gainful-exercise', 'str', 'Сила');
tome('manual-of-quickness-of-action', 'dex', 'Ловкость');
tome('tome-of-clear-thought', 'int', 'Интеллект');
tome('tome-of-leadership-and-influence', 'cha', 'Харизма');
tome('tome-of-understanding', 'wis', 'Мудрость');
put('book-of-exalted-deeds', [], {
  when: 'carried',
  acts: [act('book-of-exalted-deeds', 'Изучить книгу', 'special', '80 часов читать и изучать (только добрый, настроенный на книгу): Мудрость +2, до 24, один раз в жизни. После прочтения ячейка, потраченная на заклинание жреца или паладина, считается на круг выше, и у вас есть нимб (бонусное действие — показать или убрать). Книга исчезает. Блага уходят, если 10 дней не было доброго дела или вы сделали злое', { pay: ITEM, eff: { dur: 'disp', mods: [{ k: 'ab.wis', v: 2 }, { k: 'ab.wis.cap', v: 24 }] } })],
});

// ——— бесконечный гримуар: лишняя подготовка, сопротивление магии, восстановление ———
put('grimoire-infinitus-dormant', [{ k: 'prep.wizard', v: 1 }], { when: 'carried' });
put('grimoire-infinitus-awakened', [{ k: 'prep.wizard', v: 2 }, { k: 'adv.save', if: 'vs:magic' }], { when: 'carried' });
put('grimoire-infinitus-exalted', [{ k: 'prep.wizard', v: 3 }, { k: 'adv.save', if: 'vs:magic' }, { k: 'uses.arcane-recovery', v: 1 }], { when: 'carried' });

// ——— кристаллы разума: изменить одно заклинание (время накладывания — действие), кристалл становится камнем за 50 зм ———
// Условие у каждого изменения то же, что у одноимённой метамагии, плюс «время накладывания 1 действие» (книга):
// к неподходящему заклинанию кристалл не применяется и ждёт следующего (ядро: cast, idle).
/** @param {string} id @param {string} end @param {any[]} alter @param {string} note */
const crystal = (id, end, alter, note) => btn(id, 'held', 'Изменить заклинание', 'free', `${note}. Только заклинание со временем накладывания «действие»; вместе с метамагией нельзя. Кристалл становится обычным камнем ценой 50 зм`, { pay: ITEM, eff: { dur: '1 round', end, alter } });
crystal('mind-crystal-careful', 'cast-save', [{ k: 'protect', v: 3, if: 'has:save & time:action' }], 'до трёх существ сами преуспевают в спасброске от заклинания');
crystal('mind-crystal-empowered', 'cast-dmg', [{ k: 'dmg.reroll', v: 3, if: 'has:dmg & time:action' }], 'бросив урон заклинания, перебросьте до трёх костей и возьмите новое');
crystal('mind-crystal-extended', 'cast', [{ k: 'dur', v: 2, if: 'has:dur & time:action' }], 'длительность от минуты и больше удваивается, не больше 24 часов');
crystal('mind-crystal-heightened', 'cast-save', [{ k: 'save.dis', v: 1, if: 'has:save & time:action' }], 'одна цель с помехой на первый спасбросок от заклинания');
crystal('mind-crystal-quickened', 'cast', [{ k: 'time', v: 'bonus', if: 'time:action' }], 'заклинание накладывается бонусным действием');
crystal('mind-crystal-subtle', 'cast', [{ k: 'comp', v: 'VS', if: 'has:vs & time:action' }], 'без словесного и жестового компонента');
btn('mind-crystal-distant', 'held', 'Изменить заклинание', 'free', 'дальность заклинания (5 футов и больше, не «на себя») +100 футов, касание становится 30 футами. Только заклинание со временем накладывания «действие»; вместе с метамагией нельзя. Кристалл становится обычным камнем ценой 50 зм', { pay: ITEM });

// ——— заклинания, сохранённые в вещи ———
btn('ring-of-spell-storing', 'worn', 'Заклинание из кольца', 'action', 'накладываете заклинание из кольца (1–5 круг): круг ячейки, Сл и атака того, кто его вложил (лист считает своими — поправьте, если вкладывал другой). Вложить: наложить заклинание, касаясь кольца, — всего в кольце до 5 кругов. Время накладывания — как у самого заклинания', { store: { max: 5 } });
put('spell-bottle', [], {
  when: 'held',
  acts: [
    act('spell-bottle', 'Заклинание из бутылки', 'action', 'накладываете заклинание из бутылки (1–5 круг): круг, Сл и атака того, кто его вложил (лист считает своими). Бутылка пустеет. Время накладывания — как у самого заклинания', { store: { max: 5 } }),
    act('spell-bottle', 'Поймать заклинание', 'reaction', 'бутылка пуста, а в 60 футах существо накладывает заклинание: 3 круга и ниже — не действует и попадает в бутылку; 4 круга и выше — проверка Интеллекта Сл 10 + круг', { when: 'see-cast' }),
  ],
});
/** Самоцветы заклинаний: какой круг и чьи Сл и атака. @param {string} id @param {number} max @param {number} dc @param {number} hit */
const gem = (id, max, dc, hit) => btn(id, 'held', 'Заклинание из самоцвета', 'action', `заклинание из самоцвета (${max ? `до ${max} круга` : 'заговор'}), если вы его знаете или оно есть в списке вашего класса: без компонентов, Сл ${dc}, атака +${hit}, и заклинание уходит из камня. Выше ваших ячеек — проверка заклинательной характеристики Сл 10 + круг. Вложить новое: настроившись, наложить его, держа пустой камень (не чаще раза до рассвета)`, { store: { min: max ? 1 : 0, max, check: true }, dc, hit });
gem('spell-gem-obsidian', 0, 13, 5);
gem('spell-gem-lapis-lazuli', 1, 13, 5);
gem('spell-gem-quartz', 2, 13, 5);
gem('spell-gem-bloodstone', 3, 15, 7);
gem('spell-gem-amber', 4, 15, 9);
gem('spell-gem-jade', 5, 17, 9);
gem('spell-gem-topaz', 6, 17, 10);
gem('spell-gem-star-ruby', 7, 18, 10);
gem('spell-gem-ruby', 8, 18, 10);
gem('spell-gem-diamond', 9, 19, 11);
/** Татуировки заклинания: круг, Сл и атака по таблице TCE. @param {string} id @param {number} lvl @param {number} dc @param {number} hit */
const tattoo = (id, lvl, dc, hit) => btn(id, 'carried', 'Наложить из татуировки', 'action', `заклинание татуировки (${lvl ? `${lvl} круг` : 'заговор'}) без материальных компонентов: Сл ${dc}, атака +${hit}. Время накладывания — как у самого заклинания. Когда заклинание кончается, татуировка исчезает`, { store: { lvl }, dc, hit, pay: ITEM });
tattoo('spellwrought-tattoo-cantrip', 0, 13, 5);
tattoo('spellwrought-tattoo-1st-level', 1, 13, 5);
tattoo('spellwrought-tattoo-2nd-level', 2, 13, 5);
tattoo('spellwrought-tattoo-3rd-level', 3, 15, 7);
tattoo('spellwrought-tattoo-4th-level', 4, 15, 7);
tattoo('spellwrought-tattoo-5th-level', 5, 17, 9);

// ——— заклинания из вещи ———
btn('balance-of-harmony', 'carried', 'Обнаружение добра и зла', 'special', 'ритуалом (10 минут): весы на твёрдой поверхности, на чаши — святая вода или по прозрачному камню за 100 зм; коснувшись весов после ритуала, сразу узнаёте всё, что сказало бы заклинание', { spell: 'detect-evil-and-good' });
btn('cracked-driftglobe', 'carried', 'Свет', 'action', 'в 60 футах от сферы скажите слово: она излучает заклинание «Свет»', { spell: 'light' });
btn('crystal-ball', 'held', 'Наблюдение', 'special', 'касаясь шара, накладываете «Наблюдение» (Сл 17)', { spell: 'scrying', dc: 17 });
btn('crystal-ball-of-true-seeing', 'held', 'Наблюдение', 'special', 'касаясь шара, накладываете «Наблюдение» (Сл 17); пока наблюдаете, у вас истинное зрение на 120 футов вокруг датчика', { spell: 'scrying', dc: 17 });
btn('chip-of-creation', 'worn', 'Полуплан', 'action', 'по желанию, но только в свою комнату полуплана или в полуплан другого осколка Камня Творения, который вы знаете', { spell: 'demiplane' });
btn('statuette-of-augury', 'held', 'Гадание', 'action', 'не злой держит статуэтку и задаёт вопрос: ответ как от «Гадания». Каждый может спросить только один раз в жизни', { spell: 'augury', use: ONCE });
btn('night-caller', 'held', 'Оживление мертвецов', 'action', 'в темноте или под ночным небом; цель можно поднять сквозь 10 футов мягкой земли (выбирается минуту). Снова не раньше чем через 7 дней; раз в сутки можно подтвердить власть над одним-двумя поднятыми', { spell: 'animate-dead' });
put('armor-of-the-fallen', [], {
  when: 'worn',
  acts: [
    act('armor-of-the-fallen', 'Разговор с мёртвыми', 'action', 'одно из двух заклинаний доспеха до рассвета; если вы умрёте, настроенные на доспех, он рассыпается', { spell: 'speak-with-dead', use: DAWN }),
    act('armor-of-the-fallen', 'Оживление мертвецов', 'action', 'одно из двух заклинаний доспеха до рассвета: тратит тот же раз, что и «Разговор с мёртвыми»', { spell: 'animate-dead', pay: [{ res: 'armor-of-the-fallen-l1' }] }),
  ],
});
put('primal-amulet', [], {
  when: 'worn',
  acts: [
    act('primal-amulet', 'Разговор с животными', 'action', 'каждое из трёх заклинаний амулета — раз до рассвета', { spell: 'speak-with-animals', use: DAWN }),
    act('primal-amulet', 'Поиск предмета', 'action', 'каждое из трёх заклинаний амулета — раз до рассвета', { spell: 'locate-object', use: DAWN }),
    act('primal-amulet', 'Бесследное передвижение', 'action', 'каждое из трёх заклинаний амулета — раз до рассвета', { spell: 'pass-without-trace', use: DAWN }),
  ],
});
put('necklace-of-prayer-beads', [], {
  when: 'worn',
  acts: [
    act('necklace-of-prayer-beads', 'Бусина благословения', 'bonus', 'у ожерелья 1к4 + 2 волшебные бусины, какие — решает мастер; нажимайте только свои. Каждая бусина — раз до рассвета', { spell: 'bless', use: DAWN }),
    act('necklace-of-prayer-beads', 'Бусина исцеления: лечение', 'bonus', 'бусина исцеления: «Лечение ран» 2 круга или «Малое восстановление»; раз до рассвета', { spell: 'cure-wounds', slot: 2, use: DAWN }),
    act('necklace-of-prayer-beads', 'Бусина исцеления: восстановление', 'bonus', 'та же бусина исцеления, что и «Лечение ран»: что-то одно до рассвета', { spell: 'lesser-restoration', pay: [{ res: 'necklace-of-prayer-beads-l2' }] }),
    act('necklace-of-prayer-beads', 'Бусина милости', 'bonus', 'раз до рассвета', { spell: 'greater-restoration', use: DAWN }),
    act('necklace-of-prayer-beads', 'Бусина кары', 'bonus', 'раз до рассвета', { spell: 'branding-smite', use: DAWN }),
    act('necklace-of-prayer-beads', 'Бусина призыва', 'bonus', 'раз до рассвета', { spell: 'planar-ally', use: DAWN }),
    act('necklace-of-prayer-beads', 'Бусина хождения по ветру', 'bonus', 'накладываете «Хождение по ветру»; раз до рассвета', { use: DAWN }),
  ],
});
put('portfolio-keeper', [], {
  when: 'carried',
  acts: [
    act('portfolio-keeper', 'Чарующее знакомство', 'action', 'вручая гуманоиду визитку из бумажника (ранг 4): «Очарование личности», Сл 15; кончается, если он потеряет визитку', { spell: 'charm-person', dc: 15 }),
    act('portfolio-keeper', 'Послание по визитке', 'action', 'связаться с тем, у кого ваша визитка (ранг 3): «Послание». Снова не раньше чем через 7 дней', { spell: 'sending' }),
  ],
});
btn('sending-stone', 'carried', 'Связаться', 'action', 'проверка Интеллекта (Магия) Сл 15 — связь со штабом, знакомыми секретарями или ближайшим из них, как «Послание»; удалось — снова только после рассвета', { spell: 'sending', use: DAWN });
/** @param {string} id @param {number} dc @param {number} cr */
const wreath = (id, dc, cr) => put(id, [{ k: 'sense.darkvision.or', v: 60 }], {
  when: 'worn',
  acts: [act(id, 'Подчинить венцом', 'free', `попав атакой или схватив зверя, дракона или чудовище с показателем опасности до ${cr}: «Подчинение чудовища» (Сл ${dc}). Спасся — 24 часа неуязвим к венцу; подчините второго — первое заклинание кончается`, { when: 'my-hit', spell: 'dominate-monster', dc })],
});
wreath('wreath-of-the-prism-dormant', 13, 5);
wreath('wreath-of-the-prism-awakened', 15, 10);
wreath('wreath-of-the-prism-exalted', 17, 15);

// ——— оружие ———
/** Особое оружие с числами против определённых целей: кнопка после попадания. @param {string} id */
const disruption = (id) => btn(id, 'held', 'Распад', 'free', 'только по исчадию или нежити: ещё 2к6 излучением; если после этого у цели 25 хитов или меньше — спасбросок Мудрости Сл 15, провал — уничтожена, успех — испугана вами до конца вашего следующего хода. Булава светит ярко на 20 футов и тускло ещё на 20', { when: 'my-hit', if: `with:${id}`, save: { ab: 'wis', dc: 15, full: true }, dmg: [{ d: '2d6', t: 'rad' }] });
disruption('mace-of-disruption');
disruption('saints-thighbone');
btn('vicious-weapon', 'held', 'Жестокий удар', 'auto', 'выпало 20 на атаке этим оружием: ещё 7 урона того же вида', { when: 'crit', if: 'with:vicious-weapon', dmg: [{ d: '7', t: 'weapon' }] });
put('sword-of-sharpness', [], {
  when: 'held',
  acts: [
    act('sword-of-sharpness', 'Отсечь', 'free', 'выпало 20 на атаке по существу: ещё 14 рубящего урона; бросьте ещё к20 — на 20 вы отсекаете конечность (что это значит, решает мастер). По предмету кости урона оружия всегда наибольшие', { when: 'crit', if: 'with:sword-of-sharpness', dmg: [{ d: '14', t: 'slash' }], roll: '1d20' }),
    act('sword-of-sharpness', 'Свет клинка', 'free', 'по слову меч светит ярко на 10 футов и тускло ещё на 10; слово снова или ножны — гаснет'),
  ],
});
btn('sword-of-life-stealing', 'held', 'Кража жизни', 'free', 'выпало 20 на атаке по существу, которое не конструкт и не нежить: ещё 10 некротического урона, и у вас 10 временных хитов', { when: 'crit', if: 'with:sword-of-life-stealing', dmg: [{ d: '10', t: 'necro' }], thp: '10', tgt: { self: 'only' } });
btn('sword-of-wounding', 'held', 'Ранить', 'free', 'раз в ход, попав: цель ранена. В начале каждого своего хода она получает 1к4 некротического урона за каждую рану, потом спасбросок Телосложения Сл 15 — успех снимает все раны; или действием проверка Мудрости (Медицина) Сл 15 у неё или у соседа. Хиты от этого меча возвращаются только отдыхом', { when: 'my-hit', if: 'with:sword-of-wounding', use: { n: 1, on: 'turn' }, dmg: [{ d: '1d4', t: 'necro', apart: true }] });
btn('weapon-of-certain-death', 'held', 'Неминуемая гибель', 'free', 'вы ранили существо этим оружием: до начала вашего следующего хода оно не может восстанавливать хиты', { when: 'my-hit', if: 'with:weapon-of-certain-death' });
put('serpents-fang', [{ k: 'dmg.dice.weapon', v: '1d10', t: 'poi' }]);
put('mind-blade', [{ k: 'dmg.dice.weapon', v: '2d6', t: 'psy' }]);
put('talarith', [{ k: 'dmg.dice.weapon', v: '1d6', t: 'force' }], {
  when: 'worn',
  acts: [act('talarith', 'Двойник-голем', 'action', 'только рейгар, создавший таларит: голем-двойник с вашими характеристиками (конструкт без таларита) слушается приказов; исчезает через час или при 0 хитов', { use: REST })],
});
btn('rogue-card', 'held', 'Плут', 'free', 'держа карту, попали атакой оружием: ещё 6к6 урона силовым полем', { when: 'my-hit', if: 'atk:weapon', use: DAWN, dmg: [{ d: '6d6', t: 'force' }] });
btn('javelin-of-lightning', 'held', 'Молния', 'action', 'метните копьё со словом: линия молнии 5 футов шириной до цели в 120 футах; все в линии, кроме вас и цели, — спасбросок Ловкости Сл 13, провал 4к6 электричеством, успех половина. Потом атака дальнобойным оружием по цели: попадание — урон копья и ещё 4к6 электричеством', { use: DAWN, save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '4d6', t: 'elec' }] });
btn('sling-of-giant-felling', 'held', 'Свалить великана', 'free', 'попали по великану дальнобойной атакой этой пращой: спасбросок Телосложения Сл 18, провал — сбит с ног', { when: 'my-hit', if: 'with:sling-of-giant-felling', save: { ab: 'con', dc: 18 } });
btn('seeker-dart', 'held', 'Ищи', 'action', 'шепните «ищи» и метните: дротик летит к цели в 120 футах, которую вы видели раньше (видеть сейчас не нужно), огибая углы и пролетая щели в дюйм. Цель — спасбросок Ловкости Сл 16, провал 1к4 колющего и 3к4 электричеством. Нет пути или цель дальше — магия пропала. Потом это обычный дротик', { use: ONCE, save: { ab: 'dex', dc: 16 }, dmg: [{ d: '1d4', t: 'pierce' }, { d: '3d4', t: 'elec' }] });
put('storm-boomerang', [], {
  base: null,
  weapon: { cat: 'simple', range: 'ranged', d: '1d4', t: 'blunt', props: ['thrown'], rng: [60, 120] },
  when: 'held',
  acts: [act('storm-boomerang', 'Гром', 'auto', 'попали: ещё 3к4 звуком, цель — спасбросок Телосложения Сл 10, провал — ошеломлена до конца своего следующего хода. После этого гром и ошеломление пропадают, пока бумеранг час не пролежит в узле стихии воздуха. Промах — бумеранг возвращается в руку. Кто владеет метательным копьём, владеет и бумерангом', { when: 'my-hit', if: 'with:storm-boomerang', use: ONCE, save: { ab: 'con', dc: 10 }, dmg: [{ d: '3d4', t: 'snd' }] })],
});
put('donjons-sundering-sphere', [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'adv.save', if: 'vs:teleport' }], {
  cat: 'weapon',
  base: { cat: 'weapon', of: MELEE },
  when: 'held',
  acts: [act('donjons-sundering-sphere', 'Изолирующая кара', 'free', 'попали этим оружием: спасбросок Харизмы Сл 16, провал — цель изгнана в безвредный полуплан до конца своего следующего хода, потом возвращается на своё место', { when: 'my-hit', if: 'with:donjons-sundering-sphere', use: DAWN, save: { ab: 'cha', dc: 16 } })],
});
put('oathbow', [], {
  when: 'held',
  acts: [act('oathbow', 'Клятва лука', 'free', 'стреляя, скажите «Скорая смерть тебе, кто обидел меня»: цель — заклятый враг, пока не умрёт (или до рассвета через 7 дней). По нему с преимуществом, без помехи за дальность, укрытие кроме полного не мешает, и каждое попадание +3к6 колющего. Пока он жив, атаки другим оружием с помехой. Враг умер — нового можно назвать после рассвета', {
    tgt: { n: 1 },
    eff: {
      id: 'oathbow-oath', dur: 'disp', foe: { end: 'down' },
      mods: [{ k: 'adv.attack', if: 'foe:oathbow-oath & with:oathbow' }, { k: 'dis.attack', if: '!with:oathbow & atk:weapon' }],
      acts: [{ id: 'oathbow-oath-hit', n: 'Заклятый враг', cost: 'auto', when: 'my-hit', if: 'foe:oathbow-oath & with:oathbow', dmg: [{ d: '3d6', t: 'pierce' }] }],
    },
  })],
});
put('dragon-wing-bow', [], {
  when: 'held',
  acts: [act('dragon-wing-bow', 'Дыхание в луке', 'free', 'какой драконий выдох в луке (решает находка): каждое попадание этим луком +1к6 урона этого вида. Без боеприпаса лук сам создаёт стрелу, она исчезает после выстрела', {
    eff: { dur: 'disp', mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: ['acid', 'cold', 'fire', 'force', 'elec', 'necro', 'poi', 'psy', 'rad', 'snd'], if: 'with:dragon-wing-bow' }] },
  })],
});
btn('slumbering-dragons-wrath-weapon', 'held', 'Гнев дракона', 'free', 'выпало 20 на атаке этим оружием: каждое выбранное существо в 5 футах от цели получает 5 урона вида драконьего выдоха, который оружие впитало', { when: 'crit', if: 'with:slumbering-dragons-wrath-weapon', dmg: [{ d: '5', t: ['acid', 'cold', 'fire', 'force', 'elec', 'necro', 'poi', 'psy', 'rad', 'snd'], apart: true }] });
put('bow-of-melodies', [], {
  when: 'held',
  acts: [
    act('bow-of-melodies', 'Мелодия точности', 'free', 'перед атакой этим луком: +1 к броску атаки, если владеете Выступлением (+2 при компетентности — прибавьте сами). Одна мелодия на атаку', { if: 'with:bow-of-melodies', eff: { dur: '1 round', end: 'attack', mods: [{ k: 'atk.ranged-weapon', v: 1 }] } }),
    act('bow-of-melodies', 'Мелодия эха', 'free', 'перед атакой этим луком выбрали эту мелодию: попадание — ещё урон звуком, равный модификатору Харизмы', { when: 'my-hit', if: 'with:bow-of-melodies', dmg: [{ d: 'max(0, mod.cha)', t: 'snd' }] }),
  ],
});
btn('dancing-sword', 'held', 'Танец меча', 'bonus', 'подбросьте меч со словом: он летит до 30 футов и атакует существо в 5 футах от себя (ваш бросок атаки и модификатор к урону). Бонусным действием — перелететь ещё на 30 футов и снова атаковать. После четвёртой атаки возвращается в руку; падает, если рук нет, вы схватили его или ушли дальше 30 футов');
btn('boomerang-shield', 'worn', 'Метнуть щит', 'action', 'дальнобойная атака щитом 20/60 футов, Сила или Ловкость на выбор; владеете щитами — владеете и этой атакой. После попадания или промаха щит сразу в руке', { atk: 'ranged-weapon', hit: 'pb + max(mod.str, mod.dex)', dmg: [{ d: '1d6 + max(mod.str, mod.dex)', t: 'slash' }] });
put('butchers-bib', [{ k: 'crit.range', v: 19, if: 'atk:weapon & type:slash' }], {
  when: 'worn',
  acts: [act('butchers-bib', 'Перебросить урон', 'free', 'раз в ход, бросив урон рукопашной атаки оружием: перебросьте кости урона оружия, второй итог обязателен', { when: 'my-hit', if: 'atk:melee & atk:weapon', use: { n: 1, on: 'turn' } })],
});

// ——— фокусировки Эберрона ———
/** @param {string} id @param {string} types */
const wood = (id, types) => put(id, [{ k: 'dmg.spell', v: 1, if: `type:${types}`, once: 'cast' }], { when: 'held' });
wood('imbued-wood-fernian-ash', 'fire');
wood('imbued-wood-irian-rosewood', 'rad');
wood('imbued-wood-kythrian-manchineel', 'acid|poi');
wood('imbued-wood-lamannian-oak', 'elec|snd');
wood('imbued-wood-mabaran-ebony', 'necro');
wood('imbued-wood-risian-pine', 'cold');
wood('imbued-wood-shavarran-birch', 'force');
wood('imbued-wood-xorian-wenge', 'psy');
/** @param {string} id @param {string} what */
const orb = (id, what) => btn(id, 'held', 'Заслониться сферой', 'reaction', `держа сферу, получили урон ${what}: урон меньше на 1к4 (не ниже 0)`, { when: 'damage', roll: '1d4', less: 'roll' });
orb('orb-of-shielding-fernian-basalt', 'огнём');
orb('orb-of-shielding-irian-quartz', 'излучением');
orb('orb-of-shielding-kythrian-skarn', 'кислотой или ядом');
orb('orb-of-shielding-lamannian-flint', 'электричеством или звуком');
orb('orb-of-shielding-mabaran-obsidian', 'некротической энергией');
orb('orb-of-shielding-risian-shale', 'холодом');
orb('orb-of-shielding-shavarran-chert', 'силовым полем');
orb('orb-of-shielding-xorian-marble', 'психической энергией');

// ——— полёт и езда: пока сидите верхом, у вас скорость вещи ———
/** @param {string} id @param {string} n @param {any[]} mods @param {string} note */
const ride = (id, n, mods, note) => btn(id, 'carried', n, 'action', note, { eff: { dur: 'disp', mods } });
ride('broom-of-flying', 'Взлететь на помеле', [{ k: 'speed.fly', v: 50 }, { k: 'hover' }], 'встаньте верхом и скажите слово: помело парит, скорость полёта 50 футов (до 400 фунтов; больше 200 — 30 футов). Приземлились — перестаёт парить. Другим словом можно отправить его одно в знакомое место в пределах мили и позвать обратно');
ride('carpet-of-flying-3-ft-5-ft', 'Ковёр взлетает', [{ k: 'speed.fly', v: 80 }, { k: 'hover' }], 'ковёр парит и летит по вашим словам, пока вы в 30 футах: до 200 фунтов со скоростью 80 футов; вдвое больше груза — вдвое медленнее');
ride('carpet-of-flying-4-ft-6-ft', 'Ковёр взлетает', [{ k: 'speed.fly', v: 60 }, { k: 'hover' }], 'ковёр парит и летит по вашим словам, пока вы в 30 футах: до 400 фунтов со скоростью 60 футов; вдвое больше груза — вдвое медленнее');
ride('carpet-of-flying-5-ft-7-ft', 'Ковёр взлетает', [{ k: 'speed.fly', v: 40 }, { k: 'hover' }], 'ковёр парит и летит по вашим словам, пока вы в 30 футах: до 600 фунтов со скоростью 40 футов; вдвое больше груза — вдвое медленнее');
ride('carpet-of-flying-6-ft-9-ft', 'Ковёр взлетает', [{ k: 'speed.fly', v: 30 }, { k: 'hover' }], 'ковёр парит и летит по вашим словам, пока вы в 30 футах: до 800 фунтов со скоростью 30 футов; вдвое больше груза — вдвое медленнее');
ride('ornithopter-of-flying', 'Взлететь на махолёте', [{ k: 'speed.fly', v: 30 }], 'летит по вашим словам, если вы со всем снаряжением весите не больше 300 фунтов; парить не умеет. Потеряв седока в воздухе, падает и 1к6 + 4 дней не летает');
ride('bobbing-lily-pad', 'Сесть на кувшинку', [{ k: 'speed.walk', v: 20 }, { k: 'speed.fly', v: 20 }, { k: 'speed.swim', v: 20 }, { k: 'hover' }], 'лист 10 футов движется по вашим словам по суше, воде и воздуху (не под водой), скорости 20 футов, парит. До 300 фунтов без помех, до 600 — вдвое медленнее');
ride('tashas-creeping-keelboat', 'Лодка шагает', [{ k: 'speed.walk', v: 20 }, { k: 'speed.swim', v: 20 }, { k: 'ac', v: 1 }], 'лодка 10 × 30 футов на четырёх ногах идёт по суше и воде (не под водой), скорости 20 футов; выбранные вами на борту получают +1 к КД. До 1000 фунтов без помех, до 2000 — вдвое медленнее');
ride('flying-chariot', 'На колеснице', [{ k: 'ac', v: 1 }], 'седоки и те, кто тянет колесницу, получают +1 к КД; колесница летит, если её тянут летающие существа. Сесть или сойти стоит 5 футов перемещения, в колеснице у вас укрытие');
btn('eagle-whistle', 'held', 'Свистеть', 'free', 'пока свистите непрерывно, летите вдвое быстрее своей скорости ходьбы: до 5 + 5 × модификатор Телосложения раундов (не меньше 1), пока не заговорите, не задержите дыхание или не начнёте задыхаться; приземлились — свист кончился. Перестали свистеть в воздухе — падаете', { use: { n: 3, on: 'dawn' }, eff: { dur: 'special', mods: [{ k: 'speed.fly', v: '2 * speed.walk' }] } });

// ——— кнопки с числами ———
put('arcane-cannon', [], {
  when: 'carried',
  acts: [
    act('arcane-cannon', 'Кислотная струя', 'action', 'действие навести, действие выстрелить; потом 5 минут перезарядки. Линия 300 футов на 5: спасбросок Ловкости Сл 15, провал 4к10 кислотой и ещё 2к10 в начале каждого своего хода, пока не смоет водой (действием, пинта воды), успех половина', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '4d10', t: 'acid' }] }),
    act('arcane-cannon', 'Огненная струя', 'action', 'линия 300 футов на 5: спасбросок Ловкости Сл 15, провал 6к10 огнём, успех половина; горючее в линии загорается', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '6d10', t: 'fire' }] }),
    act('arcane-cannon', 'Ледяной шар', 'action', 'точка в 1200 футов, сфера 30 футов: спасбросок Телосложения Сл 15, провал 4к10 холодом и скорость −10 футов на минуту (повтор в конце каждого своего хода), успех половина', { save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '4d10', t: 'cold' }] }),
    act('arcane-cannon', 'Шар молний', 'action', 'точка в 1200 футов, сфера 20 футов: спасбросок Ловкости Сл 15 (в металлическом доспехе с помехой), провал 6к10 электричеством, успех половина', { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '6d10', t: 'elec' }] }),
    act('arcane-cannon', 'Ядовитый газ', 'action', 'конус 60 футов: спасбросок Телосложения Сл 15, провал 4к10 ядом и отравление на минуту (повтор в конце каждого своего хода), успех половина', { save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '4d10', t: 'poi' }] }),
  ],
});
btn('coiling-grasp-tattoo', 'worn', 'Чернильные щупальца', 'action', 'существо, которое вы видите в 15 футах: спасбросок Силы Сл 14, провал — 3к6 силовым полем и схвачено вами. Вырваться: действием Сила (Атлетика) или Ловкость (Акробатика) Сл 14; захват кончается, если вы отпустите, цель дальше 15 футов или вы схватите другую', { save: { ab: 'str', dc: 14 }, dmg: [{ d: '3d6', t: 'force' }] });
btn('mindblasting-cap', 'worn', 'Психический удар', 'bonus', 'конус 60 футов: спасбросок Интеллекта Сл 15, провал — 5к8 психической энергией и ошеломление на минуту (повтор в конце каждого своего хода), успех — половина урона', { use: DAWN, save: { ab: 'int', dc: 15, half: true }, dmg: [{ d: '5d8', t: 'psy' }] });
btn('armor-of-fungal-spores', 'worn', 'Ядовитые споры', 'bonus', 'сфера 10 футов вокруг вас: спасбросок Телосложения Сл 15, провал — отравлено до конца вашего следующего хода', { use: DAWN, save: { ab: 'con', dc: 15 } });
btn('gnomengarde-grenade', 'held', 'Метнуть гранату', 'action', 'взвели бонусным действием, метнули до 120 футов, в конце хода взрыв: все в 60 футах — спасбросок Ловкости Сл 15 (8к6 огнём, успех половина) и спасбросок Телосложения Сл 15 (8к6 звуком и ошеломление до конца следующего хода, успех половина без ошеломления); и трижды таблица жезла чудес без повторов', { pay: ITEM, save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '8d6', t: 'fire' }, { d: '8d6', t: 'snd' }] });
btn('dancing-monkey-fruit', 'carried', 'Угостить фруктом', 'action', 'гуманоид, съевший фрукт или выпивший сок: спасбросок Телосложения Сл 14, провал — минуту комично танцует на месте: помеха на атаки и спасброски Ловкости, атаки по нему с преимуществом, повтор при каждом уроне; потом час отравлен', { pay: ITEM, save: { ab: 'con', dc: 14 } });
btn('faerie-dust', 'carried', 'Посыпать пыльцой', 'action', 'щепотка на существо, к100: 01–70 полёт 60 футов на 10 минут; 71–80 спасбросок Телосложения Сл 11 или без сознания на минуту; 81–90 спасбросок Мудрости Сл 11 или «Смятение»; 91–00 невидимость на час (кончается, если атакует, ранит или накладывает заклинание). Щепотка заменяет материальные компоненты заклинания очарования до 3 круга', { pay: ITEM, roll: '1d100' });
btn('dodecahedron-of-doom', 'held', 'Бросить додекаэдр', 'action', 'бросьте на 60 футов, прокатившись 10 футов, он даёт к12: 1–2 взрыв (все в 20 футах — спасбросок Ловкости Сл 13, 9к8 силовым полем, успех половина; кубик уничтожен), 3–4 «Свет», 5–6 «Луч холода» (+5) в случайное существо в 60 футах, 7–8 «Электрошок» (+5) первому, кто коснётся, 9–10 «Тьма» на 10 минут, 11–12 первый коснувшийся получает 1к10 временных хитов на час', { roll: '1d12' });
btn('hook-of-fishers-delight', 'carried', 'Поймать рыбу', 'special', 'крючок на леске в воде (куб 10 футов): в конце каждого часа к6, на 6 — рыба, её вид — к20: 1–10 сытная на день; 11–14 метнуть на 120 футов, цель — спасбросок Силы Сл 15 или сбита с ног; 15–18 летучая певчая рыба (2к4 часа); 19–20 сытная и 2к10 временных хитов. Раз до рассвета', { use: DAWN, roll: '1d20' });
btn('cauldron-of-plenty', 'carried', 'Сварить похлёбку', 'special', 'вода и минута помешивания: горячая похлёбка, галлон кормит четверых. Три раза до рассвета', { use: { n: 3, on: 'dawn' } });
btn('tankard-of-plenty', 'held', 'Наполнить кружку', 'free', 'по слову кружка наполняется тремя пинтами доброго дварфийского эля; трижды до рассвета', { use: { n: 3, on: 'dawn' } });
btn('green-copper-ewer', 'held', 'Наполнить вином', 'free', 'держа за ручку, прикажите: кувшин наполняется галлоном вина; снова после рассвета. Налитый яд он сам превращает в вино', { use: DAWN });
btn('chime-of-opening', 'held', 'Ударить в колокольчик', 'action', 'направьте на предмет в 120 футах, который можно открыть (дверь, крышка, замок): открывается один замок или засов, если до него долетает звук; когда их не осталось — сам предмет. После десятого раза колокольчик трескается', { pay: [{ charges: 1 }] });
put('chime-of-opening', [], { charges: { max: 10 } });
btn('dust-of-deliciousness', 'carried', 'Приправить', 'special', 'посыпать еду: вкус чудесный, но кто её съест, час с помехой на проверки и спасброски Мудрости. В баночке на шесть порций', { pay: [{ charges: 1 }] });
put('dust-of-deliciousness', [], { charges: { max: 6 } });
put('soul-coin', [], {
  charges: { max: 3 },
  when: 'carried',
  acts: [
    act('soul-coin', 'Высосать жизнь', 'action', 'тянете силу души из монеты: 1к10 временных хитов. Все три заряда потрачены — душа свободна, монета ржавеет и рассыпается', { pay: [{ charges: 1 }], thp: '1d10', tgt: { self: 'only' } }),
    act('soul-coin', 'Спросить душу', 'action', 'мысленный вопрос душе: она отвечает правдиво, коротко, только то, что знала при жизни', { pay: [{ charges: 1 }] }),
  ],
});
btn('orc-stone', 'worn', 'Призвать дух орка', 'action', 'в 30 футах появляется дух орка-вождя (блок вождя орков из Бестиария): понимает ваш язык, слушается, исчезает через 10 минут или при 0 хитов. После третьего раза камень рассыпается', { pay: [{ charges: 1 }] });
put('orc-stone', [], { charges: { max: 3 } });
btn('planar-key', 'held', 'Смена плана', 'action', 'касаясь ключа: «Смена плана», но только в одно место, к которому ключ привязан. Зарядов при находке 1к4 + 1 (лишние отметьте потраченными), не возвращаются; без зарядов ключ остаётся обычным', { spell: 'plane-shift', pay: [{ charges: 1 }] });
put('planar-key', [], { charges: { max: 5 } });
btn('cloak-of-invisibility', 'worn', 'Накинуть капюшон', 'action', 'вы невидимы вместе со всем, что несёте; снять капюшон — тоже действие. Всего 2 часа невидимости (по минуте), каждые 12 часов без использования возвращают час', { eff: { dur: 'disp', cond: ['invisible'] } });
btn('cap-of-water-breathing', 'worn', 'Воздушный пузырь', 'action', 'под водой скажите слово: пузырь воздуха вокруг головы, дышите нормально; держится, пока не скажете слово снова, не снимете шапку или не выйдете из воды', { eff: { dur: 'disp', mods: [{ k: 'breathe.water' }] } });
btn('breathing-bubble', 'worn', 'Дышать из пузыря', 'free', 'надетый как шлем пузырь держит час воздуха; весь воздух возвращается на рассвете', { use: DAWN, eff: { dur: '1 h', mods: [{ k: 'breathe.water' }] } });
btn('condensed-order', 'carried', 'Принять порошок', 'action', '8 часов невосприимчивы к искажению плоти демонической сукровицей и с преимуществом на спасброски от всего демонического', { pay: ITEM, eff: { dur: '8 h', mods: [{ k: 'adv.save', if: 'vs:fiend' }] } });
put('glowrune-pigment', [], {
  when: 'carried',
  acts: [
    act('glowrune-pigment', 'Руна пути', 'special', '10 минут нарисовать руну (баночка на руну, в наборе 1к4 + 2): 8 часов труднопроходимая местность не тратит лишнего перемещения. Одна руна за раз', { pay: ITEM, eff: { dur: '8 h' } }),
    act('glowrune-pigment', 'Руна жизни', 'special', '10 минут нарисовать: 10 временных хитов и 8 часов преимущество на спасброски от смерти', { pay: ITEM, thp: '10', tgt: { self: 'only' }, eff: { dur: '8 h', mods: [{ k: 'adv.death' }] } }),
    act('glowrune-pigment', 'Руна света', 'special', '10 минут нарисовать: 8 часов тёмное зрение 30 футов (уже есть — +30)', { pay: ITEM, eff: { dur: '8 h', mods: [{ k: 'sense.darkvision.or', v: 30 }] } }),
    act('glowrune-pigment', 'Руна горы', 'special', '10 минут нарисовать: 8 часов вас не сбить с ног и преимущество на спасброски Силы и Телосложения', { pay: ITEM, eff: { dur: '8 h', mods: [{ k: 'cimm.prone' }, { k: 'adv.save-str' }, { k: 'adv.save-con' }] } }),
    act('glowrune-pigment', 'Руна щита', 'special', '10 минут нарисовать: 8 часов преимущество на спасброски Ловкости от того, что наносит урон', { pay: ITEM, eff: { dur: '8 h', mods: [{ k: 'adv.save-dex', if: 'vs:damage' }] } }),
  ],
});
put('gauntlets-of-rage', [], {
  when: 'worn',
  acts: [act('gauntlets-of-rage', 'Ярость', 'free', 'после рукопашной атаки оружием — минуту ярость: заклинания и речь нельзя, невосприимчивы к очарованию и испугу. Каждый раз, нанеся урон, восстанавливаете 2к8 хитов и можете снять с себя одно состояние или закончить ярость', {
    when: 'attack', if: 'atk:melee & atk:weapon', use: REST,
    eff: {
      dur: '1 min',
      mods: [{ k: 'cimm.charmed' }, { k: 'cimm.frightened' }, { k: 'no.cast' }, { k: 'no.speech' }],
      acts: [
        { id: 'gauntlets-of-rage-heal', n: 'Ярость: лечение', cost: 'free', when: 'my-hit', heal: '2d8', tgt: { self: 'only' }, note: 'нанесли урон: восстанавливаете 2к8 хитов' },
        { id: 'gauntlets-of-rage-slot', n: 'Ярость: ячейка', cost: 'free', when: 'my-hit', if: 'atk:melee', pay: [{ slot: 'any' }], dmg: [{ d: '(slot)d6', t: 'necro' }], note: 'перед рукопашной атакой потратили ячейку: попадание — ещё 1к6 некротической энергией за каждый её круг' },
      ],
    },
  })],
});
btn('ring-of-regeneration', 'worn', '10 минут прошло', 'free', 'каждые 10 минут, если у вас не меньше 1 хита, вы восстанавливаете 1к6 хитов; потерянная часть тела отрастает за 1к6 + 1 дней. Нажмите, когда прошло 10 минут', { heal: '1d6', tgt: { self: 'only' } });
btn('ring-of-temporal-salvation', 'worn', 'Спасение временем', 'free', 'вы умерли: исчезаете и появляетесь в 5 футах, хиты 3к6 + Телосложение (максимум хитов поднимается, если меньше), истощение −1. Кольцо рассыпается', { when: 'zero', pay: ITEM, heal: '3d6 + mod.con', tgt: { self: 'only' } });
btn('ring-of-the-copycat', 'worn', 'Повторить заклинание', 'reaction', 'союзник в 60 футах накладывает заклинание, которое вы не можете, с материалами не дороже 10 зм: вы накладываете его же с его характеристикой, Сл и атакой, цель выбираете вы. Союзник не может наложить его до своего длинного отдыха', { when: 'see-cast' });
btn('clockwork-amulet', 'worn', 'Ровно десять', 'free', 'перед броском атаки: не бросайте к20, считайте, что выпало 10', { when: 'attack', use: DAWN });
btn('knife-of-stolen-resistance', 'held', 'Вырезать руну', 'action', 'руна на теле зверя, небожителя, дракона, феи или великана без сознания: 10 минут он умирает (спасает только «Исполнение желаний»), а вы получаете его сопротивления и невосприимчивость, пока он жив (что именно — скажет мастер)', { use: { n: 1, on: 'long' } });
btn('dark-shard-amulet', 'worn', 'Незнакомый заговор', 'action', 'попытка наложить заговор колдуна, который вы не знаете: проверка Интеллекта (Магия) Сл 10, успех — заклинание наложено, провал — действие потеряно. Амулет — фокусировка заклинаний колдуна', { use: { n: 1, on: 'long' } });
btn('hat-of-wizardry', 'worn', 'Незнакомый заговор', 'action', 'попытка наложить заговор волшебника, который вы не знаете: проверка Интеллекта (Магия) Сл 10, успех — заклинание наложено, провал — действие потеряно. Шляпа — фокусировка заклинаний волшебника', { use: { n: 1, on: 'long' } });
btn('mizzium-apparatus', 'worn', 'Незнакомое заклинание', 'action', 'заклинание из списка вашего класса, которого вы не знаете и не подготовили, ячейкой как обычно: перед результатом проверка Интеллекта (Магия) Сл 10 + 2 × круг ячейки; провал — случайное заклинание того же круга по таблице (выше 5 — таблица 5 круга). Заговор: Сл 10, провал — ничего. Аппарат — магическая фокусировка');
btn('luxon-beacon', 'carried', 'Частица возможности', 'special', 'коснуться маяка и минуту сосредоточиться: 8 часов вас сопровождает частица. Потратить её: при атаке, проверке или спасброске бросить лишний к20 и выбрать; или когда атакуют вас — бросить к20 и выбрать между ним и броском атакующего. Одна частица за раз', { use: DAWN });
btn('natures-mantle', 'worn', 'Слиться с местностью', 'bonus', 'в слабо заслонённой местности вы можете спрятаться бонусным действием, даже если на вас смотрят. Плащ — фокусировка заклинаний друида и следопыта');
btn('dispelling-stone', 'held', 'Бросить камень', 'action', 'бросок до 30 футов: камень взрывается сферой 10 футов, и все заклинания 5 круга и ниже в ней кончаются', { pay: ITEM });
btn('mystery-key', 'held', 'Попробовать ключ', 'action', 'вставьте в любой замок: 5 из 100, что откроет (выпало 1–5). Открыл — ключ исчезает', { roll: '1d100' });
btn('paper-bird', 'carried', 'Отправить птицу', 'special', 'напишите до 50 слов и назовите имя: лист складывается в бумажную птицу и летит к адресату на этом плане (иначе сгорает). Птица: 1 хит, КД 13, полёт 60 футов', { pay: ITEM });
btn('pressure-capsule', 'carried', 'Проглотить капсулу', 'action', 'проглотивший не замечает последствий плавания глубже 100 футов', { pay: ITEM });
btn('ascendant-dragon-vessel', 'held', 'Наполнить сосуд', 'bonus', 'пустой сосуд по слову наполняется: эль, оливковое масло, мёд, вино, виски, зелье лечения (обычное, большое, превосходное, высшее), лазания, огненного дыхания, полёта или драконьего величия. Зелье теряет силу, если его не выпить за 24 часа. Положите его в сумку кнопкой «Нашёл»', { use: DAWN });
btn('wakened-dragon-vessel', 'held', 'Наполнить сосуд', 'bonus', 'пустой сосуд по слову наполняется: эль, оливковое масло, мёд, вино, зелье лечения (обычное, большое, превосходное), лазания, огненного дыхания или полёта. Зелье теряет силу, если его не выпить за 24 часа', { use: DAWN });
btn('stirring-dragon-vessel', 'held', 'Наполнить сосуд', 'bonus', 'пустой сосуд по слову наполняется: эль, оливковое масло, мёд, зелье лечения (обычное или большое), лазания или огненного дыхания. Зелье теряет силу, если его не выпить за 24 часа', { use: DAWN });
btn('slumbering-dragon-vessel', 'held', 'Наполнить сосуд', 'bonus', 'пустой сосуд по слову наполняется: эль, оливковое масло, зелье лечения или лазания. Зелье теряет силу, если его не выпить за 24 часа', { use: DAWN });
btn('mirror-of-the-past', 'held', 'Взглянуть в прошлое', 'action', 'думая о предмете или существе, видите сцены его прошлого: правдиво, но случайно, туманно и вразнобой, до минуты', { use: DAWN });
btn('nightfall-pearl', 'worn', 'Призвать ночь', 'special', '10 минут: на 10 миль вокруг ночь, даже днём, на 24 часа (или пока не отмените действием, или пока не кончится настройка). Снова не раньше чем через 24 часа');
btn('ring-of-djinni-summoning', 'worn', 'Призвать джинна', 'action', 'по слову в 120 футах появляется джинн со Стихийного плана Воздуха: дружелюбен, слушается приказов на любом языке, пока вы держите концентрацию (до часа) или пока у него есть хиты. Снова не раньше чем через 24 часа; погиб джинн — кольцо теряет магию');
btn('living-gloves', 'worn', 'Владение перчаток', 'free', 'при настройке выберите одно: Ловкость рук, воровские инструменты, один вид ремесленных инструментов или один музыкальный инструмент. С выбранным — владение и двойной бонус мастерства. Две кнопки ниже ставят первые два выбора сами; инструмент — правкой листа. Снять перчатки и закончить настройку по своей воле нельзя');
put('living-gloves', [], {
  acts: [
    act('living-gloves', 'Перчатки: Ловкость рук', 'free', 'владение Ловкостью рук с двойным бонусом мастерства, пока вы настроены на перчатки', { eff: { dur: 'disp', mods: [{ k: 'skill.prof.sleight' }, { k: 'skill.exp.sleight' }] } }),
    act('living-gloves', 'Перчатки: воровские инструменты', 'free', 'владение воровскими инструментами с двойным бонусом мастерства, пока вы настроены на перчатки', { eff: { dur: 'disp', mods: [{ k: 'prof.tool.thieves-tools' }, { k: 'tool.exp.thieves-tools' }] } }),
  ],
});
btn('lords-ensemble', 'worn', 'Комплект в городе', 'free', 'только в городе, где носят этот наряд, и в его стоках, все три части вместе: шлем скрывает лицо и голос, вас не прочесть мыслями, ложь, мировоззрение и вид не узнать; амулет — как амулет защиты от обнаружения и поиска; мантия — как кольцо свободных действий', { eff: { dur: 'disp', mods: [{ k: 'immune.divination' }, { k: 'immune.mind-read' }, { k: 'immune.magic-slow' }] } });
btn('maddgoths-helm', 'worn', 'В замке', 'free', 'пока вы в замке волшебника, на его крыше или во дворе, у вас невосприимчивость ко всем видам урона. Вынесенный из замка шлем рассыпается', { eff: { dur: 'disp', mods: ['blunt', 'pierce', 'slash', 'fire', 'cold', 'elec', 'snd', 'acid', 'poi', 'necro', 'rad', 'psy', 'force'].map((t) => ({ k: `imm.${t}` })) } });

// ——— заряды без возврата у вещей, где сборщик не записал, когда они возвращаются ———
// (возврат зарядов «на рассвете» без формулы раньше возвращал всё; теперь у вещи без on заряды не возвращаются)
put('robe-of-stars', [], { charges: { max: 6, on: 'dusk', back: '1d6' } });
put('hazirawn', [], { charges: { max: 4, on: 'dawn', back: '1d4' } });
put('wand-of-viscid-globs', [], { charges: { max: 7, on: 'dawn', back: '1d6 + 1', last: [{ on: [1, 1], gone: true }] } });

/**
 * Вещи без механики для листа: лист кладёт их в сумку, надевает, настраивает, продаёт и показывает текст целиком.
 * Причина — коротко, почему считать нечего.
 * @type {Record<string, string>}
 */
export const TEXT_ONLY = {};
/** @param {string} why @param {string[]} ids */
const text = (why, ids) => { for (const id of ids) TEXT_ONLY[id] = why; };

text('сюжетная вещь или артефакт приключения: что она делает, решает мастер по ходу истории', [
  'amulet-of-harmony', 'prismatic-well', 'draakhorn', 'keystone-of-creation', 'stone-of-creation', 'mighty-servant-of-leuk-o', 'ruinstone',
  'deck-of-several-things', 'horned-ring', 'teleporter-ring', 'gravenhollow-compass-ring', 'horizon-puzzle-cube', 'jade-serpent-staff',
  'orcus-figurine', 'sekolahian-worshiping-statuette', 'hill-axe', 'saints-statuette', 'devastation-orb-of-air', 'devastation-orb-of-earth',
  'devastation-orb-of-fire', 'devastation-orb-of-water', 'telescopic-transporter', 'helm-of-the-scavenger', 'wheel-of-wind-and-water', 'wildspace-orrery',
]);
text('вещь чудовища (карги, мозгоеда, щитостража): у героя её свойство не работает', [
  'hag-eye', 'heartstone', 'soul-bag', 'mind-lash', 'shield-of-far-sight', 'mind-flayer-skull', 'masters-amulet', 'shield-guardian-amulet', 'vox-seeker',
]);
text('для скакуна или повозки, а не для героя', ['horseshoes-of-a-zephyr', 'horseshoes-of-speed', 'barding', 'saddle-of-the-cavalier']);
text('свет, звук или вид без чисел', [
  'everbright-lantern', 'candle-of-the-deep', 'strixhaven-pennant', 'moon-touched-sword', 'armor-of-gleaming', 'smoldering-armor', 'dread-helm',
  'dagger-of-guitar-solos', 'instrument-of-illusions', 'orb-of-gonging', 'shield-of-shouting', 'shiftweave', 'clothes-of-mending', 'thermal-cube',
  'coin-of-delving', 'moodmark-paint', 'pipe-of-remembrance', 'talking-doll', 'circlet-of-human-perfection', 'boots-of-false-tracks',
  'brooch-of-living-essence', 'hellfire-weapon', 'bottle-of-boundless-coffee',
  'lantern-of-tracking-aberrations', 'lantern-of-tracking-celestials', 'lantern-of-tracking-constructs', 'lantern-of-tracking-dragons',
  'lantern-of-tracking-elementals', 'lantern-of-tracking-fey', 'lantern-of-tracking-fiends', 'lantern-of-tracking-giants',
  'lantern-of-tracking-monstrosities', 'lantern-of-tracking-undead', 'pearl-of-undead-detection', 'portal-compass',
]);
text('бытовое свойство без броска: хранит, чинит, клеит, открывает только по слову мастера', [
  'bag-of-devouring', 'chest-of-preserving', 'infernal-puzzle-box', 'lock-of-trickery', 'enduring-spellbook', 'sovereign-glue', 'smokepowder',
  'nolzurs-marvelous-pigments', 'pot-of-awakening', 'pole-of-angling', 'keycharm', 'scribes-pen', 'wand-sheath', 'armblade', 'ersatz-eye',
  'prosthetic-limb', 'cast-off-armor', 'ruby-of-the-war-mage', 'ring-of-water-walking', 'charlatans-die', 'adamantine-weapon', 'silvered-weapon',
  'ioun-stone-sustenance', 'ioun-stone-language-knowledge', 'psi-crystal',
]);
text('создание голема: месяцы работы и десятки тысяч золотых, решает мастер', ['manual-of-clay-golems', 'manual-of-flesh-golems', 'manual-of-iron-golems', 'manual-of-stone-golems']);
text('при находке выпадает разновидность: у разновидностей свои кнопки', ['elemental-essence-shard', 'outer-essence-shard', 'deck-of-many-things']);
