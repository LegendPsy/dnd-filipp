// Бойцы и друиды, счёт (показ одобрен Алексеем 2026-12-25): любимые облики, руны на вещах, чужая тень, исход всплеска и новая
// атака после промаха лежат в герое и считаются ядром; у каждой механики своё окно, и второй плитки на «Бое» нет.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { fightPlaces } from '../../engine/core/places.js';
import { runeMap, runeThings } from '../../engine/core/runes.js';
import { shadeOf } from '../../engine/core/shades.js';
import { archerHero, maneuverHero, moonDruid, runeHero, shadeHero, starDruid, wildHero } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
const D = (/** @type {any} */ h) => /** @type {any} */ (derive(h, rules));
/** Команды подряд; отказ — ошибка. faces — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [faces] @returns {any} */
function run(h, cmds, faces = []) {
  let i = 0, r = /** @type {any} */ ({ hero: h });
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (faces[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || ''}: ${r.no?.n}`);
  }
  assert.deepEqual(checkHero(r.hero, rules).map(String).filter((/** @type {string} */ x) => /state|prefs/.test(x)), [], 'память героя проходит проверку формата');
  return r;
}
/** @param {any} h @param {any} cmd @returns {any} */
const no = (h, cmd) => { const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 })); assert.ok(r.no, `ждали отказ: ${cmd.t}`); return r.no; };
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const tiles = (/** @type {any} */ h) => { const p = /** @type {any} */ (fightPlaces(h, D(h), rules)); return ['action', 'bonus', 'reaction', 'cls'].flatMap((k) => p[k].all.map((/** @type {any} */ x) => x.act?.id).filter(Boolean)); };

test('умения со своим окном плитки на «Бое» не занимают; «Чужая тень» стоит там дверью', () => {
  assert.ok(D(maneuverHero(20)).acts.some((/** @type {any} */ a) => a.id === 'man-rally'), 'приём у героя есть');
  for (const [h, bad] of /** @type {Array<[any, RegExp]>} */ ([[maneuverHero(20), /^man-/], [archerHero(20), /^(shot-|curving)/], [runeHero(20), /-rune/], [starDruid(20), /^(starry-form|twinkling|cosmic)/], [wildHero(20), /surge/]])) {
    assert.deepEqual(tiles(h).filter((id) => bad.test(id)), [], h.id);
  }
  const t = tiles(shadeHero());
  assert.equal(t.filter((id) => id.startsWith('mantle-of-whispers')).join(), 'mantle-of-whispers-capture');
});

test('любимый облик: отметили, лежит в привычках игрока; сняли, следа не осталось', () => {
  const h = run(moonDruid(), [{ t: 'loved.set', id: 'dire-wolf', on: true }, { t: 'loved.set', id: 'brown-bear', on: true }, { t: 'loved.set', id: 'dire-wolf', on: true }]).hero;
  assert.deepEqual(h.prefs.loved, ['brown-bear', 'dire-wolf']);
  const e = run(h, [{ t: 'loved.set', id: 'dire-wolf', on: false }, { t: 'loved.set', id: 'brown-bear', on: false }]).hero;
  assert.equal(e.prefs?.loved, undefined);
  assert.equal(no(moonDruid(), { t: 'loved.set', id: 'no-such-beast', on: true }).code, 'none');
});

test('руны: сами ложатся на вещи, которые носят или держат; занятая вещь меняет руны местами', () => {
  const h = runeHero(7), ids = ['fire-rune', 'stone-rune', 'hill-rune'];
  assert.deepEqual(runeThings(h, rules).map((/** @type {any} */ x) => x.uid), ['k1', 'k2', 'k3', 'k4'], 'факел не годится');
  assert.deepEqual(runeMap(h, rules, ids), { 'fire-rune': 'k1', 'stone-rune': 'k2', 'hill-rune': 'k3' });
  const s = run(h, [{ t: 'rune.set', id: 'fire-rune', uid: 'k2' }]).hero;
  assert.deepEqual(runeMap(s, rules, ids), { 'fire-rune': 'k2', 'stone-rune': 'k1', 'hill-rune': 'k3' });
  // на свободную вещь: прежняя освобождается
  assert.equal(run(s, [{ t: 'rune.set', id: 'fire-rune', uid: 'k4' }]).hero.state.runes['fire-rune'], 'k4');
  assert.equal(no(s, { t: 'rune.set', id: 'fire-rune', uid: 'k5' }).code, 'item');
  assert.equal(no(s, { t: 'rune.set', id: 'storm-rune', uid: 'k4' }).code, 'none');
  // вещь продали: руна ищет другую, соседние не сдвигаются
  const sold = structuredClone(s);
  sold.bag.items = sold.bag.items.filter((/** @type {any} */ x) => x.uid !== 'k2');
  assert.deepEqual(runeMap(sold, rules, ids), { 'fire-rune': 'k4', 'stone-rune': 'k1', 'hill-rune': 'k3' });
  sold.bag.items = sold.bag.items.filter((/** @type {any} */ x) => x.uid !== 'k4');
  assert.equal(runeMap(sold, rules, ids)['fire-rune'], '', 'вещей меньше, чем рун');
});

test('чужая тень: поймали с именем, записали, надели, сняли — запись осталась; пустые записи не копятся', () => {
  let h = run(shadeHero(), [use('mantle-of-whispers-capture', { name: 'Капитан стражи' })]).hero;
  assert.deepEqual([shadeOf(h).at, shadeOf(h).now], ['have', { n: 'Капитан стражи', know: '' }]);
  h = run(h, [{ t: 'shade.note', i: 0, n: 'Капитан стражи', know: 'Любит сына' }, use('mantle-of-whispers')]).hero;
  assert.equal(shadeOf(h).at, 'worn');
  assert.equal(no(h, { t: 'shade.drop', i: 0 }).code, 'now');
  h = run(h, [{ t: 'act.end', id: 'mantle-of-whispers' }]).hero;
  assert.deepEqual([shadeOf(h).at, shadeOf(h).was.length, shadeOf(h).was[0].know], ['', 1, 'Любит сына']);
  h = run(h, [{ t: 'rest.short' }, use('mantle-of-whispers-capture'), { t: 'rest.short' }, use('mantle-of-whispers-capture')]).hero;
  assert.deepEqual(h.state.shades, [{ n: '', know: '' }, { n: 'Капитан стражи', know: 'Любит сына' }]);
  assert.equal(shadeOf(run(h, [{ t: 'shade.drop', i: 1 }]).hero).was.length, 0);
  assert.equal(no(h, { t: 'shade.note', i: 7, n: '', know: '' }).code, 'none');
});

test('всплеск: строка, которой нечего бросать, начинает действовать сама; оружие при двух в руках выбирает игрок', () => {
  const ac = D(wildHero()).ac.v ?? D(wildHero()).ac;
  const rage = [...FIGHT, use('rage')];
  const lights = run(wildHero(), [...rage, use('barbarian-wild-surge')], [6]);
  assert.equal(D(lights.hero).ac.v ?? D(lights.hero).ac, ac + 1, 'Защитные огни уже горят');
  assert.deepEqual(lights.out.use.rows, ['barb-surge-6'], 'ответ говорит о самом всплеске');
  const arm = run(wildHero(), [...rage, use('barbarian-wild-surge')], [4]).hero;
  assert.ok(arm.state.act.some((/** @type {any} */ a) => a.id === 'barb-surge-4'), 'оружие в руках одно: оно и сияет');
  const pair = wildHero();
  pair.bag.items = [{ uid: 'b2', id: 'handaxe', eq: 'main', rdy: true }, { uid: 'b3', id: 'handaxe', eq: 'off', rdy: true }];
  const which = run(pair, [...rage, use('barbarian-wild-surge')], [4]).hero;
  assert.ok(!which.state.act.some((/** @type {any} */ a) => a.id === 'barb-surge-4') && D(which).acts.some((/** @type {any} */ a) => a.id === 'barb-surge-4'), 'в руках два: какое сияет, скажет игрок');
  // бросили заново: прежние огни погасли
  const ten = run(wildHero(10), [...rage, use('barbarian-wild-surge')], [6]).hero;
  const re = run(ten, [use('unstable-backlash')], [7]).hero;
  assert.deepEqual(re.state.act.filter((/** @type {any} */ a) => a.id.startsWith('barb-surge')).map((/** @type {any} */ a) => a.id), ['barb-surge-7']);
  const lash = run(wildHero(), [...rage, use('barbarian-wild-surge')], [1]).hero;
  assert.ok(D(lash).acts.some((/** @type {any} */ a) => a.id === 'barb-surge-1'), 'щупальца хлещет игрок');
});

test('всплеск с 14 уровня: выпало два исхода, действует взятый', () => {
  const two = run(wildHero(14), [...FIGHT, use('rage'), use('barbarian-wild-surge')], [6, 7]).hero;
  const rows = two.state.act.find((/** @type {any} */ a) => a.id === 'barbarian-wild-surge').opts.rows;
  assert.deepEqual(rows, ['barb-surge-6', 'barb-surge-7']);
  assert.ok(!two.state.act.some((/** @type {any} */ a) => a.id === 'barb-surge-6'));
  assert.equal(no(two, { t: 'row.pick', act: 'barbarian-wild-surge', row: 'barb-surge-1' }).code, 'bad');
  const got = run(two, [{ t: 'row.pick', act: 'barbarian-wild-surge', row: 'barb-surge-6' }]).hero;
  assert.deepEqual(got.state.act.find((/** @type {any} */ a) => a.id === 'barbarian-wild-surge').opts.rows, ['barb-surge-6']);
  assert.ok(got.state.act.some((/** @type {any} */ a) => a.id === 'barb-surge-6'));
});

test('Ищущая стрела летит вместо броска атаки: к лежащему к20 её не предлагают', () => {
  const start = run(archerHero(7), FIGHT).hero, has = (/** @type {any} */ h, /** @type {any} */ ev) => offers(h, ev, rules).list.some((/** @type {any} */ o) => o.id === 'shot-seeking-arrow');
  assert.ok(has(start, { t: 'attack', with: 'q1' }), 'до броска к месту');
  const shot = run(start, [{ t: 'attack', with: 'q1' }], [12]).hero;
  assert.ok(!has(shot, { t: 'attack', with: 'q1', roll: shot.log.at(-1).id }));
  assert.ok(D(shot).acts.some((/** @type {any} */ a) => a.id === 'shot-seeking-arrow'), 'в окне выстрелов она есть');
});

test('Странствующая стрела: до промаха отказ словами; после него новая атака не тратит вторую атаку хода', () => {
  const h = archerHero(7), shoot = { t: 'attack', with: 'q1' }, curve = use('curving-shot');
  const start = run(h, FIGHT).hero;
  assert.equal(no(start, curve).code, 'after-miss');
  const miss = run(start, [shoot], [2]).hero;
  const again = run(miss, [curve]);
  assert.equal(again.hero.state.turn.used.grant.n, 1);
  // стрела летит луком: мечом эту атаку не сделать
  const free = run(again.hero, [shoot], [15]).hero;
  assert.equal(free.state.turn.used.attacks, miss.state.turn.used.attacks, 'счёт атак действия прежний');
  assert.ok(!free.state.turn.used.grant?.n);
  const second = run(free, [shoot], [15]).hero;
  assert.equal(no(second, shoot).code !== undefined, true, 'атак по-прежнему две');
  // попал и нанёс урон: промаха нет
  const hit = run(start, [shoot, { ...shoot, mode: 'dmg' }], [15, 4]).hero;
  assert.equal(no(hit, curve).code, 'after-miss');
});
