// Бой двумя оружиями (PHB 2014, гл. 9 «Сражение двумя оружиями»; черта «Использование двух оружий», стр. 165;
// стиль «Сражение двумя оружиями», стр. 72). Сверено с dnd.su.
// Действием «Атака» бьют лёгким рукопашным оружием в одной руке — тогда бонусным действием можно ударить другим лёгким
// рукопашным оружием во второй руке; к урону второго удара модификатор характеристики не прибавляется (если он не
// отрицательный), со стилем — прибавляется. Черта снимает требование «лёгкое». Рука не левая/правая, а основная/вторая.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from '../rules/helpers.js';

const rules = makeRules(rules2014());

/**
 * Вариант человека, воин 1 уровня: Сила 16, Ловкость 16, бонус мастерства +2.
 * @param {string} feat @param {any[]} items @param {string} [style]
 */
function fighter(feat, items, style = 'defense') {
  const h = blankSorcerer('x');
  h.build.race = 'human-variant';
  h.build.base = { str: 15, dex: 15, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': feat, 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': style } }];
  h.bag.items = items;
  assert.deepEqual(checkHero(h, rules), [], 'герой записан правильно');
  return h;
}

/** Команда без отказа. @param {any} h @param {any} cmd */
function ok(h, cmd) {
  const r = apply(h, cmd, rules, { src: () => 9 });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
}
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => apply(h, cmd, rules, { src: () => 9 }).no;
/** Бой идёт, ход героя. @param {any} h */
const myTurn = (h) => ok(ok(h, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
/** @param {any} s @param {string} uid */
const row = (s, uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);

const daggers = () => [{ uid: 'a', id: 'dagger', eq: 'main' }, { uid: 'b', id: 'dagger', eq: 'off' }];

test('два кинжала: вторая рука — бонусное действие, урон без модификатора', () => {
  const s = derive(fighter('alert', daggers()), rules);
  assert.equal(row(s, 'a').hand, 'main');
  assert.equal(row(s, 'a').twfMain, true);
  assert.equal(row(s, 'a').dmg, '1d4 + 3');
  assert.equal(row(s, 'b').hand, 'off');
  assert.equal(row(s, 'b').dmg, '1d4', 'модификатор Ловкости +3 не прибавляется');
  assert.equal(row(s, 'b').hit, 5, 'к попаданию всё как обычно');
  assert.equal(row(s, 'b').offNoMod, true);
});

test('стиль «Сражение двумя оружиями»: модификатор и ко второму удару', () => {
  const s = derive(fighter('alert', daggers(), 'two-weapon-fighting'), rules);
  assert.equal(row(s, 'b').dmg, '1d4 + 3');
  assert.equal(row(s, 'b').offNoMod, undefined);
});

test('в бою: второй рукой только после атаки основной рукой, бонусным действием, один раз', () => {
  const h = myTurn(fighter('alert', daggers()));
  assert.equal(no(h, { t: 'attack', with: 'b' })?.code, 'twf-first', 'сначала основной рукой');
  const one = ok(h, { t: 'attack', with: 'a' });
  assert.equal(one.hero.state.turn.used.action, 1);
  assert.equal(one.hero.state.turn.used.twf, true);
  const two = ok(one.hero, { t: 'attack', with: 'b' });
  assert.equal(two.hero.state.turn.used.bonus, 1);
  assert.equal(no(two.hero, { t: 'attack', with: 'b' })?.code, 'no-bonus', 'бонусное действие одно за ход');
  // следующий ход: снова сначала основной рукой
  const next = ok(ok(two.hero, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  assert.equal(no(next, { t: 'attack', with: 'b' })?.code, 'twf-first');
});

test('атака без оружия не открывает удар второй рукой', () => {
  const h = myTurn(fighter('alert', daggers()));
  const r = ok(h, { t: 'attack', with: 'unarmed' });
  assert.equal(no(r.hero, { t: 'attack', with: 'b' })?.code, 'twf-first');
});

test('не лёгкое оружие: второго удара нет, вторая рука бьёт действием «Атака» с модификатором', () => {
  // длинный меч в основной, короткий во второй: основное не лёгкое
  const s = derive(fighter('alert', [{ uid: 'a', id: 'longsword', eq: 'main' }, { uid: 'b', id: 'shortsword', eq: 'off' }]), rules);
  assert.equal(row(s, 'b').hand, 'main');
  assert.equal(row(s, 'b').dmg, '1d6 + 3');
  assert.match(row(s, 'b').twfNo, /в основной руке нужно лёгкое/);
  assert.equal(row(s, 'a').twfMain, undefined);
  // короткий в основной, длинный во второй: второе не лёгкое
  const s2 = derive(fighter('alert', [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'longsword', eq: 'off' }]), rules);
  assert.match(row(s2, 'b').twfNo, /во второй руке нужно лёгкое/);
  const h = myTurn(fighter('alert', [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'longsword', eq: 'off' }]));
  const r = ok(h, { t: 'attack', with: 'b' });
  assert.equal(r.hero.state.turn.used.action, 1, 'действием «Атака», а не бонусным');
  assert.equal(r.hero.state.turn.used.bonus, undefined);
});

test('ручной арбалет во второй руке: не рукопашное — бонусного удара нет', () => {
  const s = derive(fighter('alert', [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'hand-crossbow', eq: 'off' }]), rules);
  assert.equal(row(s, 'b').hand, 'main');
  assert.match(row(s, 'b').twfNo, /только оружием ближнего боя/);
});

test('черта «Использование двух оружий»: два длинных меча, бонусный удар без модификатора', () => {
  const s = derive(fighter('dual-wielder', [{ uid: 'a', id: 'longsword', eq: 'main' }, { uid: 'b', id: 'longsword', eq: 'off' }]), rules);
  assert.equal(row(s, 'a').twfMain, true);
  assert.equal(row(s, 'b').hand, 'off');
  assert.equal(row(s, 'b').dmg, '1d8');
  const h = myTurn(fighter('dual-wielder', [{ uid: 'a', id: 'longsword', eq: 'main' }, { uid: 'b', id: 'longsword', eq: 'off' }]));
  const r = ok(ok(h, { t: 'attack', with: 'a' }).hero, { t: 'attack', with: 'b' });
  assert.equal(r.hero.state.turn.used.bonus, 1);
});

test('оружие только во второй руке бьёт как обычное', () => {
  const s = derive(fighter('alert', [{ uid: 'b', id: 'dagger', eq: 'off' }]), rules);
  assert.equal(row(s, 'b').hand, 'main');
  assert.equal(row(s, 'b').dmg, '1d4 + 3');
  assert.equal(row(s, 'b').twfNo, undefined);
});

test('стопка из двух кинжалов делится на две руки', () => {
  const h = fighter('alert', [{ uid: 'a', id: 'dagger', n: 2 }]);
  const r1 = ok(h, { t: 'item.wear', uid: 'a', slot: 'main' });
  const items1 = r1.hero.bag.items;
  assert.equal(items1.length, 2);
  const held = items1.find((/** @type {any} */ x) => x.uid === 'a');
  assert.equal(held.eq, 'main', 'выбранная строка в руке');
  assert.equal(held.n, undefined, 'в руке один кинжал');
  const rest = items1.find((/** @type {any} */ x) => x.uid !== 'a');
  assert.equal(rest.id, 'dagger');
  assert.equal(rest.n, undefined, 'в сумке остался один');
  assert.equal(rest.eq, undefined);
  assert.equal(r1.out.rest, rest.uid);
  const r2 = ok(r1.hero, { t: 'item.wear', uid: rest.uid, slot: 'off' });
  const s = derive(r2.hero, rules);
  assert.equal(row(s, rest.uid).hand, 'off');
  assert.equal(row(s, 'a').twfMain, true);
  // три кинжала: в сумке остаются два одной строкой
  const r3 = ok(fighter('alert', [{ uid: 'a', id: 'dagger', n: 3 }]), { t: 'item.wear', uid: 'a', slot: 'main' });
  assert.equal(r3.hero.bag.items.find((/** @type {any} */ x) => x.uid !== 'a').n, 2);
});
