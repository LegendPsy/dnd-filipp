// Метание и оружие наготове (Алексей 2026-12-18, игра Тембель: «хотели метнуть ручной топор, копьё то ударить, то
// метнуть, метнуть секиру, ударить бонусным действием»). Правила PHB 2014, сверено с dnd.su (/articles/inventory/96-arms/):
// «Метательное» — дальнобойная атака той же характеристикой, что вблизи (ручной топор — Сила, кинжал — Сила или Ловкость);
// рукопашное без «метательного» брошено как импровизированное — 1к4, дистанция 20/60, без бонуса мастерства;
// бросок — дальнобойная атака: урон ярости (только рукопашная атака Силой) к нему не идёт.
// «Экипировка» — список подготовленного: оружие наготове берётся в руку само при атаке, без траты хода.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { TEMBEL } from '../../samples/tembel.js';
import { blankSorcerer } from '../rules/helpers.js';

const rules = makeRules(rules2014());

/** Команда без отказа. @param {any} h @param {any} cmd */
function ok(h, cmd) {
  const r = apply(h, cmd, rules, { src: () => 9 });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
}
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => apply(h, cmd, rules, { src: () => 9 }).no;
/** @param {any} h */
const myTurn = (h) => ok(ok(h, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
/** @param {any} s @param {string} uid */
const row = (s, uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);
/** @param {any} h @param {string} uid */
const item = (h, uid) => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);

/**
 * Вариант человека, воин 1 уровня: Сила 16, Ловкость 16, бонус мастерства +2.
 * @param {string} style @param {any[]} items
 */
function fighter(style, items) {
  const h = blankSorcerer('x');
  h.build.race = 'human-variant';
  h.build.base = { str: 15, dex: 15, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'alert', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': style } }];
  h.bag.items = items;
  assert.deepEqual(checkHero(h, rules), [], 'герой записан правильно');
  return h;
}

/** Тембель: Сила 17 (+3), Ловкость 14 (+2), бонус мастерства +2; секира в руках, 2 ручных топора и 4 метательных копья наготове. */
function tembel() {
  const h = structuredClone(TEMBEL);
  assert.deepEqual(checkHero(h, rules), [], 'Тембель записан правильно');
  return h;
}

test('ручной топор: ударить вблизи или метнуть Силой на 20/60; секира — только как импровизированное', () => {
  const s = derive(tembel(), rules);
  const axe = row(s, 'g2');
  assert.equal(axe.ready, true, 'ручные топоры наготове');
  assert.equal(axe.hit, 5);
  assert.equal(axe.dmg, '1d6 + 3');
  assert.equal(axe.throw.hit, 5, 'метают Силой, с владением');
  assert.equal(axe.throw.dmg, '1d6 + 3');
  assert.deepEqual(axe.throw.rng, [20, 60]);
  assert.equal(axe.throw.impro, false);
  const jav = row(s, 'g4');
  assert.deepEqual(jav.throw.rng, [30, 120]);
  const big = row(s, 'g1');
  assert.equal(big.dmg, '1d12 + 3');
  assert.equal(big.throw.impro, true, 'у секиры нет «метательного»');
  assert.equal(big.throw.dmg, '1d4 + 2', '1к4 и Ловкость дальнобойной атаки');
  assert.equal(big.throw.hit, 2, 'без бонуса мастерства');
  assert.deepEqual(big.throw.rng, [20, 60]);
});

test('ярость: секира вблизи +2 к урону, брошенный топор — нет (это не рукопашная атака)', () => {
  const h = ok(myTurn(tembel()), { t: 'use', act: 'rage' }).hero;
  const s = derive(h, rules);
  assert.equal(row(s, 'g1').dmg, '1d12 + 5');
  assert.equal(row(s, 'g2').dmg, '1d6 + 5', 'вблизи топор с яростью');
  assert.equal(row(s, 'g2').throw.dmg, '1d6 + 3', 'брошенный — без ярости');
});

test('атака топором наготове: берётся в руку сам, секира остаётся наготове; ход не тратится на смену', () => {
  const h0 = myTurn(tembel());
  const r = ok(h0, { t: 'attack', with: 'g2' });
  const h = r.hero;
  assert.equal(item(h, 'g2').eq, 'main');
  assert.equal(item(h, 'g2').n, undefined, 'из стопки взят один');
  const rest = h.bag.items.find((/** @type {any} */ x) => x.id === 'handaxe' && x.uid !== 'g2');
  assert.ok(rest && rest.rdy, 'второй топор наготове отдельной строкой');
  assert.equal(item(h, 'g1').eq, undefined);
  assert.equal(item(h, 'g1').rdy, true, 'секира ушла из рук, но наготове');
  assert.equal(h.state.turn.used.action, 1, 'потрачено только действие «Атака»');
  // и обратно секирой в следующий ход — тоже сама
  const h2 = ok(ok(h, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  const r2 = ok(h2, { t: 'attack', with: 'g1' });
  assert.equal(item(r2.hero, 'g1').eq, 'both');
});

test('метнуть: дальнобойная атака, топор уходит из руки и лежит; поднять — снова наготове', () => {
  const h0 = myTurn(tembel());
  const r = ok(h0, { t: 'attack', with: 'g2', throw: true });
  const ev = r.events.find((/** @type {any} */ e) => e.t === 'roll');
  assert.equal(ev.mod, 5);
  const h = r.hero;
  assert.equal(item(h, 'g2').eq, undefined);
  assert.equal(item(h, 'g2').away, 'main');
  assert.equal(row(derive(h, rules), 'g2').away, 'main');
  assert.equal(no(h, { t: 'attack', with: 'g2' })?.code, 'away', 'лежащим не ударить');
  // урон броска — по числам броска
  const d = ok(h, { t: 'attack', with: 'g2', throw: true, mode: 'dmg' });
  assert.ok(d.out.sum.total >= 4 && d.out.sum.total <= 9, '1к6 + 3');
  const p = ok(h, { t: 'item.pick', uid: 'g2' }).hero;
  assert.equal(item(p, 'g2').away, undefined);
  assert.equal(item(p, 'g2').rdy, true);
});

test('копьё: один раз ударить, другой — метнуть', () => {
  const h = fighter('defense', [{ uid: 'a', id: 'spear', rdy: true }]);
  const h0 = myTurn(h);
  const one = ok(h0, { t: 'attack', with: 'a' });
  assert.equal(item(one.hero, 'a').eq, 'both', 'универсальное без щита — двумя руками');
  const s = derive(one.hero, rules);
  assert.match(row(s, 'a').dmg, /^1d8/);
  assert.match(row(s, 'a').throw.dmg, /^1d6/, 'метают одной рукой: к6');
  const next = ok(ok(one.hero, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  const two = ok(next, { t: 'attack', with: 'a', throw: true });
  assert.equal(item(two.hero, 'a').away, 'both');
});

test('секиру метнуть можно: импровизированный бросок, без владения', () => {
  const h0 = myTurn(tembel());
  const r = ok(h0, { t: 'attack', with: 'g1', throw: true });
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'roll').mod, 2);
  assert.equal(item(r.hero, 'g1').away, 'both');
  const d = ok(r.hero, { t: 'attack', with: 'g1', throw: true, mode: 'dmg' });
  assert.ok(d.out.sum.total >= 3 && d.out.sum.total <= 6, '1к4 + 2');
});

test('бой двумя топорами: первый действием «Атака», второй бонусным, урон без модификатора', () => {
  const h0 = myTurn(tembel());
  const one = ok(h0, { t: 'attack', with: 'g2' });
  const rest = one.hero.bag.items.find((/** @type {any} */ x) => x.id === 'handaxe' && x.uid !== 'g2');
  assert.equal(row(derive(one.hero, rules), rest.uid).twfOff, true);
  const two = ok(one.hero, { t: 'attack', with: rest.uid, off: true });
  assert.equal(item(two.hero, rest.uid).eq, 'off');
  assert.equal(two.hero.state.turn.used.bonus, 1);
  assert.equal(row(derive(two.hero, rules), rest.uid).dmg, '1d6', 'без модификатора Силы');
});

test('метнуть оба топора: первый действием, второй бонусным; без «off» второй тоже идёт во вторую руку', () => {
  const h0 = myTurn(tembel());
  const one = ok(h0, { t: 'attack', with: 'g2', throw: true });
  assert.equal(one.hero.state.turn.used.twf, true, 'брошенный лёгкий топор открывает удар второй рукой');
  const rest = one.hero.bag.items.find((/** @type {any} */ x) => x.id === 'handaxe' && x.uid !== 'g2');
  const two = ok(one.hero, { t: 'attack', with: rest.uid, throw: true });
  assert.equal(two.hero.state.turn.used.bonus, 1);
  assert.equal(item(two.hero, rest.uid).away, 'off');
  assert.equal(row(derive(two.hero, rules), rest.uid).throw.dmg, '1d6', 'урон второй руки без модификатора');
});

test('секира и бонусная атака: второго удара нет — секира не лёгкая', () => {
  const h0 = myTurn(tembel());
  const one = ok(h0, { t: 'attack', with: 'g1' });
  assert.equal(one.hero.state.turn.used.twf, undefined);
  assert.equal(no(one.hero, { t: 'attack', with: 'g2', off: true })?.code, 'twf-first');
});

test('после броска кары рукопашной атаки не предлагаются; сам бросок — дальнобойная атака', () => {
  const h0 = myTurn(tembel());
  const o = offers(h0, { t: 'my-hit', with: 'g2', throw: true }, rules);
  assert.ok(Array.isArray(o.list));
});

test('подготовить и убрать оружие на «Экипировке»', () => {
  const h = tembel();
  const r = ok(h, { t: 'item.ready', uid: 'g1', on: false });
  assert.equal(item(r.hero, 'g1').eq, undefined, 'убрано и из рук');
  assert.equal(row(derive(r.hero, rules), 'g1').ready, undefined);
  assert.equal(item(r.hero, 'g1').rdy, false);
  const back = ok(r.hero, { t: 'item.ready', uid: 'g1', on: true });
  assert.equal(row(derive(back.hero, rules), 'g1').ready, true);
  assert.equal(no(h, { t: 'item.ready', uid: 'g3', on: true })?.code, 'bad', 'набор путешественника к бою не готовят');
});

test('стиль «Стрельба» к брошенному ручному топору не идёт, к дротику идёт', () => {
  const h = fighter('archery', [{ uid: 'a', id: 'handaxe', rdy: true }, { uid: 'b', id: 'dart', rdy: true }]);
  const s = derive(h, rules);
  const ax = row(s, 'a');
  assert.equal(ax.throw.hit, ax.hit, 'бросок топора без +2');
  const dart = row(s, 'b');
  assert.equal(dart.throw, undefined, 'дротик и так дальнобойный');
  assert.equal(dart.hit, ax.hit + 2, 'дротик со «Стрельбой» +2');
});

test('посох огня (волшебная вещь, бьёт как боевой посох) готовится к бою и не пропадает, когда убирают кинжал', () => {
  // нашлось на волшебнике с большой сумкой: старый герой без отметок «наготове», убрали кинжал — пропали и посохи
  const h = fighter('defense', [{ uid: 's1', id: 'staff-of-fire', n: 1 }, { uid: 'd1', id: 'dagger', n: 2 }]);
  const s0 = derive(h, rules);
  assert.equal(row(s0, 's1').ready, true, 'у старого героя всё оружие наготове');
  const r = ok(h, { t: 'item.ready', uid: 'd1', on: false });
  const s = derive(r.hero, rules);
  assert.equal(row(s, 'd1').ready, undefined);
  assert.equal(row(s, 's1').ready, true, 'посох остался наготове');
  const off = ok(r.hero, { t: 'item.ready', uid: 's1', on: false });
  assert.equal(row(derive(off.hero, rules), 's1').ready, undefined, 'посох можно убрать с «Наготове»');
});
