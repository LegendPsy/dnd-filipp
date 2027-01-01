// Помощники проверок данных правил (тред D1).
// Пока заклинаний, вещей, рас и существ в rules/2014 нет (их вносят следующие треды), проверка ссылок идёт
// на «подставном» наборе: настоящий чародей из rules/2014 + бумажные записи формата (tests/format/paper/)
// + учебные заклинания-заглушки, чтобы чародею было из чего выбирать на всех кругах 1–9.

import { rules2014 } from '../../rules/2014/index.js';
import { paperRules } from '../format/paper/rules.js';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan, classSlots } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { SKILLS } from '../../engine/format/dict.js';

/** Сколько учебных заклинаний чародея на каждом круге (хватает на 15 известных и замены). */
const FIX_PER_LVL = 8;

/** Учебные заклинания-заглушки: tst-<круг>-<n>, список чародея, без механики. */
export function fixtureSpells() {
  /** @type {any[]} */
  const out = [];
  for (let lvl = 0; lvl <= 9; lvl++) {
    for (let i = 1; i <= FIX_PER_LVL; i++) {
      out.push({ id: `tst-${lvl}-${i}`, n: `Учебное ${lvl}.${i}`, book: 'phb', lvl, school: 'evocation', time: 'action', range: 60, comp: 'VS', dur: 'inst', lists: ['sorcerer', 'druid', 'wizard', 'cleric', 'warlock', 'ranger', 'bard', 'artificer'] });
    }
  }
  return out;
}

/**
 * Заклинания из таблицы волн дикой магии, которых нет среди бумажных: вписаны руками по «Книге игрока» 2014
 * (круг, школа, время, дальность, длительность, концентрация, цель) — только для проверок, пока их не внесёт D2.
 */
export function surgeSpells() {
  const b = { book: 'phb', srd: true, time: 'action' };
  return [
    { ...b, id: 'grease', n: 'Скольжение', lvl: 1, school: 'conjuration', range: 60, comp: 'VSM', dur: '1 min', lists: ['wizard'], area: { shape: 'square', size: 10 }, save: { ab: 'dex' }, cond: [{ id: 'prone' }] },
    { ...b, id: 'fog-cloud', n: 'Туманное облако', lvl: 1, school: 'conjuration', range: 120, comp: 'VS', dur: '1 h', conc: true, lists: ['druid', 'ranger', 'sorcerer', 'wizard'], area: { shape: 'sphere', size: 20 } },
    { ...b, id: 'levitate', n: 'Левитация', lvl: 2, school: 'transmutation', range: 60, comp: 'VSM', dur: '10 min', conc: true, lists: ['sorcerer', 'wizard'], tgt: { n: 1 }, save: { ab: 'con' } },
    { ...b, id: 'mirror-image', n: 'Отражения', lvl: 2, school: 'illusion', range: 'self', comp: 'VS', dur: '1 min', lists: ['sorcerer', 'warlock', 'wizard'] },
    { ...b, id: 'fly', n: 'Полёт', lvl: 3, school: 'transmutation', range: 'touch', comp: 'VSM', dur: '10 min', conc: true, lists: ['sorcerer', 'warlock', 'wizard'], tgt: { n: 'slot - 2' }, eff: { dur: '10 min', conc: true, mods: [{ k: 'speed.fly', v: 60 }] } },
    { ...b, id: 'polymorph', n: 'Превращение', lvl: 4, school: 'transmutation', range: 60, comp: 'VSM', dur: '1 h', conc: true, lists: ['bard', 'druid', 'sorcerer', 'wizard'], tgt: { n: 1 }, save: { ab: 'wis' } },
  ];
}

/**
 * Заклинания друида, на которые ссылаются круги, но которых ещё нет в rules/2014/spells (их внесёт тред заклинаний друида).
 * Круг — по таблицам заклинаний круга; здесь только заглушки без механики, чтобы подставной набор проходил проверку.
 * Как только заклинание внесено по-настоящему, mergeSpells берёт настоящее, а id надо вычеркнуть отсюда и из PENDING.
 */
export const DRUID_SPELLS_LATER = {};

/** Заклинания списка волшебника, которых не было у чародея, друида и рас (тред волшебника, F3), по кругам. */
export const WIZARD_SPELLS = {
  0: ['toll-the-dead'],
  1: ['cause-fear', 'frost-fingers', 'illusory-script', 'jims-magic-missile', 'snare', 'tashas-hideous-laughter'],
  2: ['continual-flame', 'flock-of-familiars', 'gentle-repose', 'gift-of-gab', 'jims-glowing-coin', 'melfs-acid-arrow', 'nystuls-magic-aura', 'ray-of-enfeeblement', 'rope-trick', 'skywrite'],
  3: ['animate-dead', 'bestow-curse', 'fast-friends', 'feign-death', 'galders-tower', 'glyph-of-warding', 'leomunds-tiny-hut', 'life-transference', 'magic-circle', 'remove-curse', 'spirit-shroud', 'summon-fey', 'summon-lesser-demons', 'summon-shadowspawn', 'summon-undead', 'tiny-servant', 'wall-of-sand'],
  4: ['conjure-minor-elementals', 'divination', 'elemental-bane', 'fabricate', 'galders-speedy-courier', 'leomunds-secret-chest', 'locate-creature', 'mordenkainens-faithful-hound', 'mordenkainens-private-sanctum', 'otilukes-resilient-sphere', 'phantasmal-killer', 'summon-elemental', 'summon-greater-demon'],
  5: ['contact-other-plane', 'create-spelljamming-helm', 'danse-macabre', 'dawn', 'dream', 'geas', 'infernal-calling', 'modify-memory', 'negative-energy-flood', 'planar-binding', 'scrying', 'steel-wind-strike', 'transmute-rock'],
  6: ['contingency', 'create-homunculus', 'create-undead', 'drawmijs-instant-summons', 'guards-and-wards', 'magic-jar', 'ottos-irresistible-dance', 'programmed-illusion', 'soul-cage', 'summon-fiend', 'tensers-transformation', 'wall-of-ice'],
  7: ['create-magen', 'forcecage', 'mirage-arcane', 'mordenkainens-magnificent-mansion', 'mordenkainens-sword', 'project-image', 'sequester', 'simulacrum', 'symbol'],
  8: ['antimagic-field', 'antipathy-sympathy', 'clone', 'control-weather', 'feeblemind', 'illusory-dragon', 'maddening-darkness', 'maze', 'mighty-fortress', 'mind-blank', 'telepathy'],
  9: ['astral-projection', 'foresight', 'imprisonment', 'invulnerability', 'prismatic-wall', 'shapechange', 'true-polymorph', 'weird'],
};
/** Все id из WIZARD_SPELLS. */
export const WIZARD_IDS = Object.values(WIZARD_SPELLS).flat();

/**
 * Заклинания, внесённые тредом жреца (F3): список жреца всех книг 2014, которых не было, доменные заклинания других списков
 * и последние заглушки друида (Призыв животных, Единение с природой), по кругам.
 */
export const CLERIC_SPELLS = {
  0: ['resistance', 'word-of-radiance'],
  1: ['ceremony', 'divine-favor', 'healing-word', 'heroism', 'shield-of-faith'],
  2: ['barkskin', 'find-traps', 'heat-metal', 'moonbeam', 'prayer-of-healing', 'protection-from-poison', 'silence', 'spiritual-weapon', 'warding-bond', 'zone-of-truth'],
  3: ['call-lightning', 'conjure-animals', 'create-food-and-water', 'crusaders-mantle', 'elemental-weapon', 'mass-healing-word', 'meld-into-stone', 'motivational-speech', 'plant-growth', 'wind-wall'],
  4: ['aura-of-life', 'aura-of-purity', 'grasping-vine', 'guardian-of-faith'],
  5: ['commune', 'commune-with-nature', 'contagion', 'destructive-wave', 'dispel-evil-and-good', 'hallow', 'holy-weapon', 'mass-cure-wounds', 'raise-dead', 'summon-celestial', 'tree-stride'],
  6: ['blade-barrier', 'find-the-path', 'forbiddance', 'harm', 'heal', 'heroes-feast', 'planar-ally', 'word-of-recall'],
  7: ['conjure-celestial', 'divine-word', 'regenerate', 'resurrection', 'temple-of-the-gods'],
  8: ['holy-aura'],
  9: ['mass-heal', 'power-word-heal', 'true-resurrection'],
};
/** Все id из CLERIC_SPELLS. */
export const CLERIC_IDS = Object.values(CLERIC_SPELLS).flat();

/**
 * Заклинания, внесённые тредом колдуна (F1): список колдуна всех книг 2014, которых не было, и три кары Ведьмовского клинка
 * (расширенный список покровителя), по кругам.
 */
export const WARLOCK_SPELLS = {
  0: ['eldritch-blast', 'magic-stone'],
  1: ['wrathful-smite'],
  4: ['shadow-of-moil', 'staggering-smite'],
  5: ['banishing-smite'],
  6: ['conjure-fey'],
  8: ['glibness'],
};
/** Все id из WARLOCK_SPELLS. */
export const WARLOCK_IDS = Object.values(WARLOCK_SPELLS).flat();

/**
 * Заклинания, внесённые тредом паладина (F1): список паладина всех книг 2014, которых не было, и «Опутывающий удар»
 * клятвы Древних (список следопыта), по кругам.
 */
export const PALADIN_SPELLS = {
  1: ['compelled-duel', 'ensnaring-strike', 'thunderous-smite'],
  2: ['find-steed'],
  3: ['blinding-smite'],
  4: ['find-greater-steed'],
};
/** Все id из PALADIN_SPELLS. */
export const PALADIN_IDS = Object.values(PALADIN_SPELLS).flat();

/** Заклинания, внесённые тредом следопыта (F1): список следопыта всех книг 2014, которых не было, по кругам. */
export const RANGER_SPELLS = {
  1: ['hail-of-thorns', 'beast-bond', 'zephyr-strike'],
  2: ['animal-messenger', 'beast-sense', 'cordon-of-arrows', 'locate-animals-or-plants', 'healing-spirit', 'summon-beast'],
  3: ['conjure-barrage', 'lightning-arrow', 'speak-with-plants'],
  4: ['conjure-woodland-beings', 'guardian-of-nature'],
  5: ['conjure-volley', 'swift-quiver', 'wrath-of-nature'],
};
/** Все id из RANGER_SPELLS. */
export const RANGER_IDS = Object.values(RANGER_SPELLS).flat();

/** Заклинания, внесённые тредом барда: из списка барда всех книг 2014 не было только «Пробуждения разума» (оно и у друида). */
export const BARD_SPELLS = { 5: ['awaken'] };
/** Все id из BARD_SPELLS. */
export const BARD_IDS = Object.values(BARD_SPELLS).flat();

/** Заклинания, внесённые тредом изобретателя: из списка изобретателя «Котла Таши» не было только «Тернового кнута» (он и у друида). */
export const ARTIFICER_SPELLS = { 0: ['thorn-whip'] };
/** Все id из ARTIFICER_SPELLS. */
export const ARTIFICER_IDS = Object.values(ARTIFICER_SPELLS).flat();

/** Заклинания, внесённые тредом проклятых и особых вещей (И9): их накладывают вещи, а в правилах их не было. */
export const ITEM_SPELLS = { 0: ['shillelagh'], 2: ['fortunes-favor'], 3: ['pulse-wave'], 4: ['giant-insect', 'gravity-sinkhole'], 6: ['wall-of-thorns', 'transport-via-plants'], 8: ['tsunami'] };
/** Заклинания друида, которых не хватало (сверка заклинаний, 2026-12-24): проверка в spell-targets.test.js. */
export const DRUID_SPELLS = { 0: ['primal-savagery'], 5: ['reincarnate', 'maelstrom'], 6: ['wind-walk', 'bones-of-the-earth', 'druid-grove', 'primordial-ward'], 8: ['animal-shapes'], 9: ['storm-of-vengeance'] };
/** Чего не хватало по последней сверке (шаг 6а): дунамантия EGW, «Кодирование мыслей» и «Связанные знаки»; проверка в final-missing-origins.test.js. */
export const LAST_SPELLS = {
  0: ['sapping-sting', 'encode-thoughts'], 1: ['gift-of-alacrity', 'magnify-gravity'], 2: ['immovable-object', 'wristpocket'], 3: ['linked-glyphs'], 5: ['temporal-shunt'],
  6: ['gravity-fissure'], 7: ['tether-essence'], 8: ['dark-star', 'reality-break'], 9: ['ravenous-void', 'time-ravage'],
};
/** Все id из ITEM_SPELLS, DRUID_SPELLS и LAST_SPELLS. */
export const ITEM_SPELL_IDS = [...Object.values(ITEM_SPELLS), ...Object.values(DRUID_SPELLS), ...Object.values(LAST_SPELLS)].flat();

/** Заглушки заклинаний друида из DRUID_SPELLS_LATER. */
export function druidLaterSpells() {
  return Object.entries(DRUID_SPELLS_LATER).flatMap(([lvl, ids]) => ids.map((id) => ({
    id, n: `Позже: ${id}`, book: 'phb', lvl: Number(lvl), school: 'divination', time: 'action', range: 60, comp: 'VS', dur: 'inst', lists: ['druid'],
  })));
}

/** Существа, на которые ссылаются классы, но которых ещё нет в rules/2014/creatures: заглушки для проверки ссылок. */
export const CREATURES_LATER = [];

/** Заглушки существ (элементали ПО 5, зомби, дух дикого огня) — только чтобы ссылки классов проходили проверку. */
export function laterCreatures() {
  return CREATURES_LATER.map((id) => ({
    id, n: `Позже: ${id}`, book: 'mm', size: 'large', type: 'elemental', align: 'n', ac: 15, hp: '12d10 + 36', hpAvg: 102,
    speed: { walk: 30 }, ab: { str: 18, dex: 14, con: 16, int: 6, wis: 10, cha: 6 }, senses: { pp: 10 }, cr: 5, xp: 1800,
    actions: [{ id: `${id}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }] }],
  }));
}

/** Склеить заклинания: настоящие (rules/2014) главнее, остальные добавляются, только если такого id ещё нет. @param {any[][]} lists */
function mergeSpells(...lists) {
  /** @type {Map<string, any>} */
  const out = new Map();
  for (const list of lists) for (const s of list) if (!out.has(s.id)) out.set(s.id, s);
  return [...out.values()];
}

/** Настоящий чародей + бумажные заклинания, вещи, существа, расы, предыстории + заглушки. @returns {any} */
export function standInBundle() {
  const real = rules2014();
  const paper = paperRules();
  // копии волшебных вещей изобретателя: действие кладёт саму вещь (eff.gives), она должна быть в наборе
  // и вещи, в которые вливание можно влить (eff.on.ids)
  const gives = new Set(real.options.flatMap((/** @type {any} */ o) => [...(o.acts || []), ...(o.choose || []).flatMap((/** @type {any} */ x) => (x.from.opts || []).flatMap((/** @type {any} */ y) => y.acts || []))].map((/** @type {any} */ a) => a.eff?.gives).concat((o.acts || []).flatMap((/** @type {any} */ a) => a.eff?.on?.ids || [])).filter(Boolean)));
  // и то, из чего эти вещи сделаны (сфера, палочка)
  for (const x of real.items) if (gives.has(x.id)) for (const b of [x.base?.of].flat().filter(Boolean)) gives.add(b);
  return {
    ...real,
    races: paper.races, backgrounds: paper.backgrounds,
    // метамагия тратит и запас «Адепта метамагии»: без самой черты этот запас некому назвать
    feats: [...paper.feats, ...real.feats.filter((/** @type {any} */ x) => x.id === 'metamagic-adept' && !paper.feats.some((/** @type {any} */ p) => p.id === x.id))],
    // бумажные вещи главнее; из настоящих — только тех, которых на бумаге нет: оружие (владение Песни клинка) и снаряжение волшебника
    items: [...paper.items, ...real.items.filter((/** @type {any} */ x) => (gives.has(x.id) || x.cat === 'weapon' || x.cat === 'ammo' || x.cat === 'tool' || ['scholars-pack', 'spellbook', 'priests-pack', 'scale-mail', 'studded-leather-armor', 'spiked-armor', 'quiver', 'dungeoneers-pack', 'leather-armor', 'thieves-tools', 'burglars-pack', 'explorers-pack', 'disguise-kit', 'poisoners-kit', 'forgery-kit', 'diplomats-pack', 'entertainers-pack'].includes(x.id)) && !paper.items.some((/** @type {any} */ p) => p.id === x.id))
      .map((/** @type {any} */ x) => {
        const { contains, ...rest } = x;
        // расы и предыстории здесь бумажные: ограничения настройки по ним сверять не с чем
        if (rest.magic?.by?.race || rest.magic?.by?.bg) { const { race, bg, ...by } = rest.magic.by; const { by: _, ...m } = rest.magic; rest.magic = Object.keys(by).length ? { ...m, by } : m; }
        return rest;
      })],
    // бумажные существа главнее (на них посчитаны сценарии), настоящие — те, которых на бумаге нет
    creatures: [...paper.creatures, ...real.creatures.filter((/** @type {any} */ x) => !paper.creatures.some((/** @type {any} */ p) => p.id === x.id)), ...laterCreatures()],
    spells: mergeSpells(real.spells, paper.spells, surgeSpells(), druidLaterSpells(), fixtureSpells()),
  };
}

/** Таблица «Ячейки полного заклинателя» из книги (уровень → ячейки кругов 1–9), сверено с таблицей чародея на dnd.su. */
export const SLOTS_BOOK = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Магия договора по таблице «Колдун» (PHB 2014 стр. 106): уровень → [ячеек, круг ячеек]. */
export const PACT_BOOK = [
  [1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5],
  [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5],
];

/**
 * Таблица «Чародей» из книги по уровням 1–20 (переписана глазами с dnd.su, класс 101-sorcerer):
 * бонус мастерства, единицы чародейства, известные заговоры, известные заклинания.
 */
export const SORC_BOOK = [
  // ур, бм, ед, загов, закл
  [1, 2, 0, 4, 2], [2, 2, 2, 4, 3], [3, 2, 3, 4, 4], [4, 2, 4, 5, 5], [5, 3, 5, 5, 6],
  [6, 3, 6, 5, 7], [7, 3, 7, 5, 8], [8, 3, 8, 5, 9], [9, 4, 9, 5, 10], [10, 4, 10, 6, 11],
  [11, 4, 11, 6, 12], [12, 4, 12, 6, 12], [13, 5, 13, 6, 13], [14, 5, 14, 6, 13], [15, 5, 15, 6, 14],
  [16, 5, 16, 6, 14], [17, 6, 17, 6, 15], [18, 6, 18, 6, 15], [19, 6, 19, 6, 15], [20, 6, 20, 6, 15],
];

/**
 * Пустой чародей 1 уровня: тифлинг-шарлатан (бумажные раса и предыстория без выборов), характеристики покупкой.
 * @param {string} sub происхождение
 */
export function blankSorcerer(sub) {
  /** @type {any} */
  const hero = {
    fmt: 1, id: `walk-${sub}`, edition: '2014', books: 'all',
    who: { name: `Проверка ${sub}` },
    house: { opt: { tce: true, feats: true } },
    build: {
      gen: 'buy', base: { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 },
      race: 'tiefling', bg: 'charlatan', picks: {},
      lv: [],
    },
    state: { hp: { cur: 1, temp: 0 }, res: {} },
    bag: { items: [], money: { gp: 0 } },
  };
  return hero;
}

/**
 * Ответить на выборы уровня, как ответил бы аккуратный игрок: первые подходящие варианты.
 * Заклинания — только учебные заглушки, чтобы не пересечься с заклинаниями подкласса.
 * @param {any} hero @param {any} rules makeRules(...) @param {any[]} due что выбрать (heroPlan) @param {number} maxLvl старший доступный круг
 */
export function autoPick(hero, rules, due, maxLvl) {
  /** @type {Record<string, any>} */
  const picks = {};
  const taken = new Set(hero.build.lv.flatMap((/** @type {any} */ e) => Object.values(e.picks || {}).flat()));
  for (const d of due) {
    // повторное владение (D.DUP_CHOICES): замену не берём, формат её не требует
    if (d.what) continue;
    const f = d.from;
    if (f.skills) {
      const list = f.skills === 'any' ? Object.keys(SKILLS) : f.skills;
      picks[d.id] = list.filter((/** @type {string} */ s) => !['deception', 'sleight-of-hand'].includes(s) && !taken.has(s)).slice(0, d.n);
    } else if (f.spells?.book) {
      // из книги заклинаний (Мастерство заклинаний, Фирменные заклинания): то, что уже записано выбором книги
      const lv = f.spells.lvl;
      const book = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks?.['wizard-spellbook'] || []);
      picks[d.id] = book.filter((/** @type {string} */ id) => !Array.isArray(lv) || lv.includes(rules.spells.get(id)?.lvl)).slice(0, d.n);
      continue;
    } else if (f.spells) {
      const lv = f.spells.lvl;
      // названные заклинания (Мистический лучник: «Фокусы» или «Искусство друидов») — из них; иначе учебные заглушки
      const lvOk = (/** @type {any} */ s) => (Array.isArray(lv) ? lv.includes(s.lvl) : s.lvl >= 1 && s.lvl <= maxLvl);
      // школа (Жнец: заговор некромантии) — учебные заглушки все воплощения, тогда берутся настоящие заклинания этой школы
      // список школ без воплощения (учебных заглушек там нет) — настоящие заклинания этих школ
      const school = [f.spells.school].flat().filter(Boolean);
      const realSchool = school.length && !school.includes('evocation');
      const want = f.spells.ids ? (/** @type {any} */ s) => f.spells.ids.includes(s.id)
        : f.spells.ritual ? (/** @type {any} */ s) => s.ritual && lvOk(s) && !/^tst-/.test(s.id)
        : realSchool ? (/** @type {any} */ s) => school.includes(s.school) && lvOk(s) && (!f.spells.lists || f.spells.lists.some((/** @type {string} */ l) => s.lists.includes(l)))
          : (/** @type {any} */ s) => /^tst-/.test(s.id) && lvOk(s);
      const pool = [...rules.spells.values()].filter(want).sort((/** @type {any} */ a, /** @type {any} */ b) => b.lvl - a.lvl || a.id.localeCompare(b.id));
      picks[d.id] = pool.filter((s) => !taken.has(s.id)).slice(0, d.n).map((s) => s.id);
    } else if (f.grp) {
      // вариант с требованием (воззвания колдуна): уровень класса, дар договора или заговор уже взяты
      const okPre = (/** @type {any} */ p) => !p || ((!p.has || p.has.some((/** @type {string} */ x) => taken.has(x))) && (!p.spell || p.spell.some((/** @type {string} */ x) => taken.has(x))) && (!p.or || p.or.some(okPre)));
      // список only (стили паладина и воина) — только из него
      const pool = rules.groups.get(f.grp).map((/** @type {any} */ o) => (typeof o === 'string' ? o : o.id))
        .filter((/** @type {string} */ id) => !f.only || f.only.includes(id))
        .filter((/** @type {string} */ id) => { const o = rules.options.get(id); return !o || ((!o.lvl || o.lvl <= d.k) && okPre(o.pre)); });
      picks[d.id] = pool.filter((/** @type {string} */ id) => !taken.has(id)).slice(0, d.n);
    } else if (f.langs) {
      // языки: первые, которых ещё нет (бумажная раса тифлинга знает общий и инфернальный)
      const known = new Set(['common', 'infernal', ...taken]);
      const pool = f.langs === 'any' ? ['dwarvish', 'elvish', 'giant', 'gnomish', 'goblin', 'halfling', 'orc', 'celestial', 'draconic'] : f.langs;
      picks[d.id] = pool.filter((/** @type {string} */ l) => !known.has(l)).slice(0, d.n);
    } else if (f.asi) {
      // +1 к двум характеристикам, что ещё ниже 20 (Ловкость, Телосложение, потом Сила…)
      const sc = { ...hero.build.base };
      for (const e of hero.build.lv) for (const [a, v] of Object.entries(e.picks?.asi?.ab || {})) sc[a] += v;
      const two = ['dex', 'con', 'str', 'wis', 'int', 'cha'].filter((a) => sc[a] < 20).slice(0, 2);
      picks[d.id] = { ab: Object.fromEntries(two.map((a) => [a, 1])) };
    } else if (f.tools) {
      const kind = f.tools === 'any' ? null : f.tools;
      const pool = Array.isArray(kind) ? kind : [...rules.items.values()].filter((/** @type {any} */ x) => x.cat === 'tool' && (!kind || x.kind === kind)).map((/** @type {any} */ x) => x.id);
      picks[d.id] = pool.filter((/** @type {string} */ id) => !taken.has(id)).slice(0, d.n);
      if (d.n === 1) picks[d.id] = picks[d.id][0];
    } else if (Array.isArray(f.dmg)) {
      // вид урона (Устойчивый доспех изобретателя): первый из списка
      picks[d.id] = d.n > 1 ? f.dmg.slice(0, d.n) : f.dmg[0];
    } else if (f.opts) {
      // ещё не взятые (Избранный враг и избранная местность выбираются снова на 6, 10, 14 уровнях)
      const free = f.opts.filter((/** @type {any} */ o) => !taken.has(o.id));
      picks[d.id] = d.n > 1 ? free.slice(0, d.n).map((/** @type {any} */ o) => o.id) : free[0].id;
    } else {
      throw new Error(`не умею отвечать на выбор «${d.id}»`);
    }
    for (const v of [picks[d.id]].flat()) if (typeof v === 'string') taken.add(v);
  }
  return picks;
}

/**
 * Поднять чародея (или друида: cls 'druid', Мудрость 15 вместо Харизмы; воина: cls 'fighter'; волшебника: cls 'wizard'; жреца: cls 'cleric'; колдуна: cls 'warlock'; паладина: cls 'paladin'; следопыта: cls 'ranger'; плута: cls 'rogue'; варвара: cls 'barbarian'; монаха: cls 'monk'; барда: cls 'bard'; изобретателя: cls 'artificer') с 1 по 20 уровень, отвечая на выборы.
 * Подкласс — на уровне класса sub.at. После каждого уровня — колбэк с героем и листом. Хиты: на 1 уровне максимум, дальше средние.
 * @param {string} sub @param {any} bundle @param {(lvl:number, hero:any, sheet:any) => void} each @param {string} [cls]
 * @param {Record<string, any>} [prefer] свои ответы на выборы по id (остальные — первые подходящие)
 */
export function walk(sub, bundle, each, cls = 'sorcerer', prefer = {}) {
  const rules = makeRules(bundle);
  const hero = blankSorcerer(sub);
  if (cls === 'druid') Object.assign(hero, { id: `walk-druid-${sub}` }, { build: { ...hero.build, base: { str: 8, dex: 14, con: 14, int: 10, wis: 15, cha: 10 } } });
  // воин: Сила 15, Ловкость 13, Телосложение 14, Интеллект 12 (Мистическому рыцарю), покупка 27
  if (cls === 'fighter') Object.assign(hero, { id: `walk-fighter-${sub}` }, { build: { ...hero.build, base: { str: 15, dex: 13, con: 14, int: 12, wis: 10, cha: 8 } } });
  // волшебник: Интеллект 15, Ловкость 14, Телосложение 14, покупка 27
  if (cls === 'wizard') Object.assign(hero, { id: `walk-wizard-${sub}` }, { build: { ...hero.build, base: { str: 8, dex: 14, con: 14, int: 15, wis: 10, cha: 10 } } });
  // жрец: Мудрость 15, Телосложение 14, Сила 14 (тяжёлые доспехи доменов), покупка 27
  // колдун: Харизма 15 (как у чародея), Ловкость 14, Телосложение 14 — та же покупка
  if (cls === 'warlock') Object.assign(hero, { id: `walk-warlock-${sub}` });
  if (cls === 'cleric') Object.assign(hero, { id: `walk-cleric-${sub}` }, { build: { ...hero.build, base: { str: 14, dex: 10, con: 14, int: 10, wis: 15, cha: 8 } } });
  // паладин: Сила 15, Харизма 15, Телосложение 13, покупка 27
  if (cls === 'paladin') Object.assign(hero, { id: `walk-paladin-${sub}` }, { build: { ...hero.build, base: { str: 15, dex: 10, con: 13, int: 8, wis: 10, cha: 15 } } });
  // следопыт: Ловкость 15, Мудрость 15, Телосложение 13, покупка 27
  if (cls === 'ranger') Object.assign(hero, { id: `walk-ranger-${sub}` }, { build: { ...hero.build, base: { str: 8, dex: 15, con: 13, int: 10, wis: 15, cha: 8 } } });
  // плут: Ловкость 15, Телосложение 14, Интеллект 14 (Мистическому ловкачу), покупка 27
  if (cls === 'rogue') Object.assign(hero, { id: `walk-rogue-${sub}` }, { build: { ...hero.build, base: { str: 8, dex: 15, con: 14, int: 14, wis: 10, cha: 10 } } });
  // варвар: Сила 15, Ловкость 14, Телосложение 14, Мудрость 12, покупка 27
  if (cls === 'barbarian') Object.assign(hero, { id: `walk-barbarian-${sub}` }, { build: { ...hero.build, base: { str: 15, dex: 14, con: 14, int: 8, wis: 12, cha: 8 } } });
  // бард: Харизма 15, Ловкость 14, Телосложение 14 (как у чародея)
  if (cls === 'bard') Object.assign(hero, { id: `walk-bard-${sub}` });
  // монах: Ловкость 15, Мудрость 15, Телосложение 13, покупка 27
  if (cls === 'monk') Object.assign(hero, { id: `walk-monk-${sub}` }, { build: { ...hero.build, base: { str: 10, dex: 15, con: 13, int: 8, wis: 15, cha: 10 } } });
  // изобретатель: Интеллект 15, Ловкость 14, Телосложение 14, покупка 27
  if (cls === 'artificer') Object.assign(hero, { id: `walk-artificer-${sub}` }, { build: { ...hero.build, base: { str: 8, dex: 14, con: 14, int: 15, wis: 10, cha: 10 } } });
  const at = rules.classes.get(cls).sub.at;
  for (let lvl = 1; lvl <= 20; lvl++) {
    const entry = /** @type {any} */ ({ cls, hp: lvl === 1 ? 'max' : 'avg', picks: {} });
    if (lvl === at) entry.sub = sub;
    hero.build.lv.push(entry);
    const due = heroPlan(hero, rules)[lvl];
    // старший круг: полный заклинатель по общей таблице; Мистический рыцарь — треть ячеек (с 3 уровня)
    // колдун — круг ячеек договора
    // паладин — половина ячеек (с 2 уровня)
    const top = cls === 'barbarian' || cls === 'monk' ? 0 : cls === 'fighter' || cls === 'rogue' ? classSlots('third', lvl).length : cls === 'paladin' || cls === 'ranger' ? classSlots('half', lvl).length : cls === 'artificer' ? classSlots('half-up', lvl).length : cls === 'warlock' ? PACT_BOOK[lvl - 1][1] : SLOTS_BOOK[lvl - 1].length;
    entry.picks = autoPick(hero, rules, due, top);
    // свои ответы вместо первых подходящих (варианты «Котла Таши» у следопыта)
    for (const d of due) if (prefer[d.id] !== undefined) entry.picks[d.id] = prefer[d.id];
    // выбранный вариант может принести свои выборы (Избранный враг следопыта: вид врага и язык) — ответить и на них
    for (let i = 0; i < 3; i++) {
      const more = heroPlan(hero, rules)[lvl].filter((/** @type {any} */ d) => !(d.id in entry.picks));
      if (!more.length) break;
      Object.assign(entry.picks, autoPick(hero, rules, more, top));
    }
    const sheet = derive(hero, rules);
    hero.state.hp.cur = sheet.hp.max;
    each(lvl, hero, derive(hero, rules));
  }
  return hero;
}

/** Заклинания других классов, которые нужны расам (E2); внесены тредом «Пробелы рас и предысторий», цифры сверяет spells.test.js. */
/** Заклинания других классов, которые нужны чертам (тред E8). */
export const FEAT_SPELLS = ['guidance', 'spare-the-dying', 'command', 'detect-evil-and-good', 'find-familiar', 'goodberry', 'longstrider', 'sanctuary', 'augury', 'nondetection'];

/** Заклинания факультетов Стриксхейвена, которых не было ни у чародея, ни у рас, ни у черт (18). */
export const COLLEGE_SPELLS = ['guiding-bolt', 'identify', 'borrowed-knowledge', 'revivify', 'aura-of-vitality', 'beacon-of-hope', 'speak-with-dead', 'spirit-guardians', 'arcane-eye', 'compulsion', 'control-water', 'stone-shape', 'antilife-shell', 'circle-of-power', 'conjure-elemental', 'flame-strike', 'legend-lore', 'passwall'];

export const RACE_SPELLS = ['arcane-lock', 'faerie-fire', 'entangle', 'spike-growth', 'purify-food-and-drink', 'unseen-servant', 'hunters-mark', 'locate-object', 'animal-friendship', 'speak-with-animals', 'magic-mouth', 'druidcraft', 'detect-poison-and-disease', 'thaumaturgy', 'hellish-rebuke', 'vicious-mockery', 'enthrall', 'armor-of-agathys', 'tensers-floating-disk', 'searing-smite', 'branding-smite', 'pass-without-trace', 'produce-flame', 'create-or-destroy-water', 'hex'];
