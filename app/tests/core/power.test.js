// Псионика и дисциплины стихий на экране говорят то же, что делает ядро (показ одобрен Алексеем 2026-12-24):
//  — у каждой силы и каждого приёма из правил есть короткий текст, лишних текстов нет;
//  — «5к10 урона» на карточке и кости, которые бросает ядро на столько же ци, совпадают на всех уровнях;
//  — цена и «первый раз даром» на плитке совпадают с тем, что ядро спишет.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { fightPlaces, PSI_BACK, ELEMENT_ANY } from '../../engine/core/places.js';
import { psiOf, elementOf, powerTile } from '../../engine/ui/power.js';
import { tileOf } from '../../engine/ui/tile.js';
import { psiTexts, elementTexts } from '../../texts/ru/features/powers.js';
import { psiHero, soulHero, elementHero } from '../helpers/feature-heroes.js';

const bundle = rules2014(), rules = makeRules(bundle);
/** @param {any} hero */
const ctxOf = (hero) => ({ hero, rules, sheet: derive(hero, rules) });
/** @param {any} hero @param {any} cmd */
const run = (hero, cmd) => apply(hero, cmd, rules, { src: (/** @type {any} */ n) => (n || 1) - 1 });

test('короткие тексты: все силы пси-воина и клинка души, все дисциплины стихий, ничего лишнего', () => {
  const want = new Set();
  for (const hero of [psiHero(20), soulHero(20)]) {
    const own = hero.id === 'f-psi' ? 'psi-warrior' : 'soulknife';
    const feats = new Set(rules.subclasses.get(own)?.feats.map((/** @type {any} */ f) => f.id));
    for (const a of derive(hero, rules).acts) if (feats.has(a.src?.id) && !a.id.startsWith('psychic-blade') && !PSI_BACK.includes(a.id)) want.add(a.id);
  }
  want.add('telekinesis');
  assert.deepEqual(Object.keys(psiTexts).sort(), [...want].sort());
  const disc = bundle.options.filter((/** @type {any} */ o) => o.grp === 'elemental-discipline').map((/** @type {any} */ o) => o.id);
  assert.deepEqual(Object.keys(elementTexts).sort(), [...disc, ELEMENT_ANY].sort());
});

/** Монах, который выучил этот приём. @param {string} id @param {number} lvl */
function monk(id, lvl) {
  const h = elementHero(lvl);
  const at = Math.max(3, rules.options.get(id)?.lvl || 3);
  for (const x of h.build.lv) x.picks = {};
  h.build.lv[at - 1].picks = { 'elemental-disciplines': [id] };
  h.state = { hp: { cur: 20, temp: 0 } };
  return h;
}

test('урон на карточке = кости ядра на столько же ци; предел ци = предел ядра', () => {
  let n = 0;
  for (const id of Object.keys(elementTexts).filter((x) => x !== ELEMENT_ANY)) {
    for (const lvl of [3, 5, 6, 9, 11, 13, 17, 20]) {
      if (lvl < (rules.options.get(id)?.lvl || 3)) continue;
      const c = ctxOf(monk(id, lvl)), a = c.sheet.acts.find((/** @type {any} */ x) => x.id === id);
      assert.ok(a, `${id} ${lvl}`);
      const e = elementOf(c, a);
      assert.ok(e);
      for (const ki of new Set([e.min, e.max])) {
        const text = elementTexts[id].of?.(e.dice(ki), ki)?.join(' ') || '';
        assert.doesNotMatch(text, /undefined|NaN/, `${id} ${lvl}`);
        const r = run(c.hero, { t: 'use', act: id, opts: { n: ki } });
        assert.ok(!r.no, `${id} ${lvl} ур. за ${ki} ци: ${r.no?.n}`);
        assert.equal(r.hero.state.res.ki, ki, `${id}: списано ци`);
        const m = /(\d+)к(\d+)/.exec(e.dice(ki));
        const roll = (r.hero.log || []).find((/** @type {any} */ x) => x.kind === 'dmg');
        assert.equal(!!m, !!roll, `${id}: урон на карточке и в ядре`);
        if (m && roll) { assert.equal(roll.total, Number(m[1]) * Number(m[2]), `${id} ${lvl} ур. за ${ki} ци: ${e.dice(ki)}`); n++; }
      }
      if (elementTexts[id].up) assert.ok(run(c.hero, { t: 'use', act: id, opts: { n: e.max + 1 } }).no, `${id} ${lvl}: больше предела нельзя`);
      if (e.next) assert.equal(elementOf(ctxOf(monk(id, e.next.lvl)), derive(monk(id, e.next.lvl), rules).acts.find((/** @type {any} */ x) => x.id === id))?.max, e.next.n, `${id}: предел на ${e.next.lvl} уровне`);
    }
  }
  assert.ok(n > 60, `сверено бросков: ${n}`);
});

test('поле «Стихии»: приёмы по уровням, «Созвучие стихиям» занимает свободное место, с 17 уровня уходит в умения', () => {
  const at = (/** @type {number} */ n) => { const c = ctxOf(elementHero(n)), P = fightPlaces(c.hero, c.sheet, rules); return [P.elements.items.map((x) => x.act.id), P.cls.items.map((x) => x.act.id)]; };
  assert.deepEqual(at(3)[0], ['water-whip', ELEMENT_ANY]);
  assert.deepEqual(at(11)[0], ['water-whip', 'clench-of-the-north-wind', 'flames-of-the-phoenix', ELEMENT_ANY]);
  assert.ok(!at(11)[1].includes(ELEMENT_ANY) && !at(11)[1].includes('water-whip'));
  assert.deepEqual(at(20)[0], ['water-whip', 'clench-of-the-north-wind', 'flames-of-the-phoenix', 'wave-of-rolling-earth']);
  assert.ok(at(20)[1].includes(ELEMENT_ANY));
});

test('первый раз даром, потом за кость; плитка говорит то же', () => {
  const c = ctxOf(psiHero()), act = (/** @type {any} */ x) => x.sheet.acts.find((/** @type {any} */ a) => a.id === 'telekinetic-movement');
  assert.equal(tileOf(c, { kind: 'act', act: act(c) }).gist, 'первый раз даром');
  const one = run(c.hero, { t: 'use', act: 'telekinetic-movement' });
  assert.equal(one.hero.state.res['psionic-energy'], 3, 'кость цела');
  const c2 = ctxOf(one.hero), t = tileOf(c2, { kind: 'act', act: act(c2) });
  assert.equal(t.res?.id, 'psionic-energy');
  assert.equal(t.res?.price, 1);
  assert.equal(t.spent, false);
  assert.equal(run(one.hero, { t: 'use', act: 'telekinetic-movement', opts: { alt: true } }).hero.state.res['psionic-energy'], 4);
  one.hero.state.res['psionic-energy'] = 8;
  const c3 = ctxOf(one.hero);
  assert.equal(psiOf(c3, act(c3))?.open, false);
  assert.equal(powerTile(c3, act(c3))?.spent, true);
});

test('цена ци на плитке: у приёма и у умений «от стольких»', () => {
  const c = ctxOf(elementHero());
  const price = (/** @type {string} */ id) => tileOf(c, { kind: 'act', act: c.sheet.acts.find((/** @type {any} */ a) => a.id === id) }).res?.price;
  assert.equal(price('water-whip'), 2);
  assert.equal(price('flames-of-the-phoenix'), 4);
  assert.equal(price('focused-aim'), 1);
});
