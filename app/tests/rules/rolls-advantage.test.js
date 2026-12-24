// Преимущество, помеха и лишние к20 по книге 2014 (Алексей 2026-12-24: «множественные преимущества, непреимущества, где они
// работают, где нет, до, после»). Ожидания из SRD 5.1 («Advantage and Disadvantage») и описаний самих источников.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { boostModel } from '../../engine/ui/tray-boost.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/** Чародей 5 уровня с Палящим лучом и чертой «Везунчик». @param {any} [state] */
function sorc(state = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.lv = Array.from({ length: 5 }, () => ({ cls: 'sorcerer', hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  h.build.lv[0].sub = 'wild-magic';
  h.build.lv[3].picks.asi = { feat: 'lucky' };
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (/spells/.test(d.id) && i === 2) h.build.lv[i].picks[d.id] = ['scorching-ray']; });
  h.state.hp.cur = derive(h, rules).hp.max;
  Object.assign(h.state, state);
  return h;
}
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
function run(h, cmd, vals = [8]) {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => vals[i++ % vals.length] - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  return r;
}
const RAYS = { t: 'cast', spell: 'scorching-ray', slot: 2 };
/** Каким полетел каждый луч: 1 преимущество, −1 помеха, 0 обычный. @param {any} h @param {any} [more] */
const rays = (h, more = {}) => {
  const list = run(h, { ...RAYS, ...more }).events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'attack');
  for (const e of list) assert.equal(e.dice.length, e.adv ? 2 : 1, 'к20 всегда один или два');
  return list.map((/** @type {any} */ e) => e.adv || 0);
};
/** Герой с целью в бою. @param {string} [cond] @param {any} [state] */
const withFoe = (cond, state) => {
  let h = run(sorc(state), { t: 'foe.add', n: 'Огр' }).hero;
  const foe = h.state.foes[0].id;
  if (cond) h = run(h, { t: 'foe.cond', foe, id: cond }).hero;
  return { h, foe };
};
const on = (/** @type {string} */ id, /** @type {any} */ more = {}) => ({ act: [{ id, src: 'act', left: 'roll', opts: { self: true }, ...more }] });

test('источник на все атаки действует на каждый луч, «следующая атака» — только на первый', () => {
  const all = [1, 1, 1], first = [1, 0, 0];
  assert.deepEqual(rays(sorc()), [0, 0, 0]);
  assert.deepEqual(rays(sorc(), { adv: 1 }), all, 'слово мастера про цель');
  for (const c of ['invisible']) assert.deepEqual(rays(sorc({ cond: [{ id: c }] })), all, c);
  for (const c of ['poisoned', 'prone', 'blinded', 'restrained']) assert.deepEqual(rays(sorc({ cond: [{ id: c }] })), [-1, -1, -1], c);
  assert.deepEqual(rays(sorc({ act: [{ id: 'foresight', src: 'spell', left: '8 h', opts: { self: true } }] })), all, 'Предвидение');
  assert.deepEqual(rays(sorc(on('tides-of-chaos'))), first, 'Поток хаоса: один бросок');
  assert.deepEqual(rays(sorc({ insp: 1 }), { insp: true }), first, 'Вдохновение: один бросок');
  assert.deepEqual(rays(sorc({ act: [{ id: 'true-strike', src: 'spell', left: '1 min', opts: { self: true } }] }), { yes: ['target:chosen'] }), first, 'Меткий удар: первая атака');
  assert.deepEqual(rays(sorc({ act: [{ id: 'vicious-mockery', src: 'spell', left: 'roll', opts: { self: true } }] })), [-1, 0, 0], 'Злая насмешка: следующая атака');
});

test('отмеченная цель: её состояние действует на все лучи, Направляющий снаряд — на первый', () => {
  for (const c of ['restrained', 'blinded', 'paralyzed', 'stunned', 'unconscious']) {
    const { h, foe } = withFoe(c);
    assert.deepEqual(rays(h, { foe }), c === 'unconscious' ? [0, 0, 0] : [1, 1, 1], c);
  }
  for (const c of ['prone', 'invisible']) { const { h, foe } = withFoe(c); assert.deepEqual(rays(h, { foe }), [-1, -1, -1], c); }
  const { h, foe } = withFoe();
  h.state.act = [{ id: 'guiding-bolt', src: 'spell', left: '1 round', opts: { foe } }];
  assert.deepEqual(rays(h, { foe }), [1, 0, 0]);
  h.state.act = [{ id: 'faerie-fire', src: 'spell', left: '1 min', opts: { foes: [foe] } }];
  assert.deepEqual(rays(h, { foe }), [1, 1, 1], 'Огонь фей: каждая атака по цели');
  assert.equal(apply(h, { ...RAYS, foe: 'f99' }, rules, {}).no?.code, 'no-foe');
});

test('преимущества не складываются, одна помеха гасит любое их число', () => {
  const many = { cond: [{ id: 'invisible' }], act: [{ id: 'foresight', src: 'spell', left: '8 h', opts: { self: true } }] };
  assert.deepEqual(rays(sorc(many), { adv: 1 }), [1, 1, 1], 'три источника — всё равно два к20');
  assert.deepEqual(rays(sorc(many), { adv: -1 }), [0, 0, 0], 'два источника против одной помехи');
  // помеха на всех, Поток хаоса на первый: первый обычный, остальные с помехой
  assert.deepEqual(rays(sorc(on('tides-of-chaos')), { adv: -1 }), [0, -1, -1]);
});

test('Везунчик 2014: лишний к20, а не преимущество; одно очко на бросок; к20 выбирает игрок', () => {
  const h = sorc();
  const pts = (/** @type {any} */ x) => derive(x, rules).res['luck-points'].left;
  const atk = (/** @type {any} */ more, /** @type {number[]} */ vals) => run(h, { t: 'attack', with: 'scorching-ray', mode: 'hit', ...more }, vals).hero;
  // преимущество 4 и 9, удача 15: три к20, берётся любой
  for (const [adv, vals, kept] of /** @type {Array<[number, number[], number]>} */ ([[0, [4], 15], [1, [4, 9], 15], [-1, [4, 9], 15]])) {
    const a = atk(adv ? { adv } : {}, vals);
    const roll = a.log.at(-1).id;
    const use = { t: 'use', act: 'lucky-roll', opts: { roll } };
    const b = run(a, use, [15]).hero;
    const e = b.log.find((/** @type {any} */ x) => x.id === roll);
    assert.equal(e.dice.length, vals.length + 1);
    assert.equal(e.nat, kept, `преимущество ${adv}`);
    assert.equal(pts(b), 2);
    const t = run(b, { t: 'roll.take', roll, die: 0 }).hero;
    assert.equal(t.log.find((/** @type {any} */ x) => x.id === roll).nat, 4, 'можно взять и другой');
    assert.equal(apply(b, use, rules, { src: () => 0 }).no?.code, 'once', 'второе очко к тому же броску не тратят');
    assert.ok(!offers(b, { t: 'attack', with: 'scorching-ray', roll }, rules).list.some((x) => x.id === 'lucky-roll' && x.can), 'и не предлагается');
  }
  // до броска: очко уходит одному лучу
  const pre = run(run(h, { t: 'use', act: 'lucky-pre' }).hero, RAYS, [5, 6]).events.filter((/** @type {any} */ e) => e.kind === 'attack');
  assert.deepEqual(pre.map((/** @type {any} */ e) => e.dice.length), [2, 1, 1]);
  // после «мимо» исход известен: поздно
  assert.ok(!offers(atk({}, [4]), { t: 'miss', with: 'scorching-ray', roll: 'r1' }, rules).list.some((x) => x.id === 'lucky-roll'));
});

test('Везучий полурослика: единица перебрасывается один раз, при двух к20 — только один из них', () => {
  const h = sorc();
  h.build.race = 'halfling';
  h.build.sub = 'lightfoot';
  const e = (/** @type {any} */ more, /** @type {number[]} */ vals) => run(h, { t: 'roll.check', ab: 'str', ...more }, vals).hero.log.at(-1);
  assert.equal(e({}, [1, 12]).nat, 12);
  assert.equal(e({}, [1, 1, 12]).nat, 1, 'новое число остаётся');
  assert.equal(e({ adv: -1 }, [1, 13, 7]).nat, 7, 'пример из книги: 1 и 13, перебрасывают 1');
  assert.equal(e({ adv: 1 }, [1, 1, 5, 9]).nat, 5, 'две единицы: перебросить можно одну');
});

test('Драконье присутствие монаха (FTD): использование тратится, только если провал стал успехом', () => {
  const h = sorc();
  h.build.lv = Array.from({ length: 11 }, () => ({ cls: 'monk', hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  h.build.lv[2].sub = 'way-of-the-ascendant-dragon';
  const left = (/** @type {any} */ x) => derive(x, rules).res['draconic-presence'].left;
  const a = run(h, { t: 'roll.check', ab: 'cha', skill: 'persuasion' }, [2]).hero;
  const roll = a.log.at(-1).id;
  const b = run(a, { t: 'reroll', roll, via: 'draconic-presence' }, [3]).hero;
  assert.equal(left(b), 0);
  const back = offers(b, { t: 'fail-check', roll }, rules).list.find((x) => x.kind === 'back');
  assert.match(String(back?.n), /вернуть использование/);
  assert.equal(left(run(b, back?.cmd).hero), 1);
});

test('единица на к20 атаки: Везунчик предлагается (он меняет сам к20), прибавки к итогу — нет', () => {
  const h = sorc({ act: [{ id: 'bless', src: 'other', left: '1 min', opts: { self: true } }] });
  const a = run(h, { t: 'attack', with: 'scorching-ray', mode: 'hit' }, [1]).hero;
  const roll = a.log.at(-1).id;
  assert.ok(a.log.at(-1).fumble);
  const list = offers(a, { t: 'attack', with: 'scorching-ray', roll }, rules).list.filter((x) => x.can && !x.auto);
  assert.deepEqual(list.map((x) => x.id), ['lucky-roll']);
  const e = run(a, { t: 'use', act: 'lucky-roll', opts: { roll } }, [15]).hero.log.find((/** @type {any} */ x) => x.id === roll);
  assert.equal(e.nat, 15);
  assert.ok(!e.fumble, 'это больше не промах');
});

test('преимущество уже есть: второе не предлагается; с помехой предлагается, потому что гасит её', () => {
  const h = sorc({ insp: 1 });
  const cmd = { t: 'attack', with: 'scorching-ray', mode: 'hit' };
  const keys = (/** @type {any} */ x, /** @type {any} */ more = {}) => boostModel(rules, { cmd: { ...cmd, ...more }, base: { hero: x, past: [] }, on: [] })?.items.map((i) => i.key) || [];
  const has = (/** @type {string[]} */ k) => [k.includes('insp'), k.some((x) => x.startsWith('act:tides'))];
  assert.deepEqual(has(keys(h)), [true, true]);
  assert.deepEqual(has(keys(h, { adv: 1 })), [false, false], 'мастер сказал: преимущество');
  assert.deepEqual(has(keys(h, { adv: -1 })), [true, true], 'мастер сказал: помеха');
  const { h: f, foe } = withFoe('restrained', { insp: 1 });
  assert.deepEqual(has(keys(f, { foe })), [false, false], 'цель опутана');
});
