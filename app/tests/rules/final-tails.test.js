// Последняя сверка, шаг 7: хвосты прошлых сверок. Каждая семья — одним-двумя героями на стол.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, run, use, refuse, D, rules, FIGHT } from './final-kit.js';
import { restPicks } from '../../engine/core/repick.js';

const LONG = { t: 'rest.long' };
const pick = (/** @type {string} */ c, /** @type {any} */ opts = undefined) => ({ t: 'pick.set', c, ...(opts ? { opts } : {}) });
/** @param {any} h @param {string} c @returns {any} */
const line = (h, c) => restPicks(h, rules).find((x) => x.c === c);
const spell = (/** @type {any} */ h, /** @type {string} */ id) => D(h).spells.find((/** @type {any} */ s) => s.id === id);

// ───────────────────────── Выбор после отдыха ─────────────────────────

test('Формулы заговоров: после продолжительного отдыха один заговор меняется на другой, второй раз нельзя', () => {
  let h = hero('wizard', 5, 'evocation', { picks: { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand', 'prestidigitation'] } });
  assert.equal(line(h, 'wizard-cantrips').open, false, 'до отдыха менять нельзя');
  assert.equal(refuse(h, pick('wizard-cantrips')).code, 'rest');
  h = run(h, [LONG]);
  assert.deepEqual(refuse(h, pick('wizard-cantrips')).need.from, ['fire-bolt', 'light', 'mage-hand', 'prestidigitation']);
  const from = refuse(h, pick('wizard-cantrips', { out: 'light' })).need.from;
  assert.ok(from.includes('ray-of-frost') && !from.includes('fire-bolt') && !from.includes('sacred-flame'), 'только заговоры волшебника, которых нет');
  h = run(h, [pick('wizard-cantrips', { out: 'light', v: 'ray-of-frost' })]);
  assert.ok(spell(h, 'ray-of-frost') && !spell(h, 'light'));
  assert.equal(refuse(h, pick('wizard-cantrips', { out: 'fire-bolt', v: 'light' })).code, 'rest');
});

test('Мастерство заклинателя: оба заклинания меняются 8 часами учёбы, день начался — уже нет', () => {
  const book = ['shield', 'magic-missile', 'sleep', 'alarm', 'feather-fall', 'identify', 'grease', 'detect-magic', 'misty-step', 'web'];
  let h = hero('wizard', 18, 'evocation', { picks: { 'wizard-spellbook': book, 'spell-mastery-1': ['shield'], 'spell-mastery-2': ['misty-step'] } });
  h = run(h, [LONG]);
  const from = refuse(h, pick('spell-mastery-1')).need.from;
  assert.ok(from.includes('sleep') && !from.includes('web') && !from.includes('burning-hands'), 'своя книга, свой круг');
  h = run(h, [pick('spell-mastery-1', { v: 'sleep' }), pick('spell-mastery-2', { v: 'web' })]);
  assert.deepEqual(line(h, 'spell-mastery-1').now, ['sleep']);
  assert.deepEqual(line(h, 'spell-mastery-2').now, ['web']);
  h = run(h, [LONG, ...FIGHT]);
  assert.deepEqual(line(h, 'spell-mastery-2').now, ['web'], 'новый отдых выбранного не сбрасывает');
  assert.equal(refuse(h, pick('spell-mastery-1', { v: 'shield' })).code, 'rest');
});

test('Спиритический сеанс: заклинание на день даёт сам сеанс, круг не выше бонуса мастерства', () => {
  let h = hero('bard', 13, 'spirits');
  const from = refuse(h, use('spirit-session')).need.from;
  assert.ok(from.some((/** @type {string} */ id) => rules.spells.get(id)?.lvl === 5));
  assert.ok(from.every((/** @type {string} */ id) => (rules.spells.get(id)?.lvl ?? 9) <= 5), 'ячейки 7 круга есть, но участников не больше пяти');
  h = run(h, [use('spirit-session', { v: 'raise-dead' })]);
  assert.ok(spell(h, 'raise-dead'));
  assert.equal(refuse(h, use('spirit-session', { v: 'raise-dead' })).code, 'used');
  h = run(h, [LONG]);
  assert.equal(spell(h, 'raise-dead'), undefined, 'после продолжительного отдыха забыто');
});

// ───────────────────────── «Если уже владеете, другое» ─────────────────────────

test('Уже владеете: умение даёт другое на выбор, а кто не владел, того не спрашивают', () => {
  assert.equal(line(hero('fighter', 7, 'samurai'), 'elegant-courtier-save'), undefined);
  assert.equal(line(hero('fighter', 7, 'purple-dragon-knight'), 'royal-envoy-skill'), undefined);
  assert.equal(line(hero('artificer', 3, 'battle-smith'), 'battle-smith-tools-other'), undefined);

  // первый уровень жреца: спасбросок Мудрости уже свой
  let h = hero('fighter', 8);
  h.build.lv[0] = { cls: 'cleric', hp: 'max', sub: 'life', picks: {} };
  h.build.lv[3].sub = 'samurai';
  h = run(h, [pick('elegant-courtier-save', { v: 'elegant-courtier-save-int' })]);
  assert.equal(D(h).saves.int.prof, true);

  h = hero('fighter', 7, 'purple-dragon-knight');
  h.build.bg = 'guild-artisan';
  assert.deepEqual(refuse(h, pick('royal-envoy-skill')).need.from.toSorted(), ['animals', 'intimidation', 'performance'], 'Проницательность дала предыстория');

  h = hero('artificer', 3, 'battle-smith');
  h.build.picks['dwarf-tool'] = ['smiths-tools'];
  h = run(h, [pick('battle-smith-tools-other', { v: 'weavers-tools' })]);
  assert.ok(D(h).prof.tools.includes('weavers-tools'));

  h = hero('barbarian', 3, 'giant');
  h.build.race = 'goliath';
  delete h.build.sub;
  assert.ok(!refuse(h, pick('giant-power-lang')).need.from.includes('giant'));
});

test('Улучшенная малая иллюзия: заговор уже есть, берут другой, и больше не спрашивают', () => {
  let h = hero('wizard', 2, 'school-of-illusion', { picks: { 'wizard-cantrips': ['minor-illusion', 'fire-bolt', 'light'] } });
  const from = refuse(h, pick('improved-minor-illusion-cantrip')).need.from;
  assert.ok(from.includes('mage-hand') && !from.includes('fire-bolt') && !from.includes('minor-illusion'));
  h = run(h, [pick('improved-minor-illusion-cantrip', { v: 'mage-hand' })]);
  assert.ok(spell(h, 'mage-hand') && spell(h, 'minor-illusion'));
  assert.equal(line(h, 'improved-minor-illusion-cantrip'), undefined);
});
