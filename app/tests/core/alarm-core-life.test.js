// Учебная тревога, участок «ядро»: жизнь. Каждая проверка поймана на нарочной поломке, которую прежние проверки
// пропускали: смотрят, что записалось в герое, а не только что команда прошла.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hero, D, go, last, on, sick, TURN } from '../helpers/alarm-core.js';
import { itemHero } from '../helpers/item-hero.js';
import { featHero, one } from '../helpers/feat-heroes.js';
import { wardHero } from '../helpers/feature-heroes.js';

const wizard = () => { const h = hero('wizard', 9, 'bladesinging'); h.state.conc = { id: 'bless' }; h.state.act = [{ id: 'bless', src: 'spell', conc: true, left: '1 min' }]; return h; };

// «Песнь клинка» (TCE): прибавка к спасброскам концентрации идёт и в теле зверя, где Телосложение чужое
test('концентрация в облике: Телосложение зверя и своя прибавка к концентрации', () => {
  const h = wizard();
  h.build.lv.push({ cls: 'druid', hp: 'avg', picks: {} }, { cls: 'druid', hp: 'avg', sub: 'circle-of-the-moon', picks: {} });
  h.state.act.push({ id: 'bladesong', src: 'act', left: '1 min' });
  h.state.form = { id: 'brown-bear', via: 'wild-shape', hp: { cur: 34, temp: 0 } };
  const r = go(h, [{ t: 'hp.damage', n: 4 }], [7]);
  assert.equal(last(r.hero, (e) => e.kind === 'conc').mod, 3 + 2, 'медведь +3, свой Интеллект +2');
  assert.equal(r.hero.state.conc.id, 'bless');
});

// PHB, «Преимущество и помеха»: слово мастера после броска меняет и последствие
test('спасбросок концентрации стал провалом после слова мастера: концентрация ушла', () => {
  const r = go(wizard(), [{ t: 'hp.damage', n: 4 }], [15]);
  assert.equal(r.hero.state.conc.id, 'bless');
  const f = go(r.hero, [{ t: 'roll.adv', roll: last(r.hero, (e) => e.kind === 'conc').id, adv: -1 }], [2]).hero;
  assert.equal(last(f, (e) => e.kind === 'conc').ok, false);
  assert.equal(f.state.conc ?? null, null);
  assert.equal(on(f, 'bless'), false);
});

// PHB, гл. 9 «Спасброски от смерти»: считается один бросок, а не два
test('спасбросок от смерти пересчитан: прежний провал не остаётся в счёте', () => {
  const h = hero('fighter', 5);
  h.state.hp.cur = 0; h.state.death = { ok: 1, fail: 1 }; h.state.cond = [{ id: 'unconscious', src: 'zero' }, { id: 'prone' }];
  const bad = go(h, [{ t: 'roll.death' }], [4]).hero;
  assert.deepEqual(bad.state.death, { ok: 1, fail: 2 });
  const good = go(bad, [{ t: 'roll.adv', roll: last(bad, (e) => e.kind === 'death').id, adv: 1 }], [15]).hero;
  assert.deepEqual(good.state.death, { ok: 2, fail: 1 });
});

// PHB, гл. 9 «Падение до 0 хитов»: счёт спасбросков начинается заново
test('упал до 0: счёт спасбросков от смерти с нуля', () => {
  const h = hero('fighter', 5);
  h.state.hp.cur = 5; h.state.death = { ok: 1, fail: 2 };
  assert.deepEqual(go(h, [{ t: 'hp.damage', n: 6, crit: false }]).hero.state.death, { ok: 0, fail: 0 });
});

// PHB, «Потеря сознания»: герой роняет всё, что держит в руках, и двуручное
test('без сознания: двуручное оружие выпало из рук', () => {
  const h = hero('fighter', 5, null, { items: [['greatsword', 'both']] });
  const r = go(h, [{ t: 'cond.on', id: 'unconscious' }]);
  assert.equal(r.hero.bag.items[0].eq, undefined);
  assert.deepEqual(r.out.dropped, ['w0']);
});

// PHB, «Усыпление»: спит, пока не получит урон
test('чужое Усыпление: урон будит', () => {
  const h = go(hero('fighter', 5), [{ t: 'eff.add', spell: 'sleep', by: 'Гоблин' }]).hero;
  assert.ok(sick(h, 'unconscious'));
  const r = go(h, [{ t: 'hp.damage', n: 3 }]);
  assert.equal(sick(r.hero, 'unconscious'), false);
  assert.ok(r.out.woke?.length);
});

// PHB, «Мгновенная смерть» и полуорк: «Непоколебимая стойкость» действует, только если герой не убит сразу
test('смертельный урон сразу: Непоколебимая стойкость не спасает', () => {
  const h = hero('fighter', 5);
  h.build.race = 'half-orc'; delete h.build.sub; h.state.hp.cur = D(h).hp.max;
  const max = D(h).hp.max;
  const kept = go(h, [{ t: 'hp.damage', n: max + 1, crit: false }]).hero;
  assert.equal(kept.state.hp.cur, 1, 'обычное падение: остался 1 хит');
  const dead = go(h, [{ t: 'hp.damage', n: max * 2, crit: false }]).hero;
  assert.equal(dead.state.death.dead, true);
});

// PHB, «Временные хиты»: урон сначала снимает их, в облике тоже
test('облик: урон сначала снимает временные хиты облика', () => {
  const h = hero('druid', 6, 'circle-of-the-moon');
  h.state.form = { id: 'brown-bear', via: 'wild-shape', hp: { cur: 34, temp: 5 }, left: '3 h' };
  const f = go(h, [{ t: 'hp.damage', n: 7 }]).hero.state.form;
  assert.deepEqual(f.hp, { cur: 32, temp: 0 });
});

// PHB, «Превращение»: облик кончился на 0 хитов, заклинание кончается вместе с ним
test('облик Превращения сбит ровно до 0: концентрация кончилась', () => {
  const h = wizard();
  h.state.conc = { id: 'polymorph' }; h.state.act = [];
  h.state.form = { id: 'brown-bear', via: 'polymorph', hp: { cur: 6, temp: 0 } };
  const s = go(h, [{ t: 'hp.damage', n: 6 }], [20]).hero.state;
  assert.equal(s.form ?? null, null);
  assert.equal(s.conc ?? null, null);
  assert.equal(s.hp.cur, h.state.hp.cur, 'лишнего урона не было');
});

// XGE, «Сила могилы»: Сл 5 + полученный урон, весь, с тем, что приняли временные хиты
test('Сила могилы: в сложность идёт весь полученный урон', () => {
  const h = hero('sorcerer', 5, 'shadow-magic');
  h.state.hp = { cur: 4, temp: 6 };
  const r = go(h, [{ t: 'hp.damage', n: 12, crit: false, type: 'slash' }], [20]).hero;
  assert.equal(last(r, (e) => e.kind === 'save').dc, 17);
  assert.equal(r.state.hp.cur, 1);
});

// PHB, «Состояния»: чужой сон не отменяет беспамятства от 0 хитов
test('лежит на 0 хитов и усыплён: сон прошёл, беспамятство осталось', () => {
  const z = hero('fighter', 5); z.state.hp.cur = 3;
  const down = go(z, [{ t: 'hp.damage', n: 3, crit: false }, { t: 'cond.on', id: 'unconscious', by: 'Гоблин' }]).hero;
  assert.deepEqual(down.state.cond.filter((/** @type {any} */ x) => x.id === 'unconscious').map((/** @type {any} */ x) => x.src), ['zero', undefined]);
});

// PHB, «Увёртливость» (плут 7) и «Недееспособный»: TCE и уточнения книги, недееспособный не увёртывается
test('Увёртливость: в силах урона нет, недееспособному половина', () => {
  const h = hero('rogue', 7), max = h.state.hp.cur;
  assert.equal(go(h, [{ t: 'hp.damage', n: 10, dex: 'ok' }]).hero.state.hp.cur, max);
  assert.equal(go(h, [{ t: 'cond.on', id: 'incapacitated' }, { t: 'hp.damage', n: 10, dex: 'ok' }]).hero.state.hp.cur, max - 5);
});

// PHB, «Мастер щитов»: спасся, и реакцией урона нет совсем
test('Мастер щитов: урона нет, реакция потрачена, второй раз уже половина', () => {
  const h = featHero(one('shield-master'));
  const a = go(h, [...TURN, { t: 'turn.end' }, { t: 'hp.damage', n: 10, dex: 'ok' }]).hero;
  assert.equal(a.state.hp.cur, 82);
  assert.equal(a.state.turn.used.reaction, 1);
  assert.equal(go(a, [{ t: 'hp.damage', n: 10, dex: 'ok' }]).hero.state.hp.cur, 77);
});

// PHB, «Атлетичный»: встать стоит 5 футов
test('Атлетичный встаёт за 5 футов, остальные за половину скорости', () => {
  const up = (/** @type {any} */ h) => go(h, [{ t: 'cond.on', id: 'prone' }, { t: 'stand' }]).out.move;
  assert.equal(up(featHero(one('athlete', { asi: { feat: 'athlete', ab: { str: 1 } } }))), 5);
  assert.equal(up(featHero([])), 15);
});

// XGE, «Ярость превыше смерти» (Фанатик 14): от проваленных спасбросков умирают, только когда Ярость кончится
test('Ярость превыше смерти: третий провал в Ярости ещё не смерть', () => {
  const h = hero('barbarian', 14, 'zealot');
  h.state.act = [{ id: 'rage', src: 'act', left: '1 min' }];
  h.state.hp.cur = 0; h.state.death = { ok: 0, fail: 2 };
  const r = go(h, [{ t: 'roll.death' }], [5]).hero;
  assert.equal(r.state.death.fail, 3);
  assert.equal(r.state.death.dead, undefined);
  assert.ok(go(r, [{ t: 'act.end', id: 'rage' }]).hero.state.death.dead, 'Ярость кончилась, и герой умер');
});

// XGE, «Аура стража» (Клятва искупления 7): принятый за другого урон нельзя уменьшить или предотвратить
test('урон, принятый за союзника: Магическая защита и Мастер тяжёлых доспехов его не уменьшают', () => {
  const h = hero('paladin', 7, 'oath-of-redemption', { items: [['plate-armor', 'armor']], score: { str: 16 } });
  h.build.lv[3].picks.asi = { feat: 'heavy-armor-master', ab: { str: 1 } };
  h.build.lv.push({ cls: 'wizard', hp: 'avg', picks: {} }, { cls: 'wizard', hp: 'avg', sub: 'school-of-abjuration', picks: {} });
  h.state.hp.cur = 50; h.state.res = { 'arcane-ward': 1 };
  assert.ok(D(h).res['ward-hp'].left > 0, 'защита стоит');
  const r = go(h, [...TURN, { t: 'use', act: 'aura-of-the-guardian', opts: { n: 9, type: 'slash' } }]);
  assert.equal(r.hero.state.hp.cur, 41);
  assert.equal(r.out.less, undefined);
});

// SKT и DMG: сопротивление только дальнобойной атаке оружием и только драконьему дыханию
test('щит от дальнобойных атак: половина только от них', () => {
  const h = itemHero('stein-rune-shield'), hit = (/** @type {boolean} */ ranged) => 52 - go(h, [{ t: 'hp.damage', n: 20, type: 'pierce', ranged }]).hero.state.hp.cur;
  assert.equal(hit(true), 10);
  assert.equal(hit(false), 20);
});
test('Коготь с руной Вирм: половина только от дыхания дракона', () => {
  const h = itemHero('claw-of-the-wyrm-rune'), hit = (/** @type {boolean} */ breath) => 52 - go(h, [{ t: 'hp.damage', n: 20, type: 'fire', breath }]).hero.state.hp.cur;
  assert.equal(hit(true), 10);
  assert.equal(hit(false), 20);
});

// PHB, гл. 10 «Накладывание более высокой ячейкой»: круг чужого заклинания помнится
test('чужое заклинание высокой ячейкой: круг записан, своим кругом лишнего нет', () => {
  const put = (/** @type {number} */ slot) => go(hero('fighter', 5), [{ t: 'eff.add', spell: 'aid', by: 'Жрица', slot }]).hero.state.act.find((/** @type {any} */ a) => a.spell === 'aid').slot;
  assert.equal(put(4), 4);
  assert.equal(put(2), undefined);
});

// Два своих эффекта словами живут порознь: сняли один, другой остался
test('два эффекта своими словами: у каждого своё имя', () => {
  const h = go(hero('fighter', 5), [{ t: 'eff.add', n: 'Благодать храма' }, { t: 'eff.add', n: 'Песня барда' }]).hero;
  const ids = h.state.act.map((/** @type {any} */ a) => a.id);
  assert.equal(new Set(ids).size, 2);
  assert.deepEqual(go(h, [{ t: 'act.end', id: ids[0] }]).hero.state.act.map((/** @type {any} */ a) => a.n), ['Песня барда']);
});

// VRGR, «История о путешественнике»: пока у цели есть временные хиты. У друга свои хиты, геройские ни при чём
test('временные хиты героя кончились: история на союзнике держится', () => {
  const h = hero('bard', 9, 'spirits');
  h.state.hp.temp = 3;
  h.state.act = [{ id: 'tale-6', src: 'act', opts: { self: false } }];
  assert.ok(on(go(h, [{ t: 'hp.damage', n: 5 }]).hero, 'tale-6'));
  h.state.act[0].opts.self = true;
  assert.equal(on(go(h, [{ t: 'hp.damage', n: 5 }]).hero, 'tale-6'), false, 'а на самом герое кончилась');
});

// TCE, «Копирование магической вещи»: копия исчезла, а то, что в ней лежало, остаётся у героя
test('копия бездонной сумки исчезла: факел из неё лежит в сумке героя', () => {
  const h = hero('artificer', 6, 'battle-smith', { picks: { 'artificer-infusions': ['replicate-bag-of-holding', 'enhanced-defense', 'enhanced-weapon', 'mind-sharpener'] }, items: [['torch']] });
  const made = go(h, [{ t: 'use', act: 'infuse-replicate-bag-of-holding' }]).hero;
  const bag = made.bag.items.find((/** @type {any} */ x) => x.id === 'bag-of-holding');
  const put = go(made, [{ t: 'item.put', uid: 'w0', into: bag.uid }]).hero;
  assert.equal(put.bag.items.find((/** @type {any} */ x) => x.uid === 'w0').in, bag.uid);
  const off = go(put, [{ t: 'act.end', id: 'infuse-replicate-bag-of-holding' }]).hero;
  assert.deepEqual(off.bag.items.map((/** @type {any} */ x) => [x.id, x.in]), [['torch', undefined]]);
});
