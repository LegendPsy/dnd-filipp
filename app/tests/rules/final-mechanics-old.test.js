// Последняя сверка правил 2014, шаг 7а: 14 прежних уникальных механик, пройденных рядом с книгой от начала до конца
// (применить, отменить, отдых, конец эффекта, повышение уровня). Здесь только то, что расходилось с книгой.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hero, run, use, refuse, act, D, FIGHT, rules } from './final-kit.js';
import { rageHero, echoHero, drakeHero, drakeCall, astralHero, vesselHero, sorcHero, channelHero, phantomHero } from '../helpers/feature-heroes.js';
import { C, nextLevel } from '../helpers/new-hero.js';
import { leveler } from '../../engine/create/levelup.js';
import { selfCare } from '../../engine/core/offers.js';
import { surgeResults } from '../../texts/ru/features/index.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const DIE = { t: 'hp.damage', n: 900 };

test('Бешенство (PHB 49): Ярость кончилась сама по времени, истощение одно, а не два', () => {
  let h = run(rageHero(5), [...FIGHT, use('rage'), use('frenzy')]);
  for (let i = 0; i < 10; i++) h = run(h, [{ t: 'turn.end', rage: true }, { t: 'turn.start' }]);
  assert.ok(!on(h, 'rage') && !on(h, 'frenzy'));
  assert.equal(h.state.exh, 1);
});

test('Герой умер сразу, без падения на 0: Ярость, астральное тело, сосуд, эхо и дрейк не остаются', () => {
  assert.ok(!on(run(rageHero(5), [...FIGHT, use('rage'), DIE]), 'rage'));
  assert.ok(!on(run(astralHero(20), [...FIGHT, use('awakened-astral-self'), DIE]), 'awakened-astral-self'));
  assert.ok(!on(run(vesselHero(10), [use('bottled-respite'), DIE]), 'bottled-respite'));
  assert.equal(run(echoHero(20), [...FIGHT, use('manifest-echo'), DIE]).state.sum, undefined);
  assert.equal(run(drakeHero(7), [drakeCall(7), DIE]).state.sum, undefined);
  // просто без сознания: дрейк ждёт рядом (он уходит, только если вы умерли), эхо исчезает
  const down = { t: 'hp.damage', n: 51 };
  assert.equal(run(drakeHero(7), [...FIGHT, drakeCall(7), down]).state.sum.length, 1);
  assert.equal(run(echoHero(20), [...FIGHT, use('manifest-echo'), down]).state.sum, undefined);
});

test('Продолжительный отдых: дрейк снова с полными хитами, эхо ночь не держится', () => {
  const h = run(drakeHero(7), [drakeCall(7)]);
  const hurt = run(h, [{ t: 'summon.hurt', uid: h.state.sum[0].uid, n: 15 }]);
  assert.equal(run(hurt, [{ t: 'rest.short' }]).state.sum[0].hp.cur, 25);
  assert.equal(run(hurt, [{ t: 'rest.long' }]).state.sum[0].hp.cur, 40);
  assert.equal(run(echoHero(20), [use('manifest-echo'), { t: 'rest.long' }]).state.sum, undefined);
});

test('Дрейк растёт вместе со следопытом (FTD 15): на 7 и 15 уровне сразу, сущность та же; отмена уровня возвращает прежнего', () => {
  const L = leveler(C.rules);
  const up = (/** @type {any} */ h) => run(h, [{ t: 'level.up', entry: nextLevel(L, h, C.rules.subclasses.get('drakewarden')).entry }]);
  const h = up(run(drakeHero(6), [drakeCall(3, 'cold')]));
  assert.deepEqual([h.state.sum[0].id, h.state.sum[0].pick], ['drake-companion-7', { 'drake-essence-7': 'drake7-cold' }]);
  assert.deepEqual([D(h).sum[0].size, D(h).sum[0].speed.fly], ['medium', 40]);
  assert.equal(run(h, [{ t: 'level.down' }]).state.sum[0].id, 'drake-companion');
  assert.equal(up(run(drakeHero(14), [drakeCall(7)])).state.sum[0].id, 'drake-companion-15');
});

test('Раскрыть потенциал (EGW 183): удар эха — часть действия «Атака», без неё его нет', () => {
  const h = run(echoHero(7), [...FIGHT, use('manifest-echo')]);
  assert.equal(refuse(h, use('unleash-incarnation')).code, 'act-first');
  const hit = run(h, [{ t: 'attack', with: 'e1' }, use('unleash-incarnation')]);
  assert.equal(hit.state.turn.used.grant.n, 1);
});

test('Астральный натиск (TCE 50): третий удар, только когда оба удара «Атаки» сделаны астральными руками', () => {
  const h = run(astralHero(20), [...FIGHT, use('awakened-astral-self')]);
  const arm = { t: 'attack', with: 'unarmed' }, staff = { t: 'attack', with: 'e1' };
  for (const before of [[], [arm], [staff, arm], [arm, staff]]) assert.equal(refuse(run(h, before), use('astral-barrage')).code, 'act-first', JSON.stringify(before));
  assert.equal(run(h, [arm, arm, use('astral-barrage'), arm]).state.turn.used.hitBy, 'astral-barrage');
});

test('Поток хаоса (PHB 103): волна «бросать каждый ход» его не возвращает, волна после заклинания возвращает', () => {
  const surge = { t: 'surge', how: 'table' };
  let h = run(sorcHero(10, 'wild-magic', 0), [...FIGHT, surge], [1]);
  assert.ok(on(h, 'surge-01'));
  h = run(h, [use('tides-of-chaos'), ...NEXT], [60]);
  assert.equal(D(h).res['tides-of-chaos'].left, 0);
  assert.equal(D(run(h, [surge], [60])).res['tides-of-chaos'].left, 1);
});

test('Волна «Отражения»: сказан класс доспеха копии, 10 + модификатор Ловкости', () => {
  const w = surgeResults['surge-85'](/** @type {any} */ ({ die: 0, dmg: [], sum: 0, copy: 12 }));
  assert.match(/** @type {string[]} */ (w.self).join(' '), /12 и больше/);
});

test('Проклятие Ведьмовского клинка (XGE 55): хиты за смерть проклятого один раз, проклятие на этом кончается', () => {
  const h = run(hero('warlock', 14, 'hexblade'), [...FIGHT, { t: 'hp.damage', n: 60 }, use('hexblades-curse', { foe: 'new' })]);
  const heal = run(h, [use('hexblades-curse-kill')]);
  assert.equal(heal.state.hp.cur, h.state.hp.cur + 14 + 2);
  assert.ok(!on(heal, 'hexblades-curse'));
  assert.equal(refuse(heal, use('hexblades-curse-kill')).code, 'if');
  // «Мастер проклятий»: перенёс на другого — хитов нет, проклятие идёт дальше
  const moved = run(h, [{ t: 'mark.move', id: 'hexblades-curse', foe: 'new', down: true }]);
  assert.equal(moved.state.hp.cur, h.state.hp.cur);
  assert.ok(on(moved, 'hexblades-curse'));
});

test('Сохранение жизни (PHB 60): себя поднимает только до половины максимума', () => {
  const h = channelHero();
  const max = D(h).hp.max, half = Math.floor(max / 2);
  h.state.hp.cur = 10;
  assert.deepEqual(refuse(h, use('preserve-life', { self: true })).need.from.at(-1), Math.min(half - 10, 30), 'сколько себе: не выше половины');
  assert.equal(run(h, [use('preserve-life', { self: true, mine: half - 10 })]).state.hp.cur, half);
  assert.equal(run(h, [use('preserve-life', { self: true, mine: 1 })]).state.hp.cur, 11, 'взяли себе одно, остальное другим');
  assert.equal(run(h, [use('preserve-life', { self: false })]).state.hp.cur, 10, 'лечили других');
  h.state.hp.cur = half;
  assert.equal(refuse(h, use('preserve-life', { self: true })).code, 'not-you');
  assert.ok(!selfCare(h, 'heal', rules).some((x) => x.id === 'preserve-life'), 'в окне «Вылечили» не предлагается');
});

test('Лечение из посоха и свитка, которое предлагает окно «Вылечили», лечит самого героя', () => {
  const h = hero('cleric', 6, 'life-domain', { items: [['staff-of-healing', 'main'], ['spell-scroll-1st-level', null]] });
  h.bag.items[0].att = true;
  h.bag.items[1].sp = 'cure-wounds';
  h.state.hp.cur = 10;
  const list = selfCare(h, 'heal', rules).filter((/** @type {any} */ x) => x.item);
  assert.ok(list.length >= 2);
  for (const x of list) {
    const cmd = /** @type {any} */ (x.cmd), n = act(h, x.id).pay?.length ? { n: x.id.includes('mass') ? 5 : 1 } : {};
    // 1к8 + 2 себе и ничего от «Благословенного целителя» (он за лечение других)
    assert.ok(run(h, [{ ...cmd, opts: { ...cmd.opts, ...n } }], [8, 8, 8]).state.hp.cur >= 20, x.id);
  }
});

test('Безделушки души (TCE 62): с 17 уровня после продолжительного отдыха появляется одна, только если не было ни одной', () => {
  const left = (/** @type {any} */ h) => D(run(h, [{ t: 'rest.long' }])).res['soul-trinkets'].left;
  const none = phantomHero(17);
  delete none.state.res;
  delete none.state.souls;
  const was = D(none).res['soul-trinkets'].left;
  assert.equal(left(none) - was, 1);
  const three = phantomHero(17);
  assert.equal(left(three), D(three).res['soul-trinkets'].left);
});
