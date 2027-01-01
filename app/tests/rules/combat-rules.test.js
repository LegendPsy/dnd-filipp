// Состояния и общие правила боя 2014 года (сверка 2026-12-24, часть 8 очереди): к чему применяется, когда начинается и
// когда кончается. Ожидания выписаны руками из SRD 5.1 («Conditions», «Combat», «Weapon Properties») и Sage Advice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { foeAdv } from '../../engine/core/foes.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/** @param {string} cls @param {number} lvl @param {{race?: string, items?: any[], picks?: any}} [o] */
function hero(cls, lvl, o = {}) {
  const h = blankSorcerer('x');
  h.build.race = o.race || 'human';
  h.build.base = { str: 15, dex: 14, con: 14, int: 8, wis: 12, cha: 10 };
  h.build.picks = o.picks || {};
  h.build.lv = Array.from({ length: lvl }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: {} }));
  h.bag.items = o.items || [];
  h.state.hp = { cur: 1, temp: 0 };
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 10) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 9 }).no;
const MY_TURN = [{ t: 'fight.start' }, { t: 'turn.start' }];
const sword = () => [{ uid: 'a', id: 'longsword', eq: 'main' }];
const row = (/** @type {any} */ s, /** @type {string} */ uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);
const down = (/** @type {any} */ h) => run(h, [{ t: 'hp.damage', n: h.state.hp.cur }]).hero;

// ——— 0 хитов ———

test('стабилен: успехи и провалы обнуляются; ранили снова — спасброски с нуля', () => {
  const st = run(down(hero('fighter', 5)), [{ t: 'roll.death' }, { t: 'roll.death' }, { t: 'roll.death' }, { t: 'roll.death' }], [5, 12, 12, 12]).hero;
  assert.deepEqual(st.state.death, { ok: 0, fail: 0, stable: true });
  const hit = run(st, [{ t: 'hp.damage', n: 1, crit: false }]).hero;
  assert.deepEqual(hit.state.death, { ok: 0, fail: 1 });
  assert.deepEqual(run(hit, [{ t: 'roll.death' }], [15]).hero.state.death, { ok: 1, fail: 1 });
  assert.deepEqual(run(run(down(hero('fighter', 5)), [{ t: 'roll.death' }], [5]).hero, [{ t: 'death.stable' }]).hero.state.death, { ok: 0, fail: 0, stable: true });
});

test('1 на спасброске от смерти — два провала, даже если с прибавками вышло 10', () => {
  const h = down(hero('fighter', 5));
  h.over = [{ k: 'save.all', v: 12, note: 'проверка' }];
  assert.deepEqual(run(h, [{ t: 'roll.death' }], [1]).hero.state.death, { ok: 0, fail: 2 });
  assert.deepEqual(run(h, [{ t: 'roll.death' }], [2]).hero.state.death, { ok: 1, fail: 0 });
});

test('урон при 0 хитов — провал, даже если его приняли временные хиты; крит — два', () => {
  const h = run(down(hero('fighter', 5)), [{ t: 'hp.temp', n: 10 }]).hero;
  assert.deepEqual(run(h, [{ t: 'hp.damage', n: 4, crit: false }]).hero.state.death, { ok: 0, fail: 1 });
  assert.equal(run(h, [{ t: 'hp.damage', n: 4, crit: true }]).hero.state.death.fail, 2);
});

test('умер от истощения и воскрешён: остаётся 5 ступень, не смертельная 6', () => {
  const r = run(hero('fighter', 5), [{ t: 'exh.set', n: 6 }, { t: 'death.revive' }]);
  assert.equal(r.hero.state.exh, 5);
  assert.equal(r.hero.state.hp.cur, 1);
});

// ——— временные хиты и урон ———

test('новые временные хиты вместо прежних: Доспех Агатиса кончается; меньшие его не трогают', () => {
  const h = hero('warlock', 3);
  h.state.hp.temp = 5;
  h.state.act = [{ id: 'armor-of-agathys', src: 'spell', slot: 1, left: '1 h' }];
  assert.equal(run(h, [{ t: 'hp.temp', n: 4 }]).hero.state.act.length, 1);
  assert.equal(run(h, [{ t: 'hp.temp', n: 8, fresh: true }]).hero.state.act.length, 0);
  assert.equal(run(h, [{ t: 'hp.damage', n: 5 }]).hero.state.act.length, 0);
});

test('Окаменевший: сопротивление всему урону и тогда, когда вид не назван', () => {
  const h = run(hero('fighter', 5), [{ t: 'cond.on', id: 'petrified' }]).hero;
  assert.equal(run(h, [{ t: 'hp.damage', n: 21 }]).out.taken, 10);
  assert.equal(run(h, [{ t: 'hp.damage', n: 21, type: 'fire' }]).out.taken, 10);
});

// ——— состояния ———

test('недееспособный не атакует: ни вне боя, ни оставшейся атакой действия «Атака»', () => {
  const h = hero('fighter', 5, { items: sword() });
  for (const id of ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious']) {
    assert.equal(no(run(h, [{ t: 'cond.on', id }]).hero, { t: 'attack', with: 'a' })?.code, 'incapacitated', id);
  }
  const mid = run(h, [...MY_TURN, { t: 'attack', with: 'a' }, { t: 'cond.on', id: 'stunned' }]).hero;
  assert.equal(no(mid, { t: 'attack', with: 'a' })?.code, 'incapacitated');
});

test('недееспособность от эффекта (Гипнотический узор) прерывает концентрацию и Уклонение', () => {
  const h = run(hero('wizard', 5), [...MY_TURN, { t: 'use', act: 'dodge' }]).hero;
  h.state.conc = { id: 'web' };
  const r = run(h, [{ t: 'eff.add', spell: 'hypnotic-pattern' }]).hero;
  assert.equal(r.state.conc, null);
  assert.ok(!r.state.act.some((/** @type {any} */ a) => a.id === 'dodge'));
});

test('Уклонение при скорости 0 не берётся, а начатое пропадает', () => {
  const h = run(hero('fighter', 5), MY_TURN).hero;
  assert.equal(no(run(h, [{ t: 'cond.on', id: 'grappled' }]).hero, { t: 'use', act: 'dodge' })?.code, 'speed');
  assert.equal(run(h, [{ t: 'use', act: 'dodge' }, { t: 'cond.on', id: 'restrained' }]).hero.state.act.length, 0);
});

test('одно состояние от двух источников: у каждого своя длительность, снимаются по отдельности', () => {
  const two = [{ t: 'cond.on', id: 'charmed', by: 'Мавка', dur: '1 h' }, { t: 'cond.on', id: 'charmed', by: 'Дриада', dur: '1 min' }];
  const h = run(hero('fighter', 5, { items: sword() }), two).hero;
  assert.equal(h.state.cond.length, 2);
  for (const vs of ['Мавка', 'Дриада']) assert.equal(no(h, { t: 'attack', with: 'a', vs })?.code, 'charmed');
  const later = run(h, [{ t: 'time.pass', min: 2 }]).hero;
  assert.deepEqual(later.state.cond.map((/** @type {any} */ c) => c.by), ['Мавка']);
  assert.deepEqual(run(h, [{ t: 'cond.off', id: 'charmed', by: 'Мавка' }]).hero.state.cond.map((/** @type {any} */ c) => c.by), ['Дриада']);
  assert.equal(run(h, [{ t: 'cond.off', id: 'charmed' }]).hero.state.cond.length, 0);
  // то же от того же — новая длительность, не вторая запись
  assert.equal(run(h, [two[1]]).hero.state.cond.length, 2);
});

test('Дикий облик спадает без сознания и при смерти; истощение 4 делит хиты зверя', () => {
  const wolf = run(hero('druid', 4), [{ t: 'form.enter', creature: 'wolf', via: 'wild-shape' }]).hero;
  assert.equal(run(wolf, [{ t: 'cond.on', id: 'unconscious' }]).hero.state.form, null);
  assert.equal(run(wolf, [{ t: 'exh.set', n: 6 }]).hero.state.form, null);
  assert.ok(run(wolf, [{ t: 'cond.on', id: 'stunned' }]).hero.state.form);
  const r = run(wolf, [{ t: 'exh.set', n: 4 }]).hero;
  assert.equal(r.state.form.hp.cur, 5);
  assert.equal(derive(r, rules).form.hp.max, 5);
});

test('цель без сознания лежит: издали преимущество и помеха гасят друг друга, вблизи преимущество', () => {
  const st = { foes: [{ id: 'f1', n: 'Орк', cond: ['unconscious'] }] };
  assert.deepEqual(foeAdv(st, 'f1', { range: 'ranged' }).adv.sort(), [-1, 1]);
  assert.deepEqual(foeAdv(st, 'f1', { range: 'melee' }).adv, [1]);
});

// ——— свойства оружия ———

const dis = (/** @type {any} */ h, /** @type {string} */ uid, /** @type {string[]} */ yes = []) => {
  const s = derive(h, rules);
  return rollInfo(s, { kind: 'attack', attack: row(s, uid), yes }).adv;
};

test('тяжёлое оружие у Маленького — помеха; Среднему и увеличенному не мешает', () => {
  const items = [{ uid: 'g', id: 'greatsword', eq: 'both' }, { uid: 'l', id: 'longsword' }, { uid: 'b', id: 'longbow' }];
  const small = hero('fighter', 5, { race: 'gnome', items });
  assert.deepEqual(['g', 'b', 'l'].map((u) => dis(small, u)), [-1, -1, 0]);
  assert.equal(dis(hero('fighter', 5, { items }), 'g'), 0);
  const big = structuredClone(small);
  big.state.act = [{ id: 'o-enlarge-reduce', src: 'other', spell: 'enlarge-reduce', left: '1 min', opts: { way: 'enlarge' } }];
  assert.equal(dis(big, 'g'), 0);
});

test('длинное копьё: помеха, только если цель в 5 футах', () => {
  const h = hero('fighter', 5, { items: [{ uid: 'c', id: 'lance', eq: 'both' }] });
  assert.equal(dis(h, 'c'), 0);
  assert.equal(dis(h, 'c', ['near:5']), -1);
});

test('перезарядка: один выстрел за действие; с чертой «Эксперт в арбалетах» — все атаки', () => {
  const items = [{ uid: 'x', id: 'light-crossbow', eq: 'both' }, { uid: 'bt', id: 'bolt', n: 20 }];
  const shot = { t: 'attack', with: 'x' };
  const once = run(hero('fighter', 5, { items }), [...MY_TURN, shot]).hero;
  assert.equal(no(once, shot)?.code, 'loading');
  // следующий ход и новое действие — снова выстрел
  run(once, [{ t: 'turn.end' }, { t: 'turn.start' }, shot]);
  // луком — сколько есть атак
  run(hero('fighter', 5, { items: [{ uid: 'x', id: 'longbow', eq: 'both' }, { uid: 'ar', id: 'arrow', n: 20 }] }), [...MY_TURN, shot, shot]);
  const feat = hero('fighter', 5, { race: 'human-variant', items, picks: { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'crossbow-expert', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' } });
  run(feat, [...MY_TURN, shot, shot]);
});
