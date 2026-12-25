// Последняя сверка умений классов и их вариантов (шаг 3а): то, что нашлось и исправлено. Числа из книг, страницы — английских изданий 2014.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());
const D = (/** @type {any} */ h) => /** @type {any} */ (derive(h, rules));

/**
 * Герой класса cls уровня n: характеристики 14, picks раздаются по уровням по порядку, вещи [id, куда надето].
 * @param {string} cls @param {number} n @param {string|null} [sub] @param {{picks?: Record<string, string[]>, items?: any[], score?: any}} [o]
 */
function hero(cls, n, sub = null, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  if (sub) h.build.lv[/** @type {any} */ (rules.classes.get(cls)).sub.at - 1].sub = sub;
  const left = structuredClone(o.picks || {});
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => {
    for (const d of q) if (left[d.id]?.length) h.build.lv[i].picks[d.id] = left[d.id].splice(0, d.n);
  });
  h.bag.items = (o.items || []).map(([id, eq], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}) }));
  h.state.hp.cur = D(h).hp.max;
  return h;
}
/** Команды подряд, отказ — ошибка. vals — что выпадет на костях. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  let cur = h;
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(cur, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || ''}: ${r.no?.n}`);
    cur = r.hero;
  }
  return cur;
}
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const row = (/** @type {any} */ h, /** @type {string} */ uid) => D(h).attacks.find((/** @type {any} */ a) => a.uid === uid && a.kind === 'weapon');

test('Рывок (PHB 192): ещё одна скорость, второй Рывок — ещё одна, а не вдвое от удвоенной', () => {
  let h = hero('rogue', 2);
  const base = D(h).speed.walk;
  h = run(h, [...FIGHT, use('dash')]);
  assert.equal(D(h).speed.walk, base * 2);
  h = run(h, [use('cunning-dash')]);
  assert.equal(D(h).speed.walk, base * 3, 'Рывок действием и бонусным действием');
  let m = hero('monk', 2);
  const mb = D(m).speed.walk;
  m = run(m, [...FIGHT, use('step-of-the-wind-dash')]);
  assert.equal(D(m).speed.walk, mb * 2, 'Поступь ветра: вместе с прибавкой монаха');
  assert.equal(D(run(m, [{ t: 'turn.end' }])).speed.walk, mb, 'до конца хода');
});

test('стартовый набор: 20 стрел у следопыта (PHB 90) и плута (PHB 95)', () => {
  for (const c of ['ranger', 'rogue']) assert.match(JSON.stringify(rules.classes.get(c)?.equip), /"id":"arrow","n":20/, c);
});

test('Усовершенствованная кара (PHB 85): попадание рукопашным оружием, брошенным тоже; не кулаком и не луком', () => {
  const h = hero('paladin', 11, null, { items: [['handaxe', 'main'], ['longbow']] });
  const mod = /** @type {any} */ (rules.features.get('improved-divine-smite')).f.mods?.[0] ?? /** @type {any} */ (rules.features.get('improved-divine-smite')).f.acts?.[0];
  assert.match(mod.if, /melee\|throw/);
  assert.ok(D(h).attacks.length);
});

test('Дуэлянт (PHB 72): +2 и когда рукопашное оружие метают', () => {
  const h = hero('fighter', 1, null, { picks: { 'fighter-style': ['dueling'] }, items: [['handaxe', 'main']] });
  const plain = hero('fighter', 1, null, { picks: { 'fighter-style': ['defense'] }, items: [['handaxe', 'main']] });
  const k = (/** @type {any} */ x) => [row(x, 'w0').dmg, row(x, 'w0').throw.dmg];
  assert.deepEqual(k(plain), ['1d6 + 2', '1d6 + 2']);
  assert.deepEqual(k(h), ['1d6 + 4', '1d6 + 4']);
});

test('Алмазная душа (PHB 79): владение и спасбросками от смерти', () => {
  assert.equal(rollInfo(D(hero('monk', 13)), { kind: 'death' }).mod, 0);
  assert.equal(rollInfo(D(hero('monk', 14)), { kind: 'death' }).mod, 5);
});

test('Зубы огненной змеи (PHB 81): безоружный удар достаёт на 10 футов дальше и жжёт', () => {
  let h = hero('monk', 3, 'way-of-the-four-elements', { picks: { 'elemental-disciplines': ['fangs-of-the-fire-snake'] } });
  const fist = (/** @type {any} */ x) => { const a = D(x).attacks.find((/** @type {any} */ y) => y.kind === 'unarmed'); return [a.reach, a.t]; };
  assert.deepEqual(fist(h), [5, 'blunt']);
  h = run(h, [...FIGHT, use('fangs-of-the-fire-snake')]);
  assert.deepEqual(fist(h), [15, 'fire']);
  assert.deepEqual(fist(run(h, [{ t: 'turn.end' }])), [5, 'blunt']);
});

test('приёмы: выпавшее идёт к КД само. Уход в движении (PHB 74) до конца хода, Подмена (TCE 42) до начала следующего', () => {
  const h = hero('fighter', 3, 'battle-master', { picks: { maneuvers: ['evasive-footwork', 'bait-and-switch', 'rally'] } });
  const ac = D(h).ac;
  const at = run(h, FIGHT);
  const a = run(at, [use('man-evasive-footwork')], [6]);
  assert.equal(D(a).ac, ac + 6);
  assert.equal(D(run(a, [{ t: 'turn.end' }])).ac, ac);
  const b = run(at, [use('man-bait-and-switch', { self: true })], [5]);
  assert.equal(D(b).ac, ac + 5);
  const off = run(b, [{ t: 'turn.end' }]);
  assert.equal(D(off).ac, ac + 5, 'чужие ходы — ещё держится');
  assert.equal(D(run(off, [{ t: 'turn.start' }])).ac, ac);
});

test('Защитный взмах барда мечей (XGE 15): кость и к урону, и к КД до начала следующего хода', () => {
  const h = hero('bard', 3, 'swords', { items: [['longsword', 'main']] });
  const ac = D(h).ac;
  const a = run(run(h, FIGHT), [use('defensive-flourish', { uid: 'w0' })], [4]);
  assert.equal(D(a).ac, ac + 4);
});

test('руны (TCE 44): Холм и Буря — с 7 уровня воина', () => {
  for (const id of ['hill-rune', 'storm-rune']) assert.equal(/** @type {any} */ (rules.options.get(id)).lvl, 7, id);
  for (const id of ['cloud-rune', 'fire-rune', 'frost-rune', 'stone-rune']) assert.equal(/** @type {any} */ (rules.options.get(id)).lvl, undefined, id);
  const fire = /** @type {any} */ (rules.options.get('fire-rune')).acts.find((/** @type {any} */ a) => a.eff?.acts);
  assert.deepEqual(fire.eff.acts[0].dmg, [{ d: '2d6', t: 'fire' }], 'опутанная цель: 2к6 огнём в начале каждого хода');
});

test('вливания в оружие (TCE 21–22): прибавка сама ложится только на это оружие, и оно волшебное', () => {
  const h = hero('artificer', 10, null, { picks: { 'artificer-infusions': ['enhanced-weapon', 'returning-weapon', 'repeating-shot', 'enhanced-defense', 'radiant-weapon'] }, items: [['handaxe', 'main'], ['light-crossbow', 'off']] });
  const was = row(h, 'w0');
  let r = run(h, [use('infuse-returning-weapon', { uid: 'w0' })]);
  let now = row(r, 'w0');
  assert.deepEqual([now.hit - was.hit, now.magic, now.returns], [1, true, true]);
  assert.equal(row(r, 'w1')?.hit, row(h, 'w1')?.hit, 'другое оружие не меняется');
  r = run(h, [use('infuse-enhanced-weapon', { uid: 'w0' })]);
  now = row(r, 'w0');
  assert.deepEqual([now.hit - was.hit, now.dmg, now.magic, now.returns], [2, '1d6 + 4', true, undefined], 'с 10 уровня +2');
  const no = /** @type {any} */ (apply(h, use('infuse-returning-weapon', { uid: 'w1' }), rules, {}));
  assert.ok(no.no, 'арбалет — не метательное оружие');
});

test('копия волшебной вещи (TCE 22): вещь появляется в «Предметах», настроена, а с концом вливания исчезает', () => {
  const h = hero('artificer', 2, null, { picks: { 'artificer-infusions': ['replicate-bag-of-holding', 'replicate-goggles-of-night', 'enhanced-defense', 'enhanced-weapon'] } });
  let r = run(h, [use('infuse-replicate-bag-of-holding')]);
  assert.deepEqual(r.bag.items.map((/** @type {any} */ x) => x.id), ['bag-of-holding']);
  r = run(r, [use('infuse-replicate-goggles-of-night')]);
  assert.equal(r.bag.items.length, 2);
  r = run(r, [use('infuse-enhanced-defense', { self: true })]);
  assert.deepEqual(r.bag.items.map((/** @type {any} */ x) => x.id), ['goggles-of-night'], 'на 2 уровне две вещи: самая старая копия исчезла');
  for (const o of rules2014().options.filter((/** @type {any} */ x) => x.id.startsWith('replicate-'))) {
    const it = /** @type {any} */ (rules.items.get(o.acts[0].eff.gives));
    assert.ok(it, o.id);
    assert.equal(!!it.magic?.attune, /нужна настройка/.test(o.note), `${o.id}: настройка`);
  }
});

test('оружие договора (PHB 107, XGE 57): владение, волшебное, +1 только без своей прибавки; Пожиратель жизни узнаёт его сам', () => {
  const picks = { 'pact-boon': ['pact-of-the-blade'], invocations: ['devils-sight', 'mask-of-many-faces', 'improved-pact-weapon', 'thirsting-blade', 'agonizing-blast', 'lifedrinker'] };
  const h = hero('warlock', 12, null, { picks, items: [['longsword', 'main'], ['shortsword', 'off']], score: { cha: 18 } });
  const was = row(h, 'w0');
  const r = run(h, [use('pact-weapon', { uid: 'w0' })]);
  const now = row(r, 'w0');
  assert.deepEqual([was.prof, now.prof, now.magic], [false, true, true]);
  assert.equal(now.hit - was.hit, 4 + 1);
  assert.equal(now.dmg, '1d8 + 3');
  const on = (/** @type {string} */ uid) => offers(run(r, FIGHT), /** @type {any} */ ({ t: 'my-hit', with: row(r, uid).with, uid }), rules).list.some((/** @type {any} */ x) => x.id === 'lifedrinker');
  assert.deepEqual([on('w0'), on('w1')], [true, false]);
  // у меча своя прибавка: ещё +1 не прибавляется
  assert.match(JSON.stringify(rules.acts.get('pact-weapon')), /own:improved-pact-weapon & !bonus/);
});

test('Плащ мух (XGE 56): Запугивание с преимуществом, остальные проверки Харизмы с помехой; яд — модификатор Харизмы', () => {
  const h = hero('warlock', 5, null, { picks: { invocations: ['devils-sight', 'mask-of-many-faces', 'cloak-of-flies'] }, score: { cha: 18 } });
  const s = D(run(h, [use('cloak-of-flies')]));
  const adv = (/** @type {any} */ q) => rollInfo(s, q).adv;
  assert.equal(adv({ kind: 'skill', skill: 'intimidation' }), 1);
  assert.equal(adv({ kind: 'skill', skill: 'persuasion' }), -1);
  assert.equal(adv({ kind: 'check', ab: 'cha' }), -1);
  assert.equal(adv({ kind: 'skill', skill: 'stealth' }), 0);
  assert.equal(s.acts.find((/** @type {any} */ a) => a.id === 'cloak-of-flies-poison').dmg[0].d, '4');
});

test('Дар вечноживущих (XGE 56): при фамильяре любые кости лечения героя — наибольшие: и зелье, и кость хитов', () => {
  const h = hero('warlock', 5, null, { picks: { 'pact-boon': ['pact-of-the-chain'], invocations: ['devils-sight', 'mask-of-many-faces', 'gift-of-the-ever-living-ones'] }, items: [['potion-of-healing']] });
  h.state.hp.cur = 1;
  const plain = run(h, [use('potion-of-healing-use', { self: true })], [1, 1]);
  assert.equal(plain.state.hp.cur, 5, 'без фамильяра: 2к4 + 2 как выпало');
  h.state.sum = [{ uid: 's1', id: 'owl', via: 'find-familiar', hp: { cur: 1, max: 1 } }];
  const r = run(h, [use('potion-of-healing-use', { self: true })], [1, 1]);
  assert.equal(r.state.hp.cur, 11);
  assert.equal(run(r, [{ t: 'rest.short', hd: 1 }], [1]).state.hp.cur, 11 + 8 + D(r).mod.con);
});

test('Неутомимый следопыт (TCE 57): временные хиты 1к8 + Мудрость, не меньше 1', () => {
  const act = /** @type {any} */ (rules.acts.get('tireless'))?.a;
  assert.equal(act.thp, 'max(1, 1d8 + mod.wis)');
});

test('Спиритический медиум (VRGR 31): преимущество на Магию и Религию о духах — подсказка с вопросом', () => {
  const o = /** @type {any} */ (rules.options.get('vrgr-spirit-medium'));
  assert.deepEqual(o.mods.map((/** @type {any} */ m) => [m.k, m.if]), [['adv.skill-arcana', 'vs:spirits'], ['adv.skill-religion', 'vs:spirits']]);
});
