// Условия правил в общих текстах (2026-12-18, просьба Алексея: «что входит в рукопашную атаку», «огонь не поджигает»):
// у каждого состояния есть «Когда кончается», у видов урона сказано, чего они сами не делают,
// правила про виды атак есть и объясняют, что под них попадает.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ruleTips } from '../../texts/ru/rules.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { damageTexts } from '../../texts/ru/words.js';

test('у каждого состояния и у концентрации есть «Когда кончается»', () => {
  for (const [id, t] of Object.entries(conditionTexts)) assert.match(t.f || '', /\{e\|Когда кончается: /, id);
});

test('у каждого вида урона сказано, что он сам не делает', () => {
  for (const [id, t] of Object.entries(damageTexts)) assert.match(t.f || '', /других последствий не даёт|сам[аио]? не |сам по себе/i, id);
});

test('правила видов атак на месте и говорят, что под них попадает', () => {
  const names = { melee: 'Рукопашная атака', rangedatk: 'Дальнобойная атака', weaponatk: 'Атака оружием', spellatk: 'Атака заклинанием', thrown: 'Метательное оружие' };
  for (const [id, n] of Object.entries(names)) assert.equal(ruleTips[id]?.n, n, id);
  assert.match(ruleTips.thrown.f, /дальнобойная атака оружием, а не рукопашная/);
  assert.match(ruleTips.melee.f, /бросок оружия/);
  assert.match(ruleTips.spellatk.f, /не атака оружием/);
  assert.match(ruleTips.slots.f, /ячейка выше его не усиливает/);
});
