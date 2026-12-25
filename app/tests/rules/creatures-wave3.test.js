// Существа волны 3 (карта механик П3, последние призывы): демоны для «Призыва низших демонов» и «Призыва высшего демона»,
// стихийные ПО 3–7 для «Призыва элементаля», небожители для «Призыва небожителя». Числа переписаны руками из книг
// («Бестиарий» 2014, «Справочник Воло», «Том врагов Морденкайнена»), не из данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const real = rules2014();
const bundle = standInBundle();
const rules = makeRules(bundle);
/** @param {string} id */
const cr = (id) => real.creatures.find((/** @type {any} */ x) => x.id === id);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}
const hero = at('druid', 'circle-of-the-land', 17);
hero.state.prep = { druid: ['conjure-celestial', 'summon-lesser-demons', 'summon-greater-demon', 'conjure-elemental'] };
/** Призвать заклинанием: отказ или список призванных. @param {string} spell @param {string} creature @param {number} slot */
function cast(spell, creature, slot) {
  const r = apply(hero, { t: 'cast', spell, slot, opts: { creature } }, rules, { src: () => 0 });
  return r.no ? { no: r.no, sum: [] } : { no: null, sum: derive(r.hero, rules).sum };
}

test('записи волны 3 проходят проверку формата, id не повторяются', () => {
  assert.deepEqual(checkRules(real), []);
  const ids = real.creatures.map((/** @type {any} */ x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  const demons = real.creatures.filter((/** @type {any} */ x) => x.sub === 'demon').map((/** @type {any} */ x) => x.id).sort();
  assert.deepEqual(demons, ['abyssal-chicken', 'armanite', 'babau', 'balor', 'barlgura', 'bulezau', 'cackler', 'chasme', 'dretch', 'glabrezu', 'goristro', 'hezrou', 'manes', 'marilith', 'maurezhi', 'nalfeshnee', 'quasit', 'rutterkin', 'shadow-demon', 'vrock', 'yochlol']);
});

test('демоны по книге: дретч, врок, хезру, глабрезу, йохлол', () => {
  const d = cr('dretch');
  assert.deepEqual([d.ac, d.hpAvg, d.cr, d.xp, d.actions[1].dmg, d.actions[2].dmg], [11, 18, 0.25, 50, [{ d: '1d6', t: 'pierce' }], [{ d: '2d4', t: 'slash' }]]);
  const v = cr('vrock');
  assert.deepEqual([v.ac, v.hpAvg, v.speed.fly, v.cr, v.xp, v.actions[1].dmg[0].d, v.actions[2].dmg[0].d, v.actions[3].recharge], [15, 104, 60, 6, 2300, '2d6 + 3', '2d10 + 3', 6]);
  const h = cr('hezrou');
  assert.deepEqual([h.ac, h.hpAvg, h.cr, h.saves.con, h.actions[1].dmg[0].d], [16, 136, 8, 8, '2d10 + 4']);
  const g = cr('glabrezu');
  assert.deepEqual([g.ac, g.hpAvg, g.cr, g.senses.truesight, g.actions[1].reach, g.actions[1].dmg[0].d], [17, 157, 9, 120, 10, '2d10 + 5']);
  const y = cr('yochlol');
  assert.deepEqual([y.hpAvg, y.cr, y.xp, y.actions[1].dmg], [136, 10, 5900, [{ d: '1d6 + 2', t: 'blunt' }, { d: '6d6', t: 'poi', apart: true }]]);
  assert.equal(cr('shadow-demon').ab.str, 1);
  assert.equal(cr('rutterkin').cr, 2);
  assert.equal(cr('barlgura').actions[0].multi.length, 2);
});

test('стихийные и небожители по книге', () => {
  const s = cr('salamander');
  assert.deepEqual([s.ac, s.hpAvg, s.cr, s.vuln, s.actions[2].reach], [15, 90, 5, ['cold'], 10]);
  const x = cr('xorn');
  assert.deepEqual([x.ac, x.hpAvg, x.speed.burrow, x.actions[0].multi, x.senses.pp], [19, 73, 20, [{ a: 'xorn-claw', n: 3 }, { a: 'xorn-bite', n: 1 }], 16]);
  assert.deepEqual([cr('water-weird').hpAvg, cr('water-weird').cr, cr('galeb-duhr').hpAvg, cr('galeb-duhr').cr, cr('invisible-stalker').hpAvg, cr('invisible-stalker').speed.fly], [58, 3, 85, 6, 104, 50]);
  for (const k of ['air', 'earth', 'fire', 'water']) assert.equal(cr(`${k}-myrmidon`).ac, 18, k);
  assert.equal(cr('earth-myrmidon').actions[2].dmg[1].d, '3d10');
  const c = cr('couatl');
  assert.deepEqual([c.ac, c.hpAvg, c.cr, c.xp, c.actions[0].save.dc, c.saves.wis], [19, 97, 4, 1100, 13, 7]);
  const u = cr('unicorn');
  assert.deepEqual([u.ac, u.hpAvg, u.cr, u.speed.walk, u.actions[3].heal], [12, 67, 5, 50, '2d8 + 2']);
});

test('Призыв небожителя: на 7 круге ПО до 4, на 9 круге ещё и единорог', () => {
  assert.equal(cast('conjure-celestial', 'couatl', 7).no, null);
  assert.equal(cast('conjure-celestial', 'pegasus', 7).no, null);
  assert.equal(cast('conjure-celestial', 'unicorn', 7).no?.code, 'bad-creature');
  assert.equal(cast('conjure-celestial', 'unicorn', 9).no, null);
  assert.ok(cast('conjure-celestial', 'dretch', 9).no, 'исчадие небожителем не призвать');
});

test('Призыв низших демонов: к6 бросает приложение, число по выпавшему и ячейке; только демоны', () => {
  /** @param {number} d выпало на к6 @param {number} slot @param {string} id */
  const n = (d, slot, id) => {
    const r = apply(hero, { t: 'cast', spell: 'summon-lesser-demons', slot }, rules, { src: () => d - 1 });
    assert.equal(r.no ?? null, null, r.no?.n);
    assert.equal(r.hero.state.sumRoll['summon-lesser-demons'].d, d);
    assert.equal(r.out.ask.cmd.t, 'summon.add');
    const r2 = apply(r.hero, { t: 'summon.add', via: 'summon-lesser-demons', creature: id }, rules);
    if (r2.no) return r2.no;
    assert.equal(r2.hero.state.sumRoll, undefined, 'бросок использован');
    return derive(r2.hero, rules).sum.length;
  };
  assert.equal(n(1, 3, 'quasit'), 2, '1–2: два демона ПО 1');
  assert.equal(n(4, 3, 'manes'), 4, '3–4: четыре ПО 1/2');
  assert.equal(n(6, 3, 'dretch'), 8, '5–6: восемь ПО 1/4');
  assert.equal(n(6, 6, 'dretch'), 16, 'ячейка 6 — вдвое');
  assert.equal(n(5, 8, 'manes'), 24, 'ячейка 8 — втрое');
  assert.equal(n(5, 3, 'quasit').code, 'need', 'выпало 5: квазит (ПО 1) слишком силён');
  assert.equal(n(1, 3, 'rutterkin').code, 'need', 'ПО 2 слишком силён');
  assert.equal(n(1, 3, 'imp').code, 'need', 'бес — дьявол, не демон');
  const none = apply(hero, { t: 'summon.add', via: 'summon-lesser-demons', creature: 'manes' }, rules);
  assert.equal(none.no?.code, 'no-roll', 'без заклинания выбирать некого');
});

test('Призыв высшего демона: ПО 5 на ячейке 4, +1 за круг', () => {
  const ok = (/** @type {string} */ id, /** @type {number} */ slot) => { const r = cast('summon-greater-demon', id, slot); assert.equal(r.no, null, `${id}@${slot}: ${r.no?.n}`); assert.equal(r.sum.length, 1); };
  ok('babau', 4); ok('barlgura', 4); ok('chasme', 5); ok('armanite', 6); ok('hezrou', 8); ok('glabrezu', 9); ok('yochlol', 9);
  assert.ok(cast('summon-greater-demon', 'chasme', 4).no, 'ПО 6 на ячейке 4 не по силам');
  assert.ok(cast('summon-greater-demon', 'hezrou', 6).no);
  assert.ok(cast('summon-greater-demon', 'yochlol', 8).no);
  assert.ok(cast('summon-greater-demon', 'imp', 9).no, 'бес — дьявол');
});

test('Призыв элементаля: ПО 5 на ячейке 5, выше — мирмидоны', () => {
  const ok = (/** @type {string} */ id, /** @type {number} */ slot) => { const r = cast('conjure-elemental', id, slot); assert.equal(r.no, null, `${id}@${slot}: ${r.no?.n}`); assert.equal(r.sum.length, 1); };
  ok('salamander', 5); ok('xorn', 5); ok('water-weird', 5); ok('galeb-duhr', 6); ok('invisible-stalker', 6); ok('earth-myrmidon', 7); ok('fire-myrmidon', 9);
  assert.ok(cast('conjure-elemental', 'galeb-duhr', 5).no);
  assert.ok(cast('conjure-elemental', 'water-myrmidon', 6).no);
});
