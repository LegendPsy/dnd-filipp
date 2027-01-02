// Учебная тревога, участок «ядро»: умения, вещи и запасы. Каждая проверка поймана на нарочной поломке, которую прежние
// проверки пропускали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hero, D, go, no, last, on, TURN } from '../helpers/alarm-core.js';
import { itemHero } from '../helpers/item-hero.js';
import { mageHero, robes } from '../helpers/feat-heroes.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const used = (/** @type {any} */ h) => h.state.slots?.used || {};
const save = (/** @type {any} */ h, /** @type {number} */ dc, /** @type {number} */ nat) => go(h, [{ t: 'roll.save', ab: 'con', dc }], [nat]).hero;

// PHB, «Дикий облик»: сначала своё тело, потом другой зверь
test('в облике новый облик не принять: сначала снять прежний', () => {
  const h = go(hero('druid', 8, 'circle-of-the-moon'), [use('wild-shape', { creature: 'brown-bear' })]).hero;
  assert.equal(h.state.form.id, 'brown-bear');
  no(h, use('wild-shape', { creature: 'dire-wolf' }), 'form');
});

// TCE, «Звёздный облик»: один из трёх; GGR, «Симбиотическая сущность»: кончается, когда снова применён Дикий облик
test('Звёздный облик: Лучник встаёт вместо Чаши', () => {
  const h = go(hero('druid', 6, 'circle-of-stars'), [use('starry-form-chalice'), use('starry-form-archer')]).hero;
  assert.deepEqual(h.state.act.map((/** @type {any} */ a) => a.id), ['starry-form-archer']);
});
// TCE, «Путь зверя»: на одну Ярость одно природное оружие
test('Облик зверя: хвост встаёт вместо когтей', () => {
  const h = hero('barbarian', 5, 'beast');
  const act = (/** @type {string} */ id) => ({ id, src: 'act', left: '1 min' });
  h.state.act = [act('rage'), act('beast-claws')];
  const r = go(h, [use('beast-tail')]).hero;
  assert.deepEqual(r.state.act.map((/** @type {any} */ a) => a.id), ['rage', 'beast-tail']);
});
test('Симбиотическая сущность кончается с новым Диким обликом', () => {
  const h = go(hero('druid', 6, 'circle-of-spores'), [use('symbiotic-entity')]).hero;
  assert.ok(on(h, 'symbiotic-entity'));
  assert.equal(on(go(h, [use('wild-shape', { creature: 'wolf' })]).hero, 'symbiotic-entity'), false);
});

// TCE, «Путь восходящего дракона»: дыхание вместо одной атаки действия, а не вместо каждой
test('Дыхание дракона монаха: вместо одной атаки за действие', () => {
  const h = go(hero('monk', 5, 'way-of-the-ascendant-dragon'), [...TURN, use('breath-of-the-dragon', { type: 'fire' })]).hero;
  assert.equal(h.state.turn.used.atk, 1, 'вторая атака осталась');
  no(h, use('breath-of-the-dragon', { type: 'fire' }), 'once');
});

// PHB, «Мастер боевых искусств» и «Воинский адепт»: запасы костей разные, какую тратить, решает игрок
test('кость превосходства из двух запасов: лист спрашивает, какую', () => {
  const h = hero('fighter', 5, 'battle-master', { picks: { maneuvers: ['evasive-footwork', 'riposte', 'parry'] } });
  h.build.lv[3].picks = { ...h.build.lv[3].picks, asi: { feat: 'martial-adept' }, 'martial-adept-maneuvers': ['rally', 'trip-attack'] };
  const ask = no(h, use('man-evasive-footwork'), 'need');
  assert.deepEqual(ask.need.from, ['superiority-dice', 'martial-adept-die']);
  assert.equal(go(h, [use('man-evasive-footwork', { pool: 'martial-adept-die' })]).hero.state.res['martial-adept-die'], 1);
});

// SCC, «Адепт Чёрных одежд» и PHB, гл. 6: у героя двух классов кости хитов разные, уходит каждая названная
test('две разные кости хитов: уходят обе', () => {
  const h = mageHero(robes('nuitari', 'black'));
  h.build.lv.push({ cls: 'fighter', hp: 'avg', picks: {} });
  const r = go(h, [{ t: 'cast', spell: 'burning-hands', slot: 2 }]);
  const two = go(r.hero, [use('life-channel', { lvl: 2, hd: '1d10+1d6', rolls: r.out.cast.rolls })]).hero;
  assert.deepEqual(two.state.hd, { 6: 1, 10: 1 });
});

// TCE, «Силовой доспех»: 5 хитов вместо заряда; до нуля себя не довести
test('Силовой доспех: заряд за 5 хитов, с 5 хитами нельзя', () => {
  const h = itemHero('powered-armor', { used: 3 });
  const r = go(h, [use('powered-armor-k7')]).hero;
  assert.equal(r.state.hp.cur, h.state.hp.cur - 5);
  assert.equal(r.bag.items[0].ch, 2);
  h.state.hp.cur = 5;
  no(h, use('powered-armor-k7'), 'no-hp');
});

// DMG, «Жезл поглощения»: вмещает 50 кругов за всю жизнь, сверх места не берёт
test('Жезл поглощения: берёт, сколько влезет, и помнит, сколько поглотил всего', () => {
  const h = itemHero('rod-of-absorption', { cls: 'wizard', used: 50 });
  const b1 = go(h, [use('rod-of-absorption-b1', { n: 5 })]).hero.bag.items[0];
  assert.deepEqual([b1.ch, b1.sum], [45, 5]);
  h.bag.items[0].ch = 3;
  const full = go(h, [use('rod-of-absorption-b1', { n: 5 })]).hero.bag.items[0];
  assert.deepEqual([full.ch, full.sum], [undefined, 3]);
});
// Там же: ячейка из жезла не выше своих
test('Жезл поглощения: ячейка не выше своих ячеек', () => {
  const h = itemHero('rod-of-absorption', { cls: 'wizard', n: 5 });
  h.bag.items[0].ch = 30; h.state.slots = { used: { 3: 1 } };
  no(h, use('rod-of-absorption-k1', { n: 4 }), 'bad');
  assert.deepEqual(used(go(h, [use('rod-of-absorption-k1', { n: 3 })]).hero), {});
});

// DMG, «Жемчужина силы»: ячейка 4 круга и выше возвращается ячейкой 3 круга
test('Жемчужина силы: за 4 круг приходит ячейка 3 круга', () => {
  const h = itemHero('pearl-of-power', { cls: 'wizard', state: { slots: { used: { 4: 1 } } } });
  const r = go(h, [use('pearl-of-power-b1', { slot: 4 })]).hero;
  assert.deepEqual(used(r), { 4: 1 });
  assert.equal(r.state.slots.extra[3], 1);
  h.state.slots = { used: { 3: 2, 4: 1 } };
  assert.deepEqual(used(go(h, [use('pearl-of-power-b1', { slot: 4 })]).hero), { 3: 1, 4: 1 });
});

// TCE, «Кольцо восполнения заклинаний»: ячейка 3 круга или ниже
test('Кольцо восполнения: предлагает только ячейки до 3 круга', () => {
  const h = hero('artificer', 13, 'artillerist', { picks: { 'artificer-infusions': ['enhanced-defense', 'enhanced-weapon', 'mind-sharpener', 'homunculus-servant', 'spell-refueling-ring', 'repulsion-shield'] } });
  const r = go(h, [use('infuse-spell-refueling-ring', { uid: 'mine' })]).hero;
  r.state.slots = { used: { 2: 1, 4: 1 } };
  assert.deepEqual(no(r, use('spell-refueling'), 'need').need.from, [2]);
});

// FTD, «Пояс из драконьей кожи»: ци возвращается не больше потраченного
test('Пояс из драконьей кожи: выпало больше, чем потрачено, ци просто полна', () => {
  const h = itemHero('plus-1-dragonhide-belt', { cls: 'monk' });
  h.state.res = { ki: 2 };
  const r = go(h, [use('plus-1-dragonhide-belt-m1')], [8]).hero;
  assert.equal(D(r).res.ki.left, D(r).res.ki.max);
  assert.equal(r.state.res.ki, undefined);
});

// TCE, книги с заклинаниями: служат своей книгой, но только по своим кругам
test('чужая книга: записаны только заклинания по силам', () => {
  const h = itemHero('alchemical-compendium', { cls: 'wizard', n: 3 });
  assert.deepEqual(D(go(h, [use('alchemical-compendium-k1')]).hero).book.wizard, ['enlarge-reduce', 'feather-fall', 'magic-weapon'], 'круги 3, 4 и 6 волшебнику 3 уровня рано');
});

// PHB, «Магическое восстановление»: сумма кругов не больше половины уровня; TCE, гримуар: на 1 больше
test('Магическое восстановление: сумма кругов, потраченные ячейки и прибавка гримуара', () => {
  const h = hero('wizard', 3);
  h.state.slots = { used: { 1: 3, 2: 1 } }; h.state.rest = { k: 'short' };
  const rec = (/** @type {number[]} */ slots) => use('arcane-recovery', { slots });
  assert.deepEqual(used(go(h, [rec([1, 1])]).hero), { 1: 1, 2: 1 });
  no(h, rec([2, 1]), 'bad');
  const g = structuredClone(h);
  g.state.slots = { used: { 1: 1 } };
  no(g, rec([1, 1]), 'bad');
  h.bag.items = [{ uid: 'g', id: 'plus-1-arcane-grimoire', eq: 'main', att: true }];
  assert.deepEqual(used(go(h, [rec([2, 1])]).hero), { 1: 2 });
});

// TCE, «Обуздание божественной силы»: ячейка не выше половины бонуса мастерства
test('Обуздание божественной силы: 2 круг жрецу 3 уровня не вернуть', () => {
  const h = hero('cleric', 3, 'life-domain');
  h.state.slots = { used: { 1: 1, 2: 1 } };
  no(h, use('harness-divine-power', { slot: 2 }), 'bad');
  assert.deepEqual(used(go(h, [use('harness-divine-power', { slot: 1 })]).hero), { 2: 1 });
});

// PHB, «Мрачная жатва»: хиты 2 × круг, некромантией 3 × круг
test('Мрачная жатва: некромантия лечит втрое, остальное вдвое', () => {
  const h = hero('wizard', 9, 'school-of-necromancy');
  h.state.hp.cur = 5;
  const heal = (/** @type {string} */ spell, /** @type {number} */ lvl) => go(h, [use('grim-harvest', { spell, lvl })]).hero.state.hp.cur - 5;
  assert.equal(heal('fireball', 3), 6);
  assert.equal(heal('blight', 4), 12);
});

// PHB, «Подчинение удачи»: к4 прибавить или вычесть
test('Подчинение удачи: вычесть значит меньше', () => {
  const h = save(hero('sorcerer', 6, 'wild-magic'), 12, 10);
  const was = last(h).total;
  assert.equal(last(go(h, [use('bend-luck', { roll: last(h).id, sign: -1 })], [3]).hero, (e) => e.kind === 'save').total, was - 3);
  assert.equal(last(go(h, [use('bend-luck', { roll: last(h).id })], [3]).hero, (e) => e.kind === 'save').total, was + 3);
});

// XGE, «Любимчик богов»: к проваленному спасброску; концентрация тоже держится таким спасброском
test('Любимчик богов: к удачному спасброску нельзя, проваленную концентрацию спасает', () => {
  const h = hero('sorcerer', 6, 'divine-soul');
  const fine = save(h, 10, 15);
  no(fine, use('favored-by-the-gods', { roll: last(fine).id }), 'not-this');
  h.state.conc = { id: 'bless' }; h.state.act = [{ id: 'bless', src: 'spell', conc: true, left: '1 min' }];
  const r = go(h, [{ t: 'hp.damage', n: 4 }], [2]).hero, e = last(r, (x) => x.kind === 'conc');
  assert.equal(r.state.conc ?? null, null);
  const ok = go(r, [use('favored-by-the-gods', { roll: e.id })], [4, 4]).hero;
  assert.equal(ok.state.conc?.id, 'bless');
  assert.ok(on(ok, 'bless'));
});

// PHB, «Удача» плута: промах или проваленная проверка, а не спасбросок
test('Удача плута спасброску не помогает', () => {
  const h = save(hero('rogue', 20), 25, 5);
  no(h, use('stroke-of-luck', { roll: last(h).id }), 'not-this');
});

// WBtW, «Маска Шута»: только единицу считают двадцатью; DMG, «Заводные доспехи»: 10 вместо выпавшего меньшего
test('Маска Шута и Заводные доспехи: только к своему числу, крита из промаха не бывает', () => {
  const at = (/** @type {string} */ id, /** @type {number} */ nat) => save(itemHero(id), 25, nat);
  const seven = at('jesters-mask', 7), ace = at('jesters-mask', 1);
  no(seven, use('jesters-mask-k1', { roll: last(seven).id }), 'not-this');
  assert.equal(last(go(ace, [use('jesters-mask-k1', { roll: last(ace).id })]).hero).nat, 20);
  const big = at('clockwork-armor', 15), low = at('clockwork-armor', 4);
  no(big, use('clockwork-armor-k1', { roll: last(big).id }), 'not-this');
  assert.equal(last(go(low, [use('clockwork-armor-k1', { roll: last(low).id })]).hero).nat, 10);
  const hit = go(itemHero('clockwork-armor'), [{ t: 'attack', with: 'z1' }], [3]).hero;
  const e = last(go(hit, [use('clockwork-armor-k1', { roll: last(hit).id })]).hero, (x) => x.kind === 'attack');
  assert.equal(e.nat, 10);
  assert.ok(!e.crit);
});

// TCE, «Бастион закона»: костей в щите столько, сколько вложено единиц
test('Бастион закона: больше костей, чем в щите, не потратить', () => {
  const h = go(hero('sorcerer', 6, 'clockwork-soul'), [use('bastion-of-law', { n: 2, self: true })]).hero;
  const hurt = (/** @type {number} */ n) => ({ t: 'hp.damage', n: 20, dodge: true, by: 'bastion-of-law-ward', opts: { n } });
  no(h, hurt(3), 'bad');
  const r = go(h, [hurt(2)], [5, 6]).hero;
  assert.equal(h.state.hp.cur - r.state.hp.cur, 9);
});

// TCE, «Откровение во плоти»: несколько разных преображений одним действием
test('Откровение во плоти: одно и то же дважды не взять', () => {
  const h = hero('sorcerer', 14, 'aberrant-mind');
  no(h, use('revelation-fly', { also: ['revelation-fly'] }), 'combo');
  no(h, use('revelation-fly', { also: ['revelation-swim', 'revelation-swim'] }), 'combo');
  assert.equal(go(h, [use('revelation-fly', { also: ['revelation-swim'] })]).hero.state.res['sorcery-points'], 2);
});
