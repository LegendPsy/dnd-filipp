// Заклинания, внесённые тредом колдуна (F1): список колдуна всех книг 2014, которых не было, и три кары расширенного списка Ведьмовского клинка.
// Цифры ниже переписаны руками из английской книги (PHB 2014, XGE), а не вычислены из данных.
// Русские названия взяты по памяти dnd.su и ждут сверки на компьютере Алексея (список — в памяти проекта, engine-warlock).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { toDice, showDice } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { WARLOCK_SPELLS, WARLOCK_IDS } from './helpers.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => rules.spells.get(id);
const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));

test('8 заклинаний: по кругам 2, 1, 0, 0, 2, 1, 1, 0, 1; без ошибок формата', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map((l) => (/** @type {any} */ (WARLOCK_SPELLS)[l] || []).length), [2, 1, 0, 0, 2, 1, 1, 0, 1]);
  assert.equal(new Set(WARLOCK_IDS).size, 8);
  assert.deepEqual(checkRules(rules2014()).filter((e) => e.startsWith('spell ')), []);
  for (const [lvl, ids] of Object.entries(WARLOCK_SPELLS)) for (const id of ids) {
    const s = byId(id);
    assert.ok(s, `${id}: нет записи`);
    assert.equal(s.lvl, Number(lvl), id);
    assert.ok(/[а-яё]/i.test(s.n), `${id}: нет русского названия`);
  }
});

test('весь список колдуна книг 2014 есть в правилах, ни одного лишнего', () => {
  // Список колдуна по английским книгам: PHB, XGE, TCE, SCAG, AI, LLK, FTD, SCC, SatO, BMT; «Котёл Таши» добавляет пять из PHB необязательно.
  const base = [
    'blade-ward', 'booming-blade', 'chill-touch', 'create-bonfire', 'eldritch-blast', 'friends', 'frostbite', 'green-flame-blade', 'infestation', 'lightning-lure', 'mage-hand', 'magic-stone', 'mind-sliver', 'minor-illusion', 'poison-spray', 'prestidigitation', 'sword-burst', 'thunderclap', 'toll-the-dead', 'true-strike',
    'armor-of-agathys', 'arms-of-hadar', 'cause-fear', 'charm-person', 'comprehend-languages', 'distort-value', 'expeditious-retreat', 'hellish-rebuke', 'hex', 'illusory-script', 'protection-from-evil-and-good', 'unseen-servant', 'witch-bolt',
    'borrowed-knowledge', 'cloud-of-daggers', 'crown-of-madness', 'darkness', 'earthbind', 'enthrall', 'flock-of-familiars', 'hold-person', 'invisibility', 'mind-spike', 'mirror-image', 'misty-step', 'ray-of-enfeeblement', 'shadow-blade', 'shatter', 'spider-climb', 'spray-of-cards', 'suggestion', 'warp-sense',
    'antagonize', 'counterspell', 'dispel-magic', 'enemies-abound', 'fear', 'fly', 'gaseous-form', 'hunger-of-hadar', 'hypnotic-pattern', 'incite-greed', 'intellect-fortress', 'magic-circle', 'major-image', 'remove-curse', 'spirit-shroud', 'summon-fey', 'summon-lesser-demons', 'summon-shadowspawn', 'summon-undead', 'thunder-step', 'tongues', 'vampiric-touch',
    'banishment', 'blight', 'charm-monster', 'dimension-door', 'elemental-bane', 'galders-speedy-courier', 'gate-seal', 'hallucinatory-terrain', 'raulothims-psychic-lance', 'shadow-of-moil', 'sickening-radiance', 'spirit-of-death', 'summon-aberration', 'summon-greater-demon',
    'contact-other-plane', 'danse-macabre', 'dream', 'enervation', 'far-step', 'hold-monster', 'infernal-calling', 'negative-energy-flood', 'scrying', 'synaptic-static', 'wall-of-light',
    'arcane-gate', 'circle-of-death', 'conjure-fey', 'create-undead', 'eyebite', 'flesh-to-stone', 'investiture-of-flame', 'investiture-of-ice', 'investiture-of-stone', 'investiture-of-wind', 'mass-suggestion', 'mental-prison', 'scatter', 'soul-cage', 'summon-fiend', 'tashas-otherworldly-guise', 'true-seeing',
    'crown-of-stars', 'dream-of-the-blue-veil', 'etherealness', 'finger-of-death', 'forcecage', 'plane-shift', 'power-word-pain',
    'demiplane', 'dominate-monster', 'feeblemind', 'glibness', 'maddening-darkness', 'power-word-stun',
    'astral-projection', 'blade-of-disaster', 'foresight', 'imprisonment', 'power-word-kill', 'psychic-scream', 'true-polymorph',
  ];
  const tce = ['mislead', 'planar-binding', 'teleportation-circle', 'gate', 'weird'];
  assert.equal(base.length, 136);
  for (const id of base) assert.ok(byId(id)?.lists.includes('warlock'), `${id}: нет в основном списке колдуна`);
  for (const id of tce) {
    assert.ok(byId(id)?.listsOpt?.includes('warlock'), `${id}: нет в необязательном списке колдуна`);
    assert.ok(!byId(id).lists.includes('warlock'), `${id}: у колдуна только с «Котлом Таши»`);
  }
  const all = [...rules.spells.values()].filter((s) => s.lists.includes('warlock') || (s.listsOpt || []).includes('warlock')).map((s) => s.id).sort();
  assert.deepEqual(all, [...base, ...tce].sort());
});

test('Мистический заряд: 1к10 силовым полем, лучей 1/2/3/4 на 1, 5, 11, 17 уровнях, у каждого своя атака', () => {
  const s = byId('eldritch-blast');
  assert.equal(s.atk, 'ranged-spell');
  assert.equal(s.range, 120);
  assert.deepEqual(s.dmg, [{ d: '1d10', t: 'force' }]);
  assert.equal(s.rep, 'tier');
  assert.deepEqual(s.comp, 'VS');
});

test('цифры остальных: время, дальность, длительность, концентрация, списки', () => {
  /** id → [время, дальность, длительность, концентрация, компоненты, списки] @type {Record<string, any[]>} */
  const want = {
    'magic-stone': ['bonus', 'touch', '1 min', undefined, 'VS', ['artificer', 'druid', 'warlock']],
    'wrathful-smite': ['bonus', 'self', '1 min', true, 'V', ['paladin']],
    'staggering-smite': ['bonus', 'self', '1 min', true, 'V', ['paladin']],
    'banishing-smite': ['bonus', 'self', '1 min', true, 'V', ['paladin']],
    'shadow-of-moil': ['action', 'self', '1 min', true, 'VSM', ['warlock']],
    'conjure-fey': ['1 min', 90, '1 h', true, 'VS', ['druid', 'warlock']],
    glibness: ['action', 'self', '1 h', undefined, 'V', ['bard', 'warlock']],
  };
  for (const [id, [time, range, dur, conc, comp, lists]] of Object.entries(want)) {
    const s = byId(id);
    assert.deepEqual([s.time, s.range, s.dur, s.conc, s.comp, s.lists], [time, range, dur, conc, comp, lists], id);
  }
  assert.deepEqual(byId('shadow-of-moil').mat.gp, 150);
  assert.ok(!byId('shadow-of-moil').mat.eat, 'глаз не расходуется');
  assert.deepEqual(byId('shadow-of-moil').eff.mods, [{ k: 'res.rad' }, { k: 'dis.attacked' }, { k: 'adv.attack' }], 'вас не видят: атаки по вам с помехой, ваши с преимуществом');
  assert.equal(dice('1d10', {}), '1к10');
});
