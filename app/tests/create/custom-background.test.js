// «Своя предыстория» (PHB, стр. 125–126): два навыка, два инструмента или языка, вещи и умение любой предыстории.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { aboutOf } from '../../engine/ui/create/about.js';
import { derive } from '../../engine/core/derive.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';

const C = creator(rules2014(), { quick });
const R = C.rules;
const BG = 'custom-background';
/** @param {any} d @param {string} id */
const q = (d, id) => C.questions(d).find((x) => x.id === id);
/** @param {any} d @param {string} id */
const ids = (d, id) => (q(d, id)?.options || []).map((/** @type {any} */ o) => o.id);

/** Воин-человек со своей предысторией. @param {Record<string, any>} answers @param {string} [camp] */
function draft(answers, camp = 'any') {
  let d = C.start();
  const all = {
    camp, class: 'fighter', race: 'human', gen: 'array', scores: { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }, bg: BG, 'gear-mode': 'kit', name: 'Проба', ...answers,
  };
  for (const [k, v] of Object.entries(all)) d = C.answer(d, k, v);
  return d;
}
/** Остальное — первым годным вариантом. @param {any} d */
function rest(d) {
  for (let i = 0; i < 40; i++) {
    const { next, ready } = C.status(d);
    if (ready || !next) break;
    const free = next.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
    d = C.answer(d, next.id, next.n > 1 ? free.slice(0, next.n) : free[0]);
  }
  return C.finish(d);
}

test('герой со своей предысторией собирается без ошибок: навыки, инструмент, язык, умение и чужое снаряжение', () => {
  const r = rest(draft({
    [`${BG}-skills`]: ['arcana', 'stealth'], [`${BG}-prof`]: `${BG}-mixed`, [`${BG}-tool`]: 'thieves-tools', [`${BG}-lang`]: 'elvish',
    [`${BG}-feature`]: 'researcher', 'gear:kit': 'sage',
  }));
  assert.deepEqual(r.problems, []);
  const s = /** @type {any} */ (derive(r.hero, R));
  assert.ok(s.skills.arcana.prof && s.skills.stealth.prof);
  assert.ok(s.langs.includes('elvish'));
  assert.ok(s.feats.some((/** @type {any} */ f) => f.id === 'researcher'), 'умение мудреца на листе');
  assert.ok(r.hero.bag.items.some((/** @type {any} */ x) => x.id === 'ink-pen'), 'вещи мудреца');
  assert.equal(r.hero.bag.money.gp, 10, 'и деньги мудреца');
});

test('два владения: два языка, инструмент и язык или два инструмента', () => {
  assert.deepEqual(ids(draft({}), `${BG}-prof`), [`${BG}-two-langs`, `${BG}-mixed`, `${BG}-two-tools`]);
  assert.equal(q(draft({ [`${BG}-prof`]: `${BG}-two-langs` }), `${BG}-langs`)?.n, 2);
  assert.equal(q(draft({ [`${BG}-prof`]: `${BG}-two-tools` }), `${BG}-tools`)?.n, 2);
});

test('умение берут у любой предыстории, у каждого есть описание; чужой мир своих умений не показывает', () => {
  const d = draft({});
  const all = /** @type {any} */ (q(d, `${BG}-feature`));
  for (const id of ['shelter-of-the-faithful', 'retainers', 'hotdq-cult-spy', 'oota-deep-delver', 'law-representative']) assert.ok(ids(d, all.id).includes(id), id);
  for (const o of all.options) assert.ok(aboutOf(R, d, all, o).s, `${o.id}: описание`);
  const eberron = ids(draft({}, 'eberron'), all.id);
  assert.ok(eberron.includes('shelter-of-the-faithful') && !eberron.includes('law-representative'));
  // список заклинаний гильдии идёт с её предысторией, а не с умением
  for (const o of R.backgrounds.get(BG).choose.find((/** @type {any} */ c) => c.id === all.id).from.opts) assert.equal(o.spells, undefined, o.id);
});

test('снаряжение: другой набор снимает ответы прежнего, набор другого мира не предлагается, золото вместо набора можно', () => {
  let d = draft({ 'gear:kit': 'acolyte', 'gear:bg:0': 'amulet', 'gear:bg:1': '1' });
  assert.equal(d.gear.pick['gear:bg:1'], '1');
  d = C.answer(d, 'gear:kit', 'guild-artisan');
  assert.ok(!Object.keys(d.gear.pick).some((k) => k.startsWith('gear:bg:')));
  d = C.answer(d, 'bg', 'sage');
  assert.equal(d.gear.pick['gear:kit'], undefined, 'у готовой предыстории вещи свои');
  assert.ok(!ids(draft({}, 'eberron'), 'gear:kit').includes('azorius-functionary'));
  assert.ok(!ids(draft({}), 'gear:kit').includes(BG));
  assert.equal(q(C.answer(draft({}), 'gear-mode', 'gold'), 'gear:kit'), undefined);
});
