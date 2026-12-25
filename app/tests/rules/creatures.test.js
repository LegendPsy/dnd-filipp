// Существа волны 1 (карта механик П3): звери SRD до ПО 1, элементали, зомби, призванные духи и спутники классов.
// Числа переписаны руками из книг (не из данных): «Бестиарий» 2014 / SRD 5.1 (волк, бурый медведь, гигантский паук,
// воздушный элементаль), «Котёл Таши» (дух зверя, стальной защитник, дух дикого огня), «Сокровищница драконов Физбана».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const real = rules2014();
const bundle = standInBundle();
const rules = makeRules(bundle);
/** @param {string} id */
const cr = (id) => real.creatures.find((/** @type {any} */ x) => x.id === id);

/** Команды подряд; отказ — ошибка. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 1) - 1;
  let h = hero;
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    h = r.hero;
    out = r.out;
  }
  assert.deepEqual(checkHero(h, rules), []);
  return { hero: h, out, sh: derive(h, rules) };
}

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

test('существа волны 1 в rules/2014: без ошибок формата, ссылки классов и заклинаний находятся', () => {
  const errs = checkRules(real).filter((e) => /существ/.test(e) || /^creature /.test(e));
  assert.deepEqual(errs, []);
  assert.equal(real.creatures.filter((/** @type {any} */ x) => x.type === 'beast' && x.cr !== null && x.cr <= 1 && x.srd && x.sub !== 'swarm').length, 69, 'звери SRD до ПО 1 (без «больной гигантской крысы» и роёв)');
  for (const id of ['air-elemental', 'earth-elemental', 'fire-elemental', 'water-elemental', 'zombie', 'wildfire-spirit', 'steel-defender', 'homunculus-servant', 'eldritch-cannon', 'draconic-spirit']) assert.ok(cr(id), id);
  assert.ok(real.creatures.every((/** @type {any} */ x) => x.book), 'у каждого существа книга');
});

test('звери по книге: волк, бурый медведь, гигантский паук', () => {
  const wolf = cr('wolf');
  assert.deepEqual([wolf.ac, wolf.hpAvg, wolf.hp, wolf.speed.walk, wolf.cr, wolf.senses.pp], [13, 11, '2d8 + 2', 40, 0.25, 13]);
  assert.deepEqual(wolf.actions[0].dmg, [{ d: '2d4 + 2', t: 'pierce' }]);
  assert.deepEqual(wolf.actions[0].save, { ab: 'str', dc: 11 });
  const bear = cr('brown-bear');
  assert.deepEqual([bear.ac, bear.hpAvg, bear.speed.climb], [11, 34, 30]);
  assert.deepEqual(bear.actions[0].multi, [{ a: 'brown-bear-bite', n: 1 }, { a: 'brown-bear-claws', n: 1 }]);
  const spider = cr('giant-spider');
  assert.equal(spider.hpAvg, 26);
  assert.deepEqual(spider.actions[0].dmg, [{ d: '1d8 + 3', t: 'pierce' }, { d: '2d8', t: 'poi', apart: true }]);
  assert.deepEqual(spider.actions[0].save, { ab: 'con', dc: 11, half: true });
  assert.equal(spider.actions[1].recharge, 5);
  assert.equal(cr('air-elemental').hpAvg, 90);
  assert.equal(cr('riding-horse').xp, 50);
});

test('Круг Луны 2 уровня: Дикий облик выбирает из настоящих зверей до ПО 1, без полёта и плавания', () => {
  const h = at('druid', 'circle-of-the-moon', 2);
  const r = apply(h, { t: 'use', act: 'wild-shape-bonus' }, rules, { src: () => 0 });
  assert.equal(r.no?.need?.field, 'creature');
  const from = r.no.need.from;
  for (const id of ['wolf', 'dire-wolf', 'brown-bear', 'panther', 'giant-spider', 'tiger']) assert.ok(from.includes(id), id);
  for (const id of ['giant-eagle', 'reef-shark', 'giant-octopus']) assert.ok(!from.includes(id), `${id} нельзя`);
  const b = run(h, [{ t: 'form.enter', creature: 'brown-bear', via: 'wild-shape-bonus' }]);
  assert.equal(b.sh.form.hp.max, 34);
  assert.equal(b.sh.form.attacks.length, 2);
});

test('стальной защитник Боевого кузнеца 3 уровня: хиты 2 + Инт + 5 × уровень, атака заклинаниями, «Починка» 3 раза', () => {
  const h = at('artificer', 'battle-smith', 3);
  const r = run(h, [{ t: 'use', act: 'steel-defender' }]);
  const s = r.sh.sum[0];
  const int = r.sh.mod.int;
  assert.equal(s.id, 'steel-defender');
  assert.equal(s.order, 'bonus');
  assert.equal(s.hp.max, 2 + int + 15);
  assert.equal(s.ac, 15);
  const cast = r.sh.spellcasting.find((/** @type {any} */ c) => c.cls === 'artificer');
  assert.equal(s.attacks[0].hit, cast.atk);
  assert.deepEqual(s.attacks[0].dmg, [{ d: '1d8 + 2', t: 'force' }]);
  assert.equal(s.saves.dex, 3, 'Ловкость +1 плюс бонус мастерства');
  assert.equal(s.skills.perception, 4, 'Восприятие: бонус мастерства × 2');
  assert.equal(s.senses.pp, 14);
  assert.equal(s.acts.find((/** @type {any} */ a) => a.id === 'defender-repair').left, 3);
  // второй защитник после отдыха заменяет первого
  const again = run(r.hero, [{ t: 'use', act: 'steel-defender' }]);
  assert.equal(again.hero.state.sum.length, 1);
});

test('дух зверя ячейкой 3 круга: КД 14, хиты 35 (суша), Растерзание 1к8 + 7, мультиатака одна атака', () => {
  const h = at('druid', 'circle-of-the-land', 3);
  const r = run(h, [{ t: 'summon.add', creature: 'bestial-spirit-land', via: 'summon-beast', slot: 3 }]);
  const s = r.sh.sum[0];
  assert.deepEqual([s.ac, s.hp.max], [14, 35]);
  assert.deepEqual(s.attacks[0].dmg, [{ d: '1d8 + 7', t: 'pierce' }]);
  assert.deepEqual(s.multi.list, [{ a: 'bestial-land-maul', n: 1 }]);
  const air = run(h, [{ t: 'summon.add', creature: 'bestial-spirit-air', via: 'summon-beast', slot: 4 }]).sh.sum[0];
  assert.deepEqual([air.ac, air.hp.max, air.speed.fly], [15, 30, 60]);
});
