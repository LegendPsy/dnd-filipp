// Четыре умения со своими окнами (показ одобрен Алексеем 2026-12-24): наложение рук (каждый яд и болезнь отдельно),
// божественный канал одной плиткой, сосуд гения (кто внутри, выход, отдых), метка (по отмеченному и по другому врагу).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { actsOnce, actGroup, fightPlaces } from '../../engine/core/places.js';
import { markGain } from '../../engine/core/offers.js';
import { cureList } from '../../engine/core/life.js';
import { VESSEL, vesselOf } from '../../engine/core/vessel.js';
import { handsHero, channelHero, vesselHero, markHero } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
/** Герои примеров собраны не до конца (нет языков и навыков); здесь важно, что верна запись боя. @param {any} h */
const stateBad = (h) => checkHero(h, rules).filter((x) => /^(state|prefs)/.test(x));

/** @param {any} hero @param {any[]} cmds @param {number} [k] @returns {{hero: any, out: any}} */
function run(hero, cmds, k = 0) {
  let h = hero, out = null;
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => k }));
    assert.equal(r.no ?? null, null, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    h = r.hero; out = r.out;
    assert.deepEqual(stateBad(h), [], JSON.stringify(cmd));
  }
  return { hero: h, out };
}
const refuse = (/** @type {any} */ hero, /** @type {any} */ cmd) => /** @type {any} */ (apply(hero, cmd, rules, { src: () => 0 })).no;
const left = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).res[id].left;

test('Герои примеров верны', () => {
  for (const h of [handsHero(), channelHero(), vesselHero(), vesselHero(3), markHero()]) assert.deepEqual(stateBad(h), []);
});

test('Наложение рук: снимает отмеченный яд, второй и испуг остаются; цена 5 за каждый', () => {
  const h = handsHero(), pool = left(h, 'lay-on-hands');
  const one = run(h, [{ t: 'use', act: 'lay-on-hands-cure', opts: { self: true, n: 5, what: ['poisoned:дротик'] } }]).hero;
  assert.deepEqual(one.state.cond, [{ id: 'poisoned', by: 'укус паука' }, { id: 'frightened' }]);
  assert.equal(left(one, 'lay-on-hands'), pool - 5);
  const two = run(h, [{ t: 'use', act: 'lay-on-hands-cure', opts: { self: true, n: 10, what: ['poisoned:дротик', 'poisoned:укус паука'] } }]).hero;
  assert.deepEqual(two.state.cond, [{ id: 'frightened' }]);
  assert.equal(left(two, 'lay-on-hands'), pool - 10);
  const mate = run(h, [{ t: 'use', act: 'lay-on-hands-cure', opts: { self: false, n: 5 } }]).hero;
  assert.equal(mate.state.cond.length, 3, 'снял с другого — своё осталось');
});

test('Болезни: записать, вылечить, повторно не записать; у паладина 3 уровня иммунитет', () => {
  assert.equal(refuse(handsHero(), { t: 'ill.on', n: 'Чума' }).code, 'immune');
  const h = run(channelHero(), [{ t: 'ill.on', n: 'Чума' }, { t: 'ill.on', n: 'Лихорадка' }]).hero;
  assert.deepEqual(cureList(h.state, ['poisoned', 'disease']).map((x) => x.n), ['Болезнь: Чума', 'Болезнь: Лихорадка']);
  assert.equal(refuse(h, { t: 'ill.on', n: 'Чума' }).code, 'already');
  assert.equal(refuse(h, { t: 'ill.off', n: 'Насморк' }).code, 'none');
  const off = run(h, [{ t: 'ill.off', n: 'Чума' }, { t: 'ill.off', n: 'Лихорадка' }]).hero;
  assert.equal(off.state.ills, undefined);
});

test('Малое восстановление снимает что-то одно: при двух недугах спрашивает, что', () => {
  const h = channelHero();
  h.state.prep.cleric = ['lesser-restoration'];
  h.state.cond = [{ id: 'poisoned', by: 'дротик' }];
  h.state.ills = ['Чума'];
  const cmd = { t: 'cast', spell: 'lesser-restoration', opts: { self: true } };
  const no = refuse(h, cmd);
  assert.equal(no?.need?.field, 'what');
  const r = run(h, [{ ...cmd, opts: { ...cmd.opts, what: 'disease:Чума' } }]).hero;
  assert.equal(r.state.ills, undefined);
  assert.equal(r.state.cond.length, 1);
});

test('Божественный канал: одна плитка на все способы, способы внутри, заряд общий', () => {
  const h = channelHero(), sh = derive(h, rules);
  const mine = actsOnce(h, sh, rules).filter((/** @type {any} */ a) => (a.pay || []).some((/** @type {any} */ p) => p.res === 'channel-divinity'));
  assert.equal(mine.length, 1);
  const g = /** @type {any} */ (actGroup(sh, rules, mine[0]));
  assert.equal(g.ways.length, 3);
  const fight = Object.values(/** @type {any} */ (fightPlaces(h, sh, rules))).flat().filter((/** @type {any} */ x) => x?.one || x?.k === 'act:channel-divinity');
  assert.ok(fight.length <= 1, 'на «Бое» плитка одна');
});

test('Сосуд гения: войти с двумя, выпустить одного, выйти всем; снова войти до отдыха нельзя', () => {
  const h = vesselHero(10);
  const v = /** @type {any} */ (vesselOf(h, derive(h, rules), rules));
  assert.deepEqual([v.seats, v.inside, v.hours], [5, false, 8]);
  assert.equal(v.ac, 15); // DC заклинаний 10 уровня: 8 + 4 + 3
  assert.equal(v.hp, 14); // уровень + бонус мастерства
  const inn = run(h, [{ t: 'use', act: VESSEL, opts: { who: ['Брун', 'Тиса'] } }]).hero;
  assert.deepEqual(vesselOf(inn, derive(inn, rules), rules)?.who, ['Брун', 'Тиса']);
  assert.equal(refuse(inn, { t: 'act.leave', id: VESSEL, who: ['Никто'] }) != null, true);
  const less = run(inn, [{ t: 'act.leave', id: VESSEL, who: ['Брун'] }]).hero;
  assert.deepEqual(vesselOf(less, derive(less, rules), rules)?.who, ['Тиса']);
  assert.equal(vesselOf(less, derive(less, rules), rules)?.inside, true);
  const out = run(less, [{ t: 'act.leave', id: VESSEL }]).hero;
  assert.equal(vesselOf(out, derive(out, rules), rules)?.inside, false);
  assert.ok(refuse(out, { t: 'use', act: VESSEL }), 'второй раз до долгого отдыха нельзя');
});

test('Сосуд гения до 10 уровня: только сам; вид сосуда запоминается', () => {
  const h = vesselHero(3);
  assert.equal(vesselOf(h, derive(h, rules), rules)?.seats, 0);
  assert.ok(refuse(h, { t: 'use', act: VESSEL, opts: { who: ['Брун'] } }));
  const r = run(h, [{ t: 'vessel.look', id: 'ring' }]).hero;
  assert.equal(vesselOf(r, derive(r, rules), rules)?.look, 'ring');
  assert.ok(refuse(h, { t: 'vessel.look', id: 'нет-такого' }));
});

test('Сосуд с 10 уровня: короткий отдых внутри прибавляет бонус мастерства к вылеченному костями хитов', () => {
  const h = vesselHero(10), rest = { t: 'rest.short', hd: 1 };
  const heal = (/** @type {any} */ x) => run(x, [rest]).hero.state.hp.cur - x.state.hp.cur;
  const inn = run(h, [{ t: 'use', act: VESSEL }]).hero;
  assert.equal(heal(inn) - heal(h), 4);
});

test('Метка: 1к6 только отмеченному, «Другой» без неё; враг упал — метка на другого без ячейки', () => {
  const h = run(markHero(), [{ t: 'cast', spell: 'hunters-mark' }]).hero;
  const foe = h.state.foes[0].id;
  const dice = (/** @type {any} */ f) => run(h, [{ t: 'attack', with: 'r1', foe: f }, { t: 'attack', with: 'r1', mode: 'dmg', foe: f }], 3).hero.log.filter((/** @type {any} */ r) => r.kind === 'dmg').length;
  assert.equal(dice(foe) - dice('other'), 1);
  assert.deepEqual(markGain(h, { with: 'r1', foe }, rules)?.dice, ['1d6']);
  assert.equal(markGain(h, { with: 'r1', foe: 'other' }, rules)?.dice.length ?? 0, 0);
  const used = JSON.stringify(h.state.slots), act = h.state.act.find((/** @type {any} */ a) => a.id === 'hunters-mark');
  const moved = run(h, [{ t: 'mark.move', id: act.id, foe: 'new', down: true }]).hero;
  assert.equal(JSON.stringify(moved.state.slots), used);
  assert.ok(moved.state.act.some((/** @type {any} */ a) => a.id === 'hunters-mark'), 'метка держится');
  assert.ok(!moved.state.foes.some((/** @type {any} */ f) => f.id === foe && !f.down), 'павшего среди целей нет');
});
