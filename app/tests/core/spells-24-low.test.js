// ЗАКЛИНАНИЯ 2024 ГОДА, КРУГИ 0–2, В ИГРЕ. Числа посчитаны руками по английской «Книге игрока» 2024 года (страница у каждой
// записи в rules/2024/spells). Герой: заклинательная характеристика 16 (+3), остальные 14 (+2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caster, play, no, cast, hit, dmg, on, row, FIGHT, NEXT, R14 } from '../helpers/kit-24.js';
import { offers } from '../../engine/core/offers.js';

const MACE = { items: [['mace', 'main']] };
const miss = (/** @type {string} */ w) => ({ t: 'attack', with: w, mode: 'miss' });
const hurt = (/** @type {number} */ n, /** @type {string} */ type, /** @type {any} */ more = {}) => ({ t: 'hp.damage', n, type, ...more });
/** Броски урона в журнале: что выпало и добавлена ли кость. @param {any} r */
const rolls = (r) => r.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').map((/** @type {any} */ e) => [e.dice.map((/** @type {any} */ x) => x.v), !!e.extra]);

// ——— заговоры ———

test('Меткий удар: один удар своим оружием, заклинательная вместо Силы, с 5 уровня ещё к6; промах его отпускает', () => {
  const h = caster('bard', 5, ['true-strike'], MACE);
  const a = play(h, [...FIGHT, cast('true-strike', { way: 'rad' }), hit('w0')], [10]);
  assert.equal(a.last().total, 16); // 10 + 3 (Харизма) + 3 (мастерство)
  const b = play(a.hero, [dmg('w0')], [4, 5]); // к6 булавы + 3, ещё к6 излучением
  assert.deepEqual(b.out.sum, { total: 12, by: { rad: 12 } });
  assert.equal(on(b.hero, 'true-strike'), undefined);
  const c = play(a.hero, [miss('w0')]);
  assert.equal(on(c.hero, 'true-strike'), undefined);
  // мастер сказал «мимо», а потом удар всё-таки попал (переброс): заклинание снова при нём
  assert.equal(play(c.hero, [dmg('w0')], [4, 5]).out.sum.total, 12);
  // и удар обычным уроном оружия
  assert.deepEqual(play(h, [cast('true-strike', { way: 'own' }), hit('w0'), dmg('w0')], [10, 4, 5]).out.sum.by, { blunt: 7, rad: 5 });
  assert.equal(no(caster('wizard', 1, ['true-strike'], { items: [['longsword', 'main']] }), cast('true-strike', { way: 'rad' })).code, 'need-weapon');
});

test('Указание: к4 к каждой проверке одного навыка, пока держится; Сопротивление: урон одного вида меньше на к4, раз в ход', () => {
  const stealth = { t: 'roll.check', ab: 'dex', skill: 'stealth' };
  let r = play(caster('cleric', 1, ['guidance']), [cast('guidance', { self: true, way: 'stealth' }), stealth, stealth], [10, 3, 10, 4]);
  assert.deepEqual([r.last(1).total, r.last().total], [10 + 2 + 3, 10 + 2 + 4]);
  assert.equal(play(r.hero, [{ t: 'roll.check', ab: 'int', skill: 'arcana' }], [10]).last().total, 12);

  const save = { dodge: true, by: 'resistance-fire' };
  r = play(caster('cleric', 5, ['resistance']), [...FIGHT, cast('resistance', { self: true, way: 'fire' }), hurt(10, 'fire', save)], [3, 20]);
  assert.equal(r.out.taken, 7);
  assert.equal(no(r.hero, hurt(10, 'fire', save)).code, 'used');
  assert.ok(no(play(r.hero, [{ t: 'turn.end' }]).hero, hurt(10, 'cold', save)).n.includes('этого вида'));
  assert.equal(play(r.hero, [{ t: 'turn.end' }, hurt(10, 'fire', save)], [1, 20]).out.taken, 9);
});

test('Дубинка: кость растёт с уровнем, бьёт заклинательной характеристикой, вид урона меняют перед ударом', () => {
  for (const [n, d] of /** @type {const} */ ([[1, '1d8 + 3'], [5, '1d10 + 3'], [11, '1d12 + 3'], [17, '2d6 + 3']])) {
    const r = play(caster('druid', n, ['shillelagh'], { items: [['quarterstaff', 'both']] }), [...FIGHT, cast('shillelagh', { way: 'force' })]);
    assert.deepEqual([row(r.hero, 'w0').dmg, row(r.hero, 'w0').t], [d, 'force']);
    assert.equal(row(play(r.hero, [{ t: 'use', act: 'shillelagh-type', opts: { way: 'own' } }]).hero, 'w0').t, 'blunt');
  }
});

test('Сотворение пламени: бросают сколько угодно раз, пламя остаётся; Уход за умирающим бьёт дальше с уровнем', () => {
  const throwIt = (/** @type {any} */ more) => ({ t: 'use', act: 'produce-flame-throw', ...more });
  const r = play(caster('druid', 11, ['produce-flame']), [...FIGHT, cast('produce-flame'), throwIt({ mode: 'hit' }), throwIt({ mode: 'dmg', hits: [false] })], [10, 1, 2, 3]);
  assert.equal(r.last().total, 6);
  assert.ok(on(r.hero, 'produce-flame'));
  for (const [n, ft] of [[1, 15], [5, 30], [11, 60], [17, 120]]) assert.equal(play(caster('cleric', n, ['spare-the-dying']), []).sheet.spells[0].range, ft);
});

test('Электрошок на герое: провоцированных атак нет, остальные реакции есть', () => {
  const r = play(caster('wizard', 5, ['shocking-grasp']), [{ t: 'eff.add', spell: 'shocking-grasp', by: 'Маг' }, ...FIGHT, { t: 'turn.end' }]);
  assert.equal(no(r.hero, { t: 'attack', with: 'unarmed', mode: 'hit', opp: true }).code, 'no-opp');
  assert.ok(!r.sheet.no.reaction);
});

test('Чародейский всплеск: каждая восьмёрка бросает ещё к8, но не больше модификатора; крит удваивает только свои кости', () => {
  const id = 'sorcerous-burst', h = caster('sorcerer', 5, [id]), go = [...FIGHT, cast(id)];
  assert.equal(no(play(h, go, [10]).hero, dmg(id)).need.field, 'type');
  let r = play(h, [...go, dmg(id, { type: 'cold' })], [10, 8, 3, 8, 2]);
  assert.deepEqual(rolls(r), [[[8, 3], false], [[8], true], [[2], true]]);
  assert.deepEqual(r.out.sum, { total: 21, by: { cold: 21 } });
  assert.equal(play(h, [...go, dmg(id, { type: 'fire' })], [10, 8, 8, 8, 8, 8]).out.sum.total, 40); // две своих и три добавленных
  assert.equal(play(h, [...go, dmg(id, { type: 'fire', mode: 'crit' })], [20, 1, 8, 1, 1, 4]).out.sum.total, 15);
  // Усиленное заклинание перебросило кость в восьмёрку — ещё одна
  const m = structuredClone(h);
  m.build.lv[2].picks = { ...m.build.lv[2].picks, metamagic: ['empowered', 'quickened'] };
  r = play(m, [...go, dmg(id, { type: 'cold', meta: ['empowered'] })], [10, 1, 8, 2, 8, 5, 6]);
  assert.equal(r.out.sum.total, 8 + 8 + 5 + 6);
});

// ——— 1 круг ———

const SMITES = ['divine-smite', 'searing-smite'];
const paladin = (/** @type {any} */ o = { items: [['longsword', 'main']] }) => caster('paladin', 5, SMITES, o);

test('Кары: предлагают себя после попадания рукопашным оружием или кулаком, отдельно не накладываются', () => {
  const h = play(paladin(), [...FIGHT, hit('w0')], [15]).hero;
  const list = (/** @type {string} */ w) => offers(h, { t: 'my-hit', with: w }, R14).list.filter((x) => x.kind === 'spell').map((x) => [x.id, x.can, x.cost, x.slots]);
  assert.deepEqual(list('w0'), [['divine-smite:any', true, 'bonus', [1, 2]], ['divine-smite:undead', true, 'bonus', [1, 2]], ['searing-smite', true, 'bonus', [1, 2]]]);
  assert.equal(list('unarmed').length, 3);
  assert.deepEqual([no(h, cast('searing-smite')).code, no(h, cast('searing-smite')).go], ['after-hit', 'attack']);
  const bow = play(paladin({ items: [['dagger', 'main']] }), [...FIGHT]).hero;
  assert.equal(offers(bow, { t: 'my-hit', with: 'w0', throw: true }, R14).list.filter((x) => x.kind === 'spell').length, 3); // брошенный кинжал — рукопашное оружие
});

test('Палящая кара ячейкой 2 круга: 2к6 огнём в этот же удар, горение тоже 2к6, одна бонусная и одна ячейка', () => {
  const r = play(paladin(), [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'searing-smite', slot: 2 }] })], [15, 8, 3, 4]);
  assert.deepEqual(r.out.sum, { total: 17, by: { slash: 10, fire: 7 } });
  assert.equal(r.hero.state.conc, undefined);
  assert.deepEqual([r.hero.state.turn.used.bonus, r.sheet.slots[1].left, r.sheet.slots[0].left], [1, 1, 4]);
  const b = play(r.hero, [{ t: 'use', act: 'searing-smite-burn' }], [2, 3]);
  assert.equal(b.last().total, 5);
  assert.ok(on(b.hero, 'searing-smite'));
  // второй удар в тот же ход: бонусное действие потрачено
  assert.ok(no(r.hero, dmg('w0', { add: [{ spell: 'divine-smite', slot: 1, opts: { way: 'any' } }] })).n);
});

test('Божественная кара: 2к8, по нежити 3к8, на крите вдвое; после удара ничего не висит', () => {
  const r = play(paladin(), [...FIGHT, hit('w0'), dmg('w0', { mode: 'crit', add: [{ spell: 'divine-smite', slot: 1, opts: { way: 'undead' } }] })], [20, 8, 8, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(r.out.sum, { total: 39, by: { slash: 18, rad: 21 } });
  assert.deepEqual(r.hero.state.act, []);
  // и без боя: бонусное действие считать не с чем
  assert.equal(play(paladin(), [hit('w0'), dmg('w0', { add: [{ spell: 'divine-smite', slot: 2, opts: { way: 'any' } }] })], [15, 1, 1, 1, 1]).out.sum.total, 1 + 2 + 3);
});

test('Благословение: священный символ берётся сам, и надетый; без него лист спрашивает', () => {
  assert.ok(play(caster('cleric', 5, ['bless'], { items: [['emblem']] }), [cast('bless', { self: true })]).hero.state.conc);
  assert.equal(no(caster('cleric', 5, ['bless']), cast('bless', { self: true })).need.field, 'comp');
});

test('Лечение ран 2к8 за круг, Нанесение ран: спасбросок и 3к10 на 2 круге, Усыпление: сначала недееспособность', () => {
  const h = caster('cleric', 5, ['cure-wounds', 'inflict-wounds', 'sleep']);
  assert.equal(play(h, [cast('cure-wounds', { self: true }, 2)], [1, 2, 3, 4]).last().total, 13);
  const w = play(h, [cast('inflict-wounds', undefined, 2)], [1, 2, 3]);
  assert.deepEqual([w.last().total, w.out.cast.save], [6, 'con']);
  assert.deepEqual(play(h, [{ t: 'eff.add', spell: 'sleep', by: 'Маг' }]).hero.state.cond.map((/** @type {any} */ x) => x.id), ['incapacitated']);
});
