// D5: у каждого события ядра есть общий ответ, у каждой записи — пометка «ждёт авторского эффекта» или свой эффект.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import * as D from '../../engine/format/dict.js';
import { DAMAGE } from '../../engine/body/react.js';
import { ANSWER, FX_WAITS, fxQueue, fxState, unanswered } from '../../engine/fx/status.js';

test('у каждого события ядра есть общий ответ, лишних строк нет', () => {
  assert.deepEqual(unanswered(), []);
  assert.deepEqual(Object.keys(ANSWER).filter((t) => !D.EVENTS[t]), [], 'ответ на событие, которого нет в словаре');
  for (const [t, a] of Object.entries(ANSWER)) assert.ok(['dice', 'body', 'number'].includes(a.how), t);
});

test('удар по телам панели отвечает на все виды урона, которые знает ядро', () => {
  assert.equal(ANSWER['hp.hit'].how, 'body');
  assert.deepEqual(Object.keys(D.DAMAGE).filter((k) => !DAMAGE[/** @type {keyof typeof DAMAGE} */ (k)]), []);
});

test('кубик отвечает на каждый бросок, а событие «бросок» — единственное, что кладёт кубик на стол вместе со спасбросками', () => {
  const dice = Object.entries(ANSWER).filter(([, a]) => a.how === 'dice').map(([t]) => t).sort();
  assert.deepEqual(dice, ['conc.check', 'death.save', 'roll', 'surge']);
});

test('очередь авторских эффектов: все 511 заклинаний (чародей, расы, черты, 100 волшебника, 59 жреца, 8 колдуна, 6 паладина, 17 следопыта, 1 барда, 1 изобретателя , 8 из волшебных вещей и 9 друида) и все умения чародея пока ждут', () => {
  const rules = makeRules(rules2014());
  const q = fxQueue(rules);
  assert.equal(q.total.spells, 511);
  assert.equal(q.spells.length, 511, 'эффектов пока нет — ждут все');
  assert.equal(q.acts.length, q.total.acts);
  assert.ok(q.acts.length > 50, 'умения чародея, метамагия и восемь происхождений');
  assert.equal(FX_WAITS, 'ждёт авторского эффекта');
});

test('запись с полем fx выходит из очереди', () => {
  assert.equal(fxState({}), 'waits');
  assert.equal(fxState({ fx: 'fireball-bloom' }), 'ready');
  const rules = makeRules(rules2014());
  const spells = new Map(rules.spells);
  spells.set('fire-bolt', { ...spells.get('fire-bolt'), fx: 'fire-bolt-spark' });
  const q = fxQueue({ spells, acts: rules.acts });
  assert.equal(q.spells.length, 510);
  assert.ok(!q.spells.some((s) => s.id === 'fire-bolt'));
});
