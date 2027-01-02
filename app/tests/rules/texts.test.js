// Свои тексты заклинаний (тред D3): есть у каждой записи, разметка целая, цифры в тексте равны данным.
// Совпадений с dnd.su проверяет скрипт в проектной папке «тексты-чародея» (сам dnd.su в репозиторий не кладём).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spells } from '../../rules/2014/spells/index.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { WIZARD_IDS, CLERIC_IDS, WARLOCK_IDS, PALADIN_IDS, RANGER_IDS, BARD_IDS, ARTIFICER_IDS, ITEM_SPELL_IDS } from './helpers.js';
import { textShape, textDice } from '../helpers/spell-words.js';

/** Заклинания, текстов которых ещё нет (тред D3 идёт по кругам); вносишь текст — вычёркиваешь. */
const PENDING_LEVELS = [];
/** Тексты есть у всех заклинаний (тред «Описания всему», 2026-12-13). */
const PENDING_IDS = [];

const withText = spells.filter((s) => spellTexts[s.id]);

test('тексты: у каждого заклинания пройденных кругов есть текст, лишних записей нет', () => {
  const must = spells.filter((s) => !PENDING_LEVELS.includes(s.lvl) && !PENDING_IDS.includes(s.id));
  assert.deepEqual(must.filter((s) => !spellTexts[s.id]).map((s) => s.id), []);
  const ids = new Set(spells.map((s) => s.id));
  assert.deepEqual(Object.keys(spellTexts).filter((id) => !ids.has(id)), []);
});

test('тексты: поля на месте, коротко действительно коротко, разметка целая, виды урона известны', () => {
  for (const s of withText) textShape(s, spellTexts[s.id]);
});

test('тексты: кости урона и лечения в тексте равны данным', () => {
  for (const s of withText) textDice(s, spellTexts[s.id]);
});
