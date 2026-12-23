// Бумажные правила для проверки формата: классы и подклассы.
// Чародей 1–20 (Дикая магия, Наследие драконьей крови), воин 1–20 (Мастер боевых искусств),
// друид 1–20 (Круг Луны до 6 уровня). Редакция 2014, числа сверены с dnd.su; тексты свои и короткие.
// Это примеры для тестов формата, не данные приложения: данные соберут D1/D2 со своей сверкой.

/** Колонка таблицы по уровням 1–20. @param {(k:number) => number} f */
const col = (f) => Array.from({ length: 20 }, (_, i) => f(i + 1));

export const common = [
  {
    id: 'asi', n: 'Увеличение характеристик', en: 'Ability Score Improvement', book: 'phb', srd: true,
    choose: [{ id: 'asi', n: '+2 к характеристикам или черта', from: { asi: true }, each: true }],
  },
];

// ——— Чародей ———

export const sorcerer = {
  id: 'sorcerer', n: 'Чародей', en: 'Sorcerer', book: 'phb', page: 99, srd: true,
  hd: 6, saves: ['con', 'cha'],
  prof: { armor: [], weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'light-crossbow'], tools: [] },
  skills: { n: 2, from: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'] },
  multi: { need: { score: { cha: 13 } } },
  equip: [
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
    { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
    { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'dagger', n: 2 },
  ],
  gold: '3d4 * 10',
  cast: { ab: 'cha', kind: 'known', slots: 'full', list: 'sorcerer', focus: 'arcane', ritual: false },
  cols: {
    cantrips: col((k) => (k >= 10 ? 6 : k >= 4 ? 5 : 4)),
    known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
    points: col((k) => (k >= 2 ? k : 0)),
  },
  levels: {
    1: ['spellcasting-sorcerer', 'sorcerous-origin', 'sorcerer-extra-spells'],
    2: ['font-of-magic'],
    3: ['metamagic'],
    4: ['asi', 'sorcerous-versatility'],
    5: ['magical-guidance'],
    8: ['asi'], 10: ['metamagic'], 12: ['asi'], 16: ['asi'], 17: ['metamagic'], 19: ['asi'],
    20: ['sorcerous-restoration'],
  },
  feats: [
    {
      id: 'spellcasting-sorcerer', n: 'Использование заклинаний',
      choose: [
        { id: 'sorcerer-cantrips', n: 'Заговоры', from: { spells: { lists: ['sorcerer'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
        { id: 'sorcerer-spells', n: 'Известные заклинания', from: { spells: { lists: ['sorcerer'], lvl: 'slot' } }, total: 'col.known', swap: 'level' },
      ],
    },
    { id: 'sorcerous-origin', n: 'Происхождение чародея', note: 'выбор подкласса: LevelEntry.sub на 1 уровне' },
    { id: 'sorcerer-extra-spells', n: 'Дополнительные заклинания чародея', book: 'tce', opt: 'tce', note: 'заклинания с пометкой listsOpt: sorcerer' },
    {
      id: 'font-of-magic', n: 'Источник магии',
      res: [{ id: 'sorcery-points', n: 'Единицы чародейства', max: 'col.points', on: 'long' }],
      acts: [
        { id: 'slot-to-points', n: 'Ячейка в единицы', cost: 'bonus', pay: [{ slot: 'any' }], hook: 'flexible-casting' },
        { id: 'points-to-slot', n: 'Единицы в ячейку', cost: 'bonus', pay: [{ res: 'sorcery-points', n: 'step(slot, 1:2, 2:3, 3:5, 4:6, 5:7)' }], hook: 'flexible-casting' },
      ],
    },
    {
      id: 'metamagic', n: 'Метамагия',
      choose: [{ id: 'metamagic', n: 'Варианты метамагии', from: { grp: 'metamagic' }, count: { 3: 2, 10: 1, 17: 1 }, swap: 'asi-tce' }],
    },
    { id: 'sorcerous-versatility', n: 'Универсальность чародея', book: 'tce', opt: 'tce', note: 'замены: swap asi-tce у заговоров и метамагии' },
    {
      id: 'magical-guidance', n: 'Волшебное указание', book: 'tce', opt: 'tce',
      acts: [{ id: 'magical-guidance', cost: 'free', when: 'fail-check', pay: [{ res: 'sorcery-points' }], note: 'перебросить к20 проверки' }],
    },
    { id: 'sorcerous-restoration', n: 'Чародейское восстановление', mods: [{ k: 'back.sorcery-points.short', v: 4 }] },
  ],
  sub: { n: 'Происхождение чародея', at: 1 },
};

const DRAGONS = [
  ['black', 'Чёрный', 'acid'], ['blue', 'Синий', 'elec'], ['brass', 'Латунный', 'fire'], ['bronze', 'Бронзовый', 'elec'],
  ['copper', 'Медный', 'acid'], ['gold', 'Золотой', 'fire'], ['green', 'Зелёный', 'poi'], ['red', 'Красный', 'fire'],
  ['silver', 'Серебряный', 'cold'], ['white', 'Белый', 'cold'],
];

export const wildMagic = {
  id: 'wild-magic', n: 'Дикая магия', en: 'Wild Magic', book: 'phb', page: 103, cls: 'sorcerer',
  levels: { 1: ['wild-magic-surge', 'tides-of-chaos'], 6: ['bend-luck'], 14: ['controlled-chaos'], 18: ['spell-bombardment'] },
  feats: [
    { id: 'wild-magic-surge', n: 'Волна дикой магии', hook: 'wild-surge' },
    {
      id: 'tides-of-chaos', n: 'Поток хаоса',
      acts: [{ id: 'tides-of-chaos', cost: 'free', use: { n: 1, on: ['long', 'surge'] }, eff: { dur: 'inst', mods: [{ k: 'adv.d20' }] }, hook: 'tides-of-chaos' }],
    },
    {
      id: 'bend-luck', n: 'Подчинение удачи',
      acts: [{ id: 'bend-luck', cost: 'reaction', when: 'other-roll', pay: [{ res: 'sorcery-points', n: 2 }], roll: '1d4', note: 'прибавить или вычесть' }],
    },
    { id: 'controlled-chaos', n: 'Контролируемый хаос', hook: 'controlled-chaos' },
    {
      id: 'spell-bombardment', n: 'Чародейская бомбардировка',
      acts: [{ id: 'spell-bombardment', cost: 'free', when: 'dmg-roll', use: { n: 1, on: 'each-turn' }, note: 'кость с наибольшим значением бросают ещё раз и прибавляют' }],
    },
  ],
};

/** @param {'awe'|'fear'} kind */
const presence = (kind) => ({
  id: `draconic-presence-${kind}`, n: kind === 'awe' ? 'Аура благоговения' : 'Аура страха', cost: 'action',
  pay: [{ res: 'sorcery-points', n: 5 }], range: 'self', area: { shape: 'emanation', size: 60 },
  save: { ab: 'wis' }, cond: [{ id: kind === 'awe' ? 'charmed' : 'frightened', dur: '1 min' }], eff: { dur: '1 min', conc: true },
});

export const draconic = {
  id: 'draconic-bloodline', n: 'Наследие драконьей крови', en: 'Draconic Bloodline', book: 'phb', page: 102, srd: true, cls: 'sorcerer',
  levels: { 1: ['dragon-ancestor', 'draconic-resilience'], 6: ['elemental-affinity'], 14: ['dragon-wings'], 18: ['draconic-presence'] },
  feats: [
    {
      id: 'dragon-ancestor', n: 'Драконий предок',
      choose: [{ id: 'draconic-ancestor', n: 'Вид дракона', from: { opts: DRAGONS.map(([id, n, dmg]) => ({ id, n, data: { dmg } })) } }],
      mods: [{ k: 'lang.draconic' }, { k: 'check.exp.cha', if: 'target:dragon' }],
    },
    { id: 'draconic-resilience', n: 'Драконья устойчивость', mods: [{ k: 'hp.max', v: 'clvl' }, { k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }] },
    {
      id: 'elemental-affinity', n: 'Родство со стихией',
      mods: [{ k: 'dmg.spell', v: 'mod.cha', if: 'type:$draconic-ancestor.dmg', once: 'cast' }],
      acts: [{
        id: 'elemental-affinity-res', n: 'Сопротивление стихии', cost: 'free', when: 'cast', if: 'type:$draconic-ancestor.dmg',
        pay: [{ res: 'sorcery-points' }], eff: { dur: '1 h', mods: [{ k: 'res.$draconic-ancestor.dmg' }] },
      }],
    },
    {
      id: 'dragon-wings', n: 'Драконьи крылья',
      acts: [{ id: 'dragon-wings', cost: 'bonus', if: 'armor:none', eff: { id: 'dragon-wings', dur: 'disp', mods: [{ k: 'speed.fly', v: 'speed.walk' }] } }],
    },
    { id: 'draconic-presence', n: 'Драконье присутствие', acts: [presence('awe'), presence('fear')] },
  ],
};

// ——— Воин ———

export const fighter = {
  id: 'fighter', n: 'Воин', en: 'Fighter', book: 'phb', page: 70, srd: true,
  hd: 10, saves: ['str', 'con'],
  prof: { armor: ['light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'], tools: [] },
  skills: { n: 2, from: ['acrobatics', 'animals', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] },
  multi: { need: { any: [{ str: 13 }, { dex: 13 }] }, prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] } },
  equip: [
    { or: [[{ id: 'chain-mail' }], [{ id: 'leather-armor' }, { id: 'longbow' }, { id: 'arrow', n: 20 }]] },
    { or: [[{ any: 'martial' }, { id: 'shield' }], [{ any: 'martial', n: 2 }]] },
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ id: 'handaxe', n: 2 }]] },
    { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
  ],
  gold: '5d4 * 10',
  levels: {
    1: ['fighting-style', 'second-wind'], 2: ['action-surge'], 3: ['martial-archetype'], 4: ['asi', 'martial-versatility'],
    5: ['extra-attack'], 6: ['asi'], 8: ['asi'], 9: ['indomitable'], 11: ['extra-attack'], 12: ['asi'], 13: ['indomitable'],
    14: ['asi'], 16: ['asi'], 17: ['action-surge', 'indomitable'], 19: ['asi'], 20: ['extra-attack'],
  },
  feats: [
    { id: 'fighting-style', n: 'Боевой стиль', choose: [{ id: 'fighter-style', n: 'Боевой стиль', from: { grp: 'fighting-style' }, swap: 'asi-tce' }] },
    { id: 'second-wind', n: 'Второе дыхание', acts: [{ id: 'second-wind', cost: 'bonus', use: { n: 1, on: 'short' }, tgt: { self: 'only' }, heal: '1d10 + clvl' }] },
    { id: 'action-surge', n: 'Всплеск действий', acts: [{ id: 'action-surge', cost: 'free', use: { n: 'step(clvl, 2:1, 17:2)', on: 'short' }, hook: 'action-surge', note: 'не больше раза за ход' }] },
    { id: 'martial-archetype', n: 'Воинский архетип', note: 'выбор подкласса: LevelEntry.sub на 3 уровне' },
    { id: 'martial-versatility', n: 'Универсальность воина', book: 'tce', opt: 'tce', note: 'замены: swap asi-tce у боевого стиля и приёмов' },
    { id: 'extra-attack', n: 'Дополнительная атака', mods: [{ k: 'attacks', v: 'step(clvl, 5:2, 11:3, 20:4)' }] },
    { id: 'indomitable', n: 'Упорный', acts: [{ id: 'indomitable', cost: 'free', when: 'fail-save', use: { n: 'step(clvl, 9:1, 13:2, 17:3)', on: 'long' }, note: 'перебросить проваленный спасбросок' }] },
  ],
  sub: { n: 'Воинский архетип', at: 3 },
};

export const battleMaster = {
  id: 'battle-master', n: 'Мастер боевых искусств', en: 'Battle Master', book: 'phb', page: 73, cls: 'fighter',
  levels: {
    3: ['combat-superiority', 'student-of-war'], 7: ['know-your-enemy', 'combat-superiority'], 10: ['improved-combat-superiority'],
    15: ['relentless-bm', 'combat-superiority'], 18: ['improved-combat-superiority'],
  },
  feats: [
    {
      id: 'combat-superiority', n: 'Превосходство в бою',
      mods: [{ k: 'x.sup_die', v: 'step(clvl, 3:8, 10:10, 18:12)' }, { k: 'x.sup_dc', v: '8 + pb + max(mod.str, mod.dex)' }],
      res: [{ id: 'superiority-dice', n: 'Кости превосходства', max: 'step(clvl, 3:4, 7:5, 15:6)', on: 'short', die: 'x.sup_die' }],
      choose: [{ id: 'maneuvers', n: 'Приёмы', from: { grp: 'maneuver' }, count: { 3: 3, 7: 2, 10: 2, 15: 2 }, swap: ['learn', 'asi-tce'] }],
    },
    { id: 'student-of-war', n: 'Ученик войны', choose: [{ id: 'student-of-war', n: 'Инструменты ремесленника', from: { tools: 'artisan' } }] },
    { id: 'know-your-enemy', n: 'Познай своего врага', acts: [{ id: 'know-your-enemy', cost: '1 min', note: 'узнать, сильнее ли существо в двух показателях' }] },
    { id: 'improved-combat-superiority', n: 'Улучшенное превосходство в бою', note: 'кость растёт: формула x.sup_die' },
    { id: 'relentless-bm', n: 'Неутомимость', acts: [{ id: 'relentless-bm', cost: 'auto', when: 'init', note: 'если костей превосходства нет — одна возвращается' }] },
  ],
};

// ——— Друид ———

const WILD_FORM = { kind: 'wild', from: { type: 'beast' }, cr: 'x.wild_cr', swim: 'x.wild_swim', fly: 'x.wild_fly', hours: 'clvl/2' };

export const druid = {
  id: 'druid', n: 'Друид', en: 'Druid', book: 'phb', page: 64, srd: true,
  hd: 8, saves: ['int', 'wis'],
  prof: {
    armor: ['light', 'medium', 'shield'],
    weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'],
    tools: ['herbalism-kit'],
  },
  skills: { n: 2, from: ['arcana', 'animals', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] },
  multi: { need: { score: { wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'] } },
  equip: [
    { or: [[{ id: 'shield' }], [{ any: 'simple' }]] },
    { or: [[{ id: 'scimitar' }], [{ any: 'simple-melee' }]] },
    { id: 'leather-armor' }, { id: 'explorers-pack' }, { any: 'druid-focus' },
  ],
  gold: '2d4 * 10',
  cast: { ab: 'wis', kind: 'prepared', slots: 'full', list: 'druid', focus: 'druid', ritual: 'prepared', prep: 'max(1, mod.wis + clvl)' },
  cols: { cantrips: col((k) => (k >= 10 ? 4 : k >= 4 ? 3 : 2)) },
  levels: {
    1: ['druidic', 'spellcasting-druid'], 2: ['wild-shape', 'druid-circle', 'wild-companion'],
    4: ['wild-shape', 'asi', 'cantrip-versatility'], 8: ['wild-shape', 'asi'], 12: ['asi'], 16: ['asi'],
    18: ['timeless-body', 'beast-spells'], 19: ['asi'], 20: ['archdruid'],
  },
  feats: [
    { id: 'druidic', n: 'Друидический язык', mods: [{ k: 'lang.druidic' }] },
    {
      id: 'spellcasting-druid', n: 'Использование заклинаний',
      choose: [{ id: 'druid-cantrips', n: 'Заговоры', from: { spells: { lists: ['druid'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' }],
    },
    {
      id: 'wild-shape', n: 'Дикий облик',
      mods: [{ k: 'x.wild_cr', v: 'step(clvl, 2:0.25, 4:0.5, 8:1)' }, { k: 'x.wild_swim', v: 'step(clvl, 4:1)' }, { k: 'x.wild_fly', v: 'step(clvl, 8:1)' }],
      res: [{ id: 'wild-shape', n: 'Дикий облик', max: 2, on: 'short' }],
      acts: [{ id: 'wild-shape', cost: 'action', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' }],
    },
    { id: 'druid-circle', n: 'Круг друидов', note: 'выбор подкласса: LevelEntry.sub на 2 уровне' },
    {
      id: 'wild-companion', n: 'Дикий спутник', book: 'tce', opt: 'tce',
      acts: [{ id: 'wild-companion', cost: 'action', pay: [{ res: 'wild-shape' }], spell: 'find-familiar', note: 'фамильяр-фея на часы, равные половине уровня друида' }],
    },
    { id: 'cantrip-versatility', n: 'Универсальность заговоров', book: 'tce', opt: 'tce', note: 'замена заговора: swap asi-tce' },
    { id: 'timeless-body', n: 'Безвременное тело', mods: [{ k: 'immune.aging' }] },
    { id: 'beast-spells', n: 'Заклинания зверя', mods: [{ k: 'cast.form' }] },
    { id: 'archdruid', n: 'Архидруид', hook: 'archdruid' },
  ],
  sub: { n: 'Круг друидов', at: 2 },
};

export const moon = {
  id: 'circle-of-the-moon', n: 'Круг Луны', en: 'Circle of the Moon', book: 'phb', page: 69, cls: 'druid',
  levels: { 2: ['combat-wild-shape', 'circle-forms'], 6: ['primal-strike', 'circle-forms'] },
  feats: [
    {
      id: 'combat-wild-shape', n: 'Боевой дикий облик',
      acts: [
        { id: 'wild-shape-bonus', n: 'Дикий облик бонусным действием', cost: 'bonus', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' },
        { id: 'moon-heal', n: 'Лечение ячейкой в облике', cost: 'bonus', if: 'form:wild', pay: [{ slot: 'any' }], tgt: { self: 'only' }, heal: '(slot)d8' },
      ],
    },
    { id: 'circle-forms', n: 'Формы круга', mods: [{ k: 'x.wild_cr', v: 'max(1, clvl/3)' }] },
    { id: 'primal-strike', n: 'Первобытный удар', mods: [{ k: 'atk.magic', if: 'form:wild' }] },
  ],
};

export const classes = [sorcerer, fighter, druid];
export const subclasses = [wildMagic, draconic, battleMaster, moon];
