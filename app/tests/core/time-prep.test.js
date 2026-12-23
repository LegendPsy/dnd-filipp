// Подготовка заклинаний и долгий отдых (Алексей 2026-12-23: «я мог и не хотеть подготавливать заклинания»):
// отдых проходит с прежними заклинаниями, сменить их можно, пока день не начался.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { prepPlan } from '../../engine/create/prep.js';
import { DRUID14 } from '../../samples/druid14.js';
import { SORC5 } from '../../samples/sorc5.js';

const rules = makeRules(rules2014());
/** @param {any} hero @param {any} cmd */
const play = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 });
const plan = prepPlan(DRUID14, rules)[0];
const other = plan.options.map((o) => o.id).filter((id) => !plan.have.includes(id))[0];
const swapped = [...plan.have.slice(1), other];

test('долгий отдых оставляет прежние заклинания и открывает смену; передумать можно не один раз', () => {
  assert.equal(play(DRUID14, { t: 'prep.set', prep: { druid: swapped } }).no?.code, 'rest', 'без отдыха сменить нельзя');
  let h = play(DRUID14, { t: 'rest.long' }).hero;
  assert.deepEqual(h.state.prep, DRUID14.state.prep);
  assert.equal(h.state.prepOpen, true);
  assert.deepEqual(checkHero(h, rules), []);
  for (const list of [swapped, plan.have]) {
    const r = play(h, { t: 'prep.set', prep: { druid: list } });
    assert.equal(r.no, undefined);
    assert.deepEqual(r.hero.state.prep.druid, list);
    h = r.hero;
  }
  const no = play(h, { t: 'cast', spell: other, slot: 7 }).no;
  assert.equal(no?.go, 'prep.set', 'неподготовленное: кнопка ведёт в подготовку, а не в новый отдых');
});

test('день начался — смена закрыта: бой, ячейка, короткий отдых, время; правка ячейки рукой дня не начинает', () => {
  const h = play(DRUID14, { t: 'rest.long' }).hero;
  const cast = plan.have.map((id) => ({ t: 'cast', spell: id, slot: 7 })).find((c) => !play(h, c).no);
  assert.ok(cast, 'есть заклинание, которое накладывается без вопросов');
  for (const cmd of [{ t: 'turn.start' }, { t: 'fight.start' }, { t: 'rest.short' }, { t: 'time.pass', min: 60 }, cast]) {
    const r = play(h, cmd);
    assert.equal(r.no, undefined, cmd.t);
    assert.equal(r.hero.state.prepOpen, undefined, cmd.t);
  }
  assert.equal(play(h, { t: 'slot.set', lvl: 1, used: 1 }).hero.state.prepOpen, true);
});

test('кто заклинания не готовит, тому и смены нет', () => {
  assert.equal(play(SORC5, { t: 'rest.long' }).hero.state.prepOpen, undefined);
});
