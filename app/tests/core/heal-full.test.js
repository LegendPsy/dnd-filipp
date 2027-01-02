// ЛЕЧЕНИЕ ПО МАКСИМУМУ НЕ ВСЕМ (ОЩ-5, ОЩ-12). «Круг смертности» (жрец 1, домен могилы): заклинание, которое лечит существо
// с 0 хитов, лечит наибольшим числом каждой кости. «Маяк надежды» (3 круг): любое лечение его целей наибольшее.
// Раньше кости бросались как обычно, и лист об этом молчал.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { tellOf } from '../../engine/ui/tell.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { domainHero } from '../helpers/cleric2.js';

const bundle = rules2014();
const rules = makeRules(bundle);
/** @param {string} sub @param {any} [state] @returns {any} */
const cleric = (sub, state = {}) => {
  /** @type {any} */
  const h = domainHero(/** @type {any} */ (sub), { n: 9 });
  h.state = { ...h.state, ...state, prep: { cleric: ['cure-wounds', 'beacon-of-hope', 'mass-healing-word', 'aura-of-vitality'] } };
  return h;
};
const one = () => 0; // каждая кость показывает 1
/** @param {any} h @param {any} cmd @returns {any} */
const go = (h, cmd) => apply(h, cmd, rules, { src: one });
/** @param {any} r @returns {any} */
const heal = (r) => r.hero.log.findLast((/** @type {any} */ e) => e.kind === 'heal');
/** @param {any} h @param {any} r @param {any} [cmd] */
const said = (h, r, cmd) => tellOf({ hero: r.hero ?? h, rules, sheet: derive(h, rules) }, r, cmd).lines.join(' ');
const CW = { t: 'cast', spell: 'cure-wounds', slot: 1 };

test('Круг смертности: «кого лечите» предлагает того, у кого 0 хитов, и лечит его по максимуму', () => {
  const h = cleric('grave');
  const ask = go(h, CW).no;
  assert.deepEqual(ask.need.from, [true, false, 'full']);
  assert.equal(ask.need.words.full, 'У кого 0 хитов');
  const mod = derive(h, rules).mod.wis;
  assert.equal(heal(go(h, { ...CW, opts: { self: 'full' } })).total, 8 + mod);
  const r = go(h, { ...CW, opts: { self: false } });
  assert.equal(heal(r).total, 1 + mod);
  assert.doesNotMatch(said(h, r), /кубики для него/, 'цель названа, повторять нечего');
});

test('у другого домена третьего ответа нет', () => {
  assert.deepEqual(go(cleric('life'), CW).no.need.from, [true, false]);
});

test('Круг смертности: лечение нескольких говорит, сколько получит тот, у кого 0 хитов; записанный союзник получает сам', () => {
  const h = cleric('grave', { allies: [{ id: 'a1', n: 'Арадия', hp: { cur: 0, max: 40 } }, { id: 'a2', n: 'Тембель', hp: { cur: 5, max: 40 } }] });
  const mod = derive(h, rules).mod.wis;
  const cmd = { t: 'cast', spell: 'mass-healing-word', slot: 3, opts: { self: false } };
  assert.match(said(h, go(h, cmd), cmd), new RegExp(`у кого 0 хитов, он получает сразу ${4 + mod} хит`));
  const r = go(h, { ...cmd, opts: { allies: ['a1', 'a2'] } });
  assert.deepEqual(r.out.allyHeal, [{ ally: 'a1', n: 4 + mod }, { ally: 'a2', n: 1 + mod }]);
});

test('Маяк надежды: спрашивает, среди целей ли герой; его лечат по максимуму, о других спрашивают', () => {
  const h = cleric('life', { hp: { cur: 5, temp: 0 } });
  const cast = { t: 'cast', spell: 'beacon-of-hope', slot: 3 };
  assert.equal(go(h, cast).no.need.words.true, 'Вы среди целей');
  const lit = go(h, { ...cast, opts: { self: true } }).hero, off = go(h, { ...cast, opts: { self: false } }).hero;
  const plus = derive(h, rules).mod.wis + 3; // Ученик жизни: 2 + круг
  assert.equal(heal(go(lit, { ...CW, opts: { self: true } })).total, 8 + plus);
  assert.equal(heal(go(off, { ...CW, opts: { self: true } })).total, 1 + plus, 'герой не среди целей');
  assert.equal(go(off, CW).no.need.words.full, 'Кто под «Маяком»');
  assert.equal(heal(go(off, { ...CW, opts: { self: 'full' } })).total, 8 + plus);
  assert.equal(derive(off, rules).hints.some((/** @type {any} */ x) => x.k === 'adv.death'), false);
});

test('«Аура жизни» держала максимум хитов при истощении: провал концентрации урезает и текущие хиты, переброс возвращает и их (СМ-7)', () => {
  const h = cleric('twilight', { exh: 4 });
  h.house = { rules: { insp_any: true } };
  h.state.insp = 1;
  const full = derive({ ...h, state: { ...h.state, exh: 0 } }, rules).hp.max;
  const on = go(h, { t: 'cast', spell: 'aura-of-life', slot: 4 }).hero;
  assert.equal(derive(on, rules).hp.max, full, 'пока аура держится, максимум прежний');
  on.state.hp = { cur: full, temp: 0 };
  // истощение даёт спасброску помеху: первый к20 хорош, второй нет, его и перебросят
  const two = [18, 0];
  const hit = /** @type {any} */ (apply(on, { t: 'hp.damage', n: 3 }, rules, { src: () => two.shift() ?? 0 }));
  assert.equal(hit.hero.state.conc, null);
  assert.equal(hit.hero.state.hp.cur, Math.floor(full / 2));
  const again = /** @type {any} */ (apply(hit.hero, { t: 'reroll', roll: hit.out.conc.roll, die: 1, via: 'insp' }, rules, { src: () => 18 }));
  assert.equal(again.hero.state.conc?.id, 'aura-of-life');
  assert.equal(again.hero.state.hp.cur, full - 3, 'и хиты прежние');
});
