// Пробелы рас и предысторий (тред после E2/E3): уменьшение характеристик расы и выбор черты при создании.
// Черт в настоящих правилах пока нет (их внесёт E8), поэтому выбор черты проверяется на бумажных чертах формата.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { creator } from '../../engine/create/create.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, blankSorcerer } from '../rules/helpers.js';

const real = rules2014();
// уменьшение характеристики в настоящих расах отменили исправления к книгам, формат его понимает: кобольд здесь — с прежней Силой −2
const races = real.races.map((/** @type {any} */ r) => (r.id === 'kobold' ? { ...r, asi: { dex: 2, str: -2 } } : r));
const pickRaces = (/** @type {string[]} */ ids) => races.filter((/** @type {any} */ r) => ids.includes(r.id));

/** Подставной набор: бумажные черты (боевой заклинатель, стихийный адепт, наблюдательный) + настоящие расы с выбором черты. */
function bundle() {
  const b = standInBundle();
  b.races = [...b.races, ...pickRaces(['human-variant', 'custom-lineage', 'kobold'])];
  return b;
}
const rules = makeRules(bundle());

/** @param {(h:any)=>void} edit */
function hero(edit) {
  const h = blankSorcerer('wild-magic');
  h.build.lv = [{ cls: 'sorcerer', hp: 'max', picks: { 'sorcerer-cantrips': ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp'], 'sorcerer-spells': ['magic-missile', 'shield'] } }];
  h.build.sub = undefined;
  edit(h);
  return h;
}
/** @param {any} h @param {RegExp} [re] */
const errs = (h, re = /^build\.(race|sub|picks)/) => checkHero(h, rules).filter((/** @type {string} */ e) => re.test(e));

test('формат: расы с выбором черты и с уменьшением характеристики проходят проверку правил', () => {
  const bad = checkRules(bundle()).filter((e) => /^race (human-variant|custom-lineage|kobold)\b/.test(e));
  assert.deepEqual(bad, []);
});

test('формат: уменьшение больше чем на 2 или прибавка 3 — ошибка', () => {
  const b = bundle();
  b.races = [...b.races, { ...structuredClone(pickRaces(['kobold'])[0]), id: 'kobold-x', asi: { dex: 3, str: -3 } }];
  const e = checkRules(b).filter((x) => x.startsWith('race kobold-x'));
  assert.equal(e.length, 2, JSON.stringify(e));
});

test('кобольд с прежним уменьшением: Ловкость +2 и Сила −2 в листе', () => {
  const h = hero((x) => { x.build.race = 'kobold'; });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  // покупка: Сила 8, Ловкость 14 → 6 и 16
  assert.equal(s.scores.str, 6);
  assert.equal(s.scores.dex, 16);
});

test('кобольд со «своим происхождением»: переносится только +2, Сила −2 остаётся на месте', () => {
  const h = hero((x) => {
    x.build.race = 'kobold';
    x.house.opt.origin = true;
    x.build.picks = { origin: { cha: 2 } };
  });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  assert.equal(s.scores.cha, 17);
  assert.equal(s.scores.dex, 14);
  assert.equal(s.scores.str, 6);
  // перенести −2 нельзя: прибавки расы — только +2
  const h2 = hero((x) => {
    x.build.race = 'kobold';
    x.house.opt.origin = true;
    x.build.picks = { origin: { cha: 2, str: -2 } };
  });
  assert.ok(errs(h2).some((e) => e.startsWith('build.picks.origin')));
});

const human = (/** @type {any} */ feat) => hero((x) => {
  x.build.race = 'human-variant';
  x.build.picks = { 'variant-human-asi': { cha: 1, con: 1 }, 'variant-human-feat': feat, 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
});

test('вариант человека: черта на выбор с проверкой требования', () => {
  assert.deepEqual(errs(human('war-caster')), []);
  const s = derive(human('war-caster'), rules);
  assert.equal(s.scores.cha, 16);
  assert.ok(errs(human('no-such-feat')).some((e) => e.includes('черты «no-such-feat» нет')));
  assert.ok(errs(human(undefined)).some((e) => e.includes('variant-human-feat')));
});

test('вариант человека: полуторная черта требует +1, прибавка ложится в характеристики', () => {
  assert.ok(errs(human('observant')).some((e) => e.includes('ещё нужно выбрать +1')));
  assert.ok(errs(human({ feat: 'observant', ab: { cha: 1 } })).length > 0, 'Харизма не из списка черты');
  const h = human({ feat: 'observant', ab: { wis: 1 } });
  assert.deepEqual(errs(h), []);
  assert.equal(derive(h, rules).scores.wis, 11);
});

test('вариант человека: у черты свой выбор (вид урона стихийного адепта) спрашивается следом', () => {
  const h = human('elemental-adept');
  assert.ok(errs(h).some((e) => e.includes('elemental-adept-type')));
  h.build.picks['elemental-adept-type'] = 'fire';
  assert.deepEqual(errs(h), []);
});

test('выбор черты из списка: чужая черта не годится', () => {
  const b = bundle();
  b.backgrounds = [...b.backgrounds, { ...structuredClone(b.backgrounds.find((/** @type {any} */ g) => g.id === 'charlatan')), id: 'lucky-bg', choose: [{ id: 'lucky-bg-feat', n: 'Черта', from: { feats: ['war-caster', 'observant'] } }] }];
  assert.deepEqual(checkRules(b).filter((e) => e.startsWith('background lucky-bg')), []);
  const r2 = makeRules(b);
  const h = hero((x) => { x.build.bg = 'lucky-bg'; x.build.picks = { 'lucky-bg-feat': 'elemental-adept' }; });
  assert.ok(checkHero(h, r2).some((e) => e.includes('не из списка')));
  h.build.picks['lucky-bg-feat'] = 'war-caster';
  assert.deepEqual(checkHero(h, r2).filter((e) => e.startsWith('build.picks')), []);
  // черты, которой нет в правилах, в списке быть не может
  b.backgrounds.at(-1).choose[0].from.feats = ['war-caster', 'tough-x'];
  assert.ok(checkRules(b).some((e) => e.includes('черты «tough-x» нет')));
});

test('создание: вариант человека спрашивает черту, полуторная черта — ещё «+1 к чему»', () => {
  const C = creator(bundle(), { quick });
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'race', 'human-variant');
  const fq = C.questions(d).find((x) => x.id === 'variant-human-feat');
  assert.ok(fq, 'вопрос черты есть');
  assert.equal(fq.step, 'race');
  assert.deepEqual(fq.options.map((/** @type {any} */ o) => o.id).sort(), ['elemental-adept', 'metamagic-adept', 'observant', 'war-caster']);
  assert.equal(fq.rec, null, 'черта — выбор игрока, совета нет');
  d = C.answer(d, 'variant-human-feat', 'observant');
  const plus = C.questions(d).find((x) => x.id === 'plus:variant-human-feat');
  assert.ok(plus, 'вопрос «+1» полуторной черты');
  assert.equal(plus.done, false);
  assert.deepEqual(plus.options.map((/** @type {any} */ o) => o.id), ['int', 'wis']);
  d = C.answer(d, 'plus:variant-human-feat', ['wis']);
  assert.equal(C.questions(d).find((x) => x.id === 'plus:variant-human-feat')?.done, true);
  assert.equal(C.questions(d).find((x) => x.id === 'variant-human-feat')?.value, 'observant');
  // смена черты на обычную убирает вопрос «+1»
  d = C.answer(d, 'variant-human-feat', 'war-caster');
  assert.equal(C.questions(d).find((x) => x.id === 'plus:variant-human-feat'), undefined);
  d = C.answer(d, 'variant-human-feat', 'observant');
  d = C.answer(d, 'plus:variant-human-feat', ['int']);
  for (let guard = 0; guard < 60; guard++) {
    const q = C.status(d).next;
    if (!q) break;
    if (q.id === 'name') d = C.answer(d, 'name', 'Проба');
    else if (q.rec !== null && q.rec !== undefined) d = C.answer(d, q.id, q.rec);
    else {
      const ok = q.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
      d = C.answer(d, q.id, q.n === 1 ? ok[0] : ok.slice(0, q.n));
    }
  }
  const { hero: h, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.deepEqual(h.build.picks['variant-human-feat'], { feat: 'observant', ab: { int: 1 } });
});

test('создание: незаклинателю «Боевой заклинатель» не предлагается', () => {
  const C = creator(bundle(), { quick });
  let d = C.answer(C.start(), 'class', 'fighter');
  d = C.answer(d, 'race', 'human-variant');
  const fq = C.questions(d).find((x) => x.id === 'variant-human-feat');
  assert.ok(fq);
  assert.ok(!fq.options.some((/** @type {any} */ o) => o.id === 'war-caster'), JSON.stringify(fq.options));
});

test('создание: пока черт нет в правилах, вариант человека и своё происхождение закрыты и говорят, что сделать', () => {
  const b = bundle();
  b.feats = [];
  const C = creator(b, { quick });
  const opts = C.questions(C.start()).find((x) => x.id === 'race')?.options || [];
  for (const id of ['human-variant', 'custom-lineage']) {
    const o = opts.find((/** @type {any} */ x) => x.id === id);
    assert.equal(o?.ok, false, id);
    assert.match(o?.why || '', /выберите другой/);
  }
  assert.equal(opts.find((/** @type {any} */ x) => x.id === 'kobold')?.ok, true);
});
