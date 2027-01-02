// @ts-check
// Робот смесей (tools/mix-walk.js), быстрая часть: столы из правил 2014 и 2024 и разных книг, герои за ними, игра и смена правил.
// Упало — в сообщении есть стол и герой; разобрать одного: node tools/mix-walk.js --only <решения> --sub <подкласс>.
// Полный обход (каждая книга, 200 случайных столов) идёт ночью: tests/rules/mix-walk-all.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Log, T, grow, mixWalk, randomTable, sound } from '../../tools/mix-walk.js';
import { fresh } from './mix-walk-known.js';

test('быстрый обход: каждая тема 2024, все сразу, «Котёл Таши» частями, случайные столы', () => {
  const log = mixWalk({ quick: true });
  assert.ok(log.n.tables > 30 && log.n.heroes > 80 && log.n.swaps > 200, JSON.stringify(log.n));
  assert.deepEqual(fresh(log), []);
});

test('случайный стол повторяется от того же числа', () => {
  assert.deepEqual(randomTable(5), randomTable(5));
  assert.notDeepEqual(randomTable(5), randomTable(6));
});

test('робот видит сломанного героя: лишний запас, хиты выше максимума, вещь, которой нет', () => {
  /** @type {any} */
  let h;
  const log = new Log();
  grow({ house: { opt: { feats: true } } }, { id: 'champion', cls: 'fighter' }, 'проба', log, (x) => { h = x; }, 3);
  assert.equal(log.found.size, 0);
  assert.deepEqual(sound(h), []);
  const broken = (/** @type {(x: any) => void} */ f) => { const x = structuredClone(h); f(x); return sound(x).join('\n'); };
  assert.match(broken((x) => { x.state.hp.cur = 999; }), /хитов больше/);
  assert.match(broken((x) => { x.state.res = { 'second-wind': 7 }; }), /./);
  assert.match(broken((x) => { x.build.race = 'nobody'; }), /запись героя/);
  assert.ok(T.can('feat:lucky', '2024'));
});
