// Существа волны 2 (карта механик П3): звери ПО 2–6, стихийные и феи, духи «Котла Таши» (нежить, тень, аберрация,
// конструкт, небожитель, исчадие). Числа переписаны руками из книг («Бестиарий» 2014, «Справочник Воло», «Котёл Таши»):
// не из данных, чтобы ошибка в данных не прошла проверку вместе с ними.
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

/** Команды подряд; отказ — ошибка. @param {any} hero @param {any[]} cmds */
function run(hero, cmds) {
  let h = hero;
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules, { src: () => 0 });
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

test('записи волны 2 проходят проверку формата, у каждой книга', () => {
  assert.deepEqual(checkRules(real), []);
  assert.equal(real.creatures.filter((/** @type {any} */ x) => x.type === 'beast' && x.cr !== null && !(x.cr <= 1 && x.srd)).length, 115, 'звери ПО 2–6 и птеранодон, аллозавр, пещерный медведь, звери Воло и 92 зверя последней сверки');
  const ids = real.creatures.map((/** @type {any} */ x) => x.id);
  assert.equal(new Set(ids).size, ids.length, 'id не повторяются');
});

test('звери по книге: слон, мамонт, аллозавр, гигантский скорпион, гигантский крокодил', () => {
  const el = cr('elephant');
  assert.deepEqual([el.ac, el.hpAvg, el.hp, el.speed.walk, el.cr, el.xp], [12, 76, '8d12 + 24', 40, 4, 1100]);
  assert.deepEqual(el.actions.map((/** @type {any} */ a) => [a.hit, a.dmg[0].d, a.dmg[0].t]), [[8, '3d8 + 6', 'pierce'], [8, '3d10 + 6', 'blunt']]);
  const ma = cr('mammoth');
  assert.deepEqual([ma.ac, ma.hpAvg, ma.cr, ma.xp, ma.actions[0].reach, ma.actions[0].hit], [13, 126, 6, 2300, 10, 10]);
  assert.match(ma.traits[0].note, /Сл 18/);
  const al = cr('allosaurus');
  assert.deepEqual([al.ac, al.hpAvg, al.speed.walk, al.skills.perception, al.senses.pp], [13, 51, 60, 5, 15]);
  assert.deepEqual(al.actions[0].dmg, [{ d: '2d10 + 4', t: 'pierce' }]);
  const sc = cr('giant-scorpion');
  assert.deepEqual(sc.actions[0].multi, [{ a: 'giant-scorpion-claw', n: 2 }, { a: 'giant-scorpion-sting', n: 1 }]);
  assert.deepEqual(sc.actions[2].save, { ab: 'con', dc: 12, half: true });
  assert.deepEqual(sc.actions[2].dmg, [{ d: '1d10 + 2', t: 'pierce' }, { d: '4d10', t: 'poi', apart: true }]);
  const cc = cr('giant-crocodile');
  assert.deepEqual([cc.hpAvg, cc.speed.swim, cc.actions[1].dmg[0].d], [85, 50, '3d10 + 5']);
  assert.equal(cr('brontosaurus').saves.con, 6);
  assert.equal(cr('pteranodon').cr, 0.25);
});

test('Круг Луны: ПО Дикого облика растёт с уровнем, на 6 уровне уже носорог и пещерный медведь, мамонт ещё нет', () => {
  const ask = (/** @type {number} */ L) => {
    const h = at('druid', 'circle-of-the-moon', L);
    const r = apply(h, { t: 'use', act: 'wild-shape-bonus' }, rules, { src: () => 0 });
    return r.no?.need?.from || [];
  };
  const l6 = ask(6);
  for (const id of ['rhinoceros', 'cave-bear', 'polar-bear', 'saber-toothed-tiger', 'giant-boar', 'allosaurus']) assert.ok(l6.includes(id), id);
  for (const id of ['mammoth', 'elephant', 'ankylosaurus']) assert.ok(!l6.includes(id), `${id} рано`);
  const l18 = ask(18);
  for (const id of ['mammoth', 'elephant', 'triceratops', 'giant-crocodile', 'giant-shark', 'killer-whale', 'quetzalcoatlus']) assert.ok(l18.includes(id), id);
});

test('малые элементали и лесные обитатели: список по ПО 2 и таблица числа', () => {
  const ids = (/** @type {string} */ t, /** @type {number} */ cap) => real.creatures.filter((/** @type {any} */ x) => x.type === t && x.cr !== null && x.cr <= cap).map((/** @type {any} */ x) => x.id);
  const el = ids('elemental', 2);
  for (const id of ['azer', 'dust-mephit', 'ice-mephit', 'magma-mephit', 'mud-mephit', 'smoke-mephit', 'steam-mephit', 'magmin', 'fire-snake', 'gargoyle']) assert.ok(el.includes(id), id);
  assert.ok(!el.includes('air-elemental'));
  const fey = ids('fey', 2);
  for (const id of ['blink-dog', 'dryad', 'pixie', 'satyr', 'sea-hag', 'boggle', 'darkling', 'darkling-elder', 'meenlock', 'quickling']) assert.ok(fey.includes(id), id);
  for (const id of ['green-hag', 'redcap', 'yeth-hound', 'annis-hag']) assert.ok(!fey.includes(id), `${id} только для Призыва феи`);
  const sp = (/** @type {string} */ id) => real.spells.find((/** @type {any} */ s) => s.id === id);
  assert.equal(sp('conjure-minor-elementals').summon.from.type, 'elemental');
  assert.equal(sp('conjure-woodland-beings').summon.from.type, 'fey');
  assert.equal(sp('conjure-fey').summon.from.cr, 'slot');
  assert.deepEqual(sp('conjure-minor-elementals').summon.table.map((/** @type {any} */ t) => t.n), [1, 2, 4, 8]);
});

test('стихийные и феи по книге: азер, магматический мефит, дриада, быстрик', () => {
  const az = cr('azer');
  assert.deepEqual([az.ac, az.hpAvg, az.saves.con, az.cr, az.xp, az.actions[0].dmg], [17, 39, 4, 2, 450, [{ d: '1d8 + 3', t: 'blunt' }, { d: '1d6', t: 'fire' }]]);
  const mm = cr('magma-mephit');
  assert.deepEqual([mm.hpAvg, mm.vuln, mm.actions[1].recharge, mm.actions[1].save], [22, ['cold'], 6, { ab: 'dex', dc: 11, half: true }]);
  const dr = cr('dryad');
  assert.deepEqual([dr.ac, dr.hpAvg, dr.actions[1].save.dc, dr.senses.pp], [11, 22, 14, 14]);
  const qk = cr('quickling');
  assert.deepEqual([qk.speed.walk, qk.ab.dex, qk.actions[0].multi[0].n, qk.actions[1].hit], [120, 23, 3, 8]);
  assert.equal(cr('annis-hag').actions[3].dmg[0].d, '9d6 + 5');
});

/** Дух из заклинания ячейкой slot. @param {string} cls @param {string} sub @param {number} L @param {string} via @param {string} creature @param {number} slot */
function summon(cls, sub, L, via, creature, slot) {
  const r = run(at(cls, sub, L), [{ t: 'summon.add', creature, via, slot }]);
  return r.sh.sum[0];
}

test('духи «Котла Таши» по книге: цифры от круга ячейки', () => {
  // нежить, ячейка 5: КД 11 + 5, хиты 30 + 20 (призрачный) и 20 + 20 (скелетный)
  const g = summon('wizard', 'school-of-evocation', 9, 'summon-undead', 'undead-spirit-ghostly', 5);
  assert.deepEqual([g.ac, g.hp.max, g.speed.fly], [16, 50, 40]);
  assert.deepEqual(g.attacks[0].dmg, [{ d: '1d8 + 8', t: 'necro' }]);
  assert.deepEqual(g.multi.list, [{ a: 'undead-spirit-ghostly-touch', n: 2 }], 'половина круга 5 — две атаки');
  const sk = summon('wizard', 'school-of-evocation', 9, 'summon-undead', 'undead-spirit-skeletal', 5);
  assert.equal(sk.hp.max, 40);
  assert.deepEqual(sk.attacks[0].dmg, [{ d: '2d4 + 8', t: 'necro' }]);
  // тень, ячейка 4: хиты 35 + 15, Ледяное раздирание 1к12 + 7, помеха-бремя только у Отчаяния
  const sh = summon('wizard', 'school-of-evocation', 9, 'summon-shadowspawn', 'shadow-spirit-despair', 4);
  assert.deepEqual([sh.ac, sh.hp.max, sh.speed.walk, sh.senses.darkvision], [15, 50, 40, 120]);
  assert.deepEqual(sh.attacks[0].dmg, [{ d: '1d12 + 7', t: 'cold' }]);
  // аберрация, ячейка 4: КД 15, хиты 40; многоглазый парящий ужас летает и бьёт лучом на 150 футов
  const ab = summon('wizard', 'school-of-evocation', 9, 'summon-aberration', 'aberrant-spirit-eyes', 4);
  assert.deepEqual([ab.ac, ab.hp.max, ab.speed.fly, ab.attacks[0].dmg], [15, 40, 30, [{ d: '1d8 + 7', t: 'psy' }]]);
  // конструкт, ячейка 6: КД 19, хиты 40 + 30, Удар 1к8 + 10, три атаки
  const co = summon('wizard', 'school-of-evocation', 9, 'summon-construct', 'construct-spirit-stone', 6);
  assert.deepEqual([co.ac, co.hp.max, co.attacks[0].dmg, co.multi.list[0].n], [19, 70, [{ d: '1d8 + 10', t: 'blunt' }], 3]);
  // небожитель, ячейка 5: Защитник КД 18, хиты 40; Мститель КД 16
  const de = summon('wizard', 'school-of-evocation', 9, 'summon-celestial', 'celestial-spirit-defender', 5);
  assert.deepEqual([de.ac, de.hp.max, de.attacks[0].dmg], [18, 40, [{ d: '1d10 + 8', t: 'rad' }]]);
  assert.equal(summon('wizard', 'school-of-evocation', 9, 'summon-celestial', 'celestial-spirit-avenger', 5).ac, 16);
  // исчадие, ячейка 7: КД 19, хиты Демона 50 + 15, Дьявола 40 + 15, Юголота 60 + 15
  const hp = ['demon', 'devil', 'yugoloth'].map((v) => summon('wizard', 'school-of-evocation', 9, 'summon-fiend', `fiendish-spirit-${v}`, 7).hp.max);
  assert.deepEqual(hp, [65, 55, 75]);
});

test('Призыв лесных обитателей и малых элементалей: число по ПО выбранного существа', () => {
  const h = at('druid', 'circle-of-the-land', 13);
  h.state.prep = { druid: ['conjure-minor-elementals', 'conjure-woodland-beings', 'conjure-fey'] };
  const cast = (/** @type {string} */ spell, /** @type {string} */ creature, /** @type {number} */ slot) => {
    const r = apply(h, { t: 'cast', spell, slot, opts: { creature } }, rules, { src: () => 0 });
    assert.equal(r.no, undefined, r.no?.n);
    return derive(r.hero, rules).sum;
  };
  assert.equal(cast('conjure-minor-elementals', 'azer', 4).length, 1, 'ПО 2 — один');
  assert.equal(cast('conjure-minor-elementals', 'fire-snake', 4).length, 2, 'ПО 1 — два');
  assert.equal(cast('conjure-minor-elementals', 'dust-mephit', 4).length, 4, 'ПО 1/2 — четыре');
  assert.equal(cast('conjure-minor-elementals', 'steam-mephit', 4).length, 8, 'ПО 1/4 — восемь');
  assert.equal(cast('conjure-minor-elementals', 'steam-mephit', 6).length, 16, 'ячейка 6 — вдвое больше');
  assert.equal(cast('conjure-woodland-beings', 'dryad', 4).length, 2, 'дриада ПО 1 — две');
  assert.equal(cast('conjure-fey', 'annis-hag', 6).length, 1, 'Призыв феи: карга-аннис ПО 6 — ячейкой 6 круга');
  const noFey = apply(h, { t: 'cast', spell: 'conjure-fey', slot: 6, opts: { creature: 'dryad' } }, rules, { src: () => 0 });
  assert.equal(noFey.no, undefined, 'дриада подходит и для Призыва феи');
  const no = apply(h, { t: 'cast', spell: 'conjure-minor-elementals', slot: 4, opts: { creature: 'air-elemental' } }, rules, { src: () => 0 });
  assert.ok(no.no, 'воздушный элементаль (ПО 5) малым элементалям не по силам');
});
