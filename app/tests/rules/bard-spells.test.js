// Заклинания барда: весь список барда книг 2014 есть в правилах, и «Пробуждение разума», внесённое тредом барда.
// Список сверен с английским оригиналом (зеркало 5etools, spells/sources.json: PHB, XGE, TCE, FTD, SCC, AI, BMT; без 2024).
// «Связанные знаки» (Linked Glyphs) из бесплатного приключения AitFR не внесены: книги нет в dict.BOOKS.
// Цифры «Пробуждения» переписаны руками из PHB 2014 (стр. 216). Русское название по памяти dnd.su, ждёт сверки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => rules.spells.get(id);

test('весь список барда книг 2014 есть в правилах, ни одного лишнего', () => {
  const base = [
    'animal-friendship', 'animal-messenger', 'animate-objects', 'antagonize', 'awaken', 'bane', 'bestow-curse', 'blade-ward', 'blindness-deafness',
    'borrowed-knowledge', 'calm-emotions', 'catnap', 'charm-monster', 'charm-person', 'clairvoyance', 'cloud-of-daggers', 'comprehend-languages',
    'compulsion', 'confusion', 'crown-of-madness', 'cure-wounds', 'dancing-lights', 'detect-magic', 'detect-thoughts', 'dimension-door',
    'disguise-self', 'dispel-magic', 'dissonant-whispers', 'distort-value', 'dominate-monster', 'dominate-person', 'dream', 'dream-of-the-blue-veil',
    'earth-tremor', 'enemies-abound', 'enhance-ability', 'enthrall', 'etherealness', 'eyebite', 'faerie-fire', 'fast-friends', 'fear',
    'feather-fall', 'feeblemind', 'feign-death', 'find-the-path', 'forcecage', 'foresight', 'freedom-of-movement', 'friends', 'geas', 'gift-of-gab',
    'glibness', 'glyph-of-warding', 'greater-invisibility', 'greater-restoration', 'guards-and-wards', 'hallucinatory-terrain', 'healing-word',
    'heat-metal', 'heroism', 'hold-monster', 'hold-person', 'hypnotic-pattern', 'identify', 'illusory-script', 'intellect-fortress', 'invisibility',
    'kinetic-jaunt', 'knock', 'legend-lore', 'leomunds-tiny-hut', 'lesser-restoration', 'light', 'locate-animals-or-plants', 'locate-creature',
    'locate-object', 'longstrider', 'mage-hand', 'magic-mouth', 'major-image', 'mass-cure-wounds', 'mass-polymorph', 'mass-suggestion', 'mending',
    'message', 'mind-blank', 'minor-illusion', 'mirage-arcane', 'mislead', 'modify-memory', 'mordenkainens-magnificent-mansion',
    'mordenkainens-sword', 'motivational-speech', 'nathairs-mischief', 'nondetection', 'ottos-irresistible-dance', 'phantasmal-force',
    'planar-binding', 'plant-growth', 'polymorph', 'power-word-heal', 'power-word-kill', 'power-word-stun', 'prestidigitation',
    'programmed-illusion', 'project-image', 'psychic-scream', 'pyrotechnics', 'raise-dead', 'raulothims-psychic-lance', 'regenerate', 'resurrection',
    'scrying', 'see-invisibility', 'seeming', 'sending', 'shatter', 'silence', 'silent-image', 'silvery-barbs', 'skill-empowerment', 'skywrite',
    'sleep', 'speak-with-animals', 'speak-with-dead', 'speak-with-plants', 'spray-of-cards', 'stinking-cloud', 'suggestion', 'symbol',
    'synaptic-static', 'tashas-hideous-laughter', 'teleport', 'teleportation-circle', 'thunderclap', 'thunderwave', 'tongues', 'true-polymorph',
    'true-seeing', 'true-strike', 'unseen-servant', 'vicious-mockery', 'warding-wind', 'zone-of-truth',
  ];
  // «Котёл Таши» добавляет необязательно
  const tce = [
    'aid', 'antipathy-sympathy', 'color-spray', 'command', 'enlarge-reduce', 'heroes-feast', 'mass-healing-word', 'mirror-image',
    'phantasmal-killer', 'prismatic-spray', 'prismatic-wall', 'rarys-telepathic-bond', 'slow',
  ];
  assert.equal(base.length, 145);
  assert.equal(tce.length, 13);
  for (const id of base) assert.ok(byId(id)?.lists.includes('bard'), `${id}: нет в основном списке барда`);
  for (const id of tce) {
    assert.ok(byId(id)?.listsOpt?.includes('bard'), `${id}: нет в необязательном списке барда`);
    assert.ok(!byId(id).lists.includes('bard'), `${id}: у барда только с «Котлом Таши»`);
  }
  const all = [...rules.spells.values()].filter((s) => s.lists.includes('bard') || (s.listsOpt || []).includes('bard')).map((s) => s.id).sort();
  assert.deepEqual(all, [...base, ...tce].sort());
});

test('«Пробуждение разума»: цифры по книге', () => {
  const s = byId('awaken');
  assert.deepEqual([s.lvl, s.school, s.time, s.range, s.comp, s.mat.gp, s.mat.eat, s.dur, s.conc, s.lists, s.book], [5, 'transmutation', '8 h', 'touch', 'VSM', 1000, true, 'inst', undefined, ['bard', 'druid'], 'phb']);
  assert.ok(/[а-яё]/i.test(s.n));
});
