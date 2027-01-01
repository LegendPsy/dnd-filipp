// Второй заход команды «Обещания»: где приложение считало, тратило или давало неверно. Каждая строка — своя находка (ОЩ, ПМ, ПВ).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, act, FIGHT } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';

/** Одна команда: ответ целиком, отказ — ошибка. @param {any} h @param {any} cmd @param {number[]} [vals] @returns {any} */
function go(h, cmd, vals = []) {
  let i = 0;
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
  assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || cmd.with || ''}: ${r.no?.n}`);
  return r;
}
/** Отказ. @param {any} h @param {any} cmd @returns {any} */
const no = (h, cmd) => /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 })).no;
/** Друид в теле существа. @param {string} id @returns {any} */
function beast(id) {
  const h = hero('druid', 18, 'circle-of-the-moon');
  h.state.form = { id, via: 'wild-shape', hp: { cur: D({ ...h, state: { ...h.state, form: { id, via: 'wild-shape', hp: { cur: 1, temp: 0 } } } }).form.hp.max, temp: 0 } };
  return h;
}
const withSum = (/** @type {string} */ id, /** @type {any} */ more = {}) => {
  const h = hero('wizard', 20, 'school-of-evocation');
  h.state.sum = [{ uid: 's1', id, via: 'conjure-animals', slot: 5, cls: 'wizard', hp: { cur: 26 }, turn: 'own-init', order: 'none', ...more }];
  return h;
};

// ——— облик и призванный: одно существо, один удар (ОЩ-93, 94, 95, 96, 99, 109) ———

test('паук в облике: яд отдельно от укуса, спасбросок назван, на крите яд не удваивается (ОЩ-93)', () => {
  const r = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'dmg' }, [6, 3, 4]);
  assert.deepEqual([r.out.sum.total, r.out.sum.by], [9, { pierce: 9 }]);
  assert.deepEqual([r.out.apart.total, r.out.apart.by, Object.values(r.out.apart.late)], [7, { poi: 7 }, ['half']]);
  assert.deepEqual([r.out.strike.save, r.out.strike.dc, r.out.strike.half], ['con', 11, true]);
  const cr = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'crit' }, [6, 6, 3, 4]);
  assert.deepEqual([cr.out.sum.total, cr.out.apart.total], [15, 7]);
});

test('паутина в облике: урона нет, ошибки нет, цель опутана (ОЩ-94)', () => {
  for (const mode of ['dmg', 'crit']) {
    const r = go(beast('giant-spider'), { t: 'attack', with: 'giant-spider-web', mode });
    assert.equal(r.out.sum.total, 0);
    assert.deepEqual(r.out.strike.cond, ['restrained']);
    assert.match(r.out.strike.note, /Сл 12/);
  }
});

test('каждый удар каждого существа в облике бросается, и числа те же, что у призванного (ОЩ-93…95, 109)', () => {
  for (const x of rules.creatures.values()) {
    const atks = [...(/** @type {any} */ (x).actions || []), ...(/** @type {any} */ (x).bonus || [])].filter((/** @type {any} */ a) => a.atk && typeof a.hit === 'number');
    if (!atks.length || typeof /** @type {any} */ (x).ac !== 'number') continue;
    const h = beast(x.id);
    const rows = D(h).form.attacks;
    for (const a of atks) {
      const row = rows.find((/** @type {any} */ y) => y.with === a.id);
      if (!row) continue;
      const charge = row.charge ? { charge: true } : {};
      const mine = go(h, { t: 'attack', with: a.id, mode: 'dmg', ...charge });
      const types = a.dmg?.find((/** @type {any} */ d) => Array.isArray(d.t));
      const its = go(withSum(x.id), { t: 'summon.attack', uid: 's1', with: a.id, mode: 'dmg', ...charge, ...(types ? { type: types.t[0] } : {}) });
      assert.deepEqual(mine.out.strike, its.out.strike, a.id);
      assert.deepEqual(mine.out.charge, its.out.charge, a.id);
      assert.equal(mine.out.apart?.total, its.out.apart?.total, `${a.id}: отдельный урон`);
      const all = its.out.rolls.reduce((/** @type {number} */ n, /** @type {string} */ id) => n + its.hero.log.find((/** @type {any} */ e) => e.id === id).total, 0);
      assert.equal(mine.out.sum.total + (mine.out.apart?.total || 0), all, `${a.id}: урон`);
      if (a.save) assert.ok(mine.out.strike?.save, `${a.id}: спасбросок назван`);
    }
  }
});

test('кабан в облике: с разбега больше урона и спасбросок; у удара без натиска разбега нет (ОЩ-95)', () => {
  const h = beast('giant-boar');
  const a = go(h, { t: 'attack', with: 'giant-boar-tusk' }, [15]);
  assert.equal(a.out.attack.charge, 20);
  const r = go(a.hero, { t: 'attack', with: 'giant-boar-tusk', mode: 'dmg', charge: true }, [3, 3, 5, 5]);
  assert.equal(r.out.sum.total, 19);
  assert.deepEqual(r.out.charge, { feet: 20, save: 'str', dc: 13, cond: ['prone'] });
  assert.ok(no(beast('giant-spider'), { t: 'attack', with: 'giant-spider-bite', mode: 'dmg', charge: true }));
});

test('квазит в облике: слова действия на карточке, невидимость встаёт и кончается на атаке и с обликом (ОЩ-96)', () => {
  const h = beast('quasit');
  assert.match(act(h, 'quasit-invisible').note, /невидим/);
  const on = go(h, { t: 'use', act: 'quasit-invisible' }).hero;
  assert.ok(D(on).cond.includes('invisible'));
  assert.ok(!D(go(on, { t: 'attack', with: 'quasit-claw' }, [10]).hero).cond.includes('invisible'));
  assert.ok(!D(go(on, { t: 'form.leave' }).hero).cond.includes('invisible'));
  for (const x of rules.creatures.values()) for (const a of D(beast(x.id)).acts.filter((/** @type {any} */ y) => y.src?.kind === 'creature')) assert.ok(a.note || a.dmg || a.save || a.heal || a.summon, `${a.id}: карточке нечего сказать`);
});

test('шкура чудовища в облике: свои виды урона и чем пробивается (ОЩ-99)', () => {
  const x = beast('xorn');
  const left = (/** @type {any} */ h, /** @type {any} */ cmd) => h.state.form.hp.cur - go(h, { t: 'hp.damage', ...cmd }).hero.state.form.hp.cur;
  assert.equal(left(x, { n: 20, type: 'blunt' }), 20);
  assert.equal(no(x, { t: 'hp.damage', n: 20, type: 'slash' }).need.field, 'adamantine');
  assert.equal(left(x, { n: 20, type: 'slash', adamantine: false }), 10);
  const imp = beast('imp');
  assert.match(no(imp, { t: 'hp.damage', n: 4, type: 'pierce' }).n, /посеребр/);
  assert.deepEqual([left(imp, { n: 4, type: 'pierce', silver: true }), left(imp, { n: 4, type: 'pierce', silver: false })], [4, 2]);
});

// ——— «Устойчивость исчадия» (ОЩ-86) ———

test('«Устойчивость исчадия»: магическое и серебряное оружие её пробивает, прочий урон нет', () => {
  const h = hero('warlock', 10, 'fiend');
  h.state.modes = { 'fiendish-resilience': 'slash' };
  const max = h.state.hp.cur;
  assert.equal(no(h, { t: 'hp.damage', n: 40, type: 'slash' }).need.field, 'bane');
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'slash', bane: true }).hero.state.hp.cur, max - 40);
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'slash', bane: false }).hero.state.hp.cur, max - 20);
  h.state.modes = { 'fiendish-resilience': 'fire' };
  assert.equal(go(h, { t: 'hp.damage', n: 40, type: 'fire' }).hero.state.hp.cur, max - 20);
});
