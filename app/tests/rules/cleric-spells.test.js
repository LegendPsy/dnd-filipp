// Заклинания, внесённые тредом жреца (F3): список жреца всех книг 2014, доменные заклинания других списков и две последние заглушки друида.
// Цифры ниже переписаны руками из английской книги (PHB 2014, XGE, TCE, Acquisitions Incorporated), а не вычислены из данных.
// Русские названия взяты по памяти dnd.su и ждут сверки на компьютере Алексея (список — в памяти проекта, engine-cleric).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { toDice, showDice, evaluate } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { CLERIC_SPELLS, CLERIC_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));

/** Урон заклинания: свой, у заряда «следующее попадание» или лишней костью эффекта (dmg.dice.*, тред Б4). @param {any} r */
const dmgOf = (r) => r.dmg || r.eff?.acts?.find((/** @type {any} */ a) => a.next)?.dmg || (r.eff?.mods || []).filter((/** @type {any} */ m) => m.k.startsWith('dmg.dice.')).map((/** @type {any} */ m) => ({ d: m.v, t: m.t }));
const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));

test('59 заклинаний: по кругам 2, 5, 10, 10, 4, 11, 8, 5, 1, 3; без ошибок формата', () => {
  assert.deepEqual(Object.values(CLERIC_SPELLS).map((l) => l.length), [2, 5, 10, 10, 4, 11, 8, 5, 1, 3]);
  assert.equal(new Set(CLERIC_IDS).size, 59);
  assert.deepEqual(checkRules(rules2014()).filter((e) => e.startsWith('spell ')), []);
  for (const [lvl, ids] of Object.entries(CLERIC_SPELLS)) for (const id of ids) {
    const s = byId(id);
    assert.ok(s, `${id}: нет записи`);
    assert.equal(s.lvl, Number(lvl), id);
    assert.ok(/[а-яё]/i.test(s.n), `${id}: нет русского названия`);
  }
});

test('весь список жреца книг 2014 есть в правилах (кроме «Связанных глифов» из веб-дополнения)', () => {
  // Список жреца по английским книгам: PHB, XGE, TCE (основной список новых заклинаний), AI, SCC; «Котёл Таши» добавляет шесть из PHB необязательно.
  const base = ['resistance', 'word-of-radiance', 'guidance', 'light', 'mending', 'sacred-flame', 'spare-the-dying', 'thaumaturgy', 'toll-the-dead',
    'bane', 'bless', 'command', 'create-or-destroy-water', 'cure-wounds', 'detect-evil-and-good', 'detect-magic', 'detect-poison-and-disease', 'guiding-bolt', 'healing-word',
    'inflict-wounds', 'protection-from-evil-and-good', 'purify-food-and-drink', 'sanctuary', 'shield-of-faith', 'ceremony',
    'aid', 'augury', 'blindness-deafness', 'borrowed-knowledge', 'calm-emotions', 'continual-flame', 'enhance-ability', 'find-traps', 'gentle-repose', 'hold-person', 'lesser-restoration',
    'locate-object', 'prayer-of-healing', 'protection-from-poison', 'silence', 'spiritual-weapon', 'warding-bond', 'zone-of-truth',
    'animate-dead', 'beacon-of-hope', 'bestow-curse', 'clairvoyance', 'create-food-and-water', 'daylight', 'dispel-magic', 'glyph-of-warding', 'magic-circle',
    'mass-healing-word', 'meld-into-stone', 'protection-from-energy', 'remove-curse', 'revivify', 'sending', 'speak-with-dead', 'spirit-guardians', 'tongues', 'water-walk',
    'feign-death', 'life-transference', 'motivational-speech', 'spirit-shroud', 'fast-friends', 'incite-greed',
    'banishment', 'control-water', 'death-ward', 'divination', 'freedom-of-movement', 'guardian-of-faith', 'locate-creature', 'stone-shape',
    'commune', 'contagion', 'dispel-evil-and-good', 'flame-strike', 'geas', 'greater-restoration', 'hallow', 'insect-plague', 'legend-lore', 'mass-cure-wounds',
    'planar-binding', 'raise-dead', 'scrying', 'dawn', 'holy-weapon', 'summon-celestial',
    'blade-barrier', 'create-undead', 'find-the-path', 'forbiddance', 'harm', 'heal', 'heroes-feast', 'planar-ally', 'true-seeing', 'word-of-recall',
    'conjure-celestial', 'divine-word', 'etherealness', 'fire-storm', 'plane-shift', 'regenerate', 'resurrection', 'symbol', 'temple-of-the-gods',
    'antimagic-field', 'control-weather', 'earthquake', 'holy-aura',
    'astral-projection', 'gate', 'mass-heal', 'true-resurrection'];
  const tce = ['aura-of-life', 'aura-of-purity', 'aura-of-vitality', 'power-word-heal', 'sunbeam', 'sunburst'];
  for (const id of base) assert.ok(byId(id)?.lists.includes('cleric'), `${id}: нет в основном списке жреца`);
  for (const id of tce) {
    assert.ok(byId(id)?.listsOpt?.includes('cleric'), `${id}: нет в необязательном списке жреца`);
    assert.ok(!byId(id).lists.includes('cleric'), `${id}: у жреца только с «Котлом Таши»`);
  }
  const all = [...rules.spells.values()].filter((s) => s.lists.includes('cleric') || (s.listsOpt || []).includes('cleric')).map((s) => s.id).sort();
  assert.deepEqual(all, [...base, ...tce].sort(), 'ни одного лишнего');
});

test('лечение и урон на своём круге и выше', () => {
  /** id → [формула, круг, на нём, круг выше, ещё выше] @type {Record<string, [string, number, string, string, string]>} */
  const heal = {
    'healing-word': ['heal', 1, '1к4', '2к4', '3к4'], 'prayer-of-healing': ['heal', 2, '2к8', '3к8', '4к8'], 'mass-healing-word': ['heal', 3, '1к4', '2к4', '3к4'],
    'mass-cure-wounds': ['heal', 5, '3к8', '4к8', '5к8'],
  };
  for (const [id, [k, l, a, b, c]] of Object.entries(heal)) {
    const f = byId(id)[k];
    assert.deepEqual([l, l + 1, l + 2].map((slot) => dice(f, { slot, 'spell.mod': 0 })), [a, b, c], id);
  }
  // Полное исцеление: 70 и ещё 10 за круг выше 6; Регенерация 4к8 + 15; Множественное исцеление 700
  assert.deepEqual([6, 7, 9].map((slot) => evaluate(byId('heal').heal, { slot })), [70, 80, 100]);
  assert.equal(dice(byId('regenerate').heal, {}), '4к8 + 15');
  assert.equal(evaluate(byId('mass-heal').heal, {}), 700);
  /** @type {Record<string, [number, string, string, string]>} */
  const dmg = {
    'heat-metal': [2, '2к8', '3к8', '4к8'], moonbeam: [2, '2к10', '3к10', '4к10'], 'call-lightning': [3, '3к10', '4к10', '5к10'],
  };
  for (const [id, [l, a, b, c]] of Object.entries(dmg)) {
    const f = byId(id).dmg[0].d;
    assert.deepEqual([0, 1, 2].map((up) => dice(f, { slot: Number(l) + up })), [a, b, c], id);
  }
  // Божественное оружие: 1к8 + мод на 2 круге, ещё 1к8 за каждые два круга выше 2
  const sw = byId('spiritual-weapon').dmg[0].d;
  assert.deepEqual([2, 3, 4, 5, 6, 8].map((slot) => dice(sw, { slot, 'spell.mod': 0 })), ['1к8', '1к8', '2к8', '2к8', '3к8', '4к8']);
  // Стихийное оружие: 1к4 на 3–4 круге, 2к4 на 5–6, 3к4 с 7; атака +1/+2/+3
  const ew = byId('elemental-weapon');
  assert.deepEqual([3, 4, 5, 6, 7, 9].map((slot) => dice(dmgOf(ew)[0].d, { slot })), ['1к4', '1к4', '2к4', '2к4', '3к4', '3к4']);
  assert.deepEqual([3, 5, 7].map((slot) => evaluate(ew.eff.mods[0].v, { slot })), [1, 2, 3]);
  // без роста
  const flat = { 'blade-barrier': '6к10', harm: '14к6', 'wind-wall': '3к8', forbiddance: '5к10', 'holy-weapon': '2к8', 'divine-favor': '1к4', 'crusaders-mantle': '1к4' };
  for (const [id, d] of Object.entries(flat)) assert.equal(dice(dmgOf(byId(id))[0].d, { slot: 9 }), d, id);
  assert.deepEqual(byId('destructive-wave').dmg.map((/** @type {any} */ d) => dice(d.d, {})), ['5к6', '5к6']);
  assert.equal(byId('guardian-of-faith').dmg[0].d, '20');
  // Слово сияния: заговор, 1к6 → 4к6
  assert.deepEqual([1, 2, 3, 4].map((tier) => dice(byId('word-of-radiance').dmg[0].d, { tier })), ['1к6', '2к6', '3к6', '4к6']);
  // Мотивационная речь: 5 временных хитов и ещё 5 за круг выше 3
  assert.deepEqual([3, 4, 6].map((slot) => evaluate(byId('motivational-speech').thp, { slot })), [5, 10, 20]);
  // Героизм: одна цель и ещё одна за круг выше 1
  assert.deepEqual([1, 3].map((slot) => evaluate(byId('heroism').tgt.n, { slot })), [1, 3]);
});

test('спасброски, виды урона, атаки', () => {
  const save = {
    'word-of-radiance': 'con', 'heat-metal': 'con', moonbeam: 'con', 'zone-of-truth': 'cha', 'call-lightning': 'dex', 'wind-wall': 'str', 'grasping-vine': 'dex',
    'guardian-of-faith': 'dex', 'destructive-wave': 'con', hallow: 'cha', 'blade-barrier': 'dex', harm: 'con', 'divine-word': 'cha', 'temple-of-the-gods': 'cha',
  };
  for (const [id, ab] of Object.entries(save)) assert.equal(byId(id).save.ab, ab, id);
  assert.deepEqual(byId('holy-aura').eff.acts[0].save, { ab: 'con' }, 'вспышка ауры — когда по союзнику попали');
  const type = { 'word-of-radiance': 'rad', 'heat-metal': 'fire', moonbeam: 'rad', 'call-lightning': 'elec', 'wind-wall': 'blunt', 'guardian-of-faith': 'rad', 'blade-barrier': 'slash', harm: 'necro', 'spiritual-weapon': 'force', 'holy-weapon': 'rad' };
  for (const [id, t] of Object.entries(type)) assert.equal(dmgOf(byId(id))[0].t, t, id);
  assert.deepEqual(byId('destructive-wave').dmg.map((/** @type {any} */ d) => d.t), ['snd', ['rad', 'necro']]);
  assert.equal(byId('spiritual-weapon').atk, 'melee-spell');
  assert.equal(byId('contagion').atk, 'melee-spell');
});

test('время, ритуалы, концентрация, длительность, дальность', () => {
  const rituals = CLERIC_IDS.filter((id) => byId(id).ritual).sort();
  assert.deepEqual(rituals, ['ceremony', 'commune', 'commune-with-nature', 'forbiddance', 'meld-into-stone', 'silence']);
  const time = {
    'healing-word': 'bonus', 'shield-of-faith': 'bonus', 'divine-favor': 'bonus', 'spiritual-weapon': 'bonus', 'mass-healing-word': 'bonus', 'grasping-vine': 'bonus', 'holy-weapon': 'bonus', 'divine-word': 'bonus',
    ceremony: '1 h', 'prayer-of-healing': '10 min', 'motivational-speech': '1 min', commune: '1 min', 'commune-with-nature': '1 min', hallow: '24 h', 'raise-dead': '1 h',
    'find-the-path': '1 min', forbiddance: '10 min', 'heroes-feast': '10 min', 'planar-ally': '10 min', 'conjure-celestial': '1 min', regenerate: '1 min', resurrection: '1 h',
    'temple-of-the-gods': '1 h', 'true-resurrection': '1 h',
  };
  for (const [id, t] of Object.entries(time)) assert.equal(byId(id).time, t, id);
  const conc = CLERIC_IDS.filter((id) => byId(id).conc).sort();
  assert.deepEqual(conc, ['aura-of-life', 'aura-of-purity', 'barkskin', 'blade-barrier', 'call-lightning', 'conjure-animals', 'conjure-celestial', 'crusaders-mantle', 'dispel-evil-and-good',
    'divine-favor', 'elemental-weapon', 'find-the-path', 'grasping-vine', 'heat-metal', 'heroism', 'holy-aura', 'holy-weapon', 'moonbeam', 'resistance', 'shield-of-faith', 'silence',
    'summon-celestial', 'tree-stride', 'wind-wall']);
  const dur = { contagion: '7 d', 'guardian-of-faith': '8 h', 'meld-into-stone': '8 h', hallow: 'disp', 'find-the-path': '1 d', forbiddance: '1 d', 'temple-of-the-gods': '24 h', 'motivational-speech': '1 h', 'warding-bond': '1 h', 'spiritual-weapon': '1 min' };
  for (const [id, d] of Object.entries(dur)) assert.equal(byId(id).dur, d, id);
  const range = { 'word-of-radiance': 5, 'word-of-recall': 5, 'healing-word': 60, 'shield-of-faith': 60, 'find-traps': 120, silence: 120, 'plant-growth': 150, 'blade-barrier': 90, 'temple-of-the-gods': 120, 'power-word-heal': 'touch', 'crusaders-mantle': 'self' };
  for (const [id, r] of Object.entries(range)) assert.equal(byId(id).range, r, id);
});

test('платные компоненты и что из них расходуется', () => {
  /** id → [зм, расходуется] @type {Record<string, [number, boolean]>} */
  const want = {
    ceremony: [25, true], 'warding-bond': [100, false], hallow: [1000, true], 'raise-dead': [500, true], 'summon-celestial': [500, false], 'find-the-path': [100, false],
    forbiddance: [1000, false], 'heroes-feast': [1000, true], resurrection: [1000, true], 'temple-of-the-gods': [5, false], 'holy-aura': [1000, false], 'true-resurrection': [25000, true],
  };
  const paid = CLERIC_IDS.filter((id) => byId(id).mat?.gp).sort();
  assert.deepEqual(paid, Object.keys(want).sort());
  for (const [id, [gp, eat]] of Object.entries(want)) assert.deepEqual([byId(id).mat.gp, !!byId(id).mat.eat], [gp, eat], id);
});

test('списки других классов у доменных заклинаний', () => {
  assert.deepEqual(byId('divine-favor').lists, ['paladin']);
  assert.deepEqual(byId('heroism').lists, ['bard', 'paladin']);
  assert.deepEqual(byId('barkskin').lists, ['druid', 'ranger']);
  assert.deepEqual(byId('moonbeam').lists, ['druid']);
  assert.deepEqual(byId('heat-metal').lists, ['artificer', 'bard', 'druid']);
  assert.deepEqual(byId('crusaders-mantle').lists, ['paladin']);
  assert.deepEqual(byId('destructive-wave').lists, ['paladin']);
  assert.deepEqual(byId('elemental-weapon').listsOpt, ['druid', 'ranger']);
  assert.deepEqual(byId('wind-wall').lists, ['druid', 'ranger']);
  assert.deepEqual(byId('tree-stride').lists, ['druid', 'ranger']);
  assert.deepEqual(byId('commune-with-nature').lists, ['druid', 'ranger']);
});
