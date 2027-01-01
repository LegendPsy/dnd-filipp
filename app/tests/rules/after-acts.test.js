// ОДНО УМЕНИЕ ОТКРЫВАЕТ ДРУГОЕ (проверка обещаний, ОЩ-40, 42, 43, 45, 2026-12-27): «сразу после Фейского шага», «остались с 1 хитом»,
// «на к20 выпало 1 или 20», «попали укусом и нанесли урон». Второе умение лист предлагает тогда, когда случилось первое, и только тогда.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { withOf } from '../../engine/core/actions.js';
import { rules2014 } from '../../rules/2014/index.js';
import { raceHero, dragonborn } from '../helpers/race-heroes.js';
import { featHero, mageHero, one, WHO } from '../helpers/feat-heroes.js';
import { magicOf } from '../../engine/ui/magic.js';
import { rollMeaning } from '../../engine/ui/roll-meaning.js';

const rules = makeRules(rules2014());
/** @param {any} h @param {any} c @param {number[]} [vals] */
const play = (h, c, vals = []) => { let i = 0; return apply(h, c, rules, { src: () => (vals[i++] ?? 1) - 1 }); };
/** @param {any} h @param {any} ev */
const can = (h, ev) => offers(h, ev, rules).list.filter((x) => x.can).map((x) => x.id);

test('у каждого условия «вместе с» есть умение, которое его открывает', () => {
  const bad = [...rules.acts].flatMap(([id, { a }]) => withOf(a).filter((x) => !rules.acts.has(x)).map((x) => `${id}: ${x}`));
  assert.deepEqual(bad, []);
});

test('Фейский шаг: дар времени года только сразу после шага, один раз', () => {
  const h = raceHero('elf', { sub: 'eladrin', picks: { 'eladrin-season': ['summer'] } });
  assert.ok(play(h, { t: 'use', act: 'fey-step-summer' }).no, 'без шага дара нет');
  const r = play(h, { t: 'use', act: 'fey-step' });
  assert.equal(r.no, undefined);
  assert.equal(derive(r.hero, rules).acts.find((/** @type {any} */ a) => a.id === 'fey-step-summer').ok, true);
  const r2 = play(r.hero, { t: 'use', act: 'fey-step-summer' });
  assert.equal(r2.no, undefined);
  assert.ok(play(r2.hero, { t: 'use', act: 'fey-step-summer' }).no, 'второй раз за тот же шаг нельзя');
});

test('Непоколебимая стойкость оставила 1 хит: Орочье буйство предлагает ответный удар, без неё нет', () => {
  const h = featHero(one('orcish-fury', { asi: { feat: 'orcish-fury', ab: { con: 1 } } }), { race: 'half-orc' });
  assert.ok(!can(h, { t: 'kept' }).includes('orcish-fury-strike'));
  const r = play(h, { t: 'hp.damage', n: h.state.hp.cur + 5 });
  assert.equal(r.out.kept, 'relentless-endurance');
  assert.ok(can(r.hero, { t: 'kept' }).includes('orcish-fury-strike'));
});

test('Укус вампира: подпитка и прилив сил встают под уроном, а не до него', () => {
  const h = raceHero('dhampir', { picks: {} });
  let r = play(h, { t: 'attack', with: 'vampiric-bite', mode: 'hit' }, [15]);
  assert.equal(r.no, undefined);
  assert.deepEqual(offers(r.hero, { t: 'my-hit', with: 'vampiric-bite' }, rules).list.filter((x) => /^vampiric-bite-/.test(x.id)), []);
  r = play(r.hero, { t: 'attack', with: 'vampiric-bite', mode: 'dmg' }, [3]);
  assert.equal(r.no, undefined);
  const list = offers(r.hero, { t: 'my-dmg', with: 'vampiric-bite', rolls: r.out.dmg }, rules).list;
  const drain = list.find((x) => x.id === 'vampiric-bite-drain');
  assert.ok(drain?.can && list.some((x) => x.id === 'vampiric-bite-power' && x.can));
  const total = r.hero.log.at(-1).total;
  assert.equal(play(r.hero, drain?.cmd).out.healed, total);
});

test('Когорта Хаоса: 1 и 20 на к20 атаки и спасброска окно броска называет само, другие числа и проверки нет', () => {
  const h = WHO['chaotic-flare']();
  const said = (/** @type {any} */ cmd, /** @type {number} */ v) => { const r = play(h, cmd, [v]); assert.equal(r.no, undefined, r.no?.n); return rollMeaning(r.events.find((/** @type {any} */ e) => e.t === 'roll'), r.events); };
  for (const v of [1, 20]) assert.match(said({ t: 'roll.save', ab: 'wis' }, v), /Хаотическая вспышка/);
  assert.doesNotMatch(said({ t: 'roll.save', ab: 'wis' }, 11), /вспышка/);
  assert.doesNotMatch(said({ t: 'roll.check', ab: 'wis' }, 20), /вспышка/);
});

test('Искажённая метка: всплеск предлагают после заклинания самой метки', () => {
  const h = WHO['aberrant-surge']();
  assert.ok(can(h, { t: 'cast', spell: 'magic-missile', slot: 1 }).includes('aberrant-surge'));
  assert.ok(!can(h, { t: 'cast', spell: 'shield', slot: 1 }).includes('aberrant-surge'));
});

test('Разъярённая мелкота к заклинанию: вид урона тот же, что у заклинания', () => {
  const h = mageHero(one('tough'), { race: 'goblin' });
  const r = play(h, { t: 'cast', spell: 'burning-hands', slot: 1 }, [3, 3, 3]);
  assert.equal(r.no, undefined, r.no?.n);
  const x = offers(r.hero, { t: 'my-dmg', spell: 'burning-hands', slot: 1, rolls: r.out.cast.rolls }, rules).list.find((y) => y.id === 'fury-of-the-small-spell');
  assert.ok(x?.can);
  assert.deepEqual(Object.keys(play(r.hero, x?.cmd).out.after.by), ['fire']);
});

test('выбранное у расы видно в «Особенностях»: усиление симика, цвет дракона', () => {
  const names = (/** @type {any} */ hero) => magicOf({ sheet: derive(hero, rules), rules, hero }).feats.map((/** @type {any} */ f) => f.n);
  assert.ok(names(raceHero('simic-hybrid', { picks: { 'animal-enhancement-1': ['underwater-adaptation'] } })).includes('Подводная адаптация'));
  assert.ok(names(dragonborn('white')).includes('Наследие драконов: Белый'));
});
