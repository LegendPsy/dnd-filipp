// «Можно ли сейчас» у дел призванного (engine/core/summons.js sumFree): по нему плитка версии 2.0 горит или погашена.
// Правило в двух местах (вид плитки и сама команда) не должно разойтись: здесь каждое существо правил в разных
// положениях боя, и ответ sumFree сверяется с тем, пустила ли команда.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { sumFree } from '../../engine/core/summons.js';
import { BASIC_ACTS } from '../../engine/format/dict.js';
import { DRUID } from '../../stand/sheet/druid.js';

const rules = makeRules(rules2014());
const BASIC = ['dodge', 'dash', 'disengage', 'help', 'hide'];
/** @param {any} h @param {any[]} cmds @returns {any} */
const run = (h, ...cmds) => { for (const c of cmds) { const r = apply(h, c, rules, { src: () => 9 }); if (!r.no) h = r.hero; } return h; };

/** Герой с одним призванным. @param {string} id @param {any} [more] @returns {any} */
function withOne(id, more = {}) {
  /** @type {any} */ const h = structuredClone(DRUID);
  h.state.sum = [{ uid: 's1', id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 20 }, turn: 'own-init', order: 'none', ...more }];
  delete h.state.conc;
  return h;
}

/** Сверить все дела призванного с командами. @param {any} h @param {string} where @returns {number} */
function same(h, where) {
  const s = derive(h, rules).sum[0];
  if (!s) return 0;
  const fight = !!h.state.turn;
  let n = 0;
  /** @param {any} a @param {any} cmd @param {boolean} [basic] */
  const one = (a, cmd, basic) => {
    const r = apply(h, cmd, rules, { src: () => 9 });
    const ok = !r.no || !!r.no.need; // вопрос ядра — не отказ
    assert.equal(sumFree(s, a, { fight, basic }), ok, `${where}: ${s.id} «${a.n}» — плитка и команда разошлись (${JSON.stringify(r.no?.n || '')})`);
    n++;
  };
  for (const a of s.attacks) one(a, { t: 'summon.attack', uid: 's1', with: a.with, ...(a.cost === 'reaction' ? { react: true } : {}) });
  for (const a of s.acts) one(a, { t: 'summon.use', uid: 's1', act: a.id });
  for (const id of BASIC) one(BASIC_ACTS.find((b) => b.id === id), { t: 'summon.use', uid: 's1', act: id }, true);
  return n;
}

test('плитка призванного горит ровно тогда, когда команда пускает: все существа, все положения боя', () => {
  const start = { t: 'turn.start' };
  const end = { t: 'turn.end' };
  const go = { t: 'summon.turn', uid: 's1' };
  const order = { t: 'summon.order', uid: 's1' };
  let n = 0;
  for (const id of rules.creatures.keys()) {
    const h = withOne(id);
    n += same(h, 'вне боя');
    const mine = run(h, start);
    n += same(mine, 'ход героя');
    const his = run(mine, end, go);
    n += same(his, 'его ход');
    const s = derive(his, rules).sum[0];
    if (s.attacks[0]) n += same(run(his, { t: 'summon.attack', uid: 's1', with: s.attacks[0].with }), 'после первой атаки');
    n += same(run(his, { t: 'summon.use', uid: 's1', act: 'dash' }), 'после Рывка');
    n += same(run(his, { t: 'summon.cond', uid: 's1', id: 'stunned' }), 'ошеломлён');
    const need = run(withOne(id, { turn: 'after-me', order: 'bonus' }), start);
    n += same(run(need, end), 'без приказа');
    n += same(run(need, order, end), 'с приказом');
    n += same(run(withOne(id, { turn: 'my-turn', order: 'action', kind: 'companion', atks: 2 }), start, order), 'спутник по приказу');
    n += same(run(withOne(id, { kind: 'familiar', chain: true }), start), 'фамильяр сам');
    n += same(run(withOne(id, { kind: 'familiar', chain: true }), start, { ...order, how: 'forgo' }), 'фамильяр вместо атаки');
    n += same(run(withOne(id, { kind: 'steed' }), { t: 'summon.ride', uid: 's1' }, start), 'верхом');
  }
  assert.ok(n > 5000, `сверено ${n}`);
});
