// ЗАКЛИНАНИЯ 2024 ГОДА, 2 КРУГ: важное отличие каждого сыграно на герое командами ядра. Записи сверяет с книгой tools/spells-2024.js,
// слова и «всё нажимается» — tests/rules/spells-2024.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { derive } from '../../engine/core/derive.js';
import { R14, caster, play, no, cast, hit, dmg, on, row, FIGHT, NEXT } from '../helpers/kit-24.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const land = (/** @type {string} */ spell, /** @type {any} */ more = {}) => ({ t: 'eff.add', spell, by: 'Маг', ...more });
/** Призванный на листе. @param {any} h @param {number} [i] */
const sum = (h, i = 0) => /** @type {any} */ (derive(h, R14)).sum[i];

test('Смена обличья: когти, клыки и копыта бьют заклинательной характеристикой без прибавок; в 2014 было +1', () => {
  const claws = (/** @type {string} */ way, /** @type {string} */ edition) => row(play(caster('wizard', 5, ['alter-self'], { edition }), [cast('alter-self', { way })]).hero, 'unarmed');
  const c = claws('weapons', '2024');
  assert.deepEqual([c.hit, c.dmg, c.t, c.nat, c.ab, c.abBy], [6, '1d6 + 3', 'slash', 'Когти', 'spell', 'int']);
  assert.deepEqual([claws('fangs', '2024').t, claws('hooves', '2024').t], ['pierce', 'blunt']);
  assert.deepEqual([claws('weapons', '2014').hit, claws('weapons', '2014').dmg], [6, '1d6 + 3'], 'Сила 14 и +1 волшебства');
  const h = play(caster('wizard', 5, ['alter-self']), [...FIGHT, cast('alter-self', { way: 'weapons' }), ...NEXT, hit('unarmed'), dmg('unarmed')], [10, 4]);
  assert.deepEqual(h.out.sum.by, { slash: 7 });
});

test('Облако кинжалов и Лунный луч: урон сразу, потом область; переносят действием со следующего хода', () => {
  const d = play(caster('wizard', 5, ['cloud-of-daggers']), [...FIGHT, cast('cloud-of-daggers')], [1, 2, 3, 4]);
  assert.equal(d.last().total, 10);
  no(d.hero, use('cloud-of-daggers-move'));
  assert.equal(play(d.hero, [...NEXT, use('cloud-of-daggers-move')]).hero.state.turn.used.action, 1);
  const m = play(caster('druid', 5, ['moonbeam']), [...FIGHT, cast('moonbeam', undefined, 3)], [1, 2, 3]);
  assert.deepEqual([m.last().total, m.out.cast.save], [6, 'con']);
  play(m.hero, [...NEXT, use('moonbeam-move')]);
});

test('Тёмное зрение 150 футов; Дубовая кора: бонусное действие, 17 и без концентрации', () => {
  assert.equal(play(caster('druid', 5, ['darkvision']), [cast('darkvision', { self: true })]).sheet.senses.darkvision, 150);
  const b = play(caster('druid', 5, ['barkskin']), [...FIGHT, cast('barkskin', { self: true })]);
  assert.deepEqual([b.sheet.ac, b.hero.state.turn.used.bonus, !!b.hero.state.conc], [17, 1, false]);
});

test('Улучшение характеристики: только преимущество, Телосложения нет, временных хитов нет', () => {
  const h = caster('cleric', 5, ['enhance-ability']);
  assert.deepEqual(no(h, cast('enhance-ability', { self: true })).need.from, ['str', 'dex', 'int', 'wis', 'cha']);
  const r = play(h, [cast('enhance-ability', { self: true, way: 'str' }), { t: 'roll.check', ab: 'str' }], [5, 12]);
  assert.deepEqual([r.last().nat, r.hero.state.hp.temp || 0], [12, 0]);
});

test('Увеличение: ещё к4 и безоружному удару', () => {
  const r = play(caster('wizard', 5, ['enlarge-reduce']), [...FIGHT, cast('enlarge-reduce', { self: true, way: 'enlarge' }), ...NEXT, hit('unarmed'), dmg('unarmed')], [10, 3]);
  assert.equal(r.out.sum.total, 6);
});

test('Горящий клинок: модификатор к урону и к6 за каждый круг; ударить можно сразу', () => {
  const r = play(caster('druid', 5, ['flame-blade']), [...FIGHT, cast('flame-blade', undefined, 3), use('flame-blade-hit', { hits: true })], [10, 1, 2, 3, 4]);
  assert.equal(r.last().total, 13);
});

test('Невидимость кончается от атаки, от урона и от заклинания', () => {
  const h = play(caster('wizard', 5, ['invisibility', 'magic-missile', 'web', 'detect-magic']), [cast('invisibility', { self: true })]).hero;
  assert.ok(on(h, 'invisibility'));
  assert.equal(on(play(h, [...FIGHT, cast('detect-magic')]).hero, 'invisibility'), undefined);
  assert.equal(on(play(h, [...FIGHT, hit('unarmed')], [10, 5]).hero, 'invisibility'), undefined);
});

test('Малое восстановление бонусным действием: снимает одно состояние', () => {
  const h = play(caster('cleric', 5, ['lesser-restoration']), [{ t: 'cond.on', id: 'poisoned' }, { t: 'cond.on', id: 'deafened' }]).hero;
  const r = play(h, [...FIGHT, cast('lesser-restoration', { self: true, what: 'poisoned' })]);
  assert.deepEqual([r.hero.state.cond.map((/** @type {any} */ c) => c.id), r.hero.state.turn.used.bonus], [['deafened'], 1]);
});

test('Магическое оружие: без концентрации, +2 с ячейкой 3 круга, новое наложение вместо прежнего', () => {
  const h = caster('wizard', 7, ['magic-weapon'], { items: [['quarterstaff', 'main'], ['dagger', 'off']] }), was = row(h, 'w0').hit;
  const one = play(h, [cast('magic-weapon', { uid: 'w0' }, 3)]);
  assert.deepEqual([row(one.hero, 'w0').hit - was, row(one.hero, 'w0').magic, !!one.hero.state.conc], [2, true, false]);
  const two = play(one.hero, [cast('magic-weapon', { uid: 'w1' }, 2)]).hero;
  assert.deepEqual([row(two, 'w0').hit - was, two.state.act.filter((/** @type {any} */ a) => a.id === 'magic-weapon').length], [0, 1]);
});

test('Отражения: после попадания к6 за каждого двойника; 3 и больше — двойник вместо вас; третий исчез — конец', () => {
  const h = play(caster('wizard', 5, ['mirror-image']), [cast('mirror-image')]).hero;
  const miss = play(h, [use('mirror-image-roll')], [1, 2, 2]);
  assert.deepEqual([miss.sheet.res['mirror-image-roll'].left, miss.out.say[0].v], [3, 'удар достался вам, двойники не помогли']);
  const one = play(miss.hero, [use('mirror-image-roll')], [1, 3, 1]);
  assert.deepEqual([one.sheet.res['mirror-image-roll'].left, one.out.say[0].v], [2, 'удар принял двойник, вы целы. Двойник исчез']);
  const two = play(one.hero, [use('mirror-image-roll')], [6, 1]);
  assert.equal(on(play(two.hero, [use('mirror-image-roll')], [5]).hero, 'mirror-image'), undefined, 'двойников не осталось');
});

test('Воображаемая сила 2к8 раз в ход; Увядание 3к6, кости хитов и один модификатор', () => {
  const p = play(caster('wizard', 5, ['phantasmal-force']), [...FIGHT, cast('phantasmal-force'), ...NEXT, use('phantasmal-force-hurt')], [7, 8]);
  assert.equal(p.last().total, 15);
  const h = caster('wizard', 5, ['wither-and-bloom']);
  h.state.hp.cur = 5;
  const w = play(h, [...FIGHT, cast('wither-and-bloom', undefined, 3), use('wither-and-bloom-heal', { n: 2 })], [1, 2, 3, 4, 2, 3]);
  assert.equal(w.hero.state.hp.cur, 13, '2 + 3 на костях и один модификатор 3');
});

test('Внушение: провал — очарован и на листе того, на кого наложили', () => {
  const r = play(caster('fighter', 5, []), [land('suggestion')]);
  assert.ok(r.sheet.cond.includes('charmed'));
});

test('Умиротворение на герое: испуг молчит, пока длится, и возвращается', () => {
  const h = play(caster('fighter', 5, []), [{ t: 'cond.on', id: 'frightened' }]).hero;
  const calm = play(h, [land('calm-emotions', { way: 'brave' })]);
  const has = (/** @type {any} */ x) => derive(x, R14).cond.includes('frightened');
  assert.deepEqual([has(h), has(calm.hero)], [true, false]);
});

test('Сияющая кара: имя новое, после попадания, концентрация, атаки по цели с преимуществом', () => {
  const r = play(caster('paladin', 5, ['branding-smite'], { items: [['longsword', 'main']] }), [...FIGHT, { t: 'foe.add', n: 'Тень' }, hit('w0', { foe: 'f1' }), dmg('w0', { foe: 'f1', add: [{ spell: 'branding-smite', slot: 2 }] })], [10, 5, 1, 2]);
  assert.deepEqual([r.out.sum.by, r.hero.state.conc.id], [{ slash: 7, rad: 3 }, 'branding-smite']);
  const n = play(r.hero, [...NEXT, hit('w0', { foe: 'f1' })], [4, 17]);
  assert.equal(n.last().nat, 17, 'два кубика, лучший');
});

test('Речь златоуста: −10 к Восприятию и к пассивному; держится концентрацией', () => {
  const h = caster('fighter', 5, []), was = play(h, []).sheet, r = play(h, [land('enthrall')]).sheet;
  assert.deepEqual([r.skills.perception.v - was.skills.perception.v, r.passive.perception - was.passive.perception], [-10, -10]);
  assert.equal(play(caster('bard', 5, ['enthrall']), [cast('enthrall')]).hero.state.conc.id, 'enthrall');
});

test('Луч слабости: спасбросок вместо атаки; на герое помеха на Силу и −к8 к урону', () => {
  const r = play(caster('wizard', 5, ['ray-of-enfeeblement']), [cast('ray-of-enfeeblement')]);
  assert.equal(r.out.cast.save, 'con');
  const w = play(caster('fighter', 5, [], { items: [['longsword', 'main']] }), [...FIGHT, land('ray-of-enfeeblement'), hit('w0'), dmg('w0')], [18, 11, 7, 3]);
  assert.equal(w.hero.log.find((/** @type {any} */ e) => e.kind === 'attack').nat, 11, 'помеха: худший из двух');
  assert.equal(w.out.sum.total, 7 + 2 - 3);
});

test('Молитва лечения: пять целей, 2к8 без модификатора; Кордон стрел 2к4', () => {
  const h = caster('cleric', 5, ['prayer-of-healing']);
  h.state.hp.cur = 5;
  assert.equal(play(h, [cast('prayer-of-healing', { self: true })], [3, 4]).hero.state.hp.cur, 12);
  const a = play(caster('ranger', 9, ['cordon-of-arrows']), [cast('cordon-of-arrows'), use('cordon-of-arrows-shot')], [2, 3]);
  assert.deepEqual([a.last().total, a.sheet.res['cordon-of-arrows-shot'].left], [5, 3]);
});

test('Божественное оружие: концентрация и к8 за каждый круг, у самого оружия тоже', () => {
  const at = (/** @type {string} */ edition) => play(caster('cleric', 7, ['spiritual-weapon'], { edition }), [...FIGHT, cast('spiritual-weapon', undefined, 3)], [10]).hero;
  assert.deepEqual([at('2024').state.conc?.id, sum(at('2024')).attacks[0].dmg[0].d], ['spiritual-weapon', '2d8 + 3']);
  assert.deepEqual([at('2014').state.conc?.id, sum(at('2014')).attacks[0].dmg[0].d], [undefined, '1d8 + 3']);
  assert.equal(play(at('2024'), [{ t: 'conc.drop' }]).hero.state.sum?.length ?? 0, 0, 'концентрация потеряна — оружие исчезло');
});

test('Поиск скакуна: действием, числа от ячейки, с 4 круга летает; умение раз до долгого отдыха', () => {
  const at = (/** @type {number} */ slot, /** @type {string} */ v) => sum(play(caster('paladin', 13, ['find-steed']), [...FIGHT, cast('find-steed', { creature: `otherworldly-steed-${v}` }, slot)]).hero);
  const a = at(2, 'celestial'), b = at(4, 'fiend');
  assert.deepEqual([a.ac, a.hp.max, a.speed, a.attacks[0].dmg], [12, 25, { walk: 60 }, [{ d: '1d8 + 2', t: 'rad' }]]);
  assert.deepEqual([b.ac, b.hp.max, b.speed, b.attacks[0].dmg, b.acts[0].left], [14, 45, { walk: 60, fly: 60 }, [{ d: '1d8 + 4', t: 'necro' }], 1]);
  const h = play(caster('paladin', 13, ['find-steed']), [cast('find-steed', { creature: 'otherworldly-steed-fey' }), cast('find-steed', { creature: 'otherworldly-steed-fiend' })]).hero;
  assert.deepEqual(h.state.sum.map((/** @type {any} */ x) => x.id), ['otherworldly-steed-fiend'], 'сразу двух не бывает');
});

test('Боевой фамильяр: облик решает числа, своя инициатива, половина круга к проверкам и спасброскам', () => {
  const h = play(caster('wizard', 9, ['battle-familiar']), [cast('battle-familiar', { creature: 'battle-familiar-brute', as: 'fiend', comp: 'gm' }, 4)]).hero, s = sum(h);
  assert.deepEqual([s.ac, s.hp.max, s.saves.dex, s.type, s.turn, s.attacks[0].dmg[0].d, s.multi.list[0].n], [17, 40, 5, 'fiend', 'own-init', '1d8 + 7', 2]);
  const r = play(h, [{ t: 'summon.save', uid: s.uid, ab: 'con', dc: 10 }, { t: 'summon.check', uid: s.uid, skill: 'stealth' }], [5, 6]);
  assert.deepEqual([r.last(1).total, r.last().total], [5 + 1 + 2, 6 + 3 + 2]);
});

test('Слуга-гомункул: час или ритуал, остаётся насовсем, круг ячейки к проверкам', () => {
  const s = sum(play(caster('artificer', 9, ['homunculus-servant']), [cast('homunculus-servant', { comp: 'gm' }, 3)]).hero);
  assert.deepEqual([s.ac, s.hp.max, s.saves.dex, s.attacks.map((/** @type {any} */ a) => a.dmg[0].d)], [13, 20, 5, ['1d6 + 3', '1d6 + 3']]);
});

test('Магическая бодрость: одна или две свои кости хитов, с ячейкой 3 круга три; модификатор один раз', () => {
  const h = caster('wizard', 7, ['arcane-vigor']);
  h.state.hp.cur = 5;
  const c = play(h, [...FIGHT, cast('arcane-vigor')]);
  assert.deepEqual(no(c.hero, use('arcane-vigor-heal')).need.from, [1, 2]);
  const r = play(c.hero, [use('arcane-vigor-heal', { n: 2 })], [3, 4]);
  assert.deepEqual([r.hero.state.hp.cur, r.hero.state.turn.used.bonus], [15, 1]);
  assert.deepEqual(no(play(h, [...FIGHT, cast('arcane-vigor', undefined, 3)]).hero, use('arcane-vigor-heal')).need.from, [1, 2, 3]);
});

test('Доспех смерти: преимущество на спасбросок от смерти и 2к4 в ответ; оникс тратится', () => {
  const h = caster('wizard', 5, ['death-armor']);
  assert.equal(no(h, cast('death-armor', { self: true })).need.field, 'comp');
  const r = play(h, [cast('death-armor', { self: true, comp: 'gm' }), use('death-armor-burn')], [2, 3]);
  assert.equal(r.last().total, 5);
  r.hero.state.hp.cur = 0;
  assert.equal(play(r.hero, [...FIGHT, { t: 'roll.death' }], [3, 15]).last().nat, 15);
});

test('Ускользание: преимущество против магии; Сбивающая мелодия: помеха на концентрацию; Шаткая опора: вдвое медленнее', () => {
  const e = play(caster('wizard', 5, ['elusion']), [cast('elusion'), { t: 'roll.save', ab: 'dex', yes: ['vs:magic'] }], [5, 12]);
  assert.equal(e.last().nat, 12);
  const d = play(caster('wizard', 5, ['detect-magic', 'web']), [cast('detect-magic'), land('disruptive-tune')]).hero;
  assert.deepEqual([d.state.conc, on(d, 'detect-magic')], [null, undefined], 'своя концентрация сбита сразу');
  assert.equal(play(d, [cast('web'), { t: 'hp.damage', n: 4, type: 'fire' }], [15, 4]).last().nat, 4, 'и держится с помехой');
  const h = caster('fighter', 5, []), was = play(h, []).sheet.speed.walk;
  assert.equal(play(h, [land('uncertain-footing')]).sheet.speed.walk, Math.floor(was / 2));
});
