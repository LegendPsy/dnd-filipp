// СЖАТИЕ МАГИИ (ОЩ-8): заклинание ячейкой до 4 круга ложится в бусину на час, выпускают его потом действием.
// Раньше кнопка тратила раз до отдыха, а заклинание срабатывало как обычно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { tellOf } from '../../engine/ui/tell.js';
import { rules2014 } from '../../rules/2014/index.js';
import { wizardHero } from '../helpers/wizards.js';

const rules = makeRules(rules2014());
const PREP = ['fireball', 'scorching-ray', 'haste', 'bigbys-hand', 'blindness-deafness'];
/** @returns {any} */
const hero = () => { /** @type {any} */ const h = wizardHero('chronurgy-magic'); h.state = { ...h.state, prep: { wizard: PREP } }; return h; };
/** @param {any} h @param {any} cmd @returns {any} */
const go = (h, cmd) => apply(h, cmd, rules, { src: () => 0 });
/** @param {any} h @param {any} cmd @returns {any} */
const ok = (h, cmd) => { const r = go(h, cmd); assert.ok(!r.no, JSON.stringify(r.no)); return r; };
const WITH = { with: ['arcane-abeyance'] };
/** @param {string} spell @param {number} slot */
const into = (spell, slot) => ({ t: 'cast', spell, slot, opts: WITH });

test('бусина: ячейка и раз до отдыха потрачены, кубики не летят, целей не спрашивают', () => {
  const h = hero(), r = ok(h, into('fireball', 3));
  assert.equal((r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').length, 0);
  assert.equal(r.out.cast.bead, true);
  const a = r.hero.state.act.find((/** @type {any} */ x) => x.id === 'arcane-abeyance');
  assert.deepEqual([a.slot, a.left, a.opts.spell], [3, '1 h', 'fireball']);
  assert.equal(derive(r.hero, rules).res['arcane-abeyance'].left, 0);
  assert.match(tellOf({ hero: r.hero, rules, sheet: derive(r.hero, rules) }, r, into('fireball', 3)).lines.join(' '), /ещё не сработало.*бусине/);
  assert.ok(go(r.hero, into('fireball', 3)).no, 'вторая бусина только после отдыха');
  // вариант и концентрацию спрашивают при выпуске
  ok(h, into('blindness-deafness', 2));
  assert.equal(ok(h, into('haste', 3)).hero.state.conc ?? null, null);
});

test('бусина: выпускают действием, круг ячейки помнится, второй ячейки не нужно', () => {
  let h = ok(hero(), into('fireball', 4)).hero;
  h = ok(ok(h, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
  const used = JSON.stringify(h.state.slots ?? h.state.used ?? null);
  const r = ok(h, { t: 'cast', spell: 'fireball', held: true, bead: true });
  assert.equal(r.hero.log.findLast((/** @type {any} */ e) => e.kind === 'dmg').total, 9, 'девять костей по 1');
  assert.ok(r.hero.state.turn.used.action, 'действие потрачено');
  assert.equal(JSON.stringify(r.hero.state.slots ?? r.hero.state.used ?? null), used);
  assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'arcane-abeyance'));
  assert.equal(go(r.hero, { t: 'cast', spell: 'fireball', held: true, bead: true }).no.code, 'no-bead');
  // с концентрацией: начинается при выпуске
  assert.equal(ok(ok(hero(), into('haste', 3)).hero, { t: 'cast', spell: 'haste', held: true, bead: true, opts: { self: true } }).hero.state.conc.id, 'haste');
});

test('бусина: ячейка 5 круга, метамагия и нажатие самого умения не проходят', () => {
  assert.equal(go(hero(), into('fireball', 5)).no.code, 'bead-slot');
  const h = ok(ok(hero(), { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
  assert.equal(go(h, { ...into('fireball', 3), ready: 'дверь откроется' }).no.code, 'ready-meta');
  assert.equal(go(hero(), { t: 'use', act: 'arcane-abeyance' }).no.code, 'with-cast');
});

test('Условие: второе заклинание платит свою ячейку и ждёт условия; сработало, легло на героя без траты хода', () => {
  const h = hero();
  h.build.lv[5].picks['wizard-spellbook'] = ['contingency', 'stoneskin'];
  h.state.prep.wizard = ['contingency', 'haste', 'fireball', 'mirror-image'];
  const C = { t: 'cast', spell: 'contingency', slot: 6, opts: { comp: 'gm' } };
  assert.equal(go(h, C).no.code, 'when');
  const W = { ...C, opts: { comp: 'gm', when: 'у меня 0 хитов' } };
  const ask = go(h, W).no;
  assert.equal(ask.need.field, 'inner');
  assert.ok(ask.need.from.includes('haste') && ask.need.from.includes('mirror-image') && !ask.need.from.includes('fireball'));
  const r = ok(h, { ...W, opts: { ...W.opts, inner: 'haste' } }), sh = derive(r.hero, rules), was = derive(h, rules);
  const left = (/** @type {any} */ s, /** @type {number} */ l) => s.slots.find((/** @type {any} */ x) => x.lvl === l).left;
  assert.deepEqual([left(sh, 6), left(sh, 3)], [left(was, 6) - 1, left(was, 3) - 1]);
  const a = r.hero.state.act.find((/** @type {any} */ x) => x.id === 'contingency');
  assert.deepEqual([a.opts.spell, a.opts.slot, a.opts.when, a.left], ['haste', 3, 'у меня 0 хитов', '10 d']);
  assert.equal(r.hero.state.conc ?? null, null);
  assert.match(tellOf({ hero: r.hero, rules, sheet: sh }, r, W).lines.join(' '), /«Ускорение» ждёт условия: у меня 0 хитов/);
  const f = ok(ok(r.hero, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
  const go1 = ok(f, { t: 'cast', spell: 'haste', held: true, bead: true });
  assert.equal(go1.hero.state.conc.id, 'haste');
  assert.ok(!go1.hero.state.turn.used?.action);
  assert.ok(!go1.hero.state.act.some((/** @type {any} */ x) => x.id === 'contingency'));
});
