// НЕ БРОШЕНО — НЕ ПОТЕРЯНО (тестировщики, 2026-12-27: ЛМ-8, ЛМ-11). Урон записан — спасбросок концентрации ждёт отдельно;
// ячейка за «Оживить защитника» возвращает защитника, а не уходит ни на что.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { forgeHero, beastHero } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
const bad = (/** @type {any} */ h) => checkHero(h, rules).filter((x) => /^(state|hero\.prefs)/.test(x));
/** @param {any} hero @param {any[]} cmds @param {number} [v] что выпадает: 0 — единица */
function run(hero, cmds, v = 0) {
  let h = hero;
  /** @type {any} */
  let r = { out: {}, events: [] };
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src: () => v });
    assert.equal(r.no ?? null, null, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    h = r.hero;
    assert.deepEqual(bad(h), [], JSON.stringify(cmd));
  }
  return { hero: h, out: r.out, events: r.events };
}
const refuse = (/** @type {any} */ hero, /** @type {any} */ cmd) => /** @type {any} */ (apply(hero, cmd, rules, { src: () => 0 })).no;
const rolls = (/** @type {any} */ r) => r.events.filter((/** @type {any} */ e) => e.t === 'roll');

// ——— концентрация после урона ———

/** Изобретатель держит «Огонь фей» (концентрация). */
const holder = () => {
  const h = forgeHero(6);
  h.state.conc = { id: 'faerie-fire' };
  h.state.act = [{ id: 'faerie-fire', src: 'spell', conc: true, left: '1 min' }];
  return h;
};
const HURT = (/** @type {number} */ n) => ({ t: 'hp.damage', n, later: true });

test('урон записан без броска, спасбросок ждёт со своей сложностью', () => {
  const was = holder();
  const r = run(was, [HURT(24)]);
  assert.equal(rolls(r).length, 0);
  assert.equal(r.hero.state.hp.cur, was.state.hp.cur - 24);
  assert.deepEqual(r.hero.state.concDue, [12]);
  assert.ok(r.hero.state.conc, 'пока не бросили, концентрация держится');
});

test('за каждый урон свой спасбросок, сначала самый давний; удержал — ждёт следующий', () => {
  const two = run(holder(), [HURT(24), HURT(3)]).hero;
  assert.deepEqual(two.state.concDue, [12, 10]);
  const one = run(two, [{ t: 'conc.check', due: true }], 19);
  assert.equal(one.out.conc.dc, 12);
  assert.ok(one.out.conc.ok);
  assert.deepEqual(one.hero.state.concDue, [10]);
  const none = run(one.hero, [{ t: 'conc.check', due: true }], 19).hero;
  assert.equal(none.state.concDue, undefined);
  assert.equal(refuse(none, { t: 'conc.check', due: true }).code, 'none');
});

test('провалил — концентрации нет, и остальные спасброски уже не нужны', () => {
  const h = run(holder(), [HURT(24), HURT(3), { t: 'conc.check', due: true }], 0).hero;
  assert.equal(h.state.conc ?? null, null);
  assert.equal(h.state.concDue, undefined);
});

test('перестал держать сам — ждать нечего; упал без сознания — тоже', () => {
  assert.equal(run(holder(), [HURT(5), { t: 'conc.drop' }]).hero.state.concDue, undefined);
  const down = run(holder(), [HURT(5), HURT(999)]).hero;
  assert.equal(down.state.concDue, undefined);
});

// ——— погибший призванный возвращается ———

for (const [name, make, call, back, id] of /** @type {[string, () => any, any, string, string][]} */ ([
  ['Оживить защитника', () => forgeHero(6), { t: 'use', act: 'steel-defender' }, 'steel-defender-revive', 'steel-defender'],
  ['Вернуть спутника', () => beastHero(true), { t: 'use', act: 'primal-companion-call', opts: { creature: 'beast-of-the-sky' } }, 'primal-companion-revive', 'beast-of-the-sky'],
])) {
  const BACK = { t: 'use', act: back, opts: { slot: 1 } };
  const slots = (/** @type {any} */ h) => derive(h, rules).slots[0].left;
  const uid = (/** @type {any} */ h) => h.state.sum[0].uid;
  const dead = () => { const h = run(make(), [call]).hero; return run(h, [{ t: 'summon.hurt', uid: uid(h), n: 200 }]).hero; };

  test(`${name}: погиб — встал тем же самым со всеми хитами, ячейка потрачена`, () => {
    const h = run(make(), [call]).hero;
    const full = h.state.sum[0].hp.cur;
    const d = dead();
    assert.equal(d.state.sum, undefined);
    const r = run(d, [BACK]);
    assert.equal(r.hero.state.sum.length, 1);
    assert.equal(r.hero.state.sum[0].id, id);
    assert.equal(r.hero.state.sum[0].hp.cur, full);
    assert.equal(slots(r.hero), slots(d) - 1);
    assert.equal(r.hero.state.fallen, undefined);
  });

  test(`${name}: в бою встаёт через минуту, до этого второй ячейки не берёт`, () => {
    let h = run(dead(), [{ t: 'turn.start' }, BACK]).hero;
    assert.equal(h.state.sum, undefined);
    h = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
    assert.equal(refuse(h, BACK).code, 'already');
    for (let i = 0; i < 9; i++) h = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
    assert.equal(h.state.sum?.length, 1);
    // бой кончился раньше — минута прошла вместе с ним
    assert.equal(run(dead(), [{ t: 'turn.start' }, BACK, { t: 'fight.end' }]).hero.state.sum?.length, 1);
  });

  test(`${name}: жив, не создавали, прошёл час — ячейка цела, сказано почему`, () => {
    assert.match(refuse(run(make(), [call]).hero, BACK).n, /жив: оживлять некого/);
    assert.match(refuse(make(), BACK).n, /Оживлять некого/);
    assert.match(refuse(run(dead(), [{ t: 'rest.short' }]).hero, BACK).n, /не больше часа назад/);
    const fresh = run(dead(), [call]).hero;
    assert.equal(fresh.state.fallen, undefined, 'на его место пришёл новый');
  });
}

test('«Приказ защитнику» — только пока защитник есть', () => {
  const ok = (/** @type {any} */ h) => derive(h, rules).acts.find((/** @type {any} */ a) => a.id === 'steel-defender-command')?.ok;
  assert.equal(ok(forgeHero(6)), false);
  assert.notEqual(ok(run(forgeHero(6), [{ t: 'use', act: 'steel-defender' }]).hero), false);
});
