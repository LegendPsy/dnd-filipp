// Расы 2014 как данные (тред E2): rules/2014/races/. Суммы увеличений сверены с книгами (dnd.su), переписаны руками.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, blankSorcerer } from './helpers.js';

const real = rules2014();
const races = real.races;

test('расы: ошибок формата нет, все заклинания рас внесены', () => {
  assert.deepEqual(checkRules(real).filter((e) => e.startsWith('race ')), []);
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
  // кобольд VGM: только Ловкость +2 (Силу −2 убрали исправления к книге)
  assert.deepEqual(races.find((/** @type {any} */ r) => r.id === 'kobold').asi, { dex: 2 });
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

// Пробелы, замеченные тредом текстов (E5), сверены 2026-12-05 с сохранёнными страницами dnd.su и английским оригиналом.
const race = (/** @type {string} */ id) => races.find((/** @type {any} */ x) => x.id === id);
const sub = (/** @type {string} */ id, /** @type {string} */ s) => race(id).subs.find((/** @type {any} */ x) => x.id === s);
const spellsOf = (/** @type {any} */ o) => (o.feats || []).flatMap((/** @type {any} */ f) => f.spells || []);

test('расы: заклинания дженази воздуха и земли открыты с 1 уровня, огня и воды с 3', () => {
  const at = (/** @type {string} */ s, /** @type {string} */ id) => spellsOf(sub('genasi', s)).find((/** @type {any} */ x) => x.id === id).at;
  assert.equal(at('air', 'levitate'), 1);
  assert.equal(at('earth', 'pass-without-trace'), 1);
  assert.equal(at('fire', 'burning-hands'), 3);
  assert.equal(at('water', 'create-or-destroy-water'), 3);
});

test('расы: плавание 30 футов у морского эльфа и дженази воды', () => {
  assert.equal(sub('elf', 'sea').speed.swim, 30);
  assert.equal(sub('genasi', 'water').speed.swim, 30);
});

test('расы: прибавки записаны у аракокры, ведалкена, локсодона и рас Равники', () => {
  assert.deepEqual(race('aarakocra').asi, { dex: 2, wis: 1 });
  assert.deepEqual(race('vedalken').asi, { int: 2, wis: 1 });
  assert.deepEqual(race('loxodon').asi, { con: 2, wis: 1 });
  assert.deepEqual(race('genasi').asi, { con: 2 });
});

test('расы: кенку и перевёртыш выбирают по два навыка', () => {
  const pick = (/** @type {string} */ id) => race(id).choose.find((/** @type {any} */ c) => c.from?.skills);
  assert.deepEqual([...pick('kenku').from.skills].sort(), ['acrobatics', 'deception', 'sleight', 'stealth']);
  assert.equal(pick('kenku').count, 2);
  assert.deepEqual([...pick('changeling').from.skills].sort(), ['deception', 'insight', 'intimidation', 'persuasion']);
  assert.equal(pick('changeling').count, 2);
});

test('расы: «Маленький или Средний» — выбор от маленького, «Средний» на ступень больше', () => {
  const both = ['harengon', 'dhampir', 'hexblood', 'reborn', 'owlin', 'custom-lineage',
    // «Приключения в космосе» и издание 2022 года
    'hadozee', 'plasmoid', 'thri-kreen', 'aasimar-2022', 'changeling-2022', 'genasi-2022', 'kenku-2022', 'tabaxi-2022', 'tortle-2022', 'yuan-ti-2022'];
  for (const r of races) {
    const c = [...(r.choose || []), ...(r.feats || [])].find((/** @type {any} */ x) => x.from?.opts?.some((/** @type {any} */ o) => o.id === 'medium'));
    assert.equal(!!c, both.includes(r.id), r.id);
    if (!c) continue;
    assert.equal(r.size, 'small', r.id);
    const med = c.from.opts.find((/** @type {any} */ o) => o.id === 'medium');
    const sm = c.from.opts.find((/** @type {any} */ o) => o.id === 'small');
    assert.deepEqual(med.mods, [{ k: 'size', v: 1 }], r.id);
    assert.ok(!sm.mods, r.id);
  }
});
