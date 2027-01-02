// Сколько длящихся вариантов держит заклинание, авторский сбор и имя волшебного оружия (ОЩ-163, ПВ-11, 2027-01-02)
import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, run, refuse, D, rules } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';
import { itemName } from '../../engine/core/item-name.js';
import { explainShort } from '../../engine/ui/roll-explain.js';
import { spellFacts } from '../../engine/ui/words.js';

const CANTRIPS = ['control-flames', 'mold-earth', 'shape-water', 'prestidigitation'];
const mage = () => hero('wizard', 5, 'evocation', { picks: { 'wizard-cantrips': CANTRIPS } });
const cast = (/** @type {string} */ spell, /** @type {string} */ way) => ({ t: 'cast', spell, opts: { way } });
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).filter((/** @type {any} */ a) => a.id === id);

test('Лепка земли: длящихся эффектов не больше двух, мгновенный не держится и предела не знает', () => {
  assert.equal(refuse(mage(), { t: 'cast', spell: 'mold-earth' }).need.field, 'way', 'что именно делаете, спрашивают до траты');
  let h = run(mage(), [cast('mold-earth', 'move')]);
  assert.equal(on(h, 'mold-earth').length, 0);
  h = run(h, [cast('mold-earth', 'draw'), cast('mold-earth', 'draw')]);
  assert.equal(on(h, 'mold-earth').length, 2, 'два одинаковых рисунка это два эффекта');
  assert.equal(refuse(h, cast('mold-earth', 'ground')).code, 'many');
  assert.equal(on(run(h, [cast('mold-earth', 'move')]), 'mold-earth').length, 2);
});

test('Предел у каждого свой, срок из книги', () => {
  for (const [id, n] of /** @type {[string, number][]} */ ([['control-flames', 3], ['mold-earth', 2], ['shape-water', 2], ['prestidigitation', 3], ['thaumaturgy', 3]])) {
    assert.equal(rules.spells.get(id)?.eff?.many, n, id);
    // имя длящегося варианта стоит второй строкой плитки «Действует сейчас»: длинное там не показывается
    for (const w of rules.spells.get(id)?.eff?.pick || []) if (w.dur !== 'inst') assert.ok(w.n.length <= 24, `${id}: «${w.n}»`);
  }
  let h = run(mage(), ['light', 'shape', 'light'].map((w) => cast('control-flames', w)));
  assert.equal(on(h, 'control-flames').length, 3);
  assert.equal(refuse(h, cast('control-flames', 'shape')).code, 'many');
  h = run(mage(), [cast('prestidigitation', 'mark')]);
  assert.equal(on(h, 'prestidigitation')[0].left, '1 h');
});

test('Закончить можно тот эффект, на который нажали; в бою в свой ход это действие', () => {
  const h = run(mage(), [cast('mold-earth', 'draw'), cast('mold-earth', 'ground')]);
  const at = h.state.act.findIndex((/** @type {any} */ a) => a.opts?.way === 'ground');
  assert.deepEqual(on(run(h, [{ t: 'act.end', id: 'mold-earth', at }]), 'mold-earth').map((/** @type {any} */ a) => a.opts.way), ['draw']);
  const f = run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'act.leave', id: 'mold-earth', at }]);
  assert.deepEqual(on(f, 'mold-earth').map((/** @type {any} */ a) => a.opts.way), ['draw']);
  assert.ok(f.state.turn.used.action, 'действие потрачено');
});

test('Авторский сбор: золото уходит из кошелька по кругу ячейки, без денег ячейка цела', () => {
  const book = ['jims-magic-missile', 'shield', 'sleep', 'alarm', 'identify', 'web'];
  const h = run(hero('wizard', 5, 'evocation', { picks: { 'wizard-spellbook': book } }), [{ t: 'rest.long' }, { t: 'prep.set', prep: { wizard: ['jims-magic-missile'] } }]);
  const shot = { t: 'cast', spell: 'jims-magic-missile', slot: 2 };
  const poor = structuredClone(h); poor.bag.money = { gp: 1 };
  assert.equal(refuse(poor, shot).code, 'no-money');
  const rich = structuredClone(h); rich.bag.money = { gp: 10 };
  assert.equal(run(rich, [shot]).bag.money.gp, 8);
  assert.match(spellFacts(rules.spells.get('jims-magic-missile')).comp, /сбор 1 зм за круг/);
});

test('Оружие +1 зовётся своим именем: в сумке, в строке атаки и в счёте', () => {
  assert.equal(itemName(rules, { id: 'plus-1-weapon', base: 'greatsword' }), 'Двуручный меч +1');
  assert.equal(itemName(rules, { id: 'plus-1-weapon', base: 'hand-crossbow' }), 'Ручной арбалет +1');
  assert.equal(itemName(rules, { id: 'weapon-of-warning', base: 'rapier' }), 'Оружие предупреждения: рапира');
  assert.equal(itemName(rules, { id: 'plus-1-weapon' }), 'Оружие +1');
  for (const n of [1, 2, 3]) assert.equal(itemName(rules, { id: `plus-${n}-shield`, base: 'shield' }), `Щит +${n}`, 'слово «щит» один раз (ВП-58)');
  let h = hero('warlock', 5, 'hexblade', { score: { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 18 } });
  h = run(h, [{ t: 'item.add', id: 'plus-1-weapon', base: 'longsword' }]);
  const uid = h.bag.items.at(-1).uid;
  h = run(h, [{ t: 'item.wear', uid, slot: 'main' }]);
  const row = D(h).attacks.find((/** @type {any} */ a) => a.uid === uid);
  assert.equal(row.n, 'Длинный меч +1');
  const src = /** @type {any} */ (() => 2);
  const hit = /** @type {any} */ (apply(h, { t: 'attack', with: uid, mode: 'hit' }, rules, { src }));
  const lines = hit.events.filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => explainShort(e).join(' ')).join('\n');
  assert.match(lines.replaceAll('\u00a0', ' '), /\(Харизма\).*\+ 1 \(«Длинный меч \+1»\)/, 'Харизма названа отдельно от меча');
  const dmg = /** @type {any} */ (apply(hit.hero, { t: 'attack', with: uid, mode: 'dmg' }, rules, { src }));
  const all = [hit, dmg].flatMap((r) => r.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').map((/** @type {any} */ e) => explainShort(e).join(' ')).join('\n');
  assert.match(all, /модификатор Харизмы/, 'и в уроне тоже');
});
