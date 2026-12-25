// Ярость, эхо, магическая защита, дрейк (показ одобрен Алексеем 2026-12-24). Правила: PHB 2014 (Ярость, Непрерывная ярость,
// Магическая защита), «Справочник по Эксандрии» (Рыцарь эха), «Сокровищница драконов» (Наездник на дрейке).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { fightPlaces } from '../../engine/core/places.js';
import { rageAsks } from '../../engine/core/rage.js';
import { wardOf } from '../../engine/core/ward.js';
import { rageHero, echoHero, wardHero, drakeHero, drakeCall } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
const stateBad = (/** @type {any} */ h) => checkHero(h, rules).filter((x) => /^(state|hero\.prefs)/.test(x));
/** @param {any} hero @param {any[]} cmds @param {number} [v] что выпадает: доля кости */
function run(hero, cmds, v = 0) {
  let h = hero;
  /** @type {any} */
  let r = { out: {}, events: [] };
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src: () => v });
    assert.equal(r.no ?? null, null, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    h = r.hero;
    assert.deepEqual(stateBad(h), [], JSON.stringify(cmd));
  }
  return { hero: h, out: r.out, events: r.events };
}
const refuse = (/** @type {any} */ hero, /** @type {any} */ cmd) => /** @type {any} */ (apply(hero, cmd, rules, { src: () => 0 })).no;
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const left = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).res[id].left;
const ward = (/** @type {any} */ h) => wardOf(h, derive(h, rules));
const TURN = { t: 'turn.start' };
const RAGE = { t: 'use', act: 'rage' };

// ——— Ярость ———

test('Ярость: второй раз не включить, использование цело', () => {
  const h = run(rageHero(), [TURN, RAGE]).hero;
  assert.equal(left(h, 'rage'), 2);
  const no = refuse(run(h, [{ t: 'turn.end', rage: true }, TURN]).hero, RAGE);
  assert.equal(no.code, 'if');
  assert.match(no.n, /пока действует «Ярость», нельзя/);
});

test('Ярость: конец хода спрашивает, только если ни атаки, ни урона не было', () => {
  const h = run(rageHero(), [TURN, RAGE]).hero;
  assert.ok(rageAsks(h, derive(h, rules)));
  const no = refuse(h, { t: 'turn.end' });
  assert.equal(no.need?.field, 'rage');
  assert.ok(on(run(h, [{ t: 'turn.end', rage: true }]).hero, 'rage'));
  assert.ok(!on(run(h, [{ t: 'turn.end', rage: false }]).hero, 'rage'));
  // промах тоже атака: единица на к20
  const hit = run(h, [{ t: 'attack', with: 'a1' }]).hero;
  assert.equal(hit.state.turn.fury.atk, 'a1');
  const next = run(hit, [{ t: 'turn.end' }]).hero;
  assert.ok(on(next, 'rage'));
  assert.equal(next.state.turn.fury, undefined, 'счёт начинается заново с конца хода');
  // ранили в чужой ход: держится и следующий
  assert.ok(on(run(next, [{ t: 'hp.damage', n: 5, type: 'fire' }, TURN, { t: 'turn.end' }]).hero, 'rage'));
  // урона не вышло: не считается
  assert.equal(refuse(run(next, [{ t: 'hp.damage', n: 0 }, TURN]).hero, { t: 'turn.end' })?.need?.field, 'rage');
});

test('Ярость: удар до неё в тот же ход считается; ответ «нет» ничего не гасит, если приложение видело атаку', () => {
  const h = run(rageHero(), [TURN, { t: 'attack', with: 'a1' }, RAGE]).hero;
  assert.ok(on(run(h, [{ t: 'turn.end' }]).hero, 'rage'));
  assert.ok(on(run(h, [{ t: 'turn.end', rage: false }]).hero, 'rage'));
});

test('Ярость: прекратить самому стоит бонусного действия, вместе с ней кончается Бешенство', () => {
  const h = run(rageHero(), [TURN, RAGE, { t: 'use', act: 'frenzy' }]).hero;
  assert.equal(refuse(h, { t: 'act.leave', id: 'rage' }).code, 'no-bonus', 'в тот же ход бонусное уже потрачено');
  const out = run(h, [{ t: 'turn.end', rage: true }, TURN, { t: 'act.leave', id: 'rage' }]).hero;
  assert.ok(!on(out, 'rage') && !on(out, 'frenzy'));
  assert.equal(out.state.exh, 1);
  assert.equal(out.state.turn.used.bonus, 1);
  assert.equal(left(out, 'rage'), 2, 'использование не возвращается');
});

test('Ярость: бой кончился, и она тоже; с 15 уровня держится сама и ничего не спрашивает', () => {
  assert.ok(!on(run(rageHero(), [TURN, RAGE, { t: 'fight.end' }]).hero, 'rage'));
  const h = run(rageHero(20), [TURN, RAGE]).hero;
  assert.ok(on(run(h, [{ t: 'turn.end' }]).hero, 'rage'));
  assert.ok(on(run(h, [{ t: 'fight.end' }]).hero, 'rage'));
});

test('не варвару счёт атак не нужен', () => {
  assert.equal(run(echoHero(), [TURN, { t: 'attack', with: 'e1' }]).hero.state.turn.fury, undefined);
});

// ——— эхо ———

test('Эхо: без него его умения отказывают и ведут к призыву, ничего не тратя', () => {
  const h = run(echoHero(20), [TURN]).hero;
  for (const act of ['echo-swap', 'unleash-incarnation', 'echo-avatar']) {
    const no = refuse(h, { t: 'use', act });
    assert.equal(no.code, 'if', act);
    assert.match(no.n, /сначала призовите: «Эхо»/);
    assert.equal(no.go, 'act:manifest-echo');
  }
  const e = run(h, [{ t: 'use', act: 'manifest-echo' }]).hero;
  assert.equal(e.state.sum.length, 2);
  run(e, [{ t: 'use', act: 'echo-avatar' }]);
  // лишний удар эха — часть действия «Атака»: сначала атака
  assert.equal(refuse(e, { t: 'use', act: 'unleash-incarnation' }).code, 'act-first');
  const sword = derive(e, rules).attacks.find((/** @type {any} */ a) => a.range === 'melee').with;
  run(e, [{ t: 'attack', with: sword }, { t: 'use', act: 'unleash-incarnation' }]);
});

test('Эхо: отозвать стоит бонусного действия; ушло последнее, и аватар кончился', () => {
  const h = run(echoHero(20), [TURN, { t: 'use', act: 'manifest-echo' }, { t: 'use', act: 'echo-avatar' }]).hero;
  const [a, b] = h.state.sum.map((/** @type {any} */ s) => s.uid);
  assert.equal(refuse(h, { t: 'summon.end', uid: a, act: true }).code, 'no-bonus');
  const one = run(h, [{ t: 'summon.hurt', uid: a, n: 1 }]).hero;
  assert.ok(on(one, 'echo-avatar'), 'второе эхо ещё есть');
  assert.ok(!on(run(one, [{ t: 'summon.hurt', uid: b, n: 1 }]).hero, 'echo-avatar'));
  const next = run(h, [{ t: 'turn.end' }, TURN, { t: 'summon.end', uid: a, act: true, all: true }]).hero;
  assert.equal(next.state.sum, undefined);
  assert.equal(next.state.turn.used.bonus, 1);
  assert.ok(!next.state.turn.used.action, 'не действие');
});

test('Эхо пропадает, когда герой недееспособен; дрейк остаётся', () => {
  const h = run(echoHero(), [TURN, { t: 'use', act: 'manifest-echo' }]).hero;
  assert.equal(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero.state.sum, undefined);
  assert.equal(run(h, [{ t: 'cond.on', id: 'prone' }]).hero.state.sum.length, 1);
  assert.equal(run(drakeHero(), [drakeCall(), { t: 'cond.on', id: 'stunned' }]).hero.state.sum.length, 1);
});

test('Поглотить потенциал: только когда временных хитов нет', () => {
  const h = echoHero(20);
  assert.equal(refuse({ ...h, state: { hp: { cur: 50, temp: 3 } } }, { t: 'use', act: 'reclaim-potential' }).code, 'if');
  assert.ok(run(h, [{ t: 'use', act: 'reclaim-potential' }]).hero.state.hp.temp > 0);
});

// ——— магическая защита ———

test('Защита: первое ограждение создаёт полной, следующее даёт по 2 за круг, заговор и чужая школа ничего', () => {
  const h = wardHero(20);
  assert.equal(ward(h), null);
  assert.equal(ward(run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }]).hero), null);
  const made = run(h, [{ t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } }]);
  const max = derive(h, rules).res['ward-hp'].max;
  assert.deepEqual(made.out.ward, { made: true, hp: max, max });
  const hurt = run(made.hero, [{ t: 'hp.damage', n: 10 }]).hero;
  assert.equal(hurt.state.hp.cur, 30);
  const back = run(hurt, [{ t: 'cast', spell: 'mage-armor', slot: 3, opts: { self: true } }]);
  assert.deepEqual(back.out.ward, { plus: 6, hp: max - 4, max });
  assert.equal(ward(run(made.hero, [{ t: 'hp.damage', n: 3 }, { t: 'cast', spell: 'mage-armor', slot: 3, opts: { self: true } }]).hero)?.left, max, 'не выше предела');
});

test('Защита берёт урон до сопротивлений и временных хитов, остаток герою; пустая не пропадает', () => {
  const h = wardHero();
  const w = ward(h)?.left ?? 0;
  assert.ok(w > 0);
  h.state.hp.temp = 2;
  h.state.act = [{ id: 'protection-from-energy', src: 'spell', left: '1 h', opts: { self: true, way: 'fire' } }];
  const all = run(h, [{ t: 'hp.damage', n: 3, type: 'cold' }]);
  assert.equal(all.out.taken, 0);
  assert.equal(all.hero.state.hp.temp, 2);
  const r = run(h, [{ t: 'hp.damage', n: w + 10, type: 'cold' }]);
  assert.deepEqual(r.out.ward, { took: w, rest: 10, hp: 0, max: derive(h, rules).res['ward-hp'].max });
  assert.equal(r.hero.state.hp.cur, 30 - 8);
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'hp.hit').ward, w);
  assert.equal(ward(r.hero)?.left, 0);
  assert.equal(run(r.hero, [{ t: 'hp.damage', n: 4 }]).hero.state.hp.cur, 18);
  // урон совсем не дошёл: концентрацию не проверяют
  assert.ok(!all.events.some((/** @type {any} */ e) => e.t === 'conc'));
});

test('Защита: спасбросок «половина» считается до неё, сопротивление героя после', () => {
  const h = wardHero(), w = ward(h)?.left ?? 0;
  const ok = run(h, [{ t: 'hp.damage', n: w * 2, type: 'fire', dex: 'ok' }]);
  assert.equal(ok.hero.state.hp.cur, 30);
  assert.equal(ok.out.ward.took, w);
});

test('Защита: долгий отдых убирает её, создаётся заново; свиток и подготовленное', () => {
  const rested = run(wardHero(), [{ t: 'rest.long' }]).hero;
  assert.equal(ward(rested), null);
  const h = wardHero(20);
  const held = run(h, [TURN, { t: 'cast', spell: 'mage-armor', slot: 1, ready: 'враг подойдёт' }]).hero;
  const w = ward(held);
  assert.equal(w?.left, w?.max);
  const low = run(held, [{ t: 'hp.damage', n: 9 }]).hero;
  const go = apply(low, { t: 'cast', spell: 'mage-armor', held: true, opts: { self: true } }, rules, { src: () => 0 });
  if (!(/** @type {any} */ (go).no)) assert.equal(ward(/** @type {any} */ (go).hero)?.left, /** @type {any} */ (w).max - 9, 'выпустить подготовленное — не наложить снова');
});

test('Проекция защиты: берёт чужой урон, остаток не герою; пустой защитой не укрыть, реакция цела', () => {
  const h = run(wardHero(), [TURN]).hero, w = ward(h)?.left ?? 0;
  const r = run(h, [{ t: 'use', act: 'projected-ward', opts: { n: w + 4 } }]);
  assert.equal(r.out.ward.rest, 4);
  assert.equal(r.hero.state.hp.cur, 30);
  const empty = run(r.hero, [{ t: 'turn.end' }, TURN]).hero;
  assert.equal(refuse(empty, { t: 'use', act: 'projected-ward', opts: { n: 4 } }).code, 'empty');
});

// ——— дрейк ———

test('Наполненные удары предложены к своему попаданию: вид по сущности, платит дрейк', () => {
  const h = run(drakeHero(), [TURN, drakeCall(7, 'cold'), { t: 'turn.end' }, TURN, { t: 'attack', with: 'r1' }]).hero;
  const o = offers(h, { t: 'my-hit', with: 'r1' }, rules).list.find((x) => x.id === 'drake-infused-strikes');
  assert.ok(o?.can, JSON.stringify(o));
  assert.equal(o?.dmg?.[0].t, 'cold');
  const hit = run(h, [{ t: 'attack', with: 'r1', mode: 'dmg', add: [o?.cmd] }]);
  assert.ok(hit.out.sum.by.cold > 0, JSON.stringify(hit.out));
  assert.equal(hit.hero.state.sum[0].used.reaction, 1);
  assert.ok(!hit.hero.state.turn.used.reaction, 'реакция героя цела');
  const o2 = offers(hit.hero, { t: 'my-hit', with: 'r1' }, rules).list.find((x) => x.id === 'drake-infused-strikes');
  assert.equal(o2?.can, false);
  assert.ok(!offers(drakeHero(), { t: 'my-hit', with: 'r1' }, rules).list.some((x) => x.id === 'drake-infused-strikes'), 'без дрейка не предлагается');
});

test('Имя дрейка остаётся после нового призыва и убирается пустым', () => {
  const h = run(drakeHero(), [drakeCall(), { t: 'drake.name', n: '  Уголёк ' }]).hero;
  assert.equal(h.prefs.drake, 'Уголёк');
  assert.equal(run(h, [{ t: 'rest.long' }, drakeCall(7, 'acid')]).hero.prefs.drake, 'Уголёк');
  assert.equal(run(h, [{ t: 'drake.name', n: '' }]).hero.prefs.drake, undefined);
  assert.equal(refuse(h, { t: 'drake.name', n: 'о'.repeat(19) }).code, 'long');
});

// ——— «Бой» ———

test('на «Бое» стоят только входы: умения с листа эха, защита и умения дрейка плитками не дублируются', () => {
  const keys = (/** @type {any} */ h) => { const f = fightPlaces(h, derive(h, rules), rules); return [f.action, f.bonus, f.reaction, f.cls].flatMap((l) => l.all.map((x) => x.key)); };
  const e = keys(run(echoHero(20), [TURN, { t: 'use', act: 'manifest-echo' }]).hero);
  assert.ok(e.includes('act:manifest-echo'));
  for (const id of ['echo-swap', 'unleash-incarnation', 'echo-avatar', 'shadow-martyr']) assert.ok(!e.includes(`act:${id}`), id);
  const w = keys(wardHero());
  for (const id of ['arcane-ward', 'projected-ward']) assert.ok(!w.includes(`act:${id}`), id);
  const d = keys(run(drakeHero(20), [drakeCall(15)]).hero);
  for (const id of ['drake-companion', 'drakes-breath', 'reflexive-resistance']) assert.ok(!d.includes(`act:${id}`), id);
  assert.ok(keys(drakeHero()).includes('act:drake-companion'), 'дрейка нет: призыв на виду');
});
