// Ритуалы: кто, что и когда накладывает без ячейки (engine/core/ritual.js). Правила 2014: SRD 5.1 spellcasting.md
// «Rituals» и «Longer Casting Times», умения классов и черт. Экран берёт способы из castWays, команду проверяет cast:
// здесь оба отвечают одинаково для каждого случая.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { castWays } from '../../engine/core/gather.js';
import { ritualMins } from '../../engine/core/ritual.js';

const rules = makeRules(rules2014());
/** @param {any} hero @param {any} cmd */
const run = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 });

/** Герой одного класса. @param {string} cls @param {number} n @param {{sub?: [number, string], picks?: Record<number, any>, state?: any, gain?: any[], own?: any}} [o] */
function hero(cls, n, o = {}) {
  /** @type {any} */
  const h = {
    fmt: 1, id: 'ritual-' + cls, edition: '2014', books: 'all', who: { name: 'Проба' },
    build: {
      gen: 'array', base: { str: 13, dex: 12, con: 14, int: 15, wis: 13, cha: 14 }, race: 'human', bg: 'acolyte', picks: o.own || {},
      lv: Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(o.sub?.[0] === i + 1 ? { sub: o.sub[1] } : {}), picks: o.picks?.[i + 1] || {} })),
      ...(o.gain ? { gain: o.gain } : {}),
    },
    state: { hp: { cur: 20, temp: 0 }, ...(o.state || {}) }, bag: { items: [] },
  };
  return h;
}
/** Способы словами команды. @param {any} h @param {string} id */
const vias = (h, id) => castWays(derive(h, rules), rules, id).filter((w) => w.ok).map((w) => (w.quick ? 'quick' : w.via)).sort();
/** Экран и ядро согласны: ритуалом можно. @param {any} h @param {string} id */
function can(h, id) {
  assert.ok(vias(h, id).includes('ritual'), `${h.id}: ${id} ритуалом не предлагается`);
  const r = run(h, { t: 'cast', spell: id, via: 'ritual' });
  assert.equal(r.no, undefined, `${h.id}: ${r.no?.n}`);
  assert.equal(r.out.cast.via, 'ritual');
  assert.deepEqual(r.hero.state.slots, h.state.slots, 'ячейки целы');
  return r;
}
/** Экран и ядро согласны: ритуалом нельзя. @param {any} h @param {string} id */
function cannot(h, id) {
  assert.ok(!vias(h, id).includes('ritual'), `${h.id}: ${id} ритуалом предлагается зря`);
  assert.ok(run(h, { t: 'cast', spell: id, via: 'ritual' }).no, `${h.id}: ${id}`);
}
/** @param {string} cls @param {string} id */
const known = (cls, id) => [{ kind: 'spell', id, cls }];

test('классы: волшебник из книги, жрец, друид и изобретатель подготовленное, бард известное', () => {
  can(hero('wizard', 3, { state: { book: { wizard: ['detect-magic'] } } }), 'detect-magic');
  can(hero('wizard', 3, { state: { book: { wizard: ['detect-magic'] }, prep: { wizard: ['detect-magic'] } } }), 'detect-magic');
  cannot(hero('wizard', 3), 'detect-magic');
  cannot(hero('wizard', 3, { state: { book: { wizard: ['magic-missile'] } } }), 'magic-missile');
  for (const cls of ['cleric', 'druid', 'artificer']) {
    can(hero(cls, 3, { state: { prep: { [cls]: ['detect-magic'] } } }), 'detect-magic');
    cannot(hero(cls, 3), 'detect-magic');
  }
  can(hero('bard', 3, { gain: known('bard', 'detect-magic') }), 'detect-magic');
});

test('классы без ритуалов: чародей, колдун, паладин, следопыт — только ячейкой', () => {
  for (const cls of ['sorcerer', 'warlock', 'ranger']) cannot(hero(cls, 3, { gain: known(cls, cls === 'warlock' ? 'comprehend-languages' : 'detect-magic') }), cls === 'warlock' ? 'comprehend-languages' : 'detect-magic');
  cannot(hero('paladin', 3, { state: { prep: { paladin: ['detect-magic'] } } }), 'detect-magic');
});

test('тотемный воин: только ритуалом, не действием', () => {
  const h = hero('barbarian', 10, { sub: [3, 'totem-warrior'] });
  for (const id of ['beast-sense', 'speak-with-animals', 'commune-with-nature']) {
    assert.deepEqual(vias(h, id), ['ritual'], id);
    can(h, id);
    assert.ok(run(h, { t: 'cast', spell: id, via: 'free' }).no, id);
    const r = run(h, { t: 'cast', spell: id });
    assert.equal(r.no, undefined, r.no?.n);
    assert.equal(r.out.cast.via, 'ritual', 'без способа — ритуалом');
  }
});

test('черта «Ритуальный заклинатель»: только ритуалом, и ячейки героя тут ни при чём', () => {
  const h = hero('sorcerer', 1);
  h.build.race = 'human-variant';
  h.build.picks = { 'variant-human-feat': { feat: 'ritual-caster' }, 'ritual-caster-class': ['ritual-caster-wizard'], 'ritual-caster-wizard-rituals': ['detect-magic', 'unseen-servant'] };
  assert.deepEqual(vias(h, 'unseen-servant'), ['ritual']);
  can(h, 'unseen-servant');
  assert.ok(run(h, { t: 'cast', spell: 'unseen-servant', slot: 1 }).no, 'ячейкой нельзя');
});

test('книга и то же заклинание от другого источника: ритуал из книги не пропадает', () => {
  const h = hero('wizard', 3, { state: { book: { wizard: ['speak-with-animals', 'detect-magic'] } } });
  h.build.gain = [{ kind: 'spell', id: 'detect-magic', cls: 'sorcerer' }];
  can(h, 'detect-magic');
});

test('прежняя концентрация кончается, пока идёт ритуал; своя у заклинания начинается', () => {
  const st = { book: { wizard: ['alarm', 'detect-magic', 'web'] }, prep: { wizard: ['web', 'alarm'] }, conc: { id: 'web', slot: 2 }, act: [{ id: 'web', src: 'spell', slot: 2, left: '1 h', conc: true }] };
  const h = hero('wizard', 3, { state: st });
  const r = can(h, 'alarm');
  assert.equal(r.hero.state.conc, null);
  assert.ok(!r.hero.state.act.some((/** @type {any} */ a) => a.id === 'web'));
  assert.equal(can(h, 'detect-magic').hero.state.conc.id, 'detect-magic');
  // заклинание в 1 минуту ячейкой — по тому же правилу; в одно действие — концентрация цела
  assert.equal(run(h, { t: 'cast', spell: 'alarm', slot: 1 }).hero.state.conc, null);
  const s = hero('wizard', 3, { state: { ...st, prep: { wizard: ['web', 'unseen-servant'] }, book: { wizard: ['web', 'unseen-servant'] } } });
  assert.equal(run(s, { t: 'cast', spell: 'unseen-servant', slot: 1 }).hero.state.conc.id, 'web');
});

test('в бою ритуал не успеть; «Быстрый ритуал» писца — можно, раз до отдыха и за действие', () => {
  const h = hero('wizard', 3, { sub: [2, 'order-of-scribes'], state: { book: { wizard: ['unseen-servant'] } } });
  assert.deepEqual(vias(h, 'unseen-servant'), ['quick', 'ritual']);
  h.state.turn = { me: true, round: 1, used: {} };
  assert.equal(run(h, { t: 'cast', spell: 'unseen-servant', via: 'ritual' }).no?.code, 'fight');
  const r = run(h, { t: 'cast', spell: 'unseen-servant', via: 'ritual', quick: true });
  assert.equal(r.no, undefined, r.no?.n);
  assert.ok(r.hero.state.turn.used.action, 'действие потрачено');
  assert.deepEqual(vias(r.hero, 'unseen-servant'), ['ritual']);
  assert.equal(run(r.hero, { t: 'cast', spell: 'unseen-servant', via: 'ritual', quick: true }).no?.code, 'used');
  // без умения писца быстрого нет
  assert.ok(run(hero('wizard', 3, { state: { book: { wizard: ['unseen-servant'] } } }), { t: 'cast', spell: 'unseen-servant', via: 'ritual', quick: true }).no);
});

test('сколько идёт: обычное время и ещё 10 минут', () => {
  const m = (/** @type {string} */ id) => ritualMins(rules.spells.get(id));
  assert.deepEqual([m('detect-magic'), m('identify'), m('forbiddance'), m('find-familiar')], [10, 11, 20, 70]);
});
