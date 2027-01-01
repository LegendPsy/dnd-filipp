// Слово мастера к лежащему броску (roll.adv): переключатель «Помеха | Преимущество» стоит и после броска (Алексей
// 2026-12-25). Первый кубик остаётся, второй докидывается; передумали — второй уходит, но своё число помнит: «убрал и
// вернул» нового кубика не даёт. Преимущество не складывается, помеха и преимущество гасят друг друга (PHB 173).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, blankSorcerer } from '../rules/helpers.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const rules = makeRules(standInBundle());

/** @param {any} h @param {any} cmd @param {number[]} [dice] выпавшее, с единицы; лишнего кубика быть не должно */
function run(h, cmd, dice = []) {
  const q = [...dice];
  const r = apply(h, cmd, rules, { src: () => { if (!q.length) throw new Error('брошен лишний кубик'); return /** @type {number} */ (q.shift()) - 1; } });
  assert.equal(r.no ?? null, null, `${cmd.t}: ${r.no?.n}`);
  assert.equal(q.length, 0, 'брошены все кубики');
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
}
const last = (/** @type {any} */ h) => h.log.at(-1);

test('слово мастера после броска: второй к20 докидывается, передумали — итог прежний, вернули — тот же кубик', () => {
  const a = run(structuredClone(FIXTURE.hero), { t: 'roll.check', ab: 'dex', skill: 'stealth' }, [9]).hero;
  const e = last(a);
  const up = run(a, { t: 'roll.adv', roll: e.id, adv: 1 }, [15]);
  assert.deepEqual([last(up.hero).nat, last(up.hero).total - e.total, last(up.hero).adv], [15, 6, 1]);
  assert.equal(up.events.filter((/** @type {any} */ x) => x.t === 'roll').length, 1, 'тот же бросок, а не новый');
  assert.equal(up.hero.log.length, a.log.length, 'в журнале одна запись');
  const down = run(up.hero, { t: 'roll.adv', roll: e.id, adv: -1 });
  assert.equal(last(down.hero).nat, 9, 'помеха берёт меньший из тех же двух');
  const plain = run(down.hero, { t: 'roll.adv', roll: e.id, adv: 0 });
  assert.deepEqual([last(plain.hero).nat, last(plain.hero).total, last(plain.hero).dice.length], [9, e.total, 1]);
  assert.equal(last(run(plain.hero, { t: 'roll.adv', roll: e.id, adv: 1 }).hero).nat, 15, 'нового кубика «убрал и вернул» не даёт');
});

test('слово мастера и своя причина: преимущество не складывается, помеха его гасит', () => {
  const a = run(structuredClone(FIXTURE.hero), { t: 'roll.check', ab: 'dex', skill: 'stealth', adv: 1 }, [9, 3]).hero;
  const e = last(a);
  assert.equal(last(run(a, { t: 'roll.adv', roll: e.id, adv: 1 }).hero).dice.length, 2, 'третьего к20 не бывает');
});

test('слово мастера не меняет числа, заданные заранее, и чужие записи', () => {
  const a = run(structuredClone(FIXTURE.hero), { t: 'roll.check', ab: 'dex' }, [9]).hero;
  assert.equal(apply(a, { t: 'roll.adv', roll: 'нет-такого', adv: 1 }, rules, { src: () => 0 }).no?.code, 'none');
  const luck = structuredClone(a); last(luck).luck = true;
  assert.equal(apply(luck, { t: 'roll.adv', roll: last(luck).id, adv: 1 }, rules, { src: () => 0 }).no?.code, 'not-this');
  const fate = structuredClone(a); last(fate).fate = true;
  assert.equal(apply(fate, { t: 'roll.adv', roll: last(fate).id, adv: 1 }, rules, { src: () => 0 }).no?.code, 'not-this');
});

// XGE 74: атака с преимуществом с Ловкостью, Интеллектом, Мудростью или Харизмой — одну из костей можно перебросить
test('«Эльфийская точность»: преимущество назвали после броска — третий к20 тоже есть, и он помнит своё число', () => {
  const all = makeRules(rules2014());
  /** @type {any} */ const h = blankSorcerer('wild-magic');
  h.build.race = 'elf'; h.build.sub = 'high'; h.build.picks = {};
  h.build.lv = Array.from({ length: 5 }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', picks: {} }));
  h.build.gain = [{ kind: 'feat', id: 'elven-accuracy', ab: { dex: 1 }, picks: {} }];
  h.bag.items = [{ uid: 'w0', id: 'longbow', eq: 'both' }, { uid: 'ar', id: 'arrow', n: 20 }];
  /** @param {any} x @param {any} cmd @param {number[]} dice */
  const go = (x, cmd, dice) => { const q = [...dice]; const r = apply(x, cmd, all, { src: () => { if (!q.length) throw new Error('брошен лишний кубик'); return /** @type {number} */ (q.shift()) - 1; } }); assert.equal(r.no ?? null, null, r.no?.n); return r.hero; };
  const a = go(h, { t: 'attack', with: 'longbow', mode: 'hit' }, [7]);
  const id = last(a).id;
  const up = go(a, { t: 'roll.adv', roll: id, adv: 1 }, [9, 12]);
  assert.deepEqual([last(up).dice.map((/** @type {any} */ d) => d.v), last(up).nat], [[7, 9, 12], 12]);
  const down = go(up, { t: 'roll.adv', roll: id, adv: -1 }, []);
  assert.deepEqual([last(down).dice.map((/** @type {any} */ d) => d.v), last(down).nat], [[7, 9], 7], 'у помехи кубиков два');
  assert.deepEqual(last(go(go(down, { t: 'roll.adv', roll: id, adv: 0 }, []), { t: 'roll.adv', roll: id, adv: 1 }, [])).dice.map((/** @type {any} */ d) => d.v), [7, 9, 12]);
});
