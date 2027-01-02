// Учебная тревога, участок «ядро»: что предлагает ядро после события (offers) и записка о цели. Каждая проверка поймана
// на нарочной поломке, которую прежние проверки пропускали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules, hero, go, last, TURN } from '../helpers/alarm-core.js';
import { offers, hitPlan } from '../../engine/core/offers.js';
import { mageHero, robes } from '../helpers/feat-heroes.js';
import { itemHero } from '../helpers/item-hero.js';

const list = (/** @type {any} */ h, /** @type {any} */ ev) => offers(h, ev, rules).list;
const ids = (/** @type {any} */ h, /** @type {any} */ ev) => list(h, ev).map((x) => x.id);
const paladin = () => { const h = hero('paladin', 11, 'oath-of-devotion', { items: [['longsword', 'main'], ['dagger']] }); h.bag.items[1].rdy = true; return h; };

// PHB, «Божественная кара»: после попадания рукопашной атакой; брошенный кинжал ею не бьёт
test('метнул кинжал: кары нет, Улучшенная кара придёт сама; ударил им: кара есть', () => {
  const h = paladin();
  assert.ok(ids(h, { t: 'my-hit', with: 'w1' }).includes('divine-smite'));
  const far = ids(h, { t: 'my-hit', with: 'w1', throw: true });
  assert.ok(!far.includes('divine-smite'), far.join());
  assert.ok(far.includes('improved-divine-smite'));
});

// Порядок в окне: сначала то, что можно нажать, потом «само», потом недоступное
test('предложения после попадания: доступное первым, недоступное последним', () => {
  const h = paladin();
  const kind = (/** @type {any} */ x) => (!x.can ? 'нельзя' : x.auto ? 'само' : 'можно');
  const order = (/** @type {any} */ g) => list(g, { t: 'my-hit', with: 'w0' }).map(kind);
  assert.deepEqual([...new Set(order(h))], ['можно', 'само']);
  h.state.slots = { used: { 1: 4, 2: 3, 3: 3 } };
  assert.deepEqual([...new Set(order(h))], ['само', 'нельзя']);
});

// PHB, «Упорный»: перебрасывают свой спасбросок, а не призванного зверя
test('провал спасброска призванного: Упорный не предложен, своему предложен', () => {
  const h = go(hero('fighter', 9), [{ t: 'roll.save', ab: 'con', dc: 25 }], [3]).hero;
  const e = last(h);
  assert.ok(ids(h, { t: 'fail-save', roll: e.id }).includes('indomitable'));
  const s = structuredClone(h); last(s).sum = 's1';
  assert.ok(!ids(s, { t: 'fail-save', roll: e.id }).includes('indomitable'));
});

// SCC, «Адепт Чёрных одежд»: костей хитов уходит столько, каков круг ячейки; окно говорит это числом
test('Адепт Чёрных одежд: сколько костей хитов уйдёт, видно до нажатия', () => {
  const h = mageHero(robes('nuitari', 'black'));
  const o = list(h, { t: 'cast', spell: 'fireball', slot: 3 }).find((x) => x.id === 'life-channel');
  assert.equal(o?.dmg?.[0].d, '3d6');
});

// TCE, «Доспех магической силы»: к проверкам и спасброскам Силы
test('Магическая сила: к Атлетике предложена, к Скрытности нет', () => {
  const h = hero('artificer', 6, 'battle-smith', { picks: { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-defense', 'enhanced-weapon', 'mind-sharpener'] }, items: [['chain-shirt', 'armor']] });
  const g = go(h, [{ t: 'use', act: 'infuse-armor-of-magical-strength', opts: { uid: 'w0' } }]).hero;
  const at = (/** @type {string} */ ab, /** @type {string} */ skill) => { const r = go(g, [{ t: 'roll.check', ab, skill }], [5]).hero; return ids(r, { t: 'check', roll: last(r).id }).includes('magical-strength-boost'); };
  assert.equal(at('str', 'athletics'), true);
  assert.equal(at('dex', 'stealth'), false);
  const init = go(g, [{ t: 'roll.init' }], [5]).hero;
  assert.equal(ids(init, { t: 'check', roll: last(init).id }).includes('magical-strength-boost'), false, 'инициатива это Ловкость');
});

// PHB, «Эксперт прорицания»: возвращается ячейка ниже круга, которым наложено прорицание
test('Эксперт прорицания: прорицание 2 круга ячейкой 4 возвращает ячейку до 3', () => {
  const h = hero('wizard', 9, 'school-of-divination');
  h.state.slots = { used: { 3: 1, 4: 1 } };
  const o = list(h, { t: 'cast', spell: 'detect-thoughts', slot: 4 }).find((x) => x.id === 'expert-divination');
  assert.equal(o?.cmd.opts.lvl, 4);
  assert.ok(o?.can && o.need?.from?.includes(3), JSON.stringify(o));
});

// PHB, гл. 9 «1 на к20»: промах при любых прибавках, кость Вдохновения пропала бы
test('на атаке выпала 1: кость Вдохновения к ней не предложена, на 5 предложена', () => {
  const h = go(hero('fighter', 5, null, { items: [['longsword', 'main']] }), [{ t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }]).hero;
  const after = (/** @type {number} */ nat) => { const r = go(h, [...TURN, { t: 'attack', with: 'w0' }], [nat]).hero; return list(r, { t: 'miss', with: 'w0', roll: last(r, (e) => e.kind === 'attack').id }).some((x) => x.kind === 'spend'); };
  assert.equal(after(5), true);
  assert.equal(after(1), false);
});

// PHB, гл. 7: есть и преимущество, и помеха, значит нет ни того ни другого
test('записка о цели: ослеплена и лежит, стрельба без преимущества и без помехи', () => {
  const h = hero('fighter', 5, null, { items: [['longbow', 'both'], ['longsword']] });
  h.bag.items[1].rdy = true;
  const at = (/** @type {string[]} */ cond, w = 'w0') => { h.state.foes = [{ id: 'f1', n: 'Орк', cond }]; return hitPlan(h, { with: w, foe: 'f1' }, rules)?.adv; };
  assert.equal(at(['blinded']), 1);
  assert.equal(at(['prone']), -1);
  assert.equal(at(['blinded', 'prone']), 0);
});

// PHB, «Разрушительный гнев»: урон звуком или электричеством. Каким он вышел, знает журнал
test('урон молотом с карой грома: Разрушительный гнев узнаёт звук по броску', () => {
  const h = hero('cleric', 6, 'tempest-domain', { items: [['warhammer', 'main']] });
  const hit = go(h, [...TURN, { t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [15]).hero;
  const e = last(hit, (x) => x.kind === 'dmg');
  const has = (/** @type {any} */ g) => ids(g, { t: 'my-dmg', with: 'w0', rolls: [e.id] }).includes('destructive-wrath');
  assert.equal(has(hit), false, 'дробящий урон');
  const loud = structuredClone(hit);
  last(loud, (x) => x.kind === 'dmg').tags = ['snd'];
  assert.equal(has(loud), true);
});

// Зловещий Коготь: вспышка только на 19 и 20
test('Вспышка когтя: при 12 на к20 её в списке нет, при 19 есть', () => {
  const h = itemHero('baleful-talon');
  Object.assign(h.bag.items[0], { eq: 'main', base: 'dagger' });
  const at = (/** @type {number} */ nat) => { const r = go(h, [{ t: 'attack', with: 't1' }], [nat]).hero; return list(r, { t: 'my-hit', with: 't1', roll: r.log.at(-1).id }).some((x) => x.id === 'baleful-talon-k1'); };
  assert.deepEqual([at(12), at(19)], [false, true]);
});
