// «Что могу сделать для себя сам» в окне хитов (Алексей 2026-12-13): на вкладках «Вылечили» и «Временные» —
// заклинания, умения, зелья, свитки героя, но ТОЛЬКО те, на что сейчас есть ресурс. Нет ячейки, зелье выпито,
// «Божественный канал» потрачен — строки нет вовсе. Цифры: PHB гл. 11 («Лечение ран» 1к8 + мод., «Лечащее слово» 1к4 + мод.),
// домен Жизни «Ученик жизни» +2 + круг, DMG гл. 7 (зелье лечения 2к4 + 2, зелье героизма 10 временных хитов).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { selfCare } from '../../engine/core/offers.js';

const rules = makeRules(rules2014());

/** Жрица Жизни 3 уровня, Мудрость 16 (+3), ранена; в сумке 2 зелья лечения, свиток «Лечения ран», зелье героизма. */
const cleric = () => ({
  fmt: 1, id: 't-life', edition: '2014', books: 'all', who: { name: 'Т' },
  build: {
    gen: 'array', base: { str: 14, dex: 10, con: 13, int: 8, wis: 15, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: 3 }, (_, i) => ({ cls: 'cleric', hp: i ? 'avg' : 'max', ...(i === 0 ? { sub: 'life-domain' } : {}), picks: {} })),
  },
  state: { hp: { cur: 9, temp: 0 }, prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt'] } },
  bag: { items: [{ uid: 'p', id: 'potion-of-healing', n: 2 }, { uid: 's', id: 'spell-scroll-1st-level', sp: 'cure-wounds' }, { uid: 'h', id: 'potion-of-heroism' }] },
});
/** @param {any} h @param {'heal'|'temp'} k */
const ids = (h, k) => selfCare(h, k, rules).map((o) => o.id);
/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules, { src: () => 2 });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  return r.hero;
};

test('Лечение: заклинания с ячейками, умение, зелье, свиток; числа с «Учеником жизни»', () => {
  const list = selfCare(cleric(), 'heal', rules);
  assert.deepEqual(list.map((o) => o.id), ['cure-wounds', 'healing-word', 'preserve-life', 'potion-of-healing-use', 'spell-scroll-1st-level-use']);
  const cw = list[0];
  assert.deepEqual(cw.slots, [1, 2]);
  // Мудрость 15 + 1 (человек) = 16, модификатор +3; «Ученик жизни» 2 + круг: 1к8 + 3 + 3
  assert.equal(cw.heal, '1d8 + 6');
  assert.equal(/** @type {any} */ (cw).byLvl[2], '2d8 + 7');
  assert.equal(cw.cmd.slot, 1);
  assert.equal(cw.cmd.opts.self, true);
  const potion = /** @type {any} */ (list[3]);
  assert.equal(potion.n, 'Зелье лечения');
  assert.equal(potion.word, 'Выпить');
  assert.equal(potion.qty, 2);
  assert.equal(list[4].n, 'Свиток: Лечение ран');
  // бьющее заклинание и «Благословение» в список не попадают
  assert.ok(!list.some((o) => o.id === 'guiding-bolt' || o.id === 'bless'));
});

test('Нет ресурса — строки нет: ячейки, зелья, «Божественный канал»', () => {
  let h = cleric();
  h.state.slots = { used: { 1: 4 } };
  let list = selfCare(h, 'heal', rules);
  assert.deepEqual(list.find((o) => o.id === 'cure-wounds')?.slots, [2], 'ячейки I кончились — только II');
  h.state.slots = { used: { 1: 4, 2: 2 } };
  assert.deepEqual(ids(h, 'heal'), ['preserve-life', 'potion-of-healing-use', 'spell-scroll-1st-level-use'], 'ячеек нет — заклинаний нет');
  h = run(h, { t: 'use', act: 'preserve-life', opts: { self: true, mine: 1 } });
  assert.ok(!ids(h, 'heal').includes('preserve-life'), 'канал потрачен');
  h = run(h, { t: 'use', act: 'potion-of-healing-use' });
  assert.ok(ids(h, 'heal').includes('potion-of-healing-use'), 'одно зелье ещё есть');
  h = run(h, { t: 'use', act: 'potion-of-healing-use' });
  assert.ok(!ids(h, 'heal').includes('potion-of-healing-use'), 'оба зелья выпиты');
});

test('Нажатие лечит самого героя', () => {
  const h0 = cleric();
  const o = selfCare(h0, 'heal', rules).find((x) => x.id === 'healing-word');
  const h = run(h0, o?.cmd);
  // кость 1к4 → 3 (src 2 = грань 3) + 6
  assert.equal(h.state.hp.cur, 9 + 3 + 6);
});

test('Временные хиты: зелье героизма; «Псевдожизнь» только с ячейкой', () => {
  assert.deepEqual(ids(cleric(), 'temp'), ['potion-of-heroism-use']);
  const wiz = {
    fmt: 1, id: 't-wiz', edition: '2014', books: 'all', who: { name: 'В' },
    build: { gen: 'array', base: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 }, race: 'human', bg: 'acolyte', picks: {}, lv: [{ cls: 'wizard', hp: 'max', picks: {} }] },
    state: { hp: { cur: 8, temp: 0 }, book: { wizard: ['false-life', 'magic-missile'] }, prep: { wizard: ['false-life', 'magic-missile'] } }, bag: { items: [] },
  };
  const list = selfCare(wiz, 'temp', rules);
  assert.deepEqual(list.map((o) => o.id), ['false-life']);
  assert.equal(list[0].thp, '1d4 + 4');
  const spent = { ...wiz, state: { ...wiz.state, slots: { used: { 1: 2 } } } };
  assert.deepEqual(ids(spent, 'temp'), []);
});
