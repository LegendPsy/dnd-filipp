// Сверка 19 собственных механик с книгами (шаг 7а последней сверки, 2026-12-25): что нашлось и поправлено.
//  — Лунный свет держится только в полнолуние (DSotDQ 35);
//  — Пронзающая и Ищущая стрелы: урон самой стрелы и добавка, вместо одной атаки (XGE 29);
//  — Командирский удар берёт и атаку, и бонусное действие (PHB 74);
//  — Засада, Властное присутствие, Тактическая оценка прибавляются к своей проверке, Засада и к инициативе (TCE 42);
//  — Защитное поле заменяет временные хиты (TCE 17), Защитник даёт их и самой пушке, вторую пушку раньше 15 уровня не поставить (TCE 17);
//  — Эликсир превращения действует как «Смена обличья» (TCE 14); Хранящий предмет: доспех Бронника, палочка, посох, жезл (TCE 12, 18).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { storeItems } from '../../engine/core/artificer.js';
import { rules2014 } from '../../rules/2014/index.js';
import { archerHero, armorHero, gunHero, maneuverHero, shelfHero, sorcHero } from '../helpers/feature-heroes.js';

const R = makeRules(rules2014());
const D = (/** @type {any} */ h) => derive(h, R);
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }], NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/**
 * Команды подряд, на кубиках — faces по очереди.
 * @param {any} h @param {any[]} cmds @param {number[]} [faces] @returns {any}
 */
function run(h, cmds, faces = []) {
  let i = 0;
  for (const c of cmds) {
    const r = apply(h, c, R, { src: () => (faces[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(c)}: ${r.no?.n}`);
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, R).filter((x) => x.startsWith('state')), [], 'запись героя верна');
  return h;
}
const no = (/** @type {any} */ h, /** @type {any} */ c) => /** @type {any} */ (apply(h, c, R, { src: () => 0 }).no) || {};
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
/** Мастер боевых искусств с нужными приёмами. @param {string[]} l @param {number} [n] */
const master = (l, n = 7) => { const h = maneuverHero(n); h.build.lv[2].picks.maneuvers = l; return h; };

test('Лунная магия: Лунный свет гаснет, когда фаза сменилась', () => {
  const h = run(sorcHero(14, 'lunar-sorcery', 0, 'full'), [use('lunar-empowerment-light')]);
  assert.ok(on(h, 'lunar-empowerment-light'));
  assert.ok(on(run(h, FIGHT), 'lunar-empowerment-light'), 'без срока: бой его не гасит');
  assert.ok(!on(run(h, [{ t: 'mode.set', mode: 'lunar-phase', opt: 'new' }]), 'lunar-empowerment-light'));
});

test('Ищущая и Пронзающая стрелы: урон стрелы и добавка, вместо одной атаки действия «Атака»', () => {
  const h = run(archerHero(18), [...FIGHT, use('shot-seeking-arrow')], [5, 2, 3]);
  const dmg = h.log.filter((/** @type {any} */ e) => e.kind === 'dmg' && e.of === 'shot-seeking-arrow').map((/** @type {any} */ e) => e.total);
  assert.deepEqual(dmg, [8, 5], '1к8+3 длинного лука и 2к6 на 18 уровне');
  assert.equal(h.state.turn.used.atk, 2, 'осталось две атаки из трёх');
  assert.equal(D(h).acts.find((/** @type {any} */ a) => a.id === 'shot-seeking-arrow').dmg.length, 2, 'на карточке обе части');
  const bare = archerHero(7);
  bare.bag.items = bare.bag.items.filter((/** @type {any} */ x) => x.id !== 'longbow');
  assert.equal(no(run(bare, FIGHT), use('shot-seeking-arrow')).code !== undefined, true, 'без лука стрелы нет');
});

test('Командирский удар: атака и бонусное действие', () => {
  const h = run(master(['commanders-strike', 'ambush', 'parry']), [...FIGHT, use('man-commanders-strike')], [4]);
  assert.equal(h.state.turn.used.bonus, 1);
  assert.equal(h.state.turn.used.atk, 1, 'из двух атак осталась одна');
  const g = run(master(['commanders-strike', 'ambush', 'parry'], 3), [...FIGHT, use('man-commanders-strike')], [4]);
  assert.ok(g.state.turn.used.action, 'единственная атака действия «Атака»');
  assert.notEqual(no(g, { t: 'attack', with: 'm1', mode: 'hit' }).code, undefined);
});

test('Приёмы к проверкам: предлагаются к своей проверке и меняют её итог', () => {
  const h = master(['ambush', 'commanding-presence', 'tactical-assessment']);
  const cases = /** @type {Array<[any, string | null]>} */ ([
    [{ t: 'roll.check', ab: 'dex', skill: 'stealth' }, 'man-ambush'], [{ t: 'roll.check', ab: 'cha', skill: 'persuasion' }, 'man-commanding-presence'],
    [{ t: 'roll.check', ab: 'int', skill: 'history' }, 'man-tactical-assessment'], [{ t: 'roll.check', ab: 'dex' }, null], [{ t: 'roll.check', ab: 'cha', skill: 'deception' }, null], [{ t: 'roll.save', ab: 'dex' }, null],
  ]);
  for (const [cmd, want] of cases) {
    const g = run(h, [cmd], [9]), e = g.log.at(-1);
    const l = offers(g, { t: cmd.t === 'roll.save' ? 'fail-save' : 'fail-check', roll: e.id }, R).list.filter((/** @type {any} */ o) => o.id.startsWith('man-') && o.can).map((/** @type {any} */ o) => o.id);
    assert.deepEqual(l, want ? [want] : [], JSON.stringify(cmd));
    if (!want) continue;
    const w = run(g, [use(want, { roll: e.id })], [6]);
    assert.equal(w.log.find((/** @type {any} */ x) => x.id === e.id).total, e.total + 6);
    assert.equal(no(w, use(want, { roll: e.id })).code, 'once', 'на один бросок одна кость приёма');
    // окно приёма бросает кость перед проверкой: к ней вторую не предлагают
    const q = run(h, [use(want), cmd], [6, 9]);
    assert.ok(!offers(q, { t: 'fail-check', roll: q.log.at(-1).id }, R).list.some((/** @type {any} */ o) => o.id === want));
  }
  const g = run(h, [{ t: 'fight.start' }, { t: 'roll.init' }], [9]), e = g.log.at(-1);
  const w = run(g, [use('man-ambush', { roll: e.id })], [6]);
  assert.equal(w.state.turn.init, e.total + 6, 'Засада двигает место в очереди');
  assert.equal(no(g, use('man-tactical-assessment', { roll: e.id })).code, 'not-this');
});

test('Бронник: Защитное поле заменяет временные хиты, но себе в убыток только с согласия', () => {
  const h = armorHero(9);
  h.state.hp.temp = 20;
  assert.equal(no(run(h, FIGHT), use('defensive-field')).need?.field, 'fresh');
  assert.equal(run(h, [...FIGHT, use('defensive-field', { fresh: true })]).state.hp.temp, 9);
  h.state.hp.temp = 3;
  assert.equal(run(h, [...FIGHT, use('defensive-field')]).state.hp.temp, 9, 'прибавка без вопросов');
});

test('Артиллерист: волна Защитника даёт временные хиты и самой пушке, вторая пушка с 15 уровня', () => {
  const gun = (/** @type {any} */ more = {}) => use('eldritch-cannon', { pick: { 'cannon-kind': 'cannon-protector' }, ...more });
  const h = run(gunHero(3), [...FIGHT, gun(), ...NEXT, use('cannon-protector', { self: true })], [4]);
  assert.equal(h.state.sum[0].hp.temp, h.state.hp.temp);
  assert.ok(h.state.hp.temp > 0);
  assert.equal(no(run(h, NEXT), gun({ alt: true, slot: 1 })).code, 'full');
});

test('Эликсир превращения: три облика «Смены обличья», менять действием', () => {
  const h = shelfHero(9, ['elixir-transformation', 'elixir-transformation']);
  assert.deepEqual(no(run(h, FIGHT), use('elixir-transformation', { self: true })).need?.from, ['aquatic', 'weapons', 'look']);
  const g = run(h, [...FIGHT, use('elixir-transformation', { self: true, way: 'aquatic' }), ...NEXT]);
  assert.equal(D(g).speed.swim, D(g).speed.walk);
  const w = run(g, [use('elixir-transformation-again', { way: 'look' })]);
  assert.equal(D(w).speed.swim, undefined);
});

test('Хранящий предмет: мистический доспех Бронника годится; артиллеристу палочка, но не кристалл', () => {
  const ids = (/** @type {any} */ h) => storeItems(h, R, D(h)).map((/** @type {any} */ x) => x.id);
  assert.ok(ids(armorHero(11)).includes('plate-armor'));
  assert.ok(!ids(armorHero(11, false)).includes('plate-armor'), 'обычный доспех не фокусировка');
  const h = gunHero(11);
  h.bag.items.push({ uid: 'z1', id: 'arcane-wand' }, { uid: 'z2', id: 'crystal' });
  assert.ok(ids(h).includes('arcane-wand') && !ids(h).includes('crystal'));
});
