// @ts-check
// Расу находят по имени с опиской, по облику, по разновидности и по-английски (Алексей 2027-01-02: «гронг», «лягушка»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { rules2014 } from '../../rules/2014/index.js';
import { findPicks } from '../../engine/ui/picks.js';
import { raceGroups, raceLooks } from '../../texts/ru/create.js';
import { lookOf } from '../../engine/ui/create/about.js';

const R = creator(rules2014(), {}).rules;
const races = [...R.races.values()].filter((r) => !r.archive);
const picks = races.map((r) => ({ n: r.n, more: [{ w: r.en }, { w: lookOf(r.id).slice(1).join(' ') },
  ...(r.subs || []).filter((/** @type {any} */ s) => !s.archive).map((/** @type {any} */ s) => ({ w: `${s.n} ${s.en || ''}`, say: s.n }))] }));
/** @param {string} v */
const find = (v) => [...findPicks(picks, v).keys()].map((i) => races[i].id);

test('у каждой расы есть облик и группа, лишних обликов нет', () => {
  for (const r of races) {
    const [g, h] = lookOf(r.id);
    assert.ok(raceGroups.some((x) => x.key === g), r.id);
    assert.ok(h || g === 'mark', `нет облика: ${r.id}`);
  }
  for (const id of Object.keys(raceLooks)) assert.ok(R.races.has(id) || R.races.has(`${id}-2022`), `нет такой расы: ${id}`);
});

test('поиск: описка, падеж, облик, разновидность, английское имя', () => {
  for (const v of ['грунг', 'Гронг', 'гронга', 'грунга', 'грунк', 'лягушка', 'лягушки', 'жаба', 'grung']) assert.deepEqual(find(v), ['grung'], v);
  assert.ok(find('кот').includes('tabaxi') && !find('кот').includes('kobold'), 'не по середине чужого слова');
  assert.deepEqual(find('дроу'), ['elf']);
  assert.ok(find('дв' + 'орф').includes('dwarf'), 'другой перевод того же слова');
  assert.deepEqual(find('тефлинг'), ['tiefling']);
  assert.ok(find('драконорожденый').includes('dragonborn'));
  assert.ok(find('хоббит').includes('halfling'));
  // нашёл робот-новичок (tools/robots/novice.js find): первая «е» вместо «э» и описка в имени через дефис
  for (const [v, id] of [['ельф', 'elf'], ['еладрин', 'eladrin-2022'], ['шодар-кай', 'shadar-kai-2022'], ['юонь-ти', 'yuan-ti-2022']]) assert.ok(find(v).includes(id), v);
  assert.equal(find('тре-крин').length, 1);
  assert.deepEqual(find('абвгд'), []);
  assert.equal(findPicks(picks, 'дроу').values().next().value, 'Тёмный эльф (дроу)');
});
