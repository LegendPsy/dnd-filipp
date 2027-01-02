// Герой сразу нужного уровня (engine/create/now.js): все уровни одним заходом.
//  — вписанные числа остаются как вписаны, сколько бы ни было уровней, черт и какой бы ни была раса; запись сходится с правилами;
//  — заклинания у героя ровно те, что выбраны, хотя по уровням их разложило приложение;
//  — второй класс, хиты, черты, отмена уровня; герои и черновики, начатые раньше, остаются прежними.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nowCreator, fromUp } from '../../engine/create/now.js';
import { leveler } from '../../engine/create/levelup.js';
import { needsPrep } from '../../engine/create/prep.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeTables } from '../../rules/table.js';
import { rules2014 } from '../../rules/2014/index.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';
import { nowDraft, NUMS } from '../helpers/now-hero.js';

const C = nowCreator(rules2014(), { quick });
const R = C.rules;
const L = leveler(R);
const CLASSES = [...R.classes.keys()];

/** Собрать и проверить по правилам. @param {any} d @param {string} who */
function build(d, who) {
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, [], who);
  assert.deepEqual(checkHero({ ...hero, id: 'a'.repeat(32) }, R), [], who);
  return { hero, s: derive(hero, R) };
}
/** Вопрос черновика. @param {any} d @param {string} id */
const ask = (d, id) => C.questions(d).find((/** @type {any} */ q) => q.id === id);

test('вопрос об уровне стоит сразу за миром, ответ уже есть: 1 уровень', () => {
  const d = C.start(), qs = C.questions(d), i = qs.findIndex((q) => q.id === 'level');
  assert.equal(qs[i - 1]?.id, 'camp');
  assert.deepEqual([qs[i].step, qs[i].value, qs[i].done, qs[i].options.length], ['world', 1, true, 20]);
  assert.equal(ask(C.answer(d, 'level', '7'), 'level').value, 7);
  for (const bad of ['0', 21, 'семь', null]) assert.throws(() => C.answer(d, 'level', bad));
});

test('все классы на 5 уровне: числа как вписали, хиты свои, заклинания ровно те, что выбраны', () => {
  for (const cls of CLASSES) {
    const { d, ids } = nowDraft(C, { cls, lvl: 5, high: true, hp: (/** @type {any} */ h) => ({ how: 'sum', v: h.hi - 2 }) });
    assert.equal(new Set(ids).size, ids.length, `${cls}: один вопрос задан дважды: ${ids.join(' ')}`);
    const { hero, s } = build(d, cls);
    assert.deepEqual(s.scores, NUMS, cls);
    assert.equal(s.lvl, 5, cls);
    assert.equal(s.hp.max, ask(d, 'hp@').hp.hi - 2, cls);
    assert.equal(hero.state.hp.cur, s.hp.max, cls);
    assert.equal(needsPrep(hero, R), false, `${cls}: заклинания на первый день выбраны`);
    const book = new Set([...s.spells.map((/** @type {any} */ x) => x.id), ...hero.build.lv.flatMap((/** @type {any} */ e) => Object.values(e.picks || {}).flat())]);
    for (const q of C.questions(d)) if (q.step === 'magic' && q.cls && !q.id.startsWith('prep:')) for (const x of [q.value].flat()) assert.ok(book.has(x), `${cls}: «${x}» выбрано, а у героя его нет`);
  }
});

test('известное заклинателя на листе: выбранное и ничего лишнего, хотя высокие круги встали заменой', () => {
  const { d } = nowDraft(C, { cls: 'bard', lvl: 5, high: true });
  const { hero, s } = build(d, 'bard');
  const want = ask(d, 'bard-spells').value;
  assert.equal(want.filter((/** @type {string} */ x) => R.spells.get(x).lvl === 3).length, 2, 'по книге к 5 уровню барду хватает места на два заклинания 3 круга');
  assert.ok(hero.build.lv.some((/** @type {any} */ e) => e.swap?.length));
  assert.deepEqual(s.spells.filter((/** @type {any} */ x) => x.cls === 'bard' && x.lvl > 0).map((/** @type {any} */ x) => x.id).sort(), [...want].sort());
  // больше, чем пускает книга: сказано, что сделать
  const many = ask(d, 'bard-spells').options.filter((/** @type {any} */ o) => o.ok && o.lvl === 3).slice(0, 8).map((/** @type {any} */ o) => o.id);
  const q = ask(C.answer(d, 'bard-spells', many), 'bard-spells');
  assert.equal(q.done, false);
  assert.match(q.todo, /Замените/);
});

test('обычные способы: раса и уровни прибавляются, как и раньше', () => {
  const { d } = nowDraft(C, { cls: 'fighter', lvl: 5, gen: 'array', race: 'human' });
  const { hero, s } = build(d, 'fighter');
  const base = hero.build.base, sum = (/** @type {Record<string, number>} */ x) => Object.values(x).reduce((a, b) => a + b, 0);
  assert.equal(sum(s.scores) - sum(base), 6 + 2, 'человек +1 ко всем и +2 за 4 уровень');
  assert.equal(hero.build.sum, undefined);
  assert.equal(hero.build.now, 5);
});

test('вписанные числа «до прибавок»: раса и уровни прибавляются', () => {
  const say = (/** @type {any} */ q) => (q.id === 'scores' ? { str: 15, dex: 10, con: 14, int: 8, wis: 12, cha: 13 } : undefined);
  const first = nowDraft(C, { cls: 'fighter', lvl: 5, race: 'human', until: 'scores' }).d;
  assert.equal(first.sum, true, 'по умолчанию числа готовые');
  const { d } = nowDraft(C, { cls: 'fighter', lvl: 5, race: 'human', d: C.answer(first, 'sum', false), say });
  const { s } = build(d, 'fighter');
  assert.equal(Object.values(s.scores).reduce((a, b) => a + b, 0), 72 + 6 + 2);
});

test('варвар 20 уровня: «Дикий чемпион» к готовым числам второй раз не прибавляется', () => {
  const nums = { str: 24, dex: 14, con: 22, int: 8, wis: 12, cha: 10 };
  const { d } = nowDraft(C, { cls: 'barbarian', lvl: 20, base: nums });
  assert.deepEqual(build(d, 'barbarian').s.scores, nums);
});

test('черта: в готовых числах её прибавка уже есть, а чей спасбросок у «Устойчивого», спросят', () => {
  const { d, ids } = nowDraft(C, { cls: 'fighter', lvl: 4, feat: 'resilient' });
  assert.ok(ids.includes('half@4'));
  const { hero, s } = build(d, 'fighter');
  assert.deepEqual(s.scores, NUMS);
  assert.equal(hero.house.opt.feats, true);
  assert.ok(s.feats.some((/** @type {any} */ f) => f.id === 'resilient'));
  // без черт правило стола не трогаем
  assert.equal(build(nowDraft(C, { cls: 'fighter', lvl: 4 }).d, 'fighter').hero.house?.opt?.feats, undefined);
});

test('два класса: уровни поделены, вопросы от обоих; не хватает 13 — записано решением мастера и сказано заранее', () => {
  const { d } = nowDraft(C, { cls: 'bard', lvl: 5, mix: 'wizard', mixn: 2, high: true });
  const a = build(d, 'bard+wizard');
  assert.deepEqual(a.hero.build.lv.map((/** @type {any} */ e) => e.cls), ['bard', 'bard', 'bard', 'wizard', 'wizard']);
  assert.deepEqual(a.s.scores, NUMS);
  assert.equal(a.hero.build.gm, undefined, 'характеристик хватает: решать мастеру нечего');
  assert.deepEqual(C.notes(d), []);
  const low = { ...NUMS, int: 9 };
  const b0 = nowDraft(C, { cls: 'bard', lvl: 5, mix: 'wizard', mixn: 2, base: low }).d;
  const b = build(b0, 'bard+wizard, Интеллект 9');
  assert.deepEqual(b.hero.build.gm.map((/** @type {any} */ g) => [g.k, g.id, g.v]), [['cls', 'wizard', 1]]);
  assert.match(C.notes(b0)[0], /Интеллект 13 \(у вас 9\)/);
});

test('второй класс сам не выбирается: сначала назвать, потом дальше', () => {
  let d = nowDraft(C, { cls: 'ranger', lvl: 3, until: 'race' }).d;
  d = C.answer(d, 'mix', 'two');
  assert.deepEqual([ask(d, 'mix').done, ask(d, 'mix').value], [false, 'two']);
  d = C.answer(d, 'mix', 'bard');
  assert.deepEqual([ask(d, 'mix').done, C.order(d).join()], [true, 'ranger,ranger,bard']);
  assert.equal(C.order(C.answer(d, 'mix', 'one')).join(), 'ranger,ranger,ranger');
});

test('сменили уровень: лишнее снимается, остальные ответы на месте', () => {
  const { d } = nowDraft(C, { cls: 'sorcerer', lvl: 6 });
  const was = ask(d, 'sorcerer-spells').value;
  const less = ask(C.answer(d, 'level', 4), 'sorcerer-spells');
  assert.equal(less.value.length, less.n);
  assert.deepEqual(less.value, was.slice(0, less.n));
  const more = ask(C.answer(d, 'level', 7), 'sorcerer-spells');
  assert.deepEqual([more.value, more.done], [was, false]);
});

test('хиты: кость бросают один раз; мастер велел средние — других нет', () => {
  const { d } = nowDraft(C, { cls: 'fighter', lvl: 5 });
  const r = C.answer(d, 'hp@', { how: 'roll' }), v = ask(r, 'hp@').rolls;
  assert.equal(v.length, 4);
  assert.deepEqual(ask(C.answer(C.answer(r, 'hp@', { how: 'avg' }), 'hp@', { how: 'roll' }), 'hp@').rolls, v);
  const h = build(r, 'бросок');
  assert.deepEqual(h.hero.build.lv.slice(1).map((/** @type {any} */ e) => e.hp), v);
  assert.equal(h.s.hp.max, ask(r, 'hp@').total);
  const only = { ...r, house: { ...r.house, rules: { hp_avg: true } } };
  assert.deepEqual([ask(only, 'hp@').hp.only, ask(only, 'hp@').value.how], [true, 'avg']);
  build(only, 'только средние');
  assert.equal(ask(C.answer(d, 'hp@', { how: 'sum', v: 500 }), 'hp@').done, false);
});

test('уровень отменили и взяли снова: готовые числа те же, новый уровень прибавляет как обычно', () => {
  const { hero } = build(nowDraft(C, { cls: 'fighter', lvl: 4 }).d, 'fighter');
  const down = apply(hero, { t: 'level.down' }, R).hero;
  assert.deepEqual(derive(down, R).scores, NUMS);
  const e = L.start(down, 'fighter'), q = /** @type {any} */ (L.questions(down, e).find((x) => x.kind === 'asi'));
  assert.deepEqual([q.done, q.counted], [true, true], 'прибавка этого уровня уже в числах');
  const back = apply(down, { t: 'level.up', entry: nextLevel(L, down, { id: '', cls: 'fighter' }).entry }, R).hero;
  assert.deepEqual(derive(back, R).scores, NUMS);
  let up = back;
  while (up.build.lv.length < 6) up = apply(up, { t: 'level.up', entry: nextLevel(L, up, { id: '', cls: 'fighter' }).entry }, R).hero;
  assert.equal(Object.values(derive(up, R).scores).reduce((a, b) => a + b, 0), Object.values(NUMS).reduce((a, b) => a + b, 0) + 2, '6 уровень воина даёт +2');
});

test('мир прячет чужое, но взятое с согласия мастера встаёт на место', () => {
  const at = (/** @type {any} */ q) => (q.id === 'camp' ? 'greyhawk' : undefined);
  const { d } = nowDraft(C, { cls: 'wizard', lvl: 5, say: at });
  assert.equal(d.camp, 'greyhawk');
  const out = C.outside(d, 'sub@wizard');
  assert.ok(out.length, 'у волшебника есть школы не из этого мира');
  build(nowDraft(C, { cls: 'wizard', lvl: 5, d: C.answer(d, 'sub@wizard', out[0].id) }).d, out[0].id);
  const id = C.questions(d).find((/** @type {any} */ q) => q.step === 'magic' && q.n > 6).id, far = C.outside(d, id).find((/** @type {any} */ o) => o.lvl === 1);
  assert.ok(far, 'есть и заклинания не из этого мира');
  const x = C.answer(d, id, [far.id, ...ask(d, id).value.slice(1)]);
  assert.ok(ask(x, id).value.includes(far.id));
  build(nowDraft(C, { cls: 'wizard', lvl: 5, d: x }).d, far.id);
});

// ——— то, что начато и создано раньше ———
test('герой, созданный раньше, считается как прежде: без пометки прибавки расы и уровней идут', () => {
  const old = newHero('fighter', { race: 'human' });
  const hero = { ...old, build: { ...old.build, gen: 'manual' } };
  assert.equal(hero.build.sum, undefined);
  for (const a of Object.keys(NUMS)) assert.equal(derive(hero, R).scores[a], hero.build.base[a] + 1);
  assert.equal(L.questions(hero, L.start(hero, 'fighter')).some((q) => q.kind === 'asi'), false);
});

test('черновик, начатый раньше: вписанные числа остаются «до прибавок»', () => {
  const first = nowDraft(C, { cls: 'fighter', lvl: 1, until: 'scores' }).d;
  const { d } = nowDraft(C, { cls: 'fighter', lvl: 1, d: C.answer(first, 'sum', false) });
  delete d.sum; // так лежит в телефоне то, что начато до этой правки
  const { hero } = C.finish(d);
  assert.deepEqual([hero.build.sum, hero.build.now], [undefined, undefined]);
  assert.equal(ask(C.answer(d, 'name', 'Другое'), 'scores').done, true);
});

test('черновик, где уровни уже брали по одному: выборы на месте у всех классов, заново не спрашивают', () => {
  for (const cls of CLASSES) {
    const first = nowDraft(C, { cls, lvl: 1, gen: 'array' }).d;
    let hero = C.finish(first).hero;
    while (hero.build.lv.length < 5) {
      const r = apply(hero, { t: 'level.up', entry: nextLevel(L, hero, { id: '', cls }).entry }, R);
      assert.equal(r.no, undefined, cls);
      hero = r.hero;
    }
    const d = fromUp({ ...first, lvl: 5 }, { hero });
    const open = C.questions(d).filter((/** @type {any} */ q) => q.need && !q.done && !q.id.startsWith('prep:')).map((/** @type {any} */ q) => `${q.id}: ${q.todo}`);
    assert.deepEqual(open, [], cls);
    const now = build(nowDraft(C, { cls, lvl: 5, d }).d, cls).hero;
    assert.deepEqual(derive(now, R).scores, derive(hero, R).scores, cls);
    const known = (/** @type {any} */ h) => derive(h, R).spells.filter((/** @type {any} */ x) => x.by !== 'prep' && !x.prep).map((/** @type {any} */ x) => x.id).sort();
    if (['bard', 'sorcerer', 'warlock', 'ranger'].includes(cls)) assert.deepEqual(known(now), known(hero), cls);
  }
});

test('предлагают только заклинания из списка класса: чужих рост потом не примет', () => {
  // «Дар проворства» чародей берёт лишь с согласия стола; проверка записи такое терпит, а новому герою его не предлагают
  const T = makeTables(), K = nowCreator(T.of({}), { quick });
  let gone = 0;
  for (const cls of ['bard', 'sorcerer', 'wizard']) for (const lvl of [1, 5]) {
    const { d } = nowDraft(K, { cls, lvl });
    for (const q of K.questions(d)) for (const o of q.options) {
      const s = o.lvl === undefined ? null : K.rules.spells.get(o.id);
      if (s?.lists) assert.ok(s.lists.includes(cls), `${cls} ${lvl}: ${q.id} — ${o.id}`);
    }
    gone += [...K.rules.spells.values()].filter((s) => s.lvl < 2 && [...(s.listsWas || []), ...(s.listsOpt || [])].includes(cls)).length;
  }
  assert.ok(gone > 5, 'есть что не предлагать');
});

test('портрет: поставили, сменили, убрали — вопрос и готовый герой знают о нём сразу', () => {
  for (const lvl of [1, 5]) {
    let d = nowDraft(C, { cls: 'bard', lvl }).d;
    for (const url of ['data:image/jpeg;base64,AAAA' + 'x'.repeat(900), 'data:image/jpeg;base64,BBBB' + 'y'.repeat(900), null]) {
      d = C.answer(d, 'portrait', url);
      assert.equal(ask(d, 'portrait').value, url, `${lvl} уровень`);
      assert.equal(C.finish(d).hero.who.portrait ?? null, url, `${lvl} уровень`);
    }
  }
});
