// Подписи плиток «Боя» без обрезков (Алексей 2026-12-19, вид «Короткая подпись»): смысл из заметки заклинания —
// короткой подписью из texts/ru/spells/gist.js, длинный урон и броски — короче тем же смыслом (hintAlts),
// а что не влезло и коротким, на экране не показывается (fitHints). Экраны всех классов проверяет sweep.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { SPELL_GIST } from '../../texts/ru/spells/gist.js';
import { spellGist, hintAlts } from '../../engine/ui/tabs/fight.js';

const bundle = rules2014();
const MAX = 16; // символов: столько влезает в плитку шириной в полэкрана на узком телефоне

test('у каждого заклинания со смыслом из заметки есть короткая подпись', () => {
  const ctx = { sheet: { lvl: 1 } };
  const long = [];
  for (const rec of bundle.spells) {
    const g = spellGist(ctx, rec);
    const fromNote = rec.note && g === String(rec.note).split(/[;.]/)[0];
    if (fromNote && g.length > MAX) long.push(`${rec.id}: «${g}»`);
  }
  assert.deepEqual(long, [], 'допишите короткую подпись в texts/ru/spells/gist.js');
});

test('короткие подписи короткие и относятся к настоящим заклинаниям', () => {
  const ids = new Set(bundle.spells.map((/** @type {any} */ s) => s.id));
  assert.deepEqual(Object.keys(SPELL_GIST).filter((k) => !ids.has(k)), [], 'нет такого заклинания');
  assert.deepEqual(Object.entries(SPELL_GIST).filter(([, v]) => v.length > MAX || /\.\s*$|…/.test(v)).map(([k]) => k), [], `длиннее ${MAX} символов или с многоточием`);
});

test('длинная подпись урона и броска становится короче тем же смыслом', () => {
  assert.deepEqual(hintAlts('3к6 некротическая энергия'), ['3к6 некротическая', '3к6 урона', '3к6']);
  assert.deepEqual(hintAlts('1к8 + 2 силовое поле'), ['1к8 + 2 силовое', '1к8 + 2 урона', '1к8 + 2']);
  assert.deepEqual(hintAlts('8к6 электричество'), ['8к6 молния', '8к6 урона', '8к6']);
  assert.deepEqual(hintAlts('1к8 + 3 дробящий'), ['1к8 + 3 урона', '1к8 + 3']);
  assert.deepEqual(hintAlts('+6 · Сл 14 Телосложения'), ['+6 · Сл 14', '+6']);
  assert.deepEqual(hintAlts('магическая тьма'), [], 'обычные слова не трогает');
});
