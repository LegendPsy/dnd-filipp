// ЗАКЛИНАНИЯ 2024 ГОДА, КРУГИ 6–9, В ИГРЕ. Числа посчитаны руками по английской «Книге игрока» 2024 года (страница — в
// записи в rules/2024/spells). Герой: заклинательная характеристика 16 (+3), остальные 14 (+2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caster, play, no, cast, hit, dmg, on, row, FIGHT, NEXT, R14 } from '../helpers/kit-24.js';
import { offers } from '../../engine/core/offers.js';

const hurt = (/** @type {number} */ n, /** @type {string} */ type, /** @type {any} */ more = {}) => ({ t: 'hp.damage', n, type, ...more });
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined, /** @type {any} */ more = {}) => ({ t: 'use', act, ...(opts ? { opts } : {}), ...more });

// ——— облики: хиты свои, хиты облика приходят временными ———

test('Изменение формы: хиты свои, сверху временные; кончились они — облик держится; новый облик их не добавляет', () => {
  const h = caster('wizard', 18, ['shapechange', 'fire-bolt']);
  const max = h.state.hp.cur;
  const a = play(h, [...FIGHT, cast('shapechange', { comp: 'gm', creature: 'giant-eagle' })]); // гигантский орёл, 26 хитов
  assert.equal(a.hero.state.form.hp, undefined);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp], [max, 26]);
  assert.deepEqual(a.sheet.form.hp, { max, cur: max, temp: 26, own: true });
  assert.equal(a.sheet.ac, 13); // класс доспеха орла
  // заклинания остались, речь тоже, умений класса нет
  assert.ok(a.sheet.spells.some((/** @type {any} */ s) => s.id === 'fire-bolt'));
  assert.deepEqual([a.sheet.body.cast, a.sheet.body.voice, a.sheet.body.self], ['yes', true, false]);
  // урон: сначала временные, потом свои; облик на месте
  const b = play(a.hero, [hurt(29, 'fire')], [20]);
  assert.deepEqual([b.hero.state.hp.cur, b.hero.state.hp.temp, b.hero.state.form.id], [max - 3, 0, 'giant-eagle']);
  // лечат свои хиты
  assert.equal(play(b.hero, [{ t: 'hp.heal', n: 2 }]).hero.state.hp.cur, max - 1);
  // другой облик действием: временных хитов больше не даёт
  const c = play(b.hero, [...NEXT, use('shapechange-again', { creature: 'giant-ape' })]);
  assert.deepEqual([c.hero.state.form.id, c.hero.state.hp.cur, c.hero.state.hp.temp], ['giant-ape', max - 3, 0]);
  // 0 своих хитов: герой без сознания, концентрация потеряна, облик ушёл
  const d = play(c.hero, [hurt(max - 3, 'fire')]);
  assert.deepEqual([d.hero.state.hp.cur, d.hero.state.form ?? null], [0, null]);
  // снять облик: остаток временных хитов пропадает
  const e = play(a.hero, [{ t: 'form.leave' }]);
  assert.deepEqual([e.hero.state.hp.cur, e.hero.state.hp.temp, e.hero.state.form], [max, 0, null]);
  // временные хиты от другого, которые больше: остаются и после облика
  assert.equal(play(a.hero, [{ t: 'hp.temp', n: 30 }, { t: 'form.leave' }]).hero.state.hp.temp, 30);
});

test('Животные облики: без концентрации, говорить можно, колдовать нельзя, снять бонусным действием', () => {
  const h = caster('druid', 15, ['animal-shapes', 'produce-flame']);
  const max = h.state.hp.cur;
  const a = play(h, [...FIGHT, cast('animal-shapes', { self: true, creature: 'giant-eagle' })]); // 26 хитов
  assert.equal(a.hero.state.conc ?? null, null);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp], [max, 26]);
  assert.equal(a.sheet.body.voice, true);
  assert.equal(no(a.hero, cast('produce-flame')).code, 'form');
  const b = play(a.hero, [{ t: 'form.leave' }]);
  assert.equal(b.hero.state.turn.used.bonus, 1);
  assert.deepEqual([b.hero.state.form, b.hero.state.hp.temp], [null, 0]);
  assert.ok(on(b.hero, 'animal-shapes'), 'заклинание идёт: остальные ещё звери');
  // через сутки кончается само
  assert.equal(play(a.hero, [{ t: 'fight.end' }, { t: 'time.pass', min: 24 * 60 }]).hero.state.form ?? null, null);
});

test('Истинный полиморф: тело и ум чужие, хиты свои; другому герою облик приходит так же', () => {
  const h = caster('wizard', 17, ['true-polymorph']);
  const max = h.state.hp.cur;
  const a = play(h, [cast('true-polymorph', { self: true, creature: 'giant-ape' })]);
  assert.deepEqual([a.hero.state.hp.cur, a.hero.state.hp.temp, a.sheet.body.cast], [max, 157, 'no']);
  const b = play(h, [{ t: 'eff.add', spell: 'true-polymorph', creature: 'giant-ape', by: 'Маг' }]);
  assert.deepEqual([b.hero.state.hp.cur, b.hero.state.hp.temp, b.hero.state.form.by], [max, 157, 'Маг']);
  // упал от урона в чужом облике: без сознания, облик остался
  const c = play(b.hero, [hurt(157 + max, 'fire')]);
  assert.deepEqual([c.hero.state.hp.cur, c.hero.state.form.id], [0, 'giant-ape']);
  assert.ok(c.sheet.cond.includes('unconscious'));
  // за столом 2014 облик прежний: свои хиты существа
  const old = play({ ...h, edition: '2014' }, [cast('true-polymorph', { self: true, creature: 'giant-ape' })]);
  assert.equal(old.hero.state.form.hp.cur, 157);
});

// ——— 6 круг ———

/** Что выпало в последнем броске урона и сколько вышло. @param {any} r */
const rolled = (r) => [r.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').at(-1).dice.length, r.out.sum.total];
const ones = (/** @type {number} */ n) => Array(n).fill(1);

test('6 круг: урон и старшая ячейка', () => {
  // спасбросок целей: урон бросается вместе с накладыванием. Круг смерти: 8к8, за круг выше шестого ещё 2к8
  const death = caster('wizard', 13, ['circle-of-death']);
  assert.equal(play(death, [cast('circle-of-death', { comp: 'gm' })], ones(8)).last().total, 8);
  assert.equal(play(death, [cast('circle-of-death', { comp: 'gm' }, 7)], ones(10)).last().total, 10);
  // Стена клинков: урон силовым полем; потом в каждый ход тем, кто внутри
  const wall = play(caster('cleric', 11, ['blade-barrier']), [...FIGHT, cast('blade-barrier')], ones(6));
  assert.deepEqual([wall.last().total, wall.last().tags, wall.hero.state.conc.id], [6, ['force'], 'blade-barrier']);
  assert.equal(play(wall.hero, [dmg('blade-barrier')], ones(6)).out.sum.total, 6);
});

test('Призыв феи: существа нет, дух бьёт сразу и потом каждый ход бонусным действием', () => {
  const h = caster('druid', 13, ['conjure-fey']);
  const a = play(h, [...FIGHT, cast('conjure-fey'), dmg('conjure-fey')], [10, 1, 2, 3]);
  assert.equal(a.out.sum.total, 6 + 3); // 3к12 + 3
  assert.deepEqual([a.hero.state.summons || [], a.hero.state.conc.id], [[], 'conjure-fey']);
  const again = (/** @type {string} */ mode) => use('conjure-fey-again', undefined, { mode });
  const b = play(a.hero, [...NEXT, again('hit'), again('dmg')], [10, 1, 2, 3]);
  assert.equal(b.last().total, 9);
  assert.equal(b.hero.state.turn.used.bonus, 1);
  // ячейка 7 круга: 4к12
  assert.deepEqual(rolled(play(h, [...FIGHT, cast('conjure-fey', undefined, 7), dmg('conjure-fey', { slot: 7 })], [10, ...ones(4)])), [4, 7]);
  // промах духа заклинание не кончает
  assert.ok(on(play(h, [...FIGHT, cast('conjure-fey'), { t: 'attack', with: 'conjure-fey', mode: 'miss' }], [2]).hero, 'conjure-fey'));
});

test('Исцеление снимает отравление, Пир героев не даёт отравить и испугать', () => {
  const h = caster('cleric', 11, ['heal', 'heroes-feast']);
  const max = h.state.hp.cur;
  const low = play(h, [{ t: 'cond.on', id: 'poisoned' }, { t: 'cond.on', id: 'blinded' }, hurt(60, 'cold')]);
  const a = play(low.hero, [cast('heal', { self: true })]);
  assert.deepEqual([a.hero.state.hp.cur, a.sheet.cond], [max, []]);
  const b = play(h, [cast('heroes-feast', { self: true, comp: 'gm' })], [7, 5]);
  assert.equal(b.sheet.hp.max, max + 12);
  assert.ok(['poisoned', 'frightened'].every((x) => b.sheet.defense.cimm.includes(x)));
  assert.ok(b.sheet.defense.res.includes('poi'));
});

test('Путешествие с ветром: облаком летят на 300 футов, не бьют и не колдуют', () => {
  const h = caster('druid', 11, ['wind-walk', 'produce-flame']);
  const a = play(h, [cast('wind-walk', { self: true }), use('wind-walk-cloud')]);
  assert.equal(a.sheet.speed.fly, 300);
  assert.ok(['blunt', 'pierce', 'slash'].every((x) => a.sheet.defense.res.includes(x)));
  assert.ok(a.sheet.defense.cimm.includes('prone'));
  no(a.hero, cast('produce-flame'));
  no(a.hero, hit('unarmed'));
});

test('Бурлящий котёл: зелий столько, каков модификатор, все одного вида, после последнего котёл исчез', () => {
  const h = caster('wizard', 11, ['bubbling-cauldron']);
  const a = play(h, [cast('bubbling-cauldron', { comp: 'gm' })]);
  const take = (/** @type {any} */ opts = undefined) => use('bubbling-cauldron-take', opts);
  assert.equal(no(a.hero, take()).need.field, 'give');
  const b = play(a.hero, [take({ give: 'potion-of-healing' }), take()]); // второй раз не спрашивает
  const potion = (/** @type {any} */ r) => r.hero.bag.items.filter((/** @type {any} */ x) => x.id === 'potion-of-healing').length;
  assert.equal(potion(b), 2);
  assert.ok(on(b.hero, 'bubbling-cauldron'));
  const c = play(b.hero, [take({ give: 'potion-of-growth' })]); // котёл один: в нём всё то же
  assert.equal(potion(c), 3);
  assert.equal(on(c.hero, 'bubbling-cauldron'), undefined);
});

test('Сияющие сферы: метнуть бонусным действием или погасить стихийный урон до своего следующего хода', () => {
  const h = caster('druid', 13, ['effulgent-spheres']);
  const a = play(h, [...FIGHT, cast('effulgent-spheres', { comp: 'gm' })]);
  const left = (/** @type {any} */ r) => r.sheet.res['effulgent-spheres-bolt']?.left;
  assert.equal(left(a), 6);
  assert.equal(left(play(h, [cast('effulgent-spheres', { comp: 'gm' }, 7)])), 7);
  const b = play(a.hero, [...NEXT, use('effulgent-spheres-bolt', { type: 'cold' }, { mode: 'hit' }), use('effulgent-spheres-bolt', { type: 'cold' }, { mode: 'dmg' })], [10, 1, 2, 3]);
  assert.deepEqual([b.last().total, left(b)], [6, 5]);
  // реакцией: к этому удару и до начала своего хода
  const save = { dodge: true, by: 'effulgent-spheres-absorb' };
  const c = play(b.hero, [{ t: 'turn.end' }, hurt(20, 'fire', save)], []);
  assert.deepEqual([c.out.taken, left(c), c.hero.state.turn.used.reaction], [10, 4, 1]);
  assert.equal(play(c.hero, [hurt(20, 'fire')]).out.taken, 10);
  assert.equal(play(c.hero, [hurt(20, 'cold')]).out.taken, 20);
  assert.equal(play(c.hero, [{ t: 'turn.start' }, hurt(20, 'fire')]).out.taken, 20);
  // яд сфера не гасит
  no(play(b.hero, [{ t: 'turn.end' }]).hero, hurt(20, 'poi', save));
});

test('Призыв духа динозавра: числа от круга ячейки', () => {
  const h = caster('druid', 15, ['summon-dinosaur']);
  const call = (/** @type {string} */ v, /** @type {number} */ slot) => play(h, [...FIGHT, cast('summon-dinosaur', { comp: 'gm', creature: `dinosaur-spirit-${v}` }, slot)]);
  const of = (/** @type {any} */ r) => { const x = r.sheet.sum[0]; return [x.ac, x.hp.max, x.saves.str, x.saves.con, x.multi.list[0].n, x.attacks[0].hit, x.attacks[0].dmg[0].d]; };
  // мудрость 16, мастерство 5: атака +8. 6 круг: КД 11+6 и ещё 2 панцирь, 60 хитов, три удара по 1к10+5+6
  assert.deepEqual(of(call('ankylosaur', 6)), [19, 60, 8, 5, 3, 8, '1d10 + 11']);
  assert.deepEqual(of(call('tyrannosaur', 7)), [18, 70, 8, 5, 3, 8, '2d10 + 12']);
  assert.deepEqual(of(call('triceratops', 8)), [19, 80, 9, 6, 4, 8, '1d10 + 13']);
});

// ——— 7 круг ———

const STRAIGHT = { t: 'roll.save', ab: 'dex' };

test('Слово силы: боль: урон любой цели, очарование только при 100 хитах и меньше', () => {
  const h = caster('wizard', 13, ['power-word-pain']);
  const a = play(h, [...FIGHT, cast('power-word-pain', { way: 'low' })], ones(6));
  assert.deepEqual([a.last().total, a.last().tags], [6, ['force']]);
  assert.ok(on(a.hero, 'power-word-pain'));
  assert.equal(a.hero.state.conc ?? null, null, 'концентрации нет');
  const b = play(h, [...FIGHT, cast('power-word-pain', { way: 'high' })], ones(6));
  assert.equal(on(b.hero, 'power-word-pain'), undefined);
  // наложили на героя: скорость и помехи, кроме Телосложения
  const c = play(h, [{ t: 'eff.add', spell: 'power-word-pain', way: 'low', by: 'Маг' }]);
  assert.ok(c.sheet.speed.walk <= 10 && c.sheet.cond.includes('charmed'));
  assert.equal(play(c.hero, [STRAIGHT], [15, 4]).last().total, 6);
  assert.equal(play(c.hero, [{ t: 'roll.save', ab: 'con' }], [15]).last().total, 18); // Телосложение 16, помехи нет
});

test('Слово силы: укрепление: 120 временных хитов на всех, себе сколько решили', () => {
  const h = caster('cleric', 13, ['power-word-fortify']);
  const q = no(h, cast('power-word-fortify', { self: true }));
  assert.deepEqual([q.need.field, q.need.from.at(-1)], ['mine', 120]);
  const a = play(h, [cast('power-word-fortify', { self: true, mine: 50 })]);
  assert.deepEqual([a.hero.state.hp.temp, a.out.share.left], [50, 70]);
  assert.equal(play(h, [cast('power-word-fortify', { self: false })]).hero.state.hp.temp, 0);
});

test('Призыв небожителя: столб света лечит 4к12 + 3 или жжёт 6к12, старшая ячейка добавляет по кости', () => {
  const h = play(caster('cleric', 15, ['conjure-celestial']), [hurt(40, 'cold')]).hero;
  const light = use('conjure-celestial-heal', { self: true });
  const a = play(h, [...FIGHT, cast('conjure-celestial'), light], ones(4));
  assert.equal(a.hero.state.hp.cur, h.state.hp.cur + 7);
  assert.equal(play(a.hero, [{ t: 'zone.hit', id: 'conjure-celestial', save: 'fail' }], ones(6)).out.zone.total, 6);
  const b = play(h, [...FIGHT, cast('conjure-celestial', undefined, 8), light], ones(5));
  assert.equal(b.hero.state.hp.cur, h.state.hp.cur + 8);
  assert.equal(play(b.hero, [{ t: 'zone.hit', id: 'conjure-celestial', save: 'fail' }], ones(7)).out.zone.total, 7);
});

test('Волшебный меч: 4к12 + модификатор сразу и потом бонусным действием, летит на 30 футов', () => {
  const a = play(caster('wizard', 13, ['mordenkainens-sword']), [...FIGHT, cast('mordenkainens-sword', { comp: 'gm' }), dmg('mordenkainens-sword')], [10, 1, 1, 1, 1]);
  assert.equal(a.out.sum.total, 7);
  const s = a.sheet.sum[0];
  assert.deepEqual([s.speed.fly, s.attacks[0].dmg[0].d, s.attacks[0].hit], [30, '4d12 + 3', 8]);
});

test('Аура уклонения: преимущество на спасброски Ловкости, пока герой в силах', () => {
  const a = play(caster('sorcerer', 13, ['aura-of-evasion']), [...FIGHT, cast('aura-of-evasion'), STRAIGHT], [4, 15]);
  assert.equal(a.last().total, 17);
  assert.ok(a.sheet.acts.some((/** @type {any} */ x) => x.id === 'aura-of-evasion-half'));
  // и тому, кого накрыл чужой аурой
  const b = play(caster('wizard', 5, []), [{ t: 'eff.add', spell: 'aura-of-evasion', by: 'Маг' }, STRAIGHT], [4, 15]);
  assert.equal(b.last().total, 17);
});

test('Переплести судьбу: под своим провалом, переброс с преимуществом, удалось — 6к10 временных хитов', () => {
  const h = caster('wizard', 13, ['reweave-fate']);
  const a = play(h, [...FIGHT, { t: 'turn.end' }, { ...STRAIGHT, dc: 15 }], [3]);
  const roll = a.last().id;
  const list = (/** @type {any} */ r, /** @type {string} */ t) => offers(r.hero, { t, roll }, R14).list.find((/** @type {any} */ x) => x.id === 'reweave-fate');
  const o = list(a, 'fail-save');
  assert.deepEqual([o?.can, o?.cmd], [true, { t: 'reroll', roll, via: 'reweave-fate', cast: { slot: 7 } }]);
  const b = play(a.hero, [o.cmd], [5, 18]);
  const left = (/** @type {any} */ r) => r.sheet.slots.find((/** @type {any} */ x) => x.lvl === 7).left;
  assert.deepEqual([b.hero.log.find((/** @type {any} */ x) => x.id === roll).total, b.hero.state.turn.used.reaction, left(b)], [20, 1, left(a) - 1]);
  const c = play(b.hero, [use('reweave-fate-thp', { self: true })], ones(6));
  assert.equal(c.hero.state.hp.temp, 6);
  assert.equal(on(c.hero, 'reweave-fate'), undefined);
  // реакция потрачена: второй раз не предлагает; у броска без провала его нет вовсе
  assert.ok(!list(b, 'fail-save')?.can);
  // чужой провал: накладывают просто так, свои броски не тронуты
  const d = play(a.hero, [cast('reweave-fate')]);
  assert.equal(d.last().total, a.last().total);
  // ячейки 7 круга нет: бросок цел
  const poor = structuredClone(a.hero);
  poor.state.slots = { used: { 7: 1 } };
  assert.ok(no(poor, o.cmd));
});

test('Приковать взгляд: действием другого, рядом 4к8, за круг ещё к8', () => {
  const h = caster('bard', 15, ['transfix']);
  const a = play(h, [...FIGHT, cast('transfix'), use('transfix-near')], ones(4));
  assert.equal(a.last().total, 4);
  assert.equal(play(h, [...FIGHT, cast('transfix', undefined, 8), use('transfix-near')], ones(5)).last().total, 5);
  play(a.hero, [...NEXT, use('transfix-more')]);
});

test('Целебная магия: заклинание ячейкой 3 круга — три кости хитов и модификатор', () => {
  const h = play(caster('wizard', 13, ['healing-dweomer', 'fireball', 'fire-bolt']), [hurt(40, 'cold')]).hero;
  const a = play(h, [cast('healing-dweomer', { self: true }), cast('fireball')], ones(8));
  const o = offers(a.hero, { t: 'cast', spell: 'fireball', slot: 3 }, R14).list.find((/** @type {any} */ x) => x.id === 'healing-dweomer-heal');
  assert.equal(o?.cmd.opts.lvl, 3);
  const b = play(a.hero, [o.cmd], [2, 3, 4]);
  assert.equal(b.hero.state.hp.cur, h.state.hp.cur + 9 + 3);
  assert.equal(b.sheet.hd[6].used, 3);
  // заговор и заклинание без ячейки его не будят
  for (const ev of [{ t: 'cast', spell: 'fire-bolt' }, { t: 'cast', spell: 'fireball' }]) assert.ok(!offers(a.hero, ev, R14).list.some((/** @type {any} */ x) => x.id === 'healing-dweomer-heal'));
  // чужая: модификатор спрашивают один раз
  const c = play(h, [{ t: 'eff.add', spell: 'healing-dweomer', way: 'plus-5', by: 'Чародей' }]);
  const o5 = offers(c.hero, { t: 'cast', spell: 'fireball', slot: 3 }, R14).list.filter((/** @type {any} */ x) => x.id.startsWith('healing-dweomer'));
  assert.equal(o5.length, 1);
  assert.equal(play(c.hero, [o5[0].cmd], [1, 1, 1]).hero.state.hp.cur, h.state.hp.cur + 3 + 5);
});

test('Символ: шесть знаков, у смерти 10к10; Радужные брызги 12к6; Расколотое внимание 12к10', () => {
  const h = caster('wizard', 13, ['symbol', 'prismatic-spray', 'fractured-awareness']);
  const a = play(h, [cast('symbol', { comp: 'gm', way: 'death' })]);
  assert.equal(play(a.hero, [use('symbol-death')], ones(10)).last().total, 10);
  assert.ok(!a.sheet.acts.some((/** @type {any} */ x) => /hopeless|insanity/.test(x.id)));
  const b = play(h, [...FIGHT, cast('prismatic-spray')]);
  assert.equal(play(b.hero, [use('prismatic-spray-burn', { type: 'cold' })], ones(12)).last().total, 12);
  assert.equal(play(h, [cast('fractured-awareness')], ones(12)).last().total, 12);
});
