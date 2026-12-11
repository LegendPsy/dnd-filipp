// Заряды и заклинания из вещей (этап И4б): жезлы, посохи, кольца накладывают заклинания кнопкой, заряды тратятся
// и возвращаются на рассвете, на последнем заряде — бросок к20. Цифры по английской книге мастера 2014 (DMG, глава 7).
// Тестовый герой — чародей 5 уровня (stand/sheet/fixture.js): Сл заклинаний 15, атака заклинанием +7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** Кубик по списку, дальше — тройки. @param {number[]} vals */
const seq = (vals = []) => {
  let i = 0;
  return () => (vals[i++] ?? 3) - 1;
};
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals) => {
  const r = apply(h, cmd, rules, { src: seq(vals) });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const refuse = (h, cmd) => {
  const r = apply(h, cmd, rules, { src: seq() });
  assert.ok(r.no, 'ждал отказ');
  return r.no;
};
/** @param {any} h @param {string} id @param {{slot?:string, att?:boolean}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id });
  const uid = r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** Кости броска из журнала. @param {any} r @param {string} id */
const rollOf = (r, id) => r.hero.log.find((/** @type {any} */ e) => e.id === id);

test('Данные: у жезлов, посохов и колец есть заклинания, у всех заклинаний есть запись в правилах', () => {
  const withActs = real.items.filter((/** @type {any} */ x) => x.acts?.some((/** @type {any} */ a) => a.spell));
  assert.ok(withActs.length > 200, `вещей с заклинаниями ${withActs.length}`);
  for (const x of withActs) for (const a of x.acts.filter((/** @type {any} */ y) => y.spell)) assert.ok(rules.spells.get(a.spell), `${x.id}: нет заклинания ${a.spell}`);
});

test('Жезл огненных шаров (DMG 210): в руке — кнопка; 1 заряд — Огненный шар 3 круга Сл 15, 3 заряда — 5 круга', () => {
  const inBag = put(hero(), 'wand-of-fireballs', { att: true });
  assert.ok(!sheet(inBag.h).acts.some((/** @type {any} */ a) => a.spell === 'fireball'), 'в сумке жезл не накладывает');
  const w = put(hero(), 'wand-of-fireballs', { slot: 'main', att: true });
  const s = sheet(w.h);
  const act = s.acts.find((/** @type {any} */ a) => a.spell === 'fireball');
  assert.equal(act.n, 'Огненный шар');
  assert.equal(act.dc, 15);
  assert.deepEqual([s.charges[w.uid].left, s.charges[w.uid].max], [7, 7]);
  // сколько зарядов — спросит
  assert.equal(refuse(w.h, { t: 'use', act: act.id }).need?.field, 'n');
  const r1 = run(w.h, { t: 'use', act: act.id, opts: { n: 1 } });
  assert.equal(r1.out.cast.slot, 3);
  assert.equal(r1.out.cast.dc, 15);
  assert.equal(rollOf(r1, r1.out.cast.rolls[0]).dice.length, 8, '8к6 на 3 круге');
  assert.equal(sheet(r1.hero).charges[w.uid].left, 6);
  const r3 = run(r1.hero, { t: 'use', act: act.id, opts: { n: 3 } });
  assert.equal(r3.out.cast.slot, 5);
  assert.equal(rollOf(r3, r3.out.cast.rolls[0]).dice.length, 10, '10к6 на 5 круге');
  assert.equal(sheet(r3.hero).charges[w.uid].left, 3);
  // зарядов меньше, чем просят — отказ с подсказкой «на рассвете»
  assert.equal(refuse(r3.hero, { t: 'use', act: act.id, opts: { n: 4 } }).code, 'no-charges');
});

test('Жезл огненных шаров: заряды вернулись на рассвете (продолжительный отдых) — 1к6 + 1', () => {
  const w = put(hero(), 'wand-of-fireballs', { slot: 'main', att: true });
  const act = sheet(w.h).acts.find((/** @type {any} */ a) => a.spell === 'fireball');
  const r = run(w.h, { t: 'use', act: act.id, opts: { n: 6 } });
  assert.equal(sheet(r.hero).charges[w.uid].left, 1);
  // кубики продолжительного отдыха до зарядов: кости хитов не бросаются; 1к6 = 4 → 4 + 1 = 5
  const back = run(r.hero, { t: 'rest.long' }, [4, 4, 4, 4, 4, 4]);
  assert.equal(sheet(back.hero).charges[w.uid].left, 6);
});

test('Последний заряд жезла: к20 = 1 — жезл рассыпался; к20 = 2 — остался', () => {
  const w = put(hero(), 'wand-of-magic-missiles', { slot: 'main' });
  const act = sheet(w.h).acts.find((/** @type {any} */ a) => a.spell === 'magic-missile');
  // 7 зарядов — Волшебная стрела 7 круга: 9 стрел по 1к4 + 1 (9 кубиков), потом к20
  const dice = Array(9).fill(2);
  const gone = run(w.h, { t: 'use', act: act.id, opts: { n: 7 } }, [...dice, 1]);
  assert.equal(gone.out.cast.slot, 7);
  assert.equal(gone.out.last.did, 'gone');
  assert.equal(gone.out.last.roll, 1);
  assert.ok(!gone.hero.bag.items.some((/** @type {any} */ x) => x.uid === w.uid));
  assert.ok(gone.events.some((/** @type {any} */ e) => e.t === 'item.gone'));
  const kept = run(w.h, { t: 'use', act: act.id, opts: { n: 7 } }, [...dice, 2]);
  assert.equal(kept.out.last.did, 'keep');
  assert.equal(sheet(kept.hero).charges[w.uid].left, 0);
});

test('Последний заряд посоха могущества (DMG 202): 20 — вернулось 1к8 + 2; 1 — остаётся боевым посохом +2', () => {
  const st = put(hero(), 'staff-of-power', { slot: 'main', att: true });
  const lucky = run(st.h, { t: 'item.charges', uid: st.uid, n: 20 }, [20, 5]);
  assert.equal(lucky.out.last.did, 'gain');
  assert.equal(lucky.out.last.got, 7);
  assert.equal(sheet(lucky.hero).charges[st.uid].left, 7);
  const broke = run(st.h, { t: 'item.charges', uid: st.uid, n: 20 }, [1]);
  const it = broke.hero.bag.items.find((/** @type {any} */ x) => x.uid === st.uid);
  assert.deepEqual([it.id, it.base, it.att, it.ch], ['plus-2-weapon', 'quarterstaff', undefined, undefined]);
});

test('Посох ударов (DMG 203): к20 = 1 на последнем заряде — обычный боевой посох', () => {
  const st = put(hero(), 'staff-of-striking', { slot: 'main', att: true });
  const r = run(st.h, { t: 'item.charges', uid: st.uid, n: 10 }, [1]);
  assert.equal(r.hero.bag.items.find((/** @type {any} */ x) => x.uid === st.uid).id, 'quarterstaff');
  assert.equal(r.out.last.into, rules.items.get('quarterstaff').n);
});

test('Заряды вручную: потратить и вернуть; больше, чем есть, нельзя', () => {
  const st = put(hero(), 'staff-of-striking', { slot: 'main', att: true });
  const a = run(st.h, { t: 'item.charges', uid: st.uid, n: 3 });
  assert.equal(sheet(a.hero).charges[st.uid].left, 7);
  const b = run(a.hero, { t: 'item.charges', uid: st.uid, n: -2 });
  assert.equal(sheet(b.hero).charges[st.uid].left, 9);
  assert.equal(refuse(b.hero, { t: 'item.charges', uid: st.uid, n: 10 }).code, 'no-charges');
  assert.equal(refuse(st.h, { t: 'item.charges', uid: st.uid, n: -1 }).code, 'full');
});

test('Свет и Дневной свет из Плавающего шара (DMG 166): Свет сколько угодно, Дневной свет раз до рассвета', () => {
  const g = put(hero(), 'driftglobe', { slot: 'main' });
  const s = sheet(g.h);
  const day = s.acts.find((/** @type {any} */ a) => a.spell === 'daylight');
  const light = s.acts.find((/** @type {any} */ a) => a.spell === 'light');
  assert.deepEqual([s.res[day.res].left, s.res[day.res].max], [1, 1]);
  const r = run(g.h, { t: 'use', act: day.id });
  assert.equal(r.out.cast.slot, 3);
  assert.equal(refuse(r.hero, { t: 'use', act: day.id }).code, 'used');
  run(run(r.hero, { t: 'use', act: light.id }).hero, { t: 'use', act: light.id });
  const back = run(r.hero, { t: 'rest.long' });
  assert.equal(sheet(back.hero).res[day.res].left, 1);
});

test('Своя атака вещи: Луч холода из жезла зимы — +5 к попаданию, а не +7 героя', () => {
  const w = put(hero(), 'wand-of-winter', { slot: 'main', att: true });
  const act = sheet(w.h).acts.find((/** @type {any} */ a) => a.spell === 'ray-of-frost');
  assert.equal(act.hit, 5);
  const r = run(w.h, { t: 'use', act: act.id }, [10]);
  assert.equal(rollOf(r, r.out.cast.rolls[0]).total, 15);
});

test('Сл героя: посох огня (DMG 201) — Огненные ладони Сл 15 героя, 1 заряд; Огненный шар 3 заряда', () => {
  const st = put(hero(), 'staff-of-fire', { slot: 'main', att: true });
  const s = sheet(st.h);
  const hands = s.acts.find((/** @type {any} */ a) => a.spell === 'burning-hands');
  assert.equal(hands.dc, undefined);
  const r = run(st.h, { t: 'use', act: hands.id });
  assert.equal(r.out.cast.dc, 15);
  assert.equal(sheet(r.hero).charges[st.uid].left, 9);
  const fb = s.acts.find((/** @type {any} */ a) => a.spell === 'fireball');
  const r2 = run(r.hero, { t: 'use', act: fb.id });
  assert.equal(r2.out.cast.slot, 3);
  assert.equal(sheet(r2.hero).charges[st.uid].left, 6);
});
