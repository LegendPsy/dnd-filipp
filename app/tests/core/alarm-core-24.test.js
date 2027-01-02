// Учебная тревога, участок «ядро»: черты и заклинания 2024 года. Каждая проверка поймана на нарочной поломке.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, hero, run, no, sheet, FIGHT } from '../rules/feats24-hero.js';
import { offers } from '../../engine/core/offers.js';
import { caster, play, no as no24, cast, hit, dmg } from '../helpers/kit-24.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });

// PHB 2024, с. 200, «Бдительный»: меняются сразу после броска инициативы
test('Бдительный: инициатива стала чужой; во втором раунде меняться поздно', () => {
  const a = run(hero('alert'), [{ t: 'fight.start' }, { t: 'roll.init' }], [7]).hero;
  assert.equal(run(a, [use('alert-swap', { n: 19 })]).hero.state.turn.init, 19);
  const late = run(a, [{ t: 'turn.start' }, { t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.equal(late.state.turn.round, 2);
  assert.equal(no(late, use('alert-swap', { n: 19 })).code, 'late');
});

// PHB 2024, с. 200, «Ремесленник»: вещь разваливается на следующем долгом отдыхе
test('Ремесленник: после двух отдыхов вещь одна', () => {
  const h = hero('crafter', { picks: { 'crafter-tools': ['smiths-tools', 'woodcarvers-tools', 'potters-tools'] }, items: [['woodcarvers-tools']] });
  const make = (/** @type {string} */ give) => [{ t: 'rest.long' }, use('crafter-make', { give })];
  const r = run(h, [...make('quarterstaff'), ...make('club')]).hero;
  assert.deepEqual(r.bag.items.map((/** @type {any} */ i) => i.id), ['woodcarvers-tools', 'club']);
});

// EFA, с. 43, «Большая искажённая метка»: выпавшее на костях хитов и модификатор Телосложения
test('Большая искажённая метка: временные хиты с Телосложением', () => {
  const big = hero('aberrant-dragonmark', { picks: { 'aberrant-dragonmark-cantrip': 'fire-bolt', 'aberrant-dragonmark-spell': 'magic-missile' }, cls: 'wizard', more: [['greater-aberrant-mark', 'con']] });
  const r = run(big, [{ t: 'cast', spell: 'fire-bolt' }, use('greater-aberrant-burst', { n: 2 })], [10, 4, 5]).hero;
  const rolled = r.log.find((/** @type {any} */ e) => e.of === 'greater-aberrant-burst');
  assert.equal(r.state.hp.temp, rolled.dice.reduce((/** @type {number} */ n, /** @type {any} */ d) => n + d.v, 0) + sheet(big).mod.con);
});

// AU, с. 28, «Адепт ограждения»: вдвое больше круга ЯЧЕЙКИ, а не заклинания
test('Адепт ограждения: предложение помнит круг ячейки', () => {
  const h = hero('abjuration-adept', { cls: 'wizard', ab: 'int', lv1: { 'wizard-cantrips': ['fire-bolt'] } });
  const r = run(h, [{ t: 'cast', spell: 'lesser-restoration', slot: 3, cls: 'wizard', opts: { self: false } }]).hero;
  const o = offers(r, { t: 'cast', spell: 'lesser-restoration', slot: 3, via: 'slot', cls: 'wizard' }, T.of(r)).list.find((x) => x.id === 'adept-ward');
  assert.equal(o?.cmd.opts.slot, 3);
});

// AU, с. 42, «Ночные раздумья»: возвращаются только потраченные ячейки
test('Ночные раздумья: потрачена одна ячейка 2 круга, две не вернуть', () => {
  const h = caster('wizard', 11, ['lucubration']);
  h.state.slots = { used: { 1: 2, 2: 1 } };
  const r = play(h, [...FIGHT, cast('lucubration', undefined, 5)]).hero;
  assert.equal(no24(r, use('lucubration-slots', { slots: [2, 2] })).code, 'bad');
  assert.deepEqual(play(r, [use('lucubration-slots', { slots: [1, 1] })]).hero.state.slots.used, { 2: 1, 5: 1 });
});

// PHB 2024, «Божественная кара»: накладывают вместе с ударом, и ответ ядра остаётся ответом на удар
test('кара вместе с ударом: ответ говорит про удар, а не про новое заклинание', () => {
  const r = play(caster('paladin', 9, ['divine-smite'], { items: [['mace', 'main']] }), [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'divine-smite', slot: 1, opts: { way: 'any' } }] })], [15, 1, 1, 1]);
  assert.equal(r.out.blow[0].spell, 'divine-smite');
  assert.equal(r.out.cast, undefined);
});
