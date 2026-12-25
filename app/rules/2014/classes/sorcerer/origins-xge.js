// Происхождения чародея из «Руководства Занатара обо всём»: Божественная душа, Теневая магия, Штормовое колдовство.
// Внесено заново из правил (тред D1), сверено с dnd.su (класс 101-sorcerer).

const SORC = 'sorcerer';

/** Все виды урона, кроме силового поля и излучения («Мрачная форма»). */
const NOT_FORCE_RAD = ['blunt', 'pierce', 'slash', 'fire', 'cold', 'elec', 'snd', 'acid', 'poi', 'necro', 'psy'];

/** Склонность «Божественной магии» → заклинание, которое она даёт. */
const AFFINITY = [
  ['good', 'Добро', 'Good', 'cure-wounds'],
  ['evil', 'Зло', 'Evil', 'inflict-wounds'],
  ['law', 'Закон', 'Law', 'bless'],
  ['chaos', 'Хаос', 'Chaos', 'bane'],
  ['neutral', 'Нейтралитет', 'Neutrality', 'protection-from-evil-and-good'],
];

/** @type {any} */
export const divineSoul = {
  id: 'divine-soul', n: 'Божественная душа', en: 'Divine Soul', book: 'xge', cls: SORC,
  levels: { 1: ['divine-magic', 'favored-by-the-gods'], 6: ['empowered-healing'], 14: ['otherworldly-wings'], 18: ['unearthly-recovery'] },
  feats: [
    {
      // Новые заговоры и заклинания чародея можно брать и из списка жреца (они становятся заклинаниями чародея).
      // Склонность даёт ещё одно заклинание вне лимита; заменить его можно только заклинанием жреца
      // и только обычной заменой чародея (with): одна замена за уровень на всё, круг — любой, на который есть ячейки.
      id: 'divine-magic', n: 'Божественная магия', en: 'Divine Magic',
      mods: [{ k: 'pool.sorcerer-cantrips', v: 'cleric' }, { k: 'pool.sorcerer-spells', v: 'cleric' }],
      choose: [{
        id: 'divine-affinity', n: 'Склонность',
        from: { opts: AFFINITY.map(([id, n, en, spell]) => ({ id, n, en, spells: [{ id: spell, how: 'known', cls: SORC, swap: { lists: ['cleric'], with: 'sorcerer-spells' } }] })) },
      }],
    },
    {
      // Провалил спасбросок или промахнулся атакой: +2к4 к результату. Раз до короткого или продолжительного отдыха.
      id: 'favored-by-the-gods', n: 'Любимчик богов', en: 'Favored by the Gods',
      acts: [{ id: 'favored-by-the-gods', cost: 'free', when: ['fail-save', 'miss'], use: { n: 1, on: 'short' }, roll: '2d4', hook: 'add-to-roll', note: 'прибавить к проваленному спасброску или промаху' }],
    },
    {
      // Вы или союзник в 5 футах бросаете кости лечения заклинанием: 1 единица — перебросить сколько угодно костей один раз.
      // Раз в ход, если вы не недееспособны.
      id: 'empowered-healing', n: 'Усиленное лечение', en: 'Empowered Healing',
      acts: [{
        id: 'empowered-healing', cost: 'free', when: 'heal-roll', range: 5, use: { n: 1, on: 'each-turn' },
        pay: [{ res: 'sorcery-points', n: 1 }], alter: [{ k: 'heal.reroll', v: 'any' }], note: 'перебрасываются кости ниже среднего, новое выпавшее берётся всегда; раз в ход',
      }],
    },
    {
      // Бонусным действием призрачные крылья: полёт 30 футов, пока не отпустите, не станете недееспособны или не умрёте.
      id: 'otherworldly-wings', n: 'Крылья из другого мира', en: 'Otherworldly Wings',
      acts: [{ id: 'otherworldly-wings', cost: 'bonus', eff: { id: 'otherworldly-wings', dur: 'disp', end: 'incapacitated', quit: 'bonus', mods: [{ k: 'speed.fly', v: 30 }] }, note: 'исчезают, если вы недееспособны или умерли; убрать — бонусным действием' }],
    },
    {
      // Бонусным действием, если хитов меньше половины максимума: восстановить половину максимума. Раз до продолжительного отдыха.
      id: 'unearthly-recovery', n: 'Неземное восстановление', en: 'Unearthly Recovery',
      acts: [{ id: 'unearthly-recovery', cost: 'bonus', if: 'hp:under', use: { n: 1, on: 'long' }, tgt: { self: 'only' }, heal: 'hp.max / 2' }],
    },
  ],
};

/** @type {any} */
export const shadowMagic = {
  id: 'shadow-magic', n: 'Теневая магия', en: 'Shadow Magic', book: 'xge', cls: SORC,
  levels: { 1: ['eyes-of-the-dark', 'strength-of-the-grave'], 6: ['hound-of-ill-omen'], 14: ['shadow-walk'], 18: ['umbral-form'] },
  feats: [
    {
      // Тёмное зрение 120 футов. С 3 уровня — «Тьма» вне лимита; можно наложить ячейкой или за 2 единицы,
      // и тогда вы видите сквозь эту тьму.
      id: 'eyes-of-the-dark', n: 'Глаза тьмы', en: 'Eyes of the Dark',
      mods: [{ k: 'sense.darkvision', v: 120 }],
      spells: [{
        id: 'darkness', how: 'known', cls: SORC, at: 3,
        payAlt: [{ res: 'sorcery-points', n: 2 }], alter: [{ k: 'caster.sees', if: 'pay:alt' }],
      }],
    },
    {
      // Урон опустил хиты до 0: спасбросок Харизмы Сл 5 + полученный урон; успех — 1 хит.
      // Не от излучения и не от критического попадания. После успеха — только после продолжительного отдыха.
      id: 'strength-of-the-grave', n: 'Сила могилы', en: 'Strength of the Grave',
      acts: [{
        id: 'strength-of-the-grave', cost: 'auto', when: 'zero', if: '!type:rad', noCrit: true, save: { ab: 'cha', dc: '5 + dmg' },
        use: { n: 1, on: 'long' }, hook: 'relentless', note: 'не срабатывает от критического попадания; использование тратится только при успехе',
      }],
    },
    {
      // Бонусным действием, 3 единицы: гончая (лютый волк) на цель в 120 футах; временные хиты — половина уровня чародея;
      // 5 минут, пока у гончей или цели не 0 хитов.
      id: 'hound-of-ill-omen', n: 'Гончая дурного знамения', en: 'Hound of Ill Omen',
      acts: [{
        id: 'hound-of-ill-omen', cost: 'bonus', pay: [{ res: 'sorcery-points', n: 3 }], range: 120,
        summon: { creature: 'dire-wolf', thp: 'clvl / 2', turn: 'own-init' }, eff: { id: 'hound-of-ill-omen', dur: '5 min' },
        note: 'Средняя, монстр; появляется в 30 футах от цели; идёт и атакует только цель; проходит сквозь существ и предметы (5 урона силовым полем, если кончила ход внутри); пока гончая в 5 футах от цели, цель с помехой спасается от ваших заклинаний',
      }],
    },
    {
      // В тусклом свете или темноте бонусным действием телепорт до 120 футов в видимое место, тоже в тусклом свете или темноте.
      id: 'shadow-walk', n: 'Хождение по теням', en: 'Shadow Walk',
      acts: [{ id: 'shadow-walk', cost: 'bonus', if: 'light:dim|dark', range: 120, tags: ['teleport'], note: 'куда — тоже в тусклый свет или темноту' }],
    },
    {
      // Бонусным действием, 6 единиц: минута теневой формы — сопротивление всему урону, кроме силового поля и излучения.
      id: 'umbral-form', n: 'Мрачная форма', en: 'Umbral Form',
      acts: [{
        id: 'umbral-form', cost: 'bonus', pay: [{ res: 'sorcery-points', n: 6 }],
        eff: { id: 'umbral-form', dur: '1 min', end: 'incapacitated', quit: 'bonus', mods: NOT_FORCE_RAD.map((t) => ({ k: `res.${t}` })) },
        note: 'проходит сквозь существ и предметы как по труднопроходимой местности (5 урона силовым полем, если закончили ход внутри); отменить — бонусным действием; кончается, если вы недееспособны',
      }],
    },
  ],
};

/** @type {any} */
export const stormSorcery = {
  id: 'storm-sorcery', n: 'Штормовое колдовство', en: 'Storm Sorcery', book: 'xge', cls: SORC,
  levels: { 1: ['wind-speaker', 'tempestuous-magic'], 6: ['heart-of-the-storm', 'storm-guide'], 14: ['storms-fury'], 18: ['wind-soul'] },
  feats: [
    // Первичный язык (понимает и диалекты: акван, ауран, игнан, терран).
    { id: 'wind-speaker', n: 'Уста ветра', en: 'Wind Speaker', mods: [{ k: 'lang.primordial' }], note: 'понимает диалекты: акван, ауран, игнан, терран' },
    {
      // Прямо перед или сразу после заклинания 1 круга и выше, в свой ход, бонусным действием — отлететь на 10 футов.
      id: 'tempestuous-magic', n: 'Бурная магия', en: 'Tempestuous Magic',
      acts: [{ id: 'tempestuous-magic', cost: 'bonus', when: 'cast', if: 'lvl:1 & turn:own', range: 'self', note: 'отлететь до 10 футов без провоцированных атак' }],
    },
    {
      // Сопротивление звуку и электричеству. Начали накладывать заклинание 1+ круга со звуком или электричеством —
      // существа по выбору в 10 футах получают урон звуком или электричеством, равный половине уровня чародея.
      id: 'heart-of-the-storm', n: 'Сердце шторма', en: 'Heart of the Storm',
      mods: [{ k: 'res.snd' }, { k: 'res.elec' }],
      acts: [{
        id: 'heart-of-the-storm', cost: 'auto', when: 'cast', if: 'lvl:1 & type:snd|elec',
        range: 'self', area: { shape: 'emanation', size: 10 }, dmg: [{ d: 'clvl / 2', t: ['snd', 'elec'] }],
        note: 'только существа по выбору, которых видите; вид урона выбирают каждый раз',
      }],
    },
    {
      // Идёт дождь — действием остановить его в сфере 20 футов вокруг себя (вернуть — бонусным действием).
      // Ветрено — каждый раунд бонусным действием выбрать направление ветра в сфере 100 футов до конца следующего хода.
      id: 'storm-guide', n: 'Управление штормом', en: 'Storm Guide',
      acts: [
        { id: 'storm-guide-rain', n: 'Остановить дождь', cost: 'action', range: 'self', area: { shape: 'sphere', size: 20 }, eff: { id: 'storm-guide-rain', dur: 'disp', quit: 'bonus' }, note: 'дождь не идёт в 20 футах вокруг вас; закончить — бонусным действием' },
        { id: 'storm-guide-wind', n: 'Повернуть ветер', cost: 'bonus', range: 'self', area: { shape: 'sphere', size: 100 }, eff: { id: 'storm-guide-wind', dur: 'next-turn-end' }, note: 'ветер в 100 футах вокруг вас дует, куда вы скажете, до конца вашего следующего хода; скорость ветра не меняется' },
      ],
    },
    {
      // Попали рукопашной атакой — реакцией урон электричеством, равный уровню чародея; спасбросок Силы против Сл заклинаний
      // только от отталкивания на 20 футов (урон проходит всегда).
      id: 'storms-fury', n: 'Ярость шторма', en: "Storm's Fury",
      acts: [{ id: 'storms-fury', cost: 'reaction', when: 'hit-melee', dmg: [{ d: 'clvl', t: 'elec' }], save: { ab: 'str', full: true }, note: 'при провале атакующего отталкивает на 20 футов' }],
    },
    {
      // Иммунитет к звуку и электричеству, магический полёт 60 футов. Действием: своя скорость полёта 30 на час и
      // 3 + Харизма существ в 30 футах получают полёт 30 на час. Раз до короткого или продолжительного отдыха.
      id: 'wind-soul', n: 'Душа ветра', en: 'Wind Soul',
      mods: [{ k: 'imm.snd' }, { k: 'imm.elec' }, { k: 'speed.fly', v: 60, if: '!act:wind-soul' }, { k: 'speed.fly', v: 30, if: 'act:wind-soul' }],
      acts: [{
        id: 'wind-soul', cost: 'action', use: { n: 1, on: 'short' }, range: 30, tgt: { n: '3 + mod.cha' },
        eff: { id: 'wind-soul', dur: '1 h', mods: [{ k: 'speed.fly', v: 30 }] }, note: 'ваша скорость полёта на этот час 30 футов',
      }],
    },
  ],
};
