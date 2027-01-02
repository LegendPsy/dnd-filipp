// Оставшиеся мелочи слов и существ (ОЩ-68, 78, 105, 193, 211, 212, ПВ-12, ПВ-18; 2027-01-02): по проверке на причину.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { kindWords } from '../../engine/ui/words.js';
import { itemHero } from '../helpers/item-hero.js';
import { rogueHero } from '../helpers/rogues.js';
import { monkHero } from '../helpers/monks.js';
import { fighterHero } from '../helpers/fighters.js';
import { soulHero, stalkerHero } from '../helpers/feature-heroes.js';

const real = rules2014();
const IMM = { id: 'test-cold-proof', n: 'Ледяной камень', book: 'dmg', cat: 'wondrous', when: 'carried', mods: [{ k: 'imm.cold' }] };
const rules = makeRules({ ...real, items: [...real.items, IMM] });
const sheet = (/** @type {any} */ h) => derive(h, rules);
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  return r;
};
const asks = (/** @type {any} */ info) => JSON.stringify(info.hints || []);

test('ОЩ-211: маска при готовом иммунитете лечит на половину урона, без него только гасит', () => {
  for (const mask of ['white-dragon-mask', 'mask-of-the-dragon-queen']) {
    const bare = itemHero(mask, { state: {} });
    assert.deepEqual(sheet(bare).defense.absorb, [], mask);
    const h = itemHero(mask, { more: [{ uid: 'im', id: IMM.id }] });
    h.state.hp.cur = 20;
    assert.deepEqual(sheet(h).defense.absorb, ['cold'], mask);
    const r = run(h, { t: 'hp.damage', n: 30, type: 'cold' });
    assert.equal(r.hero.state.hp.cur, 35, mask);
    assert.equal(r.out.def.back, 15);
  }
});

test('ОЩ-211: у маски королевы выбирают свойства одной из пяти масок', () => {
  const id = 'mask-of-the-dragon-queen';
  const r = run(itemHero(id), { t: 'use', act: sheet(itemHero(id)).acts.find((/** @type {any} */ a) => a.n === 'Особые свойства').id, opts: { way: 'blue' } });
  const acts = sheet(r.hero).acts.map((/** @type {any} */ a) => a.id);
  assert.ok(acts.includes(`${id}-shock`));
  assert.ok(!acts.includes(`${id}-burn`));
});

test('ОЩ-212: повязка пройдохи снимает вопрос о солнце', () => {
  const h = itemHero('dagger', { more: [] });
  h.build.race = 'elf'; h.build.sub = 'drow';
  const q = /** @type {any} */ ({ kind: 'skill', skill: 'perception' });
  assert.match(asks(rollInfo(sheet(h), q)), /light:sun/);
  h.bag.items.push({ uid: 'kp', id: 'knaves-eye-patch', eq: 'worn', att: true });
  assert.doesNotMatch(asks(rollInfo(sheet(h), q)), /light:sun/);
});

test('ОЩ-68: о захвате спрашивает только Атлетика и Акробатика', () => {
  const h = itemHero('obsidian-flint-dragon-plate');
  const s = sheet(h);
  const has = (/** @type {any} */ q) => /vs:grapple/.test(asks(rollInfo(s, q)));
  assert.ok(has({ kind: 'skill', skill: 'athletics' }));
  assert.ok(has({ kind: 'check', ab: 'str' }));
  for (const q of [{ kind: 'skill', skill: 'history' }, { kind: 'check', ab: 'int' }, { kind: 'init' }]) assert.ok(!has(q), JSON.stringify(q));
});

test('ПВ-18: отрицательный модификатор к инициативе не навязан', () => {
  const at = (/** @type {any} */ h, /** @type {string} */ ab, /** @type {number} */ v) => { h.build.base[ab] = v; return sheet(h).init.v ?? sheet(h).init; };
  assert.equal(at(rogueHero(5, 'swashbuckler'), 'cha', 6), at(rogueHero(5, 'thief'), 'cha', 6));
  assert.equal(at(stalkerHero(5), 'wis', 6), at(stalkerHero(5), 'wis', 8));
});

test('ОЩ-78: прибавка к прыжку с разбега и слова о прыжке стоят в записях', () => {
  const s = sheet(fighterHero('champion', { n: 7 }));
  assert.ok(s.changes.get('jump.run', undefined, s.hpOk).some((/** @type {any} */ e) => s.valueOf(e) === Math.max(0, s.mod.str)));
  const t = sheet(rogueHero(5, 'thief'));
  assert.ok(t.changes.get('jump.run', undefined, t.hpOk).some((/** @type {any} */ e) => t.valueOf(e) === Math.max(0, t.mod.dex)));
  assert.ok(rules.spells.get('jump').eff.mods.some((/** @type {any} */ m) => m.k === 'say.speed'));
});

test('ОЩ-105: вид существа словами согласован', () => {
  assert.equal(kindWords('small', 'fey'), 'Маленькая фея');
  for (const c of real.creatures) assert.ok(kindWords(c.size, c.type).length > 5, c.id);
});

test('ПВ-12: бросок называет, откуда прибавка', () => {
  const m = monkHero('way-of-the-open-hand', { n: 5 });
  const r = run(m, { t: 'hp.damage', n: 20, type: 'pierce', dodge: true, by: 'deflect-missiles' });
  const e = r.hero.log.find((/** @type {any} */ x) => x.of === 'deflect-missiles');
  assert.ok(e.parts.some((/** @type {any} */ p) => p.n === 'уровень в классе «Монах»' && p.v === 5), JSON.stringify(e.parts));
  assert.ok(!e.parts.some((/** @type {any} */ p) => /другие/.test(p.n)));
  const a = run(soulHero(9), { t: 'attack', with: 'psychic-blade' }, [5]);
  const id = a.hero.log.findLast((/** @type {any} */ x) => x.kind === 'attack').id;
  const b = run(a.hero, { t: 'use', act: 'homing-strikes', opts: { roll: id } }, [4]);
  const got = b.hero.log.find((/** @type {any} */ x) => x.id === id);
  assert.ok(got.parts.some((/** @type {any} */ p) => p.n === 'Самонаводящиеся удары' && p.v === 4), JSON.stringify(got.parts));
  assert.equal(got.parts.reduce((/** @type {number} */ n, /** @type {any} */ p) => n + p.v, 0), got.mod);
});
