// Заклинания, внесённые тредом паладина (F1): список паладина всех книг 2014, которых не было, и «Опутывающий удар» клятвы Древних.
// Цифры ниже переписаны руками из английской книги (PHB 2014, XGE), а не вычислены из данных.
// Русские названия взяты по памяти dnd.su и ждут сверки на компьютере Алексея (список — в памяти проекта, engine-paladin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { PALADIN_SPELLS, PALADIN_IDS } from './helpers.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => rules.spells.get(id);

test('6 заклинаний: по кругам 3, 1, 1, 1; без ошибок формата', () => {
  assert.deepEqual([1, 2, 3, 4].map((l) => (/** @type {any} */ (PALADIN_SPELLS)[l] || []).length), [3, 1, 1, 1]);
  assert.equal(new Set(PALADIN_IDS).size, 6);
  assert.deepEqual(checkRules(rules2014()).filter((e) => e.startsWith('spell ')), []);
  for (const [lvl, ids] of Object.entries(PALADIN_SPELLS)) for (const id of ids) {
    const s = byId(id);
    assert.ok(s, `${id}: нет записи`);
    assert.equal(s.lvl, Number(lvl), id);
    assert.ok(/[а-яё]/i.test(s.n), `${id}: нет русского названия`);
  }
});

test('весь список паладина книг 2014 есть в правилах, ни одного лишнего', () => {
  // PHB 2014 стр. 208 (45), XGE (Церемония, Поиск высшего скакуна, Священное оружие), TCE (Духовный покров, Призыв духа небожителя);
  // «Котёл Таши» добавляет три из PHB необязательно.
  const base = [
    'bless', 'ceremony', 'command', 'compelled-duel', 'cure-wounds', 'detect-evil-and-good', 'detect-magic', 'detect-poison-and-disease', 'divine-favor', 'heroism', 'protection-from-evil-and-good', 'purify-food-and-drink', 'searing-smite', 'shield-of-faith', 'thunderous-smite', 'wrathful-smite',
    'aid', 'branding-smite', 'find-steed', 'lesser-restoration', 'locate-object', 'magic-weapon', 'protection-from-poison', 'zone-of-truth',
    'aura-of-vitality', 'blinding-smite', 'create-food-and-water', 'crusaders-mantle', 'daylight', 'dispel-magic', 'elemental-weapon', 'magic-circle', 'remove-curse', 'revivify', 'spirit-shroud',
    'aura-of-life', 'aura-of-purity', 'banishment', 'death-ward', 'find-greater-steed', 'locate-creature', 'staggering-smite',
    'banishing-smite', 'circle-of-power', 'destructive-wave', 'dispel-evil-and-good', 'geas', 'holy-weapon', 'raise-dead', 'summon-celestial',
  ];
  const tce = ['gentle-repose', 'prayer-of-healing', 'warding-bond'];
  assert.equal(base.length, 50);
  for (const id of base) assert.ok(byId(id)?.lists.includes('paladin'), `${id}: нет в основном списке паладина`);
  for (const id of tce) {
    assert.ok(byId(id)?.listsOpt?.includes('paladin'), `${id}: нет в необязательном списке паладина`);
    assert.ok(!byId(id).lists.includes('paladin'), `${id}: у паладина только с «Котлом Таши»`);
  }
  const all = [...rules.spells.values()].filter((s) => s.lists.includes('paladin') || (s.listsOpt || []).includes('paladin')).map((s) => s.id).sort();
  assert.deepEqual(all, [...base, ...tce].sort());
  // у паладина нет заговоров, круги 1–5
  assert.ok(all.every((id) => byId(id).lvl >= 1 && byId(id).lvl <= 5));
});

test('цифры новых: школа, время, дальность, длительность, концентрация, компоненты, списки', () => {
  /** id → [школа, время, дальность, длительность, концентрация, компоненты, списки, книга] @type {Record<string, any[]>} */
  const want = {
    'compelled-duel': ['enchantment', 'bonus', 30, '1 min', true, 'V', ['paladin'], 'phb'],
    'ensnaring-strike': ['conjuration', 'bonus', 'self', '1 min', true, 'V', ['ranger'], 'phb'],
    'thunderous-smite': ['evocation', 'bonus', 'self', '1 min', true, 'V', ['paladin'], 'phb'],
    'find-steed': ['conjuration', '10 min', 30, 'inst', undefined, 'VS', ['paladin'], 'phb'],
    'blinding-smite': ['evocation', 'bonus', 'self', '1 min', true, 'V', ['paladin'], 'phb'],
    'find-greater-steed': ['conjuration', '10 min', 30, 'inst', undefined, 'VS', ['paladin'], 'xge'],
  };
  for (const [id, row] of Object.entries(want)) {
    const s = byId(id);
    assert.deepEqual([s.school, s.time, s.range, s.dur, s.conc, s.comp, s.lists, s.book], row, id);
  }
  assert.deepEqual(byId('compelled-duel').save, { ab: 'wis' });
});
