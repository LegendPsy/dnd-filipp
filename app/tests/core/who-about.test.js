// Характер героя (C2): who.about пишет поле своими словами, пустое стирает, чужие ключи и длинный текст — отказ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());
const hero = () => paperHeroes().A;

test('who.about: записать, переписать, стереть', () => {
  const h0 = hero();
  const a = apply(h0, { t: 'who.about', k: 'ideals', v: '  Свобода важнее золота.  ' }, rules);
  assert.equal(a.no, undefined);
  assert.equal(a.hero.who.about.ideals, 'Свобода важнее золота.');
  assert.deepEqual(a.events, [{ t: 'who.about', k: 'ideals' }]);
  for (const e of a.events) assert.deepEqual(checkEvent(e), []);
  assert.deepEqual(checkHero(a.hero, rules), []);
  assert.equal(h0.who.about, undefined, 'исходный герой не тронут');

  const b = apply(a.hero, { t: 'who.about', k: 'flaws', v: 'Не умею молчать.' }, rules);
  assert.deepEqual(Object.keys(b.hero.who.about).sort(), ['flaws', 'ideals']);
  const c = apply(b.hero, { t: 'who.about', k: 'ideals', v: '' }, rules);
  assert.deepEqual(c.hero.who.about, { flaws: 'Не умею молчать.' });
  const d = apply(c.hero, { t: 'who.about', k: 'flaws', v: ' ' }, rules);
  assert.equal(d.hero.who.about, undefined, 'пустой характер не оставляет пустой записи');
  assert.equal(d.hero.who.name, h0.who.name);
});

test('who.about: чужое поле и слишком длинный текст — отказ с подсказкой', () => {
  const bad = apply(hero(), { t: 'who.about', k: 'secrets', v: 'x' }, rules);
  assert.equal(bad.no?.code, 'bad');
  assert.match(String(bad.no?.n), /Черты характера, Идеалы, Привязанности, Слабости/);
  const long = apply(hero(), { t: 'who.about', k: 'traits', v: 'я'.repeat(601) }, rules);
  assert.equal(long.no?.code, 'long');
  assert.match(String(long.no?.n), /600/);
});

test('who.about: отменяется журналом', () => {
  const h = hero();
  const r = play(journal(h), { t: 'who.about', k: 'bonds', v: 'Сестра в столице.' }, rules);
  assert.equal(r.journal.hero.who.about.bonds, 'Сестра в столице.');
  const u = play(r.journal, { t: 'undo' }, rules);
  assert.equal(u.journal.hero.who.about, undefined);
});

test('who.about: заметки игрока (k = notes) длиннее полей характера, стираются пустым текстом', () => {
  const a = apply(hero(), { t: 'who.about', k: 'notes', v: 'Трактирщик Орм должен нам 10 зм.\n' + 'я'.repeat(1500) }, rules);
  assert.equal(a.no, undefined);
  assert.match(a.hero.who.about.notes, /^Трактирщик Орм/);
  assert.deepEqual(checkHero(a.hero, rules), []);
  const long = apply(hero(), { t: 'who.about', k: 'notes', v: 'я'.repeat(3001) }, rules);
  assert.equal(long.no?.code, 'long');
  assert.match(String(long.no?.n), /3000/);
  assert.equal(apply(a.hero, { t: 'who.about', k: 'notes', v: '' }, rules).hero.who.about, undefined);
});
