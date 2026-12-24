// Заклинания с несколькими лучами (просьба Алексея 2026-12-06: Палящий луч, Мистический заряд).
// По «Книге игрока» 2014: Палящий луч — три луча (+1 за круг выше 2), за каждый луч своя дальнобойная атака
// заклинанием, попавший луч — 2к6 огнём; крит считается по каждому лучу отдельно (кости этого луча вдвое).
// Родство со стихией (чародей драконьей крови) прибавляет Харизму к одному броску урона заклинания — к первому лучу.
// Кубики подставлены (seq), числа посчитаны руками. Бумажный герой B: чародей, атака заклинанием +8, Харизма +4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());

/** @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/** Команда без отказа; герой после неё записан правильно. @param {any} hero @param {any} cmd @param {number[]} [vals] */
function ok(hero, cmd, vals = []) {
  const src = seq(vals);
  const r = apply(hero, cmd, rules, { src });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.deepEqual(checkHero(r.hero, rules), []);
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return r;
}

const B = () => paperHeroes().B;
const SR = 'scorching-ray';

test('все сразу: три атаки бросаются при накладывании, как раньше', () => {
  const r = ok(B(), { t: 'cast', spell: SR, slot: 2 }, [12, 3, 20]);
  assert.equal(r.out.cast.rolls.length, 3);
  assert.deepEqual(r.out.cast.rolls.map((/** @type {string} */ id) => r.hero.log.find((/** @type {any} */ e) => e.id === id).total), [20, 11, 28]);
  assert.equal(r.hero.state.rays, undefined);
});

test('по одному: ячейка тратится сразу, лучи бросаются по одному, четвёртого нет', () => {
  let r = ok(B(), { t: 'cast', spell: SR, slot: 3, one: true });
  assert.deepEqual(r.out.cast.rolls, []);
  assert.equal(r.out.cast.rays, 4, 'ячейкой III круга — четыре луча');
  assert.deepEqual(r.hero.state.rays, { spell: SR, left: 4, n: 4, slot: 3 });
  for (const [k, d] of [[1, 15], [2, 1], [3, 20], [4, 9]]) {
    r = ok(r.hero, { t: 'attack', with: SR, ray: true, ...(k === 2 ? { adv: -1 } : {}) }, k === 2 ? [1, 17] : [d]);
    assert.equal(r.out.ray, k, `луч ${k}`);
  }
  assert.equal(r.hero.state.rays, undefined, 'все лучи брошены');
  const no = apply(r.hero, { t: 'attack', with: SR, ray: true }, rules, { src: seq([10]) }).no;
  assert.equal(no?.code, 'no-ray');
});

test('по одному в бою: действие тратит накладывание, лучи его больше не тратят; конец хода гасит лучи', () => {
  let h = ok(B(), { t: 'turn.start' }).hero;
  h = ok(h, { t: 'cast', spell: SR, slot: 2, one: true }).hero;
  assert.equal(h.state.turn.used.action, 1);
  const r = ok(h, { t: 'attack', with: SR, ray: true }, [14]);
  assert.equal(r.hero.state.turn.used.action, 1, 'луч действие не тратит');
  const end = ok(r.hero, { t: 'turn.end' });
  assert.equal(end.hero.state.rays, undefined, 'недоброшенные лучи сгорают с ходом');
});

test('урон всех попавших разом: крит по своему лучу, Родство со стихией — к первому', () => {
  // луч 1 крит: 4к6 = 1+2+3+4 = 10, +4 Харизма = 14; луч 2: 5+6 = 11; луч 3: 6+6 = 12
  const r = ok(B(), { t: 'attack', with: SR, slot: 2, mode: 'dmg', rays: [true, false, false] }, [1, 2, 3, 4, 5, 6, 6, 6]);
  assert.deepEqual(r.out.rays.map((/** @type {any} */ x) => [x.crit, x.total]), [[true, 14], [false, 11], [false, 12]]);
  assert.deepEqual(r.out.sum, { total: 37, by: { fire: 37 } });
});

test('урон по очереди: второй луч (from 1) без Харизмы', () => {
  const a = ok(B(), { t: 'attack', with: SR, slot: 2, mode: 'dmg', rays: [false] }, [3, 3]);
  assert.equal(a.out.sum.total, 10, 'первый: 6 + 4');
  const b = ok(a.hero, { t: 'attack', with: SR, slot: 2, mode: 'dmg', rays: [true], from: 1 }, [3, 3, 3, 3]);
  assert.equal(b.out.sum.total, 12, 'второй, крит: 4к6 = 12, без Харизмы');
});

test('неверные лучи — отказ', () => {
  for (const cmd of [
    { t: 'attack', with: SR, mode: 'dmg', rays: [] },
    { t: 'attack', with: SR, mode: 'crit', rays: [true] },
    { t: 'attack', with: SR, mode: 'dmg', rays: ['да'] },
    { t: 'attack', with: SR, mode: 'dmg', rays: [false], from: -1 },
  ]) assert.ok(apply(B(), cmd, rules, { src: seq([]) }).no, JSON.stringify(cmd));
});

test('оставшиеся лучи вместе (attack ray, count): каждый — свой бросок, лучей больше, чем осталось, не бросить', () => {
  let h = ok(B(), { t: 'cast', spell: SR, slot: 2, one: true }).hero;
  h = ok(h, { t: 'attack', with: SR, ray: true }, [10]).hero;
  const r = ok(h, { t: 'attack', with: SR, ray: true, count: 2, adv: 1 }, [5, 9, 12, 3]);
  assert.equal(r.out.rayRolls.length, 2);
  assert.equal(new Set(r.out.rayRolls).size, 2);
  const at = r.out.rayRolls.map((/** @type {string} */ id) => r.hero.log.find((/** @type {any} */ e) => e.id === id));
  assert.deepEqual(at.map((/** @type {any} */ e) => e.nat), [9, 12], 'слово мастера — каждому из них');
  assert.equal(r.hero.state.rays, undefined, 'лучи кончились');
  assert.ok(apply(h, { t: 'attack', with: SR, ray: true, count: 3 }, rules, { src: seq([5, 9, 12]) }).no, 'осталось только два');
});
