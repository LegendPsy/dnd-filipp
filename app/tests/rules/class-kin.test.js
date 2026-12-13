// Дрейк Наездника на дрейке и эхо Рыцаря эха — настоящие призванные (проверка механик 2026-12-13, пункт 3).
// Дрейк («Сокровищница драконов Физбана», с. 15): КД 14 + БМ, хиты 5 + 5 × уровень следопыта, укус +3 + БМ, 1к6 + БМ
// колющего; спасброски Ловкости +1 + БМ, Мудрости +2 + БМ; иммунитет к виду сущности; Наполненные удары реакцией 1к6;
// с 7 уровня Средний, летает, возит хозяина, укус +1к6 сущности, хозяин сопротивляется сущности; с 15 Большой, +2к6.
// Эхо («Справочник по Эксандрии», с. 183): КД 14 + БМ, 1 хит, иммунитет к состояниям, спасброски как у воина;
// с 18 уровня (Легион единого) два эха сразу. Плюс спасброски и проверки призванных кнопкой (ядро summon.save/check).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** Герой подкласса sub класса cls на уровне L. @param {string} sub @param {string} cls @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, cls, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls, prefer);
  return out;
}

/** Цепочка команд; k — что «выпадает» (число − 1 на любой кости). @param {any} h @param {any[]} cmds @param {number} [k] */
function run(h, cmds, k = 0) {
  let hero = h;
  /** @type {any} */
  let last = null;
  for (const cmd of cmds) {
    last = apply(hero, cmd, rules, { src: () => k });
    assert.equal(last.no ?? null, null, `${cmd.t}: ${last.no?.n}`);
    hero = last.hero;
  }
  return { hero, out: last.out, events: last.events, sum: derive(hero, rules).sum, sh: derive(hero, rules) };
}
const RANGER = { 'ranger-hide-pick': 'natures-veil' };

test('Дрейк 3 уровня: спрашивает сущность, цифры от бонуса мастерства и уровня следопыта', () => {
  const h = at('drakewarden', 'ranger', 3, RANGER);
  const no = apply(h, { t: 'use', act: 'drake-companion' }, rules).no;
  assert.equal(no?.need?.field, 'pick.drake-essence-3');
  assert.deepEqual(no.need.from, ['drake3-acid', 'drake3-cold', 'drake3-fire', 'drake3-elec', 'drake3-poi']);
  const r = run(h, [{ t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-3': 'drake3-fire' } } }]);
  const d = r.sum[0];
  const pb = r.sh.pb;
  assert.equal(d.id, 'drake-companion');
  assert.equal(d.size, 'small');
  assert.equal(d.ac, 14 + pb);
  assert.equal(d.hp.max, 5 + 5 * 3);
  assert.equal(d.saves.dex, 1 + pb);
  assert.equal(d.saves.wis, 2 + pb);
  assert.equal(d.saves.str, 3, 'Сила 16 без владения');
  assert.deepEqual(d.imm, ['fire']);
  assert.equal(d.turn, 'after-me');
  assert.equal(d.order, 'bonus');
  assert.equal(d.mount, false);
  assert.deepEqual(d.speed, { walk: 40 });
  const bite = d.attacks.find((/** @type {any} */ a) => a.n === 'Укус');
  assert.equal(bite.hit, 3 + pb);
  assert.equal(bite.dmg.length, 1);
  const inf = d.acts.find((/** @type {any} */ a) => a.n === 'Наполненные удары');
  assert.equal(inf.cost, 'reaction');
  assert.equal(inf.dmg[0].t, 'fire', 'вид урона — сущность');
  assert.ok(!/\+/.test(inf.dmg[0].d), `Наполненные удары без прибавок: ${inf.dmg[0].d}`);
  // Наполненные удары бросают ровно 1к6
  const u = run(r.hero, [{ t: 'summon.use', uid: d.uid, act: 'drake3-infused' }], 3);
  const roll = u.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');
  assert.equal(roll.total, 4);
  assert.deepEqual(roll.tags, ['fire']);
  // второй призыв (за ячейку) прогоняет первого
  const again = run(r.hero, [{ t: 'use', act: 'drake-companion', opts: { alt: true, slot: 1, pick: { 'drake-essence-3': 'drake3-cold' } } }]);
  assert.equal(again.sum.length, 1);
  assert.deepEqual(again.sum[0].imm, ['cold']);
});

test('Дрейк 7 и 15 уровня: растёт, летает, возит, укус с сущностью, хозяин сопротивляется', () => {
  const h7 = at('drakewarden', 'ranger', 7, RANGER);
  const r7 = run(h7, [{ t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-7': 'drake7-elec' } } }]);
  const d7 = r7.sum[0];
  assert.equal(d7.id, 'drake-companion-7');
  assert.equal(d7.size, 'medium');
  assert.deepEqual(d7.speed, { walk: 40, fly: 40 });
  assert.equal(d7.mount, true);
  assert.equal(d7.hp.max, 5 + 5 * 7);
  const bite = d7.attacks[0];
  assert.equal(bite.dmg.length, 2);
  assert.equal(bite.dmg[1].t, 'elec');
  // хозяин сопротивляется электричеству, пока дрейк рядом
  const resOf = (/** @type {any} */ sh) => JSON.stringify(sh.resist ?? {});
  const hurt = run(r7.hero, [{ t: 'hp.damage', n: 10, type: 'elec' }]);
  assert.equal(hurt.hero.state.hp.cur, derive(r7.hero, rules).hp.max - 5, `сопротивление: ${resOf(r7.sh)}`);
  // верхом можно
  const ride = run(r7.hero, [{ t: 'summon.ride', uid: d7.uid }]);
  assert.equal(ride.sum[0].turn, 'my-turn');
  // дрейк ушёл — сопротивления нет
  const gone = run(r7.hero, [{ t: 'summon.end', uid: d7.uid }, { t: 'hp.damage', n: 10, type: 'elec' }]);
  assert.equal(gone.hero.state.hp.cur, derive(r7.hero, rules).hp.max - 10);

  const h15 = at('drakewarden', 'ranger', 15, RANGER);
  const r15 = run(h15, [{ t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-15': 'drake15-acid' } } }]);
  assert.equal(r15.sum[0].id, 'drake-companion-15');
  assert.equal(r15.sum[0].size, 'large');
  assert.match(r15.sum[0].attacks[0].dmg[1].d, /^2/);
});

test('Эхо: призыв бонусным действием, 1 хит, спасброски как у воина, проверок не делает', () => {
  const h = at('echo-knight', 'fighter', 3);
  const r = run(h, [{ t: 'use', act: 'manifest-echo' }]);
  const e = r.sum[0];
  assert.equal(e.id, 'echo');
  assert.equal(e.ac, 14 + r.sh.pb);
  assert.equal(e.hp.max, 1);
  assert.equal(e.noCheck, true);
  assert.ok(e.cimm.includes('prone') && e.cimm.includes('charmed'));
  // спасбросок Силы эха = спасбросок Силы воина
  const s = run(r.hero, [{ t: 'summon.save', uid: e.uid, ab: 'str' }], 9);
  assert.equal(s.out.save.total, 10 + r.sh.saves.str.v);
  assert.equal(apply(r.hero, { t: 'summon.check', uid: e.uid, skill: 'perception' }, rules).no?.n.includes('проверок не делает'), true);
  // любой урон его уничтожает
  const hit = run(r.hero, [{ t: 'summon.hurt', uid: e.uid, n: 3 }]);
  assert.equal(hit.sum.length, 0);
  // новое эхо прогоняет старое
  const two = run(r.hero, [{ t: 'use', act: 'manifest-echo' }]);
  assert.equal(two.sum.length, 1);
  // 18 уровень: два эха сразу
  const h18 = at('echo-knight', 'fighter', 18);
  assert.equal(run(h18, [{ t: 'use', act: 'manifest-echo' }]).sum.length, 2);
});

test('Проверка призванного: навык с бонусом мастерства спутника, острые чувства дают преимущество', () => {
  const h = at('drakewarden', 'ranger', 3, RANGER);
  const r = run(h, [{ t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-3': 'drake3-fire' } } }]);
  const uid = r.sum[0].uid;
  // Мудрость 14 (+2), навыка Восприятия у дрейка нет — просто модификатор
  const c = run(r.hero, [{ t: 'summon.check', uid, skill: 'perception' }], 9);
  assert.equal(c.out.check.total, 12);
  // спасбросок Ловкости с бонусом мастерства
  const s = run(r.hero, [{ t: 'summon.save', uid, ab: 'dex', dc: 10 + 1 + r.sh.pb }], 9);
  assert.equal(s.out.save.total, 10 + 1 + r.sh.pb);
  assert.equal(s.out.save.ok, true);
  // волк (Острые чувства: слух и нюх) с бонусом мастерства спутника: Восприятие +3 + БМ, на нюх — с преимуществом
  const w = run(r.hero, [{ t: 'summon.add', creature: 'wolf', via: 'drake-companion' }]);
  const wolf = w.sum.find((/** @type {any} */ x) => x.id === 'wolf');
  assert.deepEqual(wolf.keen.sort(), ['hear', 'smell']);
  assert.equal(wolf.skills.perception, 3 + r.sh.pb);
  const nose = run(w.hero, [{ t: 'summon.check', uid: wolf.uid, skill: 'perception', sense: 'smell' }], 9);
  assert.equal(nose.out.check.total, 10 + 3 + r.sh.pb);
  assert.deepEqual(nose.out.check.why, ['Острые чувства']);
  const eyes = run(w.hero, [{ t: 'summon.check', uid: wolf.uid, skill: 'perception', sense: 'sight' }], 9);
  assert.equal(eyes.out.check.why, undefined);
});
