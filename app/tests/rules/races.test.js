// Расы 2014 как данные (тред E2): rules/2014/races/. Суммы увеличений сверены с книгами (dnd.su), переписаны руками.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, blankSorcerer, RACE_SPELLS } from './helpers.js';

const real = rules2014();
const races = real.races;

test('расы: ошибок формата нет, кроме ссылок на заклинания других классов', () => {
  const errs = checkRules(real).filter((e) => e.startsWith('race '));
  const bad = errs.filter((e) => !/заклинания «([^»]+)» нет$/.test(e));
  assert.deepEqual(bad, []);
  for (const e of errs) {
    const id = /заклинания «([^»]+)» нет$/.exec(e)?.[1] || '';
    assert.ok(RACE_SPELLS.includes(id), `«${id}» нужно внести или добавить в RACE_SPELLS`);
  }
});

test('расы: id не повторяются, у каждой есть название, книга и скорость', () => {
  const ids = races.map((/** @type {any} */ r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(races.length >= 50, `рас и вариантов: ${races.length}`);
  for (const r of races) {
    assert.ok(r.n && r.book && r.speed?.walk, r.id);
    const subIds = (r.subs || []).map((/** @type {any} */ s) => s.id);
    assert.equal(new Set(subIds).size, subIds.length, r.id);
  }
});

/** Сумма увеличений характеристик «раса + разновидность» по книге (PHB, VGM, MTF, GGR, ERLW, TOA). */
const SUM = {
  dwarf: [2, { mountain: 2, hill: 1 }], elf: [2, { high: 1, wood: 1, drow: 1 }], halfling: [2, { lightfoot: 1, stout: 1 }],
  dragonborn: [3], gnome: [2, { forest: 1, rock: 1 }], 'half-orc': [3], goliath: [3], tabaxi: [3], firbolg: [3],
  kenku: [3], lizardfolk: [3], triton: [3], bugbear: [3], goblin: [3], hobgoblin: [3], kobold: [2], 'yuan-ti-pureblood': [3],
  vedalken: [3], loxodon: [3], minotaur: [3], centaur: [3], leonin: [3], satyr: [3], grung: [3], tortle: [3], locathah: [3],
};

test('расы: суммы увеличений характеристик равны книге', () => {
  const total = (/** @type {any} */ a) => Object.values(a || {}).reduce((s, v) => s + /** @type {number} */ (v), 0);
  for (const [id, [base, subs]] of Object.entries(SUM)) {
    const r = races.find((/** @type {any} */ x) => x.id === id);
    assert.ok(r, id);
    if (!subs) { assert.equal(total(r.asi), base, id); continue; }
    for (const [sid, add] of Object.entries(subs)) {
      const s = r.subs.find((/** @type {any} */ x) => x.id === sid);
      assert.ok(s, `${id}/${sid}`);
      assert.equal(total(r.asi) + total(s.asi), base + add, `${id}/${sid}`);
    }
  }
  const hum = races.find((/** @type {any} */ r) => r.id === 'human');
  assert.deepEqual(hum.asi, { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 });
});

test('расы: герой с настоящей расой проходит проверку героя', () => {
  const rules = makeRules({ ...standInBundle(), races });
  for (const [race, sub] of [['human', undefined], ['dwarf', 'hill'], ['elf', 'wood']]) {
    const h = blankSorcerer('wild-magic');
    h.build.race = race;
    if (sub) h.build.sub = sub;
    const errs = checkHero(h, rules);
    const mine = errs.filter((/** @type {string} */ e) => /build\.(race|sub)/.test(e));
    assert.deepEqual(mine, [], `${race}/${sub}: ${JSON.stringify(mine)}`);
  }
});

test('расы с «+2 и +1 или три по +1»: проходит +2/+1 и 1/1/1, не проходит +2/+2', () => {
  const rules = makeRules({ ...standInBundle(), races });
  const asi = (/** @type {any} */ pick) => {
    const h = blankSorcerer('wild-magic');
    h.build.race = 'owlin';
    h.build.picks = { 'owlin-asi': pick };
    return checkHero(h, rules).filter((/** @type {string} */ e) => e.startsWith('build.picks.owlin-asi'));
  };
  assert.deepEqual(asi({ dex: 2, wis: 1 }), []);
  assert.deepEqual(asi({ dex: 1, wis: 1, cha: 1 }), []);
  assert.equal(asi({ dex: 2, wis: 2 }).length, 1);
});
