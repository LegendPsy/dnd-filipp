// Общие правила игры берутся из набора (rules.play), а не зашиты в ядро (план двух наборов, шаг Р2).
// Набор 2014 проверяют все остальные тесты; здесь — что ядро и правда спрашивает play: другое значение
// в play меняет поведение, а проверка набора не пускает значение, которого ядро не понимает.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules, checkRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { inspReroll } from '../../engine/core/derive.js';

/** Правила 2014 с заменой части play. @param {any} patch */
const rulesWith = (patch) => {
  const b = rules2014();
  b.play = { ...b.play, ...patch };
  return makeRules(b);
};

/** Воин 4 уровня, все кости хитов потрачены, истощение 2. */
const fighter = () => ({
  fmt: 1, id: 't-play', edition: '2014', books: 'all', who: { name: 'П' },
  build: {
    gen: 'array', base: { str: 15, dex: 14, con: 13, int: 8, wis: 12, cha: 10 }, race: 'human', bg: 'soldier', picks: {},
    lv: Array.from({ length: 4 }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', picks: {} })),
  },
  state: { hp: { cur: 5, temp: 0 }, hd: { 10: 4 }, exh: 2 },
  bag: { items: [] },
});

/** @param {any} h @param {any} cmd @param {any} rules */
const run = (h, cmd, rules) => {
  const r = apply(h, cmd, rules, { src: () => 2 });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  return r;
};

test('набор 2014: play на месте и проходит проверку', () => {
  const b = rules2014();
  assert.equal(b.play.exhaustion.death, 6);
  assert.deepEqual(checkRules(b).filter((e) => e.startsWith('play')), []);
});

test('проверка набора: значение play, которого ядро не знает, — ошибка', () => {
  const b = rules2014();
  b.play = { ...b.play, surprise: 'nope', extra: 1 };
  const errs = checkRules(b).filter((e) => e.startsWith('play'));
  assert.ok(errs.some((e) => e.includes('лишнее поле «extra»')), errs.join('\n'));
  assert.ok(errs.some((e) => e.startsWith('play.surprise')), errs.join('\n'));
});

test('продолжительный отдых: кости хитов и истощение — из play', () => {
  const r14 = run(fighter(), { t: 'rest.long' }, makeRules(rules2014()));
  assert.deepEqual(r14.hero.state.hd ?? {}, { 10: 2 }, '2014: вернулась половина костей');
  assert.equal(r14.hero.state.exh, 1, '2014: истощение −1');
  const rAll = run(fighter(), { t: 'rest.long' }, rulesWith({ longRest: { hd: 'all', hdMin: 1 }, exhaustion: { max: 6, death: 6, longRest: 2 } }));
  assert.deepEqual(rAll.hero.state.hd ?? {}, {}, 'hd all: вернулись все кости');
  assert.equal(rAll.hero.state.exh ?? 0, 0, 'longRest 2: снято две ступени');
});

test('истощение: ступень смерти — из play', () => {
  const r = run({ ...fighter(), state: { ...fighter().state, exh: 3 } }, { t: 'cond.on', id: 'exhaustion' }, rulesWith({ exhaustion: { max: 6, death: 4, longRest: 1 } }));
  assert.ok(r.hero.state.death?.dead, 'на ступени death герой умирает');
});

test('вдохновение: преимущество или переброс — из play', () => {
  assert.equal(inspReroll(fighter(), makeRules(rules2014())), false);
  assert.equal(inspReroll(fighter(), rulesWith({ insp: 'reroll' })), true);
});
