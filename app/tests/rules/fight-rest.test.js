// Старые находки о бое и отдыхе (2027-01-02): каждая проверка держит причину, а не один случай.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, FIGHT } from './final-kit.js';
import { HEROES } from './heroes-26.js';
import { apply } from '../../engine/core/apply.js';
import { markGain } from '../../engine/core/offers.js';
import { atkLeft } from '../../engine/core/places.js';
import { costNow } from '../../engine/core/ready.js';
import { restGain } from '../../engine/ui/rest.js';
import { endsOf } from '../../engine/ui/ends.js';
import { spellGist, castLvl } from '../../engine/ui/tile.js';
import { leaveAfter, LEAVE } from '../../engine/ui/leave.js';
import { backWords } from '../../engine/ui/res.js';

/** @param {any} h @param {any} cmd @param {number[]} [vals] @returns {any} */
function go(h, cmd, vals = []) {
  let i = 0;
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
  assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || cmd.spell || ''}: ${r.no?.n}`);
  return r;
}
/** @param {any} h @param {any} cmd @returns {any} */
const no = (h, cmd) => /** @type {any} */ (apply(h, cmd, rules, { src: () => 0 })).no;
/** @param {any} h @param {any[]} cmds @returns {any} */
const all = (h, cmds) => cmds.reduce((x, c) => go(x, c).hero, h);
const ctxOf = (/** @type {any} */ h) => /** @type {any} */ ({ hero: h, sheet: D(h), rules });

test('вторая атака хода оплачена: плитки оружия не гаснут, пока удары есть (ПВ-1)', () => {
  const h = all(hero('fighter', 5, 'champion'), FIGHT), a = D(h).attacks.find((/** @type {any} */ x) => x.kind === 'weapon' || x.kind === 'unarmed');
  const one = go(h, { t: 'attack', with: a.with, ...(a.uid ? { uid: a.uid } : {}) }, [10]).hero;
  assert.equal(!!atkLeft(one, D(one).attacks.find((/** @type {any} */ x) => x.with === a.with)), true);
});

test('восьмичасовой зов спутника в бою не успеть, вне боя можно (ПВ-5)', () => {
  const a = /** @type {any} */ (rules.acts.get('rangers-companion-call')).a;
  assert.equal(a.cost, '8 h');
  const h = hero('ranger', 5, 'beast-master');
  h.state.sum = [];
  assert.match(no(all(h, FIGHT), { t: 'use', act: 'rangers-companion-call' }).n, /8 ч|у героя нет/);
});

test('рой сам слабеет на половине хитов: бросок меньше, без вопроса (ОЩ-214)', () => {
  const at = (/** @type {number} */ cur) => {
    const h = hero('druid', 9, 'circle-of-the-moon');
    h.state.sum = [{ uid: 's1', id: 'swarm-of-rats', via: 'conjure-animals', slot: 3, hp: { cur }, turn: 'own-init', order: 'none' }];
    return D(h).sum[0].attacks[0].dmg[0].d;
  };
  assert.deepEqual([at(24), at(12)], ['2d6', '1d6']);
});

test('взятое «к следующему броску» не переживает ночь и час дороги (СМ-10)', () => {
  const h = hero('sorcerer', 5, 'wild-magic');
  const on = go(h, { t: 'use', act: 'tides-of-chaos' }).hero;
  assert.equal(on.state.act.some((/** @type {any} */ a) => a.id === 'tides-of-chaos'), true);
  for (const cmd of [{ t: 'rest.long' }, { t: 'rest.short' }, { t: 'time.pass', min: 1 }]) {
    assert.equal((go(on, cmd).hero.state.act || []).some((/** @type {any} */ a) => a.id === 'tides-of-chaos'), false, cmd.t);
  }
  // в бою ход не съедает взятое: бросок ещё впереди
  const fight = go(all(h, FIGHT), { t: 'use', act: 'tides-of-chaos' }).hero;
  assert.equal(go(fight, { t: 'turn.end' }).hero.state.act.some((/** @type {any} */ a) => a.id === 'tides-of-chaos'), true);
});

test('«Источник вдохновения»: запас зовётся «после любого отдыха», часть единиц чародея названа числом (ПМ-11)', () => {
  assert.deepEqual(D(hero('bard', 4, 'lore')).res['bardic-inspiration'].on, 'long');
  assert.ok([].concat(D(hero('bard', 5, 'lore')).res['bardic-inspiration'].on).includes(/** @type {never} */ ('short')));
  assert.match(backWords(D(hero('sorcerer', 20, 'wild-magic')).res['sorcery-points']), /после короткого только 4/);
});

test('«Быстрые заклинания»: плитка и окно зовут действие бонусным, пока волна действует (ПМ-10)', () => {
  const h = hero('sorcerer', 5, 'wild-magic');
  assert.equal(costNow(D(h), 'action'), 'action');
  h.state.act = [{ id: 'surge-27', src: 'act', left: '1 min' }];
  assert.deepEqual(['action', 'bonus', 'reaction'].map((t) => costNow(D(h), t)), ['bonus', 'bonus', 'reaction']);
});

test('вялость после Ускорения проходит сама: отказ зовёт закончить ход (ПМ-9)', () => {
  const h = all(hero('fighter', 5, 'champion'), [...FIGHT, { t: 'eff.add', gift: 'haste-tail' }]);
  const r = no(h, { t: 'use', act: 'dash' });
  assert.match(r.n, /Это пройдёт в конце вашего следующего хода. Закончите ход/);
  assert.equal(r.go, 'turn.end');
});

test('отдых называет заряды вещей, облик, призванных и временные хиты (ОЩ-50, 51)', () => {
  const h = hero('wizard', 20, 'school-of-evocation');
  h.bag = { ...(h.bag || {}), items: [...(h.bag?.items || []), { uid: 'st', id: 'staff-of-power', ch: 9, eq: 'main', att: true }] };
  h.state.hp = { ...h.state.hp, temp: 12 };
  const g = restGain(ctxOf(h), 'long');
  assert.ok(g.back.some((w) => /^заряды: .*Посох силы/.test(w)), g.back.join());
  assert.ok(g.ends.includes('временные хиты 12'), g.ends.join());
  const d = hero('druid', 14, 'circle-of-the-land');
  d.state.form = { id: 'brown-bear', via: 'wild-shape', hp: { cur: 34, temp: 0 }, left: '7 h' };
  assert.deepEqual(restGain(ctxOf(d), 'long').ends, ['облик «Бурый медведь»']);
  assert.deepEqual(endsOf(ctxOf(d), { sum: [{ uid: 'a', id: 'wolf' }], cond: [{ id: 'poisoned' }] }, {}).length, 2);
  // окно остаётся, только если есть что прочесть
  const gone = go(d, { t: 'time.pass', min: 480 }), calm = go(d, { t: 'time.pass', min: 1 });
  assert.notEqual(leaveAfter({ t: 'time.pass' }, gone, false, undefined, undefined), LEAVE);
  assert.equal(leaveAfter({ t: 'time.pass' }, calm, false, undefined, undefined), LEAVE);
});

test('пыль пикси спрашивает, на кого; на другого героя не поднимает (ОЩ-190)', () => {
  const h = hero('fighter', 5, 'champion');
  h.bag.items.push({ uid: 'px', id: 'pixie-dust' });
  assert.deepEqual(no(h, { t: 'use', act: 'pixie-dust-use' }).need?.from, [true, false]);
  const fly = (/** @type {boolean} */ self) => D(go(h, { t: 'use', act: 'pixie-dust-use', opts: { self } }).hero).speed.fly || 0;
  assert.deepEqual([fly(true), fly(false)], [30, 0]);
});

test('ячейка договора старше круга заклинания: плитка колдуна обещает её кости (ПМ-8)', () => {
  const w = ctxOf(hero('warlock', 7, 'hexblade')), s = ctxOf(hero('wizard', 7, 'school-of-evocation')), rec = rules.spells.get('shatter');
  w.sheet.spells.push({ id: 'shatter', cls: 'warlock', lvl: 2 });
  assert.equal(spellGist(s, rec), '3к8 звук');
  assert.equal(spellGist(s, rec, 4), '5к8 звук');
  assert.equal(castLvl(w, rec) >= 2, true);
});

test('«Судьба веретена» ждёт урона и от заклинания со спасброском (ОЩ-189)', () => {
  const h = HEROES.fiendlock.make();
  h.bag.items.push({ uid: 'sp', id: 'spindle-of-fate', eq: 'off', att: true });
  h.state.foes = [{ id: 'f1', n: 'Враг' }];
  const on = go(h, { t: 'use', act: 'spindle-of-fate-p1', opts: { foe: 'f1' } }).hero;
  const g = (/** @type {string} */ foe) => JSON.stringify(markGain(on, { with: 'hellish-rebuke', foe }, rules));
  assert.match(g('f1'), /1d6/);
  assert.doesNotMatch(g('other'), /1d6/);
});

test('чужая концентрация и «Ярость»: ядро называет причину, по которой экран и спрашивает (ПВ-14)', () => {
  const h = hero('barbarian', 5, 'berserker');
  h.state.conc = { id: 'create-bonfire' };
  h.state.act = [{ id: 'create-bonfire', src: 'spell', conc: true, left: '1 min' }];
  const r = go(all(h, FIGHT), { t: 'use', act: 'rage' });
  assert.deepEqual([r.hero.state.conc, r.out.concWhy], [null, 'no-conc']);
});

test('ушёл последний, кого держала концентрация: она свободна, а пока кто-то есть — держится (ОЩ-191)', () => {
  const h = hero('druid', 9, 'circle-of-the-moon');
  h.state.conc = { id: 'conjure-animals' };
  h.state.act = [{ id: 'conjure-animals', src: 'spell', conc: true, left: '1 h', slot: 3 }];
  h.state.sum = ['s1', 's2'].map((uid) => ({ uid, id: 'wolf', via: 'conjure-animals', slot: 3, hp: { cur: 11 }, turn: 'own-init', order: 'none' }));
  const one = go(h, { t: 'summon.hurt', uid: 's1', n: 30, type: 'fire' }).hero;
  assert.equal(one.state.conc?.id, 'conjure-animals');
  assert.equal(go(one, { t: 'summon.hurt', uid: 's2', n: 30, type: 'fire' }).hero.state.conc, null);
});
